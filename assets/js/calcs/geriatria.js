/* NeuroBag — Calculadoras: Geriatria, deglutição e reabilitação
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {
  var G = 'Geriatria, deglutição e reabilitação';

NB.add({
  id: 'frail', nome: 'Escala FRAIL', grupo: G,
  sinonimos: 'fragilidade frailty idoso pré-frágil Morley',
  descricao: 'Rastreio de fragilidade em idosos com 5 perguntas (0–5). Marque cada item presente.',
  ref: 'Morley JE, Malmstrom TK, Miller DK. J Nutr Health Aging 2012;16:601-8. Versão brasileira: Aprahamian I et al. J Am Med Dir Assoc 2017;18:1025.',
  itens: [
    { tipo: 'check', label: 'Fadiga — sentiu-se cansado(a) a maior parte ou todo o tempo nas últimas 4 semanas', pontos: 1 },
    { tipo: 'check', label: 'Resistência — tem dificuldade para subir 10 degraus sozinho(a), sem descansar e sem ajuda', pontos: 1 },
    { tipo: 'check', label: 'Deambulação — tem dificuldade para andar 100 metros (um quarteirão) sozinho(a) e sem ajuda', pontos: 1 },
    { tipo: 'check', label: 'Doenças — tem 5 ou mais das 11 doenças listadas', pontos: 1, hint: 'Hipertensão, diabetes, câncer (exceto de pele menor), doença pulmonar crônica, infarto, insuficiência cardíaca, angina, asma, artrite, AVC e doença renal.' },
    { tipo: 'check', label: 'Perda de peso — perdeu mais de 5% do peso no último ano', pontos: 1 }
  ],
  interpretar: function (t) {
    return t === 0 ? { titulo: 'Robusto (não frágil)', detalhe: 'FRAIL = 0' } : t <= 2 ? { titulo: 'Pré-frágil', detalhe: 'FRAIL 1–2' } : { titulo: 'Frágil', detalhe: 'FRAIL 3–5' };
  }
});

NB.add({
  id: 'berg', nome: 'Escala de Equilíbrio de Berg', grupo: G,
  sinonimos: 'Berg Balance Scale BBS equilíbrio risco de quedas',
  descricao: 'Avaliação do equilíbrio funcional em 14 tarefas (0–4 cada; total 0–56).',
  ref: 'Berg KO et al. Can J Public Health 1992;83 Suppl 2:S7-11. Versão brasileira: Miyamoto ST et al. Braz J Med Biol Res 2004;37:1411-21.',
  itens: [
    { label: "1. Posição sentada para posição em pé", opcoes: [["Capaz de levantar-se sem utilizar as mãos e estabilizar-se independentemente", 4], ["Capaz de levantar-se independentemente utilizando as mãos", 3], ["Capaz de levantar-se utilizando as mãos após diversas tentativas", 2], ["Necessita de ajuda mínima para levantar-se ou estabilizar-se", 1], ["Necessita de ajuda moderada ou máxima para levantar-se", 0]] },
    { label: "2. Permanecer em pé sem apoio (2 min)", opcoes: [["Capaz de permanecer em pé com segurança por 2 minutos", 4], ["Capaz de permanecer em pé por 2 minutos com supervisão", 3], ["Capaz de permanecer em pé por 30 segundos sem apoio", 2], ["Necessita de várias tentativas para permanecer 30 segundos sem apoio", 1], ["Incapaz de permanecer em pé por 30 segundos sem apoio", 0]] },
    { label: "3. Permanecer sentado sem apoio nas costas, pés no chão (2 min)", opcoes: [["Capaz de permanecer sentado com segurança e firmeza por 2 minutos", 4], ["Capaz de permanecer sentado por 2 minutos sob supervisão", 3], ["Capaz de permanecer sentado por 30 segundos", 2], ["Capaz de permanecer sentado por 10 segundos", 1], ["Incapaz de permanecer sentado sem apoio durante 10 segundos", 0]] },
    { label: "4. Posição em pé para posição sentada", opcoes: [["Senta-se com segurança com uso mínimo das mãos", 4], ["Controla a descida utilizando as mãos", 3], ["Utiliza a parte posterior das pernas contra a cadeira para controlar a descida", 2], ["Senta-se independentemente, mas tem descida sem controle", 1], ["Necessita de ajuda para sentar-se", 0]] },
    { label: "5. Transferências", opcoes: [["Capaz de transferir-se com segurança com uso mínimo das mãos", 4], ["Capaz de transferir-se com segurança com o uso das mãos", 3], ["Capaz de transferir-se seguindo orientações verbais e/ou supervisão", 2], ["Necessita de uma pessoa para ajudar", 1], ["Necessita de duas pessoas para ajudar ou supervisionar", 0]] },
    { label: "6. Permanecer em pé sem apoio com os olhos fechados (10 s)", opcoes: [["Capaz de permanecer em pé por 10 segundos com segurança", 4], ["Capaz de permanecer em pé por 10 segundos com supervisão", 3], ["Capaz de permanecer em pé por 3 segundos", 2], ["Incapaz de manter os olhos fechados por 3 segundos, mas mantém-se em pé", 1], ["Necessita de ajuda para não cair", 0]] },
    { label: "7. Permanecer em pé sem apoio com os pés juntos (1 min)", opcoes: [["Capaz de posicionar os pés juntos e permanecer por 1 minuto com segurança", 4], ["Capaz de posicionar os pés juntos e permanecer por 1 minuto com supervisão", 3], ["Capaz de posicionar os pés juntos, mas incapaz de permanecer por 30 segundos", 2], ["Necessita de ajuda para posicionar-se, mas permanece com os pés juntos por 15 segundos", 1], ["Necessita de ajuda para posicionar-se e é incapaz de permanecer por 15 segundos", 0]] },
    { label: "8. Alcançar a frente com o braço estendido", opcoes: [["Pode avançar à frente mais que 25 cm com segurança", 4], ["Pode avançar à frente mais que 12,5 cm com segurança", 3], ["Pode avançar à frente mais que 5 cm com segurança", 2], ["Pode avançar à frente, mas necessita de supervisão", 1], ["Perde o equilíbrio na tentativa ou necessita de apoio externo", 0]] },
    { label: "9. Pegar um objeto do chão a partir da posição em pé", opcoes: [["Capaz de pegar o objeto com facilidade e segurança", 4], ["Capaz de pegar o objeto, mas necessita de supervisão", 3], ["Incapaz de pegá-lo, mas chega a 2–5 cm do objeto e mantém o equilíbrio independentemente", 2], ["Incapaz de pegá-lo, necessitando de supervisão enquanto tenta", 1], ["Incapaz de tentar, ou necessita de ajuda para não perder o equilíbrio ou cair", 0]] },
    { label: "10. Virar-se e olhar para trás por cima dos ombros", opcoes: [["Olha para trás de ambos os lados com boa distribuição do peso", 4], ["Olha para trás somente de um lado; o outro mostra menor distribuição do peso", 3], ["Vira somente para os lados, mas mantém o equilíbrio", 2], ["Necessita de supervisão para virar", 1], ["Necessita de ajuda para não perder o equilíbrio ou cair", 0]] },
    { label: "11. Girar 360 graus", opcoes: [["Capaz de girar 360° com segurança em 4 segundos ou menos", 4], ["Capaz de girar 360° com segurança somente para um lado em 4 segundos ou menos", 3], ["Capaz de girar 360° com segurança, mas lentamente", 2], ["Necessita de supervisão próxima ou orientações verbais", 1], ["Necessita de ajuda enquanto gira", 0]] },
    { label: "12. Posicionar os pés alternadamente no degrau ou banquinho", opcoes: [["Capaz de permanecer em pé independentemente e completar 8 movimentos em 20 segundos", 4], ["Capaz de permanecer em pé independentemente e completar 8 movimentos em mais de 20 segundos", 3], ["Capaz de completar 4 movimentos sem ajuda", 2], ["Capaz de completar mais de 2 movimentos com o mínimo de ajuda", 1], ["Incapaz de tentar, ou necessita de ajuda para não cair", 0]] },
    { label: "13. Permanecer em pé sem apoio com um pé à frente", opcoes: [["Capaz de colocar um pé imediatamente à frente do outro (tandem) e permanecer por 30 segundos", 4], ["Capaz de colocar um pé um pouco mais à frente do outro e permanecer por 30 segundos", 3], ["Capaz de dar um pequeno passo e permanecer por 30 segundos", 2], ["Necessita de ajuda para dar o passo, mas permanece por 15 segundos", 1], ["Perde o equilíbrio ao tentar dar um passo ou ficar de pé", 0]] },
    { label: "14. Permanecer em pé sobre uma perna", opcoes: [["Capaz de levantar uma perna e permanecer por mais de 10 segundos", 4], ["Capaz de levantar uma perna e permanecer por 5–10 segundos", 3], ["Capaz de levantar uma perna e permanecer por 3 segundos ou mais", 2], ["Tenta levantar uma perna, incapaz de permanecer por 3 segundos, mas permanece em pé", 1], ["Incapaz de tentar, ou necessita de ajuda para não cair", 0]] }
  ],
  interpretar: function (t) {
    var f = t <= 20 ? 'Comprometimento grave do equilíbrio (geralmente usuário de cadeira de rodas)' : t <= 40 ? 'Marcha com auxílio' : 'Marcha independente';
    return { titulo: t <= 45 ? 'Risco aumentado de quedas' : 'Sem risco aumentado de quedas', detalhe: f + '. Faixas: 0–20, 21–40, 41–56; ≤ 45 associa-se a maior risco de quedas em idosos.' };
  }
});

NB.add({
  id: 'eat10', nome: 'EAT-10 (Eating Assessment Tool)', grupo: G,
  sinonimos: 'disfagia deglutição Eating Assessment Tool Belafsky',
  descricao: 'Autoavaliação do risco de disfagia: quanto cada situação é um problema para o paciente (0 = nenhum problema; 4 = problema grave). Total 0–40.',
  ref: 'Belafsky PC et al. Ann Otol Rhinol Laryngol 2008;117:919-24. Versão brasileira: Gonçalves MIR, Remaili CB, Behlau M. CoDAS 2013;25:601-4.',
  itens: ["Meu problema para engolir me fez perder peso", "Meu problema para engolir interfere na minha capacidade de comer fora de casa", "Engolir líquidos exige esforço extra", "Engolir sólidos exige esforço extra", "Engolir comprimidos exige esforço extra", "Dói para engolir", "O prazer de comer é afetado pelo meu problema para engolir", "Quando engulo, a comida fica presa na minha garganta", "Eu tusso quando como", "Engolir é estressante"].map(function (t, i) { return { label: (i + 1) + '. ' + t, opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4]] }; }),
  interpretar: function (t) {
    return t >= 3 ? { titulo: 'Risco de disfagia', detalhe: 'EAT-10 ≥ 3: deglutição potencialmente anormal — considerar avaliação fonoaudiológica/instrumental.' }
                  : { titulo: 'Rastreio negativo', detalhe: 'EAT-10 < 3.' };
  }
});

})();
