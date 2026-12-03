import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler, { buildContactEmails, validateContactEmailRequest } from './send-contact';

function validRequest() {
  return {
    name: 'Max Mustermann',
    email: 'max@example.at',
    phone: '+43 123 456',
    subject: 'Verkaufsanhänger',
    message: 'Bitte senden Sie mir weitere Informationen.',
  };
}

function createRequest(body: unknown) {
  const request = Readable.from([JSON.stringify(body)]) as Readable & { method?: string };
  request.method = 'POST';
  return request;
}

function createResponse() {
  let body = '';
  const response = {
    statusCode: 0,
    setHeader: vi.fn(),
    end(value = '') { body = String(value); },
  };
  return { response, getBody: () => body };
}

describe('contact Resend function', () => {
  beforeEach(() => {
    vi.stubEnv('RESEND_API_KEY', 're_test');
    vi.stubEnv('CONFIGURATOR_FROM_EMAIL', 'ASEA <office@example.at>');
    vi.stubEnv('CONFIGURATOR_INTERNAL_RECIPIENT', 'office@example.at');
    vi.stubEnv('FOLLOWUP_REPLY_TO_EMAIL', 'office@example.at');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('validates and normalizes contact data', () => {
    expect(validateContactEmailRequest({ ...validRequest(), email: ' MAX@EXAMPLE.AT ' }).email).toBe('max@example.at');
    expect(() => validateContactEmailRequest({ ...validRequest(), email: 'invalid' })).toThrow('invalid_customer');
  });

  it('builds one internal email and one customer confirmation', () => {
    const emails = buildContactEmails(validRequest(), 'office@example.at', '3. Dezember 2026, 10:30 Uhr');
    expect(emails.internal.to).toEqual(['office@example.at']);
    expect(emails.customer.to).toEqual(['max@example.at']);
    expect(emails.internal.text).toContain('3. Dezember 2026, 10:30 Uhr');
  });

  it('sends both emails through Resend', async () => {
    const fetchMock = vi.fn().mockImplementation(() => new Response(JSON.stringify({ id: 'email-id' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    vi.stubGlobal('fetch', fetchMock);
    const { response, getBody } = createResponse();

    await handler(createRequest(validRequest()) as never, response as never);

    expect(response.statusCode).toBe(200);
    expect(JSON.parse(getBody())).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const internalRequest = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    const customerRequest = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(internalRequest.to).toEqual(['office@example.at']);
    expect(internalRequest.reply_to).toBe('max@example.at');
    expect(customerRequest.to).toEqual(['max@example.at']);
  });
});
