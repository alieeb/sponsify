/* ──────────────────────────────────────────────────────────────────────────
   1. Calendly, or the built-in picker
   While the Calendly URL is still the REPLACE-ME placeholder, strip the widget
   so Calendly's own 404 page cannot end up embedded in a live site, and run the
   picker instead. Paste a real handle in and this reverses by itself: Calendly
   loads, the picker is removed, and the fallback line hides.
   ────────────────────────────────────────────────────────────────────────── */
var CAL_READY = (function () {
  var w = document.querySelector(".calendly-inline-widget");
  var picker = document.getElementById("picker");
  var alt = document.getElementById("calAlt");
  if (!w) return false;
  var live = w.getAttribute("data-url").indexOf("REPLACE-ME") === -1;
  if (live) {
    if (picker) picker.parentNode.removeChild(picker);
    if (alt) alt.hidden = false;
    return true;
  }
  w.parentNode.removeChild(w);
  if (picker) picker.hidden = false;
  return false;
})();

/* ──────────────────────────────────────────────────────────────────────────
   2. The picker
   Qatar does not observe daylight saving, so Doha is UTC+3 all year and a slot
   can be built straight in UTC. The visitor's own time is derived from that,
   which is the whole point: most people booking this are not in Doha.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  if (CAL_READY) return;
  var grid = document.getElementById("grid");
  if (!grid) return;

  var WA = "97433029577";
  var MAIL = "aliboussella2001@gmail.com";
  var DOHA_OFFSET = 3;                 // hours ahead of UTC, fixed
  var HOURS = [17, 18, 19, 20, 21];    // Doha, evening, because of the day job
  var WORKDAYS = [0, 1, 2, 3, 4];      // Sunday to Thursday
  var HORIZON = 60;                    // days bookable ahead
  var MONTHS = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];
  var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  var monthLabel = document.getElementById("monthLabel");
  var slotHead = document.getElementById("slotHead");
  var slotsEl = document.getElementById("slots");
  var picked = document.getElementById("picked");
  var pickedWhen = document.getElementById("pickedWhen");
  var pickedYours = document.getElementById("pickedYours");
  var waBtn = document.getElementById("waBtn");
  var mailBtn = document.getElementById("mailBtn");
  var prevM = document.getElementById("prevM");
  var nextM = document.getElementById("nextM");

  function ymd(d) { return d.getUTCFullYear()+"-"+(d.getUTCMonth()+1)+"-"+d.getUTCDate(); }
  /* "now" in Doha, as a date we can compare whole days against */
  function dohaToday() {
    var n = new Date();
    return new Date(Date.UTC(
      n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), n.getUTCHours() + DOHA_OFFSET
    ));
  }
  var today = dohaToday();
  var first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 1));
  var last  = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + HORIZON));

  function bookable(d) {
    if (d < first || d > last) return false;
    return WORKDAYS.indexOf(d.getUTCDay()) !== -1;
  }

  var view = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1));
  var chosenDay = null, chosenHour = null;

  function drawMonth() {
    grid.innerHTML = "";
    monthLabel.textContent = MONTHS[view.getUTCMonth()] + " " + view.getUTCFullYear();
    var lead = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth(), 1)).getUTCDay();
    var days = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth() + 1, 0)).getUTCDate();
    var i;
    for (i = 0; i < lead; i++) {
      var pad = document.createElement("span");
      pad.className = "day day--pad";
      grid.appendChild(pad);
    }
    for (i = 1; i <= days; i++) {
      var d = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth(), i));
      var ok = bookable(d);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "day" + (ok ? "" : " is-off");
      b.textContent = i;
      if (!ok) {
        b.disabled = true;
        b.setAttribute("aria-label", i + " " + MONTHS[view.getUTCMonth()] + ", not available");
      } else {
        b.setAttribute("aria-label", DAYS[d.getUTCDay()] + " " + i + " " + MONTHS[view.getUTCMonth()]);
        if (chosenDay && ymd(chosenDay) === ymd(d)) b.className += " is-on";
        (function (dd) { b.addEventListener("click", function () { pickDay(dd); }); })(d);
      }
      grid.appendChild(b);
    }
    prevM.disabled = view.getUTCFullYear() === first.getUTCFullYear() && view.getUTCMonth() === first.getUTCMonth();
    nextM.disabled = view.getUTCFullYear() === last.getUTCFullYear() && view.getUTCMonth() === last.getUTCMonth();
  }

  /* the instant that slot starts, as a real moment */
  function instant(day, hour) {
    return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour - DOHA_OFFSET, 0, 0));
  }
  function hhmm(h) { return (h < 10 ? "0" : "") + h + ":00"; }

  function pickDay(d) {
    chosenDay = d; chosenHour = null;
    picked.hidden = true;
    drawMonth();
    slotHead.textContent = DAYS[d.getUTCDay()] + " " + d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + ", Doha time";
    slotsEl.innerHTML = "";
    HOURS.forEach(function (hr) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "slot"; b.textContent = hhmm(hr);
      b.addEventListener("click", function () { pickSlot(hr, b); });
      slotsEl.appendChild(b);
    });
  }

  function pickSlot(hr, el) {
    chosenHour = hr;
    [].forEach.call(slotsEl.children, function (c) { c.className = "slot"; });
    el.className = "slot is-on";

    var when = instant(chosenDay, hr);
    var human = DAYS[chosenDay.getUTCDay()] + " " + chosenDay.getUTCDate() + " " +
                MONTHS[chosenDay.getUTCMonth()] + " at " + hhmm(hr) + " Doha time";
    pickedWhen.textContent = human;

    /* only worth saying when the visitor is not already on Doha time */
    var mine = -when.getTimezoneOffset();
    if (mine === DOHA_OFFSET * 60) {
      pickedYours.textContent = "That is your local time.";
    } else {
      var loc = when.toLocaleString(undefined, {
        weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"
      });
      var zone = "";
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
      pickedYours.textContent = "Where you are, that is " + loc + (zone ? " (" + zone + ")" : "") + ".";
    }

    var msg = "Hi Ali, I would like the " + human + " slot for a 30-minute call.";
    waBtn.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
    mailBtn.href = "mailto:" + MAIL +
      "?subject=" + encodeURIComponent("Call request: " + human) +
      "&body=" + encodeURIComponent(msg + "\n\nWhat I sell:\nWhat I spend a month now:\n");
    picked.hidden = false;
  }

  prevM.addEventListener("click", function () {
    view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth() - 1, 1)); drawMonth();
  });
  nextM.addEventListener("click", function () {
    view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth() + 1, 1)); drawMonth();
  });
  drawMonth();
})();

/* ──────────────────────────────────────────────────────────────────────────
   3. Page chrome
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  document.documentElement.className += " js";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var bar = document.getElementById("bar");
  var lights = [].slice.call(document.querySelectorAll(".sec--paper"));
  function paintBar() {
    var y = window.scrollY;
    bar.classList.toggle("is-stuck", y > 24);
    var probe = y + 26;
    bar.classList.toggle("is-light", lights.some(function (s) {
      return probe >= s.offsetTop && probe < s.offsetTop + s.offsetHeight;
    }));
  }
  paintBar();
  var tick = false;
  window.addEventListener("scroll", function () {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () { paintBar(); tick = false; });
  }, { passive: true });
  window.addEventListener("resize", paintBar);

  if (reduce || !("IntersectionObserver" in window)) return;
  var rows = [].slice.call(document.querySelectorAll(".tbl tbody tr"));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.animationDelay = (rows.indexOf(e.target) % 8) * 34 + "ms";
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
  rows.forEach(function (r) { io.observe(r); });
})();
