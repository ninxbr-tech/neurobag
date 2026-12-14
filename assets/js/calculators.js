/* =================================================================
   NeuroBag — Calculadoras
   -----------------------------------------------------------------
   Para ADICIONAR uma calculadora, acrescente um objeto ao array CALCS:
   {
     id: 'sigla-unica',                 // usado na URL: /calculadoras/#sigla-unica
     nome: 'Nome exibido',
     grupo: 'AVC' | 'Cognição e funcionalidade' | ...,
     descricao: 'Para que serve',
     ref: 'Referência bibliográfica',
     itens: [
       // Escolha única (rádio):
       { label: 'Pergunta', hint: 'opcional', opcoes: [ ['Texto', pontos], ... ] },
       // Sim/Não (caixa de seleção):
       { tipo: 'check', label: 'Critério', pontos: 1 }
     ],
     interpretar: function (total) { return { titulo: '...', detalhe: '...' }; }
   }
   ================================================================= */
(function () {
  var MOTOR = [
    ['Sem queda: mantém 90° (ou 45°) por 10 s', 0],
    ['Queda: cai antes de 10 s, sem tocar a cama', 1],
    ['Algum esforço contra a gravidade', 2],
    ['Nenhum esforço contra a gravidade, cai', 3],
    ['Nenhum movimento', 4],
    ['NT — amputação ou fusão articular (não pontua)', 0]
  ];
  var MOTOR_PERNA = [
    ['Sem queda: mantém 30° por 5 s', 0],
    ['Queda: cai antes de 5 s, sem tocar a cama', 1],
    ['Algum esforço contra a gravidade', 2],
    ['Nenhum esforço contra a gravidade, cai', 3],
    ['Nenhum movimento', 4],
    ['NT — amputação ou fusão articular (não pontua)', 0]
  ];
  var PFEFFER = [
    ['Normal / nunca fez, mas poderia fazer agora', 0],
    ['Faz com dificuldade / nunca fez e teria dificuldade agora', 1],
    ['Necessita de ajuda', 2],
    ['Não é capaz', 3]
  ];
  var EPW = [
    ['Nenhuma chance de cochilar', 0],
    ['Pequena chance', 1],
    ['Moderada chance', 2],
    ['Alta chance', 3]
  ];
  function simNao(simPts) { return [['Sim', simPts], ['Não', simPts ? 0 : 1]]; }

  var CALCS = [
    /* ------------------------------ AVC ------------------------------ */
    {
      id: 'nihss', nome: 'NIHSS', grupo: 'AVC',
      descricao: 'National Institutes of Health Stroke Scale — quantifica o déficit neurológico no AVC agudo (0–42).',
      ref: 'Brott T et al. Stroke 1989;20:864-70. Versão em português validada por Cincura C et al. Cerebrovasc Dis 2009;27:119-22.',
      itens: [
        { label: '1a. Nível de consciência', opcoes: [['Alerta', 0], ['Sonolento, desperta a estímulo menor', 1], ['Estuporoso, requer estímulo repetido/doloroso', 2], ['Coma, respostas reflexas ou arreativo', 3]] },
        { label: '1b. Perguntas (mês e idade)', opcoes: [['Responde ambas corretamente', 0], ['Responde uma corretamente', 1], ['Nenhuma correta', 2]] },
        { label: '1c. Comandos (abrir/fechar olhos; abrir/fechar mão)', opcoes: [['Realiza ambos', 0], ['Realiza um', 1], ['Nenhum', 2]] },
        { label: '2. Melhor olhar conjugado', opcoes: [['Normal', 0], ['Paralisia parcial do olhar', 1], ['Desvio forçado ou paralisia total', 2]] },
        { label: '3. Campos visuais', opcoes: [['Sem perda visual', 0], ['Hemianopsia parcial', 1], ['Hemianopsia completa', 2], ['Hemianopsia bilateral (inclui cegueira cortical)', 3]] },
        { label: '4. Paralisia facial', opcoes: [['Normal', 0], ['Paresia menor (apagamento do sulco, assimetria ao sorrir)', 1], ['Paralisia parcial (face inferior)', 2], ['Paralisia completa (superior e inferior)', 3]] },
        { label: '5a. Motor — braço esquerdo', opcoes: MOTOR },
        { label: '5b. Motor — braço direito', opcoes: MOTOR },
        { label: '6a. Motor — perna esquerda', opcoes: MOTOR_PERNA },
        { label: '6b. Motor — perna direita', opcoes: MOTOR_PERNA },
        { label: '7. Ataxia de membros', hint: 'Pontue apenas se desproporcional à fraqueza.', opcoes: [['Ausente', 0], ['Presente em um membro', 1], ['Presente em dois membros', 2]] },
        { label: '8. Sensibilidade', opcoes: [['Normal', 0], ['Perda leve a moderada', 1], ['Perda grave ou total', 2]] },
        { label: '9. Melhor linguagem', opcoes: [['Sem afasia', 0], ['Afasia leve a moderada', 1], ['Afasia grave', 2], ['Mudo, afasia global ou coma', 3]] },
        { label: '10. Disartria', opcoes: [['Normal', 0], ['Leve a moderada', 1], ['Grave / anártrico', 2], ['NT — intubado ou barreira física (não pontua)', 0]] },
        { label: '11. Extinção ou desatenção (negligência)', opcoes: [['Sem anormalidade', 0], ['Em uma modalidade sensorial', 1], ['Em mais de uma modalidade / hemi-inatenção profunda', 2]] }
      ],
      interpretar: function (t) {
        if (t === 0) return { titulo: 'Sem déficit mensurável', detalhe: 'NIHSS 0' };
        if (t <= 4) return { titulo: 'AVC leve', detalhe: 'NIHSS 1–4' };
        if (t <= 15) return { titulo: 'AVC moderado', detalhe: 'NIHSS 5–15' };
        if (t <= 20) return { titulo: 'AVC moderado a grave', detalhe: 'NIHSS 16–20' };
        return { titulo: 'AVC grave', detalhe: 'NIHSS 21–42' };
      }
    },
    {
      id: 'mrankin', nome: 'Escala de Rankin modificada (mRS)', grupo: 'AVC',
      descricao: 'Grau de incapacidade/dependência após AVC (0–6).',
      ref: 'van Swieten JC et al. Stroke 1988;19:604-7. Versão brasileira: Baggio JAO et al. Arq Neuropsiquiatr 2014;72:350-4.',
      itens: [
        { label: 'Selecione o grau que melhor descreve o paciente', opcoes: [
          ['0 — Sem sintomas', 0],
          ['1 — Sem incapacidade significativa: capaz de realizar todas as atividades habituais, apesar dos sintomas', 1],
          ['2 — Incapacidade leve: incapaz de realizar todas as atividades prévias, mas cuida de si sem ajuda', 2],
          ['3 — Incapacidade moderada: requer alguma ajuda, mas anda sem auxílio', 3],
          ['4 — Incapacidade moderadamente grave: incapaz de andar sem ajuda e de atender às próprias necessidades', 4],
          ['5 — Incapacidade grave: acamado, incontinente, requer cuidados constantes', 5],
          ['6 — Óbito', 6]
        ] }
      ],
      interpretar: function (t) {
        if (t <= 1) return { titulo: 'Independente / sem incapacidade significativa', detalhe: 'mRS ' + t };
        if (t === 2) return { titulo: 'Incapacidade leve — independente para autocuidado', detalhe: 'mRS 2 (desfecho funcional favorável quando 0–2)' };
        if (t <= 5) return { titulo: 'Dependência', detalhe: 'mRS ' + t };
        return { titulo: 'Óbito', detalhe: 'mRS 6' };
      }
    },
    {
      id: 'abcd2', nome: 'ABCD²', grupo: 'AVC',
      descricao: 'Estratifica o risco precoce de AVC após ataque isquêmico transitório (0–7).',
      ref: 'Johnston SC et al. Lancet 2007;369:283-92.',
      itens: [
        { label: 'A — Idade', opcoes: [['< 60 anos', 0], ['≥ 60 anos', 1]] },
        { label: 'B — Pressão arterial na avaliação inicial', opcoes: [['PAS < 140 e PAD < 90 mmHg', 0], ['PAS ≥ 140 ou PAD ≥ 90 mmHg', 1]] },
        { label: 'C — Clínica', opcoes: [['Outros sintomas', 0], ['Distúrbio da fala sem fraqueza', 1], ['Fraqueza unilateral', 2]] },
        { label: 'D — Duração dos sintomas', opcoes: [['< 10 minutos', 0], ['10–59 minutos', 1], ['≥ 60 minutos', 2]] },
        { label: 'D — Diabetes', opcoes: [['Não', 0], ['Sim', 1]] }
      ],
      interpretar: function (t) {
        if (t <= 3) return { titulo: 'Baixo risco', detalhe: 'Risco de AVC em 2 dias ≈ 1,0%' };
        if (t <= 5) return { titulo: 'Risco moderado', detalhe: 'Risco de AVC em 2 dias ≈ 4,1%' };
        return { titulo: 'Alto risco', detalhe: 'Risco de AVC em 2 dias ≈ 8,1%' };
      }
    },
    {
      id: 'cha2ds2vasc', nome: 'CHA₂DS₂-VASc', grupo: 'AVC',
      descricao: 'Risco de AVC/embolia na fibrilação atrial não valvar.',
      ref: 'Lip GYH et al. Chest 2010;137:263-72. Diretrizes recentes (ESC 2024) usam CHA₂DS₂-VA, sem o critério sexo.',
      itens: [
        { tipo: 'check', label: 'Insuficiência cardíaca / disfunção de VE', pontos: 1 },
        { tipo: 'check', label: 'Hipertensão arterial', pontos: 1 },
        { label: 'Idade', opcoes: [['< 65 anos', 0], ['65–74 anos', 1], ['≥ 75 anos', 2]] },
        { tipo: 'check', label: 'Diabetes mellitus', pontos: 1 },
        { tipo: 'check', label: 'AVC, AIT ou tromboembolismo prévio', pontos: 2 },
        { tipo: 'check', label: 'Doença vascular (IAM prévio, doença arterial periférica, placa aórtica)', pontos: 1 },
        { tipo: 'check', label: 'Sexo feminino', pontos: 1 }
      ],
      interpretar: function (t) {
        if (t === 0) return { titulo: 'Baixo risco', detalhe: 'Anticoagulação geralmente não indicada' };
        if (t === 1) return { titulo: 'Risco intermediário', detalhe: 'Considerar anticoagulação (se o ponto for apenas sexo feminino, risco baixo)' };
        return { titulo: 'Risco elevado', detalhe: 'Anticoagulação oral recomendada (homens ≥ 2; mulheres ≥ 3)' };
      }
    },
    {
      id: 'hasbled', nome: 'HAS-BLED', grupo: 'AVC',
      descricao: 'Risco de sangramento maior em pacientes anticoagulados com fibrilação atrial.',
      ref: 'Pisters R et al. Chest 2010;138:1093-100.',
      itens: [
        { tipo: 'check', label: 'H — Hipertensão não controlada (PAS > 160 mmHg)', pontos: 1 },
        { tipo: 'check', label: 'A — Função renal anormal (diálise, transplante, Cr ≥ 2,26 mg/dL)', pontos: 1 },
        { tipo: 'check', label: 'A — Função hepática anormal (cirrose ou bilirrubina > 2× e TGO/TGP > 3×)', pontos: 1 },
        { tipo: 'check', label: 'S — AVC prévio', pontos: 1 },
        { tipo: 'check', label: 'B — Sangramento prévio ou predisposição', pontos: 1 },
        { tipo: 'check', label: 'L — INR lábil (TTR < 60%)', pontos: 1 },
        { tipo: 'check', label: 'E — Idade > 65 anos', pontos: 1 },
        { tipo: 'check', label: 'D — Drogas (antiagregante, AINE)', pontos: 1 },
        { tipo: 'check', label: 'D — Álcool (≥ 8 doses/semana)', pontos: 1 }
      ],
      interpretar: function (t) {
        if (t <= 2) return { titulo: 'Risco de sangramento baixo a moderado', detalhe: 'HAS-BLED ' + t };
        return { titulo: 'Alto risco de sangramento', detalhe: 'Corrigir fatores modificáveis e monitorar de perto (não contraindica anticoagulação por si só)' };
      }
    },
    {
      id: 'ich', nome: 'ICH Score', grupo: 'AVC',
      descricao: 'Prognóstico de mortalidade em 30 dias na hemorragia intracerebral espontânea (0–6).',
      ref: 'Hemphill JC 3rd et al. Stroke 2001;32:891-7.',
      itens: [
        { label: 'Escala de coma de Glasgow', opcoes: [['13–15', 0], ['5–12', 1], ['3–4', 2]] },
        { label: 'Volume do hematoma', opcoes: [['< 30 mL', 0], ['≥ 30 mL', 1]] },
        { label: 'Inundação ventricular', opcoes: [['Não', 0], ['Sim', 1]] },
        { label: 'Origem infratentorial', opcoes: [['Não', 0], ['Sim', 1]] },
        { label: 'Idade', opcoes: [['< 80 anos', 0], ['≥ 80 anos', 1]] }
      ],
      interpretar: function (t) {
        var m = ['0%', '13%', '26%', '72%', '97%', '100%', '100% (estimado)'];
        return { titulo: 'Mortalidade em 30 dias ≈ ' + m[t], detalhe: 'Coorte de derivação (Hemphill 2001)' };
      }
    },
    {
      id: 'hunthess', nome: 'Hunt-Hess', grupo: 'AVC',
      descricao: 'Gravidade clínica da hemorragia subaracnoidea aneurismática.',
      ref: 'Hunt WE, Hess RM. J Neurosurg 1968;28:14-20.',
      itens: [
        { label: 'Grau clínico', opcoes: [
          ['I — Assintomático ou cefaleia leve e leve rigidez de nuca', 1],
          ['II — Cefaleia moderada a grave, rigidez de nuca, sem déficit exceto paralisia de nervo craniano', 2],
          ['III — Sonolência, confusão ou déficit focal leve', 3],
          ['IV — Estupor, hemiparesia moderada a grave, possível rigidez de descerebração precoce', 4],
          ['V — Coma profundo, rigidez de descerebração, aparência moribunda', 5]
        ] }
      ],
      interpretar: function (t) {
        return t <= 2 ? { titulo: 'Grau ' + t + ' — bom grau clínico', detalhe: '' }
          : t === 3 ? { titulo: 'Grau 3 — grau intermediário', detalhe: '' }
          : { titulo: 'Grau ' + t + ' — alto grau (mau prognóstico)', detalhe: '' };
      }
    },
    {
      id: 'fisher-mod', nome: 'Fisher modificada', grupo: 'AVC',
      descricao: 'Risco de vasoespasmo sintomático na HSA conforme a TC.',
      ref: 'Frontera JA et al. Neurosurgery 2006;59:21-7.',
      itens: [
        { label: 'Achado tomográfico', opcoes: [
          ['0 — Sem HSA e sem HIV', 0],
          ['1 — HSA fina (focal ou difusa), sem HIV', 1],
          ['2 — HSA fina, com HIV', 2],
          ['3 — HSA espessa, sem HIV', 3],
          ['4 — HSA espessa, com HIV', 4]
        ] }
      ],
      interpretar: function (t) {
        var r = ['≈ 0%', '≈ 24%', '≈ 33%', '≈ 33%', '≈ 40%'];
        return { titulo: 'Grau ' + t, detalhe: 'Risco de vasoespasmo sintomático ' + r[t] + ' (HIV = hemorragia intraventricular)' };
      }
    },

    /* ------------------------ Neurointensivismo ------------------------ */
    {
      id: 'glasgow', nome: 'Escala de Coma de Glasgow', grupo: 'Emergência e UTI',
      descricao: 'Nível de consciência (3–15).',
      ref: 'Teasdale G, Jennett B. Lancet 1974;2:81-4.',
      itens: [
        { label: 'Abertura ocular (O)', opcoes: [['Espontânea', 4], ['Ao som', 3], ['À pressão', 2], ['Ausente', 1]] },
        { label: 'Resposta verbal (V)', opcoes: [['Orientada', 5], ['Confusa', 4], ['Palavras', 3], ['Sons', 2], ['Ausente', 1]] },
        { label: 'Resposta motora (M)', opcoes: [['Obedece comandos', 6], ['Localiza', 5], ['Flexão normal', 4], ['Flexão anormal', 3], ['Extensão', 2], ['Ausente', 1]] }
      ],
      interpretar: function (t) {
        if (t >= 13) return { titulo: 'TCE leve', detalhe: 'ECG 13–15' };
        if (t >= 9) return { titulo: 'TCE moderado', detalhe: 'ECG 9–12' };
        return { titulo: 'TCE grave', detalhe: 'ECG 3–8 — considerar proteção de via aérea' };
      }
    },

    /* -------------------- Cognição e funcionalidade -------------------- */
    {
      id: 'pfeffer', nome: 'Questionário de Pfeffer (FAQ)', grupo: 'Cognição e funcionalidade',
      descricao: 'Atividades instrumentais de vida diária, respondido pelo informante (0–30).',
      ref: 'Pfeffer RI et al. J Gerontol 1982;37:323-9. Pontos de corte variam na literatura; ≥ 5 é frequentemente usado no Brasil.',
      itens: [
        { label: '1. Manuseia o próprio dinheiro?', opcoes: PFEFFER },
        { label: '2. É capaz de comprar roupas, comida e coisas para casa sozinho(a)?', opcoes: PFEFFER },
        { label: '3. É capaz de esquentar a água para o café e apagar o fogo?', opcoes: PFEFFER },
        { label: '4. É capaz de preparar uma refeição?', opcoes: PFEFFER },
        { label: '5. É capaz de manter-se em dia com os acontecimentos atuais?', opcoes: PFEFFER },
        { label: '6. É capaz de prestar atenção, entender e discutir um programa de rádio, TV, jornal ou revista?', opcoes: PFEFFER },
        { label: '7. É capaz de lembrar-se de compromissos, acontecimentos familiares e feriados?', opcoes: PFEFFER },
        { label: '8. É capaz de controlar os próprios remédios?', opcoes: PFEFFER },
        { label: '9. É capaz de andar pela vizinhança e encontrar o caminho de volta para casa?', opcoes: PFEFFER },
        { label: '10. Pode ser deixado(a) sozinho(a) em casa de forma segura?', opcoes: PFEFFER }
      ],
      interpretar: function (t) {
        return t >= 5 ? { titulo: 'Sugere comprometimento funcional', detalhe: 'FAQ ≥ 5' }
          : { titulo: 'Sem comprometimento funcional significativo', detalhe: 'FAQ < 5' };
      }
    },
    {
      id: 'katz', nome: 'Índice de Katz', grupo: 'Cognição e funcionalidade',
      descricao: 'Atividades básicas de vida diária — marque as atividades realizadas de forma INDEPENDENTE (0–6).',
      ref: 'Katz S et al. JAMA 1963;185:914-9. Adaptação brasileira: Lino VTS et al. Cad Saúde Pública 2008;24:103-12.',
      itens: [
        { tipo: 'check', label: 'Banho — sem ajuda ou ajuda apenas para uma parte do corpo', pontos: 1 },
        { tipo: 'check', label: 'Vestir-se — pega as roupas e se veste sem ajuda (exceto amarrar sapatos)', pontos: 1 },
        { tipo: 'check', label: 'Higiene pessoal — vai ao banheiro, usa e se arruma sem ajuda', pontos: 1 },
        { tipo: 'check', label: 'Transferência — deita/levanta da cama e cadeira sem ajuda', pontos: 1 },
        { tipo: 'check', label: 'Continência — controle completo de urina e fezes', pontos: 1 },
        { tipo: 'check', label: 'Alimentação — alimenta-se sem ajuda (exceto cortar carne/passar manteiga)', pontos: 1 }
      ],
      interpretar: function (t) {
        if (t >= 5) return { titulo: 'Independente', detalhe: t + ' de 6 atividades independentes' };
        if (t >= 3) return { titulo: 'Dependência parcial (moderada)', detalhe: t + ' de 6 atividades independentes' };
        return { titulo: 'Dependência importante', detalhe: t + ' de 6 atividades independentes' };
      }
    },
    {
      id: 'gds15', nome: 'Escala de Depressão Geriátrica (GDS-15)', grupo: 'Cognição e funcionalidade',
      descricao: 'Rastreio de sintomas depressivos em idosos (0–15). Pontua 1 a resposta indicativa de depressão.',
      ref: 'Yesavage JA, Sheikh JI. Clin Gerontol 1986. Versão brasileira: Almeida OP, Almeida SA. Arq Neuropsiquiatr 1999;57:421-6.',
      itens: [
        { label: '1. Está satisfeito(a) com sua vida?', opcoes: simNao(0) },
        { label: '2. Abandonou muitas de suas atividades e interesses?', opcoes: simNao(1) },
        { label: '3. Sente que sua vida está vazia?', opcoes: simNao(1) },
        { label: '4. Aborrece-se com frequência?', opcoes: simNao(1) },
        { label: '5. Sente-se de bem com a vida na maior parte do tempo?', opcoes: simNao(0) },
        { label: '6. Teme que algo ruim lhe aconteça?', opcoes: simNao(1) },
        { label: '7. Sente-se feliz na maior parte do tempo?', opcoes: simNao(0) },
        { label: '8. Sente-se frequentemente desamparado(a)?', opcoes: simNao(1) },
        { label: '9. Prefere ficar em casa a sair e fazer coisas novas?', opcoes: simNao(1) },
        { label: '10. Acha que tem mais problemas de memória que a maioria?', opcoes: simNao(1) },
        { label: '11. Acha que é maravilhoso estar vivo(a)?', opcoes: simNao(0) },
        { label: '12. Sente-se inútil nas atuais circunstâncias?', opcoes: simNao(1) },
        { label: '13. Sente-se cheio(a) de energia?', opcoes: simNao(0) },
        { label: '14. Acha que sua situação não tem saída?', opcoes: simNao(1) },
        { label: '15. Acha que a maioria das pessoas está melhor que você?', opcoes: simNao(1) }
      ],
      interpretar: function (t) {
        if (t <= 5) return { titulo: 'Rastreio negativo', detalhe: 'GDS-15 ≤ 5' };
        if (t <= 10) return { titulo: 'Sugestivo de depressão leve a moderada', detalhe: 'GDS-15 6–10' };
        return { titulo: 'Sugestivo de depressão grave', detalhe: 'GDS-15 11–15' };
      }
    },

    /* ------------------------------ Sono ------------------------------ */
    {
      id: 'epworth', nome: 'Escala de Sonolência de Epworth', grupo: 'Sono',
      descricao: 'Chance de cochilar em situações do dia a dia (0–24).',
      ref: 'Johns MW. Sleep 1991;14:540-5. Versão brasileira: Bertolazi AN et al. J Bras Pneumol 2009;35:877-83.',
      itens: [
        { label: '1. Sentado(a) e lendo', opcoes: EPW },
        { label: '2. Assistindo TV', opcoes: EPW },
        { label: '3. Sentado(a), quieto(a), em lugar público (cinema, reunião)', opcoes: EPW },
        { label: '4. Como passageiro(a) de carro por 1 hora sem parar', opcoes: EPW },
        { label: '5. Deitado(a) para descansar à tarde, quando possível', opcoes: EPW },
        { label: '6. Sentado(a) conversando com alguém', opcoes: EPW },
        { label: '7. Sentado(a) quieto(a) após o almoço, sem bebida alcoólica', opcoes: EPW },
        { label: '8. Em um carro parado no trânsito por alguns minutos', opcoes: EPW }
      ],
      interpretar: function (t) {
        if (t <= 10) return { titulo: 'Sonolência diurna normal', detalhe: 'ESE 0–10' };
        if (t <= 12) return { titulo: 'Sonolência excessiva leve', detalhe: 'ESE 11–12' };
        if (t <= 15) return { titulo: 'Sonolência excessiva moderada', detalhe: 'ESE 13–15' };
        return { titulo: 'Sonolência excessiva grave', detalhe: 'ESE 16–24' };
      }
    }
  ];

  /* =================== Motor de renderização (genérico) =================== */
  var nav = document.getElementById('calc-links');
  var host = document.getElementById('calc-host');
  var search = document.getElementById('calc-search');
  if (!nav || !host) return;

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function maxScore(c) {
    return c.itens.reduce(function (s, it) {
      if (it.tipo === 'check') return s + it.pontos;
      return s + Math.max.apply(null, it.opcoes.map(function (o) { return o[1]; }));
    }, 0);
  }

  // Navegação lateral agrupada
  var grupos = {};
  CALCS.forEach(function (c) { (grupos[c.grupo] = grupos[c.grupo] || []).push(c); });
  Object.keys(grupos).forEach(function (g) {
    nav.appendChild(el('div', { 'class': 'group' }, g));
    grupos[g].forEach(function (c) {
      var a = el('a', { href: '#' + c.id, 'data-id': c.id, 'data-text': c.nome + ' ' + c.descricao }, c.nome);
      nav.appendChild(a);
    });
  });
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      nav.querySelectorAll('a').forEach(function (a) {
        var t = a.getAttribute('data-text').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        a.hidden = q && t.indexOf(q) === -1;
      });
    });
  }

  function render(c) {
    nav.querySelectorAll('a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-id') === c.id); });
    document.title = c.nome + ' — Calculadoras · NeuroBag';
    host.innerHTML = '';
    var wrap = el('div', { 'class': 'calc' });
    wrap.appendChild(el('div', { 'class': 'calc-header' }, '<span class="tag">' + c.grupo + '</span><h2>' + c.nome + '</h2><p>' + c.descricao + '</p>'));

    var form = el('form', { 'class': 'calc', autocomplete: 'off' });
    c.itens.forEach(function (it, i) {
      var box = el('div', { 'class': 'calc-item' });
      if (it.tipo === 'check') {
        box.innerHTML = '<label class="opt"><input type="checkbox" name="q' + i + '" value="' + it.pontos + '"><span>' + it.label + '</span><span class="pts">+' + it.pontos + '</span></label>';
      } else {
        var fs = el('fieldset');
        fs.appendChild(el('legend', null, it.label));
        if (it.hint) fs.appendChild(el('p', { 'class': 'hint' }, it.hint));
        var opts = el('div', { 'class': 'opts' });
        it.opcoes.forEach(function (o, j) {
          opts.appendChild(el('label', { 'class': 'opt' }, '<input type="radio" name="q' + i + '" value="' + o[1] + '" data-j="' + j + '"><span>' + o[0] + '</span><span class="pts">' + o[1] + '</span>'));
        });
        fs.appendChild(opts);
        box.appendChild(fs);
      }
      form.appendChild(box);
    });
    wrap.appendChild(form);

    var radios = c.itens.filter(function (it) { return it.tipo !== 'check'; }).length;
    var res = el('div', { 'class': 'result', 'aria-live': 'polite' });
    res.innerHTML = '<div class="score"><span data-total>0</span> <small>/ ' + maxScore(c) + '</small></div>' +
      '<div class="interp"><strong data-titulo></strong><span data-detalhe></span><div class="progress" data-prog></div></div>' +
      '<div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-sm btn-outline" data-copy>Copiar</button>' +
      '<button type="button" class="btn btn-sm btn-outline" data-print>Imprimir</button>' +
      '<button type="button" class="btn btn-sm btn-outline" data-reset>Limpar</button></div>';
    wrap.appendChild(res);
    wrap.appendChild(el('p', { 'class': 'calc-ref' }, '<strong>Referência:</strong> ' + c.ref + '<br>Ferramenta de apoio; não substitui o julgamento clínico.'));
    host.appendChild(wrap);

    function update() {
      var total = 0, answered = 0;
      c.itens.forEach(function (it, i) {
        if (it.tipo === 'check') {
          var cb = form.querySelector('[name=q' + i + ']');
          if (cb.checked) total += it.pontos;
        } else {
          var r = form.querySelector('[name=q' + i + ']:checked');
          if (r) { total += Number(r.value); answered++; }
        }
      });
      res.querySelector('[data-total]').textContent = total;
      var prog = res.querySelector('[data-prog]');
      if (answered < radios) {
        res.querySelector('[data-titulo]').textContent = 'Preencha todos os itens';
        res.querySelector('[data-detalhe]').textContent = '';
        prog.textContent = answered + ' de ' + radios + ' itens respondidos';
      } else {
        var r = c.interpretar(total);
        res.querySelector('[data-titulo]').textContent = r.titulo;
        res.querySelector('[data-detalhe]').textContent = r.detalhe || '';
        prog.textContent = '';
      }
      return { total: total, completo: answered >= radios };
    }
    form.addEventListener('change', update);
    res.querySelector('[data-reset]').addEventListener('click', function () { form.reset(); update(); });
    res.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
    res.querySelector('[data-copy]').addEventListener('click', function (e) {
      var s = update();
      var linhas = [c.nome + ': ' + s.total + '/' + maxScore(c)];
      if (s.completo) { var r = c.interpretar(s.total); linhas[0] += ' — ' + r.titulo + (r.detalhe ? ' (' + r.detalhe + ')' : ''); }
      c.itens.forEach(function (it, i) {
        if (it.tipo === 'check') {
          if (form.querySelector('[name=q' + i + ']').checked) linhas.push('• ' + it.label + ' (+' + it.pontos + ')');
        } else {
          var sel = form.querySelector('[name=q' + i + ']:checked');
          if (sel) linhas.push('• ' + it.label + ': ' + it.opcoes[sel.getAttribute('data-j')][0] + ' (' + sel.value + ')');
        }
      });
      var txt = linhas.join('\n');
      var btn = e.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        btn.textContent = 'Copiado!'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1500);
      }, function () { window.prompt('Copie o resultado:', txt); });
    });
    update();
  }

  function route() {
    var id = location.hash.slice(1);
    var c = CALCS.filter(function (x) { return x.id === id; })[0] || CALCS[0];
    render(c);
  }
  window.addEventListener('hashchange', function () { route(); host.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  route();
  window.NEUROBAG_CALCS = CALCS;
})();
