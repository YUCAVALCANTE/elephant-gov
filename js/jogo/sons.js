// Elephant.gov: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Carimbo, gaveta e trompa do arquivo.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  const batida = (f, t, d, v, tipo = 'triangle', cai = 0.55) => tom(f, t, d, v, tipo, { ate: f * cai, ataque: 0.003 });
  const voz = (t, d, v, alt, formas, { tremor = 0, q = 5, ataque = 0.04, solta = 0.35, tipo = 'sawtooth', ar = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(), linha = (p, L) => L.forEach((x, i) => i ? p.linearRampToValueAtTime(x, t + d * i / (L.length - 1)) : p.setValueAtTime(x, t));
    o.type = tipo; linha(o.frequency, alt.length > 1 ? alt : [alt[0], alt[0]]);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.setValueAtTime(v, t + Math.max(ataque, d * (1 - solta))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let fim = g; if (tremor) { const m = a.createGain(), l = a.createOscillator(), p = a.createGain(); m.gain.value = 0.55; p.gain.value = 0.45; l.frequency.value = tremor; l.connect(p).connect(m.gain); g.connect(m); fim = m; l.start(t); l.stop(t + d); }
    formas.forEach(([L, w]) => { const k = a.createBiquadFilter(), z = a.createGain(); k.type = 'bandpass'; k.Q.value = q; linha(k.frequency, L.length > 1 ? L : [L[0], L[0]]); z.gain.value = w; o.connect(k).connect(z).connect(g); if (ar) sopro(t, d, v * w * ar, L[0], { ate: L.at(-1), q, ataque }); });
    fim.connect(saida); o.start(t); o.stop(t + d + 0.05);
  };
  return { tom, sopro, batida, voz, a, saida };
};
const VOLUME = {certo: 0.24, erro: 0.39, pagina: 0.36, fim: 0.22, bicho: 0.31};
const SONS = {
  pagina: ({ sopro }, t) => { sopro(t, .24, .5, 1500, { ate: 800, q: .6, ataque: .1 }); sopro(t + .24, .05, .4, 700); return .32; },
  certo: ({ batida, sopro, voz }, t) => { batida(200, t, .12, .8); sopro(t, .04, .5, 900); [[349, .12], [523, .26]].forEach(([f, d]) => voz(t + d, .55, .45, [f], [[[500, 1300, 700], 1], [[1600], .15]], { q: 1.2, ataque: .05 })); return .95; },
  erro: ({ sopro, batida, voz }, t) => { sopro(t, .2, .4, 500, { ate: 1100, ataque: .12 }); batida(190, t + .2, .12, .7); voz(t + .25, .45, .5, [233, 220], [[[450, 350], 1]], { q: 1.5, ataque: .05 }); return .8; },
  fim: ({ voz, batida }, t) => { [[349, 0, .16], [349, .18, .16], [466, .36, .16], [587, .54, .3], [466, .88, .16], [698, 1.06, 1]].forEach(([f, d, e]) => [f, f / 2 * 1.003].forEach(x => voz(t + d, e, .36, [x], [[[600, 1800, 1100], 1], [[2600], .15]], { q: 1, ataque: .025 }))); batida(200, t + 1.06, .2, .6); return 2.2; },
  bicho: ({ voz }, t) => { voz(t, 1.05, .8, [390, 620, 780, 720, 460], [[[800, 1300, 1600, 1100], 1], [[2400, 2900, 2500], .7], [[4200], .3]], { q: 2, tremor: 43, ataque: .07, ar: .25 }); voz(t + 1.15, .5, .7, [90, 75], [[[300], 1], [[650], .5]], { q: 3, tremor: 19, ataque: .1 }); return 1.8; } 
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
// dois sons no mesmo instante viram um só
function efeito(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
export const som = { certo: () => efeito('certo'), erro: () => efeito('erro'), pagina: () => efeito('pagina'), fim: () => efeito('fim') };
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}
