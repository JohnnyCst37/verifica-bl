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
  const valuesRef = useRef<readonly string[]>(values);
  valuesRef.current = values;

  const commitValues = (next: string[]) => {
    valuesRef.current = next;
    onChange(next);
  };

  const focusIndexDeferred = (index: number) => {
    requestAnimationFrame(() => {
      inputRefs.current[index]?.focus();
    });
  };

  const handleDigitChange = (index: number, raw: string) => {
    const prev = valuesRef.current[index] ?? '';
    const resolved = resolveDezenaInput(prev, raw);
    const next = [...valuesRef.current];
    next[index] = resolved.value;
    commitValues(next);

    if (resolved.shouldAdvance && index < DEZENAS_POR_JOGO - 1) {
      focusIndexDeferred(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    const current = valuesRef.current[index] ?? '';
    if (event.key === 'Backspace' && current === '' && index > 0) {
      event.preventDefault();
      focusIndexDeferred(index - 1);
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusIndexDeferred(index - 1);
      return;
    }
    if (
      (event.key === 'ArrowRight' || event.key === ' ' || event.key === 'Enter') &&
      index < DEZENAS_POR_JOGO - 1
    ) {
      event.preventDefault();
      focusIndexDeferred(index + 1);
    }
  };

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text');
    const tokens = text.match(/\d{1,2}/g);
    if (!tokens || tokens.length === 0) return;

    event.preventDefault();
    if (tokens.length === 1) {
      const next = [...valuesRef.current];
      next[index] = tokens[0].padStart(2, '0').slice(-2);
      commitValues(next);
      if (index < DEZENAS_POR_JOGO - 1) {
        focusIndexDeferred(index + 1);
      }
      return;
    }

    const next = Array.from({ length: DEZENAS_POR_JOGO }, (_, idx) =>
      tokens[idx]
        ? tokens[idx].padStart(2, '0').slice(-2)
        : valuesRef.current[idx] ?? '',
    );
    commitValues(next);
  };

  const handleBlur = (index: number, domValue: string) => {
    const current = domValue ?? valuesRef.current[index] ?? '';
    const normalized = normalizeDezenaOnBlur(current);
    if (normalized !== current) {
      const next = [...valuesRef.current];
      next[index] = normalized;
      commitValues(next);
    }
  };

  return (
    <div className="grid grid-cols-6 gap-1.5 sm:flex sm:items-center sm:gap-2.5">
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
            pattern="[0-9]*"
            autoComplete="off"
            disabled={disabled}
            value={val}
            placeholder="--"
            aria-label={`${ariaPrefix} ${idx + 1}`}
            onFocus={(e) => {
              const target = e.currentTarget;
              requestAnimationFrame(() => target.select());
            }}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={(e) => handlePaste(idx, e)}
            onBlur={(e) => handleBlur(idx, e.currentTarget.value)}
            className={`h-12 w-full sm:w-14 rounded-xl border bg-black/40 text-center text-lg sm:text-base font-bold font-mono text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:ring-2 transition disabled:opacity-50 ${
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
