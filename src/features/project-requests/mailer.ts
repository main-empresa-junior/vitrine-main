import { toResendPayload } from './resend';

import 'server-only';

export type MailMessage = {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
};

export type SendMail = (message: MailMessage) => Promise<void>;

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
// Sem domínio próprio, o Resend só envia deste remetente e só para o e-mail dono da conta.
const DEFAULT_FROM = 'Vitrine da Main <onboarding@resend.dev>';

const sendWithResend =
  (apiKey: string): SendMail =>
  async (message) => {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(toResendPayload(message, process.env.RESEND_FROM || DEFAULT_FROM)),
    });
    if (!response.ok) {
      throw new Error(`Resend recusou o envio (${response.status}): ${await response.text()}`);
    }
  };

// Sem chave (desenvolvimento e testes), a mensagem só fica registrada no servidor.
const logMail: SendMail = async (message) => {
  console.info(`[e-mail não enviado: RESEND_API_KEY vazio] ${message.subject} → ${message.to}`);
};

export const sendMail: SendMail = (message) => {
  const apiKey = process.env.RESEND_API_KEY;
  return apiKey ? sendWithResend(apiKey)(message) : logMail(message);
};
