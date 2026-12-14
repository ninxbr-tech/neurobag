/* NeuroBag — Calculadoras: Doenças desmielinizantes
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: 'edss', nome: 'EDSS / Sistemas Funcionais (FSS)', grupo: 'Doenças desmielinizantes',
  sinonimos: 'Expanded Disability Status Scale Kurtzke esclerose múltipla Functional Systems Score Neurostatus',
  descricao: 'Expanded Disability Status Scale de Kurtzke — estimativa a partir da graduação dos sistemas funcionais e da capacidade de deambulação.',
  ref: 'Kurtzke JF. Neurology 1983;33:1444-52. Kappos L. Neurostatus scoring definitions (neurostatus.net).',
  ocultarPontos: true,
  itens: [
    { tipo: 'titulo', label: 'Sistemas funcionais', hint: 'Grau 0 = normal; 1 = sinais sem incapacidade; 2 = incapacidade mínima; 3 = moderada; 4 = acentuada; 5–6 = grave/perda da função. Use as definições do Neurostatus.' },
    { id: 'vis', label: 'Visual', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6]] },
    { id: 'tro', label: 'Tronco encefálico', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]] },
    { id: 'pir', label: 'Piramidal', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6]] },
    { id: 'cer', label: 'Cerebelar', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]] },
    { id: 'sen', label: 'Sensitivo', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6]] },
    { id: 'vb', label: 'Vesical e intestinal', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6]] },
    { id: 'cbr', label: 'Cerebral (mental)', opcoes: [['0', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]] },
    { tipo: 'titulo', label: 'Deambulação' },
    { id: 'amb', label: 'Capacidade de marcha', opcoes: [
      ['Sem restrição — anda ≥ 500 m sem ajuda ou descanso', 0],
      ['Anda ≥ 300 m e < 500 m sem ajuda ou descanso (4,5)', 4.5],
      ['Anda ≥ 200 m e < 300 m sem ajuda ou descanso (5,0)', 5],
      ['Anda ≥ 100 m e < 200 m sem ajuda ou descanso (5,5)', 5.5],
      ['Apoio unilateral (bengala, muleta) para andar ≥ 100 m (6,0)', 6],
      ['Apoio bilateral constante para andar ≥ 20 m (6,5)', 6.5],
      ['Não anda ≥ 5 m mesmo com ajuda; cadeira de rodas, toca e transfere-se sozinho (7,0)', 7],
      ['Poucos passos; cadeira de rodas, precisa de ajuda para transferir-se (7,5)', 7.5],
      ['Restrito ao leito/cadeira; cuida de si, uso efetivo dos braços (8,0)', 8],
      ['Restrito ao leito grande parte do dia; algum uso efetivo dos braços (8,5)', 8.5],
      ['Acamado e dependente; consegue comunicar-se e comer (9,0)', 9],
      ['Totalmente dependente; não se comunica nem come/deglute efetivamente (9,5)', 9.5],
      ['Óbito por esclerose múltipla (10)', 10]] }
  ],
  calcular: function (v) {
    var ks = ['vis', 'tro', 'pir', 'cer', 'sen', 'vb', 'cbr', 'amb'];
    var falt = ks.filter(function (k) { return v[k] == null; }).length;
    if (falt) return { valor: '—', incompleto: (ks.length - falt) + ' de ' + ks.length + ' campos preenchidos' };
    var visC = [0, 1, 2, 2, 3, 3, 4][v.vis];
    var vbC = [0, 1, 2, 3, 3, 4, 5][v.vb];
    var g = [visC, v.tro, v.pir, v.cer, v.sen, vbC, v.cbr === 1 ? 0 : v.cbr];
    function n(x) { return g.filter(function (y) { return y === x; }).length; }
    var n1 = n(1), n2 = n(2), n3 = n(3), n4 = n(4), n5 = g.filter(function (y) { return y >= 5; }).length, fs;
    if (n5) fs = 5;
    else if (n4) fs = (n4 === 1 && !n3 && !n2) ? 4 : 4.5;
    else if (n3) fs = (n3 === 1 && !n2) ? 3 : ((n3 === 1 && n2 <= 2) || (n3 === 2 && !n2)) ? 3.5 : 4;
    else if (n2) fs = n2 === 1 ? 2 : n2 === 2 ? 2.5 : n2 <= 4 ? 3 : n2 === 5 ? 3.5 : 4;
    else if (n1) fs = n1 === 1 ? 1 : 1.5;
    else fs = 0;
    var edss = Math.max(fs, v.amb);
    var html = NB.tabela(['Sistema', 'Grau', 'Grau p/ EDSS'], [
      ['Visual', v.vis, visC], ['Tronco encefálico', v.tro, v.tro], ['Piramidal', v.pir, v.pir], ['Cerebelar', v.cer, v.cer],
      ['Sensitivo', v.sen, v.sen], ['Vesical/intestinal', v.vb, vbC], ['Cerebral', v.cbr, v.cbr]]);
    return { valor: edss, max: 10, titulo: 'EDSS estimado ' + String(edss).replace('.', ','),
      detalhe: 'Pelos SF: ' + String(fs).replace('.', ',') + (v.amb ? ' · pela deambulação: ' + String(v.amb).replace('.', ',') : '') + '. Confirme com as regras do Neurostatus.', html: html };
  }
});

NB.add({
  id: 'mcdonald', nome: 'Critérios de McDonald 2024 (rev. 2025)', grupo: 'Doenças desmielinizantes',
  sinonimos: 'esclerose múltipla diagnóstico DIS DIT central vein sign PRL kFLC RIS',
  descricao: 'Diagnóstico de esclerose múltipla pela revisão de 2024 dos critérios de McDonald (publicada em 2025): nervo óptico como 5ª topografia, CVS/PRL, índice kFLC e RIS.',
  ref: 'Montalban X et al. Diagnosis of multiple sclerosis: 2024 revisions of the McDonald criteria. Lancet Neurol 2025;24:850-65. Não aplicar em crianças com primeiro evento tipo ADEM; pesquisar anti-MOG em < 12 anos.',
  ocultarPontos: true,
  itens: [
    { id: 'ap', label: 'Apresentação', opcoes: [
      ['Ataque clínico típico de doença desmielinizante (ex.: neurite óptica, mielite parcial, síndrome de tronco)', 1],
      ['Progressão clínica desde o início, por ≥ 12 meses (forma progressiva)', 2],
      ['Achado incidental de imagem, sem sintomas (síndrome radiologicamente isolada — RIS)', 3],
      ['Sintomas não específicos de EM (cefaleia, fadiga, queixas inespecíficas)', 4]] },
    { tipo: 'titulo', label: 'Disseminação no espaço — topografias com ≥ 1 lesão típica', hint: 'Nervo óptico: RM de órbita, OCT (diferença interocular pRNFL ≥ 6 µm ou GCIPL ≥ 4 µm) ou PEV, sem outra explicação.' },
    { id: 'pv', tipo: 'check', label: 'Periventricular' },
    { id: 'jc', tipo: 'check', label: 'Cortical / justacortical' },
    { id: 'it', tipo: 'check', label: 'Infratentorial' },
    { id: 'sc', tipo: 'check', label: 'Medula espinal' },
    { id: 'on', tipo: 'check', label: 'Nervo óptico' },
    { id: 'sc2', tipo: 'check', label: '≥ 2 lesões medulares (suficiente para DIS na forma progressiva)', mostrarSe: function (v) { return v.ap === 2; } },
    { tipo: 'titulo', label: 'Evidências adicionais' },
    { id: 'dit', tipo: 'check', label: 'Disseminação no tempo na RM (lesões captantes e não captantes simultâneas, ou lesão nova em RM de seguimento)' },
    { id: 'csf', tipo: 'check', label: 'LCR positivo (bandas oligoclonais específicas OU índice kFLC elevado)' },
    { id: 'cvs', tipo: 'check', label: 'Sinal da veia central "Select 6" (≥ 6 lesões CVS+, ou maioria se < 10 lesões)' },
    { id: 'prl', tipo: 'check', label: '≥ 1 lesão com borda paramagnética (PRL)' },
    { tipo: 'titulo', label: 'Contexto' },
    { id: 'risco', tipo: 'check', label: 'Idade > 50 anos, fatores de risco vascular ou enxaqueca' },
    { id: 'nbe', tipo: 'check', label: 'Diagnósticos alternativos considerados — não há explicação melhor' }
  ],
  calcular: function (v) {
    if (v.ap == null) return { valor: '—', incompleto: 'Selecione a apresentação' };
    var regs = ['pv', 'jc', 'it', 'sc', 'on'].filter(function (k) { return v[k]; });
    var n = regs.length;
    var dis = n >= 2 || (v.ap === 2 && v.sc2);
    var ok = false, via = '';
    if (v.ap === 1 || v.ap === 2) {
      if (n >= 4) { ok = true; via = 'DIS em ' + n + ' topografias (dispensa DIT/LCR)'; }
      else if (dis && (v.dit || v.csf || v.cvs)) { ok = true; via = 'DIS + ' + [v.dit && 'DIT', v.csf && 'LCR positivo', v.cvs && 'Select 6'].filter(Boolean).join(' / '); }
      else if (n === 1 && (v.dit || v.csf) && (v.cvs || v.prl)) { ok = true; via = '1 topografia + ' + (v.dit ? 'DIT' : 'LCR positivo') + ' + ' + (v.cvs ? 'Select 6' : 'PRL'); }
    } else if (dis && (v.dit || v.csf || v.cvs)) {
      ok = true; via = 'DIS + ' + [v.dit && 'DIT', v.csf && 'LCR positivo', v.cvs && 'Select 6'].filter(Boolean).join(' / ');
    }
    var avisos = [];
    if (!v.nbe) avisos.push('Confirme que não há explicação melhor (mimetizadores, NMOSD, MOGAD).');
    if (ok && v.risco && !(v.sc || v.csf || v.cvs)) {
      return { valor: 'Indet.', titulo: 'Indeterminado — buscar evidência adicional', detalhe: via + '. Em > 50 anos ou com fatores de risco, recomenda-se lesão medular, LCR positivo ou Select 6. ' + avisos.join(' ') };
    }
    if (ok) return { valor: 'Sim', titulo: 'Critérios de EM preenchidos' + (v.ap === 2 ? ' (curso progressivo)' : v.ap >= 3 ? ' (apresentação ' + (v.ap === 3 ? 'RIS' : 'não específica') + ')' : ''), detalhe: via + '. ' + avisos.join(' ') };
    var falta = n === 0 && !v.sc2 ? 'Nenhuma topografia marcada.' : !dis && n === 1 && v.ap <= 2 ? 'Com 1 topografia são necessários (DIT ou LCR+) E (Select 6 ou PRL).' : !dis ? 'Sem DIS (≥ 2 topografias).' : 'DIS presente, mas falta DIT, LCR positivo ou Select 6.';
    return { valor: 'Não', titulo: 'Critérios não preenchidos', detalhe: falta + ' ' + avisos.join(' ') };
  }
});

})();
