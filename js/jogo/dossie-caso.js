// Elephant.gov: o caso do dossiê final, sorteado por uma semente. Cada peça é um exercício das bancadas montado com os
// números, as datas e os fatos daquele sorteio; por isso não existe gabarito fixo para copiar. A mesma semente dá sempre
// o mesmo caso (no navegador, em outro aparelho e nos testes). Aqui não há página: só dados.
import { diasUteis, residual, somarDias } from './motores.js';

const P = (pt, en) => ({ pt, en });
export function sorteio(semente) { // mulberry32
  let a = semente >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const de = (x, y) => x + Math.floor(r() * (y - x + 1));
  const um = l => l[de(0, l.length - 1)];
  const embaralhar = l => { const c = [...l]; for (let i = c.length - 1; i > 0; i--) { const j = de(0, i); [c[i], c[j]] = [c[j], c[i]]; } return c; };
  return { r, de, um, embaralhar };
}
export const novaSemente = () => 1 + Math.floor(Math.random() * 999999);

const br = iso => iso.split('-').reverse().join('/');
const dado = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) ? br(v) : v;
const maisAnos = (iso, n) => `${+iso.slice(0, 4) + n}${iso.slice(4)}`;
const sel = (rot, ops, certa, porque, dica) => ({ rot, t: 'sel', ...(typeof ops === 'string' ? { lista: ops } : { ops: ops.map(([id, nome]) => ({ id, nome })) }), certa, porque: porque || {}, dica });
const num = (rot, r, un, tol, dica, erros = []) => ({ rot, t: 'num', r, ...(un ? { un } : {}), tol, dica, erros });
const data = (rot, r, dica, erros = {}) => ({ rot, t: 'data', r, dica, erros });
const folha = (rot, dados, ...celulas) => ({ rot, dados: dados.map(([k, v]) => [k, dado(v)]), celulas });
const lista = l => l.map(([id, nome]) => ({ id, nome }));

const FERIADOS = ['2027-04-21', '2027-05-01', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25'];
const SABIDOS = ['2027-04-16', '2027-04-19', '2027-04-20', '2027-09-02', '2027-09-03', '2027-09-06', '2027-10-07', '2027-10-08', '2027-10-11', '2027-10-28', '2027-10-29', '2027-11-01', '2027-11-11', '2027-11-12'];

export function gerarCaso(semente) {
  const S = sorteio(semente);
  const empresa = S.um(['Rede Pulso', 'Clínicas Vértice', 'Grupo Maré Alta', 'Rede Compasso', 'Clínicas Horizonte Sul']);
  const cidade = S.um(['Recife', 'Joinville', 'Uberlândia', 'Belém', 'Campina Grande']);
  const unidades = S.de(6, 14);

  // ----- a pasta: regras da casa -----
  const guarda = { con: S.um([15, 30, 45]), cam: S.um([20, 30, 60]), med: S.um([5, 6]), hol: S.um([5, 10]), pes: S.um([1, 2]) };
  const N = S.de(4, 7), U = S.de(1, 2), lo = S.um([50, 60, 70]), hi = S.um([220, 240, 260]);
  const pesos = S.um([[5, 3, 2], [4, 4, 2], [6, 2, 2], [4, 3, 3]]), limite = S.um([95, 96, 97]);
  const apetite = S.um([6, 8]);
  // quem decide o quê muda de empresa para empresa
  const PAPEIS = { med: P('Coordenação médica', 'Medical coordination'), ope: P('Gerência de operações', 'Operations management'), enc: P('Encarregado de dados', 'Data protection officer'), tec: P('Tecnologia', 'Technology'), com: P('Comercial', 'Sales') };
  const donoQual = S.um(['med', 'ope']), donoInd = S.um(donoQual === 'med' ? ['ope', 'com'] : ['med', 'com']), donoIa = S.um(['med', 'ope']);

  const pasta = [
    { tipo: 'nota', titulo: P('A empresa', 'The company'), texto: P(`${empresa}, de ${cidade}, tem ${unidades} clínicas que fazem exames de saúde para funcionários de outras empresas. Não é agente de pequeno porte. Ela promete aos clientes o indicador “laudos no prazo”.`, `${empresa}, from ${cidade}, runs ${unidades} clinics that carry out health exams for other companies' employees. It isn't a small agent. It promises clients an indicator called “reports on time”.`) },
    { tipo: 'tabela', legenda: P('Tabela de guarda da casa', 'House retention table'), colunas: [P('Dado', 'Data'), P('Fica por', 'Kept for')], linhas: [
      [P('Ficha clínica', 'Clinical file'), P('20 anos após o trabalhador deixar o emprego (NR-7)', '20 years after the worker leaves the job (NR-7, a labour rule)')],
      [P('Lista de dicas de saúde', 'Health tips list'), P(`${guarda.con} dias após a pessoa sair da lista`, `${guarda.con} days after the person leaves the list`)],
      [P('Contrato de médico', "Doctor's contract"), P(`${guarda.med} anos após o fim do contrato`, `${guarda.med} years after the contract ends`)],
      [P('Gravação da recepção', 'Reception footage'), P(`${guarda.cam} dias após a gravação`, `${guarda.cam} days after recording`)],
      [P('Holerite', 'Payslip'), P(`${guarda.hol} anos após o desligamento`, `${guarda.hol} years after the employee leaves`)],
      [P('Pesquisa opcional de saúde mental', 'Optional mental health survey'), P(`${guarda.pes === 1 ? '1 ano' : `${guarda.pes} anos`} após a resposta`, `${guarda.pes === 1 ? '1 year' : `${guarda.pes} years`} after the answer`)]] },
    { tipo: 'nota', titulo: P('Quem decide', 'Who decides'), texto: P(`**${PAPEIS[donoQual].pt}** responde pelas regras de qualidade dos exames. **${PAPEIS[donoInd].pt}** responde pelo que o indicador significa. **${PAPEIS[donoIa].pt}** responde pelo uso da IA de triagem. A Tecnologia guarda e executa, sem decidir significado. O encarregado orienta e é o canal com a ANPD e os titulares.`, `**${PAPEIS[donoQual].en}** answers for exam quality rules. **${PAPEIS[donoInd].en}** answers for what the indicator means. **${PAPEIS[donoIa].en}** answers for the use of the triage AI. Technology stores and runs things without deciding meaning. The data protection officer advises and is the channel to the ANPD and data subjects.`) },
    { tipo: 'ficha', titulo: P('Regras da casa', 'House rules'), linhas: [
      [P('Qualidade', 'Quality'), P(`Todo exame tem código, e o código não se repete. Pressão de ${lo} a ${hi}. O laudo nunca vem antes da coleta e sai em até ${N} dias (${U === 1 ? '1 dia' : `${U} dias`} se for urgente).`, `Every exam has a code, and codes don't repeat. Blood pressure from ${lo} to ${hi}. The report never comes before the sample and is out within ${N} days (${U === 1 ? '1 day' : `${U} days`} if urgent).`)],
      [P('Nota do lote', 'Batch score'), P(`Pesos: código ${pesos[0]}, pressão ${pesos[1]}, prazo ${pesos[2]}. Mínimo: ${limite}. Abaixo dele, o lote inteiro volta. Exame sem código válido nunca segue: vai para a quarentena.`, `Weights: code ${pesos[0]}, pressure ${pesos[1]}, deadline ${pesos[2]}. Minimum: ${limite}. Below it, the whole batch goes back. An exam without a valid code never moves on: it goes to quarantine.`)],
      [P('Risco', 'Risk'), P(`A diretoria aceita nota residual de até ${apetite}.`, `The board accepts a residual score of up to ${apetite}.`)],
      [P('IA', 'AI'), P('Suspender o uso automático e investigar se a razão entre as taxas ficar abaixo de 0,8 ou se a diferença entre os aptos liberados passar de 10 pontos. Com menos de 30 pessoas num grupo, juntar mais casos antes de concluir.', 'Suspend automatic use and investigate if the ratio between rates falls below 0.8 or if the gap between fit people cleared exceeds 10 points. With fewer than 30 people in a group, gather more cases before concluding.')]] },
  ];

  // ----- 1. inventário -----
  const dt = (a, b) => `${S.de(a, b)}-${String(S.de(1, 12)).padStart(2, '0')}-${String(S.de(1, 28)).padStart(2, '0')}`;
  const BASES = [['leg', P('Obrigação legal (art. 7º, II)', 'Legal obligation (art. 7, II)')], ['sle', P('Dado sensível por obrigação legal (art. 11, II, a)', 'Sensitive data by legal obligation (art. 11, II, a)')], ['esp', P('Consentimento específico e destacado (art. 11, I)', 'Specific, highlighted consent (art. 11, I)')], ['con', P('Consentimento (art. 7º, I)', 'Consent (art. 7, I)')], ['ctr', P('Execução de contrato (art. 7º, V)', 'Performance of a contract (art. 7, V)')], ['int', P('Legítimo interesse (art. 7º, IX)', 'Legitimate interest (art. 7, IX)')], ['na', P('Não se aplica: não há dado pessoal', "Doesn't apply: no personal data")]];
  const CLASSES = [['pub', P('Pública', 'Public')], ['int', P('Interna', 'Internal')], ['con', P('Confidencial', 'Confidential')], ['res', P('Restrita', 'Restricted')]];
  const sens = P('Dado de saúde é sensível: a lista de bases é a do art. 11.', "Health data is sensitive: the list of bases is article 11's.");
  const itens = {
    fic: { n: P('Ficha clínica do exame ocupacional, exigido por norma do trabalho', 'Clinical file of the occupational exam, required by labour rules'), c: 'res', b: 'sle', pq: { leg: sens, int: sens, con: sens, ctr: sens, esp: P('O funcionário não pode recusar este exame: não há escolha livre. A norma exige.', "The employee can't refuse this exam: there's no free choice. The rules require it."), na: sens }, ev: P('saiu do emprego em', 'left the job on'), d: dt(2008, 2019), f: d => maisAnos(d, 20) },
    dic: { n: P('E-mails de quem marcou “quero receber dicas de saúde”', 'Emails of people who ticked “I want health tips”'), c: 'con', b: 'con', pq: { esp: P('Nome e e-mail não são dado de saúde: basta o consentimento do art. 7º.', "Name and email aren't health data: article 7 consent is enough."), int: P('A empresa pediu a marcação: a base é essa escolha, e a pessoa pode voltar atrás.', 'The company asked for the tick: that choice is the basis, and it can be withdrawn.') }, ev: P('saiu da lista em', 'left the list on'), d: dt(2026, 2026), f: d => somarDias(d, guarda.con) },
    med: { n: P('Contrato do médico credenciado', "Accredited doctor's contract"), c: 'con', b: 'ctr', pq: { con: P('Sem os dados não há contrato: não é um favor que a pessoa possa retirar.', "Without the data there's no contract: it isn't a favour the person can withdraw."), leg: P('Há lei por trás, mas estes dados existem para cumprir o contrato com a própria pessoa.', "There's law behind it, but this data exists to perform the contract with the person.") }, ev: P('fim do contrato', 'contract ended'), d: dt(2019, 2024), f: d => maisAnos(d, guarda.med) },
    cam: { n: P('Gravação da câmera da recepção, usada para segurança', 'Reception camera footage, used for safety'), c: 'con', b: 'int', pq: { con: P('Quem entra não tem como recusar a câmera: não é consentimento.', "People coming in can't refuse the camera: that isn't consent."), ctr: P('O visitante não tem contrato com a clínica.', 'Visitors have no contract with the clinic.') }, ev: P('gravada em', 'recorded on'), d: dt(2026, 2026), f: d => somarDias(d, guarda.cam) },
    hol: { n: P('Holerite dos empregados da própria rede', "Payslips of the company's own employees"), c: 'con', b: 'leg', pq: { ctr: P('O contrato existe, mas guardar e informar a folha é exigência da lei.', 'The contract exists, but keeping and reporting payroll is required by law.'), con: P('O empregado não pode recusar: não há escolha livre.', "The employee can't refuse: there's no free choice.") }, ev: P('desligamento', 'left the company'), d: dt(2018, 2024), f: d => maisAnos(d, guarda.hol) },
    pes: { n: P('Respostas da pesquisa opcional de saúde mental', 'Answers to the optional mental health survey'), c: 'res', b: 'esp', pq: { con: P('Saúde é dado sensível: o consentimento precisa ser específico e destacado (art. 11, I).', 'Health is sensitive data: consent must be specific and highlighted (art. 11, I).'), sle: P('A pesquisa é opcional: nenhuma lei obriga.', 'The survey is optional: no law requires it.'), int: sens }, ev: P('respondida em', 'answered on'), d: dt(2024, 2026), f: d => maisAnos(d, guarda.pes) },
  };
  const escolhidos = S.embaralhar(['fic', S.um(['dic', 'pes']), ...S.embaralhar(['med', 'cam', 'hol']).slice(0, 2)]);
  const pqClasse = { res: { con: P('Contém dado de saúde: é a classe mais alta da casa.', "It holds health data: that's the house's top class."), int: P('Tem dado pessoal, e de saúde.', "It holds personal data, and health data."), pub: P('Tem dado de saúde.', 'It holds health data.') }, con: { res: P('Restrita é para dado de saúde. Este é pessoal comum.', 'Restricted is for health data. This is ordinary personal data.'), int: P('Tem dado pessoal: sobe para confidencial.', 'It holds personal data: it goes up to confidential.'), pub: P('Tem dado pessoal.', 'It holds personal data.') } };
  const inventario = {
    id: 'inventario', nome: P('Inventário', 'Inventory'), ex: { tipo: 'preencher',
      enunciado: P('Classifique, dê a base legal e calcule o descarte', 'Classify, give the legal basis and work out disposal'),
      apoio: P('Classes da casa: restrita (saúde), confidencial (outros dados pessoais), interna (trabalho, sem dado pessoal) e pública (já divulgada). Os prazos estão na tabela de guarda, na pasta do caso.', "House classes: restricted (health), confidential (other personal data), internal (work, no personal data) and public (already released). The periods are in the retention table, in the case folder."),
      listas: { cl: lista(CLASSES), ba: lista(BASES) },
      linhas: [...escolhidos.map(k => { const i = itens[k]; return folha(i.n, [[i.ev, i.d]], sel(P('Classe', 'Class'), 'cl', i.c, pqClasse[i.c]), sel(P('Base legal', 'Legal basis'), 'ba', i.b, i.pq, P('Reveja: a pessoa pode recusar? É dado de saúde? Alguma lei manda?', 'Review: can the person refuse? Is it health data? Does a law require it?')), data(P('Descartar a partir de', 'Dispose from'), i.f(i.d), P('Ache o prazo na tabela de guarda e some à data do evento.', 'Find the period in the retention table and add it to the event date.'), { [i.d]: P('Essa é a data do evento. Falta somar o prazo.', "That's the event date. Add the period.") })); }),
        folha(P('Tabela de preços publicada no site', 'Price list published on the website'), [], sel(P('Classe', 'Class'), 'cl', 'pub', { int: P('Já está no site.', "It's already on the website.") }, P('Já está no site, para todos.', "It's already on the website, for everyone.")), sel(P('Base legal', 'Legal basis'), 'ba', 'na', {}, P('Não há pessoa nenhuma nessa tabela.', "There's no person in that table.")))] } };

  // ----- 2. responsabilidades -----
  const papeis = lista(Object.entries(PAPEIS));
  const quem = (certa, rot = P('Quem responde (A)', 'Who answers (A)')) => sel(rot, 'pa', certa, { tec: P('A Tecnologia executa; quem responde pelo significado é a área de negócio indicada na pasta.', 'Technology runs it; the business area named in the folder answers for the meaning.') }, P('Está em “Quem decide”, na pasta do caso.', "It's under “Who decides” in the case folder."));
  const situ = S.embaralhar([
    folha(P(`Um laboratório quer aceitar pressão até ${hi + 40}. Alguém precisa aprovar a mudança na regra.`, `A lab wants to accept blood pressure up to ${hi + 40}. Someone must approve the rule change.`), [], quem(donoQual), sel(P('Quem executa depois (R)', 'Who then does it (R)'), 'pa', 'tec', {}, P('Quem guarda e executa, segundo a pasta?', 'Who stores and runs things, according to the folder?'))),
    folha(P('O contrato novo de um cliente chama de “prazo” o dia em que ele abre o laudo. Qual definição vale no indicador?', "A client's new contract calls “deadline” the day they open the report. Which definition does the indicator use?"), [], quem(donoInd)),
    folha(P('O fornecedor propõe que a IA passe a liberar também motoristas. Autoriza ou não?', 'The supplier proposes that the AI also clear drivers. Authorise it or not?'), [], quem(donoIa), sel(P('Quem precisa ser consultado (C)', 'Who must be consulted (C)'), 'pa', 'enc', {}, P('Mais pessoas e dado de saúde: quem orienta sobre dados pessoais?', 'More people and health data: who advises on personal data?'))),
    folha(P('Um trabalhador escreve pedindo cópia da própria ficha. Quem é o canal?', 'A worker writes asking for a copy of their own file. Who is the channel?'), [], sel(P('Canal', 'Channel'), 'pa', 'enc', {}, P('Quem fala com titulares e com a ANPD?', 'Who talks to data subjects and the ANPD?'))),
  ]);
  const responsaveis = { id: 'responsaveis', nome: P('Quem responde', 'Who answers'), ex: { tipo: 'preencher', enunciado: P('Diga quem responde em cada situação', 'Say who answers in each situation'), listas: { pa: papeis }, linhas: situ } };

  // ----- 3. regras de qualidade -----
  const base = S.um(['2027-02-01', '2027-03-08', '2027-06-14', '2027-08-02']);
  let serie = S.de(110, 880);
  const cod = () => `E${serie++}`, ok = () => S.de(lo + 15, hi - 30);
  const reg = (c, v, tipo, espera) => { const col = somarDias(base, S.de(0, 9)); return [c, v, tipo, col, somarDias(col, espera)]; };
  const repetido = cod();
  const vis = S.embaralhar([
    [reg(cod(), ok(), 'N', S.de(U + 1, N - 1)), null],
    [reg(repetido, ok(), 'N', 1), P(`O código ${repetido} aparece duas vezes.`, `Code ${repetido} appears twice.`)],
    [reg(repetido, ok(), 'N', 1), P(`O código ${repetido} aparece duas vezes.`, `Code ${repetido} appears twice.`)],
    [reg(null, ok(), 'N', 1), P('Está sem código.', 'It has no code.')],
    [reg(cod(), hi + S.de(20, 400), 'N', 1), P(`Pressão acima de ${hi}.`, `Pressure above ${hi}.`)],
    [reg(cod(), ok(), 'U', U + 1), P(`É urgente e levou ${U + 1} dias.`, `It's urgent and took ${U + 1} days.`)],
    [reg(cod(), ok(), 'N', N + S.de(1, 5)), P(`Passou de ${N} dias.`, `It took more than ${N} days.`)],
    [reg(cod(), ok(), 'U', S.de(0, U)), null],
  ]);
  const ocultas = [[reg(cod(), lo, 'N', N), P(`Pressão de ${lo} e ${N} dias exatos: os limites valem.`, `Pressure of ${lo} and exactly ${N} days: the limits count.`)], [reg(cod(), hi, 'U', U), P(`Pressão de ${hi} e ${U} dia(s), urgente: os limites valem.`, `Pressure of ${hi} and ${U} day(s), urgent: the limits count.`)], [reg(cod(), lo - 1, 'N', 1), P(`Pressão abaixo de ${lo}.`, `Pressure below ${lo}.`)], [reg(cod(), hi + 1, 'N', 1), P(`Pressão acima de ${hi}.`, `Pressure above ${hi}.`)], [reg(cod(), ok(), 'N', -S.de(1, 3)), P('O laudo saiu antes da coleta.', 'The report came before the sample.')], [reg(cod(), null, 'N', 1), P('Está sem o valor da pressão.', 'It has no pressure value.')], [reg(cod(), ok(), 'N', N + 1), P(`${N + 1} dias passa do prazo.`, `${N + 1} days exceeds the deadline.`)]];
  const qualidade = { id: 'qualidade', nome: P('Regras de qualidade', 'Quality rules'), ex: { tipo: 'regra', enunciado: P('Escreva as três regras que os exames precisam cumprir', 'Write the three rules exams must meet'),
    apoio: P('As regras estão em “Qualidade”, na pasta do caso. Elas também serão rodadas em exames que você não vê.', "The rules are under “Quality” in the case folder. They'll also run on exams you can't see."),
    ajuda: P('`conta(campo)` diz quantas vezes o valor aparece; `dias(a, b)`, quantos dias vão de a até b. Junte com `e`, `ou`, `não` e parênteses.', '`count(field)` says how many times the value appears; `days(a, b)`, how many days from a to b. Join with `and`, `or`, `not` and parentheses.'),
    colunas: [{ id: 'codigo' }, { id: 'pressao' }, { id: 'tipo', desc: P('(N normal, U urgente),', '(N normal, U urgent),') }, { id: 'coleta' }, { id: 'laudo' }],
    linhas: vis.map(v => v[0]), porques: Object.fromEntries(vis.map((v, i) => [i, v[1]]).filter(x => x[1])), ocultas: ocultas.map(([l, porque]) => ({ l, porque })),
    regras: [{ rotulo: P('Regra 1, código', 'Rule 1, code'), inicial: '', solucao: P('codigo <> vazio e conta(codigo) = 1', 'codigo <> empty and count(codigo) = 1') },
      { rotulo: P('Regra 2, pressão', 'Rule 2, pressure'), inicial: '', solucao: P(`pressao >= ${lo} e pressao <= ${hi}`, `pressao >= ${lo} and pressao <= ${hi}`) },
      { rotulo: P('Regra 3, prazo', 'Rule 3, deadline'), inicial: '', solucao: P(`dias(coleta, laudo) >= 0 e (dias(coleta, laudo) <= ${U} ou tipo = "N" e dias(coleta, laudo) <= ${N})`, `days(coleta, laudo) >= 0 and (days(coleta, laudo) <= ${U} or tipo = "N" and days(coleta, laudo) <= ${N})`) }] } };

  // ----- 4. a entrega do mês -----
  let lote;
  const alvo = S.um(['pub', 'qua', 'dev']);
  for (;;) {
    const n = S.um([200, 250, 400, 500]), f = [alvo === 'pub' ? 0 : S.de(2, 14), S.de(2, Math.round(n / 14)), S.de(4, Math.round(n / 5))];
    const nota = Math.round(pesos.reduce((s, p, i) => s + p * (1 - f[i] / n), 0) * 100) / 10;
    if (Math.abs(nota - limite) >= .3 && (nota < limite) === (alvo === 'dev')) { lote = { n, f, nota, prazo: Math.round((1 - f[2] / n) * 1000) / 10 }; break; }
  }
  const decLote = [['pub', P('publicar o lote inteiro', 'publish the whole batch')], ['qua', P('pôr em quarentena os sem código válido e publicar o resto', 'quarantine those without a valid code and publish the rest')], ['dev', P('devolver o lote inteiro ao laboratório', 'return the whole batch to the lab')]];
  const pqLote = { pub: P(alvo === 'dev' ? `A nota ficou abaixo de ${limite}.` : 'Há exames sem código válido.', alvo === 'dev' ? `The score is below ${limite}.` : 'There are exams without a valid code.'), qua: P(alvo === 'dev' ? `Abaixo de ${limite} o lote inteiro volta.` : 'Nenhum exame está sem código válido.', alvo === 'dev' ? `Below ${limite} the whole batch goes back.` : 'No exam lacks a valid code.'), dev: P(`A nota passou de ${limite}: não há motivo para devolver tudo.`, `The score cleared ${limite}: there's no reason to return everything.`) };
  delete pqLote[alvo];
  const parados = { pub: 0, qua: lote.f[0], dev: lote.n }[alvo];
  const entrega = { id: 'entrega', nome: P('Entrega do mês', "Month's delivery"), ex: { tipo: 'preencher', enunciado: P('Dê a nota do lote e decida o que acontece com ele', "Score the batch and decide what happens to it"),
    contexto: [{ tipo: 'tabela', legenda: P(`Suas regras rodaram no lote de ${lote.n} exames`, `Your rules ran on the batch of ${lote.n} exams`), colunas: [P('Regra', 'Rule'), P('Exames barrados', 'Exams blocked')], linhas: [[P('1, código', '1, code'), lote.f[0]], [P('2, pressão', '2, pressure'), lote.f[1]], [P('3, prazo', '3, deadline'), lote.f[2]]] }],
    linhas: [folha(P('Contas', 'Sums'), [], num(P('Laudos no prazo', 'Reports on time'), lote.prazo, '%', .06, P(`Os que passaram na regra 3 ÷ ${lote.n}.`, `Those that passed rule 3 ÷ ${lote.n}.`)), num(P('Nota ponderada do lote', "Batch's weighted score"), lote.nota, null, .06, P('Percentual que passou em cada regra, vezes o peso, dividido pela soma dos pesos.', 'Percentage that passed each rule, times its weight, divided by the total weight.'))),
      folha(P('Decisão', 'Decision'), [], sel(P('O que fazer com o lote', 'What to do with the batch'), decLote, alvo, pqLote), num(P('Exames que não seguem para os clientes hoje', "Exams that don't go to clients today"), parados, null, 0, P('Depende da sua decisão: nenhum, só os sem código válido, ou todos.', 'It depends on your decision: none, only those without a valid code, or all.')))] } };

  // ----- 5. linhagem do indicador -----
  const grupo = S.um(['regiao', 'setor', 'porte']), inicio = S.um(['coleta', 'pedido']), filtro = S.um(['anulado', 'teste', 'refeito']), comTotal = S.r() < .5;
  const colunas = ['exame.codigo', 'exame.empresa', 'exame.pedido', 'exame.coleta', 'exame.laudo', 'exame.anulado', 'exame.teste', 'exame.refeito', 'cliente.cnpj', 'cliente.regiao', 'cliente.setor', 'cliente.porte', 'fila.codigo', 'fila.grupo', 'fila.espera', 'painel.grupo', 'painel.no_prazo', 'painel.total', 'bonus.paga'];
  const arestas = [['fila.codigo', 'exame.codigo'], ['fila.grupo', `cliente.${grupo}, cliente.cnpj, exame.empresa`], ['fila.espera', `exame.laudo, exame.${inicio}`], ['painel.grupo', 'fila.grupo'], ['painel.no_prazo', `fila.espera, exame.${filtro}`], ['painel.total', `fila.codigo, exame.${filtro}`], ['bonus.paga', comTotal ? 'painel.no_prazo, painel.total' : 'painel.no_prazo']];
  const pqFiltro = P('O WHERE escolhe as linhas: a coluna do filtro entra em tudo o que é média ou contagem.', 'The WHERE picks the rows: the filter column goes into every average or count.'), pqChave = P('A coluna vem do cliente, achado pelas duas chaves do JOIN.', "The column comes from the client, found through the JOIN's two keys.");
  const linhagem = { id: 'linhagem', nome: P('Origem do indicador', "The indicator's origin"), ex: { tipo: 'linhagem', enunciado: P('Mapeie, coluna a coluna, de onde vem o bônus do contrato', "Map, column by column, where the contract's bonus comes from"), altura: 8, inicial: '', colunas,
    apoio: P('Mesmo combinado das outras missões: entram as colunas do cálculo; as do WHERE, só nas calculadas com média ou contagem; as chaves do JOIN, só na coluna que é buscada por elas. GROUP BY e USING não entram.', 'Same convention as in the other missions: calculation columns go in; WHERE columns, only into averages or counts; JOIN keys, only into the column fetched through them. GROUP BY and USING stay out.'),
    solucao: arestas.map(([a, b]) => `${a} <- ${b}`).join('\n'), porques: { [`painel.no_prazo<-exame.${filtro}`]: pqFiltro, [`painel.total<-exame.${filtro}`]: pqFiltro, 'fila.grupo<-cliente.cnpj': pqChave, 'fila.grupo<-exame.empresa': pqChave, [`fila.espera<-exame.${inicio === 'coleta' ? 'pedido' : 'coleta'}`]: P(`Nesta empresa a espera conta a partir de ${inicio}.`, `In this company the wait counts from ${inicio}.`) },
    contexto: [['fila', `SELECT exame.codigo AS codigo,\n       cliente.${grupo} AS grupo,\n       exame.laudo - exame.${inicio} AS espera\nFROM   exame\nJOIN   cliente ON cliente.cnpj = exame.empresa`],
      ['painel', `SELECT fila.grupo AS grupo,\n       AVG(fila.espera <= ${N}) AS no_prazo,\n       COUNT(fila.codigo) AS total\nFROM   fila JOIN exame USING (codigo)\nWHERE  exame.${filtro} = 0\nGROUP  BY fila.grupo`],
      ['bonus', `SELECT painel.no_prazo >= 0.95${comTotal ? '\n         AND painel.total >= 30' : ''} AS paga\nFROM   painel`]].map(([titulo, texto]) => ({ tipo: 'codigo', titulo, texto })) } };

  // ----- 6. incidente -----
  const grave = S.r() < .65, soube = S.um(SABIDOS), pessoas = S.embaralhar(['Ana', 'Beto', 'Cida', 'Davi', 'Enzo', 'Fia', 'Gil', 'Hana', 'Ivo']);
  const nFora = S.de(4, 6), fora = pessoas.slice(0, nFora), daCasa = pessoas[nFora];
  const linhas = S.embaralhar([...fora, ...S.embaralhar(fora).slice(0, S.de(1, 3))].map(p => ['203.0.113.' + S.de(5, 9), p]).concat([['10.0.2.' + S.de(10, 40), daCasa], ['10.0.2.' + S.de(10, 40), fora[0]]]));
  const d3 = diasUteis(soube, 3, FERIADOS), d20 = diasUteis(d3, 20, FERIADOS), corridos = somarDias(soube, 3);
  const decInc = [['com', P('comunicar à ANPD e aos titulares', 'report to the ANPD and the data subjects')], ['reg', P('não comunicar, e registrar a análise', "don't report, and record the analysis")], ['nad', P('nada: o acesso já foi fechado', 'nothing: the access is already closed')]];
  const incidente = { id: 'incidente', nome: P('Incidente', 'Incident'), ex: { tipo: 'preencher', enunciado: P('Responda ao incidente da pasta aberta', 'Respond to the open-folder incident'),
    contexto: [{ tipo: 'nota', titulo: P('O que se sabe', "What's known"), texto: P(`Em ${br(soube)} a equipe soube que uma pasta com fichas clínicas ficou aberta na internet. ${grave ? 'Os arquivos eram PDF comuns, sem senha.' : 'Os arquivos estavam cifrados, e a perícia confirmou que a chave não saiu do cofre.'} Feriados nacionais do período: ${FERIADOS.filter(f => f > soube && f <= somarDias(d20, 5)).map(br).join(', ') || 'nenhum'}.`, `On ${br(soube)} the team learned that a folder of clinical files had been open on the internet. ${grave ? 'The files were ordinary PDFs, with no password.' : "The files were encrypted, and forensics confirmed the key never left the vault."} National holidays in the period: ${FERIADOS.filter(f => f > soube && f <= somarDias(d20, 5)).map(br).join(', ') || 'none'}.`) },
      { tipo: 'tabela', legenda: P('Downloads. Endereços 10.0.x.x são da própria rede.', "Downloads. Addresses 10.0.x.x are the company's own network."), colunas: [P('Origem', 'Source'), P('Ficha de', 'File of')], linhas }],
    linhas: [folha(P('Alcance e decisão', 'Reach and decision'), [], num(P('Pessoas diferentes com ficha baixada por estranhos', 'Distinct people whose file strangers downloaded'), nFora, null, 0, P('Tire os acessos da própria rede e conte cada pessoa uma vez.', "Leave out the company's own accesses and count each person once."), [[linhas.length, P('Você contou linhas, e não pessoas.', 'You counted rows, not people.')]]),
        sel(P('Decisão', 'Decision'), decInc, grave ? 'com' : 'reg', { nad: P('Todo incidente é analisado e registrado, no mínimo.', 'Every incident is at least analysed and recorded.'), ...(grave ? { reg: P('Ficha clínica legível nas mãos de estranhos: dano significativo e dado sensível.', 'Readable clinical files in strangers’ hands: significant harm and sensitive data.') } : { com: P('Ninguém consegue ler os arquivos: falta o dano significativo. Registre a análise.', "Nobody can read the files: the significant harm is missing. Record the analysis.") }) })),
      folha(P('Prazos (calcule mesmo que a decisão seja não comunicar)', 'Deadlines (work them out even if you decide not to report)'), [], data(P('Último dia para comunicar', 'Last day to report'), d3, P('3 dias úteis a partir do dia seguinte, pulando fim de semana e feriado.', '3 working days from the next day, skipping weekends and holidays.'), corridos === d3 ? {} : { [corridos]: P('Você contou dias corridos. São dias úteis.', 'You counted calendar days. They are working days.') }),
        data(P('Último dia para completar, se comunicar no prazo final', 'Last day to complete it, if reported on the final day'), d20, P('20 dias úteis depois da comunicação.', '20 working days after the report.'), { [diasUteis(soube, 20, FERIADOS)]: P('Conte a partir da comunicação, não da descoberta.', 'Count from the report, not from discovery.') }),
        data(P('Guardar o registro, feito no dia em que se soube, ao menos até', 'Keep the record, made on the day it was known, at least until'), maisAnos(soube, 5), P('5 anos a partir do registro.', '5 years from the record.')))] } };

  // ----- 7. riscos -----
  const RISCOS = [['R1', P('Laudo com dado errado chega ao cliente', 'Report with wrong data reaches the client')], ['R2', P('Novo vazamento pela mesma porta do incidente', 'Another leak through the same door as the incident')], ['R3', P('A IA barra quem está apto a trabalhar', 'The AI blocks people fit to work')], ['R4', P('Dado guardado além do prazo', 'Data kept beyond its period')]];
  const CONTROLES = [['portao', P('Portão automático com as três regras', 'Automatic gate with the three rules'), { R1: { p: -2 } }], ['contrato', P('Contrato de dados com o laboratório', 'Data contract with the lab'), { R1: { p: -1, i: -1 } }], ['acesso', P('Acesso com dois fatores e revisão mensal', 'Two-factor access with monthly review'), { R2: { p: -2 } }], ['cifra', P('Cifrar todas as pastas com fichas', 'Encrypt every folder holding files'), { R2: { i: -3 } }], ['medico', P('Médico revisa toda recusa da IA', 'A doctor reviews every AI rejection'), { R3: { i: -3 } }], ['grupo', P('Medição mensal por grupo', 'Monthly measurement by group'), { R3: { p: -2 } }], ['descarte', P('Descarte automático pela tabela de guarda', 'Automatic disposal by the retention table'), { R4: { p: -3 }, R2: { i: -1 } }], ['palestra', P('Palestra anual sobre dados', 'Annual talk about data'), {}]];
  let risco;
  for (;;) {
    const riscos = RISCOS.map(([id, nome]) => ({ id, nome, p: S.de(2, 5), i: S.de(2, 5) }));
    const controles = CONTROLES.map(([id, nome, efeito]) => ({ id, nome, custo: id === 'palestra' ? 1 : S.de(1, 4), efeito }));
    const notas = riscos.map(r => r.p * r.i), maior = Math.max(...notas);
    if (notas.filter(n => n === maior).length > 1 || notas.filter(n => n > apetite).length < 3) continue;
    const passam = [];
    for (let m = 1; m < 1 << controles.length; m++) { const l = controles.filter((_, k) => m >> k & 1).map(c => c.id), r = residual({ riscos, controles }, l); if (r.riscos.every(x => x.nota <= apetite)) passam.push([r.custo, l]); }
    if (!passam.length) continue;
    const orcamento = Math.min(...passam.map(x => x[0])), cabem = passam.filter(x => x[0] === orcamento);
    if (cabem.length > 2 || cabem[0][1].length < 3) continue;
    risco = { riscos, controles, orcamento, solucao: cabem[0][1], maior: riscos[notas.indexOf(maior)].id };
    break;
  }
  const riscos = { id: 'riscos', nome: P('Riscos e controles', 'Risks and controls'), ex: { tipo: 'controles', enunciado: P('Escolha os controles que trazem todos os riscos para o apetite', 'Choose the controls that bring every risk within appetite'), apoio: P(`Orçamento: ${risco.orcamento} pontos. A diretoria aceita nota residual de até ${apetite}.`, `Budget: ${risco.orcamento} points. The board accepts a residual score of up to ${apetite}.`), riscos: risco.riscos, controles: risco.controles, orcamento: risco.orcamento, apetite, solucao: risco.solucao } };

  // ----- 8. IA de triagem -----
  const cena = S.um(['razao', 'aptos', 'pouco', 'bem']);
  let ia;
  for (;;) {
    const g = (n, prop) => { const aptos = Math.round(n * prop); return { n, aptos }; };
    const A = g(S.um([100, 120, 150, 200]), .7), B = g(cena === 'pouco' ? S.de(12, 26) : S.um([50, 60, 80, 100]), S.um([.6, .7, .75]));
    for (const [x, tA] of [[A, S.de(88, 96)], [B, cena === 'razao' ? S.de(55, 74) : cena === 'aptos' ? S.de(74, 82) : S.de(80, 97)]]) { x.lib = Math.round(x.aptos * tA / 100); x.libNao = Math.round((x.n - x.aptos) * S.de(8, 30) / 100); x.taxa = (x.lib + x.libNao) / x.n; x.tpr = x.lib / x.aptos; }
    const razao = Math.min(A.taxa, B.taxa) / Math.max(A.taxa, B.taxa), difer = Math.abs(A.tpr - B.tpr) * 100;
    const longe = Math.abs(razao - .8) > .015 && Math.abs(difer - 10) > 1;
    const serve = { razao: B.n >= 30 && razao < .8, aptos: B.n >= 30 && razao >= .8 && difer > 10, pouco: B.n < 30, bem: B.n >= 30 && razao >= .8 && difer <= 10 }[cena];
    if (longe && serve && B.taxa < A.taxa) { ia = { A, B, razao, difer, dec: { razao: 'inv', aptos: 'inv', pouco: 'mais', bem: 'seg' }[cena] }; break; }
  }
  const pct = x => Math.round(x * 1000) / 10;
  const decIa = [['inv', P('suspender o uso automático e investigar', 'suspend automatic use and investigate')], ['mais', P('juntar mais casos e manter a revisão por médico', "gather more cases and keep the doctor's review")], ['seg', P('manter em uso, medindo todo mês', 'keep it in use, measuring monthly')]];
  const pqIa = { inv: P(cena === 'pouco' ? `São só ${ia.B.n} pessoas num grupo: cedo para concluir.` : 'Nenhum dos dois limites da casa foi passado.', cena === 'pouco' ? `Only ${ia.B.n} people in one group: too early to conclude.` : 'Neither house limit was exceeded.'), mais: P(`Os dois grupos têm 30 pessoas ou mais: já dá para concluir.`, 'Both groups have 30 people or more: you can conclude.'), seg: P(cena === 'pouco' ? `Um grupo tem só ${ia.B.n} pessoas: ainda não se sabe.` : cena === 'razao' ? 'A razão ficou abaixo de 0,8.' : 'A razão passa, mas veja a diferença entre os aptos liberados: mais de 10 pontos.', cena === 'pouco' ? `One group has only ${ia.B.n} people: it isn't known yet.` : cena === 'razao' ? 'The ratio is below 0.8.' : 'The ratio passes, but look at the gap between fit people cleared: over 10 points.') };
  delete pqIa[ia.dec];
  const lin = (n, x) => [n, x.lib, x.aptos - x.lib, x.libNao, x.n - x.aptos - x.libNao];
  const maquina = { id: 'ia', nome: P('IA de triagem', 'Triage AI'), ex: { tipo: 'preencher', enunciado: P('Meça a IA que libera pessoas para o trabalho e decida', 'Measure the AI that clears people for work, and decide'),
    apoio: P('A IA diz se o trabalhador pode voltar sem passar por consulta. O exame feito depois, por médico, mostra quem estava mesmo apto.', 'The AI says whether a worker can return without a consultation. A later exam by a doctor shows who was really fit.'),
    contexto: [{ tipo: 'tabela', legenda: P('Teste da IA, por idade (dados fictícios)', 'AI test, by age (fictional data)'), colunas: [P('Grupo', 'Group'), P('Aptos liberados', 'Fit, cleared'), P('Aptos barrados', 'Fit, blocked'), P('Não aptos liberados', 'Unfit, cleared'), P('Não aptos barrados', 'Unfit, blocked')], linhas: [lin(P('Até 45 anos', 'Up to 45'), ia.A), lin(P('Acima de 45 anos', 'Over 45'), ia.B)] }],
    linhas: [folha(P('Quem é liberado', 'Who gets cleared'), [], num(P('Taxa até 45 anos', 'Rate, up to 45'), pct(ia.A.taxa), '%', .6, P('Todos os liberados do grupo ÷ todas as pessoas do grupo.', "All the group's cleared people ÷ everyone in the group.")), num(P('Taxa acima de 45 anos', 'Rate, over 45'), pct(ia.B.taxa), '%', .6, P('Todos os liberados do grupo ÷ todas as pessoas do grupo.', "All the group's cleared people ÷ everyone in the group.")), num(P('Razão (menor ÷ maior, duas casas)', 'Ratio (lower ÷ higher, two decimals)'), Math.round(ia.razao * 100) / 100, null, .011, P('Divida a menor taxa pela maior.', 'Divide the lower rate by the higher.'))),
      folha(P('Quem é barrado por engano', 'Who is wrongly blocked'), [], num(P('Aptos liberados, acima de 45 anos', 'Fit people cleared, over 45'), pct(ia.B.tpr), '%', .6, P('Aptos liberados ÷ todos os aptos do grupo.', "Fit and cleared ÷ all the group's fit people.")), num(P('Diferença para o outro grupo', 'Gap to the other group'), Math.round(ia.difer * 10) / 10, P('pontos', 'points'), .7, P('Faça a mesma conta no grupo até 45 anos e subtraia.', 'Do the same sum for the group up to 45 and subtract.'))),
      folha(P('Decisão', 'Decision'), [], sel(P('Pela regra da casa', 'By the house rule'), decIa, ia.dec, pqIa), sel(P('Um trabalhador barrado pede revisão. A resposta traz…', 'A blocked worker asks for a review. The reply contains…'), S.embaralhar([['cri', P('novo exame do caso e os critérios que pesaram', 'a fresh look at the case and the criteria that weighed')], ['seg', P('a informação de que o cálculo é segredo do fornecedor', "the statement that the calculation is the supplier's secret")], ['mes', P('a mesma nota, calculada outra vez pela IA', 'the same score, computed again by the AI')]]), 'cri', { seg: P('O segredo limita o detalhe, sem tirar o direito a critérios claros (LGPD, art. 20).', "Secrecy limits the detail without removing the right to clear criteria (LGPD, art. 20)."), mes: P('Repetir a conta não é rever.', "Repeating the sum isn't reviewing.") }))] } };

  // ----- 9. parecer: precisa combinar com as outras peças -----
  const contra = n => P(`Isso contradiz a peça “${n.pt}”. Refaça a conta de lá.`, `That contradicts the “${n.en}” piece. Redo the sums there.`);
  const parecer = { id: 'parecer', nome: P('Parecer', 'Recommendation'), ex: { tipo: 'preencher', enunciado: P('Escreva o parecer que o comitê vai assinar', 'Write the recommendation the committee will sign'),
    apoio: P('O parecer precisa combinar com as suas próprias peças. O comitê lê tudo junto.', 'The recommendation must match your own pieces. The committee reads everything together.'),
    linhas: [folha(P('O que decidimos hoje', 'What we decide today'), [], sel(P('O lote de exames', 'The batch of exams'), decLote, alvo, {}, contra(entrega.nome)), sel(P('O incidente', 'The incident'), decInc, grave ? 'com' : 'reg', {}, contra(incidente.nome)), sel(P('A IA de triagem', 'The triage AI'), decIa, ia.dec, {}, contra(maquina.nome))),
      folha(P('O que levamos para a diretoria', 'What we take to the board'), [], sel(P('O maior risco antes dos controles', 'The biggest risk before controls'), RISCOS, risco.maior, {}, contra(riscos.nome)), num(P('Custo dos controles', 'Cost of the controls'), risco.orcamento, P('pontos', 'points'), 0, P('É a soma dos controles que você escolheu.', "It's the sum of the controls you chose.")), sel(P('Quem assina a definição do indicador', "Who signs the indicator's definition"), lista(Object.entries(PAPEIS)).map(o => [o.id, o.nome]), donoInd, {}, contra(responsaveis.nome)))] } };

  return { semente, empresa, pasta, pecas: [inventario, responsaveis, qualidade, entrega, linhagem, incidente, riscos, maquina, parecer] };
}

// Resposta certa de uma peça, no mesmo formato de valor()/por() da bancada (só os testes usam)
export function respostaCerta(ex, idioma = 'pt') {
  const tx = v => v && typeof v === 'object' ? v[idioma] : v;
  if (ex.tipo === 'preencher') return ex.linhas.flatMap(l => l.celulas).map(c => c.t === 'sel' ? [].concat(c.certa)[0] : c.t === 'data' ? br(c.r) : String(c.r));
  if (ex.tipo === 'regra') return ex.regras.map(r => tx(r.solucao));
  return ex.tipo === 'grupos' || ex.tipo === 'controles' || ex.tipo === 'roteiro' ? ex.solucao : tx(ex.solucao);
}
