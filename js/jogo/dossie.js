// Elephant.gov: a Mesa do Dossiê, trabalho final do nível avançado. O caso é sorteado (dossie-caso.js); as nove peças usam
// as bancadas do jogo, ficam guardadas a cada mudança e só são conferidas na entrega. O comitê lê tudo junto e devolve
// com o motivo. Nada daqui entra no certificado.
import { aindaFechada } from './cuidados.js';
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { elefanteVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { liberada } from './progresso.js';
import { gerarCaso, novaSemente } from './dossie-caso.js';

export const ID = 'av-dossie';
const XP = 100;

// ao imprimir, o dossiê aprovado abre sozinho
addEventListener('beforeprint', () => { const d = document.querySelector('.dossie-papel'); if (d) d.open = true; });

// Confere todas as peças de um caso com as respostas guardadas. Devolve um parecer por peça.
export function conferirDossie(caso, respostas) {
  return caso.pecas.map(p => {
    const v = respostas[p.id];
    if (v == null) return { id: p.id, ok: false, branco: true, itens: [L('A peça está em branco.', 'The piece is blank.')] };
    const x = montarExercicio(p.ex);
    x.por(v);
    const r = x.conferir();
    return { id: p.id, ok: !!r.ok, branco: !!r.vazio, itens: r.ok ? [] : r.vazio ? [r.vazio] : r.itens || [r.msg || ''] };
  });
}

export function telaDossie(C, raiz) {
  const mi = C.avancado?.missoes[ID];
  if (!mi || !liberada(C, ID)) { if (mi) aindaFechada(); location.replace('#/casa-forte'); return; }
  const reg = E.missao(ID), temAlgo = v => v != null && (Array.isArray(v) ? v.length > 0 && v.every(z => String(z).trim()) : String(v).trim() !== '');
  if (!reg.dossie?.semente) { reg.dossie = { semente: novaSemente(), respostas: {}, entregas: 0, texto: '', em: 0 }; E.salvar(); } // o caso é o mesmo se a página recarregar; em 0, uma pasta ainda sem uso nunca toma o lugar do rascunho que vem da conta
  let D = reg.dossie, caso = gerarCaso(D.semente), pareceres = null, x = null, atual = -1, inicial = '';
  const F = abrirFoco(raiz, { fechar: '#/casa-forte', rotuloFechar: L('Fechar e voltar à Casa-Forte', 'Close and go back to the Strongroom') });
  raiz.firstElementChild.classList.add('na-mesa');
  const vivo = elefanteVivo({ classe: 'no-palco' }), balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, h('img', { class: 'lado-estante', src: 'img/cf-mesa.webp', alt: '', width: 760, height: 620 }), balao, vivo.el));
  const dizer = o => limpar(balao).append(typeof o === 'string' ? h('p', {}, o) : rico(o));
  const botao = (rot, cls, fn) => h('button', { type: 'button', class: `btn ${cls}`, onclick: fn }, rot);
  const guardar = () => { D.em = Date.now(); reg.dossie = D; E.salvar(); };
  const cheias = () => caso.pecas.filter(p => temAlgo(D.respostas[p.id])).length;
  const focar = () => { const a = F.corpo.querySelector('h1'); a?.focus({ preventScroll: true }); scrollTo({ top: 0 }); };
  const kicker = extra => h('p', { class: 'kicker' }, `${L('Mesa do Dossiê', 'Dossier Table')} · ${caso.empresa}${extra ? ` · ${extra}` : ''}`);
  const pasta = aberta => h('details', { class: 'pasta', ...(aberta ? { open: true } : {}) }, h('summary', {}, L('Pasta do caso: empresa, prazos, regras da casa e quem decide', 'Case folder: company, periods, house rules and who decides')), h('div', { class: 'pasta-in' }, caso.pasta.map(contexto)));

  function largar() { // só guarda o que mudou: folhear a pasta não conta como edição
    if (!x || atual < 0) return;
    const id = caso.pecas[atual].id, v = x.valor();
    if (JSON.stringify(v) === (id in D.respostas ? JSON.stringify(D.respostas[id]) : inicial)) return;
    D.respostas[id] = v; guardar();
  }

  function abertura() {
    x = null; atual = -1; F.progresso(0);
    limpar(F.corpo).append(kicker(L('o trabalho final', 'the final piece of work')), h('h1', { tabindex: '-1' }, tx(mi.titulo)), fala(mi.quem, rico(mi.abertura)),
      h('h2', {}, tx(mi.licao)), h('section', { class: 'ideia' }, mi.ideia.map(p => rico(p))),
      h('section', { class: 'exemplo' }, h('h2', {}, L('Um dossiê que voltou', 'A dossier that was sent back')), rico(mi.exemplo.caso), h('ol', {}, mi.exemplo.passos.map(p => rico(p, 'li')))),
      h('section', { class: 'ideia limites' }, h('h2', {}, L('Até onde vai', 'Where it stops')), rico(mi.limites)), h('section', { class: 'ideia' }, h('h2', {}, L('No trabalho', 'At work')), rico(mi.trabalho)),
      h('details', { class: 'fontes' }, h('summary', {}, L('Fontes conferidas em 24/12/2026', 'Sources checked on 24 December 2026')), h('ul', {}, mi.fontes.map(f => h('li', {}, h('a', { href: f.url, target: '_blank', rel: 'noopener' }, tx(f.t))))),
        h('p', { class: 'small' }, L('Material de estudo, não aconselhamento jurídico. Antes de usar no trabalho, abra a fonte e veja a versão vigente.', 'Study material, not legal advice. Before using this at work, open the source and check the version in force.'))));
    dizer(L('Leia a pasta do caso antes de tudo. Ela responde metade das perguntas.', 'Read the case folder first. It answers half the questions.'));
    limpar(F.botoes).append(botao(cheias() ? L('Voltar à mesa', 'Back to the table') : L('Abrir a pasta', 'Open the folder'), 'ouro', () => peca(0)));
    focar();
  }

  const abas = () => h('nav', { class: 'abas', 'aria-label': L('Peças do dossiê', 'Dossier pieces') }, h('ol', {}, caso.pecas.map((p, k) => {
    const par = pareceres?.[k], feito = temAlgo(D.respostas[p.id]);
    const estado = par ? (par.ok ? L('aceita', 'accepted') : L('devolvida', 'returned')) : feito ? L('preenchida', 'filled in') : L('em branco', 'blank');
    return h('li', {}, h('button', { type: 'button', class: `aba${par ? (par.ok ? ' aceita' : ' devolvida') : feito ? ' feita' : ''}`, 'aria-current': k === atual ? 'step' : null, onclick: () => { largar(); peca(k); } },
      h('span', { class: 'aba-n' }, String(k + 1)), h('span', { class: 'aba-nome' }, tx(p.nome)), h('span', { class: 'aba-est' }, estado)));
  })));

  function peca(k) {
    atual = k;
    const p = caso.pecas[k], par = pareceres?.[k];
    x = montarExercicio(p.ex);
    inicial = JSON.stringify(x.valor());
    if (D.respostas[p.id] != null) x.por(D.respostas[p.id]);
    F.progresso(cheias() / caso.pecas.length);
    const texto = p.id === 'parecer' ? justificativa() : null;
    limpar(F.corpo).append(kicker(L(`peça ${k + 1} de ${caso.pecas.length}`, `piece ${k + 1} of ${caso.pecas.length}`)), abas(),
      h('h1', { tabindex: '-1' }, tx(p.ex.enunciado)), p.ex.apoio ? rico(p.ex.apoio, 'p', { class: 'apoio' }) : null, pasta(k === 0 && !cheias()),
      par && !par.ok ? h('div', { class: 'retorno nao' }, h('p', { class: 'retorno-tit' }, L('O comitê devolveu esta peça', 'The committee returned this piece')), h('ul', { class: 'retorno-itens' }, par.itens.map(i => rico(i, 'li')))) : null,
      par?.ok ? h('div', { class: 'retorno ok' }, h('p', { class: 'retorno-tit' }, L('Peça aceita pelo comitê', 'Piece accepted by the committee'))) : null,
      (p.ex.contexto || []).map(contexto), x.el, texto);
    if (par && !par.ok && !par.branco) x.conferir(); // marca de novo, no lugar, o que foi devolvido
    x.el.addEventListener('change', largar);
    x.el.addEventListener('input', largar);
    dizer(par ? L('Corrija o que voltou e entregue de novo.', 'Fix what came back and submit again.') : L('Aqui não há dica. A pasta do caso e as treze missões são a sua ajuda.', 'There are no hints here. The case folder and the thirteen missions are your help.'));
    const ultima = k === caso.pecas.length - 1;
    limpar(F.botoes).append(k ? botao(L('Peça anterior', 'Previous piece'), 'couro', () => { largar(); peca(k - 1); }) : null,
      !ultima ? botao(L('Próxima peça', 'Next piece'), pareceres ? 'couro' : 'ouro', () => { largar(); peca(k + 1); }) : null,
      ultima || pareceres ? botao(L('Entregar ao comitê', 'Submit to the committee'), 'ouro', entregar) : null);
    focar();
  }
  function justificativa() {
    const ta = h('textarea', { id: 'dos-just', class: 'escrita', rows: '5', maxlength: '1200' });
    ta.value = D.texto || '';
    ta.addEventListener('input', () => { D.texto = ta.value; guardar(); });
    return h('div', { class: 'escrita-g justificativa' }, h('label', { for: 'dos-just' }, L('Sua justificativa, em um parágrafo (o jogo não corrige; ela sai no dossiê impresso)', 'Your justification, in one paragraph (the game doesn\'t grade it; it goes in the printed dossier)')), ta);
  }

  function entregar() {
    largar();
    pareceres = conferirDossie(caso, D.respostas);
    const ok = pareceres.filter(p => p.ok).length, aprovado = ok === caso.pecas.length;
    D.entregas = (D.entregas || 0) + 1;
    ev('resposta', { licao: ID, acertou: aprovado, detalhe: `pecas ${ok}` });
    const primeira = aprovado && !reg.concluida;
    if (aprovado) { D.aprovado = true; E.registrarAtividade(); E.concluirMissao(ID); if (primeira) E.ganharXp(XP); som.fim(); vivo.reagir('feliz'); } else { som.erro(); vivo.reagir('pensa'); }
    guardar();
    resultado(ok, aprovado, primeira);
  }

  function resultado(ok, aprovado, primeira) {
    x = null; atual = -1; F.progresso(ok / caso.pecas.length);
    limpar(F.corpo).append(kicker(L('parecer do comitê', 'the committee\'s verdict')), h('h1', { tabindex: '-1' }, aprovado ? L('O comitê aprovou o dossiê', 'The committee approved the dossier') : L('O comitê devolveu o dossiê', 'The committee returned the dossier')),
      h('p', { class: 'fim-xp' }, L(`${ok} de ${caso.pecas.length} peças aceitas`, `${ok} of ${caso.pecas.length} pieces accepted`)),
      h('ol', { class: 'parecer' }, caso.pecas.map((p, k) => { const r = pareceres[k]; return h('li', { class: r.ok ? 'cheio' : 'parcial' }, h('p', { class: 'par-tit' }, `${tx(p.nome)} · ${r.ok ? L('aceita', 'accepted') : L('devolvida', 'returned')}`),
        r.ok ? null : r.itens.slice(0, 2).map(i => rico(i)), r.ok ? null : h('button', { type: 'button', class: 'btn couro mini', 'aria-label': L(`Rever a peça ${tx(p.nome)}`, `Review the ${tx(p.nome)} piece`), onclick: () => peca(k) }, L('Rever', 'Review'))); })),
      aprovado ? imprimivel() : null);
    dizer(aprovado ? L('Nove peças que dizem a mesma coisa. É raro, e é o que faz um dossiê valer.', 'Nine pieces saying the same thing. It\'s rare, and it\'s what makes a dossier worth something.') : L('Comece pela primeira devolvida: um erro ali costuma puxar os outros.', 'Start with the first one returned: an error there usually drags the others along.'));
    const nova = botao(L('Sortear outra empresa', 'Draw another company'), 'couro', () => {
      if (!aprovado && !nova.dataset.certo) { nova.dataset.certo = '1'; nova.textContent = L('Apagar as respostas e sortear?', 'Erase the answers and redraw?'); return; }
      D = reg.dossie = { semente: novaSemente(), respostas: {}, entregas: 0, texto: '', em: Date.now() }; caso = gerarCaso(D.semente); pareceres = null; guardar(); abertura();
    });
    limpar(F.botoes).append(nova, aprovado ? botao(L('Imprimir ou salvar em PDF', 'Print or save as PDF'), 'couro', () => print()) : null,
      aprovado ? h('a', { class: 'btn ouro', href: '#/casa-forte' }, L('Voltar à Casa-Forte', 'Back to the Strongroom')) : botao(L('Rever a primeira devolvida', 'Review the first returned'), 'ouro', () => peca(pareceres.findIndex(p => !p.ok))));
    focar();
    anunciar(`${F.corpo.querySelector('h1').textContent}. ${primeira ? t('fimXp', { n: XP }) : ''}`);
  }

  // o dossiê aprovado, em texto corrido, para imprimir
  function imprimivel() {
    const linhas = (p, v) => p.ex.tipo === 'preencher'
      ? (() => { let i = 0; return p.ex.linhas.map(ln => h('li', {}, h('b', {}, tx(ln.rot)), ': ', ln.celulas.map(c => { const bruto = v[i++]; const ops = c.t === 'sel' ? (c.lista ? p.ex.listas[c.lista] : c.ops) : null; return `${tx(c.rot)}: ${ops ? tx(ops.find(o => o.id === bruto)?.nome) : bruto}${c.un ? ` ${tx(c.un)}` : ''}`; }).join(' · '))); })()
      : p.ex.tipo === 'regra' ? v.map((r, i) => h('li', {}, h('b', {}, tx(p.ex.regras[i].rotulo)), ': ', h('code', {}, r)))
        : p.ex.tipo === 'controles' ? v.map(id => h('li', {}, tx(p.ex.controles.find(c => c.id === id).nome)))
          : String(v).split('\n').filter(s => s.trim()).map(s => h('li', {}, h('code', {}, s)));
    return h('details', { class: 'dossie-papel' }, h('summary', {}, L('Ver o dossiê completo', 'See the full dossier')),
      h('article', {}, h('h2', {}, `${L('Dossiê de governança', 'Governance dossier')} · ${caso.empresa}`), h('p', { class: 'small' }, L(`Caso fictício nº ${caso.semente}, sorteado no Elephant.gov. Exercício de estudo: não é parecer jurídico nem certificado.`, `Fictional case no. ${caso.semente}, drawn in Elephant.gov. A study exercise: not a legal opinion or a certificate.`)),
        caso.pecas.map((p, k) => h('section', {}, h('h3', {}, `${k + 1}. ${tx(p.nome)}`), h('ul', {}, linhas(p, D.respostas[p.id])))),
        D.texto ? h('section', {}, h('h3', {}, L('Justificativa', 'Justification')), h('p', {}, D.texto)) : null));
  }

  abertura();
}
