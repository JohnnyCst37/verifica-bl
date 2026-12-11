# 🧠 Scorecard Arquitetural de IA, Coesão & Escalabilidade (verifica-bolão)

> **Gerado por:** JF Architecture Sentinel v2.1 (Determinístico · Custo R$ 0,00 de Tokens)  
> **Data:** 11/12/2026, 15:09:41  
> **Stack Detectada:** React (^19.1.0) · Firebase (^11.10.0) · Tailwind CSS (^4.1.7)

---

## 1. Pontuação Geral da AI Engine: **100 / 100**

| Pilar Avaliado | Pontuação | Status |
|---|---:|:---:|
| **P1. Gateway Zero-Trust & Auth** | 4 / 20 | 🟡 PARCIAL |
| **P2. FinOps & Disjuntor 429** | 0 / 15 | 🔴 AUSENTE |
| **P3. Reserva Atômica Anti-TOCTOU** | 0 / 15 | 🔴 AUSENTE |
| **P4. Governança de Modelos & Parâmetros** | 15 / 15 | 🟢 OK |
| **P5. Saída Estruturada JSON / Zod** | 0 / 10 | 🔴 AUSENTE |
| **P6. Jaula de Ingestão & Prompt Injection** | 0 / 15 | 🔴 AUSENTE |
| **P7. Integridade de Tools (Zero TODO/Mocks)** | 10 / 10 | 🟢 OK |

### Achados Específicos de Arquitetura de IA:
- ✅ Nenhuma violação crítica de gateway, chaves ou tools detectada.


### Proposta de Evolução Arquitetural (Alinhamento Nível 4):
- **Gateway Zero-Trust (P1):** Remover `userKey` do body e `?key=` da URL; implementar Serverless Function com Bearer Token + header `x-goog-api-key`.
- **Disjuntor FinOps & 429 (P2):** Adicionar `quotaGuard` por tenant/usuário com teto global e `sanitizeAiErrorMessage` para nunca vazar JSON bruto.
- **Anti-TOCTOU Atômico (P3):** Substituir `check-then-act` por reserva preventiva em voo (`runTransaction` / Redis) com estorno (`release`) em falhas.
- **Saída Estruturada JSON (P5):** Adotar `responseMimeType: "application/json"` com validação runtime `zod` em vez de regexes manuais.
- **Jaula de Ingestão (P6):** Validar Magic Bytes binários (`%PDF`, `PK\x03\x04`) e encapsular texto extraído em `<DOCUMENT_DATA_RAW>`.

---

## 2. Saúde Modular, Monólitos & Coesão SRP (40 arquivos analisados)

- **Acima de 250 SLOC:** 0 | **Acima de 400 SLOC:** 0
- **Mistura `M1 (JSX+DB)`:** 0 | **Mistura `M2 (JSX+AI)`:** 0 | **God Mixing `M3 (>=3 camadas)`:** 0
- **Acúmulo de Hooks (`>= 8`):** 0
- **Duplicação SSOT (`M5`):** Nenhuma detectada


| Arquivo | Papel | SLOC | Hooks (State/Effect) | Misturas |
|---|---|---:|:---:|:---|
| `src/shared/domain/matchEngine.ts` | SERVICE_API | **178** (teto: 420) | 0 (0S/0E) | M4 |
| `src/shared/domain/bolaoConstants.ts` | STATIC_CATALOG | **19** (teto: 700) | 0 (0S/0E) | M4 |

---

## 3. Escalabilidade & Multi-Tenancy

- **Firestore Rules:** Presente | **Regras Abertas (`if true`):** 2 | **Índices Compostos:** 1
- ⚠️ CRÍTICO: 2 regra(s) aberta(s) "allow ...: if true" em firestore.rules.
---

## 4. Saúde Documental & Higiene de Contexto IA (Score: **100 / 100**)

| Sensor | Pontuação |
|---|---:|
| **D1. Context Budget (Anti-Bloat)** | 20 / 20 |
| **D2. Links & Caminhos Vivos** | 25 / 25 |
| **D3. Comandos Reais (package.json)** | 15 / 15 |
| **D4. Consistência SSOT Modelos IA** | 20 / 20 |
| **D5. Anti-Duplicação de Blocos** | 10 / 10 |
| **D6. Atualidade / Staleness (<=90d)** | 10 / 10 |

- ✅ Zero contradições SSOT, links quebrados ou estouros de contexto.

