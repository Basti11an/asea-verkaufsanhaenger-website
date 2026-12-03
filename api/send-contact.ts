import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

type ContactEmailRequest = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

type ResendErrorBody = {
  name?: string;
  message?: string;
};

const MAX_REQUEST_BYTES = 24_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_REQUEST_BYTES) throw new Error('request_too_large');
    chunks.push(buffer);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    throw new Error('invalid_json');
  }
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

export function validateContactEmailRequest(value: unknown): ContactEmailRequest {
  if (!value || typeof value !== 'object') throw new Error('invalid_request');
  const body = value as Partial<ContactEmailRequest>;
  const request = {
    name: cleanText(body.name, 120),
    email: cleanText(body.email, 160).toLowerCase(),
    phone: cleanText(body.phone, 60),
    subject: cleanText(body.subject, 160),
    message: cleanText(body.message, 3000),
  };

  if (request.name.length < 2 || !EMAIL_PATTERN.test(request.email)) throw new Error('invalid_customer');
  if (request.subject.length < 3 || request.message.length < 10) throw new Error('invalid_message');
  return request;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatSubmittedAt(date = new Date()) {
  const formattedDate = new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Vienna',
  }).format(date);
  const formattedTime = new Intl.DateTimeFormat('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/Vienna',
  }).format(date);
  return `${formattedDate}, ${formattedTime} Uhr`;
}

function emailShell(title: string, body: string) {
  return `<!doctype html>
<html lang="de">
  <body style="margin:0;background:#f4f1eb;font-family:Arial,sans-serif;color:#252724">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1eb;padding:28px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #ddd8cf">
          <tr><td style="padding:28px 32px 12px;font-size:25px;font-weight:700;letter-spacing:4px">ASEA</td></tr>
          <tr><td style="padding:0 32px"><div style="height:1px;background:#9b7545"></div></td></tr>
          <tr><td style="padding:28px 32px 34px"><h1 style="margin:0 0 18px;font-size:21px">${title}</h1>${body}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function buildContactEmails(request: ContactEmailRequest, internalRecipient: string, submittedAt: string) {
  const name = escapeHtml(request.name);
  const email = escapeHtml(request.email);
  const phone = escapeHtml(request.phone || 'Nicht angegeben');
  const subject = escapeHtml(request.subject);
  const message = escapeHtml(request.message).replaceAll('\n', '<br>');

  return {
    internal: {
      to: [internalRecipient],
      subject: `Neue ASEA-Anfrage: ${request.subject}`,
      html: emailShell('Neue Kontaktanfrage', `
        <p style="line-height:1.6"><strong>Name:</strong> ${name}<br><strong>E-Mail:</strong> ${email}<br><strong>Telefon:</strong> ${phone}</p>
        <p style="line-height:1.6"><strong>Betreff:</strong> ${subject}</p>
        <p style="line-height:1.6"><strong>Nachricht:</strong><br>${message}</p>
        <p style="line-height:1.6;color:#666">Gesendet am ${escapeHtml(submittedAt)}</p>`),
      text: `Neue Kontaktanfrage\n\nName: ${request.name}\nE-Mail: ${request.email}\nTelefon: ${request.phone || 'Nicht angegeben'}\nBetreff: ${request.subject}\n\n${request.message}\n\nGesendet am ${submittedAt}`,
    },
    customer: {
      to: [request.email],
      subject: 'Wir haben Ihre ASEA-Anfrage erhalten',
      html: emailShell('Vielen Dank für Ihre Anfrage', `
        <p style="line-height:1.6">Guten Tag ${name},</p>
        <p style="line-height:1.6">Ihre Anfrage ist bei uns eingegangen. Wir melden uns so bald wie möglich persönlich bei Ihnen.</p>
        <p style="line-height:1.6"><strong>Ihr Betreff:</strong> ${subject}</p>
        <p style="line-height:1.6;margin-bottom:0">Freundliche Grüße<br><strong>Ihr ASEA-Team</strong></p>`),
      text: `Guten Tag ${request.name},\n\nvielen Dank für Ihre Anfrage. Sie ist bei uns eingegangen und wir melden uns so bald wie möglich persönlich bei Ihnen.\n\nIhr Betreff: ${request.subject}\n\nFreundliche Grüße\nIhr ASEA-Team`,
    },
  };
}

async function sendResendEmail({
  apiKey,
  from,
  replyTo,
  idempotencyKey,
  email,
}: {
  apiKey: string;
  from: string;
  replyTo: string;
  idempotencyKey: string;
  email: ReturnType<typeof buildContactEmails>['internal'];
}) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from, reply_to: replyTo, ...email }),
  });

  if (!response.ok) {
    let providerError: ResendErrorBody = {};
    try {
      providerError = await response.json() as ResendErrorBody;
    } catch {
      // The HTTP status remains available for diagnostics.
    }
    const error = new Error(providerError.name || 'resend_send_failed') as Error & {
      status?: number;
      providerMessage?: string;
    };
    error.status = response.status;
    error.providerMessage = providerError.message;
    throw error;
  }

  const result = await response.json() as { id?: unknown };
  if (typeof result.id !== 'string' || !result.id) throw new Error('resend_missing_message_id');
  return result.id;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
    return;
  }

  const apiKey = getEnv('RESEND_API_KEY');
  const from = getEnv('CONTACT_FROM_EMAIL') || getEnv('CONFIGURATOR_FROM_EMAIL') || getEnv('FOLLOWUP_FROM_EMAIL');
  const replyTo = getEnv('FOLLOWUP_REPLY_TO_EMAIL') || 'office@verkaufsanhaenger-asea.at';
  const internalRecipient = getEnv('CONTACT_INTERNAL_RECIPIENT') || getEnv('CONFIGURATOR_INTERNAL_RECIPIENT') || replyTo;

  if (!apiKey || !from || !internalRecipient) {
    console.error('Contact email failed: required Resend environment variables are missing.');
    sendJson(res, 500, { ok: false, error: 'email_not_configured' });
    return;
  }

  try {
    const request = validateContactEmailRequest(await readJsonBody(req));
    const fingerprint = createHash('sha256')
      .update(request.email)
      .update(request.subject)
      .update(request.message)
      .digest('hex')
      .slice(0, 32);
    const emails = buildContactEmails(request, internalRecipient, formatSubmittedAt());

    const internalMessageId = await sendResendEmail({
      apiKey,
      from,
      replyTo: request.email,
      idempotencyKey: `asea-contact-${fingerprint}-internal`,
      email: emails.internal,
    });
    const customerMessageId = await sendResendEmail({
      apiKey,
      from,
      replyTo,
      idempotencyKey: `asea-contact-${fingerprint}-customer`,
      email: emails.customer,
    });

    console.info('Contact emails accepted by Resend.', { internalMessageId, customerMessageId });
    sendJson(res, 200, { ok: true });
  } catch (error) {
    const details = error as Error & { status?: number; providerMessage?: string };
    console.error('Contact email failed.', {
      name: details.message,
      status: details.status,
      providerMessage: details.providerMessage,
    });
    const status = details.message === 'request_too_large' ? 413 : details.status ? 502 : 400;
    sendJson(res, status, { ok: false, error: 'contact_email_failed' });
  }
}
