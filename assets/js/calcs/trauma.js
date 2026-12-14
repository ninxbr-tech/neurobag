/* NeuroBag — Calculadoras: Trauma e coluna
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'slic', nome: 'SLICS / SLIC', grupo: 'Trauma e coluna',
  sinonimos: 'Subaxial Injury Classification and Severity Scale coluna cervical trauma fratura',
  descricao: 'Subaxial Injury Classification and Severity Scale — orienta conduta cirúrgica ou conservadora nas lesões da coluna cervical subaxial (C3–C7).',
  ref: 'Vaccaro AR et al. Spine 2007;32:2365-74.',
  itens: [
    { label: 'Morfologia', opcoes: [['Sem alteração', 0], ['Compressão (fratura simples por compressão, platô terminal)', 1], ['Explosão (burst)', 2], ['Distração (facetas empoleiradas, lesão em hiperextensão)', 3], ['Rotação / translação (luxação facetária, teardrop instável, flexão-compressão avançada)', 4]] },
    { label: 'Complexo discoligamentar (CDL)', opcoes: [['Íntegro', 0], ['Indeterminado (alargamento interespinhoso isolado, alteração de sinal apenas na RM)', 1], ['Rompido (alargamento do espaço discal anterior, facetas empoleiradas ou luxadas)', 2]] },
    { label: 'Estado neurológico', opcoes: [['Intacto', 0], ['Lesão radicular', 1], ['Lesão medular completa', 2], ['Lesão medular incompleta', 3]] },
    { tipo: 'check', label: 'Compressão medular contínua na vigência de déficit neurológico', pontos: 1 }
  ],
  interpretar: function (t) {
    if (t <= 3) return { titulo: 'Tratamento conservador', detalhe: 'SLIC ≤ 3' };
    if (t === 4) return { titulo: 'Conservador ou cirúrgico (decisão individualizada)', detalhe: 'SLIC 4' };
    return { titulo: 'Tratamento cirúrgico', detalhe: 'SLIC ≥ 5' };
  }
});

})();
