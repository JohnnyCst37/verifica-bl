# ACTIVE_ONE — Estado Atual do Projeto

- **Projeto:** Conferência Mega da Virada (50 cotas · 5 grupos · 28 cartões/grupo · 420 jogos)
- **Status do Código:** Implementado e pronto para deploy (Git + Vercel) e conexão ao Firebase.
- **Modo Atual:** Funciona imediatamente em Modo Demonstração Local (420 jogos fictícios determinísticos) até que as variáveis `VITE_FIREBASE_*` sejam configuradas.

## Próximos Passos do Usuário (Deploy & Produção)
1. Criar projeto no Firebase Console com **Firestore Database** e **Authentication (E-mail/Senha)**.
2. Publicar as regras de `firestore.rules` e criar o usuário administrador no Firebase Auth.
3. Preencher `.env.local` localmente e as Environment Variables na Vercel.
4. Subir o repositório para o Git e conectar o projeto na Vercel (já com `vercel.json` configurado para SPA).
5. Acessar `/admin`, importar o CSV oficial `controle_boloes_v1_5grupos.csv`, conferir os 5 jogos manuais (`084`) e, em 31/12, publicar as 6 dezenas oficiais.
