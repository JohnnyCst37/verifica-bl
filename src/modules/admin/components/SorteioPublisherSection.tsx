import { CheckCircle2, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { SorteioOficial } from '../../../shared/domain/bolao.types';
import { DezenasInputRow } from '../../../shared/ui/DezenasInputRow';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { StatusBanner } from '../../../shared/ui/StatusBanner';
import { useSorteioPublish } from '../hooks/useSorteioPublish';

interface SorteioPublisherSectionProps {
  sorteioAtual: SorteioOficial;
  adminEmail?: string | null;
}

export function SorteioPublisherSection({
  sorteioAtual,
  adminEmail,
}: SorteioPublisherSectionProps) {
  const {
    concurso,
    setConcurso,
    inputs,
    setInputs,
    saving,
    feedback,
    publicar,
    limpar,
  } = useSorteioPublish(sorteioAtual, adminEmail);

  return (
    <GlassCard className="p-4 sm:p-6 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-white">
          Publicar Dezenas Oficiais (31/12)
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Grava em <code>configuracao/sorteio_oficial</code> e atualiza em tempo real
          para todos os 50 cotistas.
        </p>
      </div>

      <div>
        <label
          htmlFor="nome-concurso"
          className="block text-xs font-medium text-zinc-400 mb-1.5"
        >
          Identificação do Concurso
        </label>
        <input
          id="nome-concurso"
          type="text"
          value={concurso}
          onChange={(e) => setConcurso(e.target.value)}
          className="h-11 sm:h-10 w-full max-w-sm rounded-xl border border-white/10 bg-black/40 px-3.5 text-base sm:text-sm text-white focus:border-white/30 focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-zinc-400">
          6 Dezenas Sorteadas
        </span>
        <DezenasInputRow
          values={inputs}
          onChange={setInputs}
          accent="amber"
          disabled={saving}
          ariaPrefix="Dezena oficial"
        />
      </div>

      {feedback && (
        <StatusBanner tone={feedback.tone}>{feedback.message}</StatusBanner>
      )}

      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-1">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          disabled={saving}
          onClick={() => void publicar()}
          className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {saving ? 'Publicando...' : 'Publicar Resultado Oficial'}
        </motion.button>

        <button
          type="button"
          disabled={saving}
          onClick={() => void limpar()}
          className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.08] disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" /> Limpar Publicação
        </button>
      </div>
    </GlassCard>
  );
}
