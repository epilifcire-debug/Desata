// Desata! — física e regras das cordas (sem tela: roda igual no navegador e no servidor).
// Cada corda é uma fila de pontos com as duas pontas presas em pinos. A tensão estica a corda e o
// contato impede que uma atravesse a outra, então cordas enroscadas ficam enroscadas de verdade.
export const RAIO = 2.6, ALTO = 0.36, NP = 22, GROSSO = 0.1;
const PASSO = 0.04, VOO = 1.9, CHAO = 0.05; // PASSO: metade da GROSSO no máximo, senão uma corda pula a outra

export const sorteio = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const furo = (i, total) => { const a = i / total * Math.PI * 2; return [RAIO * Math.sin(a), ALTO, -RAIO * Math.cos(a)]; };

export function novoJogo(cordas, furos = cordas * 2 + 2) {
  // arrumado: cordas paralelas, nenhuma cruza
  const ends = Array.from({ length: cordas }, (_, i) => [i, 2 * cordas - 1 - i]);
  const g = { cordas, furos, ends, p: new Float64Array(cordas * NP * 3), voo: null, historia: [], mexeu: 1 };
  ends.forEach(([a, b], c) => {
    const A = furo(a, furos), B = furo(b, furos);
    for (let i = 0; i < NP; i++) for (let k = 0; k < 3; k++) g.p[(c * NP + i) * 3 + k] = A[k] + (B[k] - A[k]) * i / (NP - 1);
  });
  return g;
}
export const livre = (g, h) => Number.isInteger(h) && h >= 0 && h < g.furos && !g.ends.some(e => e.includes(h));
export const ponta = (c, lado) => (c * NP + (lado ? NP - 1 : 0)) * 3;

// começa a levar uma ponta para um furo livre, sempre por cima de todas as outras
export function mover(g, c, lado, destino) {
  if (g.voo || !livre(g, destino)) return false;
  g.historia.push([c, lado, g.ends[c][lado]]); g.ends[c][lado] = destino;
  g.voo = { c, lado, alvo: furo(destino, g.furos), fase: 0 }; g.mexeu = 1;
  return true;
}
// voltar a última jogada por cima desfaz exatamente o que ela enroscou
export function voltar(g) {
  if (g.voo || !g.historia.length) return false;
  const [c, lado, h] = g.historia.pop(); mover(g, c, lado, h); g.historia.pop();
  return true;
}
// arrastar com o dedo: a ponta segue o alvo no alto
export function segura(g, c, lado, x, z) { g.voo = { c, lado, mao: [x, VOO, z] }; g.mexeu = 1; }
export function solta(g, destino) {
  const { c, lado } = g.voo; g.voo = null;
  if (livre(g, destino)) return mover(g, c, lado, destino);
  g.voo = { c, lado, alvo: furo(g.ends[c][lado], g.furos), fase: 1 };
  return false;
}

function vai(p, o, alvo, v) {
  const d = [0, 1, 2].map(k => alvo[k] - p[o + k]), n = Math.hypot(...d), f = n > v ? v / n : 1;
  for (let k = 0; k < 3; k++) p[o + k] += d[k] * f;
  return n <= v;
}
const pares = [];
export function passo(g) {
  const { p, cordas, voo } = g;
  if (voo) {
    const o = ponta(voo.c, voo.lado), v = 0.07;
    if (voo.mao) vai(p, o, voo.mao, v);
    else if (voo.fase === 0) { if (vai(p, o, [p[o], VOO, p[o + 2]], v)) voo.fase = 1; }
    else if (voo.fase === 1) { if (vai(p, o, [voo.alvo[0], VOO, voo.alvo[2]], v)) voo.fase = 2; }
    else if (vai(p, o, voo.alvo, v)) g.voo = null;
  }
  // tensão
  let maior = 0;
  for (let c = 0; c < cordas; c++) for (let i = 1; i < NP - 1; i++) {
    const o = (c * NP + i) * 3;
    let x = (p[o - 3] + p[o + 3]) / 2 - p[o], y = (p[o - 2] + p[o + 4]) / 2 - p[o + 1], z = (p[o - 1] + p[o + 5]) / 2 - p[o + 2];
    const n = Math.hypot(x, y, z), f = n > PASSO ? PASSO / n : 1;
    p[o] += x * f; p[o + 1] = Math.max(CHAO, p[o + 1] + y * f); p[o + 2] += z * f;
  }
  // pares de trechos próximos
  pares.length = 0;
  const M = 0.16, S = NP - 1;
  for (let a = 0; a < cordas; a++) for (let i = 0; i < S; i++) {
    const u = (a * NP + i) * 3;
    const x0 = Math.min(p[u], p[u + 3]) - M, x1 = Math.max(p[u], p[u + 3]) + M, z0 = Math.min(p[u + 2], p[u + 5]) - M, z1 = Math.max(p[u + 2], p[u + 5]) + M;
    const y0 = Math.min(p[u + 1], p[u + 4]) - M, y1 = Math.max(p[u + 1], p[u + 4]) + M;
    for (let b = a + 1; b < cordas; b++) for (let j = 0; j < S; j++) {
      const w = (b * NP + j) * 3, q = p[w], r = p[w + 3];
      if ((q < x0 && r < x0) || (q > x1 && r > x1)) continue;
      const s = p[w + 2], t = p[w + 5]; if ((s < z0 && t < z0) || (s > z1 && t > z1)) continue;
      const e = p[w + 1], h = p[w + 4]; if ((e < y0 && h < y0) || (e > y1 && h > y1)) continue;
      pares.push(u, w, i, j);
    }
  }
  for (let it = 0; it < 14; it++) {
    maior = 0;
    for (let k = 0; k < pares.length; k += 4) maior = Math.max(maior, contato(p, pares[k], pares[k + 1], pares[k + 2], pares[k + 3]));
    if (maior < 0.004) break;
  }
  g.aperto = maior;
}
function contato(p, u, w, i, j) {
  const ax = p[u + 3] - p[u], ay = p[u + 4] - p[u + 1], az = p[u + 5] - p[u + 2];
  const bx = p[w + 3] - p[w], by = p[w + 4] - p[w + 1], bz = p[w + 5] - p[w + 2];
  const rx = p[u] - p[w], ry = p[u + 1] - p[w + 1], rz = p[u + 2] - p[w + 2];
  const A = ax * ax + ay * ay + az * az + 1e-12, E = bx * bx + by * by + bz * bz + 1e-12;
  const F = bx * rx + by * ry + bz * rz, C = ax * rx + ay * ry + az * rz, B = ax * bx + ay * by + az * bz, D = A * E - B * B;
  const lim = v => v < 0 ? 0 : v > 1 ? 1 : v;
  let s = D > 1e-9 ? lim((B * F - C * E) / D) : 0.5, t = (B * s + F) / E;
  if (t < 0) { t = 0; s = lim(-C / A); } else if (t > 1) { t = 1; s = lim((B - C) / A); }
  let nx = rx + ax * s - bx * t, ny = ry + ay * s - by * t, nz = rz + az * s - bz * t;
  const d = Math.hypot(nx, ny, nz); if (d >= GROSSO) return 0;
  if (d < 1e-9) { nx = 0; ny = 1; nz = 0; } else { nx /= d; ny /= d; nz /= d; }
  // pontas presas não se mexem
  const a0 = i ? 1 - s : 0, a1 = i < NP - 2 ? s : 0, b0 = j ? 1 - t : 0, b1 = j < NP - 2 ? t : 0;
  const soma = a0 * a0 + a1 * a1 + b0 * b0 + b1 * b1; if (soma < 1e-6) return 0;
  const f = (GROSSO - d) / soma;
  const e = (o, k) => { p[o] += nx * k; p[o + 1] = Math.max(CHAO, p[o + 1] + ny * k); p[o + 2] += nz * k; };
  e(u, f * a0); e(u + 3, f * a1); e(w, -f * b0); e(w + 3, -f * b1);
  return GROSSO - d;
}

// cruzamentos vistos de cima; também diz quais cordas ainda estão presas
export function cruzamentos(g) {
  const { p, cordas } = g, presa = Array(cordas).fill(false); let n = 0;
  const lado = (a, b, c) => (p[b] - p[a]) * (p[c + 2] - p[a + 2]) - (p[b + 2] - p[a + 2]) * (p[c] - p[a]);
  for (let a = 0; a < cordas; a++) for (let b = a + 1; b < cordas; b++) for (let i = 0; i < NP - 1; i++) for (let j = 0; j < NP - 1; j++) {
    const u = (a * NP + i) * 3, w = (b * NP + j) * 3;
    if (lado(u, u + 3, w) * lado(u, u + 3, w + 3) < 0 && lado(w, w + 3, u) * lado(w, w + 3, u + 3) < 0) { n++; presa[a] = presa[b] = true; }
  }
  return { n, presa };
}
export function assenta(g, folga = 160) { let i = 0; while (g.voo && i++ < 2000) passo(g); for (i = 0; i < folga; i++) passo(g); }

const entrelaca = ([a, b], [c, d]) => { const [l, h] = a < b ? [a, b] : [b, a]; return (c > l && c < h) !== (d > l && d < h); };
// nível: parte do arrumado e embaralha com jogadas válidas; refazer ao contrário sempre resolve
export function nivel(n) {
  const cordas = Math.min(10, 3 + Math.floor((n - 1) / 2)), jogadas = 2 + n + (n > 2 ? 1 : 0), k = Math.min(jogadas, 24);
  const r = sorteio(n * 7919 + 13), g = novoJogo(cordas);
  let ant = -1;
  for (let i = 0; i < k; i++) {
    let melhor = null, nota = -1;
    for (let t = 0; t < 8; t++) {
      const c = Math.floor(r() * cordas), lado = r() < .5 ? 0 : 1, vagas = [...Array(g.furos).keys()].filter(h => livre(g, h)), h = vagas[Math.floor(r() * vagas.length)];
      if (c === ant) continue;
      const e = [...g.ends[c]]; e[lado] = h;
      const v = g.ends.reduce((s, o, x) => s + (x !== c && entrelaca(e, o)), 0) - g.ends.reduce((s, o, x) => s + (x !== c && entrelaca(g.ends[c], o)), 0) + r() * 3 + 9;
      if (v > nota) { nota = v; melhor = [c, lado, h]; }
    }
    if (!melhor) continue;
    ant = melhor[0]; mover(g, ...melhor); assenta(g, 40);
  }
  assenta(g, 200);
  return { ...g, meta: g.historia.length };
}
