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


  /* PREVENT (AHA) — modelo base. Coeficientes: Khan SS et al. Circulation 2024;149:430-49, Tabela suplementar S12.
     Conferidos com o exemplo do artigo (mulher de 50 anos: 10 anos 5,4/3,6/2,5%; 30 anos 31/20/19%). */
  var COEF = {
    'F10ascvd': [-3.819975, 0.719883, 0.0, 0.1176967, -0.151185, -0.0835358, 0.3592852, 0.8348585, 0.4831078, 0.4864619, 0.0397779, 0.2265309, -0.0592374, -0.0395762, 0.0844423, -0.0567839, 0.0325692, -0.1035985, -0.2417542, -0.0791142, -0.1671492, 0.0, 0.0, 0.0],
    'M10ascvd': [-3.500655, 0.7099847, 0.0, 0.1658663, -0.1144285, -0.2837212, 0.3239977, 0.7189597, 0.3956973, 0.3690075, 0.0203619, 0.2036522, -0.0865581, -0.0322916, 0.114563, -0.0300005, 0.0232747, -0.0927024, -0.2018525, -0.0970527, -0.1217081, 0.0, 0.0, 0.0],
    'F30ascvd': [-1.974074, 0.4669202, -0.0893118, 0.1256901, -0.1542255, -0.0018093, 0.322949, 0.6296707, 0.268292, 0.100106, 0.0499663, 0.1875292, 0.0152476, -0.0276123, 0.0736147, -0.0521962, 0.0316918, -0.1046101, -0.2727793, -0.1530907, -0.1299149, 0.0, 0.0, 0.0],
    'M30ascvd': [-1.736444, 0.3994099, -0.0937484, 0.1744643, -0.120203, -0.0665117, 0.2753037, 0.4790257, 0.1782635, -0.0218789, 0.0602553, 0.1421182, 0.0135996, -0.0218265, 0.1013148, -0.0312619, 0.020673, -0.0920935, -0.2159947, -0.1548811, -0.0712547, 0.0, 0.0, 0.0],
    'F10cvd': [-3.307728, 0.7939329, 0.0, 0.0305239, -0.1606857, -0.2394003, 0.3600781, 0.8667604, 0.5360739, 0.6045917, 0.0433769, 0.3151672, -0.1477655, -0.0663612, 0.1197879, -0.0819715, 0.0306769, -0.0946348, -0.27057, -0.078715, -0.1637806, 0.0, 0.0, 0.0],
    'M10cvd': [-3.031168, 0.7688528, 0.0, 0.0736174, -0.0954431, -0.4347345, 0.3362658, 0.7692857, 0.4386871, 0.5378979, 0.0164827, 0.288879, -0.1337349, -0.0475924, 0.150273, -0.0517874, 0.0191169, -0.1049477, -0.2251948, -0.0895067, -0.1543702, 0.0, 0.0, 0.0],
    'F30cvd': [-1.318827, 0.5503079, -0.0928369, 0.0409794, -0.1663306, -0.1628654, 0.3299505, 0.6793894, 0.3196112, 0.1857101, 0.0553528, 0.2894, -0.075688, -0.056367, 0.1071019, -0.0751438, 0.0301786, -0.0998776, -0.3206166, -0.1607862, -0.1450788, 0.0, 0.0, 0.0],
    'M30cvd': [-1.148204, 0.4627309, -0.0984281, 0.0836088, -0.1029824, -0.2140352, 0.2904325, 0.5331276, 0.2141914, 0.1155556, 0.0603775, 0.232714, -0.0272112, -0.0384488, 0.134192, -0.0511759, 0.0165865, -0.1101437, -0.2585943, -0.1566406, -0.1166776, 0.0, 0.0, 0.0],
    'F10hf': [-4.310409, 0.8998235, 0.0, 0.0, 0.0, -0.4559771, 0.3576505, 1.038346, 0.583916, 0.7451638, 0.0557087, 0.3534442, 0.0, -0.0981511, 0.0, 0.0, 0.0, -0.0946663, -0.3581041, -0.1159453, -0.1884289, -0.0072294, 0.2997706, -0.003878],
    'M10hf': [-3.946391, 0.8972642, 0.0, 0.0, 0.0, -0.6811466, 0.3634461, 0.923776, 0.5023736, 0.6926917, 0.0251827, 0.2980922, 0.0, -0.0497731, 0.0, 0.0, 0.0, -0.1289201, -0.3040924, -0.1401688, -0.1797778, -0.0485841, 0.3726929, 0.0068126],
    'F30hf': [-2.205379, 0.6254374, -0.0983038, 0.0, 0.0, -0.3919241, 0.3142295, 0.8330787, 0.3438651, 0.2981642, 0.0667159, 0.333921, 0.0, -0.0893177, 0.0, 0.0, 0.0, -0.0974299, -0.404855, -0.1982991, -0.1564215, 0.0594874, 0.2525536, -0.0035619],
    'M30hf': [-1.95751, 0.5681541, -0.1048388, 0.0, 0.0, -0.4761564, 0.30324, 0.6840338, 0.2656273, 0.2541805, 0.0638923, 0.2583631, 0.0, -0.0391938, 0.0, 0.0, 0.0, -0.1269124, -0.3273572, -0.2043019, -0.1342618, 0.0833107, 0.26999, -0.0182831]
  };
  // ordem: k, age, age2, nhdl, hdl, sbpL, sbpH, dm, smk, egfrL, egfrH, htn, stat, htnSbp, statNhdl, ageNhdl, ageHdl, ageSbp, ageDm, ageSmk, ageEgfr, bmiL, bmiH, ageBmi

  function prevent(c, x) {
    var a = (x.age - 55) / 10, nh = (x.tc - x.hdl) * 0.02586 - 3.5, hd = (x.hdl * 0.02586 - 1.3) / 0.3;
    var sL = (Math.min(x.sbp, 110) - 110) / 20, sH = (Math.max(x.sbp, 110) - 130) / 20;
    var eL = (Math.min(x.egfr, 60) - 60) / -15, eH = (Math.max(x.egfr, 60) - 90) / -15;
    var bL = (Math.min(x.bmi, 30) - 25) / 5, bH = (Math.max(x.bmi, 30) - 30) / 5;
    var dm = x.dm ? 1 : 0, sm = x.smk ? 1 : 0, ht = x.htn ? 1 : 0, st = x.stat ? 1 : 0;
    var t = [1, a, a * a, nh, hd, sL, sH, dm, sm, eL, eH, ht, st, ht * sH, st * nh, a * nh, a * hd, a * sH, a * dm, a * sm, a * eL, bL, bH, a * bH];
    var lo = 0; for (var i = 0; i < t.length; i++) lo += c[i] * t[i];
    return 100 * Math.exp(lo) / (1 + Math.exp(lo));
  }

NB.add({
  id: 'prevent', nome: 'PREVENT (AHA)', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'Predicting Risk of cardiovascular disease EVENTs risco cardiovascular AHA ASCVD insuficiência cardíaca 10 anos 30 anos',
  descricao: 'Equações PREVENT da American Heart Association (modelo base): risco em 10 e 30 anos de DCV total, DCV aterosclerótica (ASCVD) e insuficiência cardíaca, para adultos de 30–79 anos sem DCV conhecida.',
  ref: 'Khan SS et al. Development and Validation of the AHA PREVENT Equations. Circulation 2024;149:430-49 (doi:10.1161/CIRCULATIONAHA.123.067626). Calculadora oficial: professional.heart.org/prevent. Não inclui os modelos ampliados (UACR, HbA1c, índice de privação social).',
  itens: [
    { id: 'sexo', tipo: 'select', label: 'Sexo', opcoes: [['Feminino', 'F'], ['Masculino', 'M']], padrao: 'F' },
    { id: 'age', tipo: 'numero', label: 'Idade', unidade: 'anos (30–79)', min: 30, max: 79, passo: 1 },
    { id: 'tc', tipo: 'numero', label: 'Colesterol total', unidade: 'mg/dL (130–320)', min: 130, max: 320, passo: 1 },
    { id: 'hdl', tipo: 'numero', label: 'HDL-colesterol', unidade: 'mg/dL (20–100)', min: 20, max: 100, passo: 1 },
    { id: 'sbp', tipo: 'numero', label: 'Pressão arterial sistólica', unidade: 'mmHg (90–200)', min: 90, max: 200, passo: 1 },
    { id: 'bmi', tipo: 'numero', label: 'IMC', unidade: 'kg/m² (18,5–39,9)', min: 18.5, max: 39.9, passo: 0.1 },
    { id: 'egfr', tipo: 'numero', label: 'TFG estimada', unidade: 'mL/min/1,73 m² (15–140)', min: 15, max: 140, passo: 1 },
    { id: 'dm', tipo: 'check', label: 'Diabetes' },
    { id: 'smk', tipo: 'check', label: 'Tabagismo atual' },
    { id: 'htn', tipo: 'check', label: 'Em uso de anti-hipertensivo' },
    { id: 'stat', tipo: 'check', label: 'Em uso de estatina' }
  ],
  calcular: function (v) {
    var lim = { age: [30, 79, 'Idade'], tc: [130, 320, 'Colesterol total'], hdl: [20, 100, 'HDL'], sbp: [90, 200, 'PAS'], bmi: [18.5, 39.9, 'IMC'], egfr: [15, 140, 'TFG'] };
    var falta = [], fora = [];
    Object.keys(lim).forEach(function (k) {
      if (v[k] == null) falta.push(lim[k][2]);
      else if (v[k] < lim[k][0] || v[k] > lim[k][1]) fora.push(lim[k][2] + ' (' + NB.fmt(lim[k][0], 1) + '–' + NB.fmt(lim[k][1], 1) + ')');
    });
    if (falta.length) return { valor: '—', incompleto: 'Preencha: ' + falta.join(', ') };
    if (fora.length) return { valor: '—', incompleto: 'Fora da faixa validada: ' + fora.join(', ') };
    var x = { age: v.age, tc: v.tc, hdl: v.hdl, sbp: v.sbp, bmi: v.bmi, egfr: v.egfr, dm: v.dm, smk: v.smk, htn: v.htn, stat: v.stat };
    var s = v.sexo === 'M' ? 'M' : 'F', tem30 = v.age <= 59;
    function r(h, o) { return prevent(COEF[s + h + o], x); }
    function pc(n) { return NB.fmt(n, 1) + '%'; }
    var cvd10 = r('10', 'cvd');
    var linhas = [['DCV total', 'cvd'], ['DCV aterosclerótica (ASCVD)', 'ascvd'], ['Insuficiência cardíaca', 'hf']].map(function (o, i) {
      return { cols: [o[0], pc(r('10', o[1])), tem30 ? pc(r('30', o[1])) : '—'], destaque: i === 0 };
    });
    return { valor: NB.fmt(cvd10, 1), unidade: '% em 10 anos (DCV total)', titulo: 'Risco de DCV total em 10 anos: ' + pc(cvd10),
      detalhe: (tem30 ? '' : 'O risco em 30 anos só é estimado para idades de 30–59 anos. ') + 'A diretriz AHA/ACC 2025 de hipertensão usa risco PREVENT de DCV em 10 anos ≥ 7,5% para indicar tratamento farmacológico no estágio 1.',
      html: NB.tabela(['Desfecho', '10 anos', '30 anos'], linhas) };
  }
});

NB.add({
  id: 'cockcroft', nome: 'Clearance de creatinina (Cockcroft-Gault)', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'Creatinine Clearance Cockcroft-Gault ClCr função renal ajuste de dose',
  descricao: 'ClCr = (140 − idade) × peso ÷ (72 × creatinina) × 0,85 se mulher. Calcula com peso real, ideal e ajustado.',
  ref: 'Cockcroft DW, Gault MH. Nephron 1976;16:31-41. Peso ideal: Devine BJ. Drug Intell Clin Pharm 1974;8:650-5. Peso ajustado = ideal + 0,4 × (real − ideal).',
  itens: [
    { id: 'sexo', tipo: 'select', label: 'Sexo', opcoes: [['Masculino', 'M'], ['Feminino', 'F']], padrao: 'M' },
    { id: 'idade', tipo: 'numero', label: 'Idade', unidade: 'anos', min: 18, max: 120, passo: 1 },
    { id: 'peso', tipo: 'numero', label: 'Peso', unidade: 'kg', min: 20, max: 300, passo: 0.1 },
    { id: 'alt', tipo: 'numero', label: 'Altura (para peso ideal e ajustado)', unidade: 'cm', min: 100, max: 230, passo: 1 },
    { id: 'cr', tipo: 'numero', label: 'Creatinina sérica', unidade: 'mg/dL', min: 0.1, max: 20, passo: 0.01 }
  ],
  calcular: function (v) {
    if (!v.idade || !v.peso || !v.cr) return { valor: '—', incompleto: 'Informe idade, peso e creatinina' };
    var f = v.sexo === 'F' ? 0.85 : 1;
    function cg(p) { return (140 - v.idade) * p / (72 * v.cr) * f; }
    var real = cg(v.peso), linhas = [{ cols: ['Peso real', NB.fmt(v.peso, 1) + ' kg', NB.fmt(real, 0) + ' mL/min'] }];
    var sug = real, base = 'peso real', imc = null;
    if (v.alt) {
      var ideal = (v.sexo === 'F' ? 45.5 : 50) + 2.3 * (v.alt / 2.54 - 60);
      var aj = ideal + 0.4 * (v.peso - ideal);
      imc = v.peso / Math.pow(v.alt / 100, 2);
      linhas.push({ cols: ['Peso ideal', NB.fmt(ideal, 1) + ' kg', NB.fmt(cg(ideal), 0) + ' mL/min'] });
      linhas.push({ cols: ['Peso ajustado', NB.fmt(aj, 1) + ' kg', NB.fmt(cg(aj), 0) + ' mL/min'] });
      if (imc >= 25) { sug = cg(aj); base = 'peso ajustado (IMC ≥ 25)'; linhas[2].destaque = true; }
      else if (imc >= 18.5) { sug = cg(Math.min(ideal, v.peso)); base = 'menor entre peso ideal e real (IMC normal)'; linhas[v.peso < ideal ? 0 : 1].destaque = true; }
      else { linhas[0].destaque = true; base = 'peso real (IMC < 18,5)'; }
    } else linhas[0].destaque = true;
    return { valor: NB.fmt(sug, 0), unidade: 'mL/min', titulo: 'ClCr estimado: ' + NB.fmt(sug, 0) + ' mL/min',
      detalhe: 'Baseado no ' + base + (imc ? '; IMC ' + NB.fmt(imc, 1) + ' kg/m²' : '; informe a altura para peso ideal e ajustado') + '. Não há consenso sobre qual peso usar; siga a recomendação da bula ou do protocolo do fármaco. Pouco confiável com creatinina instável, extremos de massa muscular ou insuficiência renal aguda.',
      html: NB.tabela(['Peso usado', 'Peso', 'ClCr'], linhas) };
  }
});

NB.add({
  id: 'child-pugh', nome: 'Child-Pugh', grupo: 'Clínica e distúrbios metabólicos',
  sinonimos: 'Child-Pugh Turcotte cirrose hepatopatia classe A B C',
  descricao: 'Gravidade da cirrose e prognóstico (5–15 pontos; classes A, B e C).',
  ref: 'Child CG, Turcotte JG. Major Probl Clin Surg 1964;1:1-85. Pugh RN et al. Br J Surg 1973;60:646-9.',
  itens: [
    { label: 'Bilirrubina total', opcoes: [['< 2 mg/dL', 1], ['2–3 mg/dL', 2], ['> 3 mg/dL', 3]] },
    { label: 'Albumina', opcoes: [['> 3,5 g/dL', 1], ['2,8–3,5 g/dL', 2], ['< 2,8 g/dL', 3]] },
    { label: 'INR', opcoes: [['< 1,7', 1], ['1,7–2,3', 2], ['> 2,3', 3]] },
    { label: 'Ascite', opcoes: [['Ausente', 1], ['Leve (ou controlada com diurético)', 2], ['Moderada a grave (ou refratária)', 3]] },
    { label: 'Encefalopatia hepática', opcoes: [['Ausente', 1], ['Grau I–II (ou controlada com medicação)', 2], ['Grau III–IV (ou refratária)', 3]] }
  ],
  interpretar: function (t) {
    var c = t <= 6 ? 'A' : t <= 9 ? 'B' : 'C';
    var d = { A: 'Doença bem compensada', B: 'Comprometimento funcional significativo', C: 'Doença descompensada' }[c];
    return { titulo: 'Child-Pugh classe ' + c, detalhe: d + '. Classes: A 5–6, B 7–9, C 10–15 pontos. Para priorização de transplante, preferir MELD.' };
  }
});

})();
