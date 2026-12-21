#!/usr/bin/env node
/*
 * Gera o PDF 16:9 da avaliação crítica a partir do JSON produzido por preparar.py.
 *   node gerar_pdf.js avaliacao.pronta.json saida.pdf [--html saida.html]
 * Usa o Chromium do Playwright. Fontes Inter (OFL) e logo embutidos.
 * Falha se algum slide transbordar depois de redistribuir as perguntas.
 * O PDF fica com você (não vai para o repositório); o site publica só as imagens (imagens.py).
 */
const fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright não encontrado. Instale com: npm i playwright (ou use o Chromium do ambiente).');
  process.exit(1);
}
const { criar, encaixar } = require('./conteudo');

const args = process.argv.slice(2);
if (args.length < 2) { console.error('uso: node gerar_pdf.js entrada.pronta.json saida.pdf [--html saida.html]'); process.exit(2); }
const [entrada, saida] = args;
const htmlOut = args.includes('--html') ? args[args.indexOf('--html') + 1] : null;
const D = JSON.parse(fs.readFileSync(entrada, 'utf8'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const { html, transbordam, total } = await encaixar(page, criar(D));
  if (htmlOut) fs.writeFileSync(htmlOut, html);
  if (transbordam.length) {
    console.error(`Texto transborda nos slides ${transbordam.join(', ')}. Encurte evidências, justificativas ou itens desses slides.`);
    await browser.close(); process.exit(3);
  }
  await page.pdf({ path: saida, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`PDF gerado: ${saida} (${total} slides)`);
})().catch((e) => { console.error(e); process.exit(1); });
