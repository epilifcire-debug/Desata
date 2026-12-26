// Desata! — entrega os arquivos do jogo (o jogo roda todo no celular).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { PORT = 80 } = process.env, PUB = fileURLToPath(new URL('./public/', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer(async (req, res) => {
  let arq;
  try { arq = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { arq = '/404'; }
  if (arq === '/health') return res.end('ok');
  arq = arq === '/' ? '/index.html' : normalize(arq); // caminho absoluto normalizado nunca sai de public/
  try {
    const dados = await readFile(join(PUB, arq));
    res.writeHead(200, { 'content-type': TIPOS[extname(arq)] || 'application/octet-stream', 'cache-control': arq === '/sw.js' || arq.endsWith('.html') ? 'no-cache' : 'public, max-age=3600' });
    res.end(dados);
  } catch { res.writeHead(404, { 'content-type': TIPOS['.html'] }); res.end(await readFile(join(PUB, '404.html'))); }
}).listen(PORT, () => console.log('Desata! no ar na porta', PORT));
