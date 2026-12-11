export const TOTAL_GRUPOS = 5;
export const CARTOES_POR_GRUPO = 28;
export const JOGOS_POR_CARTAO = 3;
export const JOGOS_POR_GRUPO = CARTOES_POR_GRUPO * JOGOS_POR_CARTAO; // 84
export const TOTAL_JOGOS = TOTAL_GRUPOS * JOGOS_POR_GRUPO; // 420
export const JOGO_MANUAL_NUMERO = 84;
export const TOTAL_COTAS = 50;

export const MIN_DEZENA = 1;
export const MAX_DEZENA = 60;
export const DEZENAS_POR_JOGO = 6;

export const GRUPOS_DISPONIVEIS = [1, 2, 3, 4, 5] as const;

export const FIRESTORE_COLLECTIONS = {
  JOGOS: 'jogos',
  CONFIGURACAO: 'configuracao',
} as const;

export const FIRESTORE_DOCS = {
  SORTEIO_OFICIAL: 'sorteio_oficial',
  SNAPSHOT_JOGOS: 'snapshot_jogos',
} as const;

export const ADMIN_AUTHORIZED_EMAIL = 'fernandesjohnnys@gmail.com';
