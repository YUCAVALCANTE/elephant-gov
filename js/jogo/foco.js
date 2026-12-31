// Elephant.gov: tela focada das missões, da revisão e do teste "Já sei um pouco" (o mesmo jeito do Coral.py e do Silk.web):
// topo com "‹ Code Fauna", a marca, a barra de progresso e o ✕; conteúdo no centro; botões fixos no piso de couro.
import { oiDaTela } from './espera.js';
import { L } from './i18n.js';
import { h, limpar } from './ui.js';

export function abrirFoco(raiz, { fechar = '#/', rotuloFechar } = {}) {
  document.body.classList.add('em-foco');
  const barra = h('i');
  const caixa = h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso da missão', 'Mission progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, barra);
  const corpo = h('div', { class: 'foco-corpo' });
  const lado = h('aside', { class: 'foco-lado', 'aria-label': L('Elephant e o mapa do caso', 'Elephant and the case map') });
  const botoes = h('div', { class: 'piso-botoes' });
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('span', { class: 'marca' }, 'Elephant', h('b', {}, '.gov')),
      caixa,
      h('a', { class: 'foco-fechar', href: fechar, 'aria-label': rotuloFechar || L('Fechar e voltar à estante', 'Close and go back to the shelves') }, h('span', { 'aria-hidden': 'true' }, '✕'))),
    h('div', { class: 'palco' }, corpo, lado),
    h('div', { class: 'piso' }, h('div', { class: 'piso-dentro' }, botoes))));
  // com a pessoa parada, o bicho à vista dá um oi (o gesto é a classe `acena`, que não mexe na expressão dele)
  const tela = raiz.querySelector('.foco');
  oiDaTela(tela, () => [...tela.querySelectorAll('.no-palco'), ...tela.querySelectorAll('.fala img, .fala-rosto, .retrato')], () => {});
  return {
    corpo, lado, botoes,
    progresso(frac) {
      const p = Math.max(0.03, Math.min(1, frac)); // um fio de ouro já no começo: a barra nunca parece um campo vazio
      barra.style.width = `${(p * 100).toFixed(1)}%`;
      caixa.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    },
  };
}
// No computador, a estante atrás da Elephant encolhe quando a nota presa ao lado precisa do espaço: nada fica por cima de nada.
export function assentarLado(lado) {
  const nota = lado.querySelector('.caso-preso'), base = lado.querySelector('.lado-base'), est = lado.querySelector('.lado-estante');
  if (!nota || !base || !est?.complete) { est?.addEventListener('load', () => assentarLado(lado), { once: true }); return; }
  base.classList.remove('est-2', 'est-3', 'est-solta');
  if (!nota.offsetHeight || getComputedStyle(base).position !== 'fixed') return;
  const fim = nota.getBoundingClientRect().bottom + scrollY + 10;
  if (est.getBoundingClientRect().top >= fim) return;
  base.classList.add('est-2');
  const topo = () => Math.min(est.getBoundingClientRect().top, base.getBoundingClientRect().top);
  if (topo() < fim) base.classList.replace('est-2', 'est-3');
  if (topo() < fim) base.classList.add('est-solta');
}
addEventListener('resize', () => { const l = document.querySelector('.foco-lado'); if (l) assentarLado(l); });
export function fecharFoco() { document.body.classList.remove('em-foco'); }
