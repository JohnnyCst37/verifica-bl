import { describe, expect, it } from 'vitest';
import { parseControleBoloesCsv } from './csvParser';

describe('parseControleBoloesCsv', () => {
  it('faz parse com delimitador ; e calcula cartao e flag manual', () => {
    const csv = [
      '\uFEFFgrupo;num_jogo;d1;d2;d3;d4;d5;d6',
      'Bolão #01;001;04;12;23;35;48;59',
      '1;004;01;02;03;04;05;06',
      '5;084;10;20;30;40;50;60',
    ].join('\n');

    const result = parseControleBoloesCsv(csv);

    expect(result.erros).toHaveLength(0);
    expect(result.jogos).toHaveLength(3);
    expect(result.jogos[0]).toMatchObject({
      id: 'G01_J001',
      grupo: 1,
      num_jogo: 1,
      cartao: 1,
      manual: false,
    });
    expect(result.jogos[1].cartao).toBe(2);
    expect(result.jogos[2]).toMatchObject({
      id: 'G05_J084',
      grupo: 5,
      num_jogo: 84,
      cartao: 28,
      manual: true,
    });
  });

  it('reporta erros de dezenas invalidas ou duplicadas', () => {
    const csv = [
      'grupo;num_jogo;d1;d2;d3;d4;d5;d6',
      '1;001;04;04;23;35;48;59',
      '6;001;04;12;23;35;48;59',
    ].join('\n');

    const result = parseControleBoloesCsv(csv);
    expect(result.jogos).toHaveLength(0);
    expect(result.erros).toHaveLength(2);
  });
});
