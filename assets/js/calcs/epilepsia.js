/* NeuroBag — Calculadoras: Epilepsia
   Registre novas calculadoras com NB.add({...}). Formato: ver assets/js/calc-engine.js */
(function () {

NB.add({
  id: '2helps2b', nome: '2HELPS2B', grupo: 'Epilepsia',
  sinonimos: 'EEG contínuo crise eletrográfica risco cEEG',
  descricao: 'Risco de crises eletrográficas em pacientes hospitalizados submetidos a EEG contínuo, a partir da primeira hora de registro (0–7).',
  ref: 'Struck AF et al. JAMA Neurol 2017;74:1419-24. Struck AF et al. Ann Neurol 2020;87:618-25 (duração do monitoramento).',
  itens: [
    { tipo: 'check', label: 'Frequência > 2 Hz de qualquer padrão periódico ou rítmico', pontos: 1 },
    { tipo: 'check', label: 'Descargas epileptiformes esporádicas', pontos: 1 },
    { tipo: 'check', label: 'LPD, BIPD ou LRDA (descargas periódicas lateralizadas/bilaterais independentes ou atividade delta rítmica lateralizada)', pontos: 1 },
    { tipo: 'check', label: 'Características "plus" (atividade rítmica, rápida ou ondas agudas sobrepostas)', pontos: 1 },
    { tipo: 'check', label: 'Crise epiléptica prévia (história remota ou crise suspeita nesta internação)', pontos: 1 },
    { tipo: 'check', label: 'BIRDs — descargas rítmicas breves potencialmente ictais', pontos: 2 }
  ],
  interpretar: function (t) {
    var r = ['< 5%', '12%', '27%', '50%', '73%', '> 85%', '> 85%', '> 85%'][t];
    return { titulo: 'Risco de crise eletrográfica ≈ ' + r, detalhe: t === 0 ? 'Escore 0: 1 h de EEG pode ser suficiente (risco < 5% em 72 h)' : 'Escore ≥ 1: manter EEG contínuo por ≥ 24 h' };
  }
});

})();
