# Catálogo SSOT (Single Source of Truth)

| Responsabilidade | Arquivo Canônico | Consumidores |
|---|---|---|
| Constantes & Regras do Bolão | `src/shared/domain/bolaoConstants.ts` | Domínio, UI, Admin |
| Tipos Estritos | `src/shared/domain/bolao.types.ts` | Todo o projeto |
| Motor de Conferência & Filtros | `src/shared/domain/matchEngine.ts` | `ConferenciaPage.tsx`, testes |
| Cliente Firebase Guarded | `src/shared/firebase/client.ts` | Services de leitura e escrita |
| Leitura Pública & Realtime | `src/modules/bolao/services/bolaoReadService.ts` | `useBolaoData.ts` |
| Parser CSV (`;`) | `src/modules/admin/services/csvParser.ts` | `useCsvImport.ts`, testes |
| Escrita Batch & Publicação | `src/modules/admin/services/bolaoWriteService.ts` | Hooks do módulo `admin` |
| Autenticação Firebase | `src/modules/admin/services/authService.ts` | `useAdminAuth.ts` |
