import type { MailMessage } from './mailer';

// Corpo da chamada POST /emails da API do Resend (os nomes dos campos são os da API).
export function toResendPayload(message: MailMessage, from: string) {
  return {
    from,
    to: [message.to],
    reply_to: message.replyTo,
    subject: message.subject,
    text: message.text,
    html: message.html,
  };
}
