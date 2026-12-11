# ADR 0001 — Simulação 100% Client-Side, FinOps Snapshot e Zero Trust no Firestore

- **Status:** Aceito
- **Contexto:** O painel público possui 50 cotistas sem login que precisam conferir o sorteio oficial e também simular 6 dezenas digitadas na tela sem risco de alterar o banco de dados ou estourar a cota gratuita do Firestore.

## Decisões
1. **Campo único de simulação 100% local:** As 6 dezenas digitadas pelo visitante no modo Simulação existem apenas em estado React (`useSimulationMode.ts`) e são avaliadas em memória pelo motor puro `matchEngine.ts`. Nenhuma operação de escrita é disparada no painel público.
2. **Zero Trust via `firestore.rules`:** `configuracao/*` e `jogos/*` aceitam leitura pública (`allow read: if true`) e exigem `request.auth != null` para qualquer escrita.
3. **FinOps (`configuracao/snapshot_jogos`):** Ao importar o CSV ou salvar jogos manuais, o Admin grava os 420 documentos individuais em `jogos` (IDs `G0X_J0YY`) e sincroniza 1 documento compacto `configuracao/snapshot_jogos`, reduzindo cada visita pública de 420 leituras para 1 leitura no Firestore.
