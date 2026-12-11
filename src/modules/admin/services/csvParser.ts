import {
  CARTOES_POR_GRUPO,
  JOGOS_POR_GRUPO,
  JOGO_MANUAL_NUMERO,
  TOTAL_GRUPOS,
} from '../../../shared/domain/bolaoConstants';
import type {
  CsvParseResult,
  CsvRowError,
  Jogo,
} from '../../../shared/domain/bolao.types';
import {
  calcularCartao,
  criarJogoId,
  formatarCartao,
  formatarDezena,
  validarDezenas,
} from '../../../shared/domain/matchEngine';

interface CsvColumnMap {
  readonly grupoIdx: number;
  readonly cartaoIdx: number;
  readonly numJogoIdx: number;
  readonly dezenaIdxs: readonly number[];
  readonly jogoCompletoIdx: number;
}

const DEFAULT_COLUMN_MAP: CsvColumnMap = {
  grupoIdx: 0,
  cartaoIdx: -1,
  numJogoIdx: 1,
  dezenaIdxs: [2, 3, 4, 5, 6, 7],
  jogoCompletoIdx: -1,
};

function normalizeHeader(col: string): string {
  return col
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function parseGrupo(raw: string): number {
  const match = raw.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : Number.NaN;
}

function parseIntStrict(raw: string): number {
  const cleaned = raw.trim().replace(/\D/g, '');
  return cleaned ? Number.parseInt(cleaned, 10) : Number.NaN;
}

function isHeaderLine(cols: readonly string[]): boolean {
  const joined = cols.map(normalizeHeader).join(';');
  return (
    joined.includes('grupo') ||
    joined.includes('bolao') ||
    joined.includes('num_jogo') ||
    joined.includes('dezena')
  );
}

function detectColumnMap(headerCols: readonly string[]): CsvColumnMap {
  const norm = headerCols.map(normalizeHeader);

  const grupoIdx = norm.findIndex((h) =>
    ['grupo', 'bolao', 'num_grupo', 'grupo_id'].includes(h),
  );
  const cartaoIdx = norm.findIndex((h) =>
    ['cartao', 'num_cartao', 'n_cartao'].includes(h),
  );
  const numJogoIdx = norm.findIndex((h) =>
    ['num_jogo', 'numero_jogo', 'n_jogo', 'jogo'].includes(h),
  );
  const jogoCompletoIdx = norm.findIndex((h) =>
    ['jogo_completo', 'dezenas', 'numeros'].includes(h),
  );

  const dezenaIdxs: number[] = [];
  norm.forEach((h, idx) => {
    if (/^(?:d|dezena|n|num|bola)[ _-]?[1-6]$/.test(h)) {
      dezenaIdxs.push(idx);
    }
  });

  if (grupoIdx < 0 || numJogoIdx < 0) {
    return DEFAULT_COLUMN_MAP;
  }

  return {
    grupoIdx,
    cartaoIdx,
    numJogoIdx,
    dezenaIdxs:
      dezenaIdxs.length === 6
        ? dezenaIdxs
        : Array.from({ length: 6 }, (_, i) => numJogoIdx + 1 + i),
    jogoCompletoIdx,
  };
}

function extractDezenasFromRow(
  cols: readonly string[],
  map: CsvColumnMap,
): number[] {
  const individuais = map.dezenaIdxs
    .map((idx) => cols[idx]?.trim() ?? '')
    .filter(Boolean);

  if (individuais.length === 6) {
    return individuais.map((token) => parseIntStrict(token));
  }

  if (map.jogoCompletoIdx >= 0 && cols[map.jogoCompletoIdx]) {
    const tokens = cols[map.jogoCompletoIdx].match(/\d+/g) ?? [];
    return tokens.map((t) => Number.parseInt(t, 10));
  }

  const fallbackTail = cols
    .slice(map.numJogoIdx + 1)
    .map((c) => c.trim())
    .filter(Boolean);
  if (fallbackTail.length === 1) {
    const tokens = fallbackTail[0].match(/\d+/g) ?? [];
    return tokens.map((t) => Number.parseInt(t, 10));
  }

  return fallbackTail.slice(0, 6).map((token) => parseIntStrict(token));
}

function resolveCartao(
  cols: readonly string[],
  cartaoIdx: number,
  numJogo: number,
): number {
  if (cartaoIdx >= 0) {
    const parsed = parseIntStrict(cols[cartaoIdx] ?? '');
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= CARTOES_POR_GRUPO) {
      return parsed;
    }
  }
  return calcularCartao(numJogo);
}

export function parseControleBoloesCsv(csvContent: string): CsvParseResult {
  const cleanText = csvContent.replace(/^\uFEFF/, '');
  const lines = cleanText.split(/\r?\n/).filter((line) => line.trim() !== '');

  const jogos: Jogo[] = [];
  const erros: CsvRowError[] = [];
  const seenIds = new Set<string>();
  let columnMap: CsvColumnMap = DEFAULT_COLUMN_MAP;

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const cols = line.split(';').map((c) => c.trim());

    if (index === 0 && isHeaderLine(cols)) {
      columnMap = detectColumnMap(cols);
      return;
    }

    if (cols.length < 3) {
      erros.push({ linha: lineNumber, motivo: 'Colunas insuficientes.', conteudo: line });
      return;
    }

    const rawGrupo = cols[columnMap.grupoIdx] ?? '';
    const rawNumJogo = cols[columnMap.numJogoIdx] ?? '';
    const grupo = parseGrupo(rawGrupo);
    const numJogo = parseIntStrict(rawNumJogo);

    if (!Number.isInteger(grupo) || grupo < 1 || grupo > TOTAL_GRUPOS) {
      erros.push({ linha: lineNumber, motivo: `Grupo inválido (${rawGrupo}).`, conteudo: line });
      return;
    }
    if (!Number.isInteger(numJogo) || numJogo < 1 || numJogo > JOGOS_POR_GRUPO) {
      erros.push({ linha: lineNumber, motivo: `Número de jogo inválido (${rawNumJogo}).`, conteudo: line });
      return;
    }

    const validation = validarDezenas(extractDezenasFromRow(cols, columnMap));
    if (!validation.valid) {
      erros.push({ linha: lineNumber, motivo: validation.error ?? 'Dezenas inválidas.', conteudo: line });
      return;
    }

    const id = criarJogoId(grupo, numJogo);
    if (seenIds.has(id)) {
      erros.push({ linha: lineNumber, motivo: `Jogo duplicado (${id}).`, conteudo: line });
      return;
    }
    seenIds.add(id);

    jogos.push({
      id,
      grupo,
      num_jogo: numJogo,
      cartao: resolveCartao(cols, columnMap.cartaoIdx, numJogo),
      dezenas: validation.normalized,
      manual: numJogo === JOGO_MANUAL_NUMERO,
    });
  });

  return { jogos, erros, totalLinhasLidas: lines.length };
}

export function generateSampleCsv(jogos: readonly Jogo[]): string {
  const header = 'Versao;Grupo;Cartao;Num_Jogo;D1;D2;D3;D4;D5;D6;Jogo_Completo';
  const rows = jogos.map((j) => {
    const dezenasFmt = j.dezenas.map(formatarDezena);
    return [
      'v1',
      `BOLÃO #${String(j.grupo).padStart(2, '0')}`,
      formatarCartao(j.cartao),
      String(j.num_jogo).padStart(3, '0'),
      ...dezenasFmt,
      dezenasFmt.join(' - '),
    ].join(';');
  });
  return [header, ...rows].join('\n');
}
