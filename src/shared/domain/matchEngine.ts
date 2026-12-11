import {
  DEZENAS_POR_JOGO,
  GRUPOS_DISPONIVEIS,
  JOGOS_POR_CARTAO,
  MAX_DEZENA,
  MIN_DEZENA,
} from './bolaoConstants';
import type {
  CartaoAgrupado,
  FiltrosBolao,
  Jogo,
  JogoAvaliado,
  PremioTipo,
  ResumoGeralBolao,
  ResumoGrupo,
} from './bolao.types';

export function calcularCartao(numJogo: number): number {
  return Math.floor((numJogo - 1) / JOGOS_POR_CARTAO) + 1;
}

export function criarJogoId(grupo: number, numJogo: number): string {
  const g = String(grupo).padStart(2, '0');
  const j = String(numJogo).padStart(3, '0');
  return `G${g}_J${j}`;
}

export function formatarDezena(dezena: number): string {
  return String(dezena).padStart(2, '0');
}

export function formatarJogo(numJogo: number): string {
  return String(numJogo).padStart(3, '0');
}

export function formatarCartao(cartao: number): string {
  return String(cartao).padStart(2, '0');
}

export function validarDezenas(dezenas: readonly number[]): {
  valid: boolean;
  error?: string;
  normalized: number[];
} {
  if (dezenas.length !== DEZENAS_POR_JOGO) {
    return {
      valid: false,
      error: `Informe exatamente ${DEZENAS_POR_JOGO} dezenas.`,
      normalized: [],
    };
  }

  const unique = new Set<number>();
  for (const d of dezenas) {
    if (!Number.isInteger(d) || d < MIN_DEZENA || d > MAX_DEZENA) {
      return {
        valid: false,
        error: `Cada dezena deve ser um número inteiro entre 01 e 60.`,
        normalized: [],
      };
    }
    if (unique.has(d)) {
      return {
        valid: false,
        error: `Dezena duplicada detectada (${formatarDezena(d)}).`,
        normalized: [],
      };
    }
    unique.add(d);
  }

  return {
    valid: true,
    normalized: Array.from(unique).sort((a, b) => a - b),
  };
}

export function classificarPremio(acertos: number): PremioTipo {
  if (acertos === 6) return 'SENA';
  if (acertos === 5) return 'QUINA';
  if (acertos === 4) return 'QUADRA';
  return null;
}

export function avaliarJogo(
  jogo: Jogo,
  dezenasSorteadas: ReadonlySet<number>,
): JogoAvaliado {
  if (dezenasSorteadas.size === 0) {
    return { ...jogo, acertos: 0, dezenasAcertadas: [], premio: null };
  }

  const dezenasAcertadas = jogo.dezenas.filter((d) => dezenasSorteadas.has(d));
  const acertos = dezenasAcertadas.length;

  return {
    ...jogo,
    acertos,
    dezenasAcertadas,
    premio: classificarPremio(acertos),
  };
}

export function avaliarBolao(
  jogos: readonly Jogo[],
  dezenasSorteadas: readonly number[],
): { jogosAvaliados: JogoAvaliado[]; resumo: ResumoGeralBolao } {
  const sorteadasSet = new Set(dezenasSorteadas);
  const gruposMap = new Map<number, { total: number; senas: number; quinas: number; quadras: number }>();

  for (const g of GRUPOS_DISPONIVEIS) {
    gruposMap.set(g, { total: 0, senas: 0, quinas: 0, quadras: 0 });
  }

  let senas = 0;
  let quinas = 0;
  let quadras = 0;

  const jogosAvaliados = jogos.map((jogo) => {
    const avaliado = avaliarJogo(jogo, sorteadasSet);
    const stats = gruposMap.get(jogo.grupo);
    if (stats) stats.total += 1;

    if (avaliado.premio === 'SENA') {
      senas += 1;
      if (stats) stats.senas += 1;
    } else if (avaliado.premio === 'QUINA') {
      quinas += 1;
      if (stats) stats.quinas += 1;
    } else if (avaliado.premio === 'QUADRA') {
      quadras += 1;
      if (stats) stats.quadras += 1;
    }
    return avaliado;
  });

  const porGrupo: ResumoGrupo[] = GRUPOS_DISPONIVEIS.map((grupo) => {
    const stats = gruposMap.get(grupo) ?? { total: 0, senas: 0, quinas: 0, quadras: 0 };
    return {
      grupo,
      totalJogos: stats.total,
      senas: stats.senas,
      quinas: stats.quinas,
      quadras: stats.quadras,
    };
  });

  return {
    jogosAvaliados,
    resumo: {
      totalJogos: jogos.length,
      senas,
      quinas,
      quadras,
      totalPremiados: senas + quinas + quadras,
      porGrupo,
    },
  };
}

export function filtrarEAgruparCartoes(params: {
  jogos: readonly JogoAvaliado[];
  filtros: FiltrosBolao;
}): CartaoAgrupado[] {
  const { jogos, filtros } = params;
  const buscaLimpa = filtros.buscaJogo.replace(/\D/g, '');
  const buscaNumero = buscaLimpa ? Number.parseInt(buscaLimpa, 10) : null;

  const filtrados = jogos.filter((jogo) => {
    if (filtros.grupo > 0 && jogo.grupo !== filtros.grupo) return false;
    if (filtros.cartao > 0 && jogo.cartao !== filtros.cartao) return false;
    if (buscaNumero !== null && jogo.num_jogo !== buscaNumero) return false;
    if (filtros.apenasPremiados && jogo.acertos < 4) return false;
    return true;
  });

  const cartoesMap = new Map<string, JogoAvaliado[]>();
  for (const jogo of filtrados) {
    const key = `${jogo.grupo}-${jogo.cartao}`;
    const lista = cartoesMap.get(key);
    if (lista) {
      lista.push(jogo);
    } else {
      cartoesMap.set(key, [jogo]);
    }
  }

  return Array.from(cartoesMap.entries())
    .map(([key, lista]) => {
      const ordenados = [...lista].sort((a, b) => a.num_jogo - b.num_jogo);
      return {
        key,
        grupo: ordenados[0].grupo,
        cartao: ordenados[0].cartao,
        jogos: ordenados,
        maiorAcerto: ordenados.reduce((max, j) => Math.max(max, j.acertos), 0),
        temManual: ordenados.some((j) => j.manual),
      };
    })
    .sort((a, b) => (a.grupo !== b.grupo ? a.grupo - b.grupo : a.cartao - b.cartao));
}
