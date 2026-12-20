/* SPONSIFY shared site script: language switch, WhatsApp, forms, spotlight, work filters, lightbox. */
(function () {
  if (window.ScrollCraft) ScrollCraft.mount(document.body);

  var WA_NUMBER = "97433029577";
  var html = document.documentElement;
  var btn = document.getElementById("lang");

  // ---- language switch (remembered across pages) ----
  function setLang(l) {
    html.lang = l;
    html.dir = l === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-" + l + "]").forEach(function (el) { el.innerHTML = el.getAttribute("data-" + l); });
    document.querySelectorAll("[data-ph-" + l + "]").forEach(function (el) { el.placeholder = el.getAttribute("data-ph-" + l); });
    document.querySelectorAll("[data-aria-" + l + "]").forEach(function (el) { el.setAttribute("aria-label", el.getAttribute("data-aria-" + l)); });
    if (btn) btn.textContent = l === "ar" ? "English" : "العربية";
    var wa = document.querySelector(".wa-float");
    if (wa) wa.href = waLink(l);
    try { localStorage.setItem("lang", l); } catch (e) {}
    if (window.sponsifyQuoteRender) window.sponsifyQuoteRender();
  }
  function waLink(l) {
    var msg = l === "ar" ? "مرحباً سبونسيفاي، أريد تدقيقاً مجانياً لنشاطي." : "Hi SPONSIFY, I'd like a free audit for my business.";
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }
  if (btn) btn.addEventListener("click", function () { setLang(html.lang === "ar" ? "en" : "ar"); });
  var saved = "en";
  try { saved = localStorage.getItem("lang") || "en"; } catch (e) {}
  setLang(saved);

  // ---- contact form: opens WhatsApp with the details filled in ----
  var form = document.getElementById("f");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = Object.fromEntries(new FormData(form));
    var msg = "Hi SPONSIFY, I'd like a free audit.\nName: " + d.name + "\nBusiness: " + d.business + "\nPhone: " + d.phone + "\nService: " + d.service + (d.msg ? "\nGoal: " + d.msg : "");
    window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  // ---- mobile menu ----
  var burger = document.getElementById("burger"), nav = document.getElementById("nav");
  if (burger && nav) {
    function menu(open) { nav.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open); }
    burger.addEventListener("click", function () { menu(!nav.classList.contains("is-open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
  }

  // ---- spotlight follows the pointer on cards ----
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".svc,.step,.client");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  });

  // ---- work page: category tabs ----
  var tabs = document.querySelectorAll("[data-tab]");
  var items = document.querySelectorAll(".work__item");
  function showTab(f) {
    tabs.forEach(function (t) { var on = t.getAttribute("data-tab") === f; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on); });
    items.forEach(function (i) { i.hidden = !(f === "all" || i.getAttribute("data-cat") === f); });
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { showTab(t.getAttribute("data-tab")); history.replaceState(null, "", "#" + t.getAttribute("data-tab")); }); });
  if (tabs.length) {
    var h = location.hash.slice(1);
    showTab(document.querySelector('[data-tab="' + h + '"]') ? h : "all");
  }

  // ---- video cards: play while hovered or in view (muted previews) ----
  var vids = document.querySelectorAll(".work__item video");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var v = en.target; if (en.isIntersecting) { v.play().catch(function () {}); } else { v.pause(); } });
    }, { threshold: 0.5 });
    vids.forEach(function (v) { io.observe(v); });
  }

  // ---- creative playground: image trail that follows the cursor or finger ----
  var trail = document.getElementById("playground");
  if (trail) {
    var srcs = (trail.getAttribute("data-imgs") || "").split(",").filter(Boolean);
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var idx = 0, last = null, lastUser = 0, visible = false;
    srcs.forEach(function (u) { var i = new Image(); i.src = u; }); // warm the cache
    function spawn(x, y) {
      var img = document.createElement("img");
      img.className = "trail__img"; img.src = srcs[idx++ % srcs.length]; img.alt = "";
      img.style.left = x + "px"; img.style.top = y + "px";
      img.style.rotate = (Math.random() * 16 - 8).toFixed(1) + "deg";
      trail.appendChild(img);
      setTimeout(function () { img.remove(); }, 1300);
    }
    function move(x, y) {
      if (!last || Math.hypot(x - last.x, y - last.y) > 90) { spawn(x, y); last = { x: x, y: y }; }
    }
    trail.addEventListener("pointermove", function (e) {
      var r = trail.getBoundingClientRect(); lastUser = performance.now(); move(e.clientX - r.left, e.clientY - r.top);
    });
    if (reduce) {
      // calm fallback: a still fan of five pieces
      [[30, 50, -8], [42, 46, -3], [50, 52, 2], [58, 47, 6], [70, 51, 10]].forEach(function (p, i) {
        var img = document.createElement("img"); img.className = "trail__img"; img.src = srcs[i % srcs.length]; img.alt = "";
        img.style.cssText = "left:" + p[0] + "%;top:" + p[1] + "%;rotate:" + p[2] + "deg;animation:none;opacity:.9";
        trail.appendChild(img);
      });
    } else {
      // idle demo: when nobody is touching it, the trail draws a loop by itself
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.3 }).observe(trail);
      (function tick(t) {
        if (visible && t - lastUser > 2500) {
          var w = trail.clientWidth, h = trail.clientHeight, k = t / 1600;
          move(w / 2 + Math.sin(k) * w * 0.34, h / 2 + Math.sin(k * 2) * h * 0.26);
        }
        requestAnimationFrame(tick);
      })(0);
    }
  }

  // ---- lightbox for images and videos ----
  var lb = document.getElementById("lb");
  if (lb) {
    var stage = lb.querySelector(".lb__stage");
    function close() { lb.classList.remove("is-open"); stage.innerHTML = ""; }
    items.forEach(function (i) {
      i.addEventListener("click", function () {
        var src = i.getAttribute("data-full");
        if (/\.mp4$/.test(src)) {
          stage.innerHTML = '<video src="' + src + '" controls autoplay playsinline poster="' + (i.getAttribute("data-poster") || "") + '"></video>';
        } else {
          stage.innerHTML = '<img src="' + src + '" alt="">';
          stage.querySelector("img").alt = i.getAttribute("aria-label") || "";
        }
        lb.classList.add("is-open");
      });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.closest(".lb__x")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }
  // ---- quote calculator: pick a scope, see the monthly price, send it to WhatsApp ----
  (function () {
    var root = document.getElementById("quote");
    if (!root) return;

    var POSTS = { 0: 0, 8: 2000, 14: 3200, 24: 5200 };
    var ADS   = [0, 3000, 5000, 7500, 9000];        // by number of platforms
    var REEL  = 350;                                 // each, per month
    var ONCE  = { landing: 1200, crm: 2500, email: 900 };
    var CRM_MONTHLY = 500;
    var BUNDLE = 0.10;                               // posts + ads together
    var FULL_ENGINE = 12000;

    var state = { posts: 0, reels: 0, plat: [], extra: [] };

    function fmt(n) { return n.toLocaleString("en-US"); }
    function isAr() { return document.documentElement.lang === "ar"; }

    function price() {
      var monthly = (POSTS[state.posts] || 0)
                  + (ADS[state.plat.length] || 0)
                  + state.reels * REEL;
      if (state.extra.indexOf("crm") > -1) monthly += CRM_MONTHLY;
      var saved = 0;
      if (state.posts > 0 && state.plat.length > 0) {
        saved = Math.round(monthly * BUNDLE);
        monthly -= saved;
      }
      var once = 0;
      state.extra.forEach(function (k) { once += ONCE[k] || 0; });
      return { monthly: monthly, once: once, saved: saved };
    }

    function lines() {
      var ar = isAr(), out = [];
      if (state.posts) out.push(ar ? state.posts + " منشوراً في الشهر" : state.posts + " posts a month");
      if (state.plat.length) {
        var NAMES = { meta: "Meta", google: "Google", tiktok: "TikTok", snapchat: "Snapchat" };
        var names = state.plat.map(function (p) { return NAMES[p] || p; }).join(", ");
        out.push(ar ? "إعلانات على " + names : "Ads on " + names);
      }
      if (state.reels) out.push(ar ? state.reels + " ريلز في الشهر" : state.reels + " reels a month");
      state.extra.forEach(function (k) {
        out.push(ar
          ? { landing: "صفحة هبوط", crm: "إعداد CRM وإدارته", email: "سلسلة إيميلات" }[k]
          : { landing: "Landing page", crm: "CRM setup and running", email: "Email flow" }[k]);
      });
      return out;
    }

    function render() {
      var p = price(), ar = isAr();
      document.getElementById("qPrice").textContent = fmt(p.monthly);
      document.getElementById("qOnce").textContent = p.once
        ? (ar ? "زائد " + fmt(p.once) + " ريال مرة واحدة" : "plus " + fmt(p.once) + " QAR one time")
        : "";

      var ul = document.getElementById("qList");
      ul.innerHTML = "";
      lines().forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });

      var note = document.getElementById("qNote"), msg = "";
      if (p.monthly === 0 && p.once === 0) {
        msg = ar ? "اختر ما تحتاجه ويظهر السعر هنا." : "Pick what you need and the price appears here.";
      } else if (p.monthly >= FULL_ENGINE) {
        msg = ar
          ? "عند هذا الحجم، باقة Full Engine بـ 12,000 ريال شهرياً تغطي هذا وأكثر. اسألنا عنها."
          : "At this size, Full Engine at 12,000 QAR a month covers this and more. Ask us about it.";
      } else if (p.saved) {
        msg = ar
          ? "وفّرت " + fmt(p.saved) + " ريال في الشهر لأنك جمعت المنشورات مع الإعلانات."
          : "You saved " + fmt(p.saved) + " QAR a month by taking posts and ads together.";
      } else if (state.plat.length) {
        msg = ar ? "ميزانية الإعلانات غير محسوبة هنا، وتبقى في حسابك." : "Ad budget is not counted here and stays in your account.";
      }
      note.textContent = msg;

      var body = lines().map(function (t) { return "- " + t; }).join("\n");
      var text = ar
        ? "مرحباً سبونسيفاي، حسبت سعري على موقعكم:\n" + body
          + "\n\nالشهري: " + fmt(p.monthly) + " ريال"
          + (p.once ? "\nمرة واحدة: " + fmt(p.once) + " ريال" : "")
          + "\n\nممكن نطاق عمل مكتوب؟"
        : "Hi SPONSIFY, I built my price on your site:\n" + body
          + "\n\nMonthly: " + fmt(p.monthly) + " QAR"
          + (p.once ? "\nOne time: " + fmt(p.once) + " QAR" : "")
          + "\n\nCan you send me a written scope?";
      document.getElementById("qSend").href =
        "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-v]");
      if (!b) return;
      var wrap = b.parentNode, key = wrap.getAttribute("data-q");
      if (wrap.classList.contains("seg")) {
        [].forEach.call(wrap.children, function (c) { c.classList.remove("on"); });
        b.classList.add("on");
        state[key] = parseInt(b.getAttribute("data-v"), 10);
      } else {
        b.classList.toggle("on");
        var v = b.getAttribute("data-v"), i = state[key].indexOf(v);
        if (i > -1) state[key].splice(i, 1); else state[key].push(v);
      }
      render();
    });

    window.sponsifyQuoteRender = render;
    render();
  })();

})();
