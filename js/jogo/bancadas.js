// Elephant.gov: as bancadas do nível avançado. Aqui a pessoa constrói e o jogo executa o que ela construiu:
//   regra       escrever uma ou mais regras e rodá-las sobre registros (os da tela e outros, guardados para a prova)
//   preencher   preencher as folhas de um documento: escolhas, contas e datas
//   grupos      generalizar uma base até ninguém ficar sozinho (k-anonimato)
//   controles   escolher controles com orçamento e ver o risco residual na matriz
//   roteiro     distribuir iniciativas em trimestres, com capacidade e dependências
//   linhagem    escrever o mapa coluna a coluna e perguntar a ele o que quebra
//   contrato    escrever um contrato de dados e testá-lo contra entregas
// Além de conferir(), cada uma sabe dizer e receber a própria resposta: valor() e por(v), usados pelo dossiê.
import { tx, L } from './i18n.js';
import { h, rico, limpar, numeroBR } from './ui.js';
import { rodar, emObjetos, ErroDeRegra } from './regra.js';
import { lerData, medirGrupos, residual, conferirRoteiro, lerLinhagem, impacto, lerContrato, quebras } from './motores.js';

let serie = 0;
const novoId = p => `${p}-b${++serie}`;
const semLinhas = v => v == null || v === '';
const dizerErro = e => { if (e instanceof ErroDeRegra) return L(e.pt, e.en); throw e; };
const plural = (n, a, b) => n === 1 ? a : b;
const celula = v => semLinhas(v)
  ? h('td', { class: 'vazio' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('vazio', 'empty')))
  : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? numeroBR(v) : tx(v));
const tabela = (legenda, cab, corpo) => h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': legenda },
  h('table', { class: 'tab-papel' }, h('caption', {}, legenda), h('thead', {}, h('tr', {}, cab.map(c => h('th', { scope: 'col' }, tx(c))))), h('tbody', {}, corpo)));
export const lerNumero = s => {
  let x = String(s).replace(/[\s%]|R\$/g, '');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(x) && L('pt', 'en') === 'pt') x = x.replace(/\./g, '');
  else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(x) && L('pt', 'en') === 'en') x = x.replace(/,/g, '');
  x = x.replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : NaN;
};
const comando = rot => h('button', { type: 'button', class: 'btn couro mini' }, rot);
// Papel de escrever: rótulo, área de texto e a margem vermelha de caderno
function papelEscrito(rotulo, valor, linhas = 2) {
  const id = novoId('esc');
  const ta = h('textarea', { id, class: 'escrita', rows: String(linhas), spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', maxlength: '3000' });
  ta.value = valor || '';
  return { ta, el: h('div', { class: 'escrita-g' }, h('label', { for: id }, rotulo), ta) };
}

export const BANCADAS = {
  regra(ex) {
    const campos = ex.colunas.map(c => c.id);
    const cru = l => l.map(v => v && typeof v === 'object' ? tx(v) : v); // valor escrito nos dois idiomas: vale o da tela
    const visiveis = emObjetos(campos, ex.linhas.map(cru)), todas = emObjetos(campos, [...ex.linhas, ...(ex.ocultas || []).map(o => o.l)].map(cru));
    const nVis = visiveis.length, sim = tx(ex.sim) || L('passa', 'passes'), nao = tx(ex.nao) || L('barrado', 'blocked');
    const papeis = ex.regras.map(r => papelEscrito(tx(r.rotulo), tx(r.inicial)));
    const marcas = [], trs = [];
    const tab = tabela(tx(ex.legenda) || L('Registros', 'Records'), [...ex.colunas.map(c => c.nome ? `${tx(c.nome)}` : c.id), L('Resultado', 'Result')],
      ex.linhas.map((l, i) => { const m = h('td', { class: 'res' }, '·'); marcas[i] = m; const tr = h('tr', {}, l.map(celula), m); trs[i] = tr; return tr; }));
    const resumo = h('p', { class: 'regras-resumo', role: 'status' }, L('Escreva e rode: o resultado aparece na última coluna.', 'Write and run: the result shows in the last column.'));
    const saida = tab_ => papeis.map(p => rodar(p.ta.value, campos, tab_));
    // cada regra é executada sozinha; o registro passa quando passa em todas
    const juntar = rs => rs[0].map((_, i) => rs.every(r => r[i]));
    function nota(rs, n) { // qualidade ponderada: soma de peso × % que passa
      const pesos = ex.regras.map(r => r.peso ?? 0), total = pesos.reduce((a, b) => a + b, 0);
      return total ? Math.round(rs.reduce((s, r, k) => s + pesos[k] * r.slice(0, n).filter(Boolean).length / n, 0) / total * 1000) / 10 : null;
    }
    function pintar() {
      try {
        const rs = saida(visiveis), j = juntar(rs);
        j.forEach((ok, i) => {
          const quais = rs.map((r, k) => r[i] ? 0 : k + 1).filter(Boolean);
          marcas[i].textContent = ok ? sim : ex.regras.length > 1 ? `${nao} (${quais.join(', ')})` : nao;
          trs[i].classList.toggle('barrado', ok === !!ex.marcaSim);
        });
        const n = j.filter(Boolean).length, nt = nota(rs, nVis);
        resumo.textContent = `${L(`${n} de ${nVis}: ${sim}`, `${n} of ${nVis}: ${sim}`)}${nt == null ? '' : L(` · nota ponderada ${numeroBR(nt)}`, ` · weighted score ${nt}`)}`;
        return true;
      } catch (e) { resumo.textContent = dizerErro(e); marcas.forEach((m, i) => { m.textContent = '·'; trs[i].classList.remove('barrado'); }); return false; }
    }
    const b = comando(L('Rodar', 'Run'));
    b.addEventListener('click', pintar);
    papeis.forEach(p => p.ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); pintar(); } }));
    const mostrar = i => campos.map(c => `${c} = ${semLinhas(todas[i][c]) ? L('vazio', 'empty') : todas[i][c]}`).join(' · ');
    return {
      el: h('div', { class: 'bancada' },
        h('div', { class: 'campos-da-regra' }, h('b', {}, L('Campos: ', 'Fields: ')), ex.colunas.map(c => [h('code', {}, c.id), c.desc ? h('span', {}, ` ${tx(c.desc)}`) : null, ' '])),
        ex.ajuda ? rico(ex.ajuda, 'p', { class: 'ajuda-regra' }) : null,
        papeis.map(p => p.el), h('p', { class: 'acoes-b' }, b), resumo, tab),
      focar: () => papeis[0].ta,
      conferir() {
        if (papeis.some(p => !p.ta.value.trim())) return { vazio: L('Escreva a regra antes de verificar.', 'Write the rule before checking.') };
        const erro = [];
        papeis.forEach((p, k) => { try { rodar(p.ta.value, campos, todas); } catch (e) { erro.push(`${ex.regras.length > 1 ? `${tx(ex.regras[k].rotulo)}: ` : ''}${dizerErro(e)}`); } });
        if (erro.length) { pintar(); return { ok: false, msg: erro.join(' '), detalhe: 'sintaxe' }; }
        pintar();
        const certo = ex.regras.map(r => rodar(tx(r.solucao), campos, todas)), veio = saida(todas);
        const itens = [];
        ex.regras.forEach((r, k) => {
          const dif = todas.map((_, i) => i).filter(i => certo[k][i] !== veio[k][i]);
          if (!dif.length) return;
          const naTela = dif.filter(i => i < nVis), i = naTela[0] ?? dif[0], porque = i < nVis ? ex.porques?.[i] : ex.ocultas[i - nVis].porque;
          const pref = ex.regras.length > 1 ? `${tx(r.rotulo)}: ` : '';
          const deu = veio[k][i] ? sim : nao, devia = certo[k][i] ? sim : nao;
          itens.push(pref + (naTela.length
            ? L(`${naTela.length} ${plural(naTela.length, 'registro da tela saiu trocado', 'registros da tela saíram trocados')}. O da linha ${i + 1} deu “${deu}” e devia dar “${devia}”.`, `${naTela.length} ${plural(naTela.length, 'record on screen came out wrong', 'records on screen came out wrong')}. Row ${i + 1} gave “${deu}” and should give “${devia}”.`)
            : L(`Funciona nos registros da tela, mas falha num que chegou depois: ${mostrar(i)}. Deu “${deu}” e devia dar “${devia}”.`, `It works on the records on screen but fails on one that arrived later: ${mostrar(i)}. It gave “${deu}” and should give “${devia}”.`))
            + (porque ? ` ${tx(porque)}` : ''));
        });
        if (!itens.length) return { ok: true };
        return { ok: false, quase: itens.length === 1 && !/linha|Row/.test(itens[0]), itens, detalhe: `regras ${itens.length}` };
      },
      travar() { papeis.forEach(p => { p.ta.readOnly = true; }); b.disabled = true; },
      valor: () => papeis.map(p => p.ta.value), por(v) { papeis.forEach((p, i) => { p.ta.value = v?.[i] ?? p.ta.value; }); },
    };
  },

  preencher(ex) {
    const cels = [];
    const folhas = ex.linhas.map(ln => h('fieldset', { class: 'folha' }, h('legend', {}, rico(ln.rot, 'span')),
      ln.dados?.length ? h('dl', { class: 'folha-dados' }, ln.dados.map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(typeof v === 'number' ? numeroBR(v) : v))))) : null,
      h('div', { class: 'folha-campos' }, ln.celulas.map(c => {
        const id = novoId('cel'), ops = c.lista ? ex.listas[c.lista] : c.ops;
        const cx = c.t === 'sel'
          ? h('select', { id }, h('option', { value: '' }, L('escolha…', 'choose…')), ops.map(o => h('option', { value: o.id }, tx(o.nome))))
          : h('input', { id, type: 'text', autocomplete: 'off', inputmode: c.t === 'num' ? 'decimal' : 'numeric', placeholder: c.t === 'data' ? L('dd/mm/aaaa', 'dd/mm/yyyy') : null });
        const av = h('p', { class: 'cel-aviso', id: `${id}-a`, hidden: true });
        const cel = { c, cx, av }; cels.push(cel);
        cx.addEventListener('input', () => { cx.classList.remove('errado'); cx.removeAttribute('aria-invalid'); av.hidden = true; });
        return h('div', { class: `cel cel-${c.t}` }, h('label', { for: id }, tx(c.rot)), h('span', { class: 'cel-cx' }, cx, c.un ? h('span', { class: 'num-un' }, tx(c.un)) : null), av);
      }))));
    const lerCel = ({ c, cx }) => c.t === 'sel' ? cx.value : c.t === 'num' ? lerNumero(cx.value) : lerData(cx.value);
    function erroDe(cel) {
      const { c } = cel, v = lerCel(cel);
      if (c.t === 'sel') return [].concat(c.certa).includes(v) ? null : tx(c.porque?.[v] || c.dica) || L('Reveja esta escolha.', 'Review this choice.');
      if (c.t === 'data') return v === c.r ? null : v == null ? L('Escreva a data como dia/mês/ano.', 'Write the date as day/month/year.') : tx(c.erros?.[v] || c.dica);
      if (Number.isNaN(v)) return L('Escreva só o número.', 'Write just the number.');
      const tol = c.tol ?? .05;
      if (Math.abs(v - c.r) <= tol + 1e-9) return null;
      const tip = (c.erros || []).find(([x]) => Math.abs(v - x) <= tol + 1e-9);
      return tx(tip ? tip[1] : c.dica) || L('A conta não fecha.', 'The numbers don\'t add up.');
    }
    return {
      el: h('div', { class: 'bancada folhas' }, folhas), focar: () => cels[0].cx,
      conferir() {
        const faltam = cels.filter(x => !x.cx.value.trim());
        if (faltam.length) return { vazio: L(`${faltam.length} ${plural(faltam.length, 'campo ainda em branco', 'campos ainda em branco')}.`, `${faltam.length} ${plural(faltam.length, 'field still blank', 'fields still blank')}.`), foco: faltam[0].cx };
        let n = 0;
        cels.forEach(x => {
          const e = erroDe(x);
          x.cx.classList.toggle('errado', !!e); x.av.hidden = !e; x.av.textContent = e || '';
          if (e) { n++; x.cx.setAttribute('aria-invalid', 'true'); x.cx.setAttribute('aria-describedby', x.av.id); } else { x.cx.removeAttribute('aria-invalid'); x.cx.removeAttribute('aria-describedby'); }
        });
        if (!n) return { ok: true };
        const primeiro = cels.find(x => !x.av.hidden);
        return { ok: false, quase: n === 1, msg: L(`${n} ${plural(n, 'campo para rever', 'campos para rever')}. O primeiro: ${primeiro.av.textContent}`, `${n} ${plural(n, 'field to review', 'fields to review')}. The first: ${primeiro.av.textContent}`), detalhe: `campos ${n}` };
      },
      travar() { cels.forEach(x => { x.cx.disabled = true; }); },
      valor: () => cels.map(x => x.cx.value), por(v) { cels.forEach((x, i) => { if (v?.[i] != null) x.cx.value = v[i]; }); },
    };
  },

  grupos(ex) {
    const niveis = ex.campos.map(() => 0), fora = new Set();
    const area = h('div', {}), resumo = h('p', { class: 'regras-resumo', role: 'status' });
    const sels = ex.campos.map((c, k) => {
      const id = novoId('gen');
      const s = h('select', { id, onchange: () => { niveis[k] = +s.value; pintar(); } }, c.niveis.map((n, i) => h('option', { value: String(i) }, `${tx(n.nome)} · ${L('perda', 'loss')} ${n.perda}`)));
      return { s, el: h('div', { class: 'cel cel-sel' }, h('label', { for: id }, tx(c.nome)), h('span', { class: 'cel-cx' }, s)) };
    });
    const caixas = [];
    const medir = () => medirGrupos(ex, niveis, [...fora]);
    function pintar() {
      const m = medir();
      resumo.textContent = L(`k = ${m.k} (menor grupo) · ${m.l} ${plural(m.l, 'valor sensível', 'valores sensíveis')} no grupo menos variado · perda ${m.perda}`, `k = ${m.k} (smallest group) · ${m.l} ${plural(m.l, 'sensitive value', 'sensitive values')} in the least varied group · loss ${m.perda}`);
      const de = i => m.grupos.find(g => g.linhas.includes(i));
      ex.linhas.forEach((l, i) => {
        const g = de(i), tr = caixas[i].tr;
        ex.campos.forEach((c, k) => { tr.children[k + 1].textContent = fora.has(i) ? '—' : g.valores[k]; });
        const curto = !fora.has(i) && g.k < ex.meta.k;
        limpar(tr.lastChild).append(fora.has(i) ? L('fora', 'out') : curto ? h('span', { class: 'pouco' }, String(g.k), h('small', {}, g.k === 1 ? L(' sozinho', ' alone') : L(' é pouco', ' too few'))) : String(g.k));
        tr.classList.toggle('fora', fora.has(i));
      });
    }
    const corpo = ex.linhas.map((l, i) => {
      const c = h('input', { type: 'checkbox', 'aria-label': L(`Retirar o registro ${i + 1}`, `Remove record ${i + 1}`), onchange: () => { c.checked ? fora.add(i) : fora.delete(i); pintar(); } });
      const tr = h('tr', {}, h('td', {}, h('span', { class: 'cx-linha' }, c, String(i + 1))), ex.campos.map(() => h('td', {})), h('td', {}, tx(l[ex.campos.length])), h('td', { class: 'num' }));
      caixas[i] = { c, tr };
      return tr;
    });
    area.append(h('div', { class: 'folha folha-campos' }, sels.map(s => s.el)), resumo,
      tabela(tx(ex.legenda), [L('Retirar', 'Remove'), ...ex.campos.map(c => c.nome), ex.sensivel, L('Grupo', 'Group')], corpo));
    area.querySelector('table').classList.add('tab-grupos');
    pintar();
    return {
      el: h('div', { class: 'bancada' }, area), focar: () => sels[0].s,
      conferir() {
        const m = medir(), itens = [];
        if (m.k < ex.meta.k) itens.push(L(`Ainda há grupo com ${m.k} ${plural(m.k, 'pessoa', 'pessoas')}; a meta é ${ex.meta.k}. A coluna Grupo mostra onde.`, `There is still a group with ${m.k} ${plural(m.k, 'person', 'people')}; the target is ${ex.meta.k}. The Group column shows where.`));
        if (ex.meta.l && m.l < ex.meta.l) { const g = m.grupos.find(x => x.l < ex.meta.l); itens.push(L(`No grupo “${g.valores.join(' · ')}” todos têm “${tx(ex.linhas[g.linhas[0]][ex.campos.length])}”: quem sabe que alguém está ali já sabe a resposta, mesmo com k = ${g.k}.`, `In the group “${g.valores.join(' · ')}” everyone has “${tx(ex.linhas[g.linhas[0]][ex.campos.length])}”: whoever knows a person is there already knows the answer, even with k = ${g.k}.`)); }
        if (fora.size > ex.meta.fora) itens.push(L(`Você retirou ${fora.size} registros; o estudo aceita perder até ${ex.meta.fora}.`, `You removed ${fora.size} records; the study accepts losing up to ${ex.meta.fora}.`));
        if (m.perda > ex.meta.perda) itens.push(L(`Perda ${m.perda}: a pesquisa só serve até ${ex.meta.perda}. Generalize menos algum campo.`, `Loss ${m.perda}: the study is only useful up to ${ex.meta.perda}. Generalise some field less.`));
        return itens.length ? { ok: false, quase: itens.length === 1, itens, detalhe: `k ${m.k} l ${m.l} perda ${m.perda}` } : { ok: true };
      },
      travar() { sels.forEach(s => { s.s.disabled = true; }); caixas.forEach(x => { x.c.disabled = true; }); },
      valor: () => ({ niveis: [...niveis], fora: [...fora] }),
      por(v) { if (!v) return; v.niveis.forEach((n, k) => { niveis[k] = n; sels[k].s.value = String(n); }); v.fora.forEach(i => { fora.add(i); caixas[i].c.checked = true; }); pintar(); },
    };
  },

  controles(ex) {
    const ligados = new Set(), resumo = h('p', { class: 'regras-resumo', role: 'status' });
    const caixas = ex.controles.map(c => {
      const id = novoId('ctl');
      const i = h('input', { type: 'checkbox', id, class: 'visualmente-oculto', onchange: () => { i.checked ? ligados.add(c.id) : ligados.delete(c.id); pintar(); } });
      const ef = Object.entries(c.efeito).filter(([, e]) => e.p || e.i).map(([r, e]) => h('span', { class: 'ef' }, h('b', {}, r), ` ${[e.p ? `${L('probabilidade', 'likelihood')} ${e.p}` : '', e.i ? `${L('impacto', 'impact')} ${e.i}` : ''].filter(Boolean).join(', ')}`.replace(/-/g, '−')));
      return { i, c, lab: h('label', { class: 'regra', for: id }, i, h('span', { class: 'chave', 'aria-hidden': 'true' }), h('span', { class: 'ft' }, h('b', {}, tx(c.nome)), h('small', {}, h('span', { class: 'ef' }, `${L('custa', 'costs')} ${c.custo}`), ef.length ? ef : h('span', { class: 'ef' }, L('não muda nenhuma nota', 'changes no score'))))) };
    });
    const matriz = h('table', { class: 'matriz' }), lista = h('ul', { class: 'riscos' });
    function pintar() {
      const r = residual(ex, [...ligados]);
      limpar(matriz).append(h('caption', {}, L('Risco residual: probabilidade (linhas) × impacto (colunas)', 'Residual risk: likelihood (rows) × impact (columns)')),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, h('span', {}, L('Prob. ↓', 'Likel. ↓')), h('span', {}, 'Imp. →')), [1, 2, 3, 4, 5].map(i => h('th', { scope: 'col' }, String(i))))),
        h('tbody', {}, [5, 4, 3, 2, 1].map(p => h('tr', {}, h('th', { scope: 'row' }, String(p)), [1, 2, 3, 4, 5].map(i => {
          const aqui = r.riscos.filter(x => x.p === p && x.i === i);
          return h('td', { class: p * i > ex.apetite ? 'acima' : 'dentro' }, aqui.length ? aqui.map(x => h('b', { class: 'pino' }, x.id)) : h('span', { class: 'mz' }, String(p * i)));
        })))));
      limpar(lista).append(r.riscos.map(x => h('li', { class: x.nota > ex.apetite ? 'acima' : 'dentro' }, h('b', { class: 'pino' }, x.id), h('span', { class: 'rs-nome' }, tx(ex.riscos.find(y => y.id === x.id).nome)),
        h('span', { class: 'rs-conta' }, `${L('prob.', 'likel.')} ${x.p} × ${L('imp.', 'imp.')} ${x.i} = ${x.nota}`), h('span', { class: 'rs-sit' }, `${x.nota !== x.inerente ? L(`era ${x.inerente}, `, `was ${x.inerente}, `) : ''}${x.nota > ex.apetite ? L('acima do apetite', 'above appetite') : L('dentro', 'within')}`))));
      resumo.textContent = L(`Custo ${r.custo} de ${ex.orcamento} · apetite de risco: nota até ${ex.apetite}`, `Cost ${r.custo} of ${ex.orcamento} · risk appetite: score up to ${ex.apetite}`);
    }
    pintar();
    return {
      el: h('div', { class: 'bancada' }, h('section', { class: 'folha riscos-g' }, h('h2', { class: 'folha-tit' }, L('Os riscos agora', 'The risks now')), h('p', { class: 'folha-nota' }, L(`Nota = probabilidade × impacto, cada um de 1 a 5. O apetite vai até ${ex.apetite}. A lista muda a cada controle que você liga.`, `Score = likelihood × impact, each from 1 to 5. The appetite goes up to ${ex.apetite}. The list changes with every control you switch on.`)), lista), h('div', { class: 'regras', role: 'group', 'aria-label': L('Controles', 'Controls') }, caixas.map(c => c.lab)), resumo, h('div', { class: 'matriz-g' }, matriz)),
      focar: () => caixas[0].i,
      conferir() {
        if (!ligados.size) return { vazio: L('Ligue pelo menos um controle.', 'Switch on at least one control.') };
        const r = residual(ex, [...ligados]), itens = [];
        if (r.custo > ex.orcamento) itens.push(L(`Custa ${r.custo} e o orçamento é ${ex.orcamento}. Procure um controle que trate dois riscos de uma vez.`, `It costs ${r.custo} and the budget is ${ex.orcamento}. Look for a control that treats two risks at once.`));
        r.riscos.filter(x => x.nota > ex.apetite).forEach(x => itens.push(L(`${x.id} ficou em ${x.p} × ${x.i} = ${x.nota}, acima de ${ex.apetite}.`, `${x.id} ended at ${x.p} × ${x.i} = ${x.nota}, above ${ex.apetite}.`)));
        for (const ob of ex.obrigatorios || []) if (!ligados.has(ob.id)) itens.push(tx(ob.porque));
        return itens.length ? { ok: false, quase: itens.length === 1, itens, detalhe: `custo ${r.custo}` } : { ok: true };
      },
      travar() { caixas.forEach(c => { c.i.disabled = true; }); },
      valor: () => [...ligados], por(v) { (v || []).forEach(id => { const c = caixas.find(x => x.c.id === id); if (c) { c.i.checked = true; ligados.add(id); } }); pintar(); },
    };
  },

  roteiro(ex) {
    const resumo = h('p', { class: 'regras-resumo', role: 'status' });
    const linhas = ex.itens.map(it => {
      const id = novoId('rot');
      const s = h('select', { id, onchange: pintar }, h('option', { value: '0' }, L('fora do ano', 'not this year')), Array.from({ length: ex.trimestres }, (_, i) => h('option', { value: String(i + 1) }, L(`trimestre ${i + 1}`, `quarter ${i + 1}`))));
      return { it, s, el: h('div', { class: 'folha' }, h('p', { class: 'folha-tit' }, h('label', { for: id }, tx(it.nome))),
        h('p', { class: 'folha-nota' }, L(`esforço ${it.esforco} · fecha ${it.ganho} de lacuna`, `effort ${it.esforco} · closes ${it.ganho} gap points`), it.depende?.length ? L(` · depende de: ${it.depende.map(d => tx(ex.itens.find(x => x.id === d).nome)).join('; ')}`, ` · depends on: ${it.depende.map(d => tx(ex.itens.find(x => x.id === d).nome)).join('; ')}`) : '', it.ate ? L(` · até o trimestre ${it.ate}`, ` · by quarter ${it.ate}`) : ''), s) };
    });
    const plano = () => Object.fromEntries(linhas.map(l => [l.it.id, +l.s.value]));
    function pintar() {
      const p = plano();
      resumo.textContent = Array.from({ length: ex.trimestres }, (_, k) => `T${k + 1}: ${ex.itens.filter(i => p[i.id] === k + 1).reduce((a, i) => a + i.esforco, 0)}/${ex.capacidade}`).join(' · ') + L(` · lacuna fechada: ${conferirRoteiro(ex, p).ganho} de ${ex.ganhoMinimo}`, ` · gap closed: ${conferirRoteiro(ex, p).ganho} of ${ex.ganhoMinimo}`);
    }
    pintar();
    return {
      el: h('div', { class: 'bancada' }, resumo, h('div', { class: 'folhas' }, linhas.map(l => l.el))), focar: () => linhas[0].s,
      conferir() {
        const p = plano();
        if (!Object.values(p).some(Boolean)) return { vazio: L('Ponha pelo menos uma iniciativa num trimestre.', 'Put at least one initiative in a quarter.') };
        const r = conferirRoteiro(ex, p).problemas;
        return r.length ? { ok: false, quase: r.length === 1, itens: r.map(tx).slice(0, 4), detalhe: `problemas ${r.length}` } : { ok: true };
      },
      travar() { linhas.forEach(l => { l.s.disabled = true; }); },
      valor: plano, por(v) { linhas.forEach(l => { if (v?.[l.it.id] != null) l.s.value = String(v[l.it.id]); }); pintar(); },
    };
  },

  linhagem(ex) {
    const papel = papelEscrito(L('Seu mapa, uma linha por coluna de destino', 'Your map, one line per target column'), tx(ex.inicial), ex.altura || 6);
    const id = novoId('imp');
    const sel = h('select', { id }, ex.colunas.map(c => h('option', { value: c }, c)));
    const saida = h('p', { class: 'regras-resumo', role: 'status' });
    const b = comando(L('Perguntar ao mapa', 'Ask the map'));
    b.addEventListener('click', () => { try { const i = impacto(lerLinhagem(papel.ta.value, ex.colunas), sel.value); saida.textContent = i.length ? L(`Pelo seu mapa, mudar ${sel.value} atinge: ${i.join(', ')}.`, `By your map, changing ${sel.value} reaches: ${i.join(', ')}.`) : L(`Pelo seu mapa, mudar ${sel.value} não atinge nada.`, `By your map, changing ${sel.value} reaches nothing.`); } catch (e) { saida.textContent = dizerErro(e); } });
    const certas = () => lerLinhagem(tx(ex.solucao), ex.colunas);
    return {
      el: h('div', { class: 'bancada' }, h('div', { class: 'campos-da-regra' }, h('b', {}, L('Colunas: ', 'Columns: ')), ex.colunas.map(c => [h('code', {}, c), ' '])), papel.el,
        h('div', { class: 'cel cel-sel pergunta-mapa' }, h('label', { for: id }, L('O que quebra se esta coluna mudar?', 'What breaks if this column changes?')), h('span', { class: 'cel-cx' }, sel, b)), saida),
      focar: () => papel.ta,
      conferir() {
        if (!papel.ta.value.trim()) return { vazio: L('Escreva o mapa antes de verificar.', 'Write the map before checking.') };
        let a;
        try { a = lerLinhagem(papel.ta.value, ex.colunas); } catch (e) { return { ok: false, msg: dizerErro(e), detalhe: 'sintaxe' }; }
        const c = certas(), tem = (l, x) => l.some(y => y[0] === x[0] && y[1] === x[1]);
        const falta = c.filter(x => !tem(a, x)), sobra = a.filter(x => !tem(c, x)), itens = [];
        const pq = x => tx(ex.porques?.[`${x[1]}<-${x[0]}`]);
        if (falta.length) itens.push(L(`${falta.length} ${plural(falta.length, 'ligação faltando', 'ligações faltando')}. Uma delas chega em ${falta[0][1]}. ${pq(falta[0])}`, `${falta.length} ${plural(falta.length, 'link missing', 'links missing')}. One of them arrives at ${falta[0][1]}. ${pq(falta[0])}`));
        if (sobra.length) itens.push(L(`${sobra[0][1]} não usa ${sobra[0][0]}. ${pq(sobra[0]) || 'Confira a consulta daquela etapa.'}`, `${sobra[0][1]} doesn't use ${sobra[0][0]}. ${pq(sobra[0]) || 'Check the query for that step.'}`));
        return itens.length ? { ok: false, quase: falta.length + sobra.length === 1, itens, detalhe: `faltam ${falta.length} sobram ${sobra.length}` } : { ok: true };
      },
      travar() { papel.ta.readOnly = true; },
      valor: () => papel.ta.value, por(v) { if (v != null) papel.ta.value = v; },
    };
  },

  contrato(ex) {
    const papel = papelEscrito(L('Contrato de dados', 'Data contract'), tx(ex.inicial), ex.altura || 7);
    const saida = h('ul', { class: 'entregas' }), resumo = h('p', { class: 'regras-resumo', role: 'status' });
    const b = comando(L('Testar as entregas', 'Test the deliveries'));
    const julgar = (c, l) => quebras(c, l);
    function pintar() {
      let c;
      try { c = lerContrato(papel.ta.value); } catch (e) { resumo.textContent = dizerErro(e); limpar(saida); return; }
      const rs = ex.lotes.map(l => [l, julgar(c, l)]);
      resumo.textContent = L(`${rs.filter(r => !r[1].length).length} de ${rs.length} entregas aceitas.`, `${rs.filter(r => !r[1].length).length} of ${rs.length} deliveries accepted.`);
      limpar(saida).append(rs.map(([l, q]) => h('li', { class: q.length ? 'recusada' : 'aceita' }, h('b', {}, `${tx(l.nome)}: `), q.length ? `${L('recusada', 'rejected')} (${q.map(tx).join('; ')})` : L('aceita', 'accepted'))));
    }
    b.addEventListener('click', pintar);
    return {
      el: h('div', { class: 'bancada' }, ex.lotes.map(l => h('details', { class: 'lote' }, h('summary', {}, `${tx(l.nome)} · ${l.linhas.length} ${L('linhas', 'rows')} · ${L(`atraso ${l.atraso} h`, `${l.atraso} h late`)}`),
        tabela(tx(l.nome), l.campos, l.linhas.map(x => h('tr', {}, x.map(celula)))))), papel.el, h('p', { class: 'acoes-b' }, b), resumo, saida),
      focar: () => papel.ta,
      conferir() {
        if (!papel.ta.value.trim()) return { vazio: L('Escreva o contrato antes de verificar.', 'Write the contract before checking.') };
        let c;
        try { c = lerContrato(papel.ta.value); } catch (e) { return { ok: false, msg: dizerErro(e), detalhe: 'sintaxe' }; }
        pintar();
        const itens = [];
        for (const l of [...ex.lotes, ...(ex.ocultos || [])]) {
          const q = julgar(c, l), novo = (ex.ocultos || []).includes(l);
          if (!q.length === l.aceitar) continue;
          itens.push(`${novo ? L('Entrega nova, ', 'New delivery, ') : ''}${tx(l.nome)}: ${q.length ? L(`o contrato recusou (${q.map(tx).join('; ')}), mas ela é boa.`, `the contract rejected it (${q.map(tx).join('; ')}), but it is good.`) : L('o contrato aceitou, mas ela tem defeito.', 'the contract accepted it, but it is faulty.')} ${tx(l.porque)}`);
        }
        return itens.length ? { ok: false, quase: itens.length === 1, itens: itens.slice(0, 3), detalhe: `lotes ${itens.length}` } : { ok: true };
      },
      travar() { papel.ta.readOnly = true; b.disabled = true; },
      valor: () => papel.ta.value, por(v) { if (v != null) papel.ta.value = v; },
    };
  },
};
