# Desata!

Jogo 3D de desatar cordas (3 a 10 cordas, 30 níveis). PWA instalável, funciona sem internet.

- `public/cordas.js`: física e regras das cordas, sem tela (pode rodar também no servidor).
- `public/index.html`: tabuleiro 3D, regras do jogo e telas.
- `server.mjs`: entrega os arquivos. Sem dependências e sem banco.

## Regras
1. Mude um pino por vez, só para um furo livre.
2. A corda passa sempre por cima das outras. Cordas enroscadas não se atravessam.
3. Vence quando nenhuma corda cruza com outra. Quanto menos jogadas, mais estrelas.

## Rodar e testar
`PORT=3000 npm start` · `npm test` (gera níveis e confere que todos têm solução)

Variável: `PORT` (80 na Shard Cloud).

## Ao publicar versão nova
Troque a versão em `package.json`, `public/index.html` (VERSAO e `?v=`), `public/404.html` e `public/sw.js` (VERSAO e `?v=`).
