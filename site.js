/* Sponsify v15 — no libraries. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- sticky bar: stick on scroll, and invert over dark sections ---- */
  var bar = document.getElementById('bar');
  var darks = [].slice.call(document.querySelectorAll('.dark'));
  var ticking = false;

  function paintBar() {
    ticking = false;
    bar.classList.toggle('is-stuck', window.scrollY > 12);
    var mid = bar.getBoundingClientRect().bottom - 6;
    var over = darks.some(function (d) {
      var r = d.getBoundingClientRect();
      return r.top <= mid && r.bottom >= mid;
    });
    bar.classList.toggle('on-dark', over);
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(paintBar); }
  }
  paintBar();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---- mobile sheet ---- */
  var burger = document.getElementById('burger');
  var sheet = document.getElementById('sheet');
  if (burger && sheet) {
    burger.addEventListener('click', function () {
      var open = sheet.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        sheet.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---- scroll reveal ---- */
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---- showreel: autoplay muted in view, UNMUTE toggles sound ---- */
  var reel = document.getElementById('reel');
  var reelBtn = document.getElementById('reelBtn');
  if (reel && reelBtn) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { reel.play().catch(function () {}); }
          else { reel.pause(); }
        });
      }, { threshold: 0.3 }).observe(reel);
    }
    reelBtn.addEventListener('click', function () {
      reel.muted = !reel.muted;
      var on = !reel.muted;
      reelBtn.dataset.en = on ? 'MUTE' : 'UNMUTE';
      reelBtn.dataset.ar = on ? 'كتم الصوت' : 'تشغيل الصوت';
      reelBtn.textContent = document.documentElement.lang === 'ar' ? reelBtn.dataset.ar : reelBtn.dataset.en;
      if (on) { reel.play().catch(function () {}); }
    });
  }

  /* ---- film wall: play on hover (desktop) or tap (touch) ---- */
  document.querySelectorAll('.film').forEach(function (fig) {
    var v = fig.querySelector('video');
    if (!v) return;
    var play = function () { v.play().catch(function () {}); };
    var stop = function () { v.pause(); v.currentTime = 0; };
    fig.addEventListener('mouseenter', play);
    fig.addEventListener('mouseleave', stop);
    fig.addEventListener('click', function () { v.paused ? play() : stop(); });
  });

  /* ---- proof tables: carry the column name onto each cell, because the
         header row is dropped on narrow screens and the figures lose their meaning ---- */
  function labelCells() {
    document.querySelectorAll('.tbl').forEach(function (t) {
      var heads = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        [].forEach.call(tr.cells, function (td, i) {
          if (i > 0 && heads[i]) { td.setAttribute('data-l', heads[i]); }
        });
      });
    });
  }
  labelCells();

  /* ---- language toggle ---- */
  var html = document.documentElement;
  var langBtn = document.getElementById('lang');

  function applyLang(lang) {
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var txt = lang === 'ar' ? el.dataset.ar : el.dataset.en;
      if (txt) { el.textContent = txt; }
    });
    labelCells();
    try { localStorage.setItem('sponsify-lang', lang); } catch (e) {}
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(html.lang === 'ar' ? 'en' : 'ar');
    });
  }
  try {
    var saved = localStorage.getItem('sponsify-lang');
    if (saved === 'ar') { applyLang('ar'); }
  } catch (e) {}

  /* ---- form -> WhatsApp ---- */
  var form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var ar = html.lang === 'ar';
      var sel = function (id) {
        var s = document.getElementById(id);
        return s.options[s.selectedIndex].textContent.trim();
      };
      var lines = ar
        ? ['مرحباً سبونسيفاي،',
           'الاسم: ' + (f.get('name') || ''),
           'النشاط: ' + (f.get('business') || ''),
           'واتساب: ' + (f.get('whatsapp') || ''),
           'المطلوب: ' + sel('s'),
           'الميزانية: ' + sel('m')]
        : ['Hi Sponsify,',
           'Name: ' + (f.get('name') || ''),
           'Business: ' + (f.get('business') || ''),
           'WhatsApp: ' + (f.get('whatsapp') || ''),
           'Needs: ' + sel('s'),
           'Budget: ' + sel('m')];
      var note = (f.get('note') || '').trim();
      if (note) { lines.push((ar ? 'ملاحظة: ' : 'Note: ') + note); }
      window.open('https://wa.me/97433029577?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }
})();
