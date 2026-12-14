/* NeuroBag — Calculadoras: Cefaleia
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

function dias(id, label) { return { tipo: 'numero', id: id, label: label, unidade: 'dias', min: 0, max: 92, passo: 1 }; }
NB.add({
  id: 'midas', nome: 'MIDAS', grupo: 'Cefaleia',
  sinonimos: 'Migraine Disability Assessment enxaqueca incapacidade',
  descricao: 'Migraine Disability Assessment — incapacidade causada pela cefaleia nos últimos 3 meses.',
  ref: 'Stewart WF et al. Neurology 2001;56(6 Suppl 1):S20-8. Versão brasileira: Fragoso YD. São Paulo Med J 2002;120:118-21.',
  itens: [
    { tipo: 'titulo', label: 'Nos últimos 3 meses…' },
    dias('q1', '1. Em quantos dias você faltou ao trabalho ou à escola por causa da dor de cabeça?'),
    dias('q2', '2. Em quantos dias sua produtividade no trabalho/escola caiu pela metade ou mais? (não conte os dias da pergunta 1)'),
    dias('q3', '3. Em quantos dias você não fez trabalhos domésticos por causa da dor de cabeça?'),
    dias('q4', '4. Em quantos dias sua produtividade nos trabalhos domésticos caiu pela metade ou mais? (não conte os dias da pergunta 3)'),
    dias('q5', '5. Em quantos dias você deixou de participar de atividades familiares, sociais ou de lazer?'),
    { tipo: 'titulo', label: 'Informações adicionais (não entram no escore)' },
    dias('a', 'A. Em quantos dias você teve dor de cabeça? (se durou mais de 1 dia, conte cada dia)'),
    { tipo: 'numero', id: 'b', label: 'B. Intensidade média da dor (0 = sem dor; 10 = pior dor possível)', min: 0, max: 10, passo: 1 }
  ],
  calcular: function (v) {
    var q = ['q1', 'q2', 'q3', 'q4', 'q5'], t = 0, n = 0;
    q.forEach(function (k) { if (v[k] != null) { t += v[k]; n++; } });
    if (n < 5) return { valor: t, incompleto: n + ' de 5 perguntas respondidas' };
    var g = t <= 5 ? ['I', 'Pouca ou nenhuma incapacidade'] : t <= 10 ? ['II', 'Incapacidade leve'] : t <= 20 ? ['III', 'Incapacidade moderada'] : ['IV', 'Incapacidade grave'];
    var extra = [v.a != null ? 'Dias com cefaleia: ' + v.a : '', v.b != null ? 'Intensidade média: ' + v.b + '/10' : ''].filter(Boolean).join(' · ');
    return { valor: t, unidade: 'dias', titulo: 'Grau ' + g[0] + ' — ' + g[1], detalhe: extra };
  }
});

})();
