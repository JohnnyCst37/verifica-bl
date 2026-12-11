import { useEffect, useState } from 'react';
import {
  DEZENAS_POR_JOGO,
  GRUPOS_DISPONIVEIS,
  JOGO_MANUAL_NUMERO,
} from '../../../shared/domain/bolaoConstants';
import type { Jogo } from '../../../shared/domain/bolao.types';
import {
  calcularCartao,
  criarJogoId,
  formatarDezena,
  validarDezenas,
} from '../../../shared/domain/matchEngine';
import { saveManualJogos } from '../services/bolaoWriteService';

type ManualRowsState = Record<number, string[]>;

function buildInitialRows(jogosExistentes: readonly Jogo[]): ManualRowsState {
  const rows: ManualRowsState = {};
  for (const grupo of GRUPOS_DISPONIVEIS) {
    const encontrado = jogosExistentes.find(
      (j) => j.grupo === grupo && j.num_jogo === JOGO_MANUAL_NUMERO,
    );
    rows[grupo] = encontrado
      ? encontrado.dezenas.map(formatarDezena)
      : Array.from({ length: DEZENAS_POR_JOGO }, () => '');
  }
  return rows;
}

export function useManualJogosForm(jogosExistentes: readonly Jogo[]) {
  const [rows, setRows] = useState<ManualRowsState>(() =>
    buildInitialRows(jogosExistentes),
  );
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (jogosExistentes.length > 0) {
      setRows(buildInitialRows(jogosExistentes));
    }
  }, [jogosExistentes]);

  const updateGrupoRow = (grupo: number, nextValues: string[]) => {
    setRows((prev) => ({ ...prev, [grupo]: nextValues }));
  };

  const salvarTodos = async () => {
    setFeedback(null);
    const jogosParaSalvar: Jogo[] = [];

    for (const grupo of GRUPOS_DISPONIVEIS) {
      const inputs = rows[grupo] ?? [];
      const numeros = inputs.map((v) => Number.parseInt(v, 10));
      const check = validarDezenas(numeros);
      if (!check.valid) {
        setFeedback({
          tone: 'error',
          message: `Bolão #0${grupo} (Jogo 084): ${check.error ?? 'Dezenas inválidas.'}`,
        });
        return;
      }

      jogosParaSalvar.push({
        id: criarJogoId(grupo, JOGO_MANUAL_NUMERO),
        grupo,
        num_jogo: JOGO_MANUAL_NUMERO,
        cartao: calcularCartao(JOGO_MANUAL_NUMERO),
        dezenas: check.normalized,
        manual: true,
      });
    }

    setSaving(true);
    try {
      await saveManualJogos(jogosParaSalvar);
      setFeedback({
        tone: 'success',
        message: 'Os 5 jogos manuais (Jogo 084 de cada grupo) foram salvos no Firestore.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar jogos manuais.';
      setFeedback({ tone: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  return { rows, saving, feedback, updateGrupoRow, salvarTodos };
}
