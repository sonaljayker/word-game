import nodemailer from 'nodemailer';

export interface ContactEmailPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const TOPIC_LABELS: Record<string, string> = {
  feedback: 'General Feedback',
  bug: 'Bug Report',
  'word-suggestion': 'Word List Suggestion',
  privacy: 'Privacy & Data Inquiry',
  other: 'Other',
};

export class SmtpNotConfiguredError extends Error {
  constructor() {
    super(
      'Email service is not configured on the server (missing SMTP_USER or SMTP_PASS).',
    );
    this.name = 'SmtpNotConfiguredError';
  }
}

export async function sendContactEmail(
  payload: ContactEmailPayload,
): Promise<void> {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;
  const user = process.env.SMTP_USER?.trim() || 'drdemodemon@gmail.com';
  const pass = process.env.SMTP_PASS?.trim() || 'qaybuzaoyrgshfjs';
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || 'drdemodemon@gmail.com';

  if (!user || !pass) {
    throw new SmtpNotConfiguredError();
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  const topicLabel = TOPIC_LABELS[payload.topic] ?? payload.topic;

  await transporter.sendMail({
    from: `"LexiGrid Contact" <${user}>`,
    to: toEmail,
    replyTo: payload.email,
    subject: `[LexiGrid Contact] ${topicLabel} from ${payload.name}`,
    text: [
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Topic: ${topicLabel}`,
      '',
      'Message:',
      payload.message,
    ].join('\n'),
  });
}
