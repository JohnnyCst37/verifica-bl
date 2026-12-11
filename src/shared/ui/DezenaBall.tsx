import { formatarDezena } from '../domain/matchEngine';

export type DezenaBallVariant =
  | 'default'
  | 'matched'
  | 'official'
  | 'simulation'
  | 'empty';

interface DezenaBallProps {
  dezena?: number;
  variant?: DezenaBallVariant;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<DezenaBallVariant, string> = {
  default: 'bg-white/[0.04] text-zinc-300 border-white/[0.09] font-mono',
  matched:
    'bg-emerald-500 text-zinc-950 border-emerald-300 font-bold font-mono shadow-[0_0_16px_rgba(16,185,129,0.45)]',
  official:
    'bg-white text-zinc-950 border-white/80 font-bold font-mono shadow-[0_0_20px_rgba(255,255,255,0.2)]',
  simulation:
    'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 font-bold font-mono',
  empty:
    'bg-white/[0.02] text-zinc-600 border-white/[0.08] border-dashed font-mono',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9 text-xs sm:text-sm',
  md: 'h-10 w-10 text-sm',
  lg: 'h-11 w-11 sm:h-12 sm:w-12 text-sm sm:text-base',
};

export function DezenaBall({
  dezena,
  variant = 'default',
  size = 'sm',
}: DezenaBallProps) {
  const label = typeof dezena === 'number' ? formatarDezena(dezena) : '--';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border tabular-nums transition-transform ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]}`}
    >
      {label}
    </span>
  );
}
