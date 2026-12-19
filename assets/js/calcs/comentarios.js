/* NeuroBag — Comentários clínicos dos resultados das calculadoras
   NB.comentar('<id>', function (r, v, n) { ... })
     r = resultado (titulo, detalhe, valor...), v = valores dos itens, n = valor numérico do resultado.
   Aparece abaixo do resultado apenas quando todos os itens estão preenchidos.
   Texto breve: significado do resultado e implicação prática. Sem doses. */
(function () {
  var C = NB.comentar;
  function tem(r, s) { return (r.titulo || '').indexOf(s) !== -1; }

  /* ---------- AVC e neurovascular ---------- */
  C('nihss', function (r, v, n) {
    var base = n === 0 ? 'Sem déficit mensurável. O NIHSS subestima déficits da circulação posterior (vertigem, ataxia de marcha, disfagia): escore 0 não exclui AVC.'
      : n <= 4 ? 'AVC leve. Se o déficit for incapacitante (p. ex., afasia, hemianopsia, déficit motor que impede atividades), a trombólise está indicada dentro da janela; em AVC menor não incapacitante, a dupla antiagregação de curta duração é alternativa. Escore baixo não exclui oclusão de grande vaso.'
      : n <= 15 ? 'AVC moderado. A probabilidade de oclusão de grande vaso aumenta com o escore (especialmente ≥ 6): avaliar trombólise e realizar angio-TC para indicação de trombectomia.'
      : 'AVC grave: alta probabilidade de oclusão proximal — priorizar angio-TC e avaliação para trombectomia. Maior risco de transformação hemorrágica, edema e broncoaspiração (rastreio de disfagia antes da dieta).';
    return base + ' Aumento ≥ 4 pontos na reavaliação indica deterioração neurológica.';
  });
  C('mrankin', function (r, v, n) {
    return n <= 1 ? 'Sem incapacidade significativa. mRS 0–1 corresponde ao "desfecho excelente" nos ensaios de AVC.'
      : n === 2 ? 'Independente para o autocuidado. mRS 0–2 define independência funcional (desfecho favorável nos ensaios).'
      : n === 3 ? 'Dependência moderada: precisa de ajuda ou supervisão em algumas atividades, mas anda sem auxílio. Planejar reabilitação e suporte domiciliar.'
      : n <= 5 ? 'Dependência importante para marcha e autocuidado: necessita de cuidador; priorizar reabilitação e prevenção de complicações (lesão por pressão, trombose venosa, broncoaspiração).'
      : 'Óbito.';
  });
  C('abcd2', function (r, v, n) {
    return n <= 3 ? 'Risco precoce menor, mas o ABCD² isolado não dispensa investigação urgente: AIT com estenose carotídea, fibrilação atrial ou lesão na difusão é de alto risco qualquer que seja o escore.'
      : 'Risco precoce elevado: investigação no mesmo dia (imagem cerebral e vascular, ECG/monitorização) e início imediato da prevenção secundária. Sem indicação de anticoagulação, considerar dupla antiagregação de curta duração.';
  });
  C('cha2ds2vasc', function (r, v, n) {
    var s = n - (v.q6 ? 1 : 0);
    return (v.q6 ? 'Em mulheres, o sexo modifica o risco, mas não é fator isolado: a conduta segue o escore sem esse ponto. ' : '') + (s === 0 ? 'Baixo risco embólico: anticoagulação não recomendada.'
      : s === 1 ? 'Risco intermediário: considerar anticoagulação oral (DOAC preferível à varfarina), ponderando risco de sangramento e preferência do paciente.'
      : 'Anticoagulação oral indicada, preferencialmente com DOAC (exceto prótese valvar mecânica ou estenose mitral moderada a grave). Antiagregante não substitui a anticoagulação.')
      + ' CHA₂DS₂-VA (sem o critério sexo) = ' + s + '.';
  });
  C('hasbled', function (r, v, n) {
    return n <= 2 ? 'Risco hemorrágico não elevado. Reavaliar periodicamente e corrigir fatores modificáveis.'
      : 'Alto risco de sangramento: corrigir fatores modificáveis (PA, álcool, AINE ou antiagregante desnecessário, INR lábil) e acompanhar mais de perto. Não é motivo, por si só, para suspender anticoagulação indicada.';
  });
  C('ich', function (r, v, n) {
    return 'Estimativa de mortalidade em 30 dias da coorte original. Não deve ser usado isoladamente para limitar o suporte: ordens precoces de não reanimar pioram o desfecho. Recomenda-se tratamento pleno inicial e reavaliação prognóstica após 24–48 h.';
  });
  C('hunthess', function (r, v, n) {
    return n <= 2 ? 'Bom grau clínico: tratamento precoce do aneurisma (embolização ou clipagem) e prognóstico relativamente favorável.'
      : n === 3 ? 'Grau intermediário: tratamento precoce do aneurisma, UTI neurológica e vigilância de hidrocefalia, ressangramento e isquemia tardia.'
      : 'Alto grau: pior prognóstico. Investigar hidrocefalia (derivação ventricular pode melhorar o grau clínico) e reavaliar após estabilização; parte dos pacientes ainda tem boa recuperação.';
  });
  C('fisher-mod', function (r, v, n) {
    return n <= 1 ? 'Menor risco de vasoespasmo e isquemia cerebral tardia; manter vigilância neurológica habitual.'
      : 'Risco aumentado de vasoespasmo e isquemia cerebral tardia (pico entre o 3º e o 14º dia): exame neurológico seriado, Doppler transcraniano, euvolemia e nimodipino.';
  });
  C('fast-ed', function (r, v, n) {
    return n >= 4 ? 'Provável oclusão de grande vaso: considerar transporte direto para centro com trombectomia, conforme protocolo regional, sem atrasar a trombólise indicada. Confirmar com angio-TC.'
      : 'Oclusão de grande vaso menos provável, mas não excluída: encaminhar ao centro de AVC mais próximo e realizar angio-TC conforme protocolo.';
  });
  C('rope', function (r, v, n) {
    return n >= 7 ? 'FOP provavelmente relacionado ao AVC. Em AVC criptogênico (18–60 anos) após investigação completa, o fechamento percutâneo reduz recorrência; a classificação PASCAL (RoPE + shunt grande ou aneurisma de septo) refina a indicação.'
      : 'Menor probabilidade de o FOP ser causal: rever outras etiologias. Fechamento apenas em casos selecionados (shunt grande ou aneurisma de septo interatrial), discutido com a equipe.';
  });
  C('hints', function (r, v, n) {
    return r.valor === 'Central' ? 'Tratar como AVC de fossa posterior até prova em contrário: RM com difusão (pode ser normal nas primeiras 48 h) e avaliação vascular. O HINTS é mais acurado que a RM precoce quando feito por examinador treinado.'
      : 'Padrão compatível com neurite vestibular. Só é válido com todos os componentes periféricos, em síndrome vestibular aguda contínua com nistagmo. Instabilidade grave da marcha (não anda sem apoio) sugere causa central.';
  });
  C('rcvs2', function (r, v, n) {
    return n >= 5 ? 'Compatível com SVCR: suspender vasoconstritores, controlar a dor e a PA, evitar corticoide (associado a pior evolução). Confirmar a reversibilidade com angiografia de controle em cerca de 3 meses.'
      : n <= 2 ? 'SVCR improvável: considerar vasculite primária do SNC e outras arteriopatias (aterosclerose intracraniana, dissecção). LCR e imagem de parede vascular ajudam na investigação.'
      : 'Indeterminado: acompanhar a evolução clínica e angiográfica e completar a investigação (LCR, imagem de parede vascular).';
  });
  C('abc2', function (r, v, n) {
    return n >= 60 ? 'Hematoma volumoso: mortalidade elevada, sobretudo com rebaixamento de consciência. Discutir com a neurocirurgia e definir objetivos de cuidado após período inicial de tratamento pleno.'
      : n >= 30 ? 'Volume ≥ 30 mL: soma 1 ponto no ICH Score e associa-se a pior prognóstico. Controle pressórico, reversão de anticoagulação e TC de controle para expansão; hematoma cerebelar com compressão do tronco ou hidrocefalia tem indicação cirúrgica.'
      : 'Volume < 30 mL. A expansão do hematoma ocorre principalmente nas primeiras horas: controle pressórico, reversão de anticoagulação e nova TC se houver piora clínica.';
  });

  /* ---------- Emergência e UTI ---------- */
  C('glasgow', function (r, v, n) {
    return (n <= 8 ? 'Coma: alto risco de perda de proteção da via aérea (considerar intubação), TC de crânio urgente e avaliação neurocirúrgica.'
      : n <= 12 ? 'Rebaixamento moderado: TC de crânio urgente, monitorização e reavaliações frequentes.'
      : 'Rebaixamento leve ou ausente. No TCE leve, indicar TC por regras clínicas (p. ex., Canadian CT Head Rule); Glasgow 13–14 tem maior risco de lesão intracraniana.')
      + ' Registre os componentes (ex.: O3V4M6), não só o total; o componente motor é o mais prognóstico.';
  });
  C('four', function (r, v, n) {
    return n === 0 ? 'Sem resposta ocular e motora, sem reflexos de tronco e sem respiração espontânea: avaliar morte encefálica segundo protocolo, após excluir fatores de confusão (sedação, hipotermia, distúrbios metabólicos).'
      : n <= 7 ? 'Comprometimento grave, com mortalidade elevada. O FOUR avalia pacientes intubados e reflexos de tronco, ajudando a reconhecer herniação e síndrome do encarceramento (locked-in).'
      : n <= 12 ? 'Comprometimento moderado: monitorização neurológica seriada e investigação da causa do rebaixamento.'
      : 'Comprometimento leve ou ausente; manter reavaliações seriadas.';
  });
  C('cam-icu', function (r, v, n) {
    return r.valor === 'Positivo' ? 'Delirium presente: buscar e tratar causas (infecção, hipóxia, distúrbios metabólicos, dor, retenção urinária, abstinência, fármacos como benzodiazepínicos e anticolinérgicos). Medidas não farmacológicas (orientação, sono, mobilização precoce, óculos e aparelho auditivo); antipsicóticos apenas para agitação com risco.'
      : r.valor === 'N/A' ? 'Não avaliável em sedação profunda ou coma: reavaliar após redução da sedação.'
      : 'Sem delirium no momento. O delirium flutua: reavaliar ao menos uma vez por turno.';
  });
  C('west-haven', function (r, v, n) {
    return v.g === -1 ? 'Sem encefalopatia clínica. Se houver queixas cognitivas sutis ou acidentes, considerar encefalopatia mínima (testes psicométricos).'
      : v.g <= 1 ? 'Encefalopatia encoberta: compromete a qualidade de vida e a capacidade de dirigir. Pesquisar precipitantes e considerar tratamento com lactulose.'
      : v.g === 2 ? 'Encefalopatia manifesta: identificar e tratar o precipitante (infecção, sangramento digestivo, constipação, distúrbio hidroeletrolítico, sedativos) e iniciar lactulose; rifaximina na prevenção de recorrência.'
      : 'Encefalopatia grave: risco de broncoaspiração — UTI e proteção da via aérea. Tratar o precipitante e excluir outras causas de rebaixamento (hipoglicemia, lesão estrutural, crises não convulsivas).';
  });

  /* ---------- Cognição e funcionalidade ---------- */
  C('pfeffer', function (r, v, n) {
    return n >= 5 ? 'Prejuízo nas atividades instrumentais, sugerindo repercussão funcional: com déficit cognitivo, favorece demência em vez de comprometimento cognitivo leve. Excluir causas não cognitivas (motoras, visuais, humor).'
      : 'Atividades instrumentais preservadas. Com queixa e testes cognitivos alterados, o quadro é compatível com comprometimento cognitivo leve.';
  });
  C('katz', function (r, v, n) {
    return n === 0 ? 'Independente nas atividades básicas de vida diária; avaliar as instrumentais (Pfeffer) para detectar perdas iniciais.'
      : n <= 2 ? 'Dependência parcial nas atividades básicas: planejar ajuda dirigida (cuidador, adaptações do domicílio) e investigar causas tratáveis.'
      : 'Dependência importante: necessidade de cuidador regular, maior risco de institucionalização e mortalidade. Avaliar sobrecarga do cuidador e plano de cuidados.';
  });
  C('meem', function (r, v, n) {
    return tem(r, 'Dentro') ? 'Desempenho esperado para a escolaridade. O MEEM tem baixa sensibilidade para comprometimento leve, sobretudo em alta escolaridade: se a queixa persistir, aplicar MoCA ou ACE-R.'
      : 'Sugere comprometimento cognitivo, mas não é diagnóstico isolado. Avaliar funcionalidade (Pfeffer), humor, déficits sensoriais e causas reversíveis (B12, TSH, sífilis, neuroimagem); avaliação neuropsicológica se houver dúvida.';
  });
  C('ace-r', function (r, v, n) {
    return n <= 78 ? 'Sugere demência: confirmar com avaliação funcional e investigação etiológica. O perfil por domínio e o VLOM ajudam a diferenciar doença de Alzheimer (memória e orientação) de demência frontotemporal (fluência e linguagem).'
      : n < 88 ? 'Zona intermediária: possível comprometimento cognitivo leve, ou demência leve em alta escolaridade. Correlacionar com funcionalidade e repetir em 6–12 meses.'
      : 'Desempenho esperado. Com queixa progressiva, repetir em 12 meses ou solicitar avaliação neuropsicológica.';
  });
  C('meem-g', function (r, v, n) {
    return 'Indicado na demência moderada a grave, quando o MEEM tem efeito chão. Escores menores indicam maior gravidade; usar para acompanhar a progressão e planejar cuidados (comunicação, segurança, grau de assistência).';
  });
  C('ademec', function (r, v, n) {
    return 'Sem ponto de corte definido: interpretar o padrão por domínio. Alterações executivas desproporcionais às de memória sugerem disfunção frontal-subcortical (demência frontotemporal comportamental, doença vascular, parkinsonismos, demência com corpos de Lewy).';
  });
  C('bbrc', function (r, v, n) {
    return tem(r, 'Sugere') ? 'Alteração em subteste principal (aprendizado, memória tardia ou fluência) sugere comprometimento cognitivo; com prejuízo funcional, compatível com demência. Prosseguir com investigação etiológica.'
      : tem(r, 'não principais') ? 'Alterações isoladas em subtestes não principais têm menor valor diagnóstico: considerar déficits sensoriais, escolaridade e atenção; reavaliar no seguimento.'
      : 'Sem alterações nos subtestes realizados. A BBRC é pouco influenciada pela escolaridade, o que reforça o resultado normal.';
  });
  C('moca', function (r, v, n) {
    return n >= 26 ? 'Desempenho esperado. Com queixa progressiva, repetir no seguimento ou solicitar avaliação neuropsicológica.'
      : 'Abaixo do corte original: sensível para comprometimento cognitivo leve e demência leve. Na baixa escolaridade o corte 26 gera falsos positivos; interpretar com normas brasileiras, funcionalidade e humor.';
  });
  C('cdr', function (r, v, n) {
    return n === 0 ? 'Sem demência.'
      : n === 0.5 ? 'Comprometimento cognitivo leve ou demência muito leve: investigar causas tratáveis e acompanhar; nesta fase (CDR 0,5–1) pode-se considerar biomarcadores de Alzheimer para candidatos a terapias anti-amiloide.'
      : n === 1 ? 'Demência leve: comunicar o diagnóstico, planejar questões legais e financeiras, avaliar direção veicular e tratamento sintomático.'
      : n === 2 ? 'Demência moderada: precisa de supervisão fora de casa e de ajuda em atividades domésticas; atenção à segurança domiciliar, sintomas comportamentais e sobrecarga do cuidador.'
      : 'Demência grave: dependência para o autocuidado. Foco em conforto, nutrição, prevenção de complicações e cuidados paliativos.';
  });
  C('barthel', function (r, v, n) {
    return (n === 100 ? 'Independente nas atividades básicas (o Barthel não avalia as instrumentais).'
      : n >= 91 ? 'Dependência leve: em geral vive em casa com pouca ajuda.'
      : n >= 61 ? 'Dependência moderada: necessita de ajuda em algumas atividades; indicar reabilitação e adaptações.'
      : n >= 21 ? 'Dependência grave: necessita de cuidador na maior parte das atividades; planejar alta, suporte domiciliar ou institucional.'
      : 'Dependência total: cuidados integrais e prevenção de complicações da imobilidade.')
      + ' Útil para acompanhar a evolução na reabilitação (p. ex., pós-AVC).';
  });

  /* ---------- Doenças desmielinizantes ---------- */
  C('edss', function (r, v, n) {
    return (n === 0 ? 'Exame neurológico normal.'
      : n < 2 ? 'Sinais mínimos, sem incapacidade.'
      : n < 4 ? 'Incapacidade leve a moderada, com deambulação preservada.'
      : n < 6 ? 'Limitação da marcha: anda sem auxílio, mas com distância reduzida.'
      : n < 7 ? 'Necessita de apoio para andar (unilateral 6,0; bilateral 6,5).'
      : n < 10 ? 'Restrito à cadeira de rodas ou ao leito.'
      : 'Óbito por EM.')
      + ' Piora confirmada: aumento de 1,0 ponto (basal ≤ 5,5) ou 0,5 (basal > 5,5) sustentado por 3–6 meses, o que pode motivar revisão da terapia.';
  });
  C('mcdonald', function (r, v, n) {
    return r.valor === 'Sim' ? 'Critérios preenchidos, desde que não haja melhor explicação: rever sinais de alerta e diagnósticos diferenciais (NMOSD — anti-AQP4, MOGAD — anti-MOG). Discutir terapia modificadora precoce.'
      : r.valor === 'Indet.' ? 'Buscar evidência adicional: LCR (bandas oligoclonais ou cadeias leves kappa), RM medular, sinal da veia central ou lesões com borda paramagnética, ou seguimento com RM.'
      : 'Critérios não preenchidos: considerar diagnósticos alternativos. Em síndrome clinicamente isolada, acompanhar com RM periódica pelo risco de conversão.';
  });

  /* ---------- Neuromuscular ---------- */
  C('mg-adl', function (r, v, n) {
    return (n <= 1 ? 'Expressão mínima de sintomas (MG-ADL 0–1), meta comum do tratamento.'
      : n >= 6 ? 'Sintomas significativos: revisar o tratamento (otimizar imunoterapia e considerar terapias biológicas).'
      : 'Sintomas leves a moderados persistentes: avaliar se a meta terapêutica foi atingida.')
      + ' Redução ≥ 2 pontos = melhora clinicamente relevante. Piora bulbar ou respiratória exige avaliação urgente (risco de crise miastênica).';
  });
  C('delta-p', function (r, v, n) {
    return n <= 1 ? 'SMLE provavelmente não paraneoplásica, mas manter rastreio oncológico (TC de tórax ou PET-TC) periódico por cerca de 2 anos.'
      : n === 2 ? 'Probabilidade intermediária de carcinoma de pequenas células: rastreio oncológico completo e seriado.'
      : 'SMLE provavelmente paraneoplásica: investigação intensiva do pulmão (TC, PET-TC), repetida se negativa; o tratamento do tumor melhora a síndrome. Anti-SOX1 reforça a associação.';
  });
  C('cts6', function (r, v, n) {
    return n >= 12 ? 'Diagnóstico clínico provável de síndrome do túnel do carpo. Tratamento conservador inicial (órtese noturna, infiltração); ENMG para graduar a gravidade antes da cirurgia ou se houver atrofia ou déficit.'
      : 'Probabilidade menor: considerar diagnósticos alternativos (radiculopatia C6–C7, polineuropatia, plexopatia). A ENMG ajuda se houver dúvida.';
  });

  /* ---------- Distúrbios do movimento, epilepsia, cefaleia, dor ---------- */
  C('hoehn-yahr', function (r, v, n) {
    return v.e <= 2.5 ? 'Fase inicial: tratamento sintomático conforme impacto funcional e exercício físico regular.'
      : v.e === 3 ? 'Instabilidade postural presente: risco de quedas — fisioterapia de marcha e equilíbrio e adaptação do domicílio. Se houver flutuações motoras, avaliar terapias avançadas.'
      : 'Fase avançada: alto risco de quedas, disfagia e declínio cognitivo. Abordagem multiprofissional e cuidados paliativos.';
  });
  C('2helps2b', function (r, v, n) {
    return n === 0 ? 'Baixo risco: 1 h de EEG sem achados de risco pode ser suficiente para encerrar a monitorização.'
      : 'Manter EEG contínuo por ao menos 24 h; o risco de crises eletrográficas cresce com o escore. Pesquisar ativamente crises não convulsivas em rebaixamento sem explicação.';
  });
  C('midas', function (r, v, n) {
    return n <= 5 ? 'Pouca ou nenhuma incapacidade: otimizar o tratamento agudo e orientar quanto ao uso excessivo de analgésicos.'
      : n <= 10 ? 'Incapacidade leve: tratamento agudo específico (p. ex., triptanos na migrânea); considerar profilaxia se as crises forem frequentes.'
      : 'Incapacidade moderada a grave: indicado tratamento agudo específico e, em geral, tratamento preventivo. Reaplicar o MIDAS em 3 meses para medir a resposta e pesquisar cefaleia por uso excessivo de medicamentos.';
  });
  C('dn4', function (r, v, n) {
    return n >= 4 ? 'Componente neuropático provável: confirmar lesão ou doença do sistema somatossensitivo (exame, ENMG ou imagem conforme o caso) e preferir fármacos de primeira linha para dor neuropática (gabapentinoides, tricíclicos, IRSN).'
      : 'Dor neuropática improvável, mas não excluída; considerar dor nociceptiva ou nociplástica.';
  });

  /* ---------- Neuro-oncologia e imunoterapia ---------- */
  C('ice', function (r, v, n) {
    return (n === 10 ? 'Sem encefalopatia. Repetir o ICE regularmente durante o período de risco.'
      : 'Encefalopatia associada à imunoterapia celular; conduta conforme protocolo institucional.')
      + ' O ICE é só um domínio: gradue o ICANS completo (consciência, crises, motor, edema cerebral).';
  });
  C('icans', function (r, v, n) {
    return n === 0 ? 'Sem neurotoxicidade. Manter vigilância com ICE seriado no período de risco.'
      : n === 1 ? 'Grau 1: suporte, precauções contra broncoaspiração e monitorização frequente; avaliar EEG.'
      : n === 2 ? 'Grau 2: em geral indica corticoide; realizar neuroimagem e EEG.'
      : n === 3 ? 'Grau 3: UTI, corticoterapia, investigar crises não convulsivas e edema cerebral.'
      : 'Grau 4: risco de vida — UTI, suporte ventilatório, corticoide em altas doses e tratamento de edema cerebral ou estado de mal.';
  });
  C('kps', function (r, v, n) {
    return n >= 80 ? 'Bom status funcional: geralmente apto a tratamentos oncológicos intensivos.'
      : n >= 50 ? 'Status funcional intermediário. KPS ≥ 70 é critério frequente de elegibilidade em ensaios e pesa na escolha de cirurgia, radioterapia e quimioterapia (p. ex., em gliomas).'
      : n > 0 ? 'Baixo status funcional: maior toxicidade e sobrevida curta. Priorizar controle de sintomas e cuidados paliativos.'
      : 'Óbito.';
  });
  C('ecog', function (r, v, n) {
    return n <= 1 ? 'Apto a terapias sistêmicas plenas (ECOG 0–1 é o critério usual dos ensaios).'
      : n === 2 ? 'Tratamento individualizado: menor tolerância e benefício das terapias citotóxicas.'
      : n <= 4 ? 'Em geral sem benefício de quimioterapia citotóxica; foco em controle de sintomas e cuidados paliativos (exceções: terapias-alvo de alta resposta).'
      : 'Óbito.';
  });

  /* ---------- Psiquiatria ---------- */
  C('gds15', function (r, v, n) {
    return n <= 5 ? 'Rastreio negativo. Reavaliar se surgirem sintomas.'
      : 'Rastreio positivo: confirmar com entrevista clínica (critérios do DSM-5), avaliar ideação suicida, causas clínicas e medicamentos. A GDS perde validade no comprometimento cognitivo moderado a grave.';
  });
  C('hamd', function (r, v, n) {
    return (n <= 7 ? 'Faixa de remissão (≤ 7, critério usual nos ensaios).'
      : n <= 23 ? 'Depressão em atividade: ajustar o tratamento se não houver resposta.'
      : 'Depressão grave: avaliar risco de suicídio, sintomas psicóticos e necessidade de internação.')
      + ' Resposta ao tratamento = redução ≥ 50% em relação ao escore basal.';
  });
  C('gad7', function (r, v, n) {
    return n < 5 ? 'Ansiedade mínima.'
      : n < 10 ? 'Ansiedade leve: monitorar e reaplicar no seguimento.'
      : 'Provável transtorno de ansiedade (o GAD-7 também rastreia pânico, ansiedade social e TEPT): confirmar o diagnóstico. ' + (n >= 15 ? 'Na faixa grave, tratamento ativo (psicoterapia e/ou farmacoterapia) geralmente está indicado.' : 'Considerar psicoterapia e/ou farmacoterapia.');
  });
  C('bfcrs', function (r, v, n) {
    return tem(r, 'positivo') ? 'Catatonia provável: excluir causas orgânicas (encefalite autoimune, como anti-NMDAR, distúrbios metabólicos, drogas) e síndrome neuroléptica maligna; suspender antipsicóticos se possível. Teste com lorazepam confirma e trata; ECT nos refratários ou na forma maligna. O escore total acompanha a resposta.'
      : 'Rastreio negativo (menos de 2 dos 14 primeiros itens presentes).';
  });

  /* ---------- Sono ---------- */
  C('epworth', function (r, v, n) {
    return n <= 10 ? 'Sem sonolência excessiva; não exclui distúrbio do sono se houver outros sintomas (ronco, apneias, insônia).'
      : 'Sonolência excessiva: investigar privação de sono, apneia obstrutiva (polissonografia), narcolepsia, sedativos e depressão.' + (n >= 16 ? ' Na faixa grave, orientar sobre o risco ao dirigir.' : '');
  });
  C('stop-bang', function (r, v, n) {
    return tem(r, 'Alto') ? 'Alto risco de AOS moderada a grave: indicar polissonografia (ou poligrafia domiciliar). No perioperatório, adotar precauções anestésicas e monitorização.'
      : tem(r, 'intermediário') ? 'Risco intermediário: considerar estudo do sono se houver sonolência, hipertensão resistente, fibrilação atrial ou AVC.'
      : 'Baixo risco: alto valor preditivo negativo para AOS moderada a grave.';
  });

  /* ---------- Trauma e coluna ---------- */
  C('slic', function (r, v, n) {
    return n <= 3 ? 'Tratamento conservador (órtese) com seguimento clínico e radiológico.'
      : n === 4 ? 'Zona de decisão individualizada: considerar estado neurológico, comorbidades e experiência da equipe.'
      : 'Indicação cirúrgica (descompressão e estabilização). Déficit incompleto com compressão persistente favorece descompressão precoce.';
  });

  /* ---------- Clínica ---------- */
  C('corticoides', function (r, v, n) {
    return 'Equivalência pela potência glicocorticoide aproximada; não considera atividade mineralocorticoide nem duração de ação.'
      + (n >= 20 ? ' Dose ≥ 20 mg/dia de prednisona por ≥ 3 semanas pode suprimir o eixo hipotálamo-hipófise-adrenal: retirada gradual, cobertura em situações de estresse e profilaxias (osso, glicemia, Pneumocystis conforme o caso).'
        : ' Em uso prolongado, considerar retirada gradual e prevenção de osteoporose.');
  });
  C('sodio', function (r, v, n) {
    return tem(r, 'Hiponatremia') ? 'A fórmula é apenas uma estimativa: dosar o sódio a cada 2–4 h no início (risco de sobrecorreção por diurese aquosa). Na hiponatremia crônica, não exceder 8–10 mEq/L em 24 h; em alto risco de desmielinização osmótica (alcoolismo, desnutrição, hipocalemia, hepatopatia), até 8 mEq/L.'
      : tem(r, 'Hipernatremia') ? 'Na hipernatremia crônica, corrigir lentamente (até cerca de 10–12 mEq/L em 24 h) e somar as perdas contínuas; na aguda (< 48 h), a correção mais rápida é segura. Tratar a causa (acesso à água, diabetes insípido, perdas).'
      : 'Sódio normal; cálculo apenas informativo.';
  });
  C('charlson', function (r, v, n) {
    return (n === 0 ? 'Sem carga de comorbidades.'
      : n <= 2 ? 'Carga de comorbidades baixa a moderada.'
      : n <= 4 ? 'Carga de comorbidades alta.'
      : 'Carga de comorbidades muito alta: expectativa de vida reduzida.')
      + ' Útil para pesar benefício de rastreamentos, procedimentos e tratamentos agressivos. A sobrevida vem da coorte original (1987) e tende a superestimar a mortalidade atual.';
  });
  C('imc', function (r, v, n) {
    return (n < 18.5 ? 'Baixo peso: investigar desnutrição e causas (disfagia, neoplasia, depressão, doença neurodegenerativa).'
      : n < 25 ? 'Peso adequado.'
      : n < 30 ? 'Sobrepeso: orientar dieta e atividade física; avaliar fatores de risco cardiovascular.'
      : 'Obesidade: maior risco cardiometabólico e de apneia obstrutiva do sono (aplicar STOP-Bang).')
      + ' O IMC não distingue massa magra de gordura; em idosos, valores de 22 a 27 costumam ser considerados adequados.';
  });
  C('prevent', function (r, v, n) {
    var cat = n < 5 ? 'baixo' : n < 7.5 ? 'limítrofe' : n < 20 ? 'intermediário' : 'alto';
    return 'Risco ' + cat + ' (AHA: < 5% baixo, 5–7,4% limítrofe, 7,5–19,9% intermediário, ≥ 20% alto). '
      + (n >= 7.5 ? 'Risco intermediário ou alto reforça a indicação de estatina e de tratamento anti-hipertensivo, decididos em conjunto com o paciente, além de mudanças no estilo de vida.'
        : 'Priorizar mudanças no estilo de vida; o risco em 30 anos ajuda a comunicar o risco em adultos jovens.')
      + ' Equações não validadas especificamente na população brasileira.';
  });
  C('cockcroft', function (r, v, n) {
    return (n >= 60 ? 'Em geral sem necessidade de ajuste renal da dose.'
      : n >= 30 ? 'Redução moderada: verificar ajuste de dose (p. ex., DOACs, gabapentina, pregabalina, levetiracetam) e evitar nefrotóxicos.'
      : n >= 15 ? 'Redução grave: muitos fármacos exigem ajuste ou são contraindicados (incluindo alguns DOACs); evitar nefrotóxicos e contraste sem preparo.'
      : 'Falência renal: discutir com a nefrologia; doses conforme diálise.')
      + ' O Cockcroft-Gault é a referência de ajuste na bula de muitos fármacos (p. ex., DOACs).';
  });
  C('child-pugh', function (r, v, n) {
    return n <= 6 ? 'Classe A, cirrose compensada: em geral tolera procedimentos e tratamentos; rastrear varizes e carcinoma hepatocelular.'
      : n <= 9 ? 'Classe B: risco cirúrgico aumentado. Ajustar fármacos de metabolização hepática e considerar encaminhamento para avaliação de transplante, sobretudo após descompensação.'
      : 'Classe C, cirrose descompensada: alta mortalidade, e cirurgia eletiva geralmente contraindicada. Encaminhar para avaliação de transplante (priorização pelo MELD).';
  });

  /* ---------- Reumatologia ---------- */
  C('sjogren', function (r, v, n) {
    return tem(r, 'Classifica como') ? 'Critérios de classificação preenchidos (desenvolvidos para pesquisa; o diagnóstico considera o quadro global). Avaliar manifestações neurológicas (ganglionopatia sensitiva, neuropatia de fibras finas, mielite) e risco de linfoma.'
      : tem(r, 'exclus') || tem(r, 'Não classificável') ? 'Há critério de exclusão (p. ex., HCV, HIV, sarcoidose, doença relacionada à IgG4, radioterapia de cabeça e pescoço): investigar a condição excludente.'
      : tem(r, 'entrada') ? 'Os critérios só se aplicam a quem tem secura ocular ou oral, ou suspeita por manifestação sistêmica.'
      : 'Não classifica: excluir outras causas de secura (medicamentos anticolinérgicos, idade, infecções, sarcoidose, doença relacionada à IgG4).';
  });
  C('jones', function (r, v, n) {
    return r.valor === 'Sim' ? 'Febre reumática aguda: erradicar o estreptococo, fazer ecocardiograma e iniciar profilaxia secundária com penicilina benzatina (duração conforme a presença de cardite). Coreia de Sydenham isolada basta para o diagnóstico.'
      : r.valor === 'Indet.' ? 'Solicitar ASLO e anti-DNase B (seriados se necessário). A coreia isolada dispensa a comprovação de infecção estreptocócica.'
      : 'Não preenche: considerar diferenciais (artrite reativa, LES, endocardite, artrite idiopática juvenil) e reavaliar se houver evolução.';
  });

  /* ---------- Geriatria, deglutição e reabilitação ---------- */
  C('frail', function (r, v, n) {
    return n === 0 ? 'Robusto: incentivar atividade física e reavaliar anualmente.'
      : n <= 2 ? 'Pré-fragilidade, potencialmente reversível: exercício resistido, avaliação nutricional e revisão de medicamentos.'
      : 'Fragilidade: maior risco de quedas, hospitalização, incapacidade e morte. Avaliação geriátrica ampla, exercício multicomponente, aporte proteico e desprescrição; considerar a fragilidade nas decisões terapêuticas e cirúrgicas.';
  });
  C('berg', function (r, v, n) {
    return n <= 45 ? 'Risco aumentado de quedas: fisioterapia de equilíbrio e marcha, avaliar dispositivo de auxílio, segurança do domicílio e medicamentos que aumentam o risco de queda.'
      : 'Sem risco aumentado pelo equilíbrio; se houver quedas, investigar outras causas (hipotensão ortostática, visão, medicamentos, cognição).';
  });
  C('eat10', function (r, v, n) {
    return n >= 3 ? 'Risco de disfagia: avaliação fonoaudiológica e, se indicado, exame instrumental (videofluoroscopia ou FEES); adaptar a consistência da dieta até a avaliação. Atenção ao risco de pneumonia aspirativa e desnutrição.'
      : 'Rastreio negativo. A autopercepção subestima a disfagia em AVC, Parkinson e demência (aspiração silenciosa): avaliar clinicamente se houver tosse às refeições, perda de peso ou pneumonias.';
  });
})();
