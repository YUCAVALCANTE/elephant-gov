"""Projeto final: plano de governança de dados e IA para uma organização fictícia (Clínicas Saúde Clara)."""
from conteudo import L, nota, tabela

def op(t, p, porque):
    return {"texto": t, "pontos": p, "porque": porque}

PROJETO = {
  "id": "projeto-final", "minimo": 70,
  "titulo": L("Um plano de governança para as Clínicas Saúde Clara", "A governance plan for Saúde Clara Clinics"),
  "cenario": L("As Clínicas Saúde Clara (fictícias) querem usar um modelo de IA para priorizar quem é chamado primeiro na fila de consultas. Os dados de agendamento estão em três sistemas, o cadastro de pacientes tem duplicados e ninguém sabe quem responde pelo quê. O comitê me pediu um parecer sobre o seu plano. Sete decisões, sem dicas.",
               "Saúde Clara Clinics (fictional) want to use an AI model to prioritise who is called first in the appointment queue. Scheduling data sits in three systems, the patient record has duplicates and nobody knows who answers for what. The council asked me for an opinion on your plan. Seven decisions, no hints."),
  "como": L("Para cada decisão, escolha a opção que você defenderia diante do comitê. No fim, você recebe uma nota de 0 a 100 com o comentário de cada escolha. Aprovação a partir de 70; dá para refazer, e vale a melhor nota.",
            "For each decision, pick the option you would defend before the council. At the end you get a score from 0 to 100 with feedback on each choice. Pass from 70; you can redo it, and your best score counts."),
  "decisoes": [
    {"tema": L("Começo", "Starting point"), "enunciado": L("Por onde o plano começa?", "Where does the plan start?"), "opcoes": [
      op(L("Pelos dados de agendamento e pacientes que o modelo vai usar, que já causam reclamação", "With the scheduling and patient data the model will use, which already cause complaints"), 15, L("Ótimo: poucos dados críticos, ligados ao problema real e ao modelo.", "Great: a few critical datasets, tied to the real problem and the model.")),
      op(L("Por um inventário completo de todos os dados das clínicas, sistema por sistema, antes de qualquer outra decisão", "With a full inventory of all the clinics' data, system by system, before any other decision"), 6, L("Inventário é útil, mas tudo de uma vez demora e não protege o modelo a tempo.", "An inventory is useful, but everything at once takes long and won't protect the model in time.")),
      op(L("Pela compra de uma ferramenta de catálogo que encontre e documente os dados sozinha", "By buying a catalogue tool that finds and documents the data on its own"), 2, L("Ferramenta sem papéis e regras não resolve; é o mito do primeiro mundo.", "A tool without roles and rules solves nothing; it's the first world's myth."))]},
    {"tema": L("Dono", "Owner"), "enunciado": L("Quem é o dono dos dados de agendamento?", "Who owns the scheduling data?"), "opcoes": [
      op(L("A TI, que mantém os três sistemas, faz o backup e conhece cada tabela", "IT, which runs the three systems, does the backups and knows every table"), 3, L("A TI é custodiante: guarda, mas não decide.", "IT is the custodian: it stores, but doesn't decide.")),
      op(L("A diretoria de operações clínicas, com um guardião em cada unidade", "The clinical operations board, with a steward in each clinic"), 15, L("Isso: o negócio decide e responde; guardiões cuidam do dia a dia.", "Yes: the business decides and answers; stewards handle the day-to-day.")),
      op(L("Cada recepcionista, pela agenda da unidade em que trabalha todo dia", "Each receptionist, for the schedule of the clinic they work at every day"), 4, L("Dono de cada pedaço é dono de nada; não há quem decida o todo.", "Owning each piece means owning nothing; nobody decides the whole."))]},
    {"tema": L("Qualidade", "Quality"), "enunciado": L("Qual regra de qualidade vem primeiro?", "Which quality rule comes first?"),
     "contexto": [nota(L("Problemas achados: 6% dos pacientes duplicados; datas de consulta anteriores ao cadastro; telefone vazio em 15%.", "Problems found: 6% of patients duplicated; appointment dates before registration; empty phone in 15%."), L("Diagnóstico rápido", "Quick diagnosis"))],
     "opcoes": [
      op(L("Unicidade do paciente pelo CPF, com registro de ouro, e limite combinado de 99,5%", "Patient uniqueness by tax ID, with a golden record, and an agreed 99.5% threshold"), 15, L("Ótimo: duplicado distorce a fila do modelo; chave única, registro de ouro e limite.", "Great: duplicates distort the model's queue; unique key, golden record and threshold.")),
      op(L("Telefone obrigatório para todos os pacientes imediatamente, com bloqueio do cadastro sem ele", "Mandatory phone for every patient immediately, blocking any record without one"), 7, L("Ajuda, mas não é o problema que mais afeta o modelo, e pede finalidade clara.", "It helps, but it isn't what affects the model most, and it needs a clear purpose.")),
      op(L("Nenhuma por enquanto: com dados suficientes, o modelo aprende a lidar com os erros", "None for now: with enough data, the model learns to handle the errors itself"), 0, L("Modelo treinado em dado ruim aprende o erro.", "A model trained on bad data learns the error."))]},
    {"tema": L("Privacidade", "Privacy"), "enunciado": L("Os dados de saúde do paciente podem alimentar o modelo de prioridade?", "Can patients' health data feed the priority model?"), "opcoes": [
      op(L("Sim, com base no legítimo interesse, porque o modelo melhora o atendimento de todos os pacientes da rede", "Yes, under legitimate interest, because the model improves care for every patient in the network"), 2, L("Saúde é dado sensível: legítimo interesse não vale para ele.", "Health is sensitive data: legitimate interest doesn't apply to it.")),
      op(L("Só os dados necessários à prioridade clínica, com base legal para dado sensível avaliada pelo DPO e acesso restrito", "Only the data needed for clinical priority, with a sensitive-data legal basis assessed by the DPO and restricted access"), 15, L("Isso: minimização, base legal correta para sensível, finalidade e acesso.", "Yes: minimisation, the right legal basis for sensitive data, purpose and access.")),
      op(L("Todos os dados do prontuário, com histórico completo de consultas e exames, para o modelo ficar mais preciso e justo", "The whole medical record, with the full history of visits and tests, to make the model more accurate and fairer"), 3, L("Fere a minimização: coleta muito além da finalidade.", "It breaks minimisation: collecting far beyond the purpose."))]},
    {"tema": L("Acesso", "Access"), "enunciado": L("Quem acessa a base de treino do modelo?", "Who accesses the model's training data?"), "opcoes": [
      op(L("A equipe de dados inteira, por via das dúvidas, para ninguém ficar travado esperando permissão", "The whole data team, just in case, so nobody is stuck waiting for permission"), 3, L("Fere o menor privilégio.", "It breaks least privilege.")),
      op(L("Só o papel “cientista do modelo de fila”, com dados pseudonimizados e revisão trimestral pelo dono", "Only the “queue model scientist” role, with pseudonymised data and quarterly review by the owner"), 12, L("Ótimo: menor privilégio, por papel, com pseudonimização e revisão.", "Great: least privilege, by role, with pseudonymisation and review.")),
      op(L("Quem pedir ao gerente da área e explicar por e-mail para que precisa dos dados", "Whoever asks the team manager and explains by email why they need the data"), 4, L("Sem critério de papel e sem revisão.", "No role criterion and no review."))]},
    {"tema": L("Modelo de IA", "AI model"), "enunciado": L("Que controle o modelo de prioridade precisa ter?", "What control does the priority model need?"), "opcoes": [
      op(L("Ficha do modelo, medida mensal de viés por idade e região, monitoramento de deriva e um profissional que confirma a fila", "A model card, monthly bias measurement by age and region, drift monitoring and a professional who confirms the queue"), 15, L("Isso: inventário, viés, deriva e pessoa no circuito para uma decisão que afeta saúde.", "Yes: inventory, bias, drift and a person in the loop for a decision affecting health.")),
      op(L("Um teste de acurácia bem feito antes de lançar, com uma amostra grande de consultas antigas", "A thorough accuracy test before launch, on a large sample of past appointments"), 5, L("Acurácia geral esconde viés entre grupos e não pega deriva.", "Overall accuracy hides bias between groups and misses drift.")),
      op(L("Nenhum além do contrato: o fornecedor do modelo garante o resultado e responde por ele", "None beyond the contract: the model vendor guarantees the result and answers for it"), 0, L("A responsabilidade pelo uso continua sendo das clínicas.", "Responsibility for the use stays with the clinics."))]},
    {"tema": L("Comitê e evidência", "Council and evidence"), "enunciado": L("Como o plano será acompanhado?", "How will the plan be followed up?"), "opcoes": [
      op(L("Comitê mensal das áreas envolvidas, com indicadores de resultado (espera, duplicados, viés) e decisões em ata", "Monthly council of the teams involved, with outcome indicators (waiting, duplicates, bias) and decisions in minutes"), 13, L("Ótimo: comitê completo, indicadores de resultado e evidência.", "Great: a full council, outcome indicators and evidence.")),
      op(L("Uma reunião grande no fim do ano com todas as áreas para avaliar como foi e ajustar o plano", "One big year-end meeting with every team to review how it went and adjust the plan"), 3, L("Tarde demais para corrigir e sem indicadores.", "Too late to correct and no indicators.")),
      op(L("Um relatório trimestral contando quantas reuniões e treinamentos aconteceram em cada unidade", "A quarterly report counting how many meetings and trainings took place in each clinic"), 4, L("Mede esforço, não resultado.", "It measures effort, not results."))]},
  ],
}
assert sum(max(o["pontos"] for o in d["opcoes"]) for d in PROJETO["decisoes"]) == 100

# A melhor opção de cada decisão gira entre as posições, para a resposta não ficar sempre no mesmo lugar.
for _k, _d in enumerate(PROJETO["decisoes"]):
    _ops = _d["opcoes"]
    _melhor = max(_ops, key=lambda o: o["pontos"])
    _resto = [o for o in _ops if o is not _melhor]
    _alvo = (_k + 2) % len(_ops)
    _d["opcoes"] = _resto[:_alvo] + [_melhor] + _resto[_alvo:]
