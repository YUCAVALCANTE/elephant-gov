// Elephant.gov: a linguagem de regras do nível avançado. A pessoa escreve uma condição e o jogo a executa de verdade
// sobre os registros (nada de eval: leitor próprio, sem laços, com limite de tamanho e de profundidade).
//   duracao > 0 e duracao <= 240            comparações e contas (+ - * /)
//   status em ("feita", "faltou")           lista
//   cpf <> vazio                             vazio; comparar um vazio com qualquer coisa dá falso
//   conta(id) = 1                            quantos registros da tabela têm o mesmo valor
// As palavras valem em português e em inglês (e/and, ou/or, não/not, em/in, vazio/empty).
// Este arquivo não usa a página: roda igual no navegador e nos testes.
const LIMITE = 600, FUNDO = 40;
export class ErroDeRegra extends Error { constructor(pt, en) { super(pt); this.pt = pt; this.en = en; } }
const falha = (pt, en) => { throw new ErroDeRegra(pt, en); };
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const PALAVRAS = { e: 'e', and: 'e', ou: 'ou', or: 'ou', nao: 'nao', not: 'nao', em: 'em', in: 'em', vazio: 'vazio', empty: 'vazio', null: 'vazio', verdadeiro: 'v', true: 'v', falso: 'f', false: 'f' };
const vaziar = v => v === undefined || v === '' ? null : v;
export const FUNCOES = {
  conta: { nomes: ['conta', 'count'], n: [1, 4], campos: true },
  soma: { nomes: ['soma', 'sum'], n: [1, 1], campos: true },
  maior: { nomes: ['maior', 'max'], n: [1, 1], campos: true },
  menor: { nomes: ['menor', 'min'], n: [1, 1], campos: true },
  dias: { nomes: ['dias', 'days'], n: [2, 2] },
  tamanho: { nomes: ['tamanho', 'len'], n: [1, 1] },
  inicio: { nomes: ['inicio', 'left'], n: [2, 2] },
  formato: { nomes: ['formato', 'format'], n: [2, 2] },
  parecido: { nomes: ['parecido', 'similar'], n: [2, 2] },
};
const nomeFuncao = Object.fromEntries(Object.entries(FUNCOES).flatMap(([k, f]) => f.nomes.map(n => [n, k])));

// ---------- semelhança entre textos (0 a 1): 1 − distância de edição ÷ tamanho do maior, sem acento, caixa nem pontuação ----------
export const normalizar = s => semAcento(String(s ?? '')).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function edicoes(a, b) {
  let ant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const at = [i];
    for (let j = 1; j <= b.length; j++) at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    ant = at;
  }
  return ant[b.length];
}
export function parecido(a, b) {
  const x = normalizar(a), y = normalizar(b), m = Math.max(x.length, y.length);
  return m ? Math.round((1 - edicoes(x, y) / m) * 100) / 100 : 0;
}
const diaDe = s => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t);
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t / 86400000 : null;
};
// 9 = algarismo, A = letra maiúscula, X = letra maiúscula ou algarismo; o resto é literal
const casaFormato = (v, f) => v.length === f.length && [...f].every((c, i) => c === '9' ? /\d/.test(v[i]) : c === 'A' ? /[A-Z]/.test(v[i]) : c === 'X' ? /[A-Z0-9]/.test(v[i]) : c === v[i]);

// ---------- leitura ----------
function fichas(texto) {
  const s = texto.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/≠/g, '<>').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  const out = [], pilha = []; // dentro de uma lista ou função a vírgula separa valores: decimal com ponto ou "0,5" fora dela
  let i = 0;
  while (i < s.length) {
    const r = s.slice(i);
    let m;
    if ((m = /^\s+/.exec(r))) { i += m[0].length; continue; }
    if ((m = (pilha.at(-1) ? /^\d+(?:\.\d+)?/ : /^\d+(?:[.,]\d+)?/).exec(r))) out.push({ k: 'num', v: parseFloat(m[0].replace(',', '.')), t: m[0] });
    else if ((m = /^"([^"]*)"|^'([^']*)'/.exec(r))) out.push({ k: 'txt', v: m[1] ?? m[2], t: m[0] });
    else if (/^["']/.test(r)) falha('Faltou fechar as aspas de um texto.', 'A text is missing its closing quote.');
    else if ((m = /^(<=|>=|<>|!=|==|=|<|>)/.exec(r))) out.push({ k: 'op', v: { '!=': '<>', '==': '=' }[m[0]] || m[0], t: m[0] });
    else if ((m = /^[-+*/(),]/.exec(r))) { if (m[0] === '(') { const a = out.at(-1); pilha.push(a?.k === 'nome' || (a?.k === 'pal' && a.v === 'em')); } else if (m[0] === ')') pilha.pop(); out.push({ k: m[0], v: m[0], t: m[0] }); }
    else if ((m = /^[A-Za-zÀ-ÿ_][\wÀ-ÿ]*/.exec(r))) { const p = PALAVRAS[semAcento(m[0])]; out.push(p ? { k: 'pal', v: p, t: m[0] } : { k: 'nome', v: m[0], t: m[0] }); }
    else falha(`Não entendi o sinal “${r[0]}”.`, `I don't understand the sign “${r[0]}”.`);
    i += m[0].length;
  }
  return out;
}

export function lerRegra(texto, campos) {
  if (!String(texto || '').trim()) falha('Escreva a regra antes de rodar.', 'Write the rule before running it.');
  if (texto.length > LIMITE) falha(`A regra passou de ${LIMITE} caracteres. Dá para dizer com menos.`, `The rule is over ${LIMITE} characters. It can be said with less.`);
  const f = fichas(texto);
  let p = 0, fundo = 0;
  const ver = (k, v) => f[p] && f[p].k === k && (v === undefined || f[p].v === v);
  const come = (k, v) => ver(k, v) ? f[p++] : null;
  const pedir = (k, pt, en) => come(k) || falha(pt, en);
  const desce = fn => { if (++fundo > FUNDO) falha('Parênteses demais, um dentro do outro.', 'Too many nested parentheses.'); const r = fn(); fundo--; return r; };
  const campo = nome => {
    const ok = campos.find(c => semAcento(c) === semAcento(nome));
    if (ok) return ok;
    if (nomeFuncao[semAcento(nome)]) falha(`Depois de ${nome} vem um parêntese: ${nome}(campo).`, `${nome} needs parentheses: ${nome}(field).`);
    const perto = [...campos].map(c => [parecido(c, nome), c]).sort((a, b) => b[0] - a[0])[0];
    const dica = perto && perto[0] >= .5;
    return falha(`Não existe o campo “${nome}”.${dica ? ` Você quis dizer ${perto[1]}?` : ` Os campos são: ${campos.join(', ')}. Texto vai entre aspas.`}`, `There is no field “${nome}”.${dica ? ` Did you mean ${perto[1]}?` : ` The fields are: ${campos.join(', ')}. Text goes in quotes.`}`);
  };
  function ou() { let a = e_(); while (come('pal', 'ou')) a = { op: 'ou', a, b: e_() }; return a; }
  function e_() { let a = nao(); while (come('pal', 'e')) a = { op: 'e', a, b: nao() }; return a; }
  function nao() { return come('pal', 'nao') ? desce(() => ({ op: 'nao', a: nao() })) : compara(); }
  function compara() {
    const a = soma();
    if (ver('op')) {
      const o = f[p++].v, b = soma();
      if (ver('op')) falha('Uma comparação por vez: em vez de 0 < x < 10, escreva x > 0 e x < 10.', 'One comparison at a time: instead of 0 < x < 10, write x > 0 and x < 10.');
      return { op: 'cmp', o, a, b };
    }
    let neg = false;
    if (ver('pal', 'nao') && f[p + 1]?.k === 'pal' && f[p + 1].v === 'em') { p++; neg = true; }
    if (come('pal', 'em')) {
      pedir('(', 'Depois de “em” vem uma lista entre parênteses.', 'After “in” comes a list in parentheses.');
      const l = [soma()];
      while (come(',')) l.push(soma());
      pedir(')', 'Faltou fechar o parêntese da lista.', 'The list is missing its closing parenthesis.');
      const x = { op: 'em', a, l };
      return neg ? { op: 'nao', a: x } : x;
    }
    return a;
  }
  function soma() { let a = termo(); while (ver('+') || ver('-')) { const o = f[p++].v; a = { op: 'conta', o, a, b: termo() }; } return a; }
  function termo() { let a = fator(); while (ver('*') || ver('/')) { const o = f[p++].v; a = { op: 'conta', o, a, b: fator() }; } return a; }
  function fator() {
    const t = f[p];
    if (!t) falha('A regra terminou no meio: falta alguma coisa no fim.', 'The rule stops halfway: something is missing at the end.');
    if (come('-')) return desce(() => ({ op: 'conta', o: '-', a: { op: 'val', v: 0 }, b: fator() }));
    if (t.k === 'num' || t.k === 'txt') { p++; return { op: 'val', v: t.v }; }
    if (come('(')) return desce(() => { const x = ou(); pedir(')', 'Faltou fechar um parêntese.', 'A closing parenthesis is missing.'); return x; });
    if (t.k === 'pal') {
      p++;
      if (t.v === 'vazio') return { op: 'val', v: null, vazio: true };
      if (t.v === 'v' || t.v === 'f') return { op: 'val', v: t.v === 'v' };
      falha(`Não esperava “${t.t}” aqui: falta um valor antes ou depois.`, `I didn't expect “${t.t}” here: a value is missing before or after it.`);
    }
    if (t.k === 'nome') {
      p++;
      const fn = f[p]?.k === '(' && nomeFuncao[semAcento(t.v)];
      if (f[p]?.k === '(' && !fn) falha(`Não existe a função “${t.v}”. As que existem: ${Object.values(FUNCOES).map(x => x.nomes[0]).join(', ')}.`, `There is no function “${t.v}”. The ones available: ${Object.values(FUNCOES).map(x => x.nomes[1]).join(', ')}.`);
      if (!fn) return { op: 'campo', c: campo(t.v) };
      p++;
      const def = FUNCOES[fn], args = [];
      if (!ver(')')) do {
        if (def.campos) { const c = pedir('nome', `${t.v}(…) recebe o nome de um campo.`, `${t.v}(…) takes a field name.`); args.push(campo(c.v)); } else args.push(soma());
      } while (come(','));
      pedir(')', `Faltou fechar o parêntese de ${t.v}(…).`, `${t.v}(…) is missing its closing parenthesis.`);
      if (args.length < def.n[0] || args.length > def.n[1]) falha(`${t.v}(…) precisa de ${def.n[0]} valor(es) e recebeu ${args.length}.`, `${t.v}(…) needs ${def.n[0]} value(s) and got ${args.length}.`);
      return { op: 'fn', fn, args };
    }
    return falha(`Não esperava “${t.t}” aqui.`, `I didn't expect “${t.t}” here.`);
  }
  const arv = ou();
  if (p < f.length) falha(`Sobrou “${f[p].t}” depois do fim da regra. Falta um “e” ou um “ou”?`, `“${f[p].t}” is left over after the rule ends. Is an “and” or “or” missing?`);
  if (!['ou', 'e', 'nao', 'cmp', 'em'].includes(arv.op) && typeof arv.v !== 'boolean') falha('A regra precisa responder sim ou não: compare o valor com alguma coisa (=, <, >…).', 'The rule has to answer yes or no: compare the value with something (=, <, >…).');
  return arv;
}

// ---------- execução ----------
const numeros = (tab, c) => tab.map(r => vaziar(r[c])).filter(v => typeof v === 'number');
export function calcular(n, r, tab) {
  switch (n.op) {
    case 'val': return n.v;
    case 'campo': return vaziar(r[n.c]);
    case 'ou': return logico(calcular(n.a, r, tab)) || logico(calcular(n.b, r, tab));
    case 'e': return logico(calcular(n.a, r, tab)) && logico(calcular(n.b, r, tab));
    case 'nao': return !logico(calcular(n.a, r, tab));
    case 'conta': {
      const a = calcular(n.a, r, tab), b = calcular(n.b, r, tab);
      if (a == null || b == null) return null;
      if (typeof a !== 'number' || typeof b !== 'number') falha('Conta só funciona com números. Para datas, use dias(início, fim).', 'Arithmetic only works on numbers. For dates, use days(start, end).');
      if (n.o === '/' && b === 0) return null;
      return n.o === '+' ? a + b : n.o === '-' ? a - b : n.o === '*' ? a * b : a / b;
    }
    case 'cmp': {
      const a = calcular(n.a, r, tab), b = calcular(n.b, r, tab);
      if (n.a.vazio || n.b.vazio) { const ig = a == null && b == null; if (n.o === '=') return ig; if (n.o === '<>') return !ig; falha('Com vazio só dá para usar = ou <>.', 'With empty you can only use = or <>.'); }
      if (a == null || b == null) return false;
      if (typeof a !== typeof b) falha(`Não dá para comparar ${mostra(a)} com ${mostra(b)}: um é texto e o outro é número. Texto e data vão entre aspas; número, não.`, `Can't compare ${mostra(a)} with ${mostra(b)}: one is text and the other a number. Text and dates go in quotes; numbers don't.`);
      const d = typeof a === 'number' ? Math.abs(a - b) < 1e-9 ? 0 : a - b : a < b ? -1 : a > b ? 1 : 0;
      return { '=': d === 0, '<>': d !== 0, '<': d < 0, '>': d > 0, '<=': d <= 0, '>=': d >= 0 }[n.o];
    }
    case 'em': { const a = calcular(n.a, r, tab); return a != null && n.l.some(x => calcular(x, r, tab) === a); }
    case 'fn': {
      if (FUNCOES[n.fn].campos) {
        if (n.fn === 'conta') return tab.filter(x => n.args.every(c => vaziar(x[c]) === vaziar(r[c]))).length;
        const v = numeros(tab, n.args[0]);
        return !v.length ? null : n.fn === 'soma' ? v.reduce((a, b) => a + b, 0) : n.fn === 'maior' ? Math.max(...v) : Math.min(...v);
      }
      const [a, b] = n.args.map(x => calcular(x, r, tab));
      if (n.fn === 'tamanho') return a == null ? 0 : String(a).length;
      if (a == null || b == null) return null;
      if (n.fn === 'dias') { const x = diaDe(a), y = diaDe(b); return x == null || y == null ? null : y - x; }
      if (n.fn === 'inicio') return String(a).slice(0, b);
      if (n.fn === 'formato') return casaFormato(String(a), String(b));
      return parecido(a, b);
    }
  }
  return null;
}
const mostra = v => typeof v === 'string' ? `“${v}”` : String(v);
const logico = v => typeof v === 'boolean' ? v : v == null ? false : falha('Cada lado de “e” e “ou” precisa ser uma comparação completa, como status = "ativo".', 'Each side of “and” and “or” must be a full comparison, such as status = "active".');

// Roda a regra em todos os registros. tabela = [{campo: valor}]; devolve [true/false]
export function rodar(texto, campos, tabela) {
  const arv = lerRegra(texto, campos);
  return tabela.map(r => logico(calcular(arv, r, tabela)));
}
export const emObjetos = (campos, linhas) => linhas.map(l => Object.fromEntries(campos.map((c, i) => [c, vaziar(l[i])])));
