/* NeuroBag — Calculadoras: Neuro-oncologia e imunoterapia
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

var REF = 'Lee DW et al. ASTCT consensus grading for cytokine release syndrome and neurologic toxicity associated with immune effector cells. Biol Blood Marrow Transplant 2019;25:625-38.';

NB.add({
  id: 'ice', nome: 'ICE Score', grupo: 'Neuro-oncologia e imunoterapia',
  sinonimos: 'Immune Effector Cell Encephalopathy CAR-T neurotoxicidade',
  descricao: 'Immune Effector Cell-Associated Encephalopathy — triagem de encefalopatia após terapia com células efetoras imunes (CAR-T, biespecíficos) (0–10).',
  ref: REF,
  itens: [
    { label: 'Orientação — ano, mês, cidade, hospital (1 ponto cada)', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4]] },
    { label: 'Nomeação — nomeia 3 objetos (ex.: relógio, caneta, botão; 1 ponto cada)', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3]] },
    { label: 'Comandos — segue comandos simples (ex.: "mostre-me 2 dedos", "feche os olhos e mostre a língua")', opcoes: [['Não', 0], ['Sim', 1]] },
    { label: 'Escrita — escreve uma frase padrão', opcoes: [['Não', 0], ['Sim', 1]] },
    { label: 'Atenção — conta de 100 para trás, de 10 em 10', opcoes: [['Não', 0], ['Sim', 1]] }
  ],
  ocultarPontos: true,
  interpretar: function (t) {
    if (t === 10) return { titulo: 'Sem encefalopatia', detalhe: 'ICE 10' };
    if (t >= 7) return { titulo: 'Encefalopatia leve', detalhe: 'ICE 7–9 (ICANS grau 1)' };
    if (t >= 3) return { titulo: 'Encefalopatia moderada', detalhe: 'ICE 3–6 (ICANS grau 2)' };
    return { titulo: 'Encefalopatia grave', detalhe: 'ICE 0–2 (ICANS grau 3; grau 4 se não despertável)' };
  }
});

NB.add({
  id: 'icans', nome: 'ICANS — graduação ASTCT (adultos)', grupo: 'Neuro-oncologia e imunoterapia',
  sinonimos: 'Immune Effector Cell-Associated Neurotoxicity Syndrome CAR-T neurotoxicidade',
  descricao: 'Immune Effector Cell-Associated Neurotoxicity Syndrome — grau definido pelo domínio mais grave, não atribuível a outra causa.',
  ref: REF,
  ocultarPontos: true,
  itens: [
    { id: 'unar', tipo: 'check', label: 'Paciente não despertável — ICE não pode ser aplicado (ICE = 0)' },
    { id: 'ice', tipo: 'numero', label: 'ICE score', min: 0, max: 10, passo: 1, hint: 'Use a calculadora ICE Score.', mostrarSe: function (v) { return !v.unar; } },
    { id: 'loc', label: 'Rebaixamento do nível de consciência', hint: 'Não atribuível a outra causa (ex.: sedação).', opcoes: [
      ['Ausente', 0], ['Desperta espontaneamente (grau 1)', 1], ['Desperta ao chamado (grau 2)', 2], ['Desperta apenas ao estímulo tátil (grau 3)', 3],
      ['Não despertável ou requer estímulos táteis vigorosos/repetidos; estupor ou coma (grau 4)', 4]] },
    { id: 'cr', label: 'Crises epilépticas', opcoes: [
      ['Ausentes', 0], ['Crise clínica focal/generalizada com resolução rápida, ou crise não convulsiva no EEG que resolve com intervenção (grau 3)', 3],
      ['Crise prolongada com risco de vida (> 5 min) ou crises repetidas sem retorno ao basal (grau 4)', 4]] },
    { id: 'mot', label: 'Achados motores', opcoes: [['Ausentes', 0], ['Fraqueza motora focal profunda, como hemiparesia ou paraparesia (grau 4)', 4]] },
    { id: 'ed', label: 'Hipertensão intracraniana / edema cerebral', opcoes: [
      ['Ausente', 0], ['Edema focal/local na neuroimagem (grau 3)', 3],
      ['Edema cerebral difuso; postura de decorticação/descerebração; paralisia do VI nervo; papiledema; tríade de Cushing (grau 4)', 4]] }
  ],
  calcular: function (v) {
    var iceG = null;
    if (v.unar) iceG = 4;
    else if (v.ice != null) iceG = v.ice >= 10 ? 0 : v.ice >= 7 ? 1 : v.ice >= 3 ? 2 : 3;
    if (iceG == null || v.loc == null || v.cr == null || v.mot == null || v.ed == null) return { valor: '—', incompleto: 'Preencha todos os domínios' };
    var dom = [['ICE', iceG], ['Consciência', v.loc], ['Crises', v.cr], ['Motor', v.mot], ['Edema/HIC', v.ed]];
    var g = Math.max.apply(null, dom.map(function (d) { return d[1]; }));
    var html = NB.tabela(['Domínio', 'Grau'], dom.map(function (d) { return { cols: [d[0], d[1] || '—'], destaque: d[1] === g && g > 0 }; }));
    return g === 0 ? { valor: 0, max: 4, titulo: 'Sem ICANS', detalhe: 'ICE 10 e demais domínios normais', html: html }
      : { valor: g, max: 4, titulo: 'ICANS grau ' + g, detalhe: g >= 3 ? 'Grave — considerar UTI e corticoterapia conforme protocolo institucional' : 'Monitorização neurológica frequente; seguir protocolo institucional', html: html };
  }
});

NB.add({
  id: 'kps', nome: 'Escala de Karnofsky (KPS)', grupo: 'Neuro-oncologia e imunoterapia',
  sinonimos: 'Karnofsky Performance Status performance funcional oncologia',
  descricao: 'Karnofsky Performance Scale — capacidade funcional em pacientes oncológicos (0–100).',
  ref: 'Karnofsky DA, Burchenal JH. In: MacLeod CM (ed). Evaluation of Chemotherapeutic Agents. Columbia Univ Press, 1949:191-205. Equivalência com ECOG aproximada (Buccheri G et al. Eur J Cancer 1996;32A:1135-41).',
  unidade: '%',
  itens: [{ id: 'k', label: 'Selecione a descrição que melhor se aplica', opcoes: [
    ['100 — Normal; sem queixas; sem evidência de doença', 100],
    ['90 — Capaz de atividade normal; sinais ou sintomas menores', 90],
    ['80 — Atividade normal com esforço; alguns sinais ou sintomas', 80],
    ['70 — Cuida de si; incapaz de atividade normal ou trabalho ativo', 70],
    ['60 — Requer assistência ocasional, mas cuida da maior parte das suas necessidades', 60],
    ['50 — Requer assistência considerável e cuidados médicos frequentes', 50],
    ['40 — Incapacitado; requer cuidados e assistência especiais', 40],
    ['30 — Gravemente incapacitado; hospitalização indicada, embora a morte não seja iminente', 30],
    ['20 — Muito doente; hospitalização e tratamento de suporte ativo necessários', 20],
    ['10 — Moribundo; processo fatal progredindo rapidamente', 10],
    ['0 — Morto', 0]], ocultarPontos: true }],
  interpretar: function (t) {
    var cat = t >= 80 ? 'Capaz de atividade normal e de trabalhar; sem necessidade de cuidados especiais' : t >= 50 ? 'Incapaz de trabalhar; vive em casa e cuida da maioria das necessidades; necessidade variável de ajuda' : t > 0 ? 'Incapaz de cuidar de si; requer cuidados institucionais ou hospitalares equivalentes' : 'Óbito';
    var ecog = t >= 90 ? 0 : t >= 70 ? 1 : t >= 50 ? 2 : t >= 30 ? 3 : t >= 10 ? 4 : 5;
    return { titulo: 'KPS ' + t + '%', detalhe: cat + '. ECOG equivalente aproximado: ' + ecog + '.' };
  }
});

NB.add({
  id: 'ecog', nome: 'ECOG (Zubrod)', grupo: 'Neuro-oncologia e imunoterapia',
  sinonimos: 'Eastern Cooperative Oncology Group performance status Zubrod WHO PS',
  descricao: 'Eastern Cooperative Oncology Group — status de performance (0–5).',
  ref: 'Oken MM et al. Am J Clin Oncol 1982;5:649-55.',
  itens: [{ id: 'e', label: 'Selecione o grau', ocultarPontos: true, opcoes: [
    ['0 — Totalmente ativo; capaz de realizar todas as atividades prévias à doença sem restrição', 0],
    ['1 — Restrito em atividades fisicamente extenuantes, mas ambulatorial e capaz de trabalho leve ou sedentário', 1],
    ['2 — Ambulatorial e capaz de autocuidado, mas incapaz de trabalhar; fora do leito > 50% do tempo de vigília', 2],
    ['3 — Autocuidado limitado; no leito ou cadeira > 50% do tempo de vigília', 3],
    ['4 — Completamente incapacitado; sem autocuidado; totalmente restrito ao leito ou cadeira', 4],
    ['5 — Morto', 5]] }],
  interpretar: function (t) {
    var kps = ['90–100', '70–80', '50–60', '30–40', '10–20', '0'][t];
    return { titulo: 'ECOG ' + t, detalhe: 'KPS equivalente aproximado: ' + kps + '%.' };
  }
});

})();
