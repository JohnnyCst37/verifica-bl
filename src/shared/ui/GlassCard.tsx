import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export type GlassHighlight = 'none' | 'emerald' | 'amber';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  highlight?: GlassHighlight;
  interactive?: boolean;
}

const BORDER_BY_HIGHLIGHT: Record<GlassHighlight, string> = {
  none: 'border-white/[0.08]',
  emerald: 'border-emerald-400/35 shadow-[0_8px_32px_0_rgba(16,185,129,0.12)]',
  amber: 'border-amber-400/30 shadow-[0_8px_32px_0_rgba(251,191,36,0.10)]',
};

const SPECULAR_BY_HIGHLIGHT: Record<GlassHighlight, string> = {
  none: 'via-white/20',
  emerald: 'via-emerald-400/50',
  amber: 'via-amber-300/45',
};

export function GlassCard({
  children,
  className = '',
  highlight = 'none',
  interactive = false,
}: GlassCardProps) {
  const baseClass = `relative rounded-2xl bg-white/[0.03] backdrop-blur-xl border shadow-[0_8px_32px_0_rgba(0,0,0,0.45)] overflow-hidden ${BORDER_BY_HIGHLIGHT[highlight]} ${className}`;
  const specular = (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${SPECULAR_BY_HIGHLIGHT[highlight]} to-transparent`}
    />
  );

  if (interactive) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={baseClass}
      >
        {specular}
        {children}
      </motion.div>
    );
  }

  return (
    <div className={baseClass}>
      {specular}
      {children}
    </div>
  );
}
