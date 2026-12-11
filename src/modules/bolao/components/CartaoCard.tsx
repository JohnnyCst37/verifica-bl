import { memo } from 'react';
import { Pencil, Ticket } from 'lucide-react';
import type { CartaoAgrupado, JogoAvaliado } from '../../../shared/domain/bolao.types';
import { formatarCartao, formatarJogo } from '../../../shared/domain/matchEngine';
import { DezenaBall } from '../../../shared/ui/DezenaBall';
import { GlassCard } from '../../../shared/ui/GlassCard';

interface CartaoCardProps {
  cartao: CartaoAgrupado;
  temDezenasAtivas: boolean;
}

function badgeAcertoClasses(jogo: JogoAvaliado): string {
  if (jogo.premio === 'SENA') {
    return 'border border-amber-400/35 bg-amber-400/15 text-amber-300 font-semibold';
  }
  if (jogo.premio === 'QUINA' || jogo.premio === 'QUADRA') {
    return 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 font-semibold';
  }
  return 'border border-white/[0.06] bg-white/[0.04] text-zinc-400';
}

function badgeAcertoTexto(jogo: JogoAvaliado): string {
  const plural = jogo.acertos === 1 ? 'acerto' : 'acertos';
  if (jogo.premio) return `${jogo.acertos} ${plural} · ${jogo.premio}`;
  return `${jogo.acertos} ${plural}`;
}

export const CartaoCard = memo(function CartaoCard({
  cartao,
  temDezenasAtivas,
}: CartaoCardProps) {
  const cardPremiado = temDezenasAtivas && cartao.maiorAcerto >= 4;

  return (
    <GlassCard
      highlight={cardPremiado ? 'emerald' : 'none'}
      className="transition-transform duration-200 hover:-translate-y-0.5"
    >
      <header className="flex items-center justify-between border-b border-dashed border-white/[0.08] bg-black/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-zinc-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200 font-mono">
            Bolão #{String(cartao.grupo).padStart(2, '0')} · Cartão{' '}
            {formatarCartao(cartao.cartao)}
          </span>
        </div>
        {cartao.temManual && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
            <Pencil className="h-2.5 w-2.5" /> Manual
          </span>
        )}
      </header>

      <div className="divide-y divide-white/[0.06]">
        {cartao.jogos.map((jogo) => {
          const acertadasSet = new Set(jogo.dezenasAcertadas);
          return (
            <div key={jogo.id} className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-300 font-mono tabular-nums">
                    Jogo {formatarJogo(jogo.num_jogo)}
                  </span>
                  {jogo.manual && (
                    <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                      Manual 084
                    </span>
                  )}
                </div>

                {temDezenasAtivas && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono tabular-nums ${badgeAcertoClasses(
                      jogo,
                    )}`}
                  >
                    {badgeAcertoTexto(jogo)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-6 gap-1.5 place-items-center">
                {jogo.dezenas.map((dezena) => (
                  <DezenaBall
                    key={dezena}
                    dezena={dezena}
                    variant={
                      temDezenasAtivas && acertadasSet.has(dezena)
                        ? 'matched'
                        : 'default'
                    }
                    size="sm"
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
});
