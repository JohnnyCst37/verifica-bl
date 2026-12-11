# Topologia C4 — Conferência Mega da Virada

```mermaid
flowchart LR
  Publico["Participante (50 Cotas) - Sem Login"] -->|"HTTPS / SPA"| Vercel["Vercel CDN (React 19 + Vite)"]
  Admin["Administrador"] -->|"HTTPS / /admin"| Vercel
  Vercel -->|"Read-Only (onSnapshot + snapshot_jogos)"| Firestore["Cloud Firestore"]
  Vercel -->|"signInWithEmailAndPassword"| Auth["Firebase Auth"]
  Auth -->|"Token JWT (request.auth != null)"| Firestore
  Vercel -->|"Simulação 6 Dezenas (100% em Memória)"| Engine["matchEngine.ts (Client-Side)"]
```
