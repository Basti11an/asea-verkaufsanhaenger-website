import { afterEach, describe, expect, it, vi } from 'vitest';
import { sendContactRequestEmails } from './emailService';

const request = {
  name: 'Max Mustermann',
  email: 'max@example.at',
  phone: '+43 123 456',
  subject: 'Kontaktanfrage',
  message: 'Bitte um Rückruf.',
  source: 'contact',
};

describe('contact email service', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends the contact request through the server route', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await sendContactRequestEmails(request);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/send-contact');
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      name: request.name,
      email: request.email,
      phone: request.phone,
      subject: request.subject,
      message: request.message,
    });
  });

  it('reports a failed server delivery to the form', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 502 })));
    await expect(sendContactRequestEmails(request)).rejects.toThrow('contact_email_failed_502');
  });
});
