/* NeuroBag — Calculadoras: Emergência e UTI
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {
NB.add({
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
});

NB.add({
  id: 'four', nome: 'FOUR Score', grupo: 'Emergência e UTI',
  sinonimos: 'Full Outline of UnResponsiveness coma',
  descricao: 'Full Outline of UnResponsiveness — avaliação do coma incluindo reflexos de tronco e padrão respiratório; útil em pacientes intubados (0–16).',
  ref: 'Wijdicks EFM et al. Ann Neurol 2005;58:585-93.',
  itens: [
    { label: 'E — Resposta ocular', opcoes: [
      ['Pálpebras abertas ou abertas ao comando; rastreia ou pisca ao comando', 4],
      ['Pálpebras abertas, mas não rastreia', 3],
      ['Pálpebras fechadas, abrem com voz alta', 2],
      ['Pálpebras fechadas, abrem com dor', 1],
      ['Pálpebras permanecem fechadas com dor', 0]] },
    { label: 'M — Resposta motora', opcoes: [
      ['Faz sinal de positivo, punho ou sinal de paz', 4],
      ['Localiza a dor', 3],
      ['Resposta em flexão à dor', 2],
      ['Resposta em extensão à dor', 1],
      ['Sem resposta à dor ou estado de mal mioclônico generalizado', 0]] },
    { label: 'B — Reflexos de tronco', opcoes: [
      ['Reflexos pupilar e corneano presentes', 4],
      ['Uma pupila dilatada e fixa', 3],
      ['Reflexo pupilar OU corneano ausente', 2],
      ['Reflexos pupilar E corneano ausentes', 1],
      ['Ausência de reflexos pupilar, corneano e de tosse', 0]] },
    { label: 'R — Respiração', opcoes: [
      ['Não intubado, padrão respiratório regular', 4],
      ['Não intubado, respiração de Cheyne-Stokes', 3],
      ['Não intubado, respiração irregular', 2],
      ['Respira acima da frequência do ventilador', 1],
      ['Respira na frequência do ventilador ou apneia', 0]] }
  ],
  interpretar: function (t) {
    if (t === 0) return { titulo: 'FOUR 0', detalhe: 'Considerar avaliação de morte encefálica (escore 0 não é suficiente para o diagnóstico)' };
    if (t <= 7) return { titulo: 'Comprometimento grave', detalhe: 'Maior risco de mortalidade hospitalar' };
    if (t <= 12) return { titulo: 'Comprometimento moderado', detalhe: '' };
    return { titulo: 'Comprometimento leve ou ausente', detalhe: '' };
  }
});

NB.add({
  id: 'cam-icu', nome: 'CAM-ICU', grupo: 'Emergência e UTI',
  sinonimos: 'Confusion Assessment Method for the ICU delirium RASS',
  descricao: 'Confusion Assessment Method for the ICU — rastreio de delirium em pacientes de UTI, inclusive intubados.',
  ref: 'Ely EW et al. JAMA 2001;286:2703-10. Versão brasileira: Gusmao-Flores D et al. Clinics 2011;66:1917-22.',
  ocultarPontos: true,
  itens: [
    { id: 'rass', label: 'Escala de agitação-sedação de Richmond (RASS)', opcoes: [
      ['+4 Combativo', 4], ['+3 Muito agitado', 3], ['+2 Agitado', 2], ['+1 Inquieto', 1], ['0 Alerta e calmo', 0],
      ['−1 Sonolento', -1], ['−2 Sedação leve', -2], ['−3 Sedação moderada', -3], ['−4 Sedação profunda', -4], ['−5 Não despertável', -5]] },
    { id: 'f1', label: 'Característica 1 — Alteração aguda ou flutuação do estado mental', hint: 'Mudança em relação ao basal OU flutuação nas últimas 24 h (RASS, ECG, avaliação prévia de delirium).', opcoes: [['Não', 0], ['Sim', 1]], mostrarSe: function (v) { return v.rass == null || v.rass > -4; } },
    { id: 'f2', label: 'Característica 2 — Desatenção (teste das letras "SAVEAHAART" ou figuras)', hint: 'Erro = não apertar a mão no "A" ou apertar em outra letra.', opcoes: [['0–2 erros', 0], ['> 2 erros', 1]], mostrarSe: function (v) { return v.rass == null || v.rass > -4; } },
    { id: 'f4', label: 'Característica 4 — Pensamento desorganizado', hint: '4 perguntas sim/não (ex.: "Uma pedra flutua na água?") + comando ("Levante estes dedos… agora faça o mesmo com a outra mão").', opcoes: [['0–1 erro', 0], ['> 1 erro', 1]], mostrarSe: function (v) { return v.rass == null || v.rass > -4; } }
  ],
  calcular: function (v) {
    if (v.rass == null) return { valor: '—', incompleto: 'Informe o RASS' };
    if (v.rass <= -4) return { valor: 'N/A', titulo: 'Não avaliável', detalhe: 'RASS −4 ou −5: reavaliar quando o paciente estiver mais desperto.' };
    if (v.f1 == null) return { valor: '—', incompleto: 'Avalie a característica 1' };
    if (!v.f1) return { valor: 'Negativo', titulo: 'CAM-ICU negativo — sem delirium', detalhe: 'Característica 1 ausente.' };
    if (v.f2 == null) return { valor: '—', incompleto: 'Avalie a característica 2' };
    if (!v.f2) return { valor: 'Negativo', titulo: 'CAM-ICU negativo — sem delirium', detalhe: 'Característica 2 ausente.' };
    if (v.rass !== 0) return { valor: 'Positivo', titulo: 'CAM-ICU positivo — delirium presente', detalhe: 'Características 1 + 2 + 3 (RASS ≠ 0 = nível de consciência alterado).' };
    if (v.f4 == null) return { valor: '—', incompleto: 'RASS 0: avalie a característica 4' };
    return v.f4 ? { valor: 'Positivo', titulo: 'CAM-ICU positivo — delirium presente', detalhe: 'Características 1 + 2 + 4.' }
      : { valor: 'Negativo', titulo: 'CAM-ICU negativo — sem delirium', detalhe: 'RASS 0 e pensamento organizado.' };
  }
});

NB.add({
  id: 'west-haven', nome: 'Critérios de West Haven', grupo: 'Emergência e UTI',
  sinonimos: 'encefalopatia hepática',
  descricao: 'Graduação clínica da encefalopatia hepática.',
  ref: 'Vilstrup H et al. Hepatology 2014;60:715-35 (AASLD/EASL).',
  ocultarPontos: true,
  itens: [
    { id: 'g', label: 'Selecione o quadro clínico', opcoes: [
      ['Sem encefalopatia — nenhum sintoma, sem alterações em testes psicométricos', -1],
      ['Mínima — alterações apenas em testes psicométricos/neurofisiológicos, sem alterações clínicas', 0],
      ['Grau 1 — falta trivial de consciência, euforia ou ansiedade, déficit de atenção, alteração do ritmo do sono', 1],
      ['Grau 2 — letargia/apatia, desorientação no tempo, mudança óbvia de personalidade, comportamento inadequado, asterixis', 2],
      ['Grau 3 — sonolência a semiestupor, responsivo a estímulos, confusão, desorientação grosseira, comportamento bizarro', 3],
      ['Grau 4 — coma', 4]] }
  ],
  calcular: function (v) {
    if (v.g == null) return { valor: '—', incompleto: 'Selecione o grau' };
    if (v.g === -1) return { valor: '—', titulo: 'Sem encefalopatia hepática', detalhe: '' };
    if (v.g === 0) return { valor: 'Mínima', titulo: 'Encefalopatia hepática mínima', detalhe: 'Encoberta (covert) — ISHEN' };
    return { valor: 'Grau ' + v.g, titulo: v.g === 1 ? 'Encefalopatia hepática encoberta (covert)' : 'Encefalopatia hepática manifesta (overt)', detalhe: v.g >= 3 ? 'Considerar proteção de via aérea e UTI' : '' };
  }
});

})();
