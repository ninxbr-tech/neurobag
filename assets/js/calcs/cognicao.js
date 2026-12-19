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
    id: 'pfeffer', nome: 'Pfeffer', grupo: 'Cognição e funcionalidade',
    descricao: 'Questionário de Atividades Funcionais de Pfeffer (FAQ) — atividades instrumentais de vida diária, respondido pelo informante (0–30).',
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
  sinonimos: 'atividades básicas de vida diária ABVD',
  descricao: 'Atividades básicas de vida diária — marque a descrição que melhor se adapta em cada área. O resultado é o número de atividades em que o paciente é dependente (0–6).',
  ref: 'Katz S et al. JAMA 1963;185:914-9. Adaptação brasileira: Lino VTS et al. Cad Saúde Pública 2008;24:103-12. Ajuda parcial no banho (uma parte do corpo), para amarrar sapatos ou para cortar carne/passar manteiga não caracteriza dependência.',
  ocultarPontos: true,
  itens: [
    { id: 'ban', label: 'Tomar banho (leito, banheira ou chuveiro)', opcoes: [['Não recebe ajuda', 0], ['Recebe ajuda para lavar apenas uma parte do corpo (ex.: costas ou uma perna)', 0], ['Recebe ajuda para lavar mais de uma parte do corpo, ou não toma banho sozinho', 1]] },
    { id: 'ves', label: 'Vestir-se', opcoes: [['Pega as roupas e veste-se completamente, sem ajuda', 0], ['Pega as roupas e veste-se sem ajuda, exceto para amarrar os sapatos', 0], ['Recebe ajuda para pegar as roupas ou vestir-se, ou permanece parcial ou completamente sem roupa', 1]] },
    { id: 'vas', label: 'Uso do vaso sanitário', opcoes: [['Vai ao banheiro, limpa-se e ajeita as roupas sem ajuda (pode usar bengala, andador, cadeira de rodas, comadre/urinol à noite)', 0], ['Recebe ajuda para ir ao banheiro, limpar-se, ajeitar as roupas ou usar comadre/urinol', 1], ['Não vai ao banheiro para as eliminações fisiológicas', 1]] },
    { id: 'tra', label: 'Transferências', opcoes: [['Deita-se e sai da cama, senta-se e levanta-se da cadeira sem ajuda (pode usar bengala ou andador)', 0], ['Deita-se e sai da cama e/ou senta-se e levanta-se da cadeira com ajuda', 1], ['Não sai da cama', 1]] },
    { id: 'con', label: 'Continência', opcoes: [['Controla inteiramente a micção e a evacuação', 0], ['Tem "acidentes" ocasionais', 1], ['Necessita de ajuda para manter o controle; usa cateter ou é incontinente', 1]] },
    { id: 'ali', label: 'Alimentação', opcoes: [['Alimenta-se sem ajuda', 0], ['Alimenta-se sozinho, mas recebe ajuda para cortar carne ou passar manteiga no pão', 0], ['Recebe ajuda para alimentar-se, ou é alimentado parcial ou totalmente por sonda ou via intravenosa', 1]] }
  ],
  calcular: function (v) {
    var ks = ['ban', 'ves', 'vas', 'tra', 'con', 'ali'], n = 0, d = 0;
    ks.forEach(function (k) { if (v[k] != null) { n++; d += v[k]; } });
    if (n < 6) return { valor: d, max: 6, incompleto: n + ' de 6 áreas avaliadas' };
    var nomes = ['INDEPENDENTE para todas as atividades', 'Dependente para UMA atividade', 'Dependente para DUAS atividades', 'Dependente para TRÊS atividades', 'Dependente para QUATRO atividades', 'Dependente para CINCO atividades', 'Dependente para TODAS as atividades'];
    return { valor: d, max: 6, titulo: d + ' — ' + nomes[d], detalhe: d === 0 ? 'Independente nas atividades básicas de vida diária' : d <= 2 ? 'Dependência parcial' : 'Dependência importante' };
  }
});

function pts(n) { var o = []; for (var i = 0; i <= n; i++) o.push([String(i), i]); return o; }

NB.add({
  id: 'meem', nome: 'MEEM', grupo: 'Cognição e funcionalidade',
  sinonimos: 'Mini-Exame do Estado Mental Mini-Mental MMSE Folstein',
  descricao: 'Mini-Exame do Estado Mental — registre a pontuação de cada domínio (0–30) e compare com a referência por escolaridade.',
  ref: 'Folstein MF et al. J Psychiatr Res 1975;12:189-98. Brucki SMD et al. Arq Neuropsiquiatr 2003;61:777-81. Bertolucci PHF et al. Arq Neuropsiquiatr 1994;52:1-7.',
  ocultarPontos: true,
  itens: [
    { id: 'ot', label: 'Orientação temporal (dia da semana, dia do mês, mês, ano, hora aproximada)', opcoes: pts(5) },
    { id: 'oe', label: 'Orientação espacial (local específico, instituição, bairro/rua, cidade, estado)', opcoes: pts(5) },
    { id: 'mi', label: 'Memória imediata (3 palavras)', opcoes: pts(3) },
    { id: 'ac', label: 'Atenção e cálculo (100 − 7 sucessivamente, 5 vezes)', opcoes: pts(5) },
    { id: 'ev', label: 'Evocação (3 palavras)', opcoes: pts(3) },
    { id: 'no', label: 'Nomeação (relógio e caneta)', opcoes: pts(2) },
    { id: 're', label: 'Repetição ("Nem aqui, nem ali, nem lá")', opcoes: pts(1) },
    { id: 'co', label: 'Comando de 3 estágios (pegue o papel com a mão direita, dobre ao meio e coloque no chão)', opcoes: pts(3) },
    { id: 'le', label: 'Leitura ("Feche os olhos")', opcoes: pts(1) },
    { id: 'es', label: 'Escrita de uma frase', opcoes: pts(1) },
    { id: 'de', label: 'Cópia do desenho (pentágonos)', opcoes: pts(1) },
    { id: 'esc', tipo: 'select', label: 'Escolaridade', opcoes: [['Analfabeto', 0], ['1 a 4 anos', 1], ['5 a 8 anos', 2], ['9 a 11 anos', 3], ['12 anos ou mais', 4]], padrao: 4 }
  ],
  calcular: function (v) {
    var ids = ['ot', 'oe', 'mi', 'ac', 'ev', 'no', 're', 'co', 'le', 'es', 'de'], t = 0, n = 0;
    ids.forEach(function (k) { if (v[k] != null) { t += v[k]; n++; } });
    if (n < ids.length) return { valor: t, max: 30, incompleto: n + ' de ' + ids.length + ' domínios preenchidos' };
    var e = Number(v.esc);
    var brucki = [20, 25, 26.5, 28, 29][e];
    var bert = [13, 18, 18, 18, 26][e];
    var nomeEsc = ['analfabetos', '1–4 anos', '5–8 anos', '9–11 anos', '≥ 12 anos'][e];
    var det = 'Referência (Brucki 2003, mediana para ' + nomeEsc + '): ' + String(brucki).replace('.', ',') + '. Corte de Bertolucci 1994: < ' + bert + (e === 0 ? ' (analfabetos)' : e === 4 ? ' (alta escolaridade)' : ' (baixa/média escolaridade)') + '.';
    return t >= brucki ? { valor: t, max: 30, titulo: 'Dentro do esperado para a escolaridade', detalhe: det }
      : { valor: t, max: 30, titulo: 'Abaixo do esperado para a escolaridade', detalhe: det + (t < bert ? ' Abaixo também do corte de Bertolucci.' : '') };
  }
});

NB.add({
  id: 'ace-r', nome: 'ACE-R', grupo: 'Cognição e funcionalidade',
  sinonimos: "Addenbrooke's Cognitive Examination Revisado VLOM",
  descricao: "Addenbrooke's Cognitive Examination – Revisado — some os subtotais dos cinco domínios da folha de aplicação (0–100).",
  ref: 'Mioshi E et al. Int J Geriatr Psychiatry 2006;21:1078-85. Versão brasileira: Carvalho VA, Caramelli P. Dement Neuropsychol 2007;1:212-6.',
  itens: [
    { id: 'ao', tipo: 'numero', label: 'Atenção e orientação', unidade: '/ 18', min: 0, max: 18, passo: 1 },
    { id: 'me', tipo: 'numero', label: 'Memória', unidade: '/ 26', min: 0, max: 26, passo: 1 },
    { id: 'fl', tipo: 'numero', label: 'Fluência verbal', unidade: '/ 14', min: 0, max: 14, passo: 1 },
    { id: 'li', tipo: 'numero', label: 'Linguagem', unidade: '/ 26', min: 0, max: 26, passo: 1 },
    { id: 've', tipo: 'numero', label: 'Habilidades visuoespaciais', unidade: '/ 16', min: 0, max: 16, passo: 1 },
    { tipo: 'titulo', label: 'Índice VLOM (opcional)', hint: 'Diferencia doença de Alzheimer de demência frontotemporal: (fluência + linguagem) ÷ (orientação + evocação tardia).' },
    { id: 'ori', tipo: 'numero', label: 'Orientação (itens de orientação temporal e espacial)', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'evo', tipo: 'numero', label: 'Evocação tardia (nome e endereço)', unidade: '/ 7', min: 0, max: 7, passo: 1 }
  ],
  calcular: function (v) {
    var lim = { ao: 18, me: 26, fl: 14, li: 26, ve: 16 }, t = 0, n = 0, erro = '';
    Object.keys(lim).forEach(function (k) { if (v[k] != null) { if (v[k] < 0 || v[k] > lim[k]) erro = 'Valor fora da faixa permitida.'; t += v[k]; n++; } });
    if (erro) return { valor: '—', incompleto: erro };
    if (n < 5) return { valor: t, max: 100, incompleto: n + ' de 5 domínios preenchidos' };
    var tit = t <= 78 ? 'Sugere demência' : t < 88 ? 'Zona intermediária' : 'Dentro do esperado';
    var det = t <= 78 ? 'ACE-R ≤ 78 (corte da versão brasileira para doença de Alzheimer leve).' : t < 88 ? 'Acima do corte brasileiro (78), mas abaixo do corte original (88). Interpretar com a escolaridade.' : 'ACE-R ≥ 88 (corte original).';
    var html = '';
    if (v.ori != null && v.evo != null && v.ori + v.evo > 0) {
      var vlom = (v.fl + v.li) / (v.ori + v.evo);
      var iv = vlom > 3.2 ? 'sugere doença de Alzheimer' : vlom < 2.2 ? 'sugere demência frontotemporal' : 'indeterminado';
      det += ' VLOM = ' + NB.fmt(vlom, 2) + ' (' + iv + ').';
    }
    html = NB.tabela(['Domínio', 'Pontos'], [['Atenção e orientação', v.ao + '/18'], ['Memória', v.me + '/26'], ['Fluência', v.fl + '/14'], ['Linguagem', v.li + '/26'], ['Visuoespacial', v.ve + '/16']]);
    return { valor: t, max: 100, titulo: tit, detalhe: det, html: html };
  }
});

NB.add({
  id: 'meem-g', nome: 'MEEM-g (grave)', grupo: 'Cognição e funcionalidade',
  sinonimos: 'Mini Exame do Estado Mental grave Severe Mini-Mental SMMSE Wajman demência grave',
  descricao: 'Mini Exame do Estado Mental – grave — avaliação de pacientes com demência moderada a grave, em quem o MEEM tem efeito chão (0–30).',
  ref: 'Versão brasileira: Wajman JR, 2006. Instrumento original: Harrell LE et al. Alzheimer Dis Assoc Disord 2000;14:168-75 (Severe Mini-Mental State Examination).',
  ocultarPontos: true,
  itens: [
    { tipo: 'titulo', label: 'Nome do paciente', hint: '1 ponto se a resposta for próxima do correto; 3 pontos se completamente correta.' },
    { id: 'n1', label: 'Primeiro nome', opcoes: [['Incorreto', 0], ['Próximo do correto (1)', 1], ['Completamente correto (3)', 3]] },
    { id: 'n2', label: 'Último nome', opcoes: [['Incorreto', 0], ['Próximo do correto (1)', 1], ['Completamente correto (3)', 3]] },
    { id: 'dn', label: 'Data de nascimento', opcoes: [['Incorreta', 0], ['Qualquer elemento correto (1)', 1], ['Completamente correta (2)', 2]] },
    { id: 'rp', label: 'Repita as palavras: pássaro, casa, sombrinha (1 ponto cada)', opcoes: pts(3) },
    { tipo: 'titulo', label: 'Siga as instruções', hint: '1 ponto por atender o comando; 2 pontos por manter o comando após 5 segundos, até que se ordene que pare.' },
    { id: 'mao', label: 'Levante a sua mão', opcoes: [['Não atende', 0], ['Atende (1)', 1], ['Atende e mantém (2)', 2]] },
    { id: 'olh', label: 'Feche os seus olhos', opcoes: [['Não atende', 0], ['Atende (1)', 1], ['Atende e mantém (2)', 2]] },
    { id: 'nom', label: 'Nomeação de objetos simples: caneta, relógio, sapato (1 ponto cada)', opcoes: pts(3) },
    { id: 'cir', label: 'Desenhe um círculo (a partir de um comando)', opcoes: pts(1) },
    { id: 'qua', label: 'Cópia de um quadrado', opcoes: pts(1) },
    { tipo: 'titulo', label: 'Escrever o nome', hint: '1 ponto se a resposta for aproximada; 2 pontos se completamente correta.' },
    { id: 'e1', label: 'Primeiro nome', opcoes: [['Incorreto', 0], ['Aproximado (1)', 1], ['Completamente correto (2)', 2]] },
    { id: 'e2', label: 'Último nome', opcoes: [['Incorreto', 0], ['Aproximado (1)', 1], ['Completamente correto (2)', 2]] },
    { id: 'flu', label: 'Fluência de animais (número em 1 minuto)', opcoes: [['Nenhum', 0], ['1–2 animais (1)', 1], ['3–4 animais (2)', 2], ['Mais de 4 animais (3)', 3]] },
    { id: 'boi', label: 'Soletre a palavra "BOI" (1 ponto por letra dita na ordem correta)', opcoes: pts(3) }
  ],
  calcular: function (v) {
    var ks = ['n1', 'n2', 'dn', 'rp', 'mao', 'olh', 'nom', 'cir', 'qua', 'e1', 'e2', 'flu', 'boi'], t = 0, n = 0;
    ks.forEach(function (k) { if (v[k] != null) { t += v[k]; n++; } });
    if (n < ks.length) return { valor: t, max: 30, incompleto: n + ' de ' + ks.length + ' itens preenchidos' };
    return { valor: t, max: 30, titulo: 'MEEM-g ' + t + '/30', detalhe: 'Escores menores indicam maior gravidade. Útil para acompanhar a evolução na demência avançada.' };
  }
});

function bin(lbl, hint) { return { label: lbl, hint: hint, opcoes: [['Alterado / não realizou', 0], ['Normal', 1]] }; }
function dois(lbl, hint) { return { label: lbl, hint: hint, opcoes: [['0', 0], ['1', 1], ['2', 2]] }; }
NB.add({
  id: 'ademec', nome: 'Avaliação Breve das Funções Executivas', grupo: 'Cognição e funcionalidade',
  sinonimos: 'ADEMEC SEDDICC INC funções executivas go no go Luria aplauso digit span vigilância',
  descricao: 'Bateria breve de funções executivas (INC – SEDDICC, versão 2016): atenção, memória operacional, controle inibitório, flexibilidade mental, fluência, julgamento e abstração (0–25).',
  ref: 'INC — Setor de Demências e de Outros Distúrbios da Cognição e do Comportamento (SEDDICC). Avaliação Breve das Funções Executivas, versão 2016. Desenho do relógio: Sunderland T et al. J Am Geriatr Soc 1989;37:725-9.',
  ocultarPontos: true,
  itens: [
    bin('1. Teste de vigilância (bater na mesa ao ouvir a letra "A")', 'Não se atribuem pontos se ≥ 2 erros.'),
    bin('2a. Extensão de dígitos — ordem direta', 'Normal: acerto de 7 ± 2 dígitos.'),
    bin('2b. Extensão de dígitos — ordem inversa', 'Normal: acerto de 5 ± 2 dígitos.'),
    bin('3. Go – No go (controle inibitório)', 'Levantar a mão com 1 batida; não levantar com 2 batidas.'),
    bin('4. Teste do aplauso (flexibilidade mental)', 'Perseveração quando ultrapassa o número de palmas.'),
    bin('5. Luria "punho-borda-palma" (flexibilidade mental)'),
    { label: '6. Desenho do relógio (Sunderland)', hint: 'Pontuação de 1 a 10 aplicada em folha separada.', opcoes: [['0 — não realizado', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7], ['8', 8], ['9', 9], ['10', 10]] },
    bin('7. Fluência verbal fonêmica (letra "P" ou FAR, 1 minuto)', 'Excluir nomes próprios e variantes gramaticais.'),
    dois('8. Julgamento e resolução de problemas', 'Localizar um amigo em cidade desconhecida; fumaça saindo da janela do vizinho (1 ponto cada).'),
    dois('9. Abstração — provérbios', '"Água mole em pedra dura…"; "Cavalo dado não se olha os dentes" (1 ponto cada).'),
    dois('10. Semelhanças', 'Carro e avião; relógio e régua (1 ponto cada).'),
    dois('11. Diferenças', 'Mentira e engano; preguiça e ficar à toa (1 ponto cada).')
  ],
  calcular: function (v) {
    var t = 0, n = 0, tot = 0;
    Object.keys(v).forEach(function (k) { tot++; if (v[k] != null) { t += v[k]; n++; } });
    if (n < tot) return { valor: t, max: 25, incompleto: n + ' de ' + tot + ' itens preenchidos' };
    return { valor: t, max: 25, titulo: 'Total ' + t + '/25', detalhe: 'A folha não define ponto de corte; interpretar o padrão de alterações por domínio no contexto clínico.' };
  }
});

NB.add({
  id: 'bbrc', nome: 'BBRC', grupo: 'Cognição e funcionalidade',
  sinonimos: 'Bateria Breve de Rastreio Cognitivo figuras Nitrini memória tardia',
  descricao: 'Bateria Breve de Rastreio Cognitivo (teste das 10 figuras) — registre cada subteste. Aprendizado, memória tardia e fluência verbal são os mais importantes para o diagnóstico de demência.',
  ref: 'Nitrini R et al. Arq Neuropsiquiatr 1994;52:457-65. Nitrini R et al. J Int Neuropsychol Soc 2004;10:634-8. Critérios de interpretação conforme a folha da bateria.',
  itens: [
    { id: 'per', tipo: 'numero', label: 'Percepção visual correta', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'nom', tipo: 'numero', label: 'Nomeação correta', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'inc', tipo: 'numero', label: 'Memória incidental', unidade: '/ 10', min: 0, max: 10, passo: 1, hint: 'Não é usada para o diagnóstico.' },
    { id: 'ime', tipo: 'numero', label: 'Memória imediata', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'apr', tipo: 'numero', label: 'Aprendizado', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'flu', tipo: 'numero', label: 'Fluência verbal (animais em 1 minuto)', unidade: 'animais', min: 0, max: 60, passo: 1 },
    { id: 'rel', tipo: 'numero', label: 'Desenho do relógio (Sunderland, 1–10)', unidade: '/ 10', min: 0, max: 10, passo: 1, hint: 'Mais influenciado pela escolaridade; útil na demência com corpos de Lewy.' },
    { id: 'tar', tipo: 'numero', label: 'Memória tardia (5 minutos)', unidade: '/ 10', min: 0, max: 10, passo: 1 },
    { id: 'rec', tipo: 'numero', label: 'Reconhecimento (corretas − intrusões)', unidade: '/ 10', min: -10, max: 10, passo: 1 },
    { id: 'esc', tipo: 'select', label: 'Escolaridade', opcoes: [['Alfabetizado', 1], ['Analfabeto', 0]], padrao: 1 }
  ],
  calcular: function (v) {
    var cortes = [
      ['per', 'Percepção visual', 9, '/10', '≥ 9 (mais de um erro sugere distúrbio perceptivo)'],
      ['nom', 'Nomeação', 9, '/10', '≥ 9 (mais de um erro sugere distúrbio de nomeação)'],
      ['inc', 'Memória incidental', null, '/10', 'Não usada no diagnóstico'],
      ['ime', 'Memória imediata', 5, '/10', '≥ 5 (abaixo indica comprometimento da atenção)'],
      ['apr', 'Aprendizado', 7, '/10', '≥ 7'],
      ['flu', 'Fluência verbal', v.esc === '0' ? 9 : 13, '', v.esc === '0' ? '≥ 9 (analfabetos)' : '≥ 13 (alfabetizados)'],
      ['rel', 'Desenho do relógio', null, '/10', '10–6 relógio e números corretos'],
      ['tar', 'Memória tardia', 6, '/10', '≥ 6'],
      ['rec', 'Reconhecimento', 9, '/10', '≥ 9 (normal = 10)']
    ];
    var preench = cortes.filter(function (c) { return v[c[0]] != null; }).length;
    if (!preench) return { valor: '—', incompleto: 'Preencha os subtestes realizados' };
    var alterados = [];
    var linhas = cortes.map(function (c) {
      var x = v[c[0]], alt = x != null && c[2] != null && x < c[2];
      if (alt) alterados.push(c[1].toLowerCase());
      return { cols: [c[1], x == null ? '—' : x + c[3], c[4], x == null ? '' : c[2] == null ? '' : alt ? 'Alterado' : 'Normal'], destaque: alt };
    });
    var html = NB.tabela(['Subteste', 'Resultado', 'Esperado', ''], linhas);
    var chave = ['apr', 'tar', 'flu'].filter(function (k) { var c = cortes.filter(function (y) { return y[0] === k; })[0]; return v[k] != null && v[k] < c[2]; });
    var tit = chave.length ? 'Sugere comprometimento cognitivo' : alterados.length ? 'Alterações em subtestes não principais' : 'Sem alterações nos subtestes preenchidos';
    return { valor: alterados.length, unidade: 'subteste(s) alterado(s)', titulo: tit,
      detalhe: (alterados.length ? 'Alterados: ' + alterados.join(', ') + '. ' : '') + 'Principais para demência (DA/vascular): aprendizado < 7, memória tardia < 6 e fluência < 13.', html: html };
  }
});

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

NB.add({
  id: 'barthel', nome: 'Índice de Barthel', grupo: 'Cognição e funcionalidade',
  sinonimos: 'Barthel Index atividades básicas de vida diária ABVD funcionalidade AVC',
  descricao: 'Grau de independência em 10 atividades básicas de vida diária (0–100).',
  ref: 'Mahoney FI, Barthel DW. Md State Med J 1965;14:61-5. Faixas: Shah S et al. J Clin Epidemiol 1989;42:703-9. Versão brasileira: Minosso JSM et al. Acta Paul Enferm 2010;23:218-23.',
  itens: [
    { label: 'Alimentação', opcoes: [['Dependente', 0], ['Precisa de ajuda (cortar, passar manteiga) ou dieta modificada', 5], ['Independente', 10]] },
    { label: 'Banho', opcoes: [['Dependente', 0], ['Independente (inclusive no chuveiro)', 5]] },
    { label: 'Higiene pessoal (rosto, cabelo, dentes, barbear)', opcoes: [['Precisa de ajuda', 0], ['Independente', 5]] },
    { label: 'Vestir-se', opcoes: [['Dependente', 0], ['Precisa de ajuda, mas faz cerca de metade sem ajuda', 5], ['Independente (inclusive botões, zíperes, cadarços)', 10]] },
    { label: 'Evacuação', opcoes: [['Incontinente (ou precisa de enemas)', 0], ['Acidente ocasional', 5], ['Continente', 10]] },
    { label: 'Micção', opcoes: [['Incontinente, ou cateterizado e incapaz de manejar sozinho', 0], ['Acidente ocasional', 5], ['Continente', 10]] },
    { label: 'Uso do vaso sanitário', opcoes: [['Dependente', 0], ['Precisa de alguma ajuda, mas faz algo sozinho', 5], ['Independente (sentar, levantar, limpar-se, vestir-se)', 10]] },
    { label: 'Transferência (cama ↔ cadeira)', opcoes: [['Incapaz; sem equilíbrio para sentar', 0], ['Grande ajuda (1–2 pessoas), mas consegue sentar', 5], ['Pequena ajuda (verbal ou física)', 10], ['Independente', 15]] },
    { label: 'Mobilidade (superfícies planas)', opcoes: [['Imóvel ou < 50 m', 0], ['Independente em cadeira de rodas (inclusive esquinas), > 50 m', 5], ['Anda com ajuda de uma pessoa (verbal ou física), > 50 m', 10], ['Independente (pode usar dispositivo de auxílio), > 50 m', 15]] },
    { label: 'Escadas', opcoes: [['Incapaz', 0], ['Precisa de ajuda (verbal, física ou para carregar o auxílio)', 5], ['Independente', 10]] }
  ],
  interpretar: function (t) {
    var g = t === 100 ? 'Independente' : t >= 91 ? 'Dependência leve' : t >= 61 ? 'Dependência moderada' : t >= 21 ? 'Dependência grave' : 'Dependência total';
    return { titulo: g, detalhe: 'Faixas (Shah et al., 1989): 0–20 total, 21–60 grave, 61–90 moderada, 91–99 leve, 100 independente.' };
  }
});

})();
