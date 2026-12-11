import fs from 'node:fs';
import path from 'node:path';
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

  it('suporta o cabecalho oficial com coluna Cartao (Versao;Grupo;Cartao;Num_Jogo;D1..D6;Jogo_Completo)', () => {
    const csv = [
      '\uFEFFVersao;Grupo;Cartao;Num_Jogo;D1;D2;D3;D4;D5;D6;Jogo_Completo',
      'v1;BOLÃO #01 (GRUPO A);01;001;01;06;21;43;51;52;01 - 06 - 21 - 43 - 51 - 52',
      'v1;BOLÃO #02 (GRUPO B);02;004;02;16;28;36;37;49;02 - 16 - 28 - 36 - 37 - 49',
      'v1;BOLÃO #05 (GRUPO E);28;083;22;23;28;33;48;51;22 - 23 - 28 - 33 - 48 - 51',
    ].join('\n');

    const result = parseControleBoloesCsv(csv);

    expect(result.erros).toHaveLength(0);
    expect(result.jogos).toHaveLength(3);
    expect(result.jogos[0]).toMatchObject({
      id: 'G01_J001',
      grupo: 1,
      cartao: 1,
      num_jogo: 1,
      dezenas: [1, 6, 21, 43, 51, 52],
    });
    expect(result.jogos[1]).toMatchObject({
      id: 'G02_J004',
      grupo: 2,
      cartao: 2,
      num_jogo: 4,
    });
    expect(result.jogos[2]).toMatchObject({
      id: 'G05_J083',
      grupo: 5,
      cartao: 28,
      num_jogo: 83,
    });
  });

  it('importa integralmente o arquivo oficial docs/controle/controle_boloes_v1_5grupos.csv', () => {
    const csvPath = path.resolve(
      process.cwd(),
      'docs/controle/controle_boloes_v1_5grupos.csv',
    );
    const content = fs.readFileSync(csvPath, 'utf8');
    const result = parseControleBoloesCsv(content);

    expect(result.erros).toHaveLength(0);
    expect(result.jogos).toHaveLength(415);

    for (let g = 1; g <= 5; g += 1) {
      expect(result.jogos.filter((j) => j.grupo === g)).toHaveLength(83);
    }

    expect(result.jogos[0]).toMatchObject({
      id: 'G01_J001',
      grupo: 1,
      num_jogo: 1,
      cartao: 1,
      dezenas: [1, 6, 21, 43, 51, 52],
      manual: false,
    });

    const ultimo = result.jogos[result.jogos.length - 1];
    expect(ultimo).toMatchObject({
      id: 'G05_J083',
      grupo: 5,
      num_jogo: 83,
      cartao: 28,
      manual: false,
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
