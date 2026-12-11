# PROGRESS_LOG — Verifica Bolão

## 2026-12-11 — Entrega Inicial (v1.0.0)
- Estruturação modular React 19 + TypeScript Strict + Tailwind CSS v4 + Vite.
- Implementação do painel público `/` (leitura em tempo real de `configuracao/sorteio_oficial`, modo Simulação local sem escrita no banco, resumo de Senas/Quinas/Quadras, filtros por grupo/cartão/jogo/premiados, cards visuais estilo volante com destaque verde nas dezenas acertadas e badge Manual no Jogo 084).
- Implementação da área `/admin` protegida por Firebase Auth (importação em lote via `writeBatch` para `controle_boloes_v1_5grupos.csv` com `;` e `cartao = Math.floor((num_jogo - 1) / 3) + 1`, cadastro dos 5 jogos manuais 084, publicação oficial de 31/12).
- Adição de `firestore.rules`, `vercel.json`, testes unitários Vitest e árvore documental `repo-doctor`.

## 2026-12-11 — Correção de Input de Dezenas + Redesign Dark Glassmorphism (`/glass-spatial-ui-pro`)
- Correção do bug na digitação das dezenas (ex.: digitar `37` sobre `"03"` ou após perda de foco) via `src/shared/ui/dezenaInputUtils.ts`, `onFocus.select()`, remoção de `maxLength={2}` e navegação por `Backspace`/`Arrow`/`Space`/`Enter`, com cobertura de 5 testes unitários em `src/shared/ui/dezenaInputUtils.test.ts`.
- Validação progressiva em `useSimulationMode.ts` para não exibir erro prematuro enquanto o usuário ainda preenche as 6 dezenas.
- Redesign completo em **Dark Glassmorphism Espacial**: `GlassCard` translúcido com `backdrop-blur-xl`, reflexo specular superior, fundo radial obsidian, controles monocromáticos de alto contraste, micro-animações táteis via `motion/react` e acento neon cirúrgico em verde esmeralda/âmbar.
- Login administrativo refatorado para padrão **Split Card V2** em `AdminLoginCard.tsx`.

## 2026-12-11 — Governança JF Architecture Sentinel v2.1 & Push GitHub
- Aplicação completa do `repo-doctor.mjs` (`.sentinel-baseline.json`, `scripts/audit_platform_health.mjs`, `scripts/audit_docs_health.mjs`, `.git/hooks/pre-push` e árvore documental multi-agente com scorecard `100/100`).
- Ajuste em `scripts/audit_platform_health.mjs` para manter bloqueio rígido contra qualquer escrita aberta (`allow write/create/update/delete: if true`), aceitando apenas a leitura pública read-only documentada pela ADR 0001.
- Atualização de `firebase` (`^13.5.0`) e `vitest` (`^5.1.2`) zerando todas as CVEs críticas e altas no `npm audit` (portão `pre-push` aprovado).
- Configuração de `.env.local` para o projeto Firebase `cme-hospital` (fora do controle de versão via `.gitignore`) e push da branch `main` para `https://github.com/JohnnyCst37/verifica-bl`.

## 2026-12-11 — Fix Race Condition nas Dezenas (`37 -> 03`) & Login Google Admin Zero Trust
- Correção definitiva da race condition em `src/shared/ui/DezenasInputRow.tsx`: uso de `valuesRef` sincronizado, adiamento do avanço de foco via `requestAnimationFrame` e leitura direta de `e.currentTarget.value` no `onBlur` (impedindo que o `.focus()` síncrono dispare `onBlur` com valor antigo `"3"` -> `"03"` antes do re-render).
- Migração da autenticação `/admin` para **Google Sign-In** (`GoogleAuthProvider` + `signInWithPopup`) travado em Zero Trust para `fernandesjohnnys@gmail.com` no client (`ADMIN_AUTHORIZED_EMAIL`, `authService.ts`) e nas regras do Firestore (`firestore.rules` com `email_verified == true && email == 'fernandesjohnnys@gmail.com'`).

## 2026-12-11 — Fix Parser CSV Dinâmico (`Versao;Grupo;Num_Jogo;D1..D6;Jogo_Completo`)
- Atualização de `src/modules/admin/services/csvParser.ts` para mapear colunas dinamicamente pelo cabeçalho (eliminando o deslocamento causado pela coluna `Versao` na posição 0 e mantendo retrocompatibilidade com `grupo;num_jogo;d1..d6`).
- Validação em teste unitário (`csvParser.test.ts`) diretamente sobre `docs/controle/controle_boloes_v1_5grupos.csv`: **415 jogos válidos (83 por grupo) e 0 erros**.

## 2026-12-11 — Deploy de Rules em `cme-hospital` & Suporte à Coluna `Cartao` no CSV
- Adição de `firebase.json` e `.firebaserc` apontando para o projeto `cme-hospital` e deploy concluído de `firestore.rules` e `firestore.indexes.json` via Firebase CLI.
- Atualização de `csvParser.ts`, `bolaoWriteService.ts`, `CsvImporterSection.tsx` e `csvParser.test.ts` para suportar nativamente o formato padrão `Versao;Grupo;Cartao;Num_Jogo;D1..D6;Jogo_Completo` (com fallback automático de cálculo de cartão quando ausente).

## 2026-12-11 — Fix Permissão Firestore na Escrita Admin (`Missing or insufficient permissions`)
- Atualização de `firestore.rules` (com deploy imediato em `cme-hospital`): `isAdmin()` valida `email.lower() == 'fernandesjohnnys@gmail.com'` aceitando `email_verified == true || sign_in_provider == 'google.com'`.
- Inicialização de `getAuth(app)` antes de `getFirestore(app)` em `src/shared/firebase/client.ts` e refresh forçado do ID token (`getIdToken(true)`) antes de escritas em `src/modules/admin/services/bolaoWriteService.ts`.

## 2026-12-11 — Refinamento Mobile-First para Smartphones (`/glass-spatial-ui-pro`)
- Ajustes de viewport (`viewport-fit=cover`, `theme-color`), prevenção de zoom automático no iOS (`text-base`/`text-lg` em inputs e selects), `touch-action: manipulation`, safe-area inferior e áreas de toque mínimas `>= 40–44px`.
- Otimização dos componentes do painel `/` e `/admin`: carrossel horizontal com scroll-snap para os 5 grupos em telas estreitas, grades 6x1 simétricas para as dezenas (`grid-cols-6`), `ScrollToTopButton` translúcido flutuante e botões em largura total no celular.
