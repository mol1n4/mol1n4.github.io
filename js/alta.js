(function () {
  'use strict';
  var doc = document;
  var f = doc.getElementById('form'); if (!f) return;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  var PROV = '01 Álava,02 Albacete,03 Alicante,04 Almería,05 Ávila,06 Badajoz,07 Illes Balears,08 Barcelona,09 Burgos,10 Cáceres,11 Cádiz,12 Castellón,13 Ciudad Real,14 Córdoba,15 A Coruña,16 Cuenca,17 Girona,18 Granada,19 Guadalajara,20 Gipuzkoa,21 Huelva,22 Huesca,23 Jaén,24 León,25 Lleida,26 La Rioja,27 Lugo,28 Madrid,29 Málaga,30 Murcia,31 Navarra,32 Ourense,33 Asturias,34 Palencia,35 Las Palmas,36 Pontevedra,37 Salamanca,38 Santa Cruz de Tenerife,39 Cantabria,40 Segovia,41 Sevilla,42 Soria,43 Tarragona,44 Teruel,45 Toledo,46 Valencia,47 Valladolid,48 Bizkaia,49 Zamora,50 Zaragoza,51 Ceuta,52 Melilla'.split(',').reduce(function (o, s) { o[s.slice(0, 2)] = s.slice(3); return o; }, {});
  var MAX_MB = 10, EDAD_TUTOR = 14, CUOTA_INSCRIPCION = 20, CUOTA_ANUAL = 25;
  function euros(n) { return n + ' €'; }
  $$('[data-cuota]').forEach(function (e) { e.textContent = euros(e.getAttribute('data-cuota') === 'anual' ? CUOTA_ANUAL : CUOTA_INSCRIPCION); });
  var QUEDAN = ['menos de 5 min', 'menos de 3 min', 'menos de 2 min', 'menos de 1 min'];
  var paso = 0, secciones = $$('[data-paso]', f), barras = $$('.pasos i', f);
  var archivo = null, urlMini = null;

  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function edad(iso) {
    var p = iso.split('-'); if (p.length !== 3) return null;
    var n = new Date(), a = n.getFullYear() - +p[0];
    if (n.getMonth() + 1 < +p[1] || (n.getMonth() + 1 === +p[1] && n.getDate() < +p[2])) a--;
    return a;
  }
  function limpio(s) { return (s || '').replace(/[\s.-]/g, '').toUpperCase(); }
  function dniOk(v) {
    v = limpio(v); var L = 'TRWAGMYFPDXBNJZSQVHLCKE';
    if (/^[XYZ]\d{7}[A-Z]$/.test(v)) v = { X: '0', Y: '1', Z: '2' }[v[0]] + v.slice(1);
    return /^\d{8}[A-Z]$/.test(v) && L[+v.slice(0, 8) % 23] === v[8];
  }
  function ibanOk(v) {
    v = limpio(v); if (!/^ES\d{22}$/.test(v)) return false;
    var s = v.slice(4) + v.slice(0, 4), r = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i); c = c >= 65 ? c - 55 : c - 48;
      r = (c > 9 ? r * 100 + c : r * 10 + c) % 97;
    }
    return r === 1;
  }
  function telOk(v) { v = v.replace(/[\s.-]/g, '').replace(/^(\+34|0034)/, ''); return /^[67]\d{8}$/.test(v); }

  function mensaje(campo) {
    var el = $('input, select', campo), v = el.value.trim(), t = campo.getAttribute('data-v');
    if (!v) return 'Este dato es necesario.';
    if (t === 'dni' && !dniOk(v)) return 'Revisa el DNI o NIE: la letra no coincide.';
    if (t === 'tel' && !telOk(v)) return 'Escribe un móvil de 9 cifras.';
    if (t === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Revisa el correo electrónico.';
    if (t === 'cp' && !/^\d{5}$/.test(v)) return 'El código postal tiene 5 cifras.';
    if (t === 'iban' && !ibanOk(v)) return 'Revisa el IBAN: debe empezar por ES y tener 24 caracteres.';
    if (t === 'fecha-nac') { var a = edad(v); if (v > hoy() || a === null || a > 110) return 'Revisa la fecha de nacimiento.'; }
    return '';
  }
  function marcar(campo, msg) {
    var el = $('input, select', campo), e = $('.error', campo);
    campo.classList.toggle('err', !!msg);
    if (e) e.textContent = msg || '';
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  function visible(el) { return !el.closest('[hidden]'); }

  function validarPaso(n) {
    var sec = secciones[n], primero = null, ok = true;
    $$('.campo[data-req]', sec).forEach(function (c) {
      if (!visible(c)) return;
      var m = mensaje(c); marcar(c, m);
      if (m) { ok = false; if (!primero) primero = $('input, select', c); }
    });
    if (n === 1) {
      var cf = $('#campoFe');
      if (!archivo && !$('#feLuego').checked) {
        cf.classList.add('err'); $('.error', cf).textContent = 'Adjunta la fe de bautismo o marca que la enviarás más tarde.';
        ok = false; if (!primero) primero = $('#btnArchivo');
      } else { cf.classList.remove('err'); $('.error', cf).textContent = ''; }
    }
    if (n === 3) {
      [['campoFirma', 'firma', 'Falta tu firma.'], ['campoFirmaTit', 'firmaTit', 'Falta la firma del titular.']].forEach(function (x) {
        var c = $('#' + x[0]); if (!visible(c)) return;
        var hay = $('#' + x[1]).parentNode.classList.contains('firmado');
        c.classList.toggle('err', !hay); $('.error', c).textContent = hay ? '' : x[2];
        if (!hay) { ok = false; if (!primero) primero = $('#' + x[1]); }
      });
      $$('.campo[data-check]', sec).forEach(function (c) {
        var i = $('input', c), m = i.checked ? '' : 'Necesitamos que lo aceptes para continuar.';
        c.classList.toggle('err', !!m); $('.error', c).textContent = m;
        if (m) { ok = false; if (!primero) primero = i; }
      });
    }
    if (primero) primero.focus();
    return ok;
  }

  function mostrar(n) {
    paso = n;
    secciones.forEach(function (s, i) { s.hidden = i !== n; });
    barras.forEach(function (b, i) { b.classList.toggle('on', i <= n); });
    $('#pasoNombre').textContent = 'Paso ' + (n + 1) + ' de 4';
    $('#pasoResto').textContent = QUEDAN[n > 2 ? 3 : n];
    $('#btnAtras').hidden = n === 0;
    $('#btnSiguiente').textContent = n === 3 ? 'Enviar solicitud' : 'Siguiente';
    $('#errorEnvio').hidden = true;
    if (n === 3) { resumen(); ajustarFirmas(); }
    var h = $('h2', secciones[n]);
    var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('#alta').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { h.focus({ preventScroll: true }); }, 60);
  }

  function val(id) { var e = $('#' + id); return e ? e.value.trim() : ''; }
  function fechaLarga(iso) { if (!iso) return ''; var p = iso.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0]; }
  function resumen() {
    var menor = !$('#bloqueTutor').hidden, otro = $('input[name="titular"]:checked').value === 'otro';
    var filas = [
      ['Solicitante', val('nombre') + ' · ' + val('dni').toUpperCase()],
      ['Domicilio', val('calle') + ' ' + val('num') + (val('piso') ? ', ' + val('piso') : '') + '. ' + val('cp') + ' ' + val('pob') + ' (' + val('prov') + ')'],
      ['Contacto', val('tel') + ' · ' + val('email')],
      ['Nacimiento', fechaLarga(val('nac')) + ', ' + val('lugarNac')],
      ['Lugar de bautismo', val('lugarBaut')],
      ['Fe de bautismo', archivo ? archivo.name : 'La enviaré más tarde'],
      ['Presentado por', $('#sinPres').checked ? 'Secretarios o mayordomos' : val('pres1') + ' y ' + val('pres2')],
      ['Cuota de inscripción', euros(CUOTA_INSCRIPCION) + ' · ' + $('input[name="pago_inscripcion"]:checked').value],
      ['Cuota de hermano', euros(CUOTA_ANUAL) + ' al año · Domiciliación · cargo en ' + val('mesCargo').toLowerCase()],
      ['IBAN', val('iban').toUpperCase().replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim()]
    ];
    if (menor) filas.splice(1, 0, ['Padre, madre o tutor', val('tutorNombre') + ' · ' + val('tutorDni').toUpperCase()]);
    if (otro) filas.push(['Titular de la cuenta', val('titNombre') + ' · ' + val('titDni').toUpperCase()]);
    var dl = $('#resumen'); dl.textContent = '';
    filas.forEach(function (x) {
      var dt = doc.createElement('dt'), dd = doc.createElement('dd');
      dt.textContent = x[0]; dd.textContent = x[1]; dl.appendChild(dt); dl.appendChild(dd);
    });
    $('#firmaEtiqueta').textContent = menor ? 'Firma del padre, madre o tutor' : 'Firma del solicitante';
    $('#campoFirmaTit').hidden = !otro;
  }

  function siguiente() {
    if (!validarPaso(paso)) return;
    if (paso < 3) { mostrar(paso + 1); return; }
    enviar();
  }
  function firmaBlob(id, cb) {
    var cv = $('#' + id), t = doc.createElement('canvas'); t.width = cv.width; t.height = cv.height;
    var x = t.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#10223d'; x.fillRect(0, 0, t.width, t.height);
    t.toBlob(cb, 'image/png');
  }
  var t0 = Date.now();
  function fallo() {
    var b = $('#btnSiguiente'); b.disabled = false; b.textContent = 'Enviar solicitud';
    var e = $('#errorEnvio'); e.hidden = false; e.scrollIntoView({ block: 'center' });
  }
  function enviar() {
    if (val('web')) return;
    var b = $('#btnSiguiente'); if (b.disabled) return;
    b.disabled = true; b.textContent = 'Enviando…'; $('#errorEnvio').hidden = true;
    var fd = new FormData(f);
    fd.delete('fe_bautismo'); if (archivo) fd.append('fe_bautismo', archivo, archivo.name);
    fd.append('tiempo', String(Date.now() - t0));
    var otro = $('input[name="titular"]:checked').value === 'otro';
    firmaBlob('firma', function (b1) {
      fd.append('firma', b1, 'firma.png');
      var seguir = function () {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', '/enviar.php'); xhr.timeout = 60000;
        xhr.onload = function () {
          var r = null; try { r = JSON.parse(xhr.responseText); } catch (e) {}
          if (xhr.status === 200 && r && r.ok) {
            var nombre = val('nombre').split(' ')[0];
            $('#graciasTxt').textContent = 'Gracias, ' + nombre + '. Hemos recibido tu solicitud' + (archivo ? ' y la fe de bautismo.' : '. Recuerda enviar la fe de bautismo a Secretaría: es necesaria para el alta definitiva.');
            f.hidden = true; $('.alta__intro').hidden = true; $('#gracias').hidden = false;
            $('#alta').scrollIntoView({ block: 'start' });
            $('#tGracias').focus({ preventScroll: true });
          } else fallo();
        };
        xhr.onerror = xhr.ontimeout = fallo;
        xhr.send(fd);
      };
      if (otro) firmaBlob('firmaTit', function (b2) { fd.append('firma_titular', b2, 'firma-titular.png'); seguir(); }); else seguir();
    });
  }
  var CONS = '#cCompromiso, #cDatos, input[name="publicacion_tablon"], input[name="com_email"], input[name="com_whatsapp"]';
  $('#marcarTodo').addEventListener('click', function () {
    var cs = $$(CONS), todas = cs.every(function (c) { return c.checked; });
    cs.forEach(function (c) { c.checked = !todas; c.dispatchEvent(new Event('change', { bubbles: true })); });
    this.textContent = todas ? 'Marcar todas las casillas' : 'Desmarcar todas las casillas';
  });
  $('#btnSiguiente').addEventListener('click', siguiente);
  $('#btnAtras').addEventListener('click', function () { if (paso > 0) mostrar(paso - 1); });
  f.addEventListener('submit', function (e) { e.preventDefault(); siguiente(); });
  f.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') { e.preventDefault(); siguiente(); }
  });
  f.addEventListener('focusout', function (e) {
    var c = e.target.closest && e.target.closest('.campo[data-req]');
    if (c && e.target.value.trim() !== '') marcar(c, mensaje(c));
  });
  f.addEventListener('change', function (e) {
    var c = e.target.closest && e.target.closest('.campo[data-check]');
    if (c && e.target.checked) { c.classList.remove('err'); $('.error', c).textContent = ''; }
  });
  f.addEventListener('input', function (e) {
    var c = e.target.closest && e.target.closest('.campo.err');
    if (c && c.hasAttribute('data-req') && !mensaje(c)) marcar(c, '');
  });

  ['dni', 'tutorDni', 'titDni'].forEach(function (id) {
    $('#' + id).addEventListener('input', function (e) { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); });
  });
  $('#iban').addEventListener('input', function (e) {
    var v = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 24);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
  });
  function provincia(cpId, pobId, provId) {
    $('#' + cpId).addEventListener('input', function (e) {
      var v = e.target.value.replace(/\D/g, '').slice(0, 5); e.target.value = v;
      if (v.length === 5) {
        if (PROV[v.slice(0, 2)] && !$('#' + provId).value) $('#' + provId).value = PROV[v.slice(0, 2)];
        if (v === '41980' && !$('#' + pobId).value) $('#' + pobId).value = 'La Algaba';
      }
    });
  }
  provincia('cp', 'pob', 'prov'); provincia('titCp', 'titPob', 'titProv');

  $('#nac').max = hoy();
  $('#nac').addEventListener('change', function () {
    var a = edad(this.value), menor = a !== null && a < EDAD_TUTOR;
    $('#bloqueTutor').hidden = !menor;
  });
  $$('input[name="titular"]').forEach(function (r) {
    r.addEventListener('change', function () { $('#bloqueTitular').hidden = $('input[name="titular"]:checked').value !== 'otro'; });
  });

  function ponerArchivo(file) {
    if (!file) return;
    var ok = /^(application\/pdf|image\/(jpeg|png|heic))$/i.test(file.type) || /\.(pdf|jpe?g|png|heic)$/i.test(file.name);
    var cf = $('#campoFe');
    if (!ok) { cf.classList.add('err'); $('.error', cf).textContent = 'Usa un PDF o una foto (JPG o PNG).'; return; }
    if (file.size > MAX_MB * 1048576) { cf.classList.add('err'); $('.error', cf).textContent = 'El archivo pesa más de ' + MAX_MB + ' MB.'; return; }
    archivo = file; cf.classList.remove('err'); $('.error', cf).textContent = '';
    $('#subidaNombre').textContent = file.name + ' · ' + (file.size > 1048576 ? (file.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(file.size / 1024)) + ' KB');
    var mini = $('#subidaMini'); if (urlMini) URL.revokeObjectURL(urlMini);
    if (/^image\/(jpeg|png)$/i.test(file.type)) { urlMini = URL.createObjectURL(file); mini.src = urlMini; mini.hidden = false; } else { mini.hidden = true; mini.removeAttribute('src'); }
    $('#subidaOk').hidden = false; $('#subida').classList.add('lleno');
  }
  $('#btnArchivo').addEventListener('click', function () { $('#archivo').click(); });
  $('#btnFoto').addEventListener('click', function () { $('#foto').click(); });
  $('#archivo').addEventListener('change', function () { ponerArchivo(this.files[0]); this.value = ''; });
  $('#foto').addEventListener('change', function () { ponerArchivo(this.files[0]); this.value = ''; });
  $('#btnQuitar').addEventListener('click', function () {
    archivo = null; $('#subidaOk').hidden = true; $('#subida').classList.remove('lleno');
  });
  $('#sinPres').addEventListener('change', function () { $('#bloquePres').hidden = this.checked; });
  $('#feLuego').addEventListener('change', function () { if (this.checked) { $('#campoFe').classList.remove('err'); $('.error', $('#campoFe')).textContent = ''; } });
  var subida = $('#subida');
  ['dragover', 'dragenter'].forEach(function (t) { subida.addEventListener(t, function (e) { e.preventDefault(); }); });
  subida.addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer.files[0]) ponerArchivo(e.dataTransfer.files[0]); });

  function lienzo(id) {
    var cv = $('#' + id), box = cv.parentNode, ctx = cv.getContext('2d'), pinta = false, ult = null;
    function ajustar() {
      var r = box.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (!r.width) return;
      if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#EDE8DC';
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) { ajustar(); pinta = true; ult = pos(e); cv.setPointerCapture(e.pointerId); box.classList.add('firmado'); var cc = box.closest('.campo'); cc.classList.remove('err'); $('.error', cc).textContent = ''; ctx.beginPath(); ctx.moveTo(ult.x, ult.y); ctx.lineTo(ult.x + .1, ult.y + .1); ctx.stroke(); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!pinta) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(ult.x, ult.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ult = p; });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { pinta = false; }); });
    $('[data-borrar="' + id + '"]').addEventListener('click', function () { ctx.clearRect(0, 0, cv.width, cv.height); box.classList.remove('firmado'); });
    function demo() {
      ajustar(); var w = cv.getBoundingClientRect().width, h = cv.getBoundingClientRect().height;
      ctx.beginPath(); ctx.moveTo(w * .12, h * .62); ctx.bezierCurveTo(w * .2, h * .1, w * .3, h * .9, w * .4, h * .45);
      ctx.bezierCurveTo(w * .46, h * .2, w * .5, h * .8, w * .62, h * .5); ctx.bezierCurveTo(w * .7, h * .3, w * .76, h * .7, w * .86, h * .4); ctx.stroke();
      box.classList.add('firmado');
    }
    return { ajustar: ajustar, demo: demo, canvas: cv };
  }
  var ajF = lienzo('firma'), ajT = lienzo('firmaTit');
  function ajustarFirmas() { ajF.ajustar(); ajT.ajustar(); }
  window.addEventListener('resize', function () { if (paso === 3) { ajustarFirmas(); } });

  secciones.forEach(function (s, i) { s.hidden = i !== 0; });
})();
