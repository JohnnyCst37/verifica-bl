import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import type { ResumoGeralBolao } from '../../../shared/domain/bolao.types';
import { GlassCard } from '../../../shared/ui/GlassCard';

interface ResumoPremiosProps {
  resumo: ResumoGeralBolao;
  temDezenasAtivas: boolean;
  grupoSelecionado: number;
  onSelectGrupo: (grupo: number) => void;
}

export function ResumoPremios({
  resumo,
  temDezenasAtivas,
  grupoSelecionado,
  onSelectGrupo,
}: ResumoPremiosProps) {
  return (
    <section className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <GlassCard
          interactive
          highlight={temDezenasAtivas && resumo.senas > 0 ? 'amber' : 'none'}
          className="p-3 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Senas (6)</span>
            <Award className="h-4 w-4 text-amber-400 hidden sm:block" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight font-mono text-white tabular-nums">
            {temDezenasAtivas ? resumo.senas : '—'}
          </p>
          <span
            className={`mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              temDezenasAtivas && resumo.senas > 0
                ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                : 'border-white/[0.06] bg-white/[0.03] text-zinc-500'
            }`}
          >
            {temDezenasAtivas && resumo.senas > 0 ? 'Premiado' : '6 acertos'}
          </span>
        </GlassCard>

        <GlassCard
          interactive
          highlight={temDezenasAtivas && resumo.quinas > 0 ? 'emerald' : 'none'}
          className="p-3 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Quinas (5)</span>
            <Sparkles className="h-4 w-4 text-emerald-400 hidden sm:block" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight font-mono text-white tabular-nums">
            {temDezenasAtivas ? resumo.quinas : '—'}
          </p>
          <span
            className={`mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              temDezenasAtivas && resumo.quinas > 0
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-400'
                : 'border-white/[0.06] bg-white/[0.03] text-zinc-500'
            }`}
          >
            {temDezenasAtivas && resumo.quinas > 0 ? 'Premiado' : '5 acertos'}
          </span>
        </GlassCard>

        <GlassCard
          interactive
          highlight={temDezenasAtivas && resumo.quadras > 0 ? 'emerald' : 'none'}
          className="p-3 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Quadras (4)</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400 hidden sm:block" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight font-mono text-white tabular-nums">
            {temDezenasAtivas ? resumo.quadras : '—'}
          </p>
          <span
            className={`mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              temDezenasAtivas && resumo.quadras > 0
                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-400'
                : 'border-white/[0.06] bg-white/[0.03] text-zinc-500'
            }`}
          >
            {temDezenasAtivas && resumo.quadras > 0 ? 'Premiado' : '4 acertos'}
          </span>
        </GlassCard>
      </div>

      <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-5">
        {resumo.porGrupo.map((g) => {
          const premiados = g.senas + g.quinas + g.quadras;
          const ativo = grupoSelecionado === g.grupo;
          return (
            <button
              key={g.grupo}
              type="button"
              onClick={() => onSelectGrupo(ativo ? 0 : g.grupo)}
              className={`min-w-[138px] shrink-0 snap-start sm:min-w-0 rounded-xl border backdrop-blur-md px-3.5 py-2.5 text-left transition ${
                ativo
                  ? 'border-white/25 bg-white/[0.09]'
                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-100">
                  Bolão #{String(g.grupo).padStart(2, '0')}
                </span>
                <span className="font-mono text-zinc-500 tabular-nums">
                  {g.totalJogos}j
                </span>
              </div>
              <p
                className={`mt-1 text-[11px] tabular-nums ${
                  temDezenasAtivas && premiados > 0
                    ? 'text-emerald-400 font-medium'
                    : 'text-zinc-500'
                }`}
              >
                {temDezenasAtivas
                  ? premiados > 0
                    ? `${premiados} premiado(s)`
                    : '0 prêmios'
                  : 'Aguardando dezenas'}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
