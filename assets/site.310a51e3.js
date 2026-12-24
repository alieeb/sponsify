'use strict';
(function () {
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
})();
(function () {
/* ---- film wall: plays on hover, tap or keyboard ---- */
document.querySelectorAll('.film').forEach(function (fig) {
  var v = fig.querySelector('video');
  if (!v) return;
  var play = function () { fig.classList.add('is-on'); v.play().catch(function () {}); };
  var stop = function () { v.pause(); fig.classList.remove('is-on'); };
  if (window.matchMedia('(hover: hover)').matches) {
    fig.addEventListener('mouseenter', play);
    fig.addEventListener('mouseleave', stop);
  }
  fig.addEventListener('click', function () { v.paused ? play() : stop(); });
});
})();
(function () {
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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet.classList.contains('open')) { burger.click(); burger.focus(); }
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      sheet.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}
})();
(function () {
/* ---- numbered list: the drawing follows the item in the middle of the screen ---- */
document.querySelectorAll('.lev').forEach(function (box) {
  var li = [].slice.call(box.querySelectorAll('.lev__l li')), g = box.querySelectorAll('.lev__o g');
  var pick = function () {
    var mid = innerHeight / 2, best = 0, d = 1e9;
    li.forEach(function (x, i) { var r = x.getBoundingClientRect(), k = Math.abs(r.top + r.height / 2 - mid); if (k < d) { d = k; best = i; } });
    li.forEach(function (x, i) { x.classList.toggle('on', i === best); });
    g.forEach(function (x, i) { x.classList.toggle('on', i === best % g.length); });
  };
  pick(); addEventListener('scroll', function () { requestAnimationFrame(pick); }, { passive: true });
});
})();
(function () {
/* ---- work page: brand names switch the picture ---- */
var names = [].slice.call(document.querySelectorAll('.pick__l button')), pics = document.querySelectorAll('.pick__p > div');
names.forEach(function (b, i) {
  var go = function () { names.forEach(function (x, j) { x.setAttribute('aria-pressed', i === j ? 'true' : 'false'); pics[j].classList.toggle('on', i === j); }); };
  b.addEventListener('click', go); b.addEventListener('mouseenter', go); b.addEventListener('focus', go);
});
})();
(function () {
/* ---- enquiry form: check, compose, open WhatsApp ---- */
var form = document.getElementById('enquiry');
if (form) {
  var ar = form.dataset.lang === 'ar';
  form.noValidate = true;
  var want = new URLSearchParams(location.search).get('service'), sel = document.getElementById('q-service');
  if (want && [].some.call(sel.options, function (o) { return o.value === want; })) sel.value = want;
  var msg = function (el) {
    if (el.validity.valueMissing) return ar ? 'هذا الحقل مطلوب' : 'Please fill this in';
    if (el.type === 'email') return ar ? 'اكتب بريداً صحيحاً مثل name@company.com' : 'Use a full email, like name@company.com';
    return ar ? 'اكتب الرقم مع رمز الدولة' : 'Use digits with the country code';
  };
  var check = function (el) {
    var out = el.closest('.f').querySelector('.err'), bad = !el.checkValidity();
    if (!out) return true;
    out.textContent = bad ? msg(el) : '';
    el.setAttribute('aria-invalid', bad ? 'true' : 'false');
    return !bad;
  };
  var fields = [].slice.call(form.querySelectorAll('input,select,textarea'));
  fields.forEach(function (el) {
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = fields.filter(function (el) { return !check(el); });
    if (bad.length) { bad[0].focus(); return; }
    var v = function (id) { var el = document.getElementById(id); return (el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value).trim(); };
    var L = ar ? ['الاسم', 'الشركة', 'البريد', 'الهاتف', 'الخدمة', 'الميزانية', 'الرسالة'] : ['Name', 'Company', 'Email', 'Phone', 'Service', 'Ad budget', 'Message'];
    var ids = ['q-name', 'q-company', 'q-email', 'q-phone', 'q-service', 'q-budget', 'q-text'];
    var lines = [ar ? 'مرحباً سبونسيفاي،' : 'Hi Sponsify,'].concat(ids.map(function (id, i) { return L[i] + ': ' + v(id); }));
    var url = form.action + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
    var ok = document.getElementById('enquiry-ok');
    ok.textContent = ar ? 'رسالتك جاهزة في واتساب. اضغط إرسال هناك لتصلنا. ' : 'Your message is ready in WhatsApp. Press send there so it reaches us. ';
    var a = document.createElement('a');
    a.href = url; a.rel = 'noopener'; a.textContent = ar ? 'لم يفتح واتساب؟ اضغط هنا.' : 'WhatsApp did not open? Tap here.';
    ok.appendChild(a); ok.hidden = false; ok.focus();
  });
}
})();
