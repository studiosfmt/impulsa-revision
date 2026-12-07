/* Impulsa Resultoría · animaciones y comportamiento (sin dependencias). Va también en GHL. */
(function () {
  'use strict';
  var root = document.getElementById('imp');
  if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canIO = 'IntersectionObserver' in window;
  var animate = !reduce && canIO;
  if (animate) document.documentElement.classList.add('js');

  /* ── Titulares: palabra a palabra ── */
  function split(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
    el.classList.add('is-split');
  }
  $$('[data-split]').forEach(function (el) { if (animate) split(el); else el.classList.add('is-split'); });

  /* ── Entrada: el texto aparece con la persiana ya subiendo ── */
  function loaded() { root.classList.add('is-loaded'); }
  if (!animate) loaded(); else setTimeout(loaded, 350);

  /* ── Revelado al hacer scroll ── */
  var els = $$('.reveal, [data-stagger], [data-reveal-img], [data-split]');
  $$('[data-stagger]').forEach(function (p) { Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--i', i); }); });
  if (animate) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { if (!el.closest('.entry')) io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('is-in'); }); }

  /* ── Proceso: la línea se llena y la foto cambia con cada paso ── */
  var how = $('[data-how]');
  if (how) {
    var steps = $$('.step', how), shots = $$('.how__stage img', how), rail = $('.how__rail', how), cur = 0;
    var tick = function () {
      var mark = window.innerHeight * .52, r = rail.getBoundingClientRect(), act = 0;
      how.style.setProperty('--tlp', Math.max(0, Math.min(1, (mark - r.top) / r.height)).toFixed(3));
      steps.forEach(function (s, i) {
        var on = s.getBoundingClientRect().top < mark;
        s.classList.toggle('is-on', on); if (on) act = i;
      });
      if (act !== cur) { cur = act; shots.forEach(function (im, k) { im.classList.toggle('is-on', k === act); }); }
    };
    var busy = false;
    var ask = function () { if (!busy) { busy = true; requestAnimationFrame(function () { tick(); busy = false; }); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    tick();
  }

  /* ── Parallax suave en el fondo del cierre ── */
  var para = $$('[data-parallax]');
  if (animate && para.length) {
    var pBusy = false;
    var upd = function () {
      var vh = window.innerHeight;
      para.forEach(function (im) {
        var r = im.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        im.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) / vh * -32).toFixed(1) + 'px,0)';
      });
      pBusy = false;
    };
    window.addEventListener('scroll', function () { if (!pBusy) { pBusy = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ── CTA fijo en móvil: aparece tras el hero y se oculta en el cierre ── */
  var sticky = $('.sticky-cta'), hero = $('.hero'), fin = $('.final');
  if (sticky && hero && fin && canIO) {
    var vis = { hero: true, fin: false };
    var sync = function () { sticky.classList.toggle('is-on', !vis.hero && !vis.fin); };
    new IntersectionObserver(function (e) { vis.hero = e[0].isIntersecting; sync(); }, { rootMargin: '-10% 0px 0px 0px' }).observe(hero);
    new IntersectionObserver(function (e) { vis.fin = e[0].isIntersecting; sync(); }, { threshold: .05 }).observe(fin);
  }

  /* ── Frases del equipo: alternan cada 7 s; se pausan con el ratón encima o con el foco, y solo corren a la vista ── */
  var qb = $('[data-quotes]');
  if (qb) {
    var qs = $$('.quote__item', qb), qd = $$('.quote__dots button', qb), qi = 0, qt = null, MS = 7000, seen = false, hold = false;
    qb.style.setProperty('--quote-ms', MS + 'ms');
    var restartBar = function () { if (qb.classList.contains('is-auto')) { qb.classList.toggle('is-auto', false); void qb.offsetWidth; qb.classList.toggle('is-auto', true); } };
    var show = function (n) {
      qi = (n + qs.length) % qs.length;
      qs.forEach(function (x, k) { x.classList.toggle('is-on', k === qi); x.setAttribute('aria-hidden', k !== qi); });
      qd.forEach(function (b, k) { b.setAttribute('aria-pressed', k === qi); });
      restartBar();
    };
    var stop = function () { clearInterval(qt); qt = null; };
    var run = function () {
      stop();
      if (reduce || !seen || hold) { qb.classList.toggle('is-paused', hold); return; }
      qb.classList.toggle('is-auto', true); qb.classList.toggle('is-paused', false);
      qt = setInterval(function () { show(qi + 1); }, MS);
    };
    qd.forEach(function (b, k) { b.addEventListener('click', function () { show(k); run(); }); });
    qb.addEventListener('mouseenter', function () { hold = true; run(); });
    qb.addEventListener('mouseleave', function () { hold = false; run(); });
    qb.addEventListener('focusin', function () { hold = true; run(); });
    qb.addEventListener('focusout', function () { hold = false; run(); });
    if (canIO) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }, { threshold: .4 }).observe(qb);
    show(0);
  }

  /* ── FAQ: una abierta a la vez ── */
  var det = $$('.faq details');
  det.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) det.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* ── Gracias: número del CRM (ghl.config.json → telefono_crm). Vacío = línea oculta ── */
  var TEL_CRM = '';
  var tel = $('[data-tel]');
  if (tel) { tel.hidden = !TEL_CRM; $('[data-tel-num]', tel).textContent = TEL_CRM; }

  /* ── Medición: cada botón lleva su id (GHL/GTM leen estos eventos) ── */
  $$('a[id^="cta-"]').forEach(function (a) {
    a.addEventListener('click', function () { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'cta_click', cta_id: a.id }); });
  });
})();
