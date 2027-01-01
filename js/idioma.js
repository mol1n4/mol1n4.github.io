(function () {
  'use strict';
  var widgets = Array.prototype.slice.call(document.querySelectorAll('[data-idioma]'));
  var nombres = { es: 'Español', en: 'English', fr: 'Français', it: 'Italiano', pt: 'Português' };
  function cerrar(w, foco) {
    var b = w.querySelector('[data-idioma-btn]'), l = w.querySelector('[data-idioma-lista]');
    b.setAttribute('aria-expanded', 'false'); l.classList.remove('abierta'); if (foco) b.focus();
  }
  function abrir(w) {
    var b = w.querySelector('[data-idioma-btn]'), l = w.querySelector('[data-idioma-lista]');
    widgets.forEach(function (o) { if (o !== w) cerrar(o); });
    b.setAttribute('aria-expanded', 'true'); l.classList.add('abierta');
    (l.querySelector('[aria-current]') || l.querySelector('a')).focus();
  }
  widgets.forEach(function (w) {
    var b = w.querySelector('[data-idioma-btn]');
    b.addEventListener('click', function (e) { e.stopPropagation(); if (b.getAttribute('aria-expanded') === 'true') cerrar(w); else abrir(w); });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(w, true); });
    Array.prototype.forEach.call(w.querySelectorAll('[data-idioma-lista] a'), function (a) {
      a.addEventListener('click', function (e) {
        if (a.getAttribute('href') === '#') e.preventDefault();
        var c = a.getAttribute('lang');
        widgets.forEach(function (o) {
          Array.prototype.forEach.call(o.querySelectorAll('[data-idioma-lista] a'), function (x) {
            if (x.getAttribute('lang') === c) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
          });
          o.querySelector('[data-idioma-btn]').setAttribute('aria-label', 'Idioma: ' + nombres[c] + '. Cambiar idioma');
        });
        cerrar(w, true);
      });
    });
  });
  document.addEventListener('click', function (e) { widgets.forEach(function (w) { if (!w.contains(e.target)) cerrar(w); }); });
})();
