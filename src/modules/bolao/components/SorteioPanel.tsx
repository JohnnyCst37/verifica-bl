import { Dices, Eraser, FlaskConical, Radio } from 'lucide-react';
import { motion } from 'motion/react';
import { DEZENAS_POR_JOGO } from '../../../shared/domain/bolaoConstants';
import type { ConferenciaModo, SorteioOficial } from '../../../shared/domain/bolao.types';
import { DezenaBall } from '../../../shared/ui/DezenaBall';
import { DezenasInputRow } from '../../../shared/ui/DezenasInputRow';
import { GlassCard } from '../../../shared/ui/GlassCard';

interface SorteioPanelProps {
  sorteioOficial: SorteioOficial;
  modo: ConferenciaModo;
  onModoChange: (modo: ConferenciaModo) => void;
  simInputs: readonly string[];
  onSimInputsChange: (next: string[]) => void;
  simulacaoError?: string;
  preenchidasCount: number;
  onGerarAleatorio: () => void;
  onLimparSimulacao: () => void;
}

export function SorteioPanel({
  sorteioOficial,
  modo,
  onModoChange,
  simInputs,
  onSimInputsChange,
  simulacaoError,
  preenchidasCount,
  onGerarAleatorio,
  onLimparSimulacao,
}: SorteioPanelProps) {
  const temOficial =
    sorteioOficial.publicado && sorteioOficial.dezenas.length === DEZENAS_POR_JOGO;

  return (
    <GlassCard className="p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-400">
            {sorteioOficial.concurso || 'Mega da Virada'}
          </p>
          <h2 className="mt-0.5 text-base sm:text-lg font-semibold tracking-tight text-white">
            {modo === 'oficial'
              ? 'Resultado Oficial (Tempo Real)'
              : 'Simulação Local (Sem Alterar o Banco)'}
          </h2>
        </div>

        <div className="grid grid-cols-2 w-full sm:inline-flex sm:w-auto rounded-xl border border-white/[0.08] bg-black/50 p-1">
          <button
            type="button"
            onClick={() => onModoChange('oficial')}
            className={`inline-flex min-h-10 sm:min-h-0 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              modo === 'oficial'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Radio className="h-3.5 w-3.5" /> Oficial
          </button>
          <button
            type="button"
            onClick={() => onModoChange('simulacao')}
            className={`inline-flex min-h-10 sm:min-h-0 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              modo === 'simulacao'
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" /> Simulação
          </button>
        </div>
      </div>

      {modo === 'oficial' ? (
        <div className="mt-4 sm:mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-6 gap-1.5 place-items-center sm:flex sm:items-center sm:gap-3">
            {temOficial
              ? sorteioOficial.dezenas.map((d) => (
                  <DezenaBall key={d} dezena={d} variant="official" size="lg" />
                ))
              : Array.from({ length: DEZENAS_POR_JOGO }, (_, idx) => (
                  <DezenaBall key={idx} variant="empty" size="lg" />
                ))}
          </div>

          <p className="text-xs text-zinc-400">
            {temOficial
              ? 'Publicado oficialmente em configuracao/sorteio_oficial.'
              : 'Aguardando publicação oficial de 31/12. Use o modo Simulação para testar dezenas.'}
          </p>
        </div>
      ) : (
        <div className="mt-4 sm:mt-5 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <DezenasInputRow
              values={simInputs}
              onChange={onSimInputsChange}
              accent="sky"
              ariaPrefix="Dezena simulada"
            />

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onGerarAleatorio}
                className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]"
              >
                <Dices className="h-4 w-4 text-emerald-400" /> Surpresinha
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onLimparSimulacao}
                className="inline-flex min-h-11 sm:min-h-0 items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-black/40 px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                <Eraser className="h-4 w-4" /> Limpar
              </motion.button>
            </div>
          </div>

          {simulacaoError ? (
            <p className="text-xs font-medium text-rose-400">{simulacaoError}</p>
          ) : (
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-zinc-400">
              <span>
                Digite ou cole 6 dezenas (01 a 60) para conferir os 420 jogos sem
                alterar o banco.
              </span>
              <span className="font-mono text-zinc-300 tabular-nums">
                {preenchidasCount}/{DEZENAS_POR_JOGO} preenchidas
              </span>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
