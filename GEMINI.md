# GEMINI.md — Verifica Bolão (Mega da Virada)

## Stack & Arquitetura
- **Stack:** React 19 + TypeScript (Strict) + Tailwind CSS v4 + Vite + Firebase (Firestore + Auth) + Lucide React.
- **Arquitetura:** Monólito Modular (`src/modules/bolao`, `src/modules/admin`, `src/shared/`).
- **Zero M1 (`JSX + DB`):** Nenhum `.tsx` importa `firebase/*`. Todo I/O Firebase reside exclusivamente em `src/shared/firebase/client.ts`, `src/modules/bolao/services/bolaoReadService.ts` e `src/modules/admin/services/bolaoWriteService.ts`.

## Regras Invioláveis
1. Zero `any` no TypeScript (`@typescript-eslint/no-explicit-any: error`).
2. Painel público (`/`) é **100% read-only** no Firestore; simulação de 6 dezenas roda exclusivamente em memória via `src/shared/domain/matchEngine.ts`.
3. Escritas em `configuracao/*` e `jogos/*` exigem `request.auth != null` nas `firestore.rules`.

## Portões de Verificação
- `npm test`
- `npm run lint`
- `npm run build`
- `npm run audit:docs`

## Referências
- Estado atual: [ACTIVE_ONE.md](docs/BRAIN/ACTIVE_ONE.md)
- Catálogo SSOT: [SSOT_CATALOG.md](docs/architecture/SSOT_CATALOG.md)
- Topologia C4: [C4_TOPOLOGY.md](docs/architecture/C4_TOPOLOGY.md)
- ADR 0001: [0001-public-simulation-and-zero-trust-firestore.md](docs/adr/0001-public-simulation-and-zero-trust-firestore.md)
- Log de Progresso: [PROGRESS_LOG.md](docs/MANAGEMENT/PROGRESS_LOG.md)
