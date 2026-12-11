import { useEffect, useState } from 'react';
import { DEZENAS_POR_JOGO } from '../../../shared/domain/bolaoConstants';
import type { SorteioOficial } from '../../../shared/domain/bolao.types';
import { formatarDezena, validarDezenas } from '../../../shared/domain/matchEngine';
import {
  clearSorteioOficial,
  publishSorteioOficial,
} from '../services/bolaoWriteService';

const EMPTY_ROW = Array.from({ length: DEZENAS_POR_JOGO }, () => '');

export function useSorteioPublish(
  sorteioAtual: SorteioOficial,
  adminEmail?: string | null,
) {
  const [concurso, setConcurso] = useState<string>(
    sorteioAtual.concurso || 'Mega da Virada 2026',
  );
  const [inputs, setInputs] = useState<string[]>(() =>
    sorteioAtual.dezenas.length === DEZENAS_POR_JOGO
      ? sorteioAtual.dezenas.map(formatarDezena)
      : EMPTY_ROW,
  );
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (sorteioAtual.concurso) setConcurso(sorteioAtual.concurso);
    if (sorteioAtual.dezenas.length === DEZENAS_POR_JOGO) {
      setInputs(sorteioAtual.dezenas.map(formatarDezena));
    }
  }, [sorteioAtual]);

  const publicar = async () => {
    setFeedback(null);
    const numeros = inputs.map((v) => Number.parseInt(v, 10));
    const check = validarDezenas(numeros);
    if (!check.valid) {
      setFeedback({
        tone: 'error',
        message: check.error ?? 'Informe 6 dezenas válidas.',
      });
      return;
    }

    setSaving(true);
    try {
      await publishSorteioOficial({
        dezenas: check.normalized,
        concurso,
        adminEmail,
      });
      setFeedback({
        tone: 'success',
        message: 'Dezenas oficiais publicadas em tempo real para todos os participantes!',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao publicar sorteio.';
      setFeedback({ tone: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  const limpar = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await clearSorteioOficial(adminEmail);
      setInputs(EMPTY_ROW);
      setFeedback({
        tone: 'success',
        message: 'Sorteio oficial limpo. Painel público voltou para modo aguardando.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao limpar sorteio.';
      setFeedback({ tone: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  return {
    concurso,
    setConcurso,
    inputs,
    setInputs,
    saving,
    feedback,
    publicar,
    limpar,
  };
}
