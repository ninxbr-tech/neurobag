/* NeuroBag — Calculadoras: Psiquiatria
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {
  function simNao(simPts) { return [['Sim', simPts], ['Não', simPts ? 0 : 1]]; }

NB.add({
    id: 'gds15', nome: 'Escala de Depressão Geriátrica (GDS-15)', grupo: 'Psiquiatria',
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
});

NB.add({
  id: 'hamd', nome: 'Escala de Hamilton para Depressão (HAM-D 17)', grupo: 'Psiquiatria',
  sinonimos: 'Hamilton Depression Rating Scale HDRS HAM-D depressão',
  descricao: 'Hamilton Depression Rating Scale — gravidade dos sintomas depressivos, aplicada por entrevistador (17 itens, 0–52).',
  ref: 'Hamilton M. J Neurol Neurosurg Psychiatry 1960;23:56-62. Faixas de gravidade: Zimmerman M et al. J Affect Disord 2013;150:384-8.',
  itens: [
    { label: '1. Humor deprimido (tristeza, desesperança, desamparo, inutilidade)', opcoes: [['Ausente', 0], ['Relatado apenas ao ser perguntado', 1], ['Relatado espontaneamente', 2], ['Comunicado não verbalmente (expressão, postura, voz, choro)', 3], ['Comunica quase exclusivamente esses sentimentos', 4]] },
    { label: '2. Sentimentos de culpa', opcoes: [['Ausentes', 0], ['Autorrecriminação; acha que decepcionou as pessoas', 1], ['Ideias de culpa ou ruminação sobre erros passados', 2], ['A doença atual é um castigo; delírios de culpa', 3], ['Ouve vozes acusatórias e/ou tem alucinações visuais ameaçadoras', 4]] },
    { label: '3. Suicídio', opcoes: [['Ausente', 0], ['Sente que a vida não vale a pena', 1], ['Desejaria estar morto(a) ou pensa na possibilidade da própria morte', 2], ['Ideias ou gestos suicidas', 3], ['Tentativa de suicídio', 4]] },
    { label: '4. Insônia inicial', opcoes: [['Sem dificuldade para adormecer', 0], ['Queixa-se de dificuldade ocasional (> 30 min)', 1], ['Queixa-se de dificuldade todas as noites', 2]] },
    { label: '5. Insônia intermediária', opcoes: [['Sem dificuldade', 0], ['Inquieto(a) e perturbado(a) durante a noite', 1], ['Acorda durante a noite (levantar-se conta, exceto para urinar)', 2]] },
    { label: '6. Insônia tardia', opcoes: [['Sem dificuldade', 0], ['Acorda de madrugada, mas volta a dormir', 1], ['Não consegue voltar a dormir', 2]] },
    { label: '7. Trabalho e atividades', opcoes: [['Sem dificuldade', 0], ['Pensamentos de incapacidade, fadiga ou fraqueza', 1], ['Perda de interesse nas atividades', 2], ['Diminuição do tempo dedicado ou da produtividade', 3], ['Parou de trabalhar por causa da doença atual', 4]] },
    { label: '8. Retardo (lentificação do pensamento, da fala e da atividade motora)', opcoes: [['Normal', 0], ['Leve retardo na entrevista', 1], ['Retardo óbvio', 2], ['Entrevista difícil', 3], ['Estupor', 4]] },
    { label: '9. Agitação', opcoes: [['Nenhuma', 0], ['Inquietação', 1], ['Brinca com as mãos, os cabelos etc.', 2], ['Movimenta-se, não consegue ficar sentado(a)', 3], ['Torce as mãos, rói unhas, puxa os cabelos, morde os lábios', 4]] },
    { label: '10. Ansiedade psíquica', opcoes: [['Sem dificuldade', 0], ['Tensão e irritabilidade subjetivas', 1], ['Preocupação com trivialidades', 2], ['Atitude apreensiva evidente na fala ou na expressão', 3], ['Medos expressos sem ser perguntado(a)', 4]] },
    { label: '11. Ansiedade somática (boca seca, indigestão, palpitações, sudorese, hiperventilação etc.)', opcoes: [['Ausente', 0], ['Leve', 1], ['Moderada', 2], ['Grave', 3], ['Incapacitante', 4]] },
    { label: '12. Sintomas somáticos gastrointestinais', opcoes: [['Nenhum', 0], ['Perda de apetite, mas come sem necessidade de insistência', 1], ['Dificuldade para comer sem insistência; pede laxantes ou medicação gastrointestinal', 2]] },
    { label: '13. Sintomas somáticos gerais', opcoes: [['Nenhum', 0], ['Peso nos membros, costas ou cabeça; dores; perda de energia, fadiga', 1], ['Qualquer sintoma bem definido', 2]] },
    { label: '14. Sintomas genitais (perda da libido, distúrbios menstruais)', opcoes: [['Ausentes', 0], ['Leves', 1], ['Intensos', 2]] },
    { label: '15. Hipocondria', opcoes: [['Ausente', 0], ['Auto-observação aumentada (com relação ao corpo)', 1], ['Preocupação com a saúde', 2], ['Queixas frequentes, pedidos de ajuda etc.', 3], ['Delírios hipocondríacos', 4]] },
    { label: '16. Perda de peso', opcoes: [['Sem perda', 0], ['Provável perda associada à doença atual', 1], ['Perda definida', 2]] },
    { label: '17. Crítica (insight)', opcoes: [['Reconhece que está deprimido(a) e doente', 0], ['Reconhece a doença, mas atribui a causas externas (clima, alimentação, excesso de trabalho, vírus)', 1], ['Nega estar doente', 2]] }
  ],
  interpretar: function (t) {
    if (t <= 7) return { titulo: 'Sem depressão / remissão', detalhe: 'HAM-D 0–7' };
    if (t <= 16) return { titulo: 'Depressão leve', detalhe: 'HAM-D 8–16' };
    if (t <= 23) return { titulo: 'Depressão moderada', detalhe: 'HAM-D 17–23' };
    return { titulo: 'Depressão grave', detalhe: 'HAM-D ≥ 24' };
  }
});

NB.add({
  id: 'gad7', nome: 'GAD-7', grupo: 'Psiquiatria',
  sinonimos: 'Generalized Anxiety Disorder 7 ansiedade generalizada TAG',
  descricao: 'Generalized Anxiety Disorder – 7: rastreio e gravidade de sintomas ansiosos. "Nas últimas 2 semanas, com que frequência você foi incomodado(a) por…" (0–21).',
  ref: 'Spitzer RL, Kroenke K, Williams JBW, Löwe B. Arch Intern Med 2006;166:1092-7.',
  itens: [
    'Sentir-se nervoso(a), ansioso(a) ou muito tenso(a)',
    'Não ser capaz de impedir ou de controlar as preocupações',
    'Preocupar-se muito com diversas coisas',
    'Dificuldade para relaxar',
    'Ficar tão agitado(a) que se torna difícil permanecer sentado(a)',
    'Ficar facilmente aborrecido(a) ou irritado(a)',
    'Sentir medo como se algo horrível fosse acontecer'
  ].map(function (t, i) { return { label: (i + 1) + '. ' + t, opcoes: [['Nenhuma vez', 0], ['Vários dias', 1], ['Mais da metade dos dias', 2], ['Quase todos os dias', 3]] }; }),
  interpretar: function (t) {
    var g = t <= 4 ? 'Ansiedade mínima' : t <= 9 ? 'Ansiedade leve' : t <= 14 ? 'Ansiedade moderada' : 'Ansiedade grave';
    return { titulo: g, detalhe: (t >= 10 ? 'Escore ≥ 10: transtorno de ansiedade generalizada provável — confirmar com avaliação clínica.' : 'Escore < 10: rastreio negativo para TAG.') + ' Faixas: 0–4 mínima, 5–9 leve, 10–14 moderada, 15–21 grave.' };
  }
});

NB.add({
  id: 'bfcrs', nome: 'Escala de Catatonia de Bush-Francis (BFCRS)', grupo: 'Psiquiatria',
  sinonimos: 'Bush-Francis Catatonia Rating Scale BFCSI catatonia lorazepam',
  descricao: 'Avaliação da catatonia: 23 itens (0–69). Os 14 primeiros formam o instrumento de rastreio (BFCSI): positivo se ≥ 2 itens presentes. Itens 17–21 são pontuados como ausente (0) ou presente (3).',
  ref: 'Bush G, Fink M, Petrides G, Dowling F, Francis A. Acta Psychiatr Scand 1996;93:129-36. As âncoras de gravidade aqui são resumidas; consulte a escala original para a definição de cada nível.',
  itens: [
    { id: 'b1', label: "1. Excitação", hint: "Hiperatividade extrema, agitação motora constante, aparentemente sem propósito; não atribuível a acatisia ou agitação dirigida.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b2', label: "2. Imobilidade/estupor", hint: "Hipoatividade extrema, imobilidade, mínima resposta a estímulos.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b3', label: "3. Mutismo", hint: "Sem resposta verbal ou resposta mínima.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b4', label: "4. Olhar fixo", hint: "Olhar fixo, pouca ou nenhuma exploração visual do ambiente, piscar diminuído.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b5', label: "5. Postura/catalepsia", hint: "Manutenção espontânea de postura(s), inclusive posturas comuns (p. ex., sentado ou em pé por longos períodos sem reagir).", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b6', label: "6. Caretas", hint: "Manutenção de expressões faciais estranhas.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b7', label: "7. Ecopraxia/ecolalia", hint: "Imitação dos movimentos ou da fala do examinador.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b8', label: "8. Estereotipia", hint: "Atividade motora repetitiva, sem finalidade (p. ex., mexer nos dedos, tocar-se repetidamente); a anormalidade é inerente ao ato, não à frequência.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b9', label: "9. Maneirismos", hint: "Movimentos estranhos e intencionais (pular, andar na ponta dos pés, saudar quem passa, caricaturas exageradas de movimentos comuns).", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b10', label: "10. Verbigeração", hint: "Repetição de frases ou sentenças (como um disco arranhado).", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b11', label: "11. Rigidez", hint: "Manutenção de postura rígida apesar de esforços para mobilizar; excluir roda denteada ou tremor.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b12', label: "12. Negativismo", hint: "Resistência aparentemente sem motivo a instruções ou tentativas de mobilização; faz o oposto do pedido.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b13', label: "13. Flexibilidade cérea", hint: "Durante a mudança de postura, resistência inicial antes de permitir reposicionamento, como dobrar uma vela.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b14', label: "14. Retraimento (recusa alimentar)", hint: "Recusa a comer, beber e/ou manter contato visual.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b15', label: "15. Impulsividade", hint: "Envolve-se subitamente em comportamento inapropriado (p. ex., corre pelo corredor, grita, tira a roupa) sem provocação.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b16', label: "16. Obediência automática", hint: "Cooperação exagerada com o pedido do examinador ou continuação espontânea do movimento pedido.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b17', label: "17. Mitgehen", hint: "Elevação do braço como uma \"lâmpada de mesa articulada\" em resposta a leve pressão do dedo, apesar de instrução em contrário.", opcoes: [["Ausente", 0], ["Presente", 3]] },
    { id: 'b18', label: "18. Gegenhalten", hint: "Resistência a movimento passivo proporcional à força do estímulo; parece mais automática do que voluntária.", opcoes: [["Ausente", 0], ["Presente", 3]] },
    { id: 'b19', label: "19. Ambitendência", hint: "O paciente parece \"travado\" em movimento indeciso e hesitante.", opcoes: [["Ausente", 0], ["Presente", 3]] },
    { id: 'b20', label: "20. Reflexo de preensão", hint: "Conforme o exame neurológico.", opcoes: [["Ausente", 0], ["Presente", 3]] },
    { id: 'b21', label: "21. Perseveração", hint: "Retorna repetidamente ao mesmo tema ou persiste no mesmo movimento.", opcoes: [["Ausente", 0], ["Presente", 3]] },
    { id: 'b22', label: "22. Combatividade", hint: "Geralmente de forma não dirigida, sem explicação posterior.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] },
    { id: 'b23', label: "23. Anormalidade autonômica", hint: "Temperatura, pressão arterial, frequência cardíaca ou respiratória anormais; diaforese.", opcoes: [["0 — Ausente", 0], ["1 — Leve / ocasional", 1], ["2 — Moderado / frequente", 2], ["3 — Grave / constante", 3]] }
  ],
  calcular: function (v) {
    var tot = 0, n = 0, rast = 0;
    for (var i = 1; i <= 23; i++) { var x = v['b' + i]; if (x != null) { tot += x; n++; if (i <= 14 && x > 0) rast++; } }
    var det = 'Rastreio (itens 1–14): ' + rast + ' item(ns) presente(s) — ' + (rast >= 2 ? 'POSITIVO para catatonia.' : 'negativo (< 2 itens).') + ' O escore total (0–69) quantifica a gravidade e é usado para acompanhar a resposta ao tratamento (p. ex., teste com lorazepam).';
    if (n < 23) return { valor: tot, max: 69, titulo: rast >= 2 ? 'Rastreio positivo para catatonia' : 'Avaliação em andamento', detalhe: det, incompleto: n + ' de 23 itens preenchidos' };
    return { valor: tot, max: 69, titulo: rast >= 2 ? 'Rastreio positivo para catatonia' : 'Rastreio negativo para catatonia', detalhe: det };
  }
});

})();
