# Desata!

Jogo 3D de desatar cordas (3 a 10 cordas, 30 níveis). PWA instalável, funciona sem internet.

- `docs/cordas.js`: física e regras das cordas, sem tela (pode rodar também no servidor).
- `docs/index.html`: tabuleiro 3D, regras do jogo e telas.
- `server.mjs`: servidor simples para testar no computador (ou para a Shard Cloud, se um dia virar online).

## Regras
1. Mude um pino por vez, só para um furo livre.
2. A corda passa sempre por cima das outras. Cordas enroscadas não se atravessam.
3. Vence quando nenhuma corda cruza com outra. Quanto menos jogadas, mais estrelas.

## Rodar e testar
`PORT=3000 npm start` · `npm test` (gera níveis e confere que todos têm solução)

## Publicar (GitHub Pages)
Settings → Pages → Deploy from a branch → `main` e pasta `/docs`. Depois disso, cada envio para o `main` publica sozinho.

## Ao publicar versão nova
Troque a versão em `package.json`, `docs/index.html` (VERSAO e `?v=`), `docs/404.html` e `docs/sw.js` (VERSAO e `?v=`).
