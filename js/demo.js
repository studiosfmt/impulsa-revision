/* Impulsa Resultoría · MODO MAQUETA
   Simula el formulario (3.3b) y las redirecciones para recorrer TODO el embudo desde un enlace.
   En GHL esto NO se usa: allí va el iframe real del formulario. No guarda ni envía datos. */
(function () {
  'use strict';
  var root = document.getElementById('imp');
  if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var ARROW = ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  var PRIV = 'https://impulsaresultoria.com/politica-de-privacidad-y-aviso-legal/';

  root.appendChild(el('div', 'demo-badge', '<b>Maqueta</b><span>formulario simulado</span><a href="index.html">Reiniciar</a>'));

  /* no: respuestas que llevan a la descualificación */
  var Q = [
    { id: 'forma_juridica', t: '¿Qué forma tiene tu negocio?', o: ['Sociedad (S.L. o S.A.)', 'Autónomo sin sociedad', 'Soy particular'], no: [1, 2] },
    { id: 'rango_facturacion', t: '¿Cuánto facturó el último año?', o: ['Menos de 300.000 €', 'De 300.000 € a 1 millón', 'De 1 a 5 millones', 'Más de 5 millones'], no: [0] },
    { id: 'contacto', contact: true }
  ];

  function build(slot) {
    var head = [$('.card__title', slot), $('.card__sub', slot)].map(function (n) { return n ? n.outerHTML : ''; }).join('');
    var note = $('.card__note', slot); note = note ? note.outerHTML : '';
    slot.innerHTML = head + '<div class="demo-prog"><i></i></div><p class="demo-step" aria-live="polite"></p><div class="demo-body"></div><p class="demo-err" role="alert"></p>' +
      '<div class="demo-nav"><button type="button" class="btn btn--solid btn--block"></button></div>' + note + '<div class="demo-nav"><button type="button" class="demo-back">Volver</button></div>';
    var step = 0, ans = {};
    var bar = $('.demo-prog i', slot), lbl = $('.demo-step', slot), body = $('.demo-body', slot), err = $('.demo-err', slot), next = $('.btn', slot), back = $('.demo-back', slot);

    function field(label, name, type, auto) {
      var l = el('label', '', label + '<input name="' + name + '" type="' + type + '" autocomplete="' + auto + '" required>');
      var i = $('input', l); i.value = ans[name] || ''; i.addEventListener('input', function () { ans[name] = i.value; err.textContent = ''; });
      return l;
    }
    function render() {
      var q = Q[step];
      bar.style.transform = 'scaleX(' + (step + 1) / Q.length + ')';
      lbl.textContent = 'Paso ' + (step + 1) + ' de ' + Q.length;
      body.innerHTML = ''; err.textContent = '';
      if (q.contact) {
        var f = el('div', 'demo-fields');
        f.appendChild(field('Tu nombre y apellidos', 'nombre', 'text', 'name'));
        f.appendChild(field('Teléfono', 'tel', 'tel', 'tel'));
        f.appendChild(field('Correo electrónico', 'email', 'email', 'email'));
        f.appendChild(el('label', 'demo-check', '<input type="checkbox" name="priv"><span>He leído y acepto la <a href="' + PRIV + '" target="_blank" rel="noopener">política de privacidad</a>.</span>'));
        body.appendChild(f); next.disabled = false;
      } else {
        body.appendChild(el('p', 'demo-q', q.t));
        var opts = el('div', 'demo-opts');
        q.o.forEach(function (o, k) {
          var b = el('button', 'demo-opt' + (ans[q.id] === k ? ' is-on' : ''), o); b.type = 'button'; b.setAttribute('aria-pressed', ans[q.id] === k);
          b.addEventListener('click', function () {
            ans[q.id] = k; next.disabled = false;
            Array.prototype.forEach.call(opts.children, function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
          });
          opts.appendChild(b);
        });
        body.appendChild(opts); next.disabled = ans[q.id] == null;
      }
      next.innerHTML = (q.contact ? 'Quiero que valoréis mi caso' : 'Siguiente') + ARROW;
      back.parentElement.hidden = step === 0;
    }
    next.addEventListener('click', function () {
      var q = Q[step];
      if (!q.contact) {
        if (q.no.indexOf(ans[q.id]) > -1) { window.location.href = 'no-calificado.html'; return; }
        step++; render(); return;
      }
      if ((ans.nombre || '').trim().length < 3) { err.textContent = 'Escribe tu nombre y apellidos.'; return; }
      if (!/^\+?\d{9,13}$/.test((ans.tel || '').replace(/[\s.-]/g, ''))) { err.textContent = 'Revisa el teléfono (9 cifras como mínimo).'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((ans.email || '').trim())) { err.textContent = 'Revisa el correo electrónico.'; return; }
      if (!$('[name=priv]', body).checked) { err.textContent = 'Acepta la política de privacidad para continuar.'; return; }
      window.location.href = 'gracias.html';
    });
    back.addEventListener('click', function () { if (step) { step--; render(); } });
    render();
  }
  Array.prototype.forEach.call(root.querySelectorAll('.ghl-slot[data-slot^="form"]'), build);
})();
