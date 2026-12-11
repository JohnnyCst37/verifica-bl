import { useMemo, useState } from 'react';
import { GRUPOS_DISPONIVEIS } from '../../../shared/domain/bolaoConstants';
import type { CsvParseResult } from '../../../shared/domain/bolao.types';
import { batchImportJogos } from '../services/bolaoWriteService';
import { parseControleBoloesCsv } from '../services/csvParser';

export function useCsvImport() {
  const [fileName, setFileName] = useState<string>('');
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const [importing, setImporting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleFileSelect = async (file: File | null) => {
    if (!file) return;
    setFeedback(null);
    setFileName(file.name);
    const content = await file.text();
    const result = parseControleBoloesCsv(content);
    setParseResult(result);
  };

  const contagemPorGrupo = useMemo(() => {
    if (!parseResult) return [];
    return GRUPOS_DISPONIVEIS.map((grupo) => ({
      grupo,
      total: parseResult.jogos.filter((j) => j.grupo === grupo).length,
    }));
  }, [parseResult]);

  const confirmarImportacao = async () => {
    if (!parseResult || parseResult.jogos.length === 0) return;
    setImporting(true);
    setFeedback(null);
    try {
      const count = await batchImportJogos(parseResult.jogos);
      setFeedback({
        tone: 'success',
        message: `${count} jogos importados com sucesso na coleção 'jogos' e sincronizados no snapshot.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao gravar no Firestore.';
      setFeedback({ tone: 'error', message: msg });
    } finally {
      setImporting(false);
    }
  };

  return {
    fileName,
    parseResult,
    contagemPorGrupo,
    importing,
    feedback,
    handleFileSelect,
    confirmarImportacao,
  };
}
