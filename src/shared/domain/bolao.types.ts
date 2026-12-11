export type PremioTipo = 'SENA' | 'QUINA' | 'QUADRA' | null;

export type ConferenciaModo = 'oficial' | 'simulacao';

export interface Jogo {
  readonly id: string;
  readonly grupo: number;
  readonly num_jogo: number;
  readonly cartao: number;
  readonly dezenas: readonly number[];
  readonly manual: boolean;
}

export interface SorteioOficial {
  readonly dezenas: readonly number[];
  readonly concurso: string;
  readonly publicado: boolean;
  readonly updatedAt: string | null;
  readonly updatedBy?: string | null;
}

export interface JogoAvaliado extends Jogo {
  readonly acertos: number;
  readonly dezenasAcertadas: readonly number[];
  readonly premio: PremioTipo;
}

export interface CartaoAgrupado {
  readonly key: string;
  readonly grupo: number;
  readonly cartao: number;
  readonly jogos: readonly JogoAvaliado[];
  readonly maiorAcerto: number;
  readonly temManual: boolean;
}

export interface ResumoGrupo {
  readonly grupo: number;
  readonly totalJogos: number;
  readonly senas: number;
  readonly quinas: number;
  readonly quadras: number;
}

export interface ResumoGeralBolao {
  readonly totalJogos: number;
  readonly senas: number;
  readonly quinas: number;
  readonly quadras: number;
  readonly totalPremiados: number;
  readonly porGrupo: readonly ResumoGrupo[];
}

export interface FiltrosBolao {
  readonly grupo: number; // 0 = todos
  readonly cartao: number; // 0 = todos
  readonly buscaJogo: string;
  readonly apenasPremiados: boolean;
}

export interface CsvRowError {
  readonly linha: number;
  readonly motivo: string;
  readonly conteudo: string;
}

export interface CsvParseResult {
  readonly jogos: readonly Jogo[];
  readonly erros: readonly CsvRowError[];
  readonly totalLinhasLidas: number;
}
