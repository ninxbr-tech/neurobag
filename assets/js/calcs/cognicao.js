/* NeuroBag — Calculadoras: Cognição e funcionalidade
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {
  var PFEFFER = [
    ['Normal / nunca fez, mas poderia fazer agora', 0],
    ['Faz com dificuldade / nunca fez e teria dificuldade agora', 1],
    ['Necessita de ajuda', 2],
    ['Não é capaz', 3]
  ];

NB.add({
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
});

NB.add({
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
});

function pts(n) { var o = []; for (var i = 0; i <= n; i++) o.push([String(i), i]); return o; }

NB.add({
  id: 'moca', nome: 'MoCA', grupo: 'Cognição e funcionalidade',
  sinonimos: 'Montreal Cognitive Assessment comprometimento cognitivo leve',
  descricao: 'Montreal Cognitive Assessment — some os pontos obtidos em cada domínio durante a aplicação da folha oficial (0–30).',
  ref: 'Nasreddine ZS et al. J Am Geriatr Soc 2005;53:695-9. Versão brasileira: Memória CM et al. Int J Geriatr Psychiatry 2013;28:34-40. Uso sujeito a licença (mocacognition.com).',
  ocultarPontos: true,
  itens: [
    { id: 'vis', label: 'Visuoespacial/executivo (trilha, cubo, relógio: contorno, números, ponteiros)', opcoes: pts(5) },
    { id: 'nom', label: 'Nomeação (leão, rinoceronte, camelo)', opcoes: pts(3) },
    { id: 'dig', label: 'Atenção — sequência de dígitos (direta e inversa)', opcoes: pts(2) },
    { id: 'let', label: 'Atenção — bater na letra A (≤ 1 erro = 1)', opcoes: pts(1) },
    { id: 'sub', label: 'Atenção — subtração seriada de 7 (4–5 corretas = 3; 2–3 = 2; 1 = 1)', opcoes: pts(3) },
    { id: 'rep', label: 'Linguagem — repetição de frases', opcoes: pts(2) },
    { id: 'flu', label: 'Linguagem — fluência fonêmica (≥ 11 palavras em 1 min = 1)', opcoes: pts(1) },
    { id: 'abs', label: 'Abstração (semelhanças)', opcoes: pts(2) },
    { id: 'mem', label: 'Evocação tardia (palavras lembradas sem pista)', opcoes: pts(5) },
    { id: 'ori', label: 'Orientação (data, mês, ano, dia da semana, lugar, cidade)', opcoes: pts(6) },
    { id: 'esc', tipo: 'check', label: 'Escolaridade ≤ 12 anos (+1 ponto, se total < 30)', pontos: 1 }
  ],
  calcular: function (v) {
    var ids = ['vis', 'nom', 'dig', 'let', 'sub', 'rep', 'flu', 'abs', 'mem', 'ori'];
    var t = 0, n = 0;
    ids.forEach(function (k) { if (v[k] != null) { t += v[k]; n++; } });
    if (v.esc && t < 30) t += 1;
    if (n < ids.length) return { valor: t, max: 30, incompleto: n + ' de ' + ids.length + ' domínios preenchidos' };
    var idx = 'Índice de memória (MIS) disponível na folha oficial.';
    return t >= 26 ? { valor: t, max: 30, titulo: 'Dentro do esperado', detalhe: 'MoCA ≥ 26 (ponto de corte original). ' + idx }
      : { valor: t, max: 30, titulo: 'Sugere comprometimento cognitivo', detalhe: 'MoCA < 26. Em populações de baixa escolaridade, use pontos de corte normativos brasileiros ajustados.' };
  }
});

var CDR5 = [['0 — Nenhum', 0], ['0,5 — Questionável', 0.5], ['1 — Leve', 1], ['2 — Moderado', 2], ['3 — Grave', 3]];
NB.add({
  id: 'cdr', nome: 'Clinical Dementia Rating (CDR)', grupo: 'Cognição e funcionalidade',
  sinonimos: 'estadiamento demência soma dos boxes CDR-SB',
  descricao: 'Estadiamento global da demência (algoritmo de Morris) e soma dos boxes (CDR-SB), a partir dos seis domínios avaliados na entrevista semiestruturada.',
  ref: 'Morris JC. Neurology 1993;43:2412-4. O\'Bryant SE et al. Arch Neurol 2008;65:1091-5 (CDR-SB). Versão brasileira: Montaño MBMM, Ramos LR. Rev Saúde Pública 2005;39:912-7.',
  ocultarPontos: true,
  itens: [
    { id: 'M', label: 'Memória (domínio principal)', opcoes: CDR5 },
    { id: 'O', label: 'Orientação', opcoes: CDR5 },
    { id: 'J', label: 'Julgamento e resolução de problemas', opcoes: CDR5 },
    { id: 'C', label: 'Assuntos na comunidade', opcoes: CDR5 },
    { id: 'H', label: 'Lar e passatempos', opcoes: CDR5 },
    { id: 'P', label: 'Cuidados pessoais', hint: 'Este domínio não tem a categoria 0,5.', opcoes: [['0 — Plenamente capaz', 0], ['1 — Necessita de estímulo', 1], ['2 — Necessita de ajuda', 2], ['3 — Requer muito auxílio', 3]] }
  ],
  calcular: function (v) {
    var sec = ['O', 'J', 'C', 'H', 'P'], all = ['M'].concat(sec);
    var falt = all.filter(function (k) { return v[k] == null; }).length;
    var sb = all.reduce(function (s, k) { return s + (v[k] || 0); }, 0);
    if (falt) return { valor: '—', incompleto: (6 - falt) + ' de 6 domínios preenchidos' };
    var M = v.M, s = sec.map(function (k) { return v[k]; }), cdr;
    function moda(arr) {
      var c = {}; arr.forEach(function (x) { c[x] = (c[x] || 0) + 1; });
      var best = null;
      Object.keys(c).forEach(function (k) {
        var x = Number(k);
        if (best === null || c[k] > c[best] || (c[k] === c[best] && Math.abs(x - M) < Math.abs(Number(best) - M))) best = k;
      });
      return Number(best);
    }
    if (M === 0) cdr = s.filter(function (x) { return x >= 0.5; }).length >= 2 ? 0.5 : 0;
    else if (M === 0.5) cdr = s.filter(function (x) { return x >= 1; }).length >= 3 ? 1 : 0.5;
    else {
      var eq = s.filter(function (x) { return x === M; }).length;
      var gt = s.filter(function (x) { return x > M; }), lt = s.filter(function (x) { return x < M; });
      if (eq >= 3) cdr = M;
      else if ((gt.length >= 3 && lt.length === 2) || (lt.length >= 3 && gt.length === 2)) cdr = M;
      else if (gt.length >= 3) cdr = moda(gt);
      else if (lt.length >= 3) cdr = moda(lt);
      else cdr = M;
      if (cdr === 0) cdr = 0.5;
    }
    var nome = { 0: 'Normal', 0.5: 'Demência questionável / CCL', 1: 'Demência leve', 2: 'Demência moderada', 3: 'Demência grave' }[cdr];
    var est = sb === 0 ? 'normal' : sb <= 2.5 ? 'comprometimento questionável' : sb <= 4 ? 'demência muito leve' : sb <= 9 ? 'demência leve' : sb <= 15.5 ? 'demência moderada' : 'demência grave';
    return { valor: cdr, max: 3, titulo: 'CDR global ' + String(cdr).replace('.', ',') + ' — ' + nome, detalhe: 'CDR-SB = ' + String(sb).replace('.', ',') + '/18 (' + est + ')' };
  }
});

})();
