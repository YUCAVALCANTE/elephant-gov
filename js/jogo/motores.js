// Elephant.gov: os motores das bancadas do nível avançado. Contas puras, sem página: a mesma função confere a resposta
// no navegador e nos testes. Cada bancada aceita qualquer solução que funcione, não uma resposta decorada.
import { ErroDeRegra, normalizar } from './regra.js';
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// ---------- datas ----------
const DIA = 86400000;
export const lerData = s => {
  const t = String(s ?? '').trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), a, b, c;
  if (m) [a, b, c] = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) [a, b, c] = [+m[3], +m[2], +m[1]]; // dia/mês/ano, nos dois idiomas
  else return null;
  const d = new Date(Date.UTC(a, b - 1, c));
  return d.getUTCMonth() === b - 1 && d.getUTCDate() === c ? d.toISOString().slice(0, 10) : null;
};
export const somarDias = (iso, n) => new Date(Date.parse(iso) + n * DIA).toISOString().slice(0, 10);
// Conta n dias úteis: tira o dia do começo, inclui o do vencimento, pula sábado, domingo e os feriados dados
export function diasUteis(iso, n, feriados = []) {
  let d = iso, k = 0;
  while (k < n) { d = somarDias(d, 1); const s = new Date(d).getUTCDay(); if (s !== 0 && s !== 6 && !feriados.includes(d)) k++; }
  return d;
}

// ---------- k-anonimato ----------
export function generalizar(v, nivel) {
  if (nivel.op === 'faixa') { const a = Math.floor(v / nivel.n) * nivel.n; return `${a}–${a + nivel.n - 1}`; }
  if (nivel.op === 'prefixo') return `${String(v).slice(0, nivel.n)}${'*'.repeat(String(v).length - nivel.n)}`;
  if (nivel.op === 'mapa') return nivel.mapa[v] ?? '?';
  if (nivel.op === 'tirar') return '*';
  return v;
}
// linhas = [{campo: valor}]; escolha = [índice do nível de cada campo]; fora = linhas retiradas
export function medirGrupos(ex, escolha, fora = []) {
  const grupos = new Map();
  ex.linhas.forEach((l, i) => {
    if (fora.includes(i)) return;
    const g = ex.campos.map((c, k) => generalizar(l[k], c.niveis[escolha[k]]));
    const chave = JSON.stringify(g);
    if (!grupos.has(chave)) grupos.set(chave, { valores: g, linhas: [] });
    grupos.get(chave).linhas.push(i);
  });
  const lista = [...grupos.values()];
  const sens = g => new Set(g.linhas.map(i => JSON.stringify(ex.linhas[i][ex.campos.length]))).size;
  return {
    grupos: lista.map(g => ({ ...g, k: g.linhas.length, l: sens(g) })),
    k: lista.length ? Math.min(...lista.map(g => g.linhas.length)) : 0,
    l: lista.length ? Math.min(...lista.map(sens)) : 0,
    perda: ex.campos.reduce((s, c, k) => s + c.niveis[escolha[k]].perda, 0),
  };
}

// ---------- matriz de risco: controles reduzem probabilidade ou impacto, com orçamento ----------
export function residual(ex, ligados) {
  const riscos = ex.riscos.map(r => {
    let p = r.p, i = r.i;
    for (const c of ex.controles) if (ligados.includes(c.id)) { p += c.efeito[r.id]?.p || 0; i += c.efeito[r.id]?.i || 0; }
    p = Math.max(1, Math.min(5, p)); i = Math.max(1, Math.min(5, i));
    return { id: r.id, inerente: r.p * r.i, p, i, nota: p * i };
  });
  return { riscos, custo: ex.controles.filter(c => ligados.includes(c.id)).reduce((s, c) => s + c.custo, 0) };
}

// ---------- roteiro: iniciativas em trimestres, com capacidade e dependências ----------
export function conferirRoteiro(ex, plano) { // plano = {id: trimestre ou 0 (fora do ano)}
  const p = [], nome = id => ex.itens.find(i => i.id === id).nome;
  const L = (pt, en) => ({ pt, en });
  for (let t = 1; t <= ex.trimestres; t++) {
    const uso = ex.itens.filter(i => plano[i.id] === t).reduce((s, i) => s + i.esforco, 0);
    if (uso > ex.capacidade) p.push(L(`Trimestre ${t}: ${uso} pontos de esforço para uma equipe que faz ${ex.capacidade}.`, `Quarter ${t}: ${uso} effort points for a team that can do ${ex.capacidade}.`));
  }
  for (const i of ex.itens) {
    const q = plano[i.id];
    if (!q) { if (i.ate) p.push(L(`“${nome(i.id).pt}” ficou fora do ano, e tem prazo.`, `“${nome(i.id).en}” was left out of the year, and it has a deadline.`)); continue; }
    if (i.ate && q > i.ate) p.push(L(`“${nome(i.id).pt}” precisa terminar até o trimestre ${i.ate}.`, `“${nome(i.id).en}” must be finished by quarter ${i.ate}.`));
    for (const d of i.depende || []) if (!plano[d] || plano[d] >= q) p.push(L(`“${nome(i.id).pt}” depende de “${nome(d).pt}”, que precisa terminar num trimestre anterior.`, `“${nome(i.id).en}” depends on “${nome(d).en}”, which must finish in an earlier quarter.`));
  }
  const ganho = ex.itens.filter(i => plano[i.id]).reduce((s, i) => s + i.ganho, 0);
  if (ganho < ex.ganhoMinimo) p.push(L(`O plano fecha ${ganho} pontos de lacuna; a meta do ano é ${ex.ganhoMinimo}.`, `The plan closes ${ganho} gap points; the year's target is ${ex.ganhoMinimo}.`));
  return { problemas: p, ganho };
}

// ---------- linhagem por coluna, escrita em texto: destino <- origem, origem ----------
const falha = (pt, en) => { throw new ErroDeRegra(pt, en); };
export function lerLinhagem(texto, colunas) {
  const arestas = [], reg = c => colunas.find(x => semAcento(x) === semAcento(c)) || falha(`Não conheço a coluna “${c}”. Use tabela.coluna, como ${colunas[0]}.`, `I don't know the column “${c}”. Use table.column, such as ${colunas[0]}.`);
  String(texto || '').split('\n').forEach((bruta, n) => {
    const l = bruta.replace(/#.*/, '').trim();
    if (!l) return;
    const m = /^(\S+)\s*(?:<-|←|<=)\s*(.+)$/.exec(l);
    if (!m) falha(`Linha ${n + 1}: escreva destino <- origem, origem.`, `Line ${n + 1}: write target <- source, source.`);
    const alvo = reg(m[1]);
    for (const o of m[2].split(',').map(x => x.trim()).filter(Boolean)) {
      const de = reg(o);
      if (de === alvo) falha(`Linha ${n + 1}: ${alvo} não pode vir dela mesma.`, `Line ${n + 1}: ${alvo} can't come from itself.`);
      if (!arestas.some(a => a[0] === de && a[1] === alvo)) arestas.push([de, alvo]);
    }
  });
  if (!arestas.length) falha('O mapa está vazio. Escreva uma linha por coluna de destino.', 'The map is empty. Write one line per target column.');
  return arestas;
}
// Tudo o que é atingido, direta ou indiretamente, quando uma coluna muda
export function impacto(arestas, coluna) {
  const visto = new Set(), fila = [coluna];
  while (fila.length) { const c = fila.shift(); for (const [de, para] of arestas) if (de === c && !visto.has(para)) { visto.add(para); fila.push(para); } }
  return [...visto];
}

// ---------- contrato de dados, escrito em texto e executado contra as entregas ----------
//   campo id: texto, obrigatório, único
//   campo valor: número, de 0 a 5000
//   campo situacao: texto, em (feita, faltou)
//   linhas: mínimo 100
//   atraso: máximo 6 h
const TIPOS = { texto: 'texto', text: 'texto', numero: 'numero', number: 'numero', data: 'data', date: 'data' };
export function lerContrato(texto) {
  const c = { campos: [], linhas: null, atraso: null };
  String(texto || '').split('\n').forEach((bruta, n) => {
    const l = bruta.replace(/#.*/, '').trim();
    if (!l) return;
    const m = /^([^:]+):\s*(.*)$/.exec(l);
    if (!m) falha(`Linha ${n + 1}: faltam os dois-pontos.`, `Line ${n + 1}: the colon is missing.`);
    const cab = m[1].trim().split(/\s+/), tipo = semAcento(cab[0]);
    const num = () => { const x = /(\d+(?:[.,]\d+)?)/.exec(m[2]); if (!x) falha(`Linha ${n + 1}: falta o número.`, `Line ${n + 1}: the number is missing.`); return parseFloat(x[1].replace(',', '.')); };
    if (tipo === 'linhas' || tipo === 'rows') { c.linhas = num(); return; }
    if (tipo === 'atraso' || tipo === 'delay') { c.atraso = num(); return; }
    if ((tipo !== 'campo' && tipo !== 'field') || cab.length !== 2) falha(`Linha ${n + 1}: comece com “campo nome:”, “linhas:” ou “atraso:”.`, `Line ${n + 1}: start with “field name:”, “rows:” or “delay:”.`);
    const f = { nome: cab[1] };
    let resto = m[2];
    const lista = /(?:^|,)\s*(?:em|in)\s*\(([^)]*)\)/i.exec(resto);
    if (lista) { f.em = lista[1].split(',').map(x => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean); resto = resto.replace(lista[0], ''); }
    for (const p of resto.split(/,\s+|,$/).map(x => x.trim()).filter(Boolean)) {
      const s = semAcento(p), faixa = /^(?:de|from)\s+(-?\d+(?:[.,]\d+)?)\s+(?:a|ate|to)\s+(-?\d+(?:[.,]\d+)?)$/.exec(s);
      if (TIPOS[s]) f.tipo = TIPOS[s];
      else if (s === 'obrigatorio' || s === 'required') f.obrigatorio = true;
      else if (s === 'unico' || s === 'unique') f.unico = true;
      else if (faixa) { f.de = parseFloat(faixa[1].replace(',', '.')); f.ate = parseFloat(faixa[2].replace(',', '.')); }
      else falha(`Linha ${n + 1}: não entendi “${p}”. Vale: texto, número, data, obrigatório, único, de 0 a 10, em (a, b).`, `Line ${n + 1}: I don't understand “${p}”. Allowed: text, number, date, required, unique, from 0 to 10, in (a, b).`);
    }
    if (!f.tipo) falha(`Linha ${n + 1}: diga o tipo do campo ${f.nome}: texto, número ou data.`, `Line ${n + 1}: state the type of ${f.nome}: text, number or date.`);
    if (c.campos.some(x => x.nome === f.nome)) falha(`O campo ${f.nome} aparece duas vezes no contrato.`, `The field ${f.nome} appears twice in the contract.`);
    c.campos.push(f);
  });
  if (!c.campos.length) falha('O contrato ainda não descreve nenhum campo.', 'The contract does not describe any field yet.');
  return c;
}
// Devolve a lista de quebras de contrato de uma entrega (vazia = aceita)
export function quebras(c, lote) {
  const q = [], L = (pt, en) => q.push({ pt, en });
  if (c.linhas != null && lote.linhas.length < c.linhas) L(`${lote.linhas.length} linhas, mínimo ${c.linhas}`, `${lote.linhas.length} rows, minimum ${c.linhas}`);
  if (c.atraso != null && lote.atraso > c.atraso) L(`chegou com ${lote.atraso} h de atraso, máximo ${c.atraso}`, `arrived ${lote.atraso} h late, maximum ${c.atraso}`);
  for (const f of c.campos) {
    const k = lote.campos.indexOf(f.nome);
    if (k < 0) { L(`falta o campo ${f.nome}`, `field ${f.nome} is missing`); continue; }
    const vs = lote.linhas.map(l => l[k] === '' ? null : l[k]), cheios = vs.filter(v => v != null);
    if (f.obrigatorio && cheios.length < vs.length) L(`${f.nome} vazio`, `${f.nome} empty`);
    if (cheios.some(v => f.tipo === 'numero' ? typeof v !== 'number' : f.tipo === 'data' ? !lerData(v) : typeof v !== 'string')) L(`${f.nome} com tipo errado`, `${f.nome} with the wrong type`);
    if (f.unico && new Set(cheios).size < cheios.length) L(`${f.nome} repetido`, `${f.nome} repeated`);
    if (f.de != null && cheios.some(v => typeof v === 'number' && (v < f.de || v > f.ate))) L(`${f.nome} fora de ${f.de} a ${f.ate}`, `${f.nome} outside ${f.de} to ${f.ate}`);
    if (f.em && cheios.some(v => !f.em.some(e => normalizar(e) === normalizar(v)))) L(`${f.nome} fora da lista`, `${f.nome} not in the list`);
  }
  return q;
}
