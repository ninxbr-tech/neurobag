#!/usr/bin/env node
/*
 * Gera o PDF 16:9 da avaliação crítica a partir do JSON produzido por preparar.py.
 *   node gerar_pdf.js avaliacao.pronta.json saida.pdf [--html saida.html]
 * Usa o Chromium do Playwright. Fontes Inter (OFL) e logo embutidos.
 * Falha se algum slide transbordar depois de redistribuir as perguntas.
 */
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright não encontrado. Instale com: npm i playwright (ou use o Chromium do ambiente).');
  process.exit(1);
}

const ASSETS = path.join(__dirname, '..', 'assets');
const args = process.argv.slice(2);
if (args.length < 2) { console.error('uso: node gerar_pdf.js entrada.pronta.json saida.pdf [--html saida.html]'); process.exit(2); }
const [entrada, saida] = args;
const htmlOut = args.includes('--html') ? args[args.indexOf('--html') + 1] : null;
const D = JSON.parse(fs.readFileSync(entrada, 'utf8'));

// ---------------------------------------------------------------- utilidades
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (x, d = 2) => (x === null || x === undefined || Number.isNaN(x)) ? '—'
  : (!Number.isFinite(x) ? '∞' : Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
const pct = (x, d = 1) => (x === null || x === undefined) ? '—' : nf(x * 100, d) + '%';
const pp = (x, d = 1) => nf(x * 100, d) + ' p.p.';
const fp = (p) => p === null || p === undefined ? '—' : (p < 0.001 ? '< 0,001' : nf(p, 3));
const ic = (a, b, d = 2) => `${nf(a, d)} a ${nf(b, d)}`;
const teto = (x) => Number.isFinite(x) ? Math.ceil(x) : '∞';
const logo = fs.readFileSync(path.join(ASSETS, 'logo.svg'), 'utf8');
const fonte = (peso) => `@font-face{font-family:"Inter";font-style:normal;font-weight:${peso};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ASSETS, 'fonts', `inter-latin-${peso}-normal.woff2`)).toString('base64')}) format("woff2");}`;
const css = [400, 500, 600, 700].map(fonte).join('\n') + fs.readFileSync(path.join(ASSETS, 'slides.css'), 'utf8');

const A = D.avaliacao || {};
const meta = A.meta || null;
const NIV = D.niveis_rotulos || {};
const art = D.artigo || {};
const curto = art.titulo_curto || art.titulo;
// "N Engl J Med 2018;379:215-25" já traz o ano: não repetir
const revistaAno = [art.revista, art.revista && String(art.revista).includes(String(art.ano)) ? '' : art.ano].filter(Boolean).join(' ');
const autores = String(art.autores || '');
const ponto = (s) => (/[.!?]$/.test(s) ? s : s + '.');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function classeNivel(n) {
  if (!n) return ['na', '?'];
  if (n === 'L' || n === 'LE') return ['ok', '+'];
  if (['SC', 'M'].includes(n)) return ['warn', '−'];
  if (['II', 'U'].includes(n)) return ['na', '?'];
  const quatro = meta && meta.niveis && (meta.niveis.includes('C') || meta.niveis.includes('VH'));
  if (n === 'C' || n === 'VH') return ['crit', '!'];
  if (n === 'S' || n === 'H') return quatro ? ['serious', '×'] : ['crit', '×'];
  return ['na', '?'];
}
function julg(n, peq = false, mostrarEn = false) {
  const [cl, s] = classeNivel(n);
  const r = NIV[n] || { pt: 'Sem julgamento', en: '' };
  return `<span class="julg${peq ? ' peq' : ''}"><span class="sim ${cl}">${s}</span>${esc(r.pt)}${mostrarEn && r.en ? ` <span class="nota" style="margin:0;font-weight:400">· ${esc(r.en)}</span>` : ''}</span>`;
}
function respChip(p) {
  if (!p.resposta) return '<span class="resp-chip vazio">não respondida</span>';
  return `<span class="resp-chip"><b>${esc(p.resposta)}</b>${esc(p.resposta_pt)}</span>`;
}

let nSlide = 0;
const slides = [];
function slide(kicker, titulo, corpo, extraClasse = '') {
  nSlide += 1;
  slides.push(`<section class="slide ${extraClasse}">
  <div class="topo"><div><p class="kicker">${esc(kicker)}</p><h2 class="titulo">${titulo}</h2></div></div>
  <div class="corpo">${corpo}</div>
  <div class="rodape"><span class="marca">${logo}NeuroBag · Journal Club</span><span>${esc(curto)}</span><span>${nSlide}</span></div>
</section>`);
}

// ---------------------------------------------------------------- capa
function capa() {
  nSlide += 1;
  const g = A.geral || {};
  const chips = [D.desenho && D.desenho.rotulo, meta ? `${meta.nome} · ${meta.versao}` : 'Sem ferramenta de risco de viés aplicável']
    .filter(Boolean).map((c) => `<span class="chip-capa">${esc(c)}</span>`).join('');
  const autoria = [autores, revistaAno].filter(Boolean).join(' · ');
  const ids = [art.doi ? `DOI ${art.doi}` : '', art.pmid ? `PMID ${art.pmid}` : ''].filter(Boolean).join(' · ');
  slides.push(`<section class="slide capa">
  <div class="marca">${logo}<span>NeuroBag</span></div>
  <div>
    <p class="kicker">Journal Club · Avaliação crítica</p>
    <h1>${esc(art.titulo)}</h1>
    <p class="meta-capa">${esc(autoria)}<br>${esc(ids)}</p>
    <div class="linha-chips">${chips}</div>
    ${g.final ? `<div class="veredito">Risco de viés geral: ${julg(g.final)}</div>` : ''}
  </div>
  <div class="pe"><span>Preparado em ${esc(D.preparado_em || '')} · texto completo: ${esc(art.fonte_texto || '')}</span><span>${D.revisado_por ? `Preparada com apoio de IA · revisada por ${esc(D.revisado_por)}` : 'Preparada com apoio de inteligência artificial'}</span></div>
</section>`);
}

// ---------------------------------------------------------------- ficha
function ficha() {
  const f = D.ficha || {};
  const ehExp = A.ferramenta === 'robins-e';
  const itens = [
    ['População', f.populacao], [ehExp ? 'Exposição' : (A.ferramenta === 'quadas-3' ? 'Teste índice' : 'Intervenção'), f.intervencao || f.exposicao],
    [A.ferramenta === 'quadas-3' ? 'Padrão de referência' : 'Comparador', f.comparador], ['Desfechos', f.desfechos],
    ['Participantes', f.n], ['Seguimento', f.seguimento], ['Local', f.local], ['Financiamento e conflitos', [f.financiamento, f.conflitos].filter(Boolean).join(' · ')],
  ].filter(([, v]) => v);
  // duas colunas de rótulo e valor, preenchidas em ordem (coluna da esquerda primeiro)
  const meio = Math.ceil(itens.length / 2);
  const coluna = (lst) => `<div>${lst.map(([k, v]) => `<div class="par"><span class="k">${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
  const corpo = `${f.pergunta ? `<div class="cartao azul" style="margin-bottom:8px"><h3>Pergunta do estudo</h3><p>${esc(f.pergunta)}</p></div>` : ''}
  <div class="ficha">${coluna(itens.slice(0, meio))}${coluna(itens.slice(meio))}</div>
  <div class="cartao lilas" style="margin-top:12px"><h3>Desenho</h3><p><b>${esc(D.desenho.rotulo)}.</b> ${esc(D.desenho.descricao || '')}</p>${D.desenho.justificativa ? `<p class="nota">${esc(D.desenho.justificativa)}</p>` : ''}</div>`;
  slide('Ficha do estudo', ehExp ? 'PECO e desenho' : 'PICO e desenho', corpo);
}

// ---------------------------------------------------------------- o que foi avaliado
function avaliado() {
  if (!meta) {
    const porque = D.desenho.tipo === 'caso_controle'
      ? 'O ROBINS-E (24/03/2024) foi desenhado para estudos de coorte; o documento oficial prevê estendê-lo a estudos de caso-controle, mas essa variante ainda não existe.'
      : `O desenho deste artigo (${esc(D.desenho.rotulo)}) não é coberto por RoB 2, ROBINS-I V2, ROBINS-E, QUADAS-3 nem ROBIS.`;
    slide('Avaliação de risco de viés', 'Nenhuma ferramenta se aplica', `<div class="cartao azul"><p>${porque} A avaliação abaixo se limita à ficha do estudo, à análise estatística e aos pontos de discussão.</p></div>`);
    return;
  }
  const linhas = [
    ['Ferramenta', `${meta.nome} — ${meta.titulo}`], ['Versão', meta.versao],
    meta.variante ? ['Variante', meta.variante] : null, meta.efeito ? ['Efeito de interesse', meta.efeito] : null,
    A.resultado_avaliado ? ['Resultado avaliado', A.resultado_avaliado] : null,
    A.alvo ? [A.ferramenta === 'quadas-3' ? 'Estudo de acurácia ideal' : (A.ferramenta === 'robis' ? 'Pergunta-alvo' : 'Ensaio-alvo'), A.alvo] : null,
    A.confundidores && A.confundidores.length ? ['Fatores de confusão considerados', A.confundidores.join('; ')] : null,
    ['Fontes consultadas', [art.fonte_texto].concat(art.fontes_extras || []).join('; ')],
  ].filter(Boolean);
  let tri = '';
  if (A.triagem_lista) {
    tri = `<div class="cartao" style="margin-top:14px"><h3>Triagem (parte B)</h3><table class="perg"><tbody>${A.triagem_lista.map((p) => `<tr><td class="num">${esc(p.id)}</td><td class="rot">${esc(p.pt)}</td><td class="resp">${respChip(p)}</td><td>${esc(p.evidencia)}</td></tr>`).join('')}</tbody></table>${A.geral && A.geral.triagem_corta ? `<p class="nota">A triagem leva direto ao pior nível; os domínios não são avaliados.</p>` : ''}</div>`;
  }
  const aviso = A.ferramenta === 'robins-i-v2' ? '<p class="nota">O ROBINS-I V2 (20/11/2025) ainda está em consulta pública e pode mudar.</p>' : '';
  slide('O que foi avaliado', esc(meta.nome), `<table class="num"><tbody>${linhas.map(([k, v]) => `<tr><td style="width:260px;font-weight:600;color:var(--ink-list)">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody></table>${tri}${aviso}`);
}

// ---------------------------------------------------------------- domínios
function pesoPergunta(p) { return 60 + (p.evidencia || '').length + (p.fonte || '').length * 0.6 + (p.pt || '').length * 0.4; }
function blocosPerguntas(perguntas, orcamento) {
  const visiveis = perguntas.filter((p) => p.resposta && p.resposta !== 'NA');
  const out = []; let atual = []; let soma = 0;
  for (const p of visiveis) {
    const w = pesoPergunta(p);
    if (atual.length && (soma + w > orcamento || atual.length >= 7)) { out.push(atual); atual = []; soma = 0; }
    atual.push(p); soma += w;
  }
  if (atual.length) out.push(atual);
  return out.length ? out : [[]];
}
function dominios(orcamento) {
  for (const d of A.dominios_lista || []) {
    const blocos = blocosPerguntas(d.perguntas, orcamento);
    const na = d.perguntas.filter((p) => p.resposta === 'NA' || !p.resposta).map((p) => p.id);
    blocos.forEach((bl, i) => {
      const ultimo = i === blocos.length - 1;
      const tabela = `<table class="perg"><thead><tr><th>Nº</th><th>Pergunta (rótulo NeuroBag)</th><th>Resposta</th><th>Evidência no artigo</th></tr></thead><tbody>
      ${bl.map((p) => `<tr><td class="num">${esc(p.id)}</td><td class="rot">${esc(p.pt)}</td><td class="resp">${respChip(p)}</td><td>${esc(p.evidencia)}${p.fonte ? ` <span class="fonte">(${esc(p.fonte)})</span>` : ''}</td></tr>`).join('')}
      </tbody></table>`;
      const notaNa = ultimo && na.length ? `<p class="nota">Não se aplicam neste caminho: ${na.map(esc).join(', ')}.</p>` : '';
      let fim = '';
      if (ultimo) {
        const sob = !d.sobrescrito ? '' : (d.sugerido ? ` <span class="tag cinza">algoritmo sugeriu: ${esc((NIV[d.sugerido] || {}).pt)}</span>` : ' <span class="tag cinza">julgamento do avaliador</span>');
        const extra = [];
        if (d.direcao) extra.push(`Direção provável do viés: ${esc(d.direcao)}.`);
        if (d.ameaca_conclusoes) extra.push(`Ameaça as conclusões: ${esc(d.ameaca_conclusoes)}.`);
        if (d.aplicabilidade) extra.push(`Aplicabilidade: ${esc((NIV[d.aplicabilidade] || {}).pt)} — ${esc(d.aplicabilidade_justificativa)}`);
        fim = `<div class="justif"><span class="rotulo">Julgamento</span><div>${julg(d.final)}${sob}<div style="margin-top:4px">${esc(d.justificativa)}</div>${extra.length ? `<div class="nota">${extra.join(' ')}</div>` : ''}</div></div>`;
      }
      const sufixo = blocos.length > 1 ? ` <span class="tag cinza">${i + 1}/${blocos.length}</span>` : '';
      slide(`${meta.nome} · ${d.id}`, `${esc(d.nome)}${sufixo}`, tabela + notaNa + fim);
    });
  }
}

// ---------------------------------------------------------------- semáforo
function semaforo() {
  if (!meta) return;
  const g = A.geral || {};
  const ehQ = A.ferramenta === 'quadas-3';
  const ehE = A.ferramenta === 'robins-e';
  const cab = `<tr><th>Domínio</th><th></th><th>Risco de viés</th>${ehQ ? '<th>Aplicabilidade</th>' : ''}${ehE ? '<th>Ameaça as conclusões?</th>' : ''}</tr>`;
  const linhas = (A.dominios_lista || []).map((d) => `<tr><td>${esc(d.id)}</td><td>${esc(d.nome)}</td><td>${julg(d.final, true)}</td>${ehQ ? `<td>${d.aplicabilidade ? julg(d.aplicabilidade, true) : '—'}</td>` : ''}${ehE ? `<td>${esc(d.ameaca_conclusoes || '—')}</td>` : ''}</tr>`).join('');
  const geral = `<tr class="geral"><td>Geral</td><td>${g.triagem_corta ? 'Triagem: resultado não avaliável' : 'Julgamento geral'}</td><td>${julg(g.final, true)}</td>${ehQ ? `<td>${g.aplicabilidade ? julg(g.aplicabilidade, true) : '—'}</td>` : ''}${ehE ? `<td>${esc(g.ameaca_conclusoes || '—')}</td>` : ''}</tr>`;
  // ROBIS: a fase 3 define o risco final; vem antes do semáforo
  if (g.fase3) {
    const tab = `<table class="perg"><thead><tr><th>Nº</th><th>Pergunta (rótulo NeuroBag)</th><th>Resposta</th><th>Evidência</th></tr></thead><tbody>${g.fase3.map((p) => `<tr><td class="num">${esc(p.id)}</td><td class="rot">${esc(p.pt)}</td><td class="resp">${respChip(p)}</td><td>${esc(p.evidencia)}${p.fonte ? ` <span class="fonte">(${esc(p.fonte)})</span>` : ''}</td></tr>`).join('')}</tbody></table>`;
    slide(`${meta.nome} · Fase 3`, 'Risco de viés da revisão', `${tab}<div class="justif"><span class="rotulo">Julgamento</span><div>${julg(g.final)}</div></div>`);
  }
  const sob = !g.sobrescrito ? '' : (g.sugerido
    ? `<p class="nota">O algoritmo sugeriu ${esc((NIV[g.sugerido] || {}).pt)}; o avaliador escolheu ${esc((NIV[g.final] || {}).pt)} e justificou acima.</p>`
    : '<p class="nota">Julgamento geral do avaliador: a ferramenta não define o resultado por algoritmo neste caso.</p>');
  const leg = `<p class="nota">Símbolos: + baixo · − preocupação intermediária · × alto/grave · ! crítico/muito alto · ? informação insuficiente.</p>`;
  slide('Resumo do risco de viés', 'Semáforo por domínio', `<table class="semaforo"><thead>${cab}</thead><tbody>${linhas}${geral}</tbody></table>
  <div class="justif"><span class="rotulo">Por quê</span><div>${esc(g.justificativa)}${g.direcao ? `<div class="nota">Direção provável do viés: ${esc(g.direcao)}.</div>` : ''}</div></div>${sob}${leg}`);
}

// ---------------------------------------------------------------- forest plot (SVG estático)
function forest(rows, { razao = true, rotEsq = '← menor no grupo intervenção', rotDir = 'maior no grupo intervenção →', largura = 1168 } = {}) {
  const colRot = 330, colVal = 230, colPeso = rows.some((r) => r.peso !== undefined) ? 70 : 0;
  const plotW = largura - colRot - colVal - colPeso - 24;
  const hRow = 30, topo = 26, h = topo + rows.length * hRow + 56;
  const vals = rows.flatMap((r) => [r.lo, r.hi, r.est]).filter((v) => Number.isFinite(v) && (!razao || v > 0));
  const nulo = razao ? 1 : 0;
  let mn = Math.min(nulo, ...vals), mx = Math.max(nulo, ...vals);
  const T = razao ? Math.log : (x) => x;
  if (razao) { mn = Math.max(mn, 0.01); mx = Math.min(mx, 100); }
  let a = T(mn), b = T(mx); const pad = (b - a || 1) * 0.08; a -= pad; b += pad;
  const X = (v) => colRot + 12 + ((T(Math.min(Math.max(v, razao ? Math.exp(a) : a), razao ? Math.exp(b) : b)) - a) / (b - a)) * plotW;
  let ticks;
  if (razao) {
    const dentro = (lst) => lst.filter((t) => T(t) >= a && T(t) <= b);
    ticks = dentro([0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100]);
    if (ticks.length < 4) ticks = dentro([0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 10]);
  }
  else { const passo = Math.pow(10, Math.floor(Math.log10((b - a) / 4 || 1))); const m = [1, 2, 5].map((k) => k * passo).find((s) => (b - a) / s <= 6) || passo * 10; ticks = []; for (let t = Math.ceil(a / m) * m; t <= b; t += m) ticks.push(+t.toFixed(10)); }
  const y0 = topo, yAx = topo + rows.length * hRow + 6;
  const ink = '#223548', meta2 = '#475e75', azul = '#0057d2';
  let s = `<svg class="forest" width="${largura}" height="${h}" viewBox="0 0 ${largura} ${h}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<text x="0" y="14" font-size="12" font-weight="600" fill="${meta2}" letter-spacing=".05em">DESFECHO</text>`;
  s += `<text x="${largura - colPeso - colVal + 8}" y="14" font-size="12" font-weight="600" fill="${meta2}">ESTIMATIVA (IC 95%)</text>`;
  if (colPeso) s += `<text x="${largura - colPeso + 8}" y="14" font-size="12" font-weight="600" fill="${meta2}">PESO</text>`;
  for (const t of ticks) s += `<line x1="${X(t)}" y1="${y0}" x2="${X(t)}" y2="${yAx}" stroke="#e7e7e7" stroke-width="1"/>`;
  s += `<line x1="${X(nulo)}" y1="${y0 - 4}" x2="${X(nulo)}" y2="${yAx}" stroke="${meta2}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  rows.forEach((r, i) => {
    const y = y0 + i * hRow + hRow / 2;
    const peso = r.tipo === 'combinado' ? 600 : 400;
    s += `<text x="0" y="${y + 5}" font-size="14" font-weight="${peso}" fill="${ink}">${esc(r.rotulo).slice(0, 48)}</text>`;
    if (Number.isFinite(r.lo) && Number.isFinite(r.hi)) {
      const x1 = X(r.lo), x2 = X(r.hi);
      if (r.tipo === 'combinado') {
        const xe = X(r.est);
        s += `<polygon points="${x1},${y} ${xe},${y - 8} ${x2},${y} ${xe},${y + 8}" fill="${azul}" stroke="#fff" stroke-width="2"/>`;
      } else {
        s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${azul}" stroke-width="2" stroke-linecap="round"/>`;
        const lado = r.peso !== undefined ? 8 + Math.sqrt(r.peso) * 14 : 10;
        s += `<rect x="${X(r.est) - lado / 2}" y="${y - lado / 2}" width="${lado}" height="${lado}" rx="2" fill="${azul}" stroke="#fff" stroke-width="2"/>`;
      }
    }
    s += `<text x="${largura - colPeso - colVal + 8}" y="${y + 5}" font-size="14" fill="${ink}" font-weight="${peso}" style="font-variant-numeric:tabular-nums">${esc(r.medida ? r.medida + ' ' : '')}${nf(r.est)} (${ic(r.lo, r.hi)})</text>`;
    if (colPeso && r.peso !== undefined) s += `<text x="${largura - colPeso + 8}" y="${y + 5}" font-size="14" fill="${ink}">${pct(r.peso)}</text>`;
  });
  s += `<line x1="${colRot + 12}" y1="${yAx}" x2="${colRot + 12 + plotW}" y2="${yAx}" stroke="#c2c2c2" stroke-width="1"/>`;
  const casas = (t) => (Number.isInteger(t) ? 0 : (Math.round(t * 10) === t * 10 ? 1 : 2));
  for (const t of ticks) s += `<text x="${X(t)}" y="${yAx + 18}" font-size="12" fill="${meta2}" text-anchor="middle">${nf(t, casas(t))}</text>`;
  s += `<text x="${X(nulo) - 8}" y="${yAx + 38}" font-size="12" fill="${meta2}" text-anchor="end">${esc(rotEsq)}</text>`;
  s += `<text x="${X(nulo) + 8}" y="${yAx + 38}" font-size="12" fill="${meta2}">${esc(rotDir)}</text>`;
  return s + '</svg>';
}

// ---------------------------------------------------------------- resultados e estatística
const R = D.estatistica_resultados || {};
const E = D.estatistica || {};
function resultados() {
  const linhas = [];
  const rowsForest = [];
  for (const b of R.binarios || []) {
    const r = b.resultado; const pub = b.publicado;
    linhas.push(`<tr><td>${esc(b.nome)}<div class="nota" style="margin:0">${esc(b.fonte || '')}</div></td>
      <td class="r">${b.eventos_int}/${b.n_int} (${pct(r.risco_intervencao[0])})</td><td class="r">${b.eventos_ctrl}/${b.n_ctrl} (${pct(r.risco_controle[0])})</td>
      <td class="r">${pub ? `${esc(pub.medida || '')} ${nf(pub.estimativa)} (${ic(pub.ic_inf, pub.ic_sup)})${pub.p !== undefined ? `<br>p ${fp(pub.p)}` : ''}` : '—'}</td>
      <td class="r">RR ${nf(r.rr[0])} (${ic(r.rr[1], r.rr[2])})<br>DR ${pp(r.diferenca_risco[0])} (${nf(r.diferenca_risco[1] * 100, 1)} a ${nf(r.diferenca_risco[2] * 100, 1)})</td></tr>`);
    rowsForest.push({ rotulo: b.nome, medida: 'RR', est: r.rr[0], lo: r.rr[1], hi: r.rr[2] });
  }
  for (const e of R.estimativas || []) {
    linhas.push(`<tr><td>${esc(e.nome)}<div class="nota" style="margin:0">${esc(e.fonte || '')}</div></td><td class="r">—</td><td class="r">—</td>
      <td class="r">${esc(e.medida)} ${nf(e.estimativa)} (${ic(e.ic_inf, e.ic_sup)})${e.p !== undefined ? `<br>p ${fp(e.p)}` : ''}</td>
      <td class="r">p pelo IC: ${fp(e.resultado.coerencia.p_recalculado)}</td></tr>`);
    if (['RR', 'OR', 'HR', 'IRR'].includes((e.medida || '').toUpperCase())) rowsForest.push({ rotulo: e.nome, medida: e.medida, est: e.estimativa, lo: e.ic_inf, hi: e.ic_sup });
  }
  for (const c of R.continuos || []) {
    const r = c.resultado;
    linhas.push(`<tr><td>${esc(c.nome)}<div class="nota" style="margin:0">${esc(c.fonte || '')}</div></td><td class="r">${nf(c.media_int, 1)} ± ${nf(c.dp_int, 1)} (n ${c.n_int})</td><td class="r">${nf(c.media_ctrl, 1)} ± ${nf(c.dp_ctrl, 1)} (n ${c.n_ctrl})</td>
      <td class="r">${c.publicado ? `${nf(c.publicado.estimativa)} (${ic(c.publicado.ic_inf, c.publicado.ic_sup)})` : '—'}</td><td class="r">DM ${nf(r.dm[0])} (${ic(r.dm[1], r.dm[2])})<br>p ${fp(r.p)}</td></tr>`);
  }
  if (!linhas.length) return;
  const tabela = `<table class="num"><thead><tr><th>Desfecho</th><th style="text-align:right">Intervenção</th><th style="text-align:right">Controle</th><th style="text-align:right">Publicado</th><th style="text-align:right">Recalculado</th></tr></thead><tbody>${linhas.join('')}</tbody></table>`;
  const fr = rowsForest.length ? `<div style="margin-top:14px">${forest(rowsForest.slice(0, 6), { rotEsq: (E.forest_rotulos || {}).esquerda || '← menor no grupo intervenção', rotDir: (E.forest_rotulos || {}).direita || 'maior no grupo intervenção →' })}</div>` : '';
  const outraMedida = (R.binarios || []).some((b) => b.publicado && (b.publicado.medida || 'RR').toUpperCase() !== 'RR');
  const notaMedida = outraMedida ? ' As estimativas publicadas vêm de outro modelo (por exemplo, HR de Cox); o RR recalculado é bruto e serve para conferir direção e ordem de grandeza.' : '';
  slide('Resultados principais', 'Publicado e recalculado', tabela + fr + `<p class="nota">RR e DR recalculados dos números brutos (IC de Katz e de Newcombe). DR em pontos percentuais, intervenção menos controle.${notaMedida}</p>`);
}

function textoNnt(n) {
  if (!n) return '—';
  const icx = n.ic;
  let t = n.tipo === 'nenhum' ? 'sem diferença' : `${n.tipo} ${teto(n.valor)}`;
  if (icx.cruza_zero) t += ` (IC 95%: NNT ${teto(icx.nnt_de)} a ∞ a NNH ${teto(icx.nnh_de)})`;
  else t += ` (IC 95% ${teto(icx.de)} a ${teto(icx.ate)})`;
  return t;
}
function alertas(lst) { return (lst || []).map((a) => `<div class="alerta"><span class="sim">!</span><span>${esc(a)}</span></div>`).join(''); }

function estatistica() {
  const cartoes = [];
  for (const b of R.binarios || []) {
    const r = b.resultado; const fr = r.fragilidade;
    const c = r.comparacao;
    cartoes.push(`<div class="cartao"><h3>${esc(b.nome)}</h3>
      <p>Diferença de risco ${pp(r.diferenca_risco[0])} (IC 95% ${nf(r.diferenca_risco[1] * 100, 1)} a ${nf(r.diferenca_risco[2] * 100, 1)}); ${r.rr[0] <= 1 ? `RRR ${pct(r.rrr[0])}` : `aumento relativo do risco ${pct(r.rr[0] - 1)}`}; OR ${nf(r.or[0])} (${ic(r.or[1], r.or[2])}).</p>
      <p><b>${textoNnt(r.nnt)}</b></p>
      <p>Fisher exato: p ${fp(r.p_fisher)}.${fr && fr.aplicavel ? ` <b>Índice de fragilidade ${fr.indice}</b>: bastaria trocar o desfecho de ${plural(fr.indice, 'paciente', 'pacientes')} do grupo ${esc(fr.grupo_alterado)} para o resultado perder a significância.` : (fr ? ' Índice de fragilidade não se aplica (resultado não significativo).' : '')}</p>
      ${c && c.publicado ? `<p>Coerência do publicado: p recalculado pelo IC ${fp(c.coerencia.p_recalculado)}${b.publicado && b.publicado.p !== undefined ? ` (publicado ${fp(b.publicado.p)})` : ''}${(c.coerencia.alertas || []).length ? '.' : ', sem discrepância.'}</p>` : ''}
      ${r.mcid ? `<p>MCID (${pp(r.mcid.valor)}): ${esc(r.mcid.leitura)}.</p>` : ''}
      ${c ? alertas((c.coerencia.alertas || []).concat(c.alerta ? [c.alerta] : [])) : ''}${r.correcao_zero ? '<p class="nota">Correção de 0,5 aplicada por célula zero.</p>' : ''}</div>`);
  }
  for (const e of R.estimativas || []) {
    const r = e.resultado;
    cartoes.push(`<div class="cartao"><h3>${esc(e.nome)}</h3><p>${esc(e.medida)} ${nf(e.estimativa)} (IC 95% ${ic(e.ic_inf, e.ic_sup)}); p publicado ${fp(e.p)}; p recalculado pelo IC ${fp(r.coerencia.p_recalculado)}.</p>
      ${r.nnt_tempo ? `<p>NNT no tempo avaliado (sobrevida no controle ${pct(r.nnt_tempo.s_controle)}): <b>${teto(Math.abs(r.nnt_tempo.valor))}</b>${r.nnt_tempo.valor < 0 ? ' (NNH)' : ''}.</p>` : ''}
      ${r.mcid ? `<p>MCID (${nf(r.mcid.valor)}): ${esc(r.mcid.leitura)}.</p>` : ''}${alertas(r.coerencia.alertas)}</div>`);
  }
  for (const c of R.continuos || []) {
    const r = c.resultado;
    cartoes.push(`<div class="cartao"><h3>${esc(c.nome)}</h3><p>Diferença de médias ${nf(r.dm[0])} (IC 95% ${ic(r.dm[1], r.dm[2])}; Welch, ${nf(r.gl, 0)} gl), p ${fp(r.p)}.</p>${r.mcid ? `<p>MCID (${nf(r.mcid.valor)}): ${esc(r.mcid.leitura)}.</p>` : ''}</div>`);
  }
  for (const a of R.acuracia || []) {
    const r = a.resultado;
    const l = (n, v, d = 1) => `<tr><td>${n}</td><td class="r">${v ? `${pct(v[0], d)} (${pct(v[1], d)} a ${pct(v[2], d)})` : '—'}</td></tr>`;
    cartoes.push(`<div class="cartao"><h3>${esc(a.nome)}</h3><table class="num"><tbody>${l('Sensibilidade', r.sensibilidade)}${l('Especificidade', r.especificidade)}${l('VPP', r.vpp)}${l('VPN', r.vpn)}
      <tr><td>RV+</td><td class="r">${nf(r.rv_pos[0])} (${ic(r.rv_pos[1], r.rv_pos[2])})</td></tr><tr><td>RV−</td><td class="r">${nf(r.rv_neg[0])} (${ic(r.rv_neg[1], r.rv_neg[2])})</td></tr></tbody></table>
      <p class="nota">Probabilidade pré-teste ${pct(r.pre_teste)}${a.pre_teste ? '' : ' (prevalência da amostra)'} → pós-teste ${pct(r.pos_teste_positivo)} se positivo e ${pct(r.pos_teste_negativo)} se negativo.</p></div>`);
  }
  for (const e of R.e_value || []) {
    const r = e.resultado;
    cartoes.push(`<div class="cartao"><h3>E-value · ${esc(e.nome)}</h3><p>Um confundidor não medido precisaria ter associação de RR <b>${nf(r.e_estimativa)}</b> com exposição e desfecho para anular a estimativa${r.e_ic !== undefined ? `, e de ${nf(r.e_ic)} para levar o IC a incluir o nulo` : ''}.</p></div>`);
  }
  for (let i = 0; i < cartoes.length; i += 4) {
    const parte = cartoes.slice(i, i + 4);
    const n = Math.ceil(cartoes.length / 4);
    slide('Análise estatística', `Recálculo e robustez${n > 1 ? ` <span class="tag cinza">${i / 4 + 1}/${n}</span>` : ''}`, `<div class="grade g2">${parte.join('')}</div>`);
  }
  for (const m of R.metanalise || []) {
    const r = m.resultado; const razao = ['RR', 'OR', 'HR'].includes(r.medida);
    const rows = (m.estudos || []).map((e, i) => ({ rotulo: e.nome || `Estudo ${i + 1}`, est: r.estudos[i][0], lo: r.estudos[i][1], hi: r.estudos[i][2], peso: r.pesos[i] }));
    rows.push({ rotulo: 'Efeitos aleatórios (DL)', tipo: 'combinado', medida: r.medida, est: r.aleatorio[0], lo: r.aleatorio[1], hi: r.aleatorio[2] });
    const texto = `<p class="nota">Efeitos aleatórios: ${r.medida} ${nf(r.aleatorio[0])} (${ic(r.aleatorio[1], r.aleatorio[2])}), p ${fp(r.p_aleatorio)} · efeito fixo ${nf(r.fixo[0])} (${ic(r.fixo[1], r.fixo[2])}) · I² ${pct(r.i2, 0)} · τ² ${nf(r.tau2, 3)} · Q ${nf(r.q, 1)} (${r.gl} gl, p ${fp(r.p_q)})${r.predicao ? ` · intervalo de predição ${ic(r.predicao[0], r.predicao[1])}` : ''}.</p>`;
    slide('Análise estatística', `Metanálise recalculada · ${esc(m.nome)}`, forest(rows.slice(-14), { razao, rotEsq: (E.forest_rotulos || {}).esquerda || '← menor no grupo intervenção', rotDir: (E.forest_rotulos || {}).direita || 'maior no grupo intervenção →' }) + texto);
  }
}

const STATUS = { ok: ['ok', '+', 'Adequado'], atencao: ['warn', '−', 'Com ressalvas'], problema: ['crit', '×', 'Problema'], sem_informacao: ['na', '?', 'Sem informação'], nao_se_aplica: ['na', '–', 'Não se aplica'] };
function checklist() {
  const itens = E.revisao_metodos || [];
  for (let i = 0; i < itens.length; i += 8) {
    const parte = itens.slice(i, i + 8);
    const n = Math.ceil(itens.length / 8);
    const linhas = parte.map((it) => { const [cl, s, rot] = STATUS[it.status] || STATUS.sem_informacao; return `<div class="item">${esc(it.item)}</div><div><span class="julg peq"><span class="sim ${cl}">${s}</span>${rot}</span></div><div>${esc(it.comentario)}</div>`; }).join('');
    slide('Análise estatística', `Revisão dos métodos${n > 1 ? ` <span class="tag cinza">${i / 8 + 1}/${n}</span>` : ''}`, `<div class="check"><div class="cab">Item</div><div class="cab">Situação</div><div class="cab">Comentário</div>${linhas}</div>`);
  }
}

function discussao() {
  const corpo = `${E.leitura_clinica ? `<div class="cartao azul" style="margin-bottom:16px"><h3>Leitura clínica dos resultados</h3><p>${esc(E.leitura_clinica)}</p></div>` : ''}
  <ol class="lista-disc">${(D.discussao || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>${D.conclusao ? `<div class="justif"><span class="rotulo">Conclusão</span><div>${esc(D.conclusao)}</div></div>` : ''}`;
  slide('Journal Club', 'Para discutir', corpo);
}

function referencias() {
  const refs = [];
  refs.push(`${ponto(autores)} ${ponto(String(art.titulo))} ${ponto(revistaAno)}${art.doi ? ` doi:${art.doi}` : ''}${art.pmid ? ` PMID ${art.pmid}` : ''}`);
  if (meta) refs.push(`${meta.citacao}. Ferramenta: ${meta.url}`);
  for (const r of D.referencias || []) refs.push(r);
  refs.push('Métodos estatísticos: Newcombe 1998 (Wilson e diferença de proporções); Altman 1998 (IC do NNT); Walsh 2014 (índice de fragilidade); Altman & Bland 2011 (p e IC); DerSimonian & Laird 1986; Higgins 2003 (I²) e 2009 (intervalo de predição); Simel 1991 (razões de verossimilhança); VanderWeele & Ding 2017 (E-value).');
  const lic = meta ? (meta.licenca.startsWith('CC') ? `${meta.nome} © dos autores, licença ${meta.licenca} (uso não comercial, sem obras derivadas). Os rótulos das perguntas neste PDF são da NeuroBag e não traduzem o texto oficial; consulte a ferramenta original.` : `${meta.nome}: ${meta.licenca} Os rótulos das perguntas são da NeuroBag; consulte a ferramenta original.`) : '';
  slide('Referências', 'Fontes, licenças e aviso', `<ol class="refs">${refs.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>
  <div class="aviso" style="margin-top:14px"><b>Sobre esta avaliação.</b> Preparada com apoio de inteligência artificial a partir do texto completo do artigo, com julgamentos calculados pelos algoritmos oficiais das ferramentas${D.revisado_por ? ` e revisada por ${esc(D.revisado_por)}` : ''}. Serve para discussão em Journal Club e não substitui a leitura do artigo nem a avaliação independente por dois revisores. ${esc(lic)}</div>`);
}

function montar(orcamento) {
  slides.length = 0; nSlide = 0;
  capa(); ficha(); avaliado(); dominios(orcamento); semaforo(); resultados(); estatistica(); checklist(); discussao(); referencias();
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(curto)} · Avaliação crítica · NeuroBag</title><style>${css}</style></head><body>${slides.join('\n')}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  let html; let transb = [];
  for (const orc of [1150, 900, 700, 520, 380]) {
    html = montar(orc);
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    transb = await page.evaluate(() => [...document.querySelectorAll('.slide')].map((s, i) => {
      const c = s.querySelector('.corpo'); if (!c) return null;
      return c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 ? i + 1 : null;
    }).filter(Boolean));
    const soDominios = transb.length === 0;
    if (soDominios) break;
  }
  if (htmlOut) fs.writeFileSync(htmlOut, html);
  if (transb.length) {
    console.error(`Texto transborda nos slides ${transb.join(', ')}. Encurte evidências, justificativas ou itens desses slides.`);
    await browser.close(); process.exit(3);
  }
  await page.pdf({ path: saida, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`PDF gerado: ${saida} (${nSlide} slides)`);
})().catch((e) => { console.error(e); process.exit(1); });
