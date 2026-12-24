import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { Button } from '../../components/Button/Button';

interface ContactPageProps {
  onBackToGame: () => void;
  onNavigateAbout: () => void;
}

const CONTACT_EMAIL = 'drdemodemon@gmail.com';

export function ContactPage({
  onBackToGame,
  onNavigateAbout,
}: ContactPageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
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
            Questions, bug reports, or word list suggestions? Reach out directly
            by email and we&apos;ll get back to you.
          </p>
        </header>

        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[var(--color-text-primary)] font-semibold">
            <Mail className="h-5 w-5 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
            <h2>Email Us Directly</h2>
          </div>

          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            Send any query, feedback, bug report, or word list suggestion to:
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3">
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('LexiGrid Inquiry')}`}
              className="text-sm sm:text-base font-semibold text-[var(--color-text-primary)] underline break-all hover:text-[var(--color-accent)]"
            >
              {CONTACT_EMAIL}
            </a>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  void handleCopyEmail();
                }}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Email
                  </>
                )}
              </Button>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('LexiGrid Inquiry')}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] shadow-sm px-3 py-1.5 text-sm"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Send Email
              </a>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-5 text-xs sm:text-sm text-[var(--color-text-secondary)]">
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
    </section>
  );
}
