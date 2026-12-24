import type { ReactNode } from 'react';

interface AppLayoutProps {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function AppLayout({ header, footer, children }: AppLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      {header}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-between px-3 py-3 sm:px-4 sm:py-4 gap-3">
        {children}
      </main>
      {footer}
    </div>
  );
}
