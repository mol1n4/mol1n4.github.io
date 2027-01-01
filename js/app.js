(function () {
  'use strict';
  var doc = document, html = doc.documentElement;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  var btn = $('#menuBtn'), menu = $('#menu');
  function abrirMenu(abrir) {
    btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    btn.setAttribute('aria-label', abrir ? 'Cerrar el menú' : 'Abrir el menú');
    menu.classList.toggle('abierto', abrir);
    menu.setAttribute('aria-hidden', abrir ? 'false' : 'true');
    html.classList.toggle('sin-scroll', abrir);
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { abrirMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { abrirMenu(false); }); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { abrirMenu(false); btn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) abrirMenu(false); });
  }

  if (doc.body.getAttribute('data-pagina') !== 'inicio') return;


  /* Inicio móvil: aire uniforme (barra, texto, fotos) y primera pantalla hasta la Soledad */
  function aire() {
    var root = doc.documentElement, hero = $('.hero'), tiles = $('.tiles');
    if (!hero || !tiles || !hero.offsetParent) return;
    root.style.removeProperty('--g'); root.style.removeProperty('--w');
    if (window.innerWidth > 760) return;
    root.style.setProperty('--g', '0px');
    var barra = ($('.barra') || {}).offsetHeight || 70, texto = hero.offsetHeight;
    var H = window.innerHeight, ancho = Math.min(360, (tiles.parentNode.clientWidth || 404) - 44);
    var G = 26, libre = H - barra - texto - 3 * G;
    var w = Math.max(230, Math.min(ancho, Math.floor(libre * 3 / 4)));
    var foto = Math.round(w * 4 / 3);
    G = Math.round((H - barra - texto - foto) / 3);
    G = Math.max(18, Math.min(G, 48));
    root.style.setProperty('--g', G + 'px'); root.style.setProperty('--w', w + 'px');
  }
  window.__aire = aire;
  aire();
  window.addEventListener('load', aire);
  window.addEventListener('resize', aire);
  window.addEventListener('orientationchange', aire);

  var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var listo = false, io = null;

  function revelar() {
    if (!listo) return;
    var els = $$('.rev:not(.visto)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('visto'); }); return; }
    io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  var pre = $('#precarga');
  function abrir() { listo = true; setTimeout(revelar, 250); }
  if (reducido || !pre || html.classList.contains('sin-apertura')) {
    listo = true;
    revelar();
  } else {
    var t0 = Date.now(), hecho = false;
    var cerrar = function () {
      if (hecho) return;
      hecho = true;
      setTimeout(function () {
        pre.classList.add('fuera');
        try { sessionStorage.setItem('apertura', '1'); } catch (e) {}
        abrir();
      }, Math.max(0, 1800 - (Date.now() - t0)));
    };
    if (doc.readyState === 'complete') cerrar(); else { window.addEventListener('load', cerrar); setTimeout(cerrar, 4000); }
  }

  var tiles = $('.tiles');
  if (tiles) {
    tiles.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    tiles.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  var DIA = 86400000;
  function pascua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
        f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
        i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
        m = Math.floor((a + 11 * h + 22 * l) / 451),
        mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(y, mes - 1, dia);
  }
  function viernesSanto(y) { return pascua(y) - 2 * DIA; }
  function hoyEnMadrid() {
    var d = new Date(), p;
    try {
      p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-');
      return { y: +p[0], t: Date.UTC(+p[0], +p[1] - 1, +p[2]) };
    } catch (err) {
      return { y: d.getFullYear(), t: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) };
    }
  }
  function calcular(hoy) {
    var vs = viernesSanto(hoy.y);
    if (hoy.t === vs + 2 * DIA) return { pascua: true };
    if (hoy.t === vs + DIA) return { oculto: true };
    if (hoy.t > vs) vs = viernesSanto(hoy.y + 1);
    var dias = Math.round((vs - hoy.t) / DIA);
    return { dias: dias, viernes: Math.ceil(dias / 7) };
  }
  function pintarCuenta() {
    var el = $('#cuenta'); if (!el) return;
    var linea = $('.cuenta__linea', el), r = calcular(hoyEnMadrid());
    if (!linea) return;
    if (r.oculto) { el.hidden = true; return; }
    function mk(clase, texto) { var e = doc.createElement('span'); e.className = clase; e.textContent = texto; return e; }
    function espacio() { return doc.createTextNode(' '); }
    linea.textContent = '';
    if (r.pascua) linea.appendChild(mk('cuenta__txt cuenta__txt--solo cuenta__txt--pascua', 'Domingo de Resurrección'));
    else if (r.dias === 0) linea.appendChild(mk('cuenta__txt cuenta__txt--solo', 'Hoy es Viernes Santo'));
    else if (r.dias === 1) linea.appendChild(mk('cuenta__txt cuenta__txt--solo', 'Mañana es Viernes Santo'));
    else if (r.viernes <= 1) linea.appendChild(mk('cuenta__txt cuenta__txt--solo', 'El próximo viernes es Viernes Santo'));
    else {
      var resto = doc.createElement('span'); resto.className = 'c-resto';
      resto.appendChild(mk('c-pos', 'viernes')); resto.appendChild(espacio()); resto.appendChild(mk('c-txt', 'para el Viernes Santo'));
      linea.appendChild(mk('c-pre', 'Faltan')); linea.appendChild(espacio());
      linea.appendChild(mk('c-num', String(r.viernes))); linea.appendChild(espacio());
      linea.appendChild(resto);
    }
    el.hidden = false;
  }
  pintarCuenta();
})();
