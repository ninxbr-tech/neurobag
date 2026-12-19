/* NeuroBag — Calculadoras: AVC e neurovascular
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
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

NB.add({
    id: 'nihss', nome: 'NIHSS', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'mrankin', nome: 'Escala de Rankin modificada (mRS)', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'abcd2', nome: 'ABCD²', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'cha2ds2vasc', nome: 'CHA₂DS₂-VASc', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'hasbled', nome: 'HAS-BLED', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'ich', nome: 'ICH Score', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'hunthess', nome: 'Hunt-Hess', grupo: 'AVC e neurovascular',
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
});

NB.add({
    id: 'fisher-mod', nome: 'Fisher modificada', grupo: 'AVC e neurovascular',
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
});

NB.add({
  id: 'fast-ed', nome: 'FAST-ED', grupo: 'AVC e neurovascular',
  sinonimos: 'Field Assessment Stroke Triage for Emergency Destination oclusão de grande vaso LVO pré-hospitalar',
  descricao: 'Field Assessment Stroke Triage for Emergency Destination — identifica provável oclusão de grande vaso (OGV) no atendimento pré-hospitalar (0–9).',
  ref: 'Lima FO et al. Stroke 2016;47:1997-2002.',
  itens: [
    { label: 'Paralisia facial', opcoes: [['Normal ou mínima assimetria', 0], ['Presente', 1]] },
    { label: 'Fraqueza do braço', opcoes: [['Sem queda', 0], ['Queda ou algum esforço contra a gravidade', 1], ['Nenhum esforço contra a gravidade ou sem movimento', 2]] },
    { label: 'Alteração da fala', opcoes: [['Ausente', 0], ['Leve a moderada', 1], ['Grave, afasia global ou mutismo', 2]] },
    { label: 'Desvio do olhar', opcoes: [['Ausente', 0], ['Parcial', 1], ['Desvio forçado', 2]] },
    { label: 'Negação / negligência', opcoes: [['Ausente', 0], ['Extinção à estimulação simultânea em uma modalidade', 1], ['Não reconhece a própria mão ou orienta-se apenas para um lado', 2]] }
  ],
  interpretar: function (t) {
    return t >= 4 ? { titulo: 'Alta probabilidade de oclusão de grande vaso', detalhe: 'FAST-ED ≥ 4 — considerar centro com trombectomia' }
      : { titulo: 'Baixa probabilidade de oclusão de grande vaso', detalhe: 'FAST-ED < 4' };
  }
});

NB.add({
  id: 'rope', nome: 'RoPE Score', grupo: 'AVC e neurovascular',
  sinonimos: 'Risk of Paradoxical Embolism forame oval patente FOP PFO',
  descricao: 'Risk of Paradoxical Embolism — estima a probabilidade de o forame oval patente (FOP) ser causal em AVC criptogênico (0–10).',
  ref: 'Kent DM et al. Neurology 2013;81:619-25.',
  itens: [
    { tipo: 'check', label: 'Sem história de hipertensão', pontos: 1 },
    { tipo: 'check', label: 'Sem história de diabetes', pontos: 1 },
    { tipo: 'check', label: 'Sem história de AVC ou AIT', pontos: 1 },
    { tipo: 'check', label: 'Não tabagista', pontos: 1 },
    { tipo: 'check', label: 'Infarto cortical na imagem', pontos: 1 },
    { label: 'Idade', opcoes: [['18–29 anos', 5], ['30–39 anos', 4], ['40–49 anos', 3], ['50–59 anos', 2], ['60–69 anos', 1], ['≥ 70 anos', 0]] }
  ],
  interpretar: function (t) {
    var paf = { 0: '0%', 1: '0%', 2: '0%', 3: '0%', 4: '38%', 5: '34%', 6: '62%', 7: '72%', 8: '84%', 9: '88%', 10: '88%' };
    return { titulo: 'Fração atribuível ao FOP ≈ ' + paf[t], detalhe: t >= 7 ? 'RoPE ≥ 7 — FOP provavelmente causal (considerar fechamento, conforme PASCAL/diretrizes)' : 'RoPE ' + t + ' — FOP menos provavelmente causal' };
  }
});

NB.add({
  id: 'hints', nome: 'HINTS (+ audição)', grupo: 'AVC e neurovascular',
  sinonimos: 'síndrome vestibular aguda vertigem head impulse nystagmus skew INFARCT HINTS plus',
  descricao: 'Exame à beira do leito para diferenciar AVC (central) de neurite vestibular (periférica) na síndrome vestibular aguda com nistagmo espontâneo.',
  ref: 'Kattah JC et al. Stroke 2009;40:3504-10. Newman-Toker DE et al. Acad Emerg Med 2013;20:986-96 (HINTS plus).',
  ocultarPontos: true,
  itens: [
    { tipo: 'titulo', label: 'Aplicável apenas a síndrome vestibular aguda contínua com nistagmo presente.' },
    { id: 'hi', label: 'Head Impulse (teste do impulso cefálico)', opcoes: [['Anormal (sacada corretiva) — sugere periférico', 0], ['Normal bilateralmente — sugere central', 1]] },
    { id: 'ny', label: 'Nystagmus (nistagmo)', opcoes: [['Unidirecional, horizontal — sugere periférico', 0], ['Muda de direção com o olhar, vertical ou torsional puro — sugere central', 1]] },
    { id: 'ts', label: 'Test of Skew (desvio skew no cover test alternado)', opcoes: [['Ausente', 0], ['Presente — sugere central', 1]] },
    { id: 'au', label: 'HINTS plus — perda auditiva aguda nova (finger rub)', opcoes: [['Ausente', 0], ['Presente — sugere central (AICA)', 1]] }
  ],
  calcular: function (v) {
    if (v.hi == null || v.ny == null || v.ts == null) return { valor: '—', incompleto: 'Responda os três componentes do HINTS' };
    var c = [];
    if (v.hi) c.push('impulso cefálico normal');
    if (v.ny) c.push('nistagmo central');
    if (v.ts) c.push('skew presente');
    if (v.au) c.push('perda auditiva nova');
    return c.length ? { valor: 'Central', titulo: 'Padrão central — investigar AVC de fossa posterior', detalhe: 'Achados: ' + c.join(', ') + '. RM com difusão pode ser falso-negativa nas primeiras 24–48 h.' }
      : { valor: 'Periférico', titulo: 'Padrão periférico (benigno)', detalhe: 'Impulso anormal, nistagmo unidirecional, sem skew e sem perda auditiva nova.' };
  }
});

NB.add({
  id: 'rcvs2', nome: 'RCVS₂', grupo: 'AVC e neurovascular',
  sinonimos: 'síndrome de vasoconstrição cerebral reversível SVCR thunderclap',
  descricao: 'Diferencia a síndrome de vasoconstrição cerebral reversível (SVCR) de outras arteriopatias intracranianas, como a vasculite primária do SNC.',
  ref: 'Rocha EA et al. Neurology 2019;92:e639-e647.',
  itens: [
    { label: 'Cefaleia em trovoada (recorrente ou única)', opcoes: [['Ausente', 0], ['Presente', 5]] },
    { label: 'Envolvimento da artéria carótida intracraniana', opcoes: [['Não', 0], ['Sim', -2]] },
    { label: 'Gatilho vasoconstritor (drogas, puerpério, ISRS, descongestionantes etc.)', opcoes: [['Ausente', 0], ['Presente', 3]] },
    { label: 'Sexo', opcoes: [['Masculino', 0], ['Feminino', 1]] },
    { label: 'Hemorragia subaracnoidea (de convexidade)', opcoes: [['Ausente', 0], ['Presente', 1]] }
  ],
  interpretar: function (t) {
    if (t >= 5) return { titulo: 'Diagnóstico de SVCR', detalhe: 'RCVS₂ ≥ 5 — sensibilidade 90%, especificidade 99%' };
    if (t <= 2) return { titulo: 'SVCR improvável', detalhe: 'RCVS₂ ≤ 2 — especificidade 100% para excluir SVCR' };
    return { titulo: 'Indeterminado', detalhe: 'RCVS₂ 3–4 — correlacionar com a evolução angiográfica' };
  }
});

NB.add({
  id: 'abc2', nome: 'Volume do hematoma (ABC/2)', grupo: 'AVC e neurovascular',
  sinonimos: 'ABC/2 volume hemorragia intracerebral hematoma Kothari',
  descricao: 'Estimativa do volume da hemorragia intracerebral na TC: A × B × C ÷ 2 (cm → mL).',
  ref: 'Kothari RU et al. Stroke 1996;27:1304-5. Volume ≥ 30 mL pontua no ICH Score (Hemphill JC 3rd et al. Stroke 2001;32:891-7).',
  itens: [
    { id: 'a', tipo: 'numero', label: 'A — maior diâmetro do hematoma (no corte de maior área)', unidade: 'cm', min: 0, max: 20, passo: 0.1 },
    { id: 'b', tipo: 'numero', label: 'B — maior diâmetro perpendicular a A, no mesmo corte', unidade: 'cm', min: 0, max: 20, passo: 0.1 },
    { id: 'modo', tipo: 'select', label: 'Como obter C (extensão craniocaudal)', opcoes: [['Contar cortes', 'cortes'], ['Informar C diretamente', 'direto']], padrao: 'cortes' },
    { id: 'c', tipo: 'numero', label: 'C — extensão craniocaudal', unidade: 'cm', min: 0, max: 20, passo: 0.1, mostrarSe: function (v) { return v.modo === 'direto'; } },
    { id: 'esp', tipo: 'numero', label: 'Espessura do corte', unidade: 'mm', min: 1, max: 10, passo: 0.5, padrao: 5, mostrarSe: function (v) { return v.modo !== 'direto'; } },
    { id: 'n1', tipo: 'numero', label: 'Cortes com área ≥ 75% da maior área (contam 1)', unidade: 'cortes', min: 0, max: 60, passo: 1, mostrarSe: function (v) { return v.modo !== 'direto'; } },
    { id: 'n2', tipo: 'numero', label: 'Cortes com área entre 25% e 75% (contam 0,5)', unidade: 'cortes', min: 0, max: 60, passo: 1, padrao: 0, mostrarSe: function (v) { return v.modo !== 'direto'; } }
  ],
  calcular: function (v) {
    var c;
    if (v.modo === 'direto') c = v.c;
    else if (v.n1 != null && v.esp) c = (v.n1 + 0.5 * (v.n2 || 0)) * v.esp / 10;
    if (!v.a || !v.b || !c) return { valor: '—', incompleto: 'Informe A, B e C' };
    var vol = v.a * v.b * c / 2;
    var tit = vol >= 60 ? 'Hematoma volumoso (≥ 60 mL)' : vol >= 30 ? 'Volume ≥ 30 mL' : 'Volume < 30 mL';
    return { valor: NB.fmt(vol, 1), unidade: 'mL', titulo: tit,
      detalhe: 'A ' + NB.fmt(v.a, 1) + ' × B ' + NB.fmt(v.b, 1) + ' × C ' + NB.fmt(c, 1) + ' cm ÷ 2. Volume ≥ 30 mL soma 1 ponto no ICH Score. Cortes com menos de 25% da maior área não são contados. A fórmula tende a superestimar hematomas irregulares (p. ex., associados a anticoagulação).' };
  }
});

})();
