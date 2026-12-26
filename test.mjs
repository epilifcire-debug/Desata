import assert from 'node:assert';
import { nivel, voltar, assenta, cruzamentos, novoJogo } from './public/cordas.js';
assert.equal(cruzamentos(novoJogo(10)).n, 0);
for (const n of process.argv[2] ? [+process.argv[2]] : [1,2,3,4,6,8,10,12,15,18,22]) {
  let t = Date.now(); const g = nivel(n); const c = cruzamentos(g).n, ms = Date.now() - t, ap = g.aperto;
  let y=0; for(let i=1;i<g.p.length;i+=3) y=Math.max(y,g.p[i]);
  while (voltar(g)) assenta(g, 60); assenta(g, 300);
  const f = cruzamentos(g).n;
  console.log({ n, cordas: g.cordas, meta: g.meta, cruz: c, aperto: +ap.toFixed(3), alto:+y.toFixed(2), ms, fim: f });
  assert(c > 0); assert.equal(f, 0, 'desfazer tudo tem que soltar tudo (nenhuma corda atravessou outra)');
}
