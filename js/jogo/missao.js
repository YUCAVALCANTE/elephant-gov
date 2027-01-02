// Elephant.gov: uma missão inteira em tela focada.
// Abertura (o caso e a ideia) → etapas → caso novo (transferência) → regra para o diário → resultado.
import { aindaFechada } from './cuidados.js';
import { nomeCurto } from './nomes.js';
import { t, tx, L } from './i18n.js';
import { h, rico, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco, assentarLado } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { elefanteVivo } from './mascote.js';
import { som, vozDoBicho } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada, fonte, feita } from './progresso.js';
import { ponteAvancada } from './casaforte.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25;

// Nas perguntas de resposta pronta, chutar até acertar não dá a marca máxima. Onde se monta, roda ou escreve, tentar faz parte e não conta.
const RESPOSTA = ['escolha', 'multipla', 'classificar', 'ordenar', 'numero'];

export function telaMissao(C, raiz, id) {
  const mi = fonte(C, id), av = E.ehAvancada(id), volta = av ? '#/casa-forte' : '#/';
  if (!mi || !liberada(C, id)) { if (mi) aindaFechada(); location.replace(volta); return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = mundo.missoes.indexOf(id) + 1;
  const reg = E.missao(id);
  // no avançado há uma página de lição (com exemplo resolvido) e a última etapa é a construção, no lugar do caso novo
  const passos = av ? ['abertura', 'licao', ...mi.etapas.map((_, i) => i), 'regra'] : ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'];
  const total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1);
  const retomou = passo > 0;
  const ganhasAntes = idsGanhas(C, E.estado());
  let xpGanho = 0;
  const F = abrirFoco(raiz, av ? { fechar: volta, rotuloFechar: L('Fechar e voltar à Casa-Forte', 'Close and go back to the Strongroom') } : {});
  const vivo = elefanteVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  const pinoCaso = h('div', { class: 'caso-preso' });
  // nota presa ao lado: o caso na abertura; nas perguntas, as palavras do caso para consultar (não repete o título)
  const notaCaso = () => limpar(pinoCaso).append(h('p', { class: 'nota-tit' }, L('O caso', 'The case')), h('p', { class: 'caso-tit' }, tx(mi.titulo)), rico(mi.resumo || mi.abertura));
  const notaTermos = () => (mi.termos || []).length ? limpar(pinoCaso).append(h('p', { class: 'nota-tit' }, L('Palavras do caso', 'Words in this case')),
    h('dl', { class: 'nota-termos' }, mi.termos.map(tm => h('div', {}, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span'))))) ) : notaCaso();
  notaCaso();
  F.lado.append(pinoCaso, h('div', { class: 'lado-base' }, h('img', { class: 'lado-estante', src: 'img/estante-lado.webp', alt: '', width: 380, height: 520 }), balao, vivo.el));
  const olho = new ResizeObserver(() => assentarLado(F.lado)); olho.observe(pinoCaso); olho.observe(balao);
  ev('licao_inicio', { licao: id });

  const kicker = extra => av ? h('p', { class: 'kicker' }, `${L('Casa-Forte', 'Strongroom')} · ${tx(C.avancado.estacoes.find(e => e.id === mi.estacao).nome)}${extra ? ` · ${extra}` : ''}`) : h('p', { class: 'kicker' }, `${t('mundo', { n: mundo.numero })} · `, nomeCurto(mundo.nome), ` · ${posNoMundo}/3${extra ? ` · ${extra}` : ''}`);
  const dizer = (txt) => { limpar(balao).append(typeof txt === 'string' ? h('p', {}, txt) : rico(txt)); };
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total);
    som.pagina();
    const p = passos[passo];
    if (p === 'abertura') { vivo.reagir('com-ficha'); return abertura(); }
    vivo.neutra();
    if (p === 'licao') return licao();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  function abertura() {
    notaCaso();
    limpar(F.corpo).append(
      kicker(mi.desafio ? t('desafioAto') : ''),
      h('h1', { tabindex: '-1' }, tx(mi.titulo)),
      fala(mi.quem || 'elephant', rico(mi.abertura)),
      av ? h('p', { class: 'apoio' }, L(`Você vai: ${tx(mi.faz)}`, `You will: ${tx(mi.faz)}`)) : h('section', { class: 'ideia' }, h('h2', {}, t('ideia')), rico(mi.ideia)),
      mi.termos?.length ? h('section', { class: 'termos' }, h('h2', {}, t('termos')),
        h('dl', {}, mi.termos.map(x => h('div', { class: 'termo' }, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null);
    dizer(retomou && passo === 0 ? t('retomando') : L('Leia o caso com calma. Depois é com você.', 'Read the case calmly. Then it\'s your turn.'));
    limpar(F.botoes).append(botao(t('comecarMissao'), 'ouro', () => ir(1)));
    focarTitulo();
  }

  // página de lição do avançado: a ideia em parágrafos, um exemplo resolvido passo a passo, limites, o trabalho e as fontes
  function licao() {
    notaCaso();
    limpar(F.corpo).append(kicker(L('a lição', 'the lesson')), h('h1', { tabindex: '-1' }, tx(mi.licao)),
      h('section', { class: 'ideia' }, mi.ideia.map(p => rico(p))),
      (mi.contexto || []).map(contexto),
      h('section', { class: 'exemplo' }, h('h2', {}, L('Exemplo resolvido', 'Worked example')), rico(mi.exemplo.caso), h('ol', {}, mi.exemplo.passos.map(p => rico(p, 'li')))),
      h('section', { class: 'ideia limites' }, h('h2', {}, L('Até onde vai', 'Where it stops')), rico(mi.limites)),
      h('section', { class: 'ideia' }, h('h2', {}, L('No trabalho', 'At work')), rico(mi.trabalho)),
      mi.fontes?.length ? h('details', { class: 'fontes' }, h('summary', {}, L('Fontes conferidas em 24/12/2026', 'Sources checked on 24 December 2026')),
        h('ul', {}, mi.fontes.map(f => h('li', {}, h('a', { href: f.url, target: '_blank', rel: 'noopener' }, tx(f.t))))),
        h('p', { class: 'small' }, L('Norma muda: antes de usar no trabalho, abra a fonte e veja a versão vigente. Isto é material de estudo, não aconselhamento jurídico.', 'Rules change: before using this at work, open the source and check the version in force. This is study material, not legal advice.'))) : null);
    dizer(L('Siga o exemplo com o dedo. O seu caso vem em seguida.', 'Follow the example with your finger. Your case comes next.'));
    limpar(F.botoes).append(botao(L('Ir para a bancada', 'Go to the bench'), 'ouro', () => ir(passo + 1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    notaTermos();
    const x = montarExercicio(ex);
    const constroi = av && indice === mi.etapas.length - 1; // a construção: a dica só vem se a pessoa pedir
    const retorno = h('div', { class: 'retorno', hidden: true });
    let chutes = 0, pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    const certezaEl = (!transf && indice === 0) ? h('fieldset', { class: 'certeza' }, h('legend', {}, t('certeza')),
      ...[1, 2, 3].map(n => { const idc = `cz-${n}`; const r = h('input', { type: 'radio', name: 'certeza', id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); })) : null;
    limpar(F.corpo).append(
      transf ? h('p', { class: 'kicker' }, t('casoNovo')) : kicker(L(`passo\u00a0${indice + 1}\u00a0de\u00a0${mi.etapas.length}`, `step\u00a0${indice + 1}\u00a0of\u00a0${mi.etapas.length}`) + (constroi ? L(' · construção', ' · build') : '')),
      h('h1', { tabindex: '-1' }, tx(ex.enunciado)),
      transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      x.el, certezaEl, retorno);
    dizer(ex.fala || (transf ? L('Caso novo. Mesma ideia, outro lugar.', 'New case. Same idea, different place.') : L('Escolha com calma; dá para tentar de novo.', 'Take your time; you can try again.')));

    const bDica = botao(t('pedirDica'), 'couro', () => {
      if (pista < npistas) {
        pista++;
        dizer(ex.pistas[pista - 1]);
        bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
        vivo.reagir('pensa');
      } else {
        demo = true;
        limpar(balao).append(h('p', { class: 'balao-tit' }, t('exemplo')), rico(ex.explica));
        bDica.disabled = true;
      }
      anunciar(balao.textContent);
    });
    const bVer = botao(t('verificar'), 'ouro', conferir);
    limpar(F.botoes).append(bDica, bVer);
    focarTitulo();

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      retorno.hidden = false;
      if (r.vazio) { limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.vazio)); retorno.className = 'retorno aviso'; retorno.setAttribute('role', 'status'); anunciar(r.vazio); r.foco?.focus(); return; }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (!transf && indice === 0 && certeza) E.registrarPrevisao(id, 0, { certeza, acertou: !!r.ok });
      if (r.ok) {
        resolvido = true;
        x.travar();
        // depois de acertar, a certeza fica marcada e travada; se a pessoa não escolheu, o bloco sai
        if (certezaEl) { if (certeza) certezaEl.querySelectorAll('input').forEach(i => { i.disabled = true; }); else certezaEl.hidden = true; }
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf, erro: chutes });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok'; retorno.setAttribute('role', 'status');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, t('certo')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('calibrou')) : null,
          r.porque ? rico(r.porque) : null, rico(ex.explica));
        dizer(ex.falaOk || L('Isso. Ficou registrado.', 'Right. It\'s on record.'));
        vivo.reagir('feliz'); som.certo();
        limpar(F.botoes).append(botao(t('seguir'), 'ouro', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarRetorno(retorno);
        anunciar(`${t('certo')} ${retorno.textContent}`);
      } else {
        if (RESPOSTA.includes(ex.tipo)) chutes++;
        if (r.porque || r.msg || r.itens) E.registrarErro(id, r.detalhe || '');
        retorno.className = 'retorno nao'; retorno.setAttribute('role', 'alert');
        limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.quase ? t('quase') : t('ainda')),
          certeza === 3 && !transf && indice === 0 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null, r.itens ? h('ul', { class: 'retorno-itens' }, r.itens.map(i => rico(i, 'li'))) : null,
          h('p', { class: 'small' }, L('Ajuste e verifique de novo, ou peça uma dica.', 'Adjust and check again, or get a hint.')));
        vivo.reagir('pensa'); som.erro();
        mostrarRetorno(retorno);
        if (pista === 0 && npistas && !constroi) dizer(ex.pistas[0]), pista = 1, bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
      }
    }
  }

  // no celular, o retorno e a Elephant ficam abaixo da pergunta: rola até eles, acima do piso de botões
  function mostrarRetorno(el) {
    if (!matchMedia('(max-width: 760px)').matches) return;
    const alvo = F.lado.querySelector('.lado-base') || el;
    alvo.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    limpar(F.corpo).append(kicker(), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'livro-razao' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })));
    dizer(L('Essa vai para o diário. Você vai precisar dela.', 'This one goes in the journal. You\'ll need it.'));
    vivo.reagir('feliz');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'ouro', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.registro(id)?.concluida;
    E.concluirMissao(id);
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1);
    som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim')) vozDoBicho(); }, 2100); // depois da música, o bicho comemora
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const lista = av ? C.avancado.ordem : C.ordem;
    const idx = lista.indexOf(id);
    const prox = av ? [...lista.slice(idx + 1), ...lista.slice(0, idx)].find(x => liberada(C, x) && !feita(x)) : lista[idx + 1];
    const projetoAberto = !av && !prox && C.projeto;
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker' }, tx(mi.titulo)),
      h('h1', { tabindex: '-1' }, t('fimTitulo')),
      h('div', { class: 'selo-fim', 'aria-hidden': 'true' }, h('span', {}, '✓')),
      h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
      h('p', { class: 'fim-nivel' }, t('fimNivel', { n: t(`nivel${d}`) })),
      h('p', { class: 'small' }, av && d === 2 ? L('Resolveu com dica. Refaça a construção sem pedir nenhuma para chegar a Transferir.', 'You used a hint. Redo the build without one to reach Transfer.') : t(`nivelExp${d}`)),
      av ? null : ponteAvancada(C, id), avisoNovas(novas)));
    dizer(L('Mais um número com dono, origem e sentido.', 'One more number with an owner, an origin and a meaning.'));
    vivo.reagir('feliz');
    limpar(F.botoes).append(
      botao(av ? L('Voltar à Casa-Forte', 'Back to the Strongroom') : t('paraEstante'), 'couro', () => { location.hash = volta; }),
      prox ? botao(t('proxima'), 'ouro', () => { location.hash = prox === C.avancado?.dossie ? '#/dossie' : `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'ouro', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}`);
  }

  ir(passo);
}
