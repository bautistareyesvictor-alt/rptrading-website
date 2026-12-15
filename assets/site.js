(function () {
  var root = document.documentElement;

  // Idioma (ES / EN), recordado entre páginas
  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    try { localStorage.setItem('rp_lang', l); } catch (e) {}
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-lang') === l);
    });
    document.querySelectorAll('[data-ph-es]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute('data-ph-' + l) || '');
    });
  }
  var saved = 'es';
  try { saved = localStorage.getItem('rp_lang') || 'es'; } catch (e) {}
  setLang(['es', 'en', 'ar'].indexOf(saved) >= 0 ? saved : 'es');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-set-lang]');
    if (b) setLang(b.getAttribute('data-set-lang'));
  });

  // Menú móvil
  var menu = document.querySelector('.mobile-menu');
  document.querySelectorAll('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { menu.classList.add('open'); }); });
  document.querySelectorAll('[data-close-menu]').forEach(function (b) { b.addEventListener('click', function () { menu.classList.remove('open'); }); });

  // Aparición suave
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });

  // Galería con visor
  var figs = Array.prototype.slice.call(document.querySelectorAll('.mosaic figure'));
  var lb = document.querySelector('.lightbox');
  if (lb && figs.length) {
    var img = lb.querySelector('img'), cap = lb.querySelector('p'), i = 0;
    function show(n) {
      i = (n + figs.length) % figs.length;
      var f = figs[i], im = f.querySelector('img'), fc = f.querySelector('figcaption');
      img.src = im.getAttribute('src'); img.alt = im.alt;
      cap.innerHTML = fc ? fc.innerHTML : '';
      lb.classList.add('open');
    }
    figs.forEach(function (f, n) { f.addEventListener('click', function () { show(n); }); });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.classList.remove('open'); });
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(i - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lb.classList.remove('open');
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
  }

  // Formulario de contacto (Formspree)
  var form = document.querySelector('form.contact');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.querySelector('.form-msg');
      var lang = root.getAttribute('data-lang');
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          form.reset();
          msg.className = 'form-msg ok';
          msg.textContent = lang === 'en' ? 'Thank you. We will contact you shortly.' : lang === 'ar' ? 'شكراً لكم. سنتواصل معكم في أقرب وقت.' : 'Gracias. Nos pondremos en contacto con usted a la brevedad.';
        })
        .catch(function () {
          msg.className = 'form-msg err';
          msg.textContent = lang === 'en' ? 'The message could not be sent. Please write to contacto@tradingrp.com.' : lang === 'ar' ? 'تعذّر إرسال الرسالة. يرجى مراسلتنا على contacto@tradingrp.com' : 'No se pudo enviar el mensaje. Escríbanos a contacto@tradingrp.com.';
        })
        .finally(function () { btn.disabled = false; });
    });
  }

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
