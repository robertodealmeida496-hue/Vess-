# Vessó — Assistente PNA

Aplicação web (Next.js, tipo PWA) que corre o assistente **Vessó**, focado na
preparação para o concurso público da Polícia Nacional de Angola.

## Estrutura

```
vesso-pna/
├── app/
│   ├── api/chat/route.ts   ← backend: chama a API da Anthropic com o prompt do Vessó
│   ├── layout.tsx
│   ├── page.tsx            ← interface de chat
│   └── globals.css
├── public/manifest.json
├── package.json
└── .env.example
```

## 1. Correr localmente

```bash
npm install
cp .env.example .env.local   # depois edite e coloque a sua ANTHROPIC_API_KEY
npm run dev
```

Abra http://localhost:3000

## 2. Subir para o GitHub

```bash
cd vesso-pna
git init
git add .
git commit -m "Vessó — assistente PNA"
git branch -M main
git remote add origin https://github.com/SEU_UTILIZADOR/vesso-pna.git
git push -u origin main
```

(Crie primeiro o repositório vazio em github.com/new — sem README, para
evitar conflitos.)

## 3. Deploy na Vercel

1. Aceda a https://vercel.com/new e importe o repositório `vesso-pna`.
2. Em **Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY` → a sua chave da Anthropic
   - `ANTHROPIC_MODEL` (opcional) → `claude-sonnet-5`
3. Clique em **Deploy**. Framework é detetado automaticamente (Next.js).

Depois de cada `git push`, a Vercel faz redeploy automático.

## Notas

- A chave da API **nunca** é exposta ao browser — fica só no servidor
  (`app/api/chat/route.ts`, `runtime = "edge"`).
- O `system prompt` do Vessó está fixo no ficheiro `app/api/chat/route.ts`,
  edite-o ali caso queira ajustar o comportamento.
- Sem base de dados: o histórico da conversa vive apenas na sessão do
  browser (perde-se ao recarregar a página).
