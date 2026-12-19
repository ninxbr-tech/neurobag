/* NeuroBag — Calculadoras: Clínica e distúrbios metabólicos
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

/* ---------------- Conversão de corticoides ---------------- */
var CORT = [
  // [nome, dose equivalente (mg), potência mineralocorticoide relativa, duração]
  ['Hidrocortisona', 20, '1', 'Curta (8–12 h)'],
  ['Cortisona', 25, '0,8', 'Curta (8–12 h)'],
  ['Prednisona', 5, '0,8', 'Intermediária (12–36 h)'],
  ['Prednisolona', 5, '0,8', 'Intermediária (12–36 h)'],
  ['Metilprednisolona', 4, '0,5', 'Intermediária (12–36 h)'],
  ['Triancinolona', 4, '0', 'Intermediária (12–36 h)'],
  ['Deflazacorte', 6, '≈ 0', 'Intermediária (12–36 h)'],
  ['Dexametasona', 0.75, '0', 'Longa (36–72 h)'],
  ['Betametasona', 0.6, '0', 'Longa (36–72 h)']
];
NB.add({
  id: 'corticoides', nome: 'Conversão de corticoides', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'steroid conversion equivalência glicocorticoide prednisona dexametasona metilprednisolona',
  descricao: 'Doses equivalentes de glicocorticoides sistêmicos (potência anti-inflamatória).',
  ref: 'Liu D et al. Allergy Asthma Clin Immunol 2013;9:30. Equivalências são aproximadas e não consideram diferenças de via, meia-vida e efeito mineralocorticoide.',
  itens: [
    { id: 'f', tipo: 'select', label: 'Corticoide em uso', opcoes: CORT.map(function (c, i) { return [c[0], i]; }), padrao: 2 },
    { id: 'd', tipo: 'numero', label: 'Dose', unidade: 'mg', min: 0, passo: 'any' }
  ],
  calcular: function (v) {
    if (v.d == null || v.d <= 0) return { valor: '—', incompleto: 'Informe a dose' };
    var c = CORT[Number(v.f)], pred = v.d / c[1] * 5;
    var linhas = CORT.map(function (x, i) { return { cols: [x[0], '<strong>' + NB.fmt(v.d / c[1] * x[1], 2) + ' mg</strong>', x[1].toString().replace('.', ',') + ' mg', x[2], x[3]], destaque: i === Number(v.f) }; });
    return { valor: NB.fmt(pred, 1), unidade: 'mg de prednisona', titulo: NB.fmt(v.d, 2) + ' mg de ' + c[0].toLowerCase() + ' ≈ ' + NB.fmt(pred, 1) + ' mg de prednisona',
      detalhe: 'Equivalências abaixo', html: NB.tabela(['Fármaco', 'Dose equivalente', 'Equivale a', 'Mineralocorticoide', 'Duração biológica'], linhas) };
  }
});

/* ---------------- Correção do sódio ---------------- */
var INF = { d5: ['Soro glicosado 5% / água livre', 0, 0], s02: ['NaCl 0,2%', 34, 0], s045: ['NaCl 0,45%', 77, 0], rl: ['Ringer lactato', 130, 4], s09: ['NaCl 0,9%', 154, 0], s3: ['NaCl 3%', 513, 0], s5: ['NaCl 5%', 855, 0], custom: ['Personalizada', null, null] };
NB.add({
  id: 'sodio', nome: 'Correção do sódio (hipo e hipernatremia)', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'Sodium Correction Rate hiponatremia hipernatremia Adrogué-Madias déficit de água livre mielinólise',
  descricao: 'Fórmula de Adrogué-Madias: variação esperada do sódio sérico por litro de solução infundida, volume e velocidade para a meta, e déficit de água livre.',
  ref: 'Adrogué HJ, Madias NE. N Engl J Med 2000;342:1493-9 e 1581-9. Spasovski G et al. Eur J Endocrinol 2014;170:G1-47. A fórmula não considera perdas em curso nem diurese aquosa: dosar Na a cada 2–6 h.',
  itens: [
    { id: 'na', tipo: 'numero', label: 'Sódio sérico atual', unidade: 'mEq/L', min: 90, max: 200, passo: 'any' },
    { id: 'peso', tipo: 'numero', label: 'Peso', unidade: 'kg', min: 1, max: 300, passo: 'any' },
    { id: 'pop', tipo: 'select', label: 'Fator de água corporal total', opcoes: [['Homem adulto (0,6)', 0.6], ['Mulher adulta (0,5)', 0.5], ['Homem idoso (0,5)', 0.5001], ['Mulher idosa (0,45)', 0.45], ['Criança (0,6)', 0.6001]], padrao: 0.6 },
    { id: 'inf', tipo: 'select', label: 'Solução de infusão', opcoes: Object.keys(INF).map(function (k) { return [INF[k][0] + (INF[k][1] != null ? ' — Na ' + INF[k][1] + (INF[k][2] ? ', K ' + INF[k][2] : '') + ' mEq/L' : ''), k]; }), padrao: 's3' },
    { id: 'naInf', tipo: 'numero', label: 'Na da solução', unidade: 'mEq/L', min: 0, passo: 'any', mostrarSe: function (v) { return v.inf === 'custom'; } },
    { id: 'kInf', tipo: 'numero', label: 'K da solução', unidade: 'mEq/L', min: 0, passo: 'any', padrao: 0, mostrarSe: function (v) { return v.inf === 'custom'; } },
    { id: 'meta', tipo: 'numero', label: 'Meta de variação do Na em 24 h (valor absoluto)', unidade: 'mEq/L', min: 1, max: 20, passo: 'any', padrao: 8,
      hint: 'Hiponatremia crônica: 4–8 mEq/L/24 h (máx. 10; máx. 8 se alto risco de desmielinização osmótica). Hipernatremia crônica: ≤ 10–12 mEq/L/24 h (≈ 0,5 mEq/L/h).' }
  ],
  calcular: function (v) {
    if (v.na == null || v.peso == null) return { valor: '—', incompleto: 'Informe o sódio sérico e o peso' };
    var f = Math.round(Number(v.pop) * 100) / 100, act = v.peso * f;
    var sol = INF[v.inf], naI = sol[1], kI = sol[2];
    if (v.inf === 'custom') { naI = v.naInf; kI = v.kInf || 0; if (naI == null) return { valor: '—', incompleto: 'Informe o Na da solução personalizada' }; }
    var delta = (naI + kI - v.na) / (act + 1);
    var hipo = v.na < 135, hiper = v.na > 145, meta = Math.abs(v.meta || 0);
    var linhas = [['Água corporal total', NB.fmt(act, 1) + ' L (' + NB.fmt(v.peso, 1) + ' kg × ' + String(f).replace('.', ',') + ')'],
      ['Variação do Na por 1 L', (delta > 0 ? '+' : '') + NB.fmt(delta, 2) + ' mEq/L']];
    var alerta = '';
    var desejado = hipo ? 1 : hiper ? -1 : 0;
    if (desejado && delta * desejado <= 0) alerta = 'Esta solução não corrige o distúrbio na direção desejada.';
    else if (desejado && meta) {
      var litros = meta / Math.abs(delta);
      linhas.push(['Volume para variar ' + NB.fmt(meta, 1) + ' mEq/L', NB.fmt(litros * 1000, 0) + ' mL']);
      linhas.push(['Velocidade em 24 h', NB.fmt(litros * 1000 / 24, 0) + ' mL/h']);
      if (hipo && meta > 10) alerta = 'Meta acima de 10 mEq/L em 24 h: risco de síndrome de desmielinização osmótica.';
      if (hiper && meta > 12) alerta = 'Meta acima de 12 mEq/L em 24 h: risco de edema cerebral na hipernatremia crônica.';
    }
    if (hiper) linhas.push(['Déficit de água livre', NB.fmt(act * (v.na / 140 - 1), 1) + ' L']);
    var tit = hipo ? 'Hiponatremia' : hiper ? 'Hipernatremia' : 'Sódio dentro da faixa normal';
    return { valor: (delta > 0 ? '+' : '') + NB.fmt(delta, 1), unidade: 'mEq/L por litro', titulo: tit + ' — ' + sol[0],
      detalhe: alerta || (hipo ? 'Sintomas graves: bolus de NaCl 3% (100–150 mL) conforme diretriz, com meta de +4–6 mEq/L nas primeiras horas.' : ''),
      html: NB.tabela(['Parâmetro', 'Resultado'], linhas) };
  }
});

NB.add({
  id: 'charlson', nome: 'Índice de Comorbidades de Charlson', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'Charlson Comorbidity Index CCI comorbidade mortalidade sobrevida',
  descricao: 'Prediz mortalidade em 10 anos a partir das comorbidades, com ajuste opcional para idade. Em cada par (hepatopatia, diabetes, tumor), conta apenas a forma mais grave.',
  ref: 'Charlson ME et al. J Chronic Dis 1987;40:373-83. Ajuste por idade: Charlson M et al. J Clin Epidemiol 1994;47:1245-51. Sobrevida estimada em 10 anos = 0,983^(e^(0,9 × índice)).',
  itens: [
    { id: 'idade', tipo: 'numero', label: 'Idade', unidade: 'anos', min: 0, max: 120, passo: 1 },
    { tipo: 'titulo', label: '1 ponto' },
    { id: 'iam', tipo: 'check', label: 'Infarto agudo do miocárdio (história, não apenas alterações no ECG)', pontos: 1 },
    { id: 'icc', tipo: 'check', label: 'Insuficiência cardíaca congestiva', pontos: 1 },
    { id: 'dvp', tipo: 'check', label: 'Doença vascular periférica (inclui aneurisma de aorta ≥ 6 cm)', pontos: 1 },
    { id: 'avc', tipo: 'check', label: 'Doença cerebrovascular (AVC com sequela leve ou nenhuma, ou AIT)', pontos: 1 },
    { id: 'dem', tipo: 'check', label: 'Demência', pontos: 1 },
    { id: 'dpoc', tipo: 'check', label: 'Doença pulmonar crônica', pontos: 1 },
    { id: 'dtc', tipo: 'check', label: 'Doença do tecido conjuntivo', pontos: 1 },
    { id: 'ulc', tipo: 'check', label: 'Doença ulcerosa péptica', pontos: 1 },
    { id: 'hep1', tipo: 'check', label: 'Hepatopatia leve (hepatite crônica ou cirrose sem hipertensão portal)', pontos: 1 },
    { id: 'dm1', tipo: 'check', label: 'Diabetes sem lesão de órgão-alvo (excluídos os tratados só com dieta)', pontos: 1 },
    { tipo: 'titulo', label: '2 pontos' },
    { id: 'hemi', tipo: 'check', label: 'Hemiplegia', pontos: 2 },
    { id: 'renal', tipo: 'check', label: 'Doença renal moderada a grave (creatinina > 3 mg/dL, diálise, transplante, uremia)', pontos: 2 },
    { id: 'dm2', tipo: 'check', label: 'Diabetes com lesão de órgão-alvo (retinopatia, nefropatia, neuropatia)', pontos: 2 },
    { id: 'tum', tipo: 'check', label: 'Tumor sólido sem metástase (nos últimos 5 anos)', pontos: 2 },
    { id: 'leu', tipo: 'check', label: 'Leucemia (aguda ou crônica)', pontos: 2 },
    { id: 'lin', tipo: 'check', label: 'Linfoma', pontos: 2 },
    { tipo: 'titulo', label: '3 pontos' },
    { id: 'hep3', tipo: 'check', label: 'Hepatopatia moderada a grave (cirrose com hipertensão portal ± sangramento varicoso)', pontos: 3 },
    { tipo: 'titulo', label: '6 pontos' },
    { id: 'meta', tipo: 'check', label: 'Tumor sólido metastático', pontos: 6 },
    { id: 'aids', tipo: 'check', label: 'AIDS (não apenas HIV positivo)', pontos: 6 }
  ],
  calcular: function (v) {
    var p = { iam: 1, icc: 1, dvp: 1, avc: 1, dem: 1, dpoc: 1, dtc: 1, ulc: 1, hep1: 1, dm1: 1, hemi: 2, renal: 2, dm2: 2, tum: 2, leu: 2, lin: 2, hep3: 3, meta: 6, aids: 6 };
    var sel = {}; Object.keys(p).forEach(function (k) { sel[k] = !!v[k]; });
    if (sel.hep3) sel.hep1 = false;
    if (sel.dm2) sel.dm1 = false;
    if (sel.meta) sel.tum = false;
    var cci = 0; Object.keys(p).forEach(function (k) { if (sel[k]) cci += p[k]; });
    var id = v.idade, ip = id == null ? 0 : id >= 80 ? 4 : id >= 70 ? 3 : id >= 60 ? 2 : id >= 50 ? 1 : 0;
    var tot = cci + ip;
    var sob = Math.pow(0.983, Math.exp(0.9 * tot)) * 100;
    return { valor: tot, unidade: 'pontos', titulo: 'Sobrevida estimada em 10 anos: ' + NB.fmt(sob, 0) + '%',
      detalhe: 'Comorbidades: ' + cci + ' ponto(s)' + (id == null ? ' (idade não informada — sem ajuste)' : '; idade: +' + ip + ' (50–59 = 1, 60–69 = 2, 70–79 = 3, ≥ 80 = 4)') + '.' };
  }
});

NB.add({
  id: 'imc', nome: 'IMC (Índice de Massa Corporal)', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'índice de massa corporal BMI body mass index obesidade peso altura',
  descricao: 'Peso (kg) ÷ altura² (m²), com a classificação da OMS para adultos.',
  ref: 'World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894, 2000.',
  itens: [
    { id: 'peso', tipo: 'numero', label: 'Peso', unidade: 'kg', min: 1, max: 400, passo: 0.1 },
    { id: 'alt', tipo: 'numero', label: 'Altura', unidade: 'cm', min: 50, max: 250, passo: 1 }
  ],
  calcular: function (v) {
    if (!v.peso || !v.alt) return { valor: '—', incompleto: 'Informe peso e altura' };
    var m = v.alt / 100, imc = v.peso / (m * m);
    var c = imc < 18.5 ? 'Baixo peso' : imc < 25 ? 'Peso normal' : imc < 30 ? 'Sobrepeso' : imc < 35 ? 'Obesidade grau I' : imc < 40 ? 'Obesidade grau II' : 'Obesidade grau III';
    var linhas = [['< 18,5', 'Baixo peso', imc < 18.5], ['18,5–24,9', 'Peso normal', imc >= 18.5 && imc < 25], ['25,0–29,9', 'Sobrepeso', imc >= 25 && imc < 30], ['30,0–34,9', 'Obesidade grau I', imc >= 30 && imc < 35], ['35,0–39,9', 'Obesidade grau II', imc >= 35 && imc < 40], ['≥ 40', 'Obesidade grau III', imc >= 40]]
      .map(function (r) { return { cols: [r[0], r[1]], destaque: r[2] }; });
    return { valor: NB.fmt(imc, 1), unidade: 'kg/m²', titulo: c,
      detalhe: 'Peso correspondente ao IMC normal para ' + v.alt + ' cm: ' + NB.fmt(18.5 * m * m, 1) + '–' + NB.fmt(24.9 * m * m, 1) + ' kg.',
      html: NB.tabela(['IMC (kg/m²)', 'Classificação (OMS)'], linhas) };
  }
});

})();
