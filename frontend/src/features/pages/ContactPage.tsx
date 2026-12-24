import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react';
import { Button } from '../../components/Button/Button';
import { submitContactMessage } from '../../services/api.service';

interface ContactPageProps {
  onBackToGame: () => void;
  onNavigateAbout: () => void;
}

type ContactTopic = 'feedback' | 'bug' | 'word-suggestion' | 'privacy' | 'other';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPIC_LABELS: Record<ContactTopic, string> = {
  feedback: 'General Feedback',
  bug: 'Bug Report',
  'word-suggestion': 'Word List Suggestion',
  privacy: 'Privacy & Data Inquiry',
  other: 'Other',
};

export function ContactPage({
  onBackToGame,
  onNavigateAbout,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ContactTopic>('feedback');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    topic: ContactTopic;
  } | null>(null);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Please enter a message.';
    } else if (message.trim().length < 10) {
      nextErrors.message = 'Message must be at least 10 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const result = await submitContactMessage({
      name: trimmedName,
      email: trimmedEmail,
      topic,
      message: message.trim(),
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        result.errorMessage || 'Failed to send message. Please try again.',
      );
      return;
    }

    setSubmittedRecord({
      name: trimmedName,
      email: trimmedEmail,
      topic,
    });
    setName('');
    setEmail('');
    setTopic('feedback');
    setMessage('');
  };

  return (
    <section
      aria-labelledby="contact-heading"
      className="w-full flex-1 py-4 space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" onClick={onBackToGame}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Game
        </Button>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-6 sm:p-8 shadow-sm space-y-6">
        <header className="space-y-2 border-b border-[var(--color-border)] pb-5">
          <h1
            id="contact-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)]"
          >
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
            Questions, bug reports, or word list suggestions? We&apos;d love to
            hear from you.
          </p>
        </header>

        {submittedRecord ? (
          <div
            role="status"
            className="rounded-xl border border-[var(--color-accent)] bg-[var(--color-surface)] p-5 space-y-3"
          >
            <div className="flex items-center gap-2.5 text-[var(--color-accent)] font-semibold">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2>Message Received</h2>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Thank you, <strong>{submittedRecord.name}</strong>. Your{' '}
              <strong>{TOPIC_LABELS[submittedRecord.topic]}</strong> note has
              been recorded for review, and any follow-up will be directed to{' '}
              <strong>{submittedRecord.email}</strong>.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSubmittedRecord(null)}
              >
                Send Another Message
              </Button>
              <Button variant="primary" size="sm" onClick={onBackToGame}>
                Return to Game
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-[var(--color-text-primary)]"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-focus-ring)] focus:outline-none"
                />
                {errors.name && (
                  <p
                    id="contact-name-error"
                    className="flex items-center gap-1 text-xs text-[var(--color-danger)]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-[var(--color-text-primary)]"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'contact-email-error' : undefined
                  }
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-focus-ring)] focus:outline-none"
                />
                {errors.email && (
                  <p
                    id="contact-email-error"
                    className="flex items-center gap-1 text-xs text-[var(--color-danger)]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-topic"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                Topic
              </label>
              <select
                id="contact-topic"
                name="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value as ContactTopic)}
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-focus-ring)] focus:outline-none"
              >
                {Object.entries(TOPIC_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-[var(--color-text-primary)]"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) {
                    setErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? 'contact-message-error' : undefined
                }
                placeholder="Tell us how we can help..."
                className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-focus-ring)] focus:outline-none resize-y"
              />
              {errors.message && (
                <p
                  id="contact-message-error"
                  className="flex items-center gap-1 text-xs text-[var(--color-danger)]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.message}
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[var(--color-danger)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--color-danger)]"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </Button>
            </div>
          </form>
        )}

        <div className="grid gap-4 sm:grid-cols-2 border-t border-[var(--color-border)] pt-5">
          <div className="flex items-start gap-3 text-xs sm:text-sm text-[var(--color-text-secondary)]">
            <Mail className="h-4 w-4 mt-0.5 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[var(--color-text-primary)]">
                Direct Email
              </p>
              <p>
                Reach us anytime at{' '}
                <a
                  href="mailto:drdemodemon@gmail.com"
                  className="underline hover:text-[var(--color-text-primary)]"
                >
                  drdemodemon@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-xs sm:text-sm text-[var(--color-text-secondary)]">
            <MessageSquare className="h-4 w-4 mt-0.5 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[var(--color-text-primary)]">
                Transparency &amp; Privacy
              </p>
              <p>
                Curious how LexiGrid handles data?{' '}
                <button
                  type="button"
                  onClick={onNavigateAbout}
                  className="underline hover:text-[var(--color-text-primary)] cursor-pointer"
                >
                  Read our About Us page
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
