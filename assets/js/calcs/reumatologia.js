/* NeuroBag — Calculadoras: Reumatologia
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'sjogren', nome: 'Sjögren primário — ACR/EULAR 2016', grupo: 'Reumatologia',
  sinonimos: 'síndrome de Sjögren critérios de classificação',
  descricao: 'Critérios de classificação ACR/EULAR 2016 para síndrome de Sjögren primária (escore ≥ 4 classifica).',
  ref: 'Shiboski CH et al. Arthritis Rheumatol 2017;69:35-45 / Ann Rheum Dis 2017;76:9-16.',
  itens: [
    { tipo: 'titulo', label: 'Critério de entrada' },
    { id: 'ent', tipo: 'check', label: 'Pelo menos um sintoma de secura (olho ou boca seca diária e persistente > 3 meses, sensação de areia nos olhos, uso de lágrima artificial > 3×/dia, necessidade de líquidos para engolir) OU suspeita pelo ESSDAI' },
    { tipo: 'titulo', label: 'Critérios pontuados' },
    { id: 'bx', tipo: 'check', label: 'Biópsia de glândula salivar labial com sialoadenite linfocítica focal e focus score ≥ 1 foco/4 mm²', pontos: 3 },
    { id: 'ro', tipo: 'check', label: 'Anti-SSA/Ro positivo', pontos: 3 },
    { id: 'oss', tipo: 'check', label: 'Ocular Staining Score ≥ 5 (ou van Bijsterveld ≥ 4) em pelo menos um olho', pontos: 1 },
    { id: 'sch', tipo: 'check', label: 'Teste de Schirmer ≤ 5 mm/5 min em pelo menos um olho', pontos: 1 },
    { id: 'sal', tipo: 'check', label: 'Fluxo salivar total não estimulado ≤ 0,1 mL/min', pontos: 1 },
    { tipo: 'titulo', label: 'Critérios de exclusão' },
    { id: 'exc', tipo: 'check', label: 'Presença de: radioterapia prévia de cabeça e pescoço, hepatite C ativa (PCR), AIDS, sarcoidose, amiloidose, doença do enxerto contra hospedeiro ou doença relacionada à IgG4' }
  ],
  calcular: function (v) {
    var t = (v.bx ? 3 : 0) + (v.ro ? 3 : 0) + (v.oss ? 1 : 0) + (v.sch ? 1 : 0) + (v.sal ? 1 : 0);
    if (v.exc) return { valor: t, max: 9, titulo: 'Não classificável', detalhe: 'Há critério de exclusão.' };
    if (!v.ent) return { valor: t, max: 9, titulo: 'Critério de entrada não preenchido', detalhe: 'Os critérios só se aplicam a quem preenche o critério de entrada.' };
    return t >= 4 ? { valor: t, max: 9, titulo: 'Classifica como síndrome de Sjögren primária', detalhe: 'Escore ≥ 4 (sensibilidade 96%, especificidade 95%). Suspender anticolinérgicos antes dos testes de secura.' }
      : { valor: t, max: 9, titulo: 'Não preenche critérios de classificação', detalhe: 'Escore < 4' };
  }
});

NB.add({
  id: 'jones', nome: 'Critérios de Jones (AHA 2015)', grupo: 'Reumatologia',
  sinonimos: 'febre reumática aguda coreia de Sydenham',
  descricao: 'Diagnóstico de febre reumática aguda (revisão AHA 2015), com critérios diferentes para populações de baixo e de moderado/alto risco. O Brasil é considerado de moderado/alto risco.',
  ref: 'Gewitz MH et al. Circulation 2015;131:1806-18.',
  itens: [
    { id: 'pop', label: 'População', opcoes: [['Moderado/alto risco (incidência > 2/100.000 escolares/ano ou prevalência de cardiopatia reumática > 1/1.000 — ex.: Brasil)', 2], ['Baixo risco', 1]], ocultarPontos: true },
    { id: 'ep', label: 'Episódio', opcoes: [['Primeiro episódio', 1], ['Recorrência (febre reumática ou cardiopatia reumática prévia)', 2]], ocultarPontos: true },
    { id: 'gas', tipo: 'check', label: 'Evidência de infecção estreptocócica do grupo A recente (ASLO/anti-DNase B elevados ou em ascensão, cultura ou teste rápido positivo)' },
    { tipo: 'titulo', label: 'Manifestações' },
    { id: 'card', tipo: 'check', label: 'Cardite clínica e/ou subclínica (ecocardiograma)' },
    { id: 'poli', tipo: 'check', label: 'Poliartrite' },
    { id: 'mono', tipo: 'check', label: 'Monoartrite' },
    { id: 'polialg', tipo: 'check', label: 'Poliartralgia' },
    { id: 'monoalg', tipo: 'check', label: 'Monoartralgia' },
    { id: 'coreia', tipo: 'check', label: 'Coreia de Sydenham' },
    { id: 'em', tipo: 'check', label: 'Eritema marginado' },
    { id: 'nod', tipo: 'check', label: 'Nódulos subcutâneos' },
    { id: 'febre', label: 'Febre (temperatura máxima)', opcoes: [['< 38,0 °C', 0], ['38,0–38,4 °C', 1], ['≥ 38,5 °C', 2]], ocultarPontos: true },
    { id: 'infl', label: 'Provas inflamatórias (pico)', opcoes: [['VHS < 30 mm/h e PCR < 3,0 mg/dL', 0], ['VHS 30–59 mm/h (PCR < 3,0 mg/dL)', 1], ['VHS ≥ 60 mm/h e/ou PCR ≥ 3,0 mg/dL', 2]], ocultarPontos: true },
    { id: 'pr', tipo: 'check', label: 'Intervalo PR prolongado para a idade (não conta se cardite for critério maior)' }
  ],
  calcular: function (v) {
    if (v.pop == null || v.ep == null || v.febre == null || v.infl == null) return { valor: '—', incompleto: 'Preencha população, episódio, febre e provas inflamatórias' };
    var alto = v.pop === 2, maj = [], min = [];
    if (v.card) maj.push('cardite');
    var artMaj = alto ? (v.poli || v.mono || v.polialg) : v.poli;
    if (artMaj) maj.push('artrite');
    if (v.coreia) maj.push('coreia');
    if (v.em) maj.push('eritema marginado');
    if (v.nod) maj.push('nódulos subcutâneos');
    if (!artMaj) {
      if (alto && v.monoalg) min.push('monoartralgia');
      if (!alto && v.polialg) min.push('poliartralgia');
    }
    if (alto ? v.febre >= 1 : v.febre === 2) min.push('febre');
    if (alto ? v.infl >= 1 : v.infl === 2) min.push('VHS/PCR elevados');
    if (v.pr && !v.card) min.push('PR prolongado');
    var ok = maj.length >= 2 || (maj.length === 1 && min.length >= 2) || (v.ep === 2 && min.length >= 3);
    var resumo = maj.length + ' maior(es): ' + (maj.join(', ') || '—') + ' · ' + min.length + ' menor(es): ' + (min.join(', ') || '—');
    if (ok && !v.gas) return { valor: 'Indet.', titulo: 'Falta evidência de infecção estreptocócica prévia', detalhe: resumo + '. (Coreia de Sydenham isolada pode ocorrer com longa latência.)' };
    return ok ? { valor: 'Sim', titulo: 'Critérios de febre reumática aguda preenchidos' + (v.ep === 2 ? ' (recorrência)' : ''), detalhe: resumo }
      : { valor: 'Não', titulo: 'Critérios não preenchidos', detalhe: resumo };
  }
});

})();
