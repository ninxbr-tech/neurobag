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

})();
