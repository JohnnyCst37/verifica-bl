import { useMemo, useState } from 'react';
import {
  DEZENAS_POR_JOGO,
  MAX_DEZENA,
  MIN_DEZENA,
} from '../../../shared/domain/bolaoConstants';
import type { ConferenciaModo } from '../../../shared/domain/bolao.types';
import { formatarDezena, validarDezenas } from '../../../shared/domain/matchEngine';

const EMPTY_INPUTS: string[] = Array.from({ length: DEZENAS_POR_JOGO }, () => '');

function validatePartialInputs(inputs: readonly string[]): {
  valid: boolean;
  normalized: number[];
  error?: string;
  preenchidasCount: number;
} {
  const preenchidas = inputs.filter((v) => v.trim() !== '');
  const preenchidasCount = preenchidas.length;

  if (preenchidasCount === 0) {
    return { valid: false, normalized: [], error: undefined, preenchidasCount: 0 };
  }

  const parsedCompletos: number[] = [];
  const seen = new Set<number>();

  for (const raw of inputs) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const num = Number.parseInt(trimmed, 10);
    if (trimmed.length === 2 && (num < MIN_DEZENA || num > MAX_DEZENA)) {
      return {
        valid: false,
        normalized: [],
        error: `Dezena ${trimmed} inválida: use números entre 01 e 60.`,
        preenchidasCount,
      };
    }
    if (num > MAX_DEZENA) {
      return {
        valid: false,
        normalized: [],
        error: `Dezena ${trimmed} inválida: o máximo é 60.`,
        preenchidasCount,
      };
    }
    if (trimmed.length === 2 || preenchidasCount === DEZENAS_POR_JOGO) {
      if (seen.has(num)) {
        return {
          valid: false,
          normalized: [],
          error: `Dezena duplicada (${formatarDezena(num)}).`,
          preenchidasCount,
        };
      }
      seen.add(num);
    }
    parsedCompletos.push(num);
  }

  if (preenchidasCount < DEZENAS_POR_JOGO) {
    return { valid: false, normalized: [], error: undefined, preenchidasCount };
  }

  const fullCheck = validarDezenas(parsedCompletos);
  return { ...fullCheck, preenchidasCount };
}

export function useSimulationMode(sorteioOficialDezenas: readonly number[]) {
  const [modo, setModo] = useState<ConferenciaModo>(() =>
    sorteioOficialDezenas.length === DEZENAS_POR_JOGO ? 'oficial' : 'simulacao',
  );
  const [inputs, setInputs] = useState<string[]>(EMPTY_INPUTS);

  const simulacaoValidacao = useMemo(
    () => validatePartialInputs(inputs),
    [inputs],
  );

  const dezenasAtivas = useMemo<readonly number[]>(() => {
    if (modo === 'oficial') return sorteioOficialDezenas;
    return simulacaoValidacao.valid ? simulacaoValidacao.normalized : [];
  }, [modo, sorteioOficialDezenas, simulacaoValidacao]);

  const gerarAleatorio = () => {
    const set = new Set<number>();
    while (set.size < DEZENAS_POR_JOGO) {
      set.add(Math.floor(Math.random() * MAX_DEZENA) + 1);
    }
    const sorted = Array.from(set).sort((a, b) => a - b);
    setInputs(sorted.map(formatarDezena));
    setModo('simulacao');
  };

  const limparSimulacao = () => {
    setInputs(EMPTY_INPUTS);
  };

  return {
    modo,
    setModo,
    inputs,
    setInputs,
    simulacaoError: simulacaoValidacao.error,
    simulacaoValida: simulacaoValidacao.valid,
    preenchidasCount: simulacaoValidacao.preenchidasCount,
    dezenasAtivas,
    gerarAleatorio,
    limparSimulacao,
  };
}
