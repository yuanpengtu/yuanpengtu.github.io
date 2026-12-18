/* Cinematic project page script. Intro wall, word-mask camera and overview
   carousel adapted from the SolarWM-Web project page
   (https://github.com/Junchao-cs/SolarWM-Web). Vanilla JS, no dependencies. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasIO = "IntersectionObserver" in window;
  doc.classList.add("js");

  /* ---------- page links ---------- */
  var cfg = window.PAGE_CONFIG || {};
  document.querySelectorAll("[data-cfg]").forEach(function (a) {
    var v = cfg[a.dataset.cfg];
    if (v && v !== "TODO") { a.href = v; } else { a.removeAttribute("href"); a.title = "Coming soon"; }
  });

  /* ---------- intro wall ---------- */
  var introScroll = document.getElementById("intro-scroll");
  var introScreen = document.getElementById("intro-screen");
  var grid = document.getElementById("intro-video-grid");
  var wall = window.CINEMA_WALL || [];
  var GRID = 4, PRIORITY = 4, FIRST_REVEAL = 120, EXPANSION_START = 2000, REVEAL_STEP = 100;
  var playing = !reduceMotion.matches;

  // Reveal order: centre ring first, then outward by angle (as in SolarWM).
  var c0 = (GRID - 1) / 2;
  var order = [];
  for (var i = 0; i < GRID * GRID; i++) order.push({ index: i, r: Math.floor(i / GRID), c: i % GRID });
  order.sort(function (a, b) {
    var ra = Math.max(Math.abs(a.r - c0), Math.abs(a.c - c0)), rb = Math.max(Math.abs(b.r - c0), Math.abs(b.c - c0));
    return ra !== rb ? ra - rb : Math.atan2(a.r - c0, a.c - c0) - Math.atan2(b.r - c0, b.c - c0);
  });
  var revealOf = {};
  order.forEach(function (o, k) { revealOf[o.index] = k; });
  var placed = wall.some(function (t) { return t.at; });
  if (placed) {
    var dist = wall.map(function (t, i) {
      var a = t.at, r = a[0] + (a[2] - 1) / 2 - c0, c = a[1] + (a[3] - 1) / 2 - c0;
      return { i: i, d: Math.hypot(r, c), ang: Math.atan2(r, c) };
    }).sort(function (a, b) { return a.d - b.d || a.ang - b.ang; });
    revealOf = {};
    dist.forEach(function (o, k) { revealOf[o.i] = k; });
  }

  var tiles = wall.slice(0, GRID * GRID).map(function (t, index) {
    var frame = document.createElement("div");
    var kb = document.createElement("div");
    frame.className = "intro-video-tile";
    kb.className = "kb";
    if (t.at) frame.style.gridArea = (t.at[0] + 1) + " / " + (t.at[1] + 1) + " / span " + t.at[2] + " / span " + t.at[3];
    frame.appendChild(kb);
    var media = [];
    var crops = t.crops || [t.crop || [0, 0, t.w / 4, t.h]];
    var priority = revealOf[index] < PRIORITY;
    crops.forEach(function (crop, k) {
      var el;
      if (t.video) {
        el = document.createElement("video");
        el.muted = true; el.defaultMuted = true; el.loop = true; el.playsInline = true;
        el.disablePictureInPicture = true;
        el.setAttribute("muted", "");
        el.poster = t.poster;
        el.dataset.src = t.video;
        el.preload = "none";
        if (priority && playing) { el.src = t.video; el.preload = "auto"; }
      } else {
        el = document.createElement("img");
        el.src = t.img; el.alt = ""; el.decoding = "async";
      }
      if (k === 0) el.classList.add("is-on");
      el.dataset.crop = crop.join(",");
      kb.appendChild(el);
      media.push(el);
    });
    frame.dataset.reveal = revealOf[index];
    if (grid) grid.appendChild(frame);
    return { frame: frame, media: media, w: t.w, h: t.h, priority: priority, on: 0 };
  });
  var videos = [];
  tiles.forEach(function (t) { t.media.forEach(function (m) { if (m.tagName === "VIDEO") videos.push(m); }); });

  function layoutTiles() {
    tiles.forEach(function (t) {
      var tw = t.frame.clientWidth, th = t.frame.clientHeight;
      if (!tw || !th) return;
      t.media.forEach(function (m) {
        var c = m.dataset.crop.split(",").map(Number);
        var s = Math.max(tw / c[2], th / c[3]);
        m.style.width = (t.w * s).toFixed(1) + "px";
        m.style.height = (t.h * s).toFixed(1) + "px";
        m.style.left = (-c[0] * s + (tw - c[2] * s) / 2).toFixed(1) + "px";
        m.style.top = (-c[1] * s + (th - c[3] * s) / 2).toFixed(1) + "px";
      });
    });
  }
  layoutTiles();

  function activate(v) {
    if (!v.getAttribute("src") && v.dataset.src) { v.src = v.dataset.src; v.preload = "auto"; }
    if (playing) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function setPlaying(on) {
    playing = on && !reduceMotion.matches;
    videos.forEach(function (v) {
      if (playing && v.getAttribute("src")) activate(v); else v.pause();
    });
  }
  var deferredDone = false;
  function activateDeferred() {
    if (deferredDone || !playing) return;
    deferredDone = true;
    videos.forEach(activate);
  }
  if (videos.length && playing) {
    var firsts = videos.filter(function (v) { return v.getAttribute("src"); }).map(function (v) {
      return new Promise(function (res) {
        if (v.readyState >= 2) return res();
        v.addEventListener("loadeddata", res, { once: true });
        v.addEventListener("error", res, { once: true });
      });
    });
    Promise.all(firsts).then(activateDeferred);
    setTimeout(activateDeferred, EXPANSION_START - 600);
  }

  // Figure-frame tiles: step through consecutive frames like a slow film.
  var multi = tiles.filter(function (t) { return t.media.length > 1; });
  if (multi.length) {
    setInterval(function () {
      if (!playing || document.hidden) return;
      multi.forEach(function (t) {
        t.media[t.on].classList.remove("is-on");
        t.on = (t.on + 1) % t.media.length;
        t.media[t.on].classList.add("is-on");
      });
    }, 1400);
  }

  /* ---------- word-mask camera ---------- */
  var maskText = document.getElementById("logo-mask-text");
  var maskFocus = document.getElementById("logo-mask-focus");
  var maskLayer = document.getElementById("logo-mask-layer");
  var enhancedViewport = window.matchMedia("(min-height: 600px) and (max-height: 1500px)");
  var enhanced = !!(introScreen && !reduceMotion.matches && window.CSS && CSS.supports("mix-blend-mode", "multiply") && enhancedViewport.matches);
  var MASK_END = 0.3, CONTENT_START = 0.34, CONTENT_END = 0.6, SRC_SCALE = 4;
  var START_SCALE = 400 / SRC_SCALE, END_SCALE = 1 / SRC_SCALE;
  var maskStartX = 0, maskEndX = 0, settled = false;
  var clamp01 = function (n) { return n < 0 ? 0 : n > 1 ? 1 : n; };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  function lift() { return window.innerWidth < 620 ? 128 : 96; }

  function applyMode() {
    doc.classList.toggle("intro-enhanced", enhanced);
    doc.classList.toggle("intro-fallback", !enhanced);
  }
  applyMode();

  function measureMask() {
    if (!maskText || !maskFocus) return;
    var f = parseFloat(maskFocus.dataset.focus || "0.5");
    var focusCenter = maskFocus.offsetLeft + maskFocus.offsetWidth * f;
    maskStartX = maskText.offsetWidth / 2 - focusCenter;
    maskEndX = maskStartX * (1 - END_SCALE);
    introScreen.style.setProperty("--mask-origin-x", focusCenter + "px");
  }

  function paint() {
    if (!enhanced) return;
    var travel = introScroll.offsetHeight - introScreen.offsetHeight;
    var p = travel > 0 ? clamp01(-introScroll.getBoundingClientRect().top / travel) : 1;
    var m = ease(clamp01(p / MASK_END));
    var reveal = ease(clamp01((p - CONTENT_START) / (CONTENT_END - CONTENT_START)));
    var L = lift(), s = introScreen.style;
    s.setProperty("--mask-scale", (START_SCALE + (END_SCALE - START_SCALE) * m).toFixed(4));
    s.setProperty("--mask-x", (maskStartX + (maskEndX - maskStartX) * m).toFixed(2) + "px");
    s.setProperty("--mask-y", (-L * reveal).toFixed(2) + "px");
    settled = reveal > 0.985;
    s.setProperty("--word-mask-opacity", settled ? "0" : (1 - reveal * 0.55).toFixed(3));
    s.setProperty("--grid-shade-opacity", (reveal * 0.66).toFixed(3));
    s.setProperty("--grid-brightness", (1 - reveal * 0.3).toFixed(3));
    s.setProperty("--slot-opacity", reveal.toFixed(3));
    s.setProperty("--copy-opacity", reveal.toFixed(3));
    s.setProperty("--copy-y", (26 * (1 - reveal)).toFixed(2) + "px");
    s.setProperty("--title-lift", (-L * reveal).toFixed(2) + "px");
    s.setProperty("--hint-opacity", (1 - clamp01(p / 0.08)).toFixed(3));
    // Final stretch: the settled title drifts back and fades as the page takes over.
    var out = clamp01((p - 0.82) / 0.18);
    s.setProperty("--out-scale", (1 - out * 0.06).toFixed(4));
    s.setProperty("--out-opacity", (1 - out * 0.85).toFixed(3));
    if (maskLayer) maskLayer.classList.toggle("is-hidden", settled);
    introScreen.classList.toggle("is-settled", settled);
  }

  var queued = false, cameraActive = true;
  function queue() {
    if (queued || !cameraActive) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; paint(); });
  }
  function relayout() { layoutTiles(); measureMask(); paint(); }

  function settleFallback() {
    if (maskLayer) maskLayer.classList.add("is-hidden");
    tiles.forEach(function (t) { t.frame.classList.add("is-visible"); });
    if (introScreen) introScreen.classList.add("is-grid-ready", "is-settled");
    settled = true;
  }

  function startGrid() {
    tiles.forEach(function (t) {
      var r = +t.frame.dataset.reveal;
      setTimeout(function () { t.frame.classList.add("is-visible"); },
        r < PRIORITY ? FIRST_REVEAL : EXPANSION_START + (r - PRIORITY) * REVEAL_STEP);
    });
    setTimeout(function () { introScreen.classList.add("is-grid-ready"); }, EXPANSION_START);
  }

  if (introScreen) {
    if (!enhanced) {
      settleFallback();
    } else {
      if (!location.hash) { history.scrollRestoration = "manual"; window.scrollTo(0, 0); }
      measureMask();
      startGrid();
      paint();
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", relayout);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
      if (hasIO) {
        new IntersectionObserver(function (e) { cameraActive = e[0].isIntersecting; if (cameraActive) queue(); },
          { rootMargin: "120px 0px" }).observe(introScroll);
      }
      // Keyboard users tabbing into the hidden hero copy jump to the settled hero.
      introScreen.addEventListener("focusin", function () {
        if (settled) return;
        var travel = introScroll.offsetHeight - introScreen.offsetHeight;
        window.scrollTo(0, introScroll.offsetTop + travel * 0.7);
      });
      enhancedViewport.addEventListener && enhancedViewport.addEventListener("change", function (e) {
        if (e.matches || !enhanced) return;
        enhanced = false; applyMode(); settleFallback();
      });
    }
    window.addEventListener("resize", layoutTiles);
    if (hasIO && videos.length) {
      new IntersectionObserver(function (e) { setPlaying(e[0].isIntersecting); }).observe(introScreen);
    }
  }

  /* ---------- sticky nav: scroll-spy ---------- */
  var navLinks = [].slice.call(document.querySelectorAll(".navlinks a[href^='#']"));
  if (hasIO && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var a = byId[en.target.id];
        if (a) a.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (hasIO && !reduceMotion.matches) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- in-view autoplay for muted gallery clips ---------- */
  var autoClips = document.querySelectorAll("video[data-autoplay]");
  if (hasIO && autoClips.length) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !reduceMotion.matches && !v.closest("[hidden]")) {
          if (v.preload === "none") v.preload = "auto";
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.dataset.userPlayed) { v.pause(); }
      });
    }, { threshold: 0.35 });
    autoClips.forEach(function (v) { vo.observe(v); });
  }

  /* ---------- tabs (WAI-ARIA tabs pattern) ---------- */
  document.querySelectorAll("[role=tablist]").forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll("[role=tab]"));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (!panel) return;
        panel.hidden = !on;
        if (!on) panel.querySelectorAll("video").forEach(function (v) { v.pause(); });
        else panel.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false); });
      t.addEventListener("keydown", function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- overview carousel ---------- */
  var car = document.getElementById("overview-carousel");
  if (car) {
    var slides = [].slice.call(car.querySelectorAll(".overview-video-slide"));
    var dots = [].slice.call(car.querySelectorAll("[data-carousel-dot]"));
    var status = car.querySelector(".overview-carousel-status");
    var capBox = document.getElementById("overview-caption");
    var active = 0, timer = 0, inside = false, visible = true, locked = null;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var canAuto = function () {
      return !reduceMotion.matches && !inside && !car.contains(document.activeElement) && !locked && visible && !document.hidden;
    };
    function schedule() {
      clearTimeout(timer);
      if (canAuto()) timer = setTimeout(function () { show(active + 1); }, 6400);
    }
    function show(n) {
      active = (n + slides.length) % slides.length;
      slides.forEach(function (sl, i) {
        var rel = (i - active + slides.length) % slides.length;
        sl.classList.toggle("is-active", rel === 0);
        sl.classList.toggle("is-next", rel === 1);
        sl.classList.toggle("is-prev", rel === slides.length - 1 && rel !== 1);
        sl.setAttribute("aria-hidden", rel === 0 ? "false" : "true");
        sl.querySelectorAll("iframe, video, a").forEach(function (el) { el.tabIndex = rel === 0 ? 0 : -1; });
      });
      dots.forEach(function (d, i) { if (i === active) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
      if (status) status.textContent = pad(active + 1) + " / " + pad(slides.length);
      var src = slides[active].querySelector(".slide-long");
      if (capBox && src) capBox.innerHTML = src.innerHTML;
      schedule();
    }
    function go(n) {
      if (locked) { locked.pause(); locked = null; }
      slides.forEach(function (sl) { sl.querySelectorAll("video").forEach(function (v) { v.pause(); }); });
      show(n);
    }
    slides.forEach(function (sl, i) {
      sl.addEventListener("click", function () { if (i !== active) go(i); });
      sl.querySelectorAll("video").forEach(function (v) {
        v.addEventListener("play", function () { locked = v; clearTimeout(timer); car.classList.add("is-playing"); });
        v.addEventListener("pause", function () { if (locked === v) { locked = null; car.classList.remove("is-playing"); schedule(); } });
      });
    });
    car.querySelector("[data-carousel-prev]").addEventListener("click", function () { go(active - 1); });
    car.querySelector("[data-carousel-next]").addEventListener("click", function () { go(active + 1); });
    dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); }); });
    car.addEventListener("pointerenter", function () { inside = true; clearTimeout(timer); });
    car.addEventListener("pointerleave", function () { inside = false; schedule(); });
    car.addEventListener("focusin", function () { clearTimeout(timer); });
    car.addEventListener("focusout", function () { setTimeout(schedule, 0); });
    car.addEventListener("keydown", function (e) {
      if (e.target.closest("iframe, video")) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      go(active + (e.key === "ArrowRight" ? 1 : -1));
    });
    if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; schedule(); }, { threshold: 0.2 }).observe(car);
    document.addEventListener("visibilitychange", schedule);
    show(0);
  }

  /* ---------- BibTeX copy ---------- */
  var btn = document.getElementById("copy-bib"), pre = document.getElementById("bib-text");
  if (btn && pre) {
    var done = function (msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = "Copy"; }, 1600); };
    var fallback = function () {
      var r = document.createRange(); r.selectNodeContents(pre);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand("copy"); done("Copied"); } catch (e) { done("Press Ctrl+C"); }
    };
    btn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(pre.innerText).then(function () { done("Copied"); }, fallback);
      else fallback();
    });
  }

  /* ---------- back to cover ---------- */
  document.querySelectorAll(".cover-link").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
  });
})();
