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
})();
