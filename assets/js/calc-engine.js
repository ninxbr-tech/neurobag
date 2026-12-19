/* =================================================================
   NeuroBag — Motor das calculadoras
   -----------------------------------------------------------------
   As calculadoras ficam em  assets/js/calcs/<area>.js  e se registram com
   NB.add({ ... }). Para criar uma nova, copie uma existente do mesmo tipo.

   Campos da calculadora:
     id, nome, grupo, descricao, ref        (obrigatórios)
     itens: [ ... ]                          (ver tipos abaixo)
     interpretar(total) -> {titulo, detalhe} (modo SOMA, padrão)
     calcular(v)        -> {valor, max, titulo, detalhe, html} ou {incompleto:'texto'}
                           (modo LIVRE; v = valores dos itens pelo id)
     Comentário clínico (mostrado só com o formulário completo), uma das formas:
       - campo  comentario  no objeto devolvido por interpretar/calcular;
       - NB.comentar('<id>', function (r, v, n) { return 'texto'; })  em assets/js/calcs/comentarios.js
         (r = resultado, v = valores, n = valor numérico do resultado).
     unidade: 'pontos'                       (opcional, exibido após o valor)

   Tipos de item:
     { label, opcoes: [['texto', pontos], ...], id?, hint? }   escolha única
     { tipo:'check', label, pontos, id? }                       sim/não
     { tipo:'numero', id, label, unidade?, min?, max?, passo?, padrao? }
     { tipo:'select', id, label, opcoes: [['texto', valor], ...], padrao? }
     { tipo:'titulo', label, hint? }                            subtítulo
     Qualquer item aceita  mostrarSe: function (v) { return true|false; }

   Valores em v (modo LIVRE):
     escolha única -> pontos da opção (número) ou null se não respondido
     check         -> true / false
     numero        -> número ou null
     select        -> valor da opção (texto)
   ================================================================= */
(function () {
  var NB = window.NB = window.NB || { calcs: [] };
  NB.add = function (c) { NB.calcs.push(c); };
  NB.comentarios = NB.comentarios || {};
  NB.comentar = function (id, fn) { NB.comentarios[id] = fn; };
  function num(x) { return typeof x === 'number' ? x : parseFloat(String(x).replace(/\./g, '').replace(',', '.')); }
  NB.fmt = function (n, d) {
    if (n == null || isNaN(n)) return '—';
    var f = Math.pow(10, d == null ? 1 : d);
    return (Math.round(n * f) / f).toLocaleString('pt-BR');
  };

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function isEscolha(it) { return !it.tipo && it.opcoes; }
  function key(it, i) { return it.id || ('q' + i); }

  function faixa(c) {
    var mn = 0, mx = 0;
    c.itens.forEach(function (it) {
      if (it.tipo === 'check') { if (it.pontos > 0) mx += it.pontos; else mn += it.pontos; }
      else if (isEscolha(it)) {
        var p = it.opcoes.map(function (o) { return o[1]; });
        mx += Math.max.apply(null, p); mn += Math.min.apply(null, p);
      }
    });
    return { min: mn, max: mx };
  }

  function init() {
    var nav = document.getElementById('calc-links');
    var host = document.getElementById('calc-host');
    var search = document.getElementById('calc-search');
    if (!nav || !host) return;
    var CALCS = NB.calcs;
    var count = document.getElementById('calc-count');
    if (count) count.textContent = CALCS.length;

    var ordem = NB.ordemGrupos || [];
    var grupos = {};
    CALCS.forEach(function (c) { (grupos[c.grupo] = grupos[c.grupo] || []).push(c); });
    var nomes = Object.keys(grupos).sort(function (a, b) {
      var ia = ordem.indexOf(a), ib = ordem.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    nomes.forEach(function (g) {
      nav.appendChild(el('div', { 'class': 'group', 'data-group': g }, g));
      grupos[g].forEach(function (c) {
        nav.appendChild(el('a', { href: '#' + c.id, 'data-id': c.id, 'data-group': g, 'data-text': c.nome + ' ' + c.descricao + ' ' + (c.sinonimos || '') }, c.nome));
      });
    });
    if (search) {
      search.addEventListener('input', function () {
        var q = norm(search.value);
        var vis = {};
        nav.querySelectorAll('a').forEach(function (a) {
          var show = !q || norm(a.getAttribute('data-text')).indexOf(q) !== -1;
          a.hidden = !show;
          if (show) vis[a.getAttribute('data-group')] = true;
        });
        nav.querySelectorAll('.group').forEach(function (g) { g.hidden = !vis[g.getAttribute('data-group')]; });
      });
    }

    function render(c) {
      nav.querySelectorAll('a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-id') === c.id); });
      document.title = c.nome + ' — Calculadoras · NeuroBag';
      host.innerHTML = '';
      var wrap = el('div', { 'class': 'calc' });
      wrap.appendChild(el('div', { 'class': 'calc-header' }, '<span class="tag">' + c.grupo + '</span><h2>' + c.nome + '</h2><p>' + c.descricao + '</p>'));
      var form = el('form', { 'class': 'calc', autocomplete: 'off' });
      form.addEventListener('submit', function (e) { e.preventDefault(); });
      var boxes = [];

      c.itens.forEach(function (it, i) {
        var k = key(it, i), box;
        if (it.tipo === 'titulo') {
          box = el('div', { 'class': 'calc-section' }, '<h3>' + it.label + '</h3>' + (it.hint ? '<p class="hint">' + it.hint + '</p>' : ''));
        } else if (it.tipo === 'check') {
          box = el('div', { 'class': 'calc-item' });
          var pts = it.pontos != null ? '<span class="pts">' + (it.pontos > 0 ? '+' : '') + it.pontos + '</span>' : '';
          box.innerHTML = '<label class="opt"><input type="checkbox" name="' + k + '"><span>' + it.label + (it.hint ? '<br><small class="hint">' + it.hint + '</small>' : '') + '</span>' + pts + '</label>';
        } else if (it.tipo === 'numero') {
          box = el('div', { 'class': 'calc-item' });
          box.innerHTML = '<label class="q" for="f-' + k + '">' + it.label + '</label>' + (it.hint ? '<p class="hint">' + it.hint + '</p>' : '') +
            '<div class="calc-number"><input class="input" type="number" inputmode="decimal" id="f-' + k + '" name="' + k + '"' +
            (it.min != null ? ' min="' + it.min + '"' : '') + (it.max != null ? ' max="' + it.max + '"' : '') +
            ' step="' + (it.passo || 'any') + '"' + (it.padrao != null ? ' value="' + it.padrao + '"' : '') + '>' +
            (it.unidade ? '<span class="meta">' + it.unidade + '</span>' : '') + '</div>';
        } else if (it.tipo === 'select') {
          box = el('div', { 'class': 'calc-item' });
          var o = it.opcoes.map(function (op) { return '<option value="' + op[1] + '"' + (String(op[1]) === String(it.padrao) ? ' selected' : '') + '>' + op[0] + '</option>'; }).join('');
          box.innerHTML = '<label class="q" for="f-' + k + '">' + it.label + '</label>' + (it.hint ? '<p class="hint">' + it.hint + '</p>' : '') +
            '<div class="calc-number"><select class="input" id="f-' + k + '" name="' + k + '">' + o + '</select></div>';
        } else {
          box = el('div', { 'class': 'calc-item' });
          var fs = el('fieldset');
          fs.appendChild(el('legend', null, it.label));
          if (it.hint) fs.appendChild(el('p', { 'class': 'hint' }, it.hint));
          var opts = el('div', { 'class': 'opts' });
          it.opcoes.forEach(function (op, j) {
            var p = it.ocultarPontos || c.ocultarPontos ? '' : '<span class="pts">' + String(op[1]).replace('.', ',') + '</span>';
            opts.appendChild(el('label', { 'class': 'opt' }, '<input type="radio" name="' + k + '" value="' + op[1] + '" data-j="' + j + '"><span>' + op[0] + '</span>' + p));
          });
          fs.appendChild(opts);
          box.appendChild(fs);
        }
        boxes.push(box);
        form.appendChild(box);
      });
      wrap.appendChild(form);

      var fx = faixa(c);
      var res = el('div', { 'class': 'result', 'aria-live': 'polite' });
      res.innerHTML = '<div class="score"><span data-total>0</span> <small data-max></small></div>' +
        '<div class="interp"><strong data-titulo></strong><span data-detalhe></span><div class="progress" data-prog></div></div>' +
        '<div class="no-print result-actions">' +
        '<button type="button" class="btn btn-sm btn-outline" data-copy>Copiar</button>' +
        '<button type="button" class="btn btn-sm btn-outline" data-print>Imprimir</button>' +
        '<button type="button" class="btn btn-sm btn-outline" data-reset>Limpar</button></div>' +
        '<div class="result-extra" data-html hidden></div>';
      wrap.appendChild(res);
      var com = el('div', { 'class': 'calc-comentario', 'aria-live': 'polite' }, '<strong>Interpretação clínica</strong><p data-comentario></p>');
      com.hidden = true;
      wrap.appendChild(com);
      wrap.appendChild(el('p', { 'class': 'calc-ref' }, '<strong>Referência:</strong> ' + c.ref + '<br>Ferramenta de apoio; não substitui o julgamento clínico.'));
      host.appendChild(wrap);

      function valores() {
        var v = {};
        c.itens.forEach(function (it, i) {
          var k = key(it, i);
          if (it.tipo === 'titulo') return;
          if (it.tipo === 'check') v[k] = form.querySelector('[name="' + k + '"]').checked;
          else if (it.tipo === 'numero') { var x = form.querySelector('[name="' + k + '"]').value; v[k] = x === '' ? null : Number(x); }
          else if (it.tipo === 'select') v[k] = form.querySelector('[name="' + k + '"]').value;
          else { var r = form.querySelector('[name="' + k + '"]:checked'); v[k] = r ? Number(r.value) : null; }
        });
        return v;
      }
      function visivel(it, v) { return !it.mostrarSe || it.mostrarSe(v); }

      function update() {
        var v = valores();
        c.itens.forEach(function (it, i) { boxes[i].hidden = !visivel(it, v); });
        var out = {}, total = 0, answered = 0, needed = 0;
        if (c.calcular) {
          out = c.calcular(v) || {};
        } else {
          c.itens.forEach(function (it, i) {
            if (!visivel(it, v)) return;
            var k = key(it, i);
            if (it.tipo === 'check') { if (v[k]) total += it.pontos; }
            else if (isEscolha(it)) { needed++; if (v[k] != null) { total += v[k]; answered++; } }
          });
          if (answered < needed) out = { valor: total, incompleto: answered + ' de ' + needed + ' itens respondidos' };
          else { out = c.interpretar(total) || {}; out.valor = total; }
          out.max = out.max != null ? out.max : fx.max;
        }
        var valor = out.valor != null ? out.valor : '—';
        res.querySelector('[data-total]').textContent = typeof valor === 'number' ? String(valor).replace('.', ',') : valor;
        res.querySelector('.score').classList.toggle('score-text', typeof valor === 'string' && valor.length > 4);
        res.querySelector('[data-max]').textContent = out.max != null ? '/ ' + String(out.max).replace('.', ',') : (out.unidade || c.unidade || '');
        var prog = res.querySelector('[data-prog]');
        if (out.incompleto) {
          res.querySelector('[data-titulo]').textContent = out.titulo || 'Preencha todos os itens';
          res.querySelector('[data-detalhe]').textContent = '';
          prog.textContent = out.incompleto === true ? '' : out.incompleto;
        } else {
          res.querySelector('[data-titulo]').textContent = out.titulo || '';
          res.querySelector('[data-detalhe]').textContent = out.detalhe || '';
          prog.textContent = '';
        }
        if (!out.incompleto && !out.comentario && NB.comentarios[c.id]) {
          try { out.comentario = NB.comentarios[c.id](out, v, num(out.valor)); } catch (err) { out.comentario = ''; }
        }
        var temCom = !out.incompleto && !!out.comentario;
        com.hidden = !temCom;
        com.querySelector('[data-comentario]').textContent = temCom ? out.comentario : '';
        var h = res.querySelector('[data-html]');
        h.hidden = !out.html || !!out.incompleto;
        h.innerHTML = out.html && !out.incompleto ? out.html : '';
        return { v: v, out: out, valor: valor };
      }
      form.addEventListener('change', update);
      form.addEventListener('input', update);
      res.querySelector('[data-reset]').addEventListener('click', function () { form.reset(); update(); });
      res.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
      res.querySelector('[data-copy]').addEventListener('click', function (e) {
        var s = update();
        var linha = c.nome + ': ' + s.valor + (s.out.max != null ? '/' + s.out.max : '');
        if (!s.out.incompleto && s.out.titulo) linha += ' — ' + s.out.titulo + (s.out.detalhe ? ' (' + s.out.detalhe + ')' : '');
        var linhas = [linha];
        if (!s.out.incompleto && s.out.comentario) linhas.push('Interpretação: ' + s.out.comentario);
        c.itens.forEach(function (it, i) {
          var k = key(it, i);
          if (it.tipo === 'titulo' || !visivel(it, s.v)) return;
          if (it.tipo === 'check') { if (s.v[k]) linhas.push('• ' + it.label + (it.pontos != null ? ' (' + (it.pontos > 0 ? '+' : '') + it.pontos + ')' : '')); }
          else if (it.tipo === 'numero') { if (s.v[k] != null) linhas.push('• ' + it.label + ': ' + s.v[k] + (it.unidade ? ' ' + it.unidade : '')); }
          else if (it.tipo === 'select') { var sel = form.querySelector('[name="' + k + '"]'); linhas.push('• ' + it.label + ': ' + sel.options[sel.selectedIndex].text); }
          else {
            var r = form.querySelector('[name="' + k + '"]:checked');
            if (r) linhas.push('• ' + it.label + ': ' + it.opcoes[r.getAttribute('data-j')][0] + (c.calcular ? '' : ' (' + r.value + ')'));
          }
        });
        var txt = linhas.join('\n');
        var btn = e.currentTarget;
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
          btn.textContent = 'Copiado!'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1500);
        }, function () { window.prompt('Copie o resultado:', txt); });
      });
      update();
    }

    function route() {
      var id = location.hash.slice(1);
      var c = CALCS.filter(function (x) { return x.id === id; })[0] || CALCS[0];
      render(c);
    }
    window.addEventListener('hashchange', function () { route(); host.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    route();
  }

  NB.ordemGrupos = [
    'AVC e neurovascular', 'Emergência e UTI', 'Cognição e funcionalidade', 'Doenças desmielinizantes',
    'Neuromuscular', 'Distúrbios do movimento', 'Epilepsia', 'Cefaleia', 'Neuro-oncologia e imunoterapia',
    'Psiquiatria', 'Sono', 'Trauma e coluna', 'Clínica e distúrbios metabólicos', 'Reumatologia'
  ];
  NB.tabela = function (cab, linhas) {
    return '<table class="data result-table"><thead><tr>' + cab.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr' + (l.destaque ? ' class="is-hl"' : '') + '>' + (l.cols || l).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
