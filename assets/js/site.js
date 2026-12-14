/* NeuroBag — comportamento geral: menu móvel, filtros e abas */
(function () {
  // Menu móvel
  var toggle = document.querySelector('.nav-toggle');
  var rail = document.querySelector('.tab-rail');
  if (toggle && rail) {
    toggle.addEventListener('click', function () {
      var open = rail.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function norm(s) {
    return (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Filtros: [data-filter-scope] > input[data-search], button[data-chip], [data-item]
  document.querySelectorAll('[data-filter-scope]').forEach(function (scope) {
    var search = scope.querySelector('[data-search]');
    var chips = scope.querySelectorAll('[data-chip]');
    var items = scope.querySelectorAll('[data-item]');
    var empty = scope.querySelector('[data-empty]');
    var cat = '';
    function apply() {
      var q = norm(search ? search.value : '');
      var shown = 0;
      items.forEach(function (el) {
        var okText = !q || norm(el.getAttribute('data-text') || el.textContent).indexOf(q) !== -1;
        var cats = (el.getAttribute('data-cat') || '').split('|');
        var okCat = !cat || cats.indexOf(cat) !== -1;
        var show = okText && okCat;
        el.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    }
    if (search) search.addEventListener('input', apply);
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        cat = chip.getAttribute('data-chip');
        apply();
      });
    });
    apply();
  });

  // Abas: [data-tabs] > button[data-tab] + [data-panel]
  document.querySelectorAll('[data-tabs]').forEach(function (wrap) {
    var btns = wrap.querySelectorAll('[data-tab]');
    var panels = wrap.querySelectorAll('[data-panel]');
    function show(id) {
      btns.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === id ? 'true' : 'false'); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); history.replaceState(null, '', '#' + b.getAttribute('data-tab')); }); });
    var initial = location.hash.slice(1);
    show(wrap.querySelector('[data-tab="' + initial + '"]') ? initial : (btns[0] && btns[0].getAttribute('data-tab')));
  });

  // Imprimir PDF: abre o PDF em nova aba e chama a impressão
  document.querySelectorAll('[data-print-pdf]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var w = window.open(btn.getAttribute('href'), '_blank');
      if (w) { w.addEventListener('load', function () { try { w.print(); } catch (err) {} }); }
    });
  });
})();
