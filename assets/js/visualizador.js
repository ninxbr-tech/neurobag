/* NeuroBag — visualizador das avaliações críticas do Journal Club.
   Mostra os slides (imagens) de /journal-club/avaliacao/?a=<slug>, só para ver:
   sem link para os arquivos, sem "salvar imagem" no clique direito e sem impressão. */
(function () {
  var dadosEl = document.getElementById('jc-avaliacoes');
  var viewer = document.querySelector('[data-viewer]');
  var erro = document.querySelector('[data-v-erro]');
  if (!dadosEl || !viewer) return;

  var dados = {};
  try { dados = JSON.parse(dadosEl.textContent); } catch (e) { dados = {}; }
  var slug = new URLSearchParams(location.search).get('a') || '';
  var av = Object.prototype.hasOwnProperty.call(dados, slug) ? dados[slug] : null;
  if (!av || !av.slides || !av.slides.length) { erro.hidden = false; return; }

  var $ = function (sel) { return viewer.querySelector(sel); };
  var stage = $('[data-v-stage]');
  var slide = $('[data-v-slide]');
  var count = $('[data-v-count]');
  var thumbs = $('[data-v-thumbs]');
  var prev = $('[data-v-prev]');
  var next = $('[data-v-next]');
  var full = $('[data-v-full]');
  var total = av.slides.length;
  var atual = 0;

  // Cabeçalho do artigo
  $('[data-v-titulo]').textContent = av.titulo || '';
  var ref = [av.autores, av.revista, av.ano].filter(Boolean).join(' · ');
  $('[data-v-ref]').textContent = ref;
  document.title = (av.titulo ? av.titulo + ' · ' : '') + 'Avaliação crítica · NeuroBag';
  var links = $('[data-v-links]');
  function link(href, texto) {
    var a = document.createElement('a');
    a.className = 'btn btn-sm btn-outline'; a.href = href; a.textContent = texto;
    a.target = '_blank'; a.rel = 'noopener';
    links.appendChild(a);
  }
  if (av.doi) link('https://doi.org/' + av.doi, 'DOI');
  if (av.pubmed) link('https://pubmed.ncbi.nlm.nih.gov/' + av.pubmed + '/', 'PubMed');

  // Compra do PPT editável (link externo da plataforma de pagamento)
  if (typeof av.compra === 'string' && /^https:\/\//.test(av.compra)) {
    var buy = $('[data-v-buy-link]');
    buy.href = av.compra;
    buy.textContent = 'PPT editável · ' + (viewer.getAttribute('data-preco') || 'R$ 30');
    $('[data-v-buy]').hidden = false;
  }

  // Miniaturas
  var mini = av.slides.map(function (src, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'viewer-thumb';
    b.setAttribute('aria-label', 'Slide ' + (i + 1));
    b.addEventListener('click', function () { ir(i); stage.focus({ preventScroll: true }); });
    thumbs.appendChild(b);
    return b;
  });

  var carregadas = {};
  function precarregar(i) {
    if (i < 0 || i >= total || carregadas[i]) return;
    carregadas[i] = true;
    var im = new Image();
    im.src = av.slides[i];
  }

  function ir(i) {
    atual = Math.max(0, Math.min(total - 1, i));
    slide.style.backgroundImage = 'url("' + av.slides[atual] + '")';
    slide.setAttribute('aria-label', 'Slide ' + (atual + 1) + ' de ' + total);
    count.textContent = (atual + 1) + ' de ' + total;
    prev.disabled = atual === 0;
    next.disabled = atual === total - 1;
    mini.forEach(function (b, k) {
      if (k === atual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    var m = mini[atual];
    if (m && thumbs.scrollWidth > thumbs.clientWidth) {
      thumbs.scrollLeft = m.offsetLeft - thumbs.clientWidth / 2 + m.clientWidth / 2;
    }
    history.replaceState(null, '', '#s' + (atual + 1));
    precarregar(atual + 1);
    precarregar(atual - 1);
  }

  prev.addEventListener('click', function () { ir(atual - 1); });
  next.addEventListener('click', function () { ir(atual + 1); });

  document.addEventListener('keydown', function (e) {
    var alvo = e.target;
    if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) {
      // Ctrl/Cmd+P (imprimir) e Ctrl/Cmd+S (salvar página) desativados aqui
      var k = (e.key || '').toLowerCase();
      if (k === 'p' || k === 's') e.preventDefault();
      return;
    }
    if (e.key === ' ' && alvo && (alvo.tagName === 'BUTTON' || alvo.tagName === 'A')) return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': case ' ': ir(atual + 1); break;
      case 'ArrowLeft': case 'PageUp': ir(atual - 1); break;
      case 'Home': ir(0); break;
      case 'End': ir(total - 1); break;
      default: return;
    }
    e.preventDefault();
  });

  // Deslizar no celular
  var x0 = null;
  stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) ir(atual + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Tela cheia
  if (stage.requestFullscreen || stage.webkitRequestFullscreen) {
    full.addEventListener('click', function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage);
      }
    });
    document.addEventListener('fullscreenchange', function () {
      full.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
    });
  } else {
    full.hidden = true;
  }

  // Sem menu de contexto nem arrastar na área dos slides
  [stage, thumbs].forEach(function (el) {
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  function doHash() {
    var m = /^#s(\d+)$/.exec(location.hash);
    return m ? parseInt(m[1], 10) - 1 : 0;
  }
  window.addEventListener('hashchange', function () { ir(doHash()); });

  viewer.hidden = false;
  ir(doHash());

  // Miniaturas carregam depois do primeiro slide
  function miniaturas() {
    mini.forEach(function (b, i) { b.style.backgroundImage = 'url("' + av.slides[i] + '")'; });
  }
  if (document.readyState === 'complete') miniaturas(); else window.addEventListener('load', miniaturas);
})();
