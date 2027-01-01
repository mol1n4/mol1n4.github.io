(function () {
  'use strict';
  var d = document;
  d.documentElement.classList.add('js');
  var root = d.querySelector('[data-historia]');
  if (!root) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }

  /* Salto suave a un hecho o capítulo */
  function ir(id) {
    var el = d.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (el.classList.contains('hecho')) {
      el.classList.add('resalta');
      setTimeout(function () { el.classList.remove('resalta'); }, 2600);
    }
  }
  $$('a[href^="#"]', root).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id || !d.getElementById(id)) return;
      e.preventDefault();
      ir(id);
    });
  });

  /* Aparición al desplazarse */
  var rev = $$('.hrev', root);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('hvisto'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('hvisto'); });
  }

  /* Cronología: botones y flechas */
  var crono = $('.crono__lista', root);
  var prev = $('[data-crono="prev"]', root);
  var next = $('[data-crono="next"]', root);
  function paso(dir) { crono.scrollBy({ left: dir * crono.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); }
  function estado() {
    prev.disabled = crono.scrollLeft <= 2;
    next.disabled = crono.scrollLeft + crono.clientWidth >= crono.scrollWidth - 2;
  }
  prev.addEventListener('click', function () { paso(-1); });
  next.addEventListener('click', function () { paso(1); });
  crono.addEventListener('scroll', estado, { passive: true });
  window.addEventListener('resize', estado);
  crono.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var as = $$('a', crono), i = as.indexOf(d.activeElement);
    if (i < 0) return;
    var j = e.key === 'ArrowRight' ? Math.min(as.length - 1, i + 1) : Math.max(0, i - 1);
    e.preventDefault();
    as[j].focus();
  });
  estado();

  /* Enlace directo a un hecho (#e-1849) */
  if (location.hash.length > 1) setTimeout(function () { ir(location.hash.slice(1)); }, 400);
})();
