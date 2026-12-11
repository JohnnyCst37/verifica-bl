import { describe, expect, it } from 'vitest';
import type { Jogo } from './bolao.types';
import {
  avaliarBolao,
  calcularCartao,
  filtrarEAgruparCartoes,
  validarDezenas,
} from './matchEngine';

const SAMPLE_JOGOS: Jogo[] = [
  {
    id: 'G01_J001',
    grupo: 1,
    num_jogo: 1,
    cartao: 1,
    dezenas: [4, 12, 23, 35, 48, 59],
    manual: false,
  },
  {
    id: 'G01_J002',
    grupo: 1,
    num_jogo: 2,
    cartao: 1,
    dezenas: [4, 12, 23, 35, 48, 60],
    manual: false,
  },
  {
    id: 'G02_J084',
    grupo: 2,
    num_jogo: 84,
    cartao: 28,
    dezenas: [4, 12, 23, 35, 50, 51],
    manual: true,
  },
];

describe('matchEngine', () => {
  it('calcula o cartao corretamente a partir de num_jogo', () => {
    expect(calcularCartao(1)).toBe(1);
    expect(calcularCartao(3)).toBe(1);
    expect(calcularCartao(4)).toBe(2);
    expect(calcularCartao(84)).toBe(28);
  });

  it('valida 6 dezenas unicas entre 01 e 60', () => {
    expect(validarDezenas([59, 4, 12, 35, 23, 48])).toEqual({
      valid: true,
      normalized: [4, 12, 23, 35, 48, 59],
    });
    expect(validarDezenas([4, 4, 12, 23, 35, 48]).valid).toBe(false);
    expect(validarDezenas([0, 12, 23, 35, 48, 61]).valid).toBe(false);
  });

  it('soma senas, quinas e quadras entre os grupos', () => {
    const { jogosAvaliados, resumo } = avaliarBolao(
      SAMPLE_JOGOS,
      [4, 12, 23, 35, 48, 59],
    );

    expect(resumo.senas).toBe(1);
    expect(resumo.quinas).toBe(1);
    expect(resumo.quadras).toBe(1);
    expect(resumo.totalPremiados).toBe(3);
    expect(jogosAvaliados[2].manual).toBe(true);
    expect(jogosAvaliados[2].premio).toBe('QUADRA');
  });

  it('filtra por grupo, cartao, busca direta e apenas premiados', () => {
    const { jogosAvaliados } = avaliarBolao(
      SAMPLE_JOGOS,
      [4, 12, 23, 35, 48, 59],
    );

    const apenasGrupo2 = filtrarEAgruparCartoes({
      jogos: jogosAvaliados,
      filtros: { grupo: 2, cartao: 0, buscaJogo: '', apenasPremiados: true },
    });

    expect(apenasGrupo2).toHaveLength(1);
    expect(apenasGrupo2[0].temManual).toBe(true);
    expect(apenasGrupo2[0].cartao).toBe(28);
  });
});
