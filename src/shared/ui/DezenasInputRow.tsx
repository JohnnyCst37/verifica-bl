import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { DEZENAS_POR_JOGO } from '../domain/bolaoConstants';
import {
  isDezenaParcialInvalida,
  normalizeDezenaOnBlur,
  resolveDezenaInput,
} from './dezenaInputUtils';

interface DezenasInputRowProps {
  values: readonly string[];
  onChange: (nextValues: string[]) => void;
  disabled?: boolean;
  accent?: 'sky' | 'amber' | 'emerald';
  ariaPrefix?: string;
}

const ACCENT_RING: Record<'sky' | 'amber' | 'emerald', string> = {
  sky: 'focus:border-white/40 focus:ring-white/15',
  amber: 'focus:border-amber-300/60 focus:ring-amber-400/20',
  emerald: 'focus:border-emerald-400/60 focus:ring-emerald-400/20',
};

export function DezenasInputRow({
  values,
  onChange,
  disabled = false,
  accent = 'sky',
  ariaPrefix = 'Dezena',
}: DezenasInputRowProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleDigitChange = (index: number, raw: string) => {
    const prev = values[index] ?? '';
    const resolved = resolveDezenaInput(prev, raw);
    const next = [...values];
    next[index] = resolved.value;
    onChange(next);

    if (resolved.shouldAdvance && index < DEZENAS_POR_JOGO - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    const current = values[index] ?? '';
    if (event.key === 'Backspace' && current === '' && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }
    if (
      (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'Enter') &&
      index < DEZENAS_POR_JOGO - 1
    ) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text');
    const tokens = text.match(/\d{1,2}/g);
    if (!tokens || tokens.length === 0) return;

    event.preventDefault();
    if (tokens.length === 1) {
      const next = [...values];
      next[index] = tokens[0].padStart(2, '0').slice(-2);
      onChange(next);
      if (index < DEZENAS_POR_JOGO - 1) {
        inputRefs.current[index + 1]?.focus();
      }
      return;
    }

    const next = Array.from({ length: DEZENAS_POR_JOGO }, (_, idx) =>
      tokens[idx] ? tokens[idx].padStart(2, '0').slice(-2) : values[idx] ?? '',
    );
    onChange(next);
  };

  const handleBlur = (index: number) => {
    const current = values[index] ?? '';
    const normalized = normalizeDezenaOnBlur(current);
    if (normalized !== current) {
      const next = [...values];
      next[index] = normalized;
      onChange(next);
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:flex sm:items-center sm:gap-2.5">
      {Array.from({ length: DEZENAS_POR_JOGO }, (_, idx) => {
        const val = values[idx] ?? '';
        const invalid = isDezenaParcialInvalida(val);
        return (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            value={val}
            placeholder="--"
            aria-label={`${ariaPrefix} ${idx + 1}`}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={(e) => handlePaste(idx, e)}
            onBlur={() => handleBlur(idx)}
            className={`h-12 w-full sm:w-14 rounded-xl border bg-black/40 text-center text-base font-bold font-mono text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:ring-2 transition disabled:opacity-50 ${
              invalid
                ? 'border-rose-400/70 focus:border-rose-400 focus:ring-rose-400/20'
                : `border-white/10 ${ACCENT_RING[accent]}`
            }`}
          />
        );
      })}
    </div>
  );
}
