import { Download, FileSpreadsheet, UploadCloud } from 'lucide-react';
import { motion } from 'motion/react';
import { buildDemoJogos } from '../../../shared/domain/demoDataset';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { StatusBanner } from '../../../shared/ui/StatusBanner';
import { useCsvImport } from '../hooks/useCsvImport';
import { generateSampleCsv } from '../services/csvParser';

interface CsvImporterSectionProps {
  onImportSuccess: () => Promise<void>;
}

export function CsvImporterSection({ onImportSuccess }: CsvImporterSectionProps) {
  const {
    fileName,
    parseResult,
    contagemPorGrupo,
    importing,
    feedback,
    handleFileSelect,
    confirmarImportacao,
  } = useCsvImport();

  const downloadModelo = () => {
    const sample = generateSampleCsv(buildDemoJogos());
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'controle_boloes_v1_5grupos_modelo.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirm = async () => {
    await confirmarImportacao();
    await onImportSuccess();
  };

  return (
    <GlassCard className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">
            Importar <code>controle_boloes_v1_5grupos.csv</code>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Delimitador <code>;</code> · Calcula{' '}
            <code>cartao = Math.floor((num_jogo - 1) / 3) + 1</code> e envia em batch
            write para <code>jogos</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadModelo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.1] self-start"
        >
          <Download className="h-4 w-4 text-emerald-400" /> Baixar CSV Modelo
        </button>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black/35 px-4 py-8 text-center transition hover:border-white/30 hover:bg-black/50">
        <FileSpreadsheet className="h-8 w-8 text-emerald-400 mb-2" />
        <span className="text-sm font-medium text-zinc-100">
          {fileName || 'Clique para selecionar o arquivo CSV (;)'}
        </span>
        <span className="text-xs text-zinc-500 mt-1">
          Formato esperado: Versao;Grupo;Cartao;Num_Jogo;D1;D2;D3;D4;D5;D6;Jogo_Completo
        </span>
        <input
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => void handleFileSelect(e.target.files?.[0] ?? null)}
        />
      </label>

      {parseResult && (
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-black/45 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-emerald-400 font-semibold">
              Jogos válidos: {parseResult.jogos.length}
            </span>
            <span
              className={
                parseResult.erros.length > 0
                  ? 'text-rose-400 font-semibold'
                  : 'text-zinc-500'
              }
            >
              Linhas com erro: {parseResult.erros.length}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {contagemPorGrupo.map((item) => (
              <div
                key={item.grupo}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2 text-center text-xs"
              >
                <p className="text-zinc-400">#{String(item.grupo).padStart(2, '0')}</p>
                <p className="font-bold font-mono text-white tabular-nums">
                  {item.total}j
                </p>
              </div>
            ))}
          </div>

          {parseResult.erros.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-lg border border-rose-400/25 bg-rose-500/10 p-2.5 text-xs text-rose-200 space-y-1">
              {parseResult.erros.slice(0, 10).map((err) => (
                <p key={err.linha}>
                  Linha {err.linha}: {err.motivo}
                </p>
              ))}
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            disabled={importing || parseResult.jogos.length === 0}
            onClick={() => void handleConfirm()}
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
          >
            <UploadCloud className="h-4 w-4 text-emerald-600" />
            {importing
              ? 'Enviando em lote...'
              : `Importar ${parseResult.jogos.length} Jogos para o Firestore`}
          </motion.button>
        </div>
      )}

      {feedback && (
        <StatusBanner tone={feedback.tone}>{feedback.message}</StatusBanner>
      )}
    </GlassCard>
  );
}
