import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import {
  CARTOES_POR_GRUPO,
  TOTAL_COTAS,
  TOTAL_GRUPOS,
  TOTAL_JOGOS,
} from '../../../shared/domain/bolaoConstants';

interface BolaoHeaderProps {
  isDemoMode: boolean;
  totalJogosCarregados: number;
}

export function BolaoHeader({
  isDemoMode,
  totalJogosCarregados,
}: BolaoHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-black/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-4 sm:py-3.5">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-400 shadow-inner">
            <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-sm sm:text-lg font-semibold tracking-tight text-white truncate">
                <span className="sm:hidden">Mega da Virada</span>
                <span className="hidden sm:inline">Mega da Virada · Conferência</span>
              </h1>
              {isDemoMode ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-amber-300">
                  <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> Demo
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Ao Vivo
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-zinc-400 truncate">
              {TOTAL_COTAS} cotas · {TOTAL_GRUPOS} grupos ·{' '}
              <span className="hidden sm:inline">{CARTOES_POR_GRUPO} cartões/grupo · </span>
              {totalJogosCarregados || TOTAL_JOGOS} jogos
            </p>
          </div>
        </div>

        <Link
          to="/admin"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.1]"
        >
          <ShieldCheck className="h-4 w-4 text-amber-300" />
          <span className="hidden sm:inline">Área Admin</span>
          <span className="sm:hidden">Admin</span>
        </Link>
      </div>
    </header>
  );
}
