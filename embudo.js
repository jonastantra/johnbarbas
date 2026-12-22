/* Embudo de johnbarbas.com: medición propia, formulario del libro y código de WhatsApp.
   Los datos llegan a https://libro.johnbarbas.com (servidor de John). Tablero: /panel */
(function () {
  'use strict';
  var API = window.JB_API || 'https://libro.johnbarbas.com';
  var q = new URLSearchParams(location.search), ua = navigator.userAgent;
  function lee(s, k) { try { return window[s].getItem(k) || ''; } catch (e) { return ''; } }
  function pon(s, k, v) { try { window[s].setItem(k, v); } catch (e) {} }

  var codigo = lee('localStorage', 'jb_codigo');
  if (!/^JB-[A-Z0-9]{5}$/.test(codigo)) {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', n = new Uint8Array(5);
    crypto.getRandomValues(n);
    codigo = 'JB-' + Array.from(n, function (x) { return abc[x % 32]; }).join('');
    pon('localStorage', 'jb_codigo', codigo);
  }

  function origen() {
    var u = (q.get('utm_source') || '').toLowerCase(), r = '';
    try { r = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (/johnbarbas\.com$/.test(r)) r = '';
    var t = u || r || (/musical_ly|bytedance|tiktok|trill/i.test(ua) ? 'tiktok' : /instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV/.test(ua) ? 'facebook' : '');
    if (!t) return 'directo';
    var m = [[/tiktok/, 'tiktok'], [/instagram|^ig$/, 'instagram'], [/facebook|^fb$/, 'facebook'], [/youtu/, 'youtube'], [/google/, 'google'], [/whatsapp|wa\.me/, 'whatsapp'], [/^libro$/, 'libro'], [/correo|mail|listmonk/, 'correo']];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(t)) return m[i][1];
    return 'otro';
  }
  var fuente = lee('sessionStorage', 'jb_fuente'), campana = lee('sessionStorage', 'jb_campana');
  if (!fuente || q.get('utm_source')) {
    fuente = origen(); campana = (q.get('utm_campaign') || '').slice(0, 60);
    pon('sessionStorage', 'jb_fuente', fuente); pon('sessionStorage', 'jb_campana', campana);
  }

  function manda(evento, detalle) {
    var d = JSON.stringify({ evento: evento, detalle: detalle || '', codigo: codigo, fuente: fuente, campana: campana, pagina: location.pathname });
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + '/evento', d)) return; } catch (e) {}
    try { fetch(API + '/evento', { method: 'POST', body: d, keepalive: true, mode: 'no-cors' }).catch(function () {}); } catch (e) {}
  }
  var vistos = {};
  function una(e, d) { if (!vistos[e]) { vistos[e] = 1; manda(e, d); } }
  function google(nombre, a) {
    (window.dataLayer = window.dataLayer || []).push({ event: nombre, link_url: a ? a.href : '', link_text: a ? a.textContent.trim().slice(0, 80) : '', page_path: location.pathname });
  }
  manda('visita');

  addEventListener('scroll', function s() {
    var h = document.documentElement;
    if ((h.scrollTop + innerHeight) / h.scrollHeight > .5) { removeEventListener('scroll', s); una('leyo_mitad'); }
  }, { passive: true });

  function conCodigo(a) {
    try {
      var u = new URL(a.href), t = u.searchParams.get('text') || 'Hola John, vengo de tu página.';
      if (t.indexOf('JB-') < 0) a.href = u.origin + u.pathname + '?text=' + encodeURIComponent(t + ' (' + codigo + ')');
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href, d = a.dataset.b || a.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
    if (/wa\.me\/|api\.whatsapp/.test(h)) { conCodigo(a); manda('clic_whatsapp', d); google('whatsapp_click', a); if (window.fbq) fbq('track', 'Contact'); }
    else if (/maximus-inc\.com\.mx/.test(h)) { manda('clic_tienda', d); google('comprar_click', a); }
    else if (/google\.[^/]*\/maps|maps\.app|goo\.gl\/maps|maps\.google/.test(h)) manda('clic_mapa', d);
    else if (/sucursal/.test(h)) manda('clic_sucursal', d);
    else if (/^tel:/.test(h)) manda('clic_telefono');
    else if (/tiktok\.com|instagram\.com|youtu|facebook\.com/.test(h)) manda(/\/video\/|\/reel\/|watch|youtu\.be/.test(h) ? 'clic_video' : 'clic_red', d);
    else if (/#libro$|\/guia(\.html)?$/.test(h)) { manda('clic_libro', d); google('libro_click', a); }
  }, true);

  /* ---- formulario del libro ---- */
  var f = document.getElementById('jb-form');
  if (f) {
    var est = document.getElementById('jb-estado'), b = f.querySelector('button'), texto = b.textContent;
    f.addEventListener('focusin', function () { una('formulario_inicio'); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); una('formulario_visto'); } }, { threshold: .4 }).observe(f);
    var fija = document.querySelector('.fija');
    if (fija && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { fija.classList.toggle('oculta', es[0].isIntersecting); }, { rootMargin: '0px 0px -90px' }).observe(document.getElementById('libro'));
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var correo = f.email.value.trim(), obj = f.querySelector('[name=objetivo]:checked');
      function mal(m, red, campo) {
        est.textContent = m; b.disabled = false; b.textContent = texto;
        [f.email, f.whatsapp].forEach(function (x) { x.removeAttribute('aria-invalid'); });
        if (!red) { campo = campo || f.email; campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
        manda('formulario_error', red ? 'sin conexion' : campo.name);
      }
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(correo)) return mal('Revisa tu correo: parece que le falta algo.');
      var tel = f.whatsapp.value.trim(), dig = tel.replace(/\D/g, '');
      if (dig.length < 10) return mal('Escribe tu WhatsApp a 10 dígitos.', false, f.whatsapp);
      est.textContent = ''; b.disabled = true; b.textContent = 'Enviando…';
      google('libro_submit');
      var corta = window.AbortController ? new AbortController() : null, reloj = corta && setTimeout(function () { corta.abort(); }, 25000);
      fetch(API + '/registro', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: corta ? corta.signal : undefined,
        body: JSON.stringify({ email: correo, whatsapp: tel, whatsappMarketingConsent: true, nombre: f.nombre.value.trim(), objetivo: obj ? obj.value : '', website: f.website.value, sitio: location.origin + location.pathname, codigo: codigo, fuente: fuente, campana: campana, emailMarketingConsent: true })
      }).then(function (r) { return r.json(); }).then(function (j) {
        clearTimeout(reloj);
        if (!j.ok) return mal(j.error || 'Algo falló. Intenta de nuevo.', false, j.campo === 'whatsapp' ? f.whatsapp : f.email);
        if (window.fbq) fbq('track', 'Lead', { content_name: 'Barba con Método' });
        google('libro_registro');
        var l = document.getElementById('jb-listo'), w = document.getElementById('jb-wa'), que = { barba: 'mi barba', cabello: 'mi cabello', cejas: 'mis cejas' }[obj && obj.value];
        document.getElementById('jb-correo').textContent = correo;
        w.href = 'https://wa.me/525569380408?text=' + encodeURIComponent('Hola John, acabo de pedir tu libro y quiero orientación gratis' + (que ? ' para ' + que : '') + '. (' + codigo + ')');
        document.getElementById('jb-pedir').hidden = true; l.hidden = false; l.focus({ preventScroll: true }); l.scrollIntoView({ block: 'center' });
      }).catch(function () { clearTimeout(reloj); mal('No hay conexión. Intenta de nuevo o pídelo por WhatsApp aquí abajo.', true); });
    });
  }

  /* Google y Meta entran después de que la página ya se ve */
  if (window.JB_ETIQUETAS) addEventListener('load', function () {
    setTimeout(function () {
      (window.dataLayer = window.dataLayer || []).push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      ['https://www.googletagmanager.com/gtm.js?id=GTM-P5PKNTZ5', 'facebookPixel.js'].forEach(function (u) { var s = document.createElement('script'); s.async = true; s.src = u; document.head.appendChild(s); });
    }, 1200);
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(function (r) { r.forEach(function (x) { x.unregister(); }); }).catch(function () {});
})();
