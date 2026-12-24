import { ArrowLeft, Clock, Eye, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../../components/Button/Button';

interface AboutPageProps {
  onBackToGame: () => void;
  onNavigateContact: () => void;
}

export function AboutPage({
  onBackToGame,
  onNavigateContact,
}: AboutPageProps) {
  return (
    <section
      aria-labelledby="about-heading"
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
            id="about-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)]"
          >
            About LexiGrid
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
            A calm, minimalist 5-letter word puzzle built for daily focus,
            fair play, and complete player privacy.
          </p>
        </header>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
            Our Mission
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
            LexiGrid was created to offer a clean, distraction-free word puzzle
            experience—no ads, no pop-up trackers, and no dark patterns. Whether
            you play one Daily Challenge with your morning coffee or unwind with
            Unlimited Practice, the rules stay simple and transparent.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[var(--color-text-primary)] font-semibold text-sm">
              <Clock className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              <h2>Fair Daily Puzzles</h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Every player receives the exact same Daily Challenge word each day,
              resetting at 00:00 UTC. Results can be shared spoiler-free with
              friends and family.
            </p>
          </article>

          <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[var(--color-text-primary)] font-semibold text-sm">
              <ShieldCheck className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              <h2>Privacy &amp; Local Storage</h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Your game progress, streaks, statistics, and theme preferences are
              stored locally in your browser. We do not sell personal data or
              require an account to play.
            </p>
          </article>

          <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[var(--color-text-primary)] font-semibold text-sm">
              <Eye className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              <h2>Accessible by Design</h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              LexiGrid supports full physical keyboard and screen-reader
              navigation, Light and Dark themes, a High Contrast color palette,
              and a Reduced Motion mode.
            </p>
          </article>

          <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[var(--color-text-primary)] font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
              <h2>Curated Word List</h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Answers are drawn from common, recognizable 5-letter English
              words, while a broader dictionary of valid 5-letter words is
              accepted for guesses.
            </p>
          </article>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
          <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
            Have a question, word suggestion, or bug report?
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onNavigateContact}>
              Contact Us
            </Button>
            <Button variant="primary" size="sm" onClick={onBackToGame}>
              Play LexiGrid
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
