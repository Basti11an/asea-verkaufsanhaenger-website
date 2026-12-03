import type { ContactRequestInput } from './contactRequestsRepository';

export async function sendContactRequestEmails(request: ContactRequestInput) {
  const response = await fetch('/api/send-contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: request.name,
      email: request.email,
      phone: request.phone,
      subject: request.subject,
      message: request.message,
    }),
  });

  if (!response.ok) {
    throw new Error(`contact_email_failed_${response.status}`);
  }
}
