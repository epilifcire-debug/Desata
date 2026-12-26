// Som do Desata!, gerado na hora, sem arquivos (veio de efcsys-skills/skills/jogos/modelo/jogo.js).
export function criaSom(chave) {
  let ac, geral, efeitos, chiado, quieto = false;
  try { quieto = localStorage.getItem(chave + '-mudo') === '1'; } catch {}
  const ultimo = {};
  const canal = (v, para) => { const g = ac.createGain(); g.gain.value = v; g.connect(para); return g; };
  function abre() { // só pode ser chamado depois de um toque
    if (!ac) {
      const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return false;
      ac = new A(); geral = canal(quieto ? 0 : 1, ac.destination); efeitos = canal(.8, geral);
      chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
    return true;
  }
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, abre, { capture: true });
  document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
  const envelope = (t, dur, v) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(efeitos); return g; };
  function nota(f0, f1, dur, v = .25, tipo = 'triangle', espera = 0) {
    const t = ac.currentTime + espera, o = ac.createOscillator(); o.type = tipo;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(envelope(t, dur, v)); o.start(t); o.stop(t + dur);
  }
  function sopro(freq, dur, v = .3, tipo = 'lowpass', espera = 0) {
    const t = ac.currentTime + espera, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = chiado; s.loop = true; f.type = tipo; f.frequency.value = freq;
    s.connect(f).connect(envelope(t, dur, v)); s.start(t, Math.random() * .9); s.stop(t + dur);
  }
  const receitas = { // k = variação de tom; n = quantas cordas já estão soltas
    pega: k => { nota(190 * k, 330 * k, .13, .22); sopro(1500, .04, .2, 'bandpass'); },
    encaixe: k => { sopro(1100, .05, .5); nota(210 * k, 95, .1, .4, 'sine'); },
    // cada corda solta sobe um degrau: o ouvido percebe que está chegando perto
    livre: (k, n) => { const f = 392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(n, 10) - 1] / 12); nota(f, f, .18, .2); nota(f * 1.5, f * 1.5, .3, .16, 'triangle', .09); },
    erro: k => nota(230 * k, 170 * k, .16, .2),
    vitoria: () => { [523, 659, 784, 1047].forEach((f, i) => nota(f, f, i === 3 ? .7 : .16, .22, 'triangle', i * .12)); [1319, 1568].forEach((f, i) => nota(f, f, .6, .1, 'sine', .4 + i * .08)); },
  };
  return {
    receitas,
    toca(nome, n) {
      if (!ac || document.hidden) return;
      if (ac.currentTime - (ultimo[nome] ?? -1) < .03) return; ultimo[nome] = ac.currentTime; // mesmo som em cima do outro estoura
      receitas[nome](.95 + Math.random() * .1, n);
    },
    mudo(v) { if (v === undefined) return quieto; quieto = v; try { localStorage.setItem(chave + '-mudo', v ? '1' : '0'); } catch {} geral?.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .01); return v; },
    get saida() { return geral; }, // para medir no teste
  };
}
