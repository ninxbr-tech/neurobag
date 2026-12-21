#!/usr/bin/env node
/*
 * Gera o PPT editável (.pptx, 16:9) da avaliação crítica, com os mesmos slides do PDF.
 *   node gerar_pptx.js avaliacao.pronta.json saida.pptx
 *
 * Como funciona: monta o mesmo HTML do PDF (conteudo.js) com a fonte Arial, mede no
 * Chromium a posição de cada elemento e recria tudo no PowerPoint com objetos editáveis:
 * caixas de texto, tabelas nativas, formas (cartões, linhas, círculos do semáforo) e o
 * gráfico de floresta desenhado com linhas e retângulos. Título e rubrica de cada slide
 * ficam em espaços reservados do layout; rodapé, logo e número do slide ficam no layout.
 *
 * Arial existe em qualquer PowerPoint, Google Slides e LibreOffice, então as quebras de
 * linha medidas aqui são as mesmas do arquivo aberto. Precisa de pptxgenjs (npm install
 * na pasta da skill) e do Playwright do ambiente.
 *
 * O PPTX é vendido fora do site: nunca vai para o repositório (que é público).
 */
const fs = require('fs');
const path = require('path');
let chromium; let PptxGenJS;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright não encontrado.'); process.exit(1); }
try { PptxGenJS = require('pptxgenjs'); } catch (e) {
  console.error('pptxgenjs não encontrado. Rode: npm install --prefix ' + path.join(__dirname, '..'));
  process.exit(1);
}
const { criar, encaixar } = require('./conteudo');

const args = process.argv.slice(2);
if (args.length < 2) { console.error('uso: node gerar_pptx.js entrada.pronta.json saida.pptx'); process.exit(2); }
const [entrada, saida] = args;
const D = JSON.parse(fs.readFileSync(entrada, 'utf8'));

const FONTE = 'Arial';
const IN = (px) => +(px / 96).toFixed(4);          // 1280 px = 13,333 pol (LAYOUT_WIDE)
const PT = (px) => +(px * 0.75).toFixed(2);
// Símbolo do julgamento: cor escura para ter contraste sobre fundo claro; fundo suave nas tabelas
const TINTA = { ok: '0B7A1F', warn: '8A5A00', serious: 'B4501E', crit: 'B42324', na: '5B6B7B' };
const FUNDO = { ok: 'E6F6EC', warn: 'FFF4D6', serious: 'FDE9DF', crit: 'FBE4E4', na: 'EEF1F4' };

// ------------------------------------------------------------------ medição no navegador
// Roda dentro da página: devolve, para cada slide, a lista de objetos com posição em px.
function medir({ TINTA: TINTA_, FUNDO: FUNDO_ }) {
  const cor = (s) => {
    const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null;
    const p = m[1].split(',').map((v) => parseFloat(v));
    const a = p.length > 3 ? p[3] : 1; if (!(a > 0)) return null;
    return { hex: p.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase(), a };
  };
  const ret = (el, base) => { const r = el.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; };
  const nivel = (el) => ['ok', 'warn', 'serious', 'crit', 'na'].find((c) => el.classList.contains(c)) || 'warn';
  const visivel = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const alturaLinha = (cs) => (cs.lineHeight === 'normal' ? parseFloat(cs.fontSize) * 1.15 : parseFloat(cs.lineHeight));
  const estilo = (el) => {
    const cs = getComputedStyle(el);
    return {
      size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight, 10) >= 600, italic: cs.fontStyle === 'italic',
      color: (cor(cs.color) || { hex: '000000' }).hex, caps: cs.textTransform === 'uppercase',
      ls: cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing),
    };
  };
  const BLOCO = /^(block|flex|grid|list-item|table|table-row|table-cell)$/;

  // Junta o texto de um elemento em parágrafos de trechos com estilo.
  function paragrafos(raiz) {
    const novo = (el) => ({ runs: [], lh: alturaLinha(getComputedStyle(el)), align: alinh(getComputedStyle(el).textAlign) });
    const paras = [novo(raiz)];
    let quebraSuave = false;
    const atual = () => paras[paras.length - 1];
    const quebra = (el) => { if (atual().runs.length) paras.push(novo(el)); };
    const texto = (t, st) => {
      if (!t) return;
      const r = { t, ...st };
      if (quebraSuave) { r.soft = true; quebraSuave = false; }
      atual().runs.push(r);
    };
    (function andar(no) {
      // em flex, o espaço entre itens vem do "gap" do CSS: vira um espaço no texto
      const flex = no.nodeType === 1 && /flex/.test(getComputedStyle(no).display);
      const separa = () => { if (flex) texto(' ', estilo(no)); };
      for (const ch of no.childNodes) {
        if (ch.nodeType === 3) { if (ch.textContent.trim() || !flex) { texto(ch.textContent.replace(/\s+/g, ' '), estilo(ch.parentElement)); separa(); } continue; }
        if (ch.nodeType !== 1 || !visivel(ch) || ch instanceof SVGElement) continue;
        if (ch.tagName === 'BR') { quebraSuave = true; continue; }
        if (ch.classList.contains('sim')) {
          texto(ch.textContent.trim(), { ...estilo(ch), bold: true, color: TINTA_[nivel(ch)] });
          texto(' ', estilo(ch.parentElement));
          continue;
        }
        const d = getComputedStyle(ch).display;
        if (BLOCO.test(d) && !flex) { quebra(ch); andar(ch); quebra(ch); continue; }
        andar(ch);
        if (flex) separa(); else if (/^inline-(flex|block)$/.test(d)) texto(' ', estilo(ch));
      }
    })(raiz);
    // limpa espaços: no começo e no fim de cada parágrafo, e duplicados entre trechos
    const limpos = [];
    for (const p of paras) {
      const rs = [];
      for (const r of p.runs) {
        let t = r.t;
        const ant = rs[rs.length - 1];
        if ((!ant || /\s$/.test(ant.t)) && !r.soft) t = t.replace(/^\s+/, '');
        if (!t) continue;
        rs.push({ ...r, t: r.caps ? t.toUpperCase() : t });
      }
      while (rs.length && !rs[rs.length - 1].t.trim()) rs.pop();
      if (rs.length) { rs[rs.length - 1].t = rs[rs.length - 1].t.replace(/\s+$/, ''); limpos.push({ ...p, runs: rs }); }
    }
    return limpos;
  }
  function alinh(a) { return a === 'right' || a === 'end' ? 'right' : (a === 'center' ? 'center' : 'left'); }

  function ehBlocoDeTexto(el) {
    const d = getComputedStyle(el).display;
    if (/flex|grid|^table/.test(d)) return false;
    let tem = false;
    for (const ch of el.childNodes) {
      if (ch.nodeType === 3) { if (ch.textContent.trim()) tem = true; continue; }
      if (ch.nodeType !== 1 || !visivel(ch)) continue;
      if (ch.tagName === 'BR') continue;
      if (ch instanceof SVGElement) return false;
      if (ch.classList.contains('julg')) return false;   // julgamento solto: círculo colorido, não só texto
      if (!/^inline/.test(getComputedStyle(ch).display)) return false;
      if (ch.textContent.trim()) tem = true;
    }
    return tem;
  }
  function conteudo(el, base) {
    const cs = getComputedStyle(el); const r = ret(el, base);
    const pl = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
    const pr = parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth);
    const pt = parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth);
    const pb = parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth);
    return { x: r.x + pl, y: r.y + pt, w: r.w - pl - pr, h: r.h - pt - pb };
  }
  function decoracao(el, base, itens) {
    const cs = getComputedStyle(el);
    const r = ret(el, base);
    if (r.w < 1 || r.h < 1) return;
    const fundo = cor(cs.backgroundColor);
    const lados = ['Top', 'Right', 'Bottom', 'Left'].map((s) => ({ s, w: parseFloat(cs[`border${s}Width`]), c: cor(cs[`border${s}Color`]) }));
    const todas = lados.every((l) => l.w > 0 && l.c) && lados.every((l) => l.c.hex === lados[0].c.hex && l.w === lados[0].w);
    if (fundo || todas) {
      itens.push({ tipo: 'ret', ...r, fill: fundo, raio: parseFloat(cs.borderTopLeftRadius) || 0, borda: todas ? { w: lados[0].w, c: lados[0].c } : null });
    }
    if (!todas) {
      for (const l of lados) {
        if (!(l.w > 0 && l.c)) continue;
        const y = l.s === 'Top' ? r.y : (l.s === 'Bottom' ? r.y + r.h - l.w / 2 : r.y);
        const x = l.s === 'Left' ? r.x : (l.s === 'Right' ? r.x + r.w : r.x);
        if (l.s === 'Top' || l.s === 'Bottom') itens.push({ tipo: 'linha', x1: r.x, y1: y, x2: r.x + r.w, y2: y, w: l.w, c: l.c.hex });
        else itens.push({ tipo: 'linha', x1: x, y1: r.y, x2: x, y2: r.y + r.h, w: l.w, c: l.c.hex });
      }
    }
  }
  function textoDeNo(no, base) {
    const rg = document.createRange(); rg.selectNodeContents(no);
    const b = rg.getBoundingClientRect();
    const el = no.parentElement; const cs = getComputedStyle(el);
    const st = estilo(el); const t = no.textContent.replace(/\s+/g, ' ').trim();
    const lh = alturaLinha(cs);
    return { tipo: 'texto', x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height, umaLinha: b.height < lh * 1.5,
      paras: [{ runs: [{ t: st.caps ? t.toUpperCase() : t, ...st }], lh, align: 'left' }] };
  }
  function celula(c, semaforo) {
    const cs = getComputedStyle(c);
    const fundo = cor(cs.backgroundColor) || cor(getComputedStyle(c.parentElement).backgroundColor);
    const sim = c.querySelector('.julg .sim');
    const bb = parseFloat(cs.borderBottomWidth) > 0 && cor(cs.borderBottomColor) ? { w: parseFloat(cs.borderBottomWidth), c: cor(cs.borderBottomColor).hex } : null;
    const va = cs.verticalAlign === 'middle' ? 'middle' : (cs.verticalAlign === 'bottom' ? 'bottom' : 'top');
    return {
      paras: paragrafos(c), fill: semaforo && sim ? FUNDO_[nivel(sim)] : (fundo ? fundo.hex : null), bb, valign: va,
      pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat),
    };
  }
  function tabela(t, base) {
    const linhas = [...t.rows].filter(visivel);
    const ref = linhas.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
    const r = ret(t, base);
    const cs = getComputedStyle(t);
    const esp = cs.borderCollapse === 'separate' ? parseFloat((cs.borderSpacing.split(' ')[1] || cs.borderSpacing)) || 0 : 0;
    const semaforo = t.classList.contains('semaforo');
    const primeira = linhas[0].getBoundingClientRect();
    return {
      tipo: 'tabela', x: r.x, y: primeira.top - base.top, w: r.w, esp,
      colW: [...ref.cells].map((c) => c.getBoundingClientRect().width),
      linhas: linhas.map((tr, i) => {
        const a = tr.getBoundingClientRect();
        const prox = linhas[i + 1] ? linhas[i + 1].getBoundingClientRect().top : a.bottom;
        return { h: Math.max(a.height, prox - a.top), cells: [...tr.cells].map((c) => celula(c, semaforo)) };
      }),
    };
  }
  function grade(g, base, colunas) {
    const filhos = [...g.children].filter(visivel);
    const r = ret(g, base);
    const linhas = [];
    for (let i = 0; i < filhos.length; i += colunas) {
      const grupo = filhos.slice(i, i + colunas);
      const topo = Math.min(...grupo.map((c) => c.getBoundingClientRect().top));
      const fim = Math.max(...grupo.map((c) => c.getBoundingClientRect().bottom));
      linhas.push({ h: fim - topo, cells: grupo.map((c) => celula(c, false)) });
    }
    return { tipo: 'tabela', x: r.x, y: r.y, w: r.w, esp: 0, colW: filhos.slice(0, colunas).map((c) => c.getBoundingClientRect().width), linhas };
  }
  function svgForest(svg, base) {
    const s = ret(svg, base);
    const itens = [];
    const num = (el, a) => parseFloat(el.getAttribute(a));
    for (const el of svg.children) {
      const tag = el.tagName.toLowerCase();
      if (tag === 'line') {
        itens.push({ tipo: 'linha', x1: s.x + num(el, 'x1'), y1: s.y + num(el, 'y1'), x2: s.x + num(el, 'x2'), y2: s.y + num(el, 'y2'),
          w: num(el, 'stroke-width') || 1, c: (el.getAttribute('stroke') || '#000').replace('#', '').toUpperCase(), tracejado: !!el.getAttribute('stroke-dasharray') });
      } else if (tag === 'rect') {
        itens.push({ tipo: 'ret', x: s.x + num(el, 'x'), y: s.y + num(el, 'y'), w: num(el, 'width'), h: num(el, 'height'),
          fill: { hex: el.getAttribute('fill').replace('#', '').toUpperCase(), a: 1 }, raio: num(el, 'rx') || 0, borda: null });
      } else if (tag === 'polygon') {
        const b = el.getBoundingClientRect();
        itens.push({ tipo: 'losango', x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height, fill: el.getAttribute('fill').replace('#', '').toUpperCase() });
      } else if (tag === 'text') {
        const b = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const anc = el.getAttribute('text-anchor');
        const t = el.textContent;
        itens.push({ tipo: 'texto', x: b.left - base.left, y: b.top - base.top, w: b.width, h: b.height, umaLinha: true,
          paras: [{ runs: [{ t, size: parseFloat(el.getAttribute('font-size')) || parseFloat(cs.fontSize), bold: parseInt(el.getAttribute('font-weight') || cs.fontWeight, 10) >= 600,
            italic: false, color: (el.getAttribute('fill') || '#000').replace('#', '').toUpperCase(), ls: 0 }], lh: b.height, align: anc === 'middle' ? 'center' : (anc === 'end' ? 'right' : 'left') }] });
      }
    }
    return itens;
  }

  function andar(el, base, itens) {
    if (!visivel(el)) return;
    if (el instanceof SVGElement) {
      if (el.classList.contains('forest')) itens.push(...svgForest(el, base));
      else itens.push({ tipo: 'logo', ...ret(el, base) });
      return;
    }
    if (el.tagName === 'TABLE') { itens.push(tabela(el, base)); return; }
    if (el.classList.contains('check')) { itens.push(grade(el, base, 3)); return; }
    if (el.classList.contains('sim')) {
      const cs = getComputedStyle(el); const r = ret(el, base);
      itens.push({ tipo: 'circulo', ...r, fill: (cor(cs.backgroundColor) || { hex: '8396A8' }).hex, texto: el.textContent.trim(), cor: (cor(cs.color) || { hex: 'FFFFFF' }).hex, size: parseFloat(cs.fontSize) });
      return;
    }
    decoracao(el, base, itens);
    if (el.tagName === 'LI' && el.parentElement.classList.contains('lista-disc')) {
      // o número em círculo é um ::before no HTML
      const r = ret(el, base); const n = [...el.parentElement.children].indexOf(el) + 1;
      const pb = getComputedStyle(el, '::before');
      itens.push({ tipo: 'circulo', x: r.x, y: r.y + parseFloat(pb.marginTop || 0), w: parseFloat(pb.width), h: parseFloat(pb.height),
        fill: (cor(pb.backgroundColor) || { hex: '0057D2' }).hex, texto: String(n), cor: 'FFFFFF', size: parseFloat(pb.fontSize) });
    }
    if (el.tagName === 'OL' && el.classList.contains('refs')) {
      // lista numerada de verdade no PowerPoint: uma caixa, um parágrafo por referência
      const c = conteudo(el, base); const lis = [...el.children];
      const paras = lis.map((li, i) => {
        const p = paragrafos(li)[0] || { runs: [], lh: 19, align: 'left' };
        return { ...p, num: i + 1, indent: parseFloat(getComputedStyle(el).paddingLeft), depois: parseFloat(getComputedStyle(li).marginBottom) };
      });
      const ini = ret(el, base);
      itens.push({ tipo: 'texto', x: ini.x, y: ini.y, w: ini.w, h: ini.h, paras });
      void c;
      return;
    }
    if (ehBlocoDeTexto(el)) {
      const c = conteudo(el, base);
      const lh = alturaLinha(getComputedStyle(el));
      itens.push({ tipo: 'texto', ...c, umaLinha: c.h < lh * 1.5, paras: paragrafos(el) });
      return;
    }
    for (const ch of el.childNodes) {
      if (ch.nodeType === 3 && ch.textContent.trim()) itens.push(textoDeNo(ch, base));
      else if (ch.nodeType === 1) andar(ch, base, itens);
    }
  }

  return [...document.querySelectorAll('.slide')].map((s) => {
    const base = s.getBoundingClientRect();
    if (s.classList.contains('capa')) {
      const itens = [];
      for (const ch of s.children) andar(ch, base, itens);
      return { capa: true, fundo: getComputedStyle(s).backgroundImage, itens };
    }
    const kicker = s.querySelector('.topo .kicker');
    const titulo = s.querySelector('.topo .titulo');
    const itens = [];
    andar(s.querySelector('.corpo'), base, itens);
    const rod = s.querySelector('.rodape');
    const spans = rod ? [...rod.children] : [];
    return {
      capa: false, itens,
      kicker: { ...ret(kicker, base), t: kicker.textContent.trim().toUpperCase(), ...estilo(kicker), lh: alturaLinha(getComputedStyle(kicker)) },
      titulo: { ...ret(titulo, base), paras: paragrafos(titulo), lh: alturaLinha(getComputedStyle(titulo)) },
      rodape: rod ? {
        linha: { ...ret(rod, base) },
        marca: spans[0] ? { ...ret(spans[0], base), ...estilo(spans[0]) } : null,
        logo: rod.querySelector('svg') ? ret(rod.querySelector('svg'), base) : null,
        meio: spans[1] ? { ...ret(spans[1], base), ...estilo(spans[1]) } : null,
        num: spans[2] ? { ...ret(spans[2], base), ...estilo(spans[2]) } : null,
      } : null,
    };
  });
}

// ------------------------------------------------------------------ montagem do PPTX
// Com espaçamento exato, PowerPoint e LibreOffice põem a sobra da linha acima do texto; o CSS
// divide metade acima e metade abaixo. Sobe a caixa essa diferença para o texto ficar no lugar.
const ALTURA_ARIAL = 1.117;   // ascendente + descendente da Arial, em em
function recuo(paras) {
  const p = paras[0]; if (!p || !p.runs.length) return 0;
  const tam = Math.max(...p.runs.map((r) => r.size || 0));
  return Math.max(0, (p.lh - ALTURA_ARIAL * tam) / 2);
}

function trechos(paras, extra = {}) {
  const out = [];
  paras.forEach((p, pi) => {
    p.runs.forEach((r, ri) => {
      const o = {
        fontFace: FONTE, fontSize: PT(r.size), bold: !!r.bold, italic: !!r.italic, color: r.color,
        lineSpacing: PT(p.lh), align: p.align || 'left', ...extra,
      };
      if (r.ls) o.charSpacing = PT(r.ls);
      if (r.soft && ri > 0) o.softBreakBefore = true;
      if (p.num) o.bullet = { type: 'number', numberStartAt: p.num, indent: PT(p.indent || 18) };
      if (p.depois) o.paraSpaceAfter = PT(p.depois);
      if (ri === p.runs.length - 1 && pi < paras.length - 1) o.breakLine = true;
      out.push({ text: r.t, options: o });
    });
  });
  return out;
}

function desenhar(pres, slide, it, ctx) {
  const S = pres.shapes;
  if (it.tipo === 'ret') {
    const op = { x: IN(it.x), y: IN(it.y), w: IN(it.w), h: IN(it.h) };
    op.fill = it.fill ? { color: it.fill.hex, transparency: Math.round((1 - it.fill.a) * 100) } : { type: 'none' };
    op.line = it.borda ? { color: it.borda.c.hex, width: PT(it.borda.w), transparency: Math.round((1 - it.borda.c.a) * 100) } : { type: 'none' };
    if (it.raio > 0) { op.rectRadius = IN(Math.min(it.raio, it.h / 2, it.w / 2)); slide.addShape(S.ROUNDED_RECTANGLE, op); } else slide.addShape(S.RECTANGLE, op);
  } else if (it.tipo === 'linha') {
    const x = Math.min(it.x1, it.x2); const y = Math.min(it.y1, it.y2);
    slide.addShape(S.LINE, { x: IN(x), y: IN(y), w: IN(Math.abs(it.x2 - it.x1)), h: IN(Math.abs(it.y2 - it.y1)),
      line: { color: it.c, width: PT(it.w), dashType: it.tracejado ? 'dash' : 'solid' } });
  } else if (it.tipo === 'losango') {
    slide.addShape(S.DIAMOND, { x: IN(it.x), y: IN(it.y), w: IN(it.w), h: IN(it.h), fill: { color: it.fill }, line: { color: 'FFFFFF', width: 1.5 } });
  } else if (it.tipo === 'circulo') {
    slide.addText(it.texto, { shape: S.OVAL, x: IN(it.x), y: IN(it.y), w: IN(it.w), h: IN(it.h), fill: { color: it.fill }, line: { type: 'none' },
      fontFace: FONTE, fontSize: PT(it.size), bold: true, color: it.cor, align: 'center', valign: 'middle', margin: 0 });
  } else if (it.tipo === 'logo') {
    slide.addImage({ data: ctx.logo, x: IN(it.x), y: IN(it.y), w: IN(it.w), h: IN(it.h), altText: 'Logo NeuroBag' });
  } else if (it.tipo === 'texto') {
    if (!it.paras.length) return;
    const alinhamento = it.paras[0].align;
    // folga para diferenças mínimas de métrica; caixa de uma linha não quebra
    const folga = it.umaLinha ? Math.max(8, it.w * 0.04) : 4;
    let x = it.x; const w = it.w + folga;
    if (alinhamento === 'right') x -= folga; else if (alinhamento === 'center') x -= folga / 2;
    const sobe = recuo(it.paras);
    slide.addText(trechos(it.paras), { x: IN(x), y: IN(it.y - sobe), w: IN(w), h: IN(Math.max(it.h, 8)), margin: 0, valign: 'top',
      isTextBox: true, wrap: !it.umaLinha, fit: 'none', fontFace: FONTE });
  } else if (it.tipo === 'tabela') {
    const nada = { type: 'none' };
    const linhas = it.linhas.map((l, li) => l.cells.map((c) => {
      const baixo = it.esp ? { pt: PT(it.esp), color: 'FFFFFF' } : (c.bb ? { pt: PT(c.bb.w), color: c.bb.c } : nada);
      return {
        text: c.paras.length ? trechos(c.paras) : '',
        options: {
          fill: c.fill ? { color: c.fill } : undefined, valign: c.valign,
          margin: c.pad.map((v, i) => +((i === 0 && c.valign === 'top' ? Math.max(0, v - recuo(c.paras)) : v) / 96).toFixed(4)),
          border: [li === 0 && it.esp ? nada : nada, nada, baixo, nada], fontFace: FONTE,
        },
      };
    }));
    slide.addTable(linhas, { x: IN(it.x), y: IN(it.y), w: IN(it.w), colW: it.colW.map(IN), rowH: it.linhas.map((l) => IN(l.h)), autoPage: false, fontFace: FONTE });
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const deck = criar(D, { fonte: 'arial' });
  const { transbordam, total } = await encaixar(page, deck);
  if (transbordam.length) {
    console.error(`Texto transborda nos slides ${transbordam.join(', ')} (Arial). Encurte evidências, justificativas ou itens desses slides.`);
    await browser.close(); process.exit(3);
  }
  const modelo = await page.evaluate(medir, { TINTA, FUNDO });

  // logo e fundo da capa como imagens (o PowerPoint não tem gradiente pelo pptxgenjs)
  const aux = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await aux.setContent(`<html><body style="margin:0;background:transparent">${deck.logo.replace('<svg', '<svg id="l" width="256" height="256"')}</body></html>`);
  const logo = 'image/png;base64,' + (await aux.locator('#l').screenshot({ omitBackground: true })).toString('base64');
  const capa = modelo.find((s) => s.capa);
  let fundoCapa = null;
  if (capa && capa.fundo && capa.fundo !== 'none') {
    await aux.setContent(`<html><body style="margin:0"><div style="width:1280px;height:720px;background-image:${capa.fundo}"></div></body></html>`);
    fundoCapa = 'image/jpeg;base64,' + (await aux.screenshot({ type: 'jpeg', quality: 92 })).toString('base64');
  }
  await browser.close();

  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: FONTE, bodyFontFace: FONTE };
  pres.author = 'NeuroBag';
  pres.company = 'NeuroBag';
  pres.title = `${deck.curto} · Avaliação crítica`;
  pres.subject = 'Journal Club · Avaliação crítica';

  // layout dos slides de conteúdo: rubrica e título como espaços reservados; rodapé fixo
  const ref = modelo.find((s) => !s.capa);
  if (ref) {
    const k = ref.kicker; const t = ref.titulo; const r = ref.rodape;
    const objetos = [
      { placeholder: { options: { name: 'rubrica', type: 'body', x: IN(k.x), y: IN(k.y), w: IN(1168), h: IN(k.h + 4), margin: 0, valign: 'top',
        fontFace: FONTE, fontSize: PT(k.size), bold: true, color: k.color, charSpacing: PT(k.ls || 0) }, text: '' } },
      { placeholder: { options: { name: 'titulo', type: 'title', x: IN(t.x), y: IN(t.y), w: IN(1168), h: IN(t.lh + 4), margin: 0, valign: 'top',
        fontFace: FONTE, fontSize: PT(t.paras[0].runs[0].size), bold: true, color: '000000' }, text: '' } },
    ];
    if (r) {
      objetos.push({ line: { x: IN(r.linha.x + 56), y: IN(r.linha.y), w: IN(r.linha.w - 112), h: 0, line: { color: 'EAECEE', width: 0.75 } } });
      if (r.logo) objetos.push({ image: { data: logo, x: IN(r.logo.x), y: IN(r.logo.y), w: IN(r.logo.w), h: IN(r.logo.h) } });
      if (r.marca) objetos.push({ text: { text: 'NeuroBag · Journal Club', options: { x: IN(r.logo ? r.logo.x + r.logo.w + 8 : r.marca.x), y: IN(r.marca.y), w: IN(260), h: IN(r.marca.h), margin: 0, valign: 'middle', fontFace: FONTE, fontSize: PT(r.marca.size), bold: true, color: r.marca.color } } });
      if (r.meio) objetos.push({ text: { text: deck.curto, options: { x: IN(390), y: IN(r.meio.y), w: IN(500), h: IN(r.meio.h), margin: 0, valign: 'middle', align: 'center', fontFace: FONTE, fontSize: PT(r.meio.size), color: r.meio.color } } });
    }
    pres.defineSlideMaster({
      title: 'NeuroBag Conteudo', background: { color: 'FFFFFF' }, objects: objetos,
      slideNumber: r && r.num ? { x: IN(1280 - 56 - 60), y: IN(r.num.y), w: IN(60), h: IN(r.num.h), fontFace: FONTE, fontSize: PT(r.num.size), color: r.num.color, align: 'right', margin: 0 } : undefined,
    });
  }
  pres.defineSlideMaster({ title: 'NeuroBag Capa', background: { color: '022879' }, objects: [] });

  const ctx = { logo };
  for (const s of modelo) {
    if (s.capa) {
      const slide = pres.addSlide({ masterName: 'NeuroBag Capa' });
      if (fundoCapa) slide.background = { data: fundoCapa };
      for (const it of s.itens) desenhar(pres, slide, it, ctx);
      continue;
    }
    const slide = pres.addSlide({ masterName: 'NeuroBag Conteudo' });
    slide.addText(s.kicker.t, { placeholder: 'rubrica' });
    slide.addText(trechos(s.titulo.paras), { placeholder: 'titulo' });
    for (const it of s.itens) desenhar(pres, slide, it, ctx);
  }

  // grava sem entradas de pasta no ZIP: alguns serviços em nuvem recusam abrir o arquivo com elas
  const JSZip = require('jszip');
  const bruto = await JSZip.loadAsync(await pres.write({ outputType: 'nodebuffer' }));
  const limpo = new JSZip();
  for (const [nome, f] of Object.entries(bruto.files)) {
    if (!f.dir) limpo.file(nome, await f.async('nodebuffer'), { createFolders: false, date: f.date });
  }
  fs.writeFileSync(saida, await limpo.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }));
  console.log(`PPTX gerado: ${saida} (${total} slides, Arial, editável)`);
})().catch((e) => { console.error(e); process.exit(1); });
