import { MAX_DEZENA, MIN_DEZENA } from '../domain/bolaoConstants';

export interface DezenaInputResolution {
  readonly value: string;
  readonly shouldAdvance: boolean;
}

export function resolveDezenaInput(
  prev: string,
  raw: string,
): DezenaInputResolution {
  const digits = raw.replace(/\D/g, '');
  if (digits === '') {
    return { value: '', shouldAdvance: false };
  }

  let value: string;
  if (prev.length === 2 && digits.length === 3) {
    // Campo já tinha 2 dígitos e usuário digitou mais 1 sem seleção prévia.
    if (digits.startsWith(prev)) {
      value = digits.slice(2);
    } else if (digits.endsWith(prev)) {
      value = digits.slice(0, 1);
    } else {
      value = digits.slice(1, 2);
    }
    return { value, shouldAdvance: false };
  }

  value = digits.length > 3 ? digits.slice(-2) : digits.slice(0, 2);
  const numeric = Number.parseInt(value, 10);
  const isValidRange = numeric >= MIN_DEZENA && numeric <= MAX_DEZENA;

  return {
    value,
    shouldAdvance: value.length === 2 && isValidRange,
  };
}

export function normalizeDezenaOnBlur(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  const numeric = Number.parseInt(digits, 10);
  if (numeric === 0) return '';
  if (digits.length === 1) {
    return digits.padStart(2, '0');
  }
  return digits.slice(0, 2);
}

export function isDezenaParcialInvalida(value: string): boolean {
  if (value.trim() === '') return false;
  const numeric = Number.parseInt(value, 10);
  if (!Number.isInteger(numeric)) return true;
  if (value.length === 2 && (numeric < MIN_DEZENA || numeric > MAX_DEZENA)) {
    return true;
  }
  return numeric > MAX_DEZENA;
}
