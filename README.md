# Conferência Mega da Virada (50 Cotas · 5 Grupos · 420 Jogos)

Aplicação web mobile-first em **React 19 + TypeScript + Tailwind CSS v4 + Firebase (Firestore & Auth)** pronta para Git e deploy automático na Vercel.

## Como funciona o campo de simulação sem risco ao banco?
- **Visitantes (`/`) não têm permissão de escrita:** o banco fica 100% somente-leitura (`allow read: if true; allow write: if isAdmin();` em `firestore.rules`).
- **Único campo editável pelo usuário:** no modo **Simulação**, as 6 dezenas digitadas ficam **apenas na memória do navegador** daquele usuário. O cálculo contra os 420 jogos acontece instantaneamente no front-end (`src/shared/domain/matchEngine.ts`), sem gravar nem alterar nada no Firestore.
- **Resultado Oficial:** é lido em tempo real de `configuracao/sorteio_oficial`, que só o administrador autenticado com a conta Google autorizada (`fernandesjohnnys@gmail.com`) em `/admin` consegue publicar.

---

## Passo a Passo: Firebase -> Git -> Vercel

### 1. Configurar o projeto no Firebase
1. Acesse o [Firebase Console](https://console.firebase.google.com/project/cme-hospital/overview).
2. Em **Build -> Firestore Database**, crie o banco em modo produção e cole o conteúdo do arquivo [`firestore.rules`](./firestore.rules) na aba **Rules** (clique em **Publicar**). As regras permitem escrita apenas para `fernandesjohnnys@gmail.com` com e-mail verificado.
3. Em **Build -> Authentication -> Sign-in method**, ative o provedor **Google**.
4. Em **Build -> Authentication -> Settings -> Authorized domains**, adicione o domínio da Vercel (ex.: `seu-app.vercel.app`) para liberar o popup de login Google em produção.
5. Em **Project Settings (ícone de engrenagem) -> Your apps -> Web (`</>`)**, copie o objeto `firebaseConfig`.

### 2. Testar localmente (opcional)
```bash
cp .env.example .env.local
# Preencha as 6 variáveis VITE_FIREBASE_* no .env.local
npm install
npm run dev
```
*(Sem `.env.local`, o app abre automaticamente em **Modo Demonstração Local** com 420 jogos de exemplo.)*

### 3. Subir no Git e publicar na Vercel
1. Inicialize e envie para o GitHub/GitLab/Bitbucket:
   ```bash
   git init
   git add .
   git commit -m "feat: aplicacao conferencia mega da virada"
   git branch -M main
   git remote add origin <URL_DO_SEU_REPOSITORIO>
   git push -u origin main
   ```
2. Na **Vercel**, clique em **Add New Project**, selecione o repositório e configure as **Environment Variables** com as mesmas 6 chaves do `.env.example` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
3. Faça o deploy (o `vercel.json` já garante o funcionamento das rotas `/` e `/admin`).

### 4. Importar o CSV e gerenciar em `/admin`
- Acesse `https://seu-dominio.vercel.app/admin` e entre com o usuário criado no Firebase Auth.
- Formato aceito para `controle_boloes_v1_5grupos.csv` (delimitador `;`):
  ```csv
  grupo;num_jogo;d1;d2;d3;d4;d5;d6
  1;001;04;12;23;35;48;59
  1;084;05;14;27;33;49;58
  ```
- O sistema calcula automaticamente `cartao = Math.floor((num_jogo - 1) / 3) + 1` e marca o Jogo `084` de cada grupo como **Manual**.

## Comandos Úteis
- `npm test` — executa testes unitários (Vitest)
- `npm run lint` — verifica regras ESLint e proibição de `any`
- `npm run build` — compila TypeScript e gera bundle de produção
- `npm run audit:docs` — valida integridade documental
