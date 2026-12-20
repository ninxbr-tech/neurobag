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

  // Ordenação: [data-sort="date"] reordena os [data-item] por data-date
  // (AAAAMMDDHHMM), do mais novo para o mais antigo. O limite de itens
  // visíveis ([data-limit]) fica no CSS, que conta a partir do primeiro.
  document.querySelectorAll('[data-sort="date"]').forEach(function (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll(':scope > [data-item]'));
    items.map(function (el, i) { return { el: el, d: el.getAttribute('data-date') || '', i: i }; })
      .sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : a.i - b.i; })
      .forEach(function (x) { list.appendChild(x.el); });
  });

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
      // Agrupamentos ([data-group]) somem quando não sobra item visível dentro deles
      scope.querySelectorAll('[data-group]').forEach(function (g) {
        g.hidden = !g.querySelector('[data-item]:not([hidden])');
      });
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
})();
