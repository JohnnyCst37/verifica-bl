import type { ReactNode } from 'react';

export type BannerTone = 'info' | 'warning' | 'success' | 'error';

interface StatusBannerProps {
  tone: BannerTone;
  title?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<BannerTone, string> = {
  info: 'border-white/12 bg-white/[0.03] text-zinc-200',
  warning: 'border-amber-400/25 bg-amber-500/[0.06] text-amber-200/90',
  success: 'border-emerald-400/30 bg-emerald-500/[0.07] text-emerald-200',
  error: 'border-rose-400/30 bg-rose-500/[0.07] text-rose-200',
};

export function StatusBanner({ tone, title, children }: StatusBannerProps) {
  return (
    <div
      className={`relative rounded-xl border backdrop-blur-md px-4 py-3 text-xs sm:text-sm overflow-hidden ${TONE_CLASSES[tone]}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      {title && <p className="font-semibold mb-0.5 text-white">{title}</p>}
      <div className="opacity-90">{children}</div>
    </div>
  );
}
