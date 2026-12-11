import { describe, expect, it } from 'vitest';
import {
  isDezenaParcialInvalida,
  normalizeDezenaOnBlur,
  resolveDezenaInput,
} from './dezenaInputUtils';

describe('dezenaInputUtils', () => {
  it('permite digitar 37 normalmente e avanca ao completar 2 digitos validos', () => {
    const passo1 = resolveDezenaInput('', '3');
    expect(passo1).toEqual({ value: '3', shouldAdvance: false });

    const passo2 = resolveDezenaInput(passo1.value, '37');
    expect(passo2).toEqual({ value: '37', shouldAdvance: true });
  });

  it('substitui campo ja preenchido com 03 ao digitar 3 e depois 7', () => {
    const digito3 = resolveDezenaInput('03', '033');
    expect(digito3).toEqual({ value: '3', shouldAdvance: false });

    const digito7 = resolveDezenaInput(digito3.value, '37');
    expect(digito7).toEqual({ value: '37', shouldAdvance: true });
  });

  it('suporta 07 e nao avanca em valores invalidos como 00 ou 65', () => {
    expect(resolveDezenaInput('0', '07')).toEqual({
      value: '07',
      shouldAdvance: true,
    });
    expect(resolveDezenaInput('0', '00')).toEqual({
      value: '00',
      shouldAdvance: false,
    });
    expect(resolveDezenaInput('6', '65')).toEqual({
      value: '65',
      shouldAdvance: false,
    });
  });

  it('normaliza no blur sem transformar 0 em 00 e mantendo pad em 1..9', () => {
    expect(normalizeDezenaOnBlur('0')).toBe('');
    expect(normalizeDezenaOnBlur('00')).toBe('');
    expect(normalizeDezenaOnBlur('7')).toBe('07');
    expect(normalizeDezenaOnBlur('37')).toBe('37');
  });

  it('detecta dezena parcial fora de 01..60', () => {
    expect(isDezenaParcialInvalida('')).toBe(false);
    expect(isDezenaParcialInvalida('3')).toBe(false);
    expect(isDezenaParcialInvalida('37')).toBe(false);
    expect(isDezenaParcialInvalida('00')).toBe(true);
    expect(isDezenaParcialInvalida('61')).toBe(true);
  });
});
