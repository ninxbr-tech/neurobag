/* NeuroBag — Calculadoras: Dor
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'dn4', nome: 'DN4 (Douleur Neuropathique 4)', grupo: 'Dor',
  sinonimos: 'dor neuropática questionário DN4 Bouhassira',
  descricao: 'Questionário para discriminar dor neuropática de nociceptiva: 7 itens de entrevista e 3 de exame físico (0–10). Marque os itens presentes.',
  ref: 'Bouhassira D et al. Pain 2005;114:29-36. Versão brasileira: Santos JG et al. J Pain 2010;11:484-90.',
  itens: [
    { tipo: 'titulo', label: 'Entrevista — a dor tem uma ou mais das seguintes características?' },
    { tipo: 'check', label: '1. Queimação', pontos: 1 },
    { tipo: 'check', label: '2. Sensação de frio dolorosa', pontos: 1 },
    { tipo: 'check', label: '3. Choque elétrico', pontos: 1 },
    { tipo: 'titulo', label: 'Entrevista — há presença de um ou mais dos seguintes sintomas na mesma área da dor?' },
    { tipo: 'check', label: '4. Formigamento', pontos: 1 },
    { tipo: 'check', label: '5. Alfinetada e agulhada', pontos: 1 },
    { tipo: 'check', label: '6. Adormecimento', pontos: 1 },
    { tipo: 'check', label: '7. Coceira', pontos: 1 },
    { tipo: 'titulo', label: 'Exame físico — a dor está localizada numa área onde o exame mostra:' },
    { tipo: 'check', label: '8. Hipoestesia ao toque', pontos: 1 },
    { tipo: 'check', label: '9. Hipoestesia à picada de agulha', pontos: 1 },
    { tipo: 'check', label: '10. A dor é provocada ou aumentada por escovação (alodínia)', pontos: 1 }
  ],
  interpretar: function (t) {
    return t >= 4 ? { titulo: 'Sugere dor neuropática', detalhe: 'DN4 ≥ 4 (sensibilidade 83%, especificidade 90% no estudo original).' }
                  : { titulo: 'Dor neuropática improvável', detalhe: 'DN4 < 4.' };
  }
});

})();
