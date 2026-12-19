/* NeuroBag — Calculadoras: Sono
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {
  var EPW = [
    ['Nenhuma chance de cochilar', 0],
    ['Pequena chance', 1],
    ['Moderada chance', 2],
    ['Alta chance', 3]
  ];

NB.add({
    id: 'epworth', nome: 'Epworth', grupo: 'Sono',
    descricao: 'Escala de Sonolência de Epworth (ESE) — chance de cochilar em situações do dia a dia (0–24).',
    ref: 'Johns MW. Sleep 1991;14:540-5. Versão brasileira: Bertolazi AN et al. J Bras Pneumol 2009;35:877-83.',
    itens: [
      { label: '1. Sentado(a) e lendo', opcoes: EPW },
      { label: '2. Assistindo TV', opcoes: EPW },
      { label: '3. Sentado(a), quieto(a), em lugar público (cinema, reunião)', opcoes: EPW },
      { label: '4. Como passageiro(a) de carro por 1 hora sem parar', opcoes: EPW },
      { label: '5. Deitado(a) para descansar à tarde, quando possível', opcoes: EPW },
      { label: '6. Sentado(a) conversando com alguém', opcoes: EPW },
      { label: '7. Sentado(a) quieto(a) após o almoço, sem bebida alcoólica', opcoes: EPW },
      { label: '8. Em um carro parado no trânsito por alguns minutos', opcoes: EPW }
    ],
    interpretar: function (t) {
      if (t <= 10) return { titulo: 'Sonolência diurna normal', detalhe: 'ESE 0–10' };
      if (t <= 12) return { titulo: 'Sonolência excessiva leve', detalhe: 'ESE 11–12' };
      if (t <= 15) return { titulo: 'Sonolência excessiva moderada', detalhe: 'ESE 13–15' };
      return { titulo: 'Sonolência excessiva grave', detalhe: 'ESE 16–24' };
    }
});
NB.add({
  id: 'stop-bang', nome: 'STOP-Bang', grupo: 'Sono',
  sinonimos: 'apneia obstrutiva do sono AOS SAOS ronco questionário Chung',
  descricao: 'Rastreio de apneia obstrutiva do sono (0–8). Marque cada item presente.',
  ref: 'Chung F et al. Anesthesiology 2008;108:812-21. Estratificação: Chung F et al. Chest 2016;149:631-8. Versão brasileira: Fonseca LB et al. J Bras Pneumol 2016;42:266-72.',
  itens: [
    { tipo: 'titulo', label: 'STOP' },
    { id: 's', tipo: 'check', label: 'S — Ronco alto (mais alto que a fala ou ouvido com a porta fechada)', pontos: 1 },
    { id: 't', tipo: 'check', label: 'T — Cansaço, fadiga ou sonolência diurna frequente', pontos: 1 },
    { id: 'o', tipo: 'check', label: 'O — Alguém observou paradas respiratórias durante o sono', pontos: 1 },
    { id: 'p', tipo: 'check', label: 'P — Pressão alta (hipertensão tratada ou não)', pontos: 1 },
    { tipo: 'titulo', label: 'Bang' },
    { id: 'b', tipo: 'check', label: 'B — IMC > 35 kg/m²', pontos: 1 },
    { id: 'a', tipo: 'check', label: 'A — Idade > 50 anos', pontos: 1 },
    { id: 'n', tipo: 'check', label: 'N — Circunferência do pescoço > 40 cm', pontos: 1 },
    { id: 'g', tipo: 'check', label: 'G — Sexo masculino', pontos: 1 }
  ],
  calcular: function (v) {
    var stop = ['s', 't', 'o', 'p'].filter(function (k) { return v[k]; }).length;
    var tot = stop + ['b', 'a', 'n', 'g'].filter(function (k) { return v[k]; }).length;
    var alto = tot >= 5 || (stop >= 2 && (v.g || v.b || v.n));
    var tit = alto ? 'Alto risco de AOS moderada a grave' : tot >= 3 ? 'Risco intermediário de AOS' : 'Baixo risco de AOS';
    var det = 'Faixas: 0–2 baixo, 3–4 intermediário, 5–8 alto.' + (alto && tot < 5 ? ' Classificado como alto risco porque há STOP ≥ 2 associado a sexo masculino, IMC > 35 ou pescoço > 40 cm.' : '');
    return { valor: tot, max: 8, titulo: tit, detalhe: det };
  }
});

})();
