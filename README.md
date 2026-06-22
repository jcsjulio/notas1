# Anotações e Lembretes Pessoais

Aplicativo React + Vite com servidor Express para recursos de IA (integração com Gemini).

Repositório: https://github.com/jcsjulio/notas1

## Recursos
- Interface para criar e gerenciar notas e lembretes
- Integração com APIs de IA (TTS, análise de imagem, busca)

## Executar localmente

Pré-requisitos: `Node.js` (>= 18 recomendado)

1. Instalar dependências:

   npm install

2. Copiar variáveis de ambiente e ajustar (se necessário):

   cp .env.example .env.local

   - Defina `GEMINI_API_KEY` em `.env.local` se for usar as rotas que chamam a API Gemini.

3. Rodar em modo desenvolvimento:

   npm run dev

   O servidor fica disponível em http://localhost:3000

4. Build de produção e iniciar:

   npm run build
   npm start

## Publicação no GitHub

O repositório já foi enviado para: https://github.com/jcsjulio/notas1

Se quiser publicar uma versão estática (GitHub Pages), primeiro gere os assets estáticos com `vite build` e adapte o `server.ts`/config para servir apenas os arquivos estáticos.

## Contato

Autor: jcsjulio — wjcsjulio@gmail.com

--
Arquivo atualizado automaticamente via assistente.
