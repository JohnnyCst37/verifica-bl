import {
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
  formatarDezena,
  validarDezenas,
} from '../../../shared/domain/matchEngine';

function parseGrupo(raw: string): number {
  const match = raw.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : Number.NaN;
}

function parseIntStrict(raw: string): number {
  const cleaned = raw.trim().replace(/\D/g, '');
  return cleaned ? Number.parseInt(cleaned, 10) : Number.NaN;
}

function extractDezenasFromRow(cols: readonly string[]): number[] {
  // Suporta formato com 6 colunas (d1..d6 a partir do índice 2) ou coluna única combinada.
  const tail = cols.slice(2).map((c) => c.trim()).filter(Boolean);
  if (tail.length === 1) {
    const tokens = tail[0].match(/\d+/g) ?? [];
    return tokens.map((t) => Number.parseInt(t, 10));
  }
  return tail.slice(0, 6).map((token) => parseIntStrict(token));
}

function isHeaderLine(cols: readonly string[]): boolean {
  const joined = cols.join(';').toLowerCase();
  return (
    joined.includes('grupo') ||
    joined.includes('bolao') ||
    joined.includes('bolão') ||
    joined.includes('num_jogo') ||
    joined.includes('dezena')
  );
}

export function parseControleBoloesCsv(csvContent: string): CsvParseResult {
  const cleanText = csvContent.replace(/^\uFEFF/, '');
  const lines = cleanText.split(/\r?\n/).filter((line) => line.trim() !== '');

  const jogos: Jogo[] = [];
  const erros: CsvRowError[] = [];
  const seenIds = new Set<string>();

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const cols = line.split(';').map((c) => c.trim());

    if (index === 0 && isHeaderLine(cols)) return;
    if (cols.length < 3) {
      erros.push({ linha: lineNumber, motivo: 'Colunas insuficientes.', conteudo: line });
      return;
    }

    const grupo = parseGrupo(cols[0]);
    const numJogo = parseIntStrict(cols[1]);
    if (!Number.isInteger(grupo) || grupo < 1 || grupo > TOTAL_GRUPOS) {
      erros.push({ linha: lineNumber, motivo: `Grupo inválido (${cols[0]}).`, conteudo: line });
      return;
    }
    if (!Number.isInteger(numJogo) || numJogo < 1 || numJogo > JOGOS_POR_GRUPO) {
      erros.push({
        linha: lineNumber,
        motivo: `Número de jogo inválido (${cols[1]}).`,
        conteudo: line,
      });
      return;
    }

    const rawDezenas = extractDezenasFromRow(cols);
    const validation = validarDezenas(rawDezenas);
    if (!validation.valid) {
      erros.push({
        linha: lineNumber,
        motivo: validation.error ?? 'Dezenas inválidas.',
        conteudo: line,
      });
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
      cartao: calcularCartao(numJogo),
      dezenas: validation.normalized,
      manual: numJogo === JOGO_MANUAL_NUMERO,
    });
  });

  return { jogos, erros, totalLinhasLidas: lines.length };
}

export function generateSampleCsv(jogos: readonly Jogo[]): string {
  const header = 'grupo;num_jogo;d1;d2;d3;d4;d5;d6';
  const rows = jogos.map((j) =>
    [
      j.grupo,
      String(j.num_jogo).padStart(3, '0'),
      ...j.dezenas.map(formatarDezena),
    ].join(';'),
  );
  return [header, ...rows].join('\n');
}
