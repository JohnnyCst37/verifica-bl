import { Save } from 'lucide-react';
import { motion } from 'motion/react';
import {
  GRUPOS_DISPONIVEIS,
  JOGO_MANUAL_NUMERO,
} from '../../../shared/domain/bolaoConstants';
import type { Jogo } from '../../../shared/domain/bolao.types';
import { DezenasInputRow } from '../../../shared/ui/DezenasInputRow';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { StatusBanner } from '../../../shared/ui/StatusBanner';
import { useManualJogosForm } from '../hooks/useManualJogosForm';

interface ManualJogosSectionProps {
  jogosExistentes: readonly Jogo[];
  onSaveSuccess: () => Promise<void>;
}

export function ManualJogosSection({
  jogosExistentes,
  onSaveSuccess,
}: ManualJogosSectionProps) {
  const { rows, saving, feedback, updateGrupoRow, salvarTodos } =
    useManualJogosForm(jogosExistentes);

  const handleSave = async () => {
    await salvarTodos();
    await onSaveSuccess();
  };

  return (
    <GlassCard className="p-4 sm:p-6 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-white">
          Cadastrar os 5 Jogos Manuais (Jogo {String(JOGO_MANUAL_NUMERO).padStart(3, '0')})
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Cada grupo possui 1 jogo manual no Cartão 28 (Jogo 084), identificado com tag
          visual no painel público.
        </p>
      </div>

      <div className="space-y-3">
        {GRUPOS_DISPONIVEIS.map((grupo) => (
          <div
            key={grupo}
            className="rounded-xl border border-white/[0.07] bg-black/35 p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200 font-mono">
                Bolão #{String(grupo).padStart(2, '0')} · Cartão 28 · Jogo 084
              </span>
              <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                Manual
              </span>
            </div>
            <DezenasInputRow
              values={rows[grupo] ?? []}
              onChange={(next) => updateGrupoRow(grupo, next)}
              disabled={saving}
              accent="emerald"
              ariaPrefix={`Bolão ${grupo} dezena`}
            />
          </div>
        ))}
      </div>

      {feedback && (
        <StatusBanner tone={feedback.tone}>{feedback.message}</StatusBanner>
      )}

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        disabled={saving}
        onClick={() => void handleSave()}
        className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
      >
        <Save className="h-4 w-4 text-emerald-600" />
        {saving ? 'Salvando...' : 'Salvar os 5 Jogos Manuais'}
      </motion.button>
    </GlassCard>
  );
}
