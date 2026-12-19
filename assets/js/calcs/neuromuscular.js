/* NeuroBag — Calculadoras: Neuromuscular
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'mg-adl', nome: 'MG-ADL', grupo: 'Neuromuscular',
  sinonimos: 'Myasthenia Gravis Activities of Daily Living miastenia',
  descricao: 'Myasthenia Gravis Activities of Daily Living — sintomas da miastenia gravis relatados pelo paciente (0–24).',
  ref: 'Wolfe GI et al. Neurology 1999;52:1487-9. Muppidi S et al. Muscle Nerve 2011;44:727-31 (melhora ≥ 2 pontos clinicamente significativa).',
  itens: [
    { label: '1. Fala', opcoes: [['Normal', 0], ['Fala arrastada ou nasalada intermitente', 1], ['Fala arrastada ou nasalada constante, mas compreensível', 2], ['Fala difícil de compreender', 3]] },
    { label: '2. Mastigação', opcoes: [['Normal', 0], ['Fadiga com alimentos sólidos', 1], ['Fadiga com alimentos pastosos', 2], ['Sonda de alimentação', 3]] },
    { label: '3. Deglutição', opcoes: [['Normal', 0], ['Engasgos raros', 1], ['Engasgos frequentes, exigindo mudança na dieta', 2], ['Sonda de alimentação', 3]] },
    { label: '4. Respiração', opcoes: [['Normal', 0], ['Dispneia aos esforços', 1], ['Dispneia em repouso', 2], ['Dependente de ventilação', 3]] },
    { label: '5. Escovar os dentes ou pentear o cabelo', opcoes: [['Sem dificuldade', 0], ['Esforço extra, sem necessidade de pausas', 1], ['Necessita de pausas', 2], ['Não consegue realizar uma dessas funções', 3]] },
    { label: '6. Levantar-se da cadeira', opcoes: [['Sem dificuldade', 0], ['Leve, às vezes usa os braços', 1], ['Moderada, sempre usa os braços', 2], ['Grave, necessita de ajuda', 3]] },
    { label: '7. Visão dupla', opcoes: [['Ausente', 0], ['Ocorre, mas não diariamente', 1], ['Diária, mas não constante', 2], ['Constante', 3]] },
    { label: '8. Queda palpebral', opcoes: [['Ausente', 0], ['Ocorre, mas não diariamente', 1], ['Diária, mas não constante', 2], ['Constante', 3]] }
  ],
  interpretar: function (t) {
    return { titulo: 'MG-ADL ' + t, detalhe: t >= 6 ? 'Sintomas significativos (critério de inclusão em vários ensaios clínicos: ≥ 6). Redução ≥ 2 pontos = melhora clinicamente relevante.' : 'Redução ≥ 2 pontos em reavaliação = melhora clinicamente relevante.' };
  }
});

NB.add({
  id: 'delta-p', nome: 'DELTA-P', grupo: 'Neuromuscular',
  sinonimos: 'Dutch-English LEMS Tumor Association Prediction Lambert-Eaton câncer de pulmão pequenas células',
  descricao: 'Dutch-English LEMS Tumor Association Prediction — risco de carcinoma de pulmão de pequenas células (CPPC) na síndrome miastênica de Lambert-Eaton, avaliado nos primeiros 3 meses de sintomas (0–6).',
  ref: 'Titulaer MJ et al. J Clin Oncol 2011;29:902-8. Validação prospectiva: Lipka AF et al. Sci Rep 2020, doi:10.1038/s41598-020-67571-9.',
  itens: [
    { tipo: 'check', label: 'D — Disartria, disfagia, dificuldade de mastigar ou fraqueza cervical (bulbar)', pontos: 1 },
    { tipo: 'check', label: 'E — Disfunção erétil (homens)', pontos: 1 },
    { tipo: 'check', label: 'L — Perda de peso ≥ 5%', pontos: 1 },
    { tipo: 'check', label: 'T — Tabagismo no início dos sintomas', pontos: 1 },
    { tipo: 'check', label: 'A — Idade de início ≥ 50 anos', pontos: 1 },
    { tipo: 'check', label: 'P — Karnofsky < 70', pontos: 1 }
  ],
  interpretar: function (t) {
    if (t <= 1) return { titulo: 'Baixo risco de CPPC', detalhe: 'Escores 0–1: risco ≈ 0–2,6% (Titulaer 2011). Mantenha rastreio periódico (TC de tórax, PET) por 2 anos.' };
    if (t === 2) return { titulo: 'Risco intermediário de CPPC', detalhe: 'Rastreamento oncológico completo e seriado recomendado.' };
    return { titulo: 'Alto risco de CPPC', detalhe: 'Escores ≥ 3: risco ≈ 84–100% (Titulaer 2011). Investigação intensiva (TC, PET-TC), repetir se negativa.' };
  }
});

NB.add({
  id: 'cts6', nome: 'CTS-6 (Síndrome do Túnel do Carpo)', grupo: 'Neuromuscular',
  sinonimos: 'Carpal Tunnel Syndrome-6 túnel do carpo mediano Graham',
  descricao: 'Instrumento clínico de 6 itens para estimar a probabilidade de síndrome do túnel do carpo (0–26). Marque os achados presentes.',
  ref: 'Graham B et al. J Hand Surg Am 2006;31:919-24. Graham B. J Bone Joint Surg Am 2008;90:2587-93.',
  itens: [
    { tipo: 'titulo', label: 'Sintomas e história' },
    { tipo: 'check', label: 'Dormência predominantemente no território do nervo mediano (polegar, indicador, médio e/ou metade radial do anular)', pontos: 3.5 },
    { tipo: 'check', label: 'Dormência noturna (acorda com dormência nas mãos)', pontos: 4 },
    { tipo: 'titulo', label: 'Exame físico' },
    { tipo: 'check', label: 'Atrofia e/ou fraqueza tenar', pontos: 5 },
    { tipo: 'check', label: 'Teste de Phalen positivo', pontos: 5 },
    { tipo: 'check', label: 'Perda da discriminação de dois pontos (> 5 mm) no território do mediano', pontos: 4.5 },
    { tipo: 'check', label: 'Sinal de Tinel positivo no punho', pontos: 4 }
  ],
  interpretar: function (t) {
    return t >= 12 ? { titulo: 'Alta probabilidade de síndrome do túnel do carpo', detalhe: 'CTS-6 ≥ 12.' }
                   : { titulo: 'Probabilidade menor de síndrome do túnel do carpo', detalhe: 'CTS-6 < 12. A probabilidade aumenta progressivamente com o escore; considerar ENMG se dúvida diagnóstica.' };
  }
});

})();
