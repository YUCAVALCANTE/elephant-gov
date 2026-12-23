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
      op(L("Por um inventário de todos os dados da rede", "With an inventory of all the network's data"), 6, L("Inventário é útil, mas tudo de uma vez demora e não protege o modelo a tempo.", "An inventory is useful, but everything at once takes long and won't protect the model in time.")),
      op(L("Pela compra de uma ferramenta de catálogo", "By buying a catalogue tool"), 2, L("Ferramenta sem papéis e regras não resolve; é o mito do primeiro mundo.", "A tool without roles and rules solves nothing; it's the first world's myth."))]},
    {"tema": L("Dono", "Owner"), "enunciado": L("Quem é o dono dos dados de agendamento?", "Who owns the scheduling data?"), "opcoes": [
      op(L("A TI, que mantém os três sistemas", "IT, which runs the three systems"), 3, L("A TI é custodiante: guarda, mas não decide.", "IT is the custodian: it stores, but doesn't decide.")),
      op(L("A diretoria de operações clínicas, com um guardião em cada unidade", "The clinical operations board, with a steward in each clinic"), 15, L("Isso: o negócio decide e responde; guardiões cuidam do dia a dia.", "Yes: the business decides and answers; stewards handle the day-to-day.")),
      op(L("Cada recepcionista, pela sua agenda", "Each receptionist, for their own schedule"), 4, L("Dono de cada pedaço é dono de nada; não há quem decida o todo.", "Owning each piece means owning nothing; nobody decides the whole."))]},
    {"tema": L("Qualidade", "Quality"), "enunciado": L("Qual regra de qualidade vem primeiro?", "Which quality rule comes first?"),
     "contexto": [nota(L("Problemas achados: 6% dos pacientes duplicados; datas de consulta anteriores ao cadastro; telefone vazio em 15%.", "Problems found: 6% of patients duplicated; appointment dates before registration; empty phone in 15%."), L("Diagnóstico rápido", "Quick diagnosis"))],
     "opcoes": [
      op(L("Unicidade do paciente pelo CPF, com registro de ouro, e limite combinado de 99,5%", "Patient uniqueness by tax ID, with a golden record, and an agreed 99.5% threshold"), 15, L("Ótimo: duplicado distorce a fila do modelo; chave única, registro de ouro e limite.", "Great: duplicates distort the model's queue; unique key, golden record and threshold.")),
      op(L("Telefone obrigatório para todos imediatamente", "Mandatory phone for everyone immediately"), 7, L("Ajuda, mas não é o problema que mais afeta o modelo, e pede finalidade clara.", "It helps, but it isn't what affects the model most, and it needs a clear purpose.")),
      op(L("Nenhuma: o modelo aprende a lidar com erro", "None: the model learns to handle errors"), 0, L("Modelo treinado em dado ruim aprende o erro.", "A model trained on bad data learns the error."))]},
    {"tema": L("Privacidade", "Privacy"), "enunciado": L("Os dados de saúde do paciente podem alimentar o modelo de prioridade?", "Can patients' health data feed the priority model?"), "opcoes": [
      op(L("Sim, com legítimo interesse, porque melhora o serviço", "Yes, under legitimate interest, because it improves the service"), 2, L("Saúde é dado sensível: legítimo interesse não vale para ele.", "Health is sensitive data: legitimate interest doesn't apply to it.")),
      op(L("Só os dados necessários para a prioridade clínica, com base legal para dado sensível avaliada pelo DPO, finalidade registrada e acesso restrito", "Only the data needed for clinical priority, with a sensitive-data legal basis assessed by the DPO, a recorded purpose and restricted access"), 15, L("Isso: minimização, base legal correta para sensível, finalidade e acesso.", "Yes: minimisation, the right legal basis for sensitive data, purpose and access.")),
      op(L("Todos os dados do prontuário, para o modelo ficar mais preciso", "The whole medical record, to make the model more accurate"), 3, L("Fere a minimização: coleta muito além da finalidade.", "It breaks minimisation: collecting far beyond the purpose."))]},
    {"tema": L("Acesso", "Access"), "enunciado": L("Quem acessa a base de treino do modelo?", "Who accesses the model's training data?"), "opcoes": [
      op(L("A equipe de dados inteira, por via das dúvidas", "The whole data team, just in case"), 3, L("Fere o menor privilégio.", "It breaks least privilege.")),
      op(L("Só o papel “cientista do modelo de fila”, com dados pseudonimizados e revisão trimestral pelo dono", "Only the “queue model scientist” role, with pseudonymised data and quarterly review by the owner"), 12, L("Ótimo: menor privilégio, por papel, com pseudonimização e revisão.", "Great: least privilege, by role, with pseudonymisation and review.")),
      op(L("Quem pedir ao gerente", "Whoever asks the manager"), 4, L("Sem critério de papel e sem revisão.", "No role criterion and no review."))]},
    {"tema": L("Modelo de IA", "AI model"), "enunciado": L("Que controle o modelo de prioridade precisa ter?", "What control does the priority model need?"), "opcoes": [
      op(L("Ficha do modelo, medida mensal de viés por idade e região, monitoramento de deriva e um profissional que confirma a fila", "A model card, monthly bias measurement by age and region, drift monitoring and a professional who confirms the queue"), 15, L("Isso: inventário, viés, deriva e pessoa no circuito para uma decisão que afeta saúde.", "Yes: inventory, bias, drift and a person in the loop for a decision affecting health.")),
      op(L("Só o teste de acurácia antes de lançar", "Only an accuracy test before launch"), 5, L("Acurácia geral esconde viés entre grupos e não pega deriva.", "Overall accuracy hides bias between groups and misses drift.")),
      op(L("Nenhum: o fornecedor garante", "None: the vendor guarantees it"), 0, L("A responsabilidade pelo uso continua sendo das clínicas.", "Responsibility for the use stays with the clinics."))]},
    {"tema": L("Comitê e evidência", "Council and evidence"), "enunciado": L("Como o plano será acompanhado?", "How will the plan be followed up?"), "opcoes": [
      op(L("Comitê mensal com operações, DPO, segurança, jurídico e TI; indicadores de resultado (tempo de espera, duplicados, viés) e decisões em ata", "Monthly council with operations, DPO, security, legal and IT; outcome indicators (waiting time, duplicates, bias) and decisions in minutes"), 13, L("Ótimo: comitê completo, indicadores de resultado e evidência.", "Great: a full council, outcome indicators and evidence.")),
      op(L("Uma reunião no fim do ano para ver como foi", "One meeting at year end to see how it went"), 3, L("Tarde demais para corrigir e sem indicadores.", "Too late to correct and no indicators.")),
      op(L("Contar quantas reuniões aconteceram", "Count how many meetings took place"), 4, L("Mede esforço, não resultado.", "It measures effort, not results."))]},
  ],
}
assert sum(max(o["pontos"] for o in d["opcoes"]) for d in PROJETO["decisoes"]) == 100
