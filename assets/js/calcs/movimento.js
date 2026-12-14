/* NeuroBag — Calculadoras: Distúrbios do movimento
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'hoehn-yahr', nome: 'Hoehn & Yahr modificada', grupo: 'Distúrbios do movimento',
  sinonimos: 'doença de Parkinson estadiamento',
  descricao: 'Estadiamento da doença de Parkinson (escala modificada, com estágios intermediários).',
  ref: 'Hoehn MM, Yahr MD. Neurology 1967;17:427-42. Goetz CG et al. Mov Disord 2004;19:1020-8.',
  ocultarPontos: true,
  itens: [
    { id: 'e', label: 'Estágio', opcoes: [
      ['0 — Sem sinais da doença', 0],
      ['1 — Doença unilateral', 1],
      ['1,5 — Doença unilateral com envolvimento axial', 1.5],
      ['2 — Doença bilateral, sem comprometimento do equilíbrio', 2],
      ['2,5 — Doença bilateral leve, com recuperação no teste do empurrão (pull test)', 2.5],
      ['3 — Doença bilateral leve a moderada; alguma instabilidade postural; fisicamente independente', 3],
      ['4 — Incapacidade grave; ainda capaz de andar ou ficar em pé sem ajuda', 4],
      ['5 — Confinado à cadeira de rodas ou ao leito, a menos que auxiliado', 5]] }
  ],
  calcular: function (v) {
    if (v.e == null) return { valor: '—', incompleto: 'Selecione o estágio' };
    var d = v.e <= 2.5 ? 'Fase inicial — sem instabilidade postural significativa' : v.e === 3 ? 'Fase moderada — instabilidade postural presente' : 'Fase avançada — dependência';
    return { valor: v.e, max: 5, titulo: 'Estágio ' + String(v.e).replace('.', ','), detalhe: d };
  }
});

})();
