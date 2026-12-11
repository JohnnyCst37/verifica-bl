import {
  GRUPOS_DISPONIVEIS,
  JOGOS_POR_GRUPO,
  JOGO_MANUAL_NUMERO,
  MAX_DEZENA,
} from './bolaoConstants';
import type { Jogo, SorteioOficial } from './bolao.types';
import { calcularCartao, criarJogoId } from './matchEngine';

function seededNumber(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function gerarSeisDezenasDeterministicas(grupo: number, numJogo: number): number[] {
  const selecionadas = new Set<number>();
  let offset = 1;
  while (selecionadas.size < 6) {
    const seed = grupo * 10000 + numJogo * 97 + offset * 13;
    const dezena = (Math.floor(seededNumber(seed) * MAX_DEZENA) % MAX_DEZENA) + 1;
    selecionadas.add(dezena);
    offset += 1;
  }
  return Array.from(selecionadas).sort((a, b) => a - b);
}

export function buildDemoJogos(): Jogo[] {
  const jogos: Jogo[] = [];
  for (const grupo of GRUPOS_DISPONIVEIS) {
    for (let numJogo = 1; numJogo <= JOGOS_POR_GRUPO; numJogo += 1) {
      jogos.push({
        id: criarJogoId(grupo, numJogo),
        grupo,
        num_jogo: numJogo,
        cartao: calcularCartao(numJogo),
        dezenas: gerarSeisDezenasDeterministicas(grupo, numJogo),
        manual: numJogo === JOGO_MANUAL_NUMERO,
      });
    }
  }
  return jogos;
}

export const DEMO_SORTEIO_OFICIAL: SorteioOficial = {
  dezenas: [],
  concurso: 'Mega da Virada 2026',
  publicado: false,
  updatedAt: null,
};
