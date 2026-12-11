import { TicketX } from 'lucide-react';
import type { CartaoAgrupado } from '../../../shared/domain/bolao.types';
import { GlassCard } from '../../../shared/ui/GlassCard';
import { CartaoCard } from './CartaoCard';

interface CartoesGridProps {
  cartoes: readonly CartaoAgrupado[];
  temDezenasAtivas: boolean;
  loading: boolean;
  onResetFiltros: () => void;
}

export function CartoesGrid({
  cartoes,
  temDezenasAtivas,
  loading,
  onResetFiltros,
}: CartoesGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-52 rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (cartoes.length === 0) {
    return (
      <GlassCard className="flex flex-col items-center justify-center px-4 py-12 text-center">
        <TicketX className="h-10 w-10 text-zinc-500 mb-3" />
        <p className="text-sm font-semibold text-zinc-200">
          Nenhum cartão encontrado com os filtros atuais.
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          Verifique o grupo selecionado ou desative o filtro de apenas premiados.
        </p>
        <button
          type="button"
          onClick={onResetFiltros}
          className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
        >
          Mostrar todos os cartões
        </button>
      </GlassCard>
    );
  }

  const totalJogosVisiveis = cartoes.reduce((acc, c) => acc + c.jogos.length, 0);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          Exibindo <strong className="text-zinc-100 font-mono">{cartoes.length}</strong>{' '}
          cartões (<strong className="text-zinc-100 font-mono">{totalJogosVisiveis}</strong>{' '}
          jogos)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cartoes.map((cartao) => (
          <CartaoCard
            key={cartao.key}
            cartao={cartao}
            temDezenasAtivas={temDezenasAtivas}
          />
        ))}
      </div>
    </section>
  );
}
