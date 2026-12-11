import { RotateCcw, Search } from 'lucide-react';
import {
  CARTOES_POR_GRUPO,
  GRUPOS_DISPONIVEIS,
} from '../../../shared/domain/bolaoConstants';
import type { FiltrosBolao } from '../../../shared/domain/bolao.types';
import { formatarCartao } from '../../../shared/domain/matchEngine';
import { GlassCard } from '../../../shared/ui/GlassCard';

interface FiltrosBarProps {
  filtros: FiltrosBolao;
  onGrupoChange: (grupo: number) => void;
  onCartaoChange: (cartao: number) => void;
  onBuscaJogoChange: (busca: string) => void;
  onApenasPremiadosChange: (apenas: boolean) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const CARTOES_LISTA = Array.from({ length: CARTOES_POR_GRUPO }, (_, i) => i + 1);

export function FiltrosBar({
  filtros,
  onGrupoChange,
  onCartaoChange,
  onBuscaJogoChange,
  onApenasPremiadosChange,
  onReset,
  hasActiveFilters,
}: FiltrosBarProps) {
  return (
    <GlassCard className="p-3.5 sm:p-4 space-y-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onGrupoChange(0)}
          className={`min-h-9 shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            filtros.grupo === 0
              ? 'bg-white text-zinc-950'
              : 'border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100'
          }`}
        >
          Todos (5)
        </button>
        {GRUPOS_DISPONIVEIS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onGrupoChange(g)}
            className={`min-h-9 shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filtros.grupo === g
                ? 'bg-white text-zinc-950'
                : 'border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100'
            }`}
          >
            Bolão #{String(g).padStart(2, '0')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 items-center">
        <select
          aria-label="Filtrar por cartão"
          value={filtros.cartao}
          onChange={(e) => onCartaoChange(Number(e.target.value))}
          className="h-11 sm:h-10 rounded-xl border border-white/10 bg-black/40 px-3 text-base sm:text-sm text-zinc-100 focus:border-white/30 focus:outline-none"
        >
          <option value={0} className="bg-zinc-950">
            Cartões (01–28)
          </option>
          {CARTOES_LISTA.map((c) => (
            <option key={c} value={c} className="bg-zinc-950">
              Cartão {formatarCartao(c)}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={filtros.buscaJogo}
            onChange={(e) => onBuscaJogoChange(e.target.value)}
            placeholder="Jogo (001–084)"
            aria-label="Buscar por número do jogo"
            className="h-11 sm:h-10 w-full rounded-xl border border-white/10 bg-black/40 pl-9 pr-3 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
          />
        </div>

        <div className="col-span-2 sm:col-span-1 flex items-center justify-between gap-2 pt-0.5 sm:pt-0">
          <button
            type="button"
            role="switch"
            aria-checked={filtros.apenasPremiados}
            onClick={() => onApenasPremiadosChange(!filtros.apenasPremiados)}
            className="inline-flex min-h-10 items-center gap-2.5 text-xs sm:text-sm font-medium text-zinc-200 select-none"
          >
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition ${
                filtros.apenasPremiados
                  ? 'border-emerald-400/50 bg-emerald-500/30'
                  : 'border-white/10 bg-black/50'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                  filtros.apenasPremiados
                    ? 'translate-x-4 bg-emerald-400'
                    : 'translate-x-0.5 bg-zinc-400'
                }`}
              />
            </span>
            <span>Apenas premiados (4+)</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpar
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
