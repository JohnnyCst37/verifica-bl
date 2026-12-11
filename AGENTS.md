# AGENTS.md — Guia Rápido de Agentes

1. Leia `GEMINI.md` e `docs/BRAIN/ACTIVE_ONE.md` antes de editar qualquer arquivo.
2. Mantenha o isolamento modular: UI (`*.tsx`) nunca importa SDK Firebase diretamente.
3. Antes de concluir qualquer alteração, execute:
   - `npm test`
   - `npm run lint`
   - `npm run build`
   - `npm run audit:docs`
4. Atualize `docs/MANAGEMENT/PROGRESS_LOG.md` ao finalizar entregas relevantes.
