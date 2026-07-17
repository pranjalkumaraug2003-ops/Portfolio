/* ============================================================
   PRANJAL KUMAR — PORTFOLIO
   Lenis (smooth scroll) + Anime.js v4 (animation) + Three.js (hero)
   ============================================================ */

(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none)").matches || window.innerWidth < 769;

  // Anime.js v4 IIFE exposes `anime` global with named exports on it
  var A = window.anime || {};
  var animate = A.animate;
  var stagger = A.stagger;
  var createTimeline = A.createTimeline;

  /* ---------------------------------------------------------
     1. SPLIT TEXT — wrap [data-split] contents into .word/.char
     --------------------------------------------------------- */
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var text = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", text);
    text.split(" ").forEach(function (word, wi, arr) {
      var w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var c = document.createElement("span");
        c.className = "char";
        c.textContent = ch;
        w.appendChild(c);
      });
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------------------------------------------------------
     2. LENIS SMOOTH SCROLL
     --------------------------------------------------------- */
  var lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new window.Lenis({
      duration: 1.35,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      syncTouch: false
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // anchor links
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || href === "#") return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: 0 });
        }
      });
    });
  } else if (!prefersReduced) {
    // Lenis unavailable (offline / CDN blocked): fall back to native smooth scroll
    document.documentElement.style.scrollBehavior = "smooth";
  }

  /* ---------------------------------------------------------
     3. PRELOADER — boot sequence, then hero reveal
     --------------------------------------------------------- */
  var preloader = document.getElementById("preloader");
  var counterEl = document.getElementById("preloaderCounter");
  var barEl = document.getElementById("preloaderBar");

  function runIntro() {
    // hero split chars up
    var heroChars = document.querySelectorAll(".hero__title .char, .hero__role .char");
    if (animate && heroChars.length) {
      animate(heroChars, {
        translateY: ["115%", "0%"],
        duration: 900,
        delay: stagger(28),
        ease: "outExpo"
      });
    } else {
      heroChars.forEach(function (c) { c.style.transform = "none"; });
    }
    // hero tagline + scroll hint
    var heroTag = document.querySelector(".hero__tag");
    if (animate && heroTag) {
      animate(heroTag, { opacity: [0, 1], translateY: [36, 0], duration: 800, delay: 500, ease: "outCubic" });
    } else if (heroTag) {
      heroTag.style.opacity = 1; heroTag.style.transform = "none";
    }
  }

  function hidePreloader() {
    if (!preloader) { runIntro(); return; }
    if (animate) {
      animate(preloader, {
        translateY: "-100%",
        duration: 900,
        ease: "inOutExpo",
        onComplete: function () { preloader.remove(); }
      });
      setTimeout(runIntro, 350);
    } else {
      preloader.remove();
      runIntro();
    }
  }

  if (preloader && counterEl && barEl && !prefersReduced) {
    var progress = { v: 0 };
    var start = performance.now();
    var dur = 1600;
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      var val = Math.round(eased * 100);
      counterEl.textContent = (val < 10 ? "0" : "") + val;
      barEl.style.width = val + "%";
      if (t < 1) requestAnimationFrame(tick);
      else setTimeout(hidePreloader, 250);
    }
    requestAnimationFrame(tick);
  } else {
    if (preloader) preloader.remove();
    runIntro();
  }

  /* ---------------------------------------------------------
     4. THEME MORPHING — swap body[data-theme] per section
     --------------------------------------------------------- */
  var themedSections = document.querySelectorAll("[data-section-theme]");
  var themeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        document.body.setAttribute("data-theme", entry.target.getAttribute("data-section-theme"));
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  themedSections.forEach(function (s) { themeObserver.observe(s); });

  /* ---------------------------------------------------------
     5. SCROLL REVEALS — [data-reveal], [data-lines], .char titles
     --------------------------------------------------------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      revealObserver.unobserve(el);
      if (animate) {
        animate(el, {
          opacity: [0, 1],
          translateY: [el.hasAttribute("data-lines") ? 24 : 36, 0],
          duration: 850,
          ease: "outCubic"
        });
      } else {
        el.style.opacity = 1;
        el.style.transform = "none";
      }
    });
  }, { threshold: 0.18 });
  document.querySelectorAll("[data-reveal], [data-lines]").forEach(function (el) {
    revealObserver.observe(el);
  });

  // split-text section titles animate when in view (skip hero — intro handles it)
  var titleObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var chars = entry.target.querySelectorAll(".char");
      titleObserver.unobserve(entry.target);
      if (animate && chars.length) {
        animate(chars, {
          translateY: ["115%", "0%"],
          duration: 750,
          delay: stagger(22),
          ease: "outExpo"
        });
      } else {
        chars.forEach(function (c) { c.style.transform = "none"; });
      }
    });
  }, { threshold: 0.35 });
  document.querySelectorAll("[data-split]").forEach(function (el) {
    if (el.closest(".hero")) return;
    titleObserver.observe(el);
  });

  /* ---------------------------------------------------------
     6. COUNT-UP STATS
     --------------------------------------------------------- */
  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      countObserver.unobserve(el);
      var target = parseInt(el.getAttribute("data-count"), 10);
      var obj = { v: 0 };
      var startT = performance.now();
      var dur = 1400;
      (function step(now) {
        var t = Math.min(1, (now - startT) / dur);
        var eased = 1 - Math.pow(1 - t, 4);
        el.textContent = Math.round(eased * target);
        if (t < 1) requestAnimationFrame(step);
      })(startT);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(function (el) { countObserver.observe(el); });

  /* ---------------------------------------------------------
     7. PROJECT SECTIONS — in-view class (chart bars) + parallax
     --------------------------------------------------------- */
  var projObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      entry.target.classList.toggle("in-view", entry.isIntersecting);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll(".project").forEach(function (p) { projObserver.observe(p); });

  // parallax on project visuals + nav hide — one scroll pipeline
  var parallaxEls = [];
  document.querySelectorAll("[data-parallax]").forEach(function (el) {
    parallaxEls.push({ el: el, y: 0 });
  });

  var lastScrollY = window.scrollY;
  var scrollVel = 0;
  var nav = document.getElementById("nav");
  var navLastY = window.scrollY;

  function onFrame() {
    var y = window.scrollY;
    scrollVel += ((y - lastScrollY) - scrollVel) * 0.1;
    lastScrollY = y;

    // parallax
    if (!prefersReduced) {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (p) {
        var rect = p.el.getBoundingClientRect();
        var center = rect.top + rect.height / 2 - vh / 2;
        var target = center * -0.08;
        p.y += (target - p.y) * 0.08;
        p.el.style.transform = "translateY(" + p.y.toFixed(2) + "px)";
      });
    }

    // nav hide/show + blurred backdrop once off the top
    if (nav) {
      if (y > 140 && y > navLastY + 4) nav.classList.add("is-hidden");
      else if (y < navLastY - 4) nav.classList.remove("is-hidden");
      nav.classList.toggle("is-scrolled", y > 60);
      navLastY = y;
    }

    requestAnimationFrame(onFrame);
  }
  requestAnimationFrame(onFrame);

  /* ---------------------------------------------------------
     8. CUSTOM CURSOR
     --------------------------------------------------------- */
  if (!isTouch) {
    var cursor = document.getElementById("cursor");
    var dot = document.getElementById("cursorDot");
    var cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (dot) dot.style.transform = "translate(" + (tx - 2.5) + "px," + (ty - 2.5) + "px)";
    }, { passive: true });
    (function cursorLoop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      if (cursor) cursor.style.transform = "translate(" + (cx - 18) + "px," + (cy - 18) + "px)";
      requestAnimationFrame(cursorLoop);
    })();
    document.querySelectorAll('[data-cursor="hover"], a, button').forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor && cursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { cursor && cursor.classList.remove("is-hover"); });
    });
  }

  /* ---------------------------------------------------------
     9. MAGNETIC BUTTONS
     --------------------------------------------------------- */
  if (!isTouch && !prefersReduced) {
    document.querySelectorAll(".btn--magnetic").forEach(function (btn) {
      var bx = 0, by = 0, mx = 0, my = 0, hovering = false;
      var magRunning = false;
      function magLoop() {
        bx += (mx - bx) * 0.18;
        by += (my - by) * 0.18;
        // settle + stop when back at rest — no idle rAF churn
        if (!hovering && Math.abs(bx) < 0.05 && Math.abs(by) < 0.05) {
          btn.style.transform = "";
          magRunning = false;
          return;
        }
        btn.style.transform = "translate(" + bx.toFixed(2) + "px," + by.toFixed(2) + "px)";
        requestAnimationFrame(magLoop);
      }
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        mx = (e.clientX - r.left - r.width / 2) * 0.35;
        my = (e.clientY - r.top - r.height / 2) * 0.35;
        hovering = true;
        if (!magRunning) { magRunning = true; requestAnimationFrame(magLoop); }
      });
      btn.addEventListener("mouseleave", function () { mx = 0; my = 0; hovering = false; });
    });
  }

  /* ---------------------------------------------------------
     10. LIVE CLOCK (IST)
     --------------------------------------------------------- */
  var clockEl = document.getElementById("clock");
  if (clockEl) {
    function updateClock() {
      var now = new Date();
      var ist = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
      }).format(now);
      clockEl.textContent = ist + " IST";
    }
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ---------------------------------------------------------
     11. TRAJECTORY TIMELINE — scroll-driven line draw;
     milestones light up as the glowing tip passes them
     --------------------------------------------------------- */
  (function journey() {
    var tl = document.getElementById("tl");
    var prog = document.getElementById("tlProgress");
    if (!tl || !prog) return;
    var items = tl.querySelectorAll(".tl__item");

    if (prefersReduced) {
      prog.style.transform = "scaleY(1)";
      items.forEach(function (it) { it.classList.add("lit"); });
      return;
    }

    // only run the loop while the timeline is on screen
    var tlVisible = false;
    new IntersectionObserver(function (entries) {
      tlVisible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(tl);

    var p = 0;
    (function tlFrame() {
      requestAnimationFrame(tlFrame);
      if (!tlVisible) return;
      var rect = tl.getBoundingClientRect();
      var vh = window.innerHeight;
      // tip of the line tracks a point ~62% down the viewport
      var target = (vh * 0.62 - rect.top) / rect.height;
      target = Math.max(0, Math.min(1, target));
      p += (target - p) * 0.1; // eased chase
      prog.style.transform = "scaleY(" + p.toFixed(4) + ")";
      var tipY = rect.top + rect.height * p;
      items.forEach(function (it) {
        it.classList.toggle("lit", it.getBoundingClientRect().top + 12 <= tipY);
      });
    })();
  })();

  /* ---------------------------------------------------------
     11b. SKILLS RING — pinned section; cards sit on a 3D
     cylinder and vertical scroll spins it. The front-facing
     card activates; depth cards dim; ring leans with cursor.
     --------------------------------------------------------- */
  (function skillsRing() {
    var section = document.getElementById("skills");
    var ring = document.getElementById("skillsRing");
    if (!section || !ring) return;
    var bar = document.getElementById("skillsBar");
    var counter = document.getElementById("skillsCounter");
    var panels = ring.querySelectorAll(".sp");
    var COUNT = panels.length;
    var STEP = 360 / COUNT;
    var mq = window.matchMedia("(max-width: 760px)");

    function activateAll() {
      ring.style.transform = "";
      panels.forEach(function (el) {
        el.classList.add("active");
        el.style.opacity = "";
        el.style.transform = "";
      });
      if (bar) bar.style.transform = "scaleX(1)";
    }

    if (prefersReduced) { activateAll(); return; }
    if (mq.matches) activateAll();
    if (mq.addEventListener) {
      mq.addEventListener("change", function (e) {
        if (e.matches) activateAll(); else layout();
      });
    }

    // place panels around the cylinder; radius adapts to panel width
    // (apothem of a regular COUNT-gon whose side is the panel width, plus air)
    var R = 0;
    function layout() {
      if (mq.matches) return;
      var w = panels[0].offsetWidth;
      R = (w / 2) / Math.tan(Math.PI / COUNT) + 48;
      panels.forEach(function (el, i) {
        el.style.transform =
          "translate(-50%, -50%) rotateY(" + (i * STEP) + "deg) translateZ(" + R.toFixed(1) + "px)";
      });
    }
    layout();
    window.addEventListener("resize", layout);

    var mX = 0;
    window.addEventListener("mousemove", function (ev) {
      mX = ev.clientX / window.innerWidth - 0.5;
    }, { passive: true });

    var p = 0, t0 = performance.now();
    (function ringFrame(now) {
      requestAnimationFrame(ringFrame);
      if (mq.matches) return;
      var rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var vh = window.innerHeight;
      // finish the spin ~87% into the pinned scroll so the last card
      // dwells on screen before the pin releases
      var raw = -rect.top / (rect.height - vh);
      var target = Math.max(0, Math.min(1, raw * 1.15));
      p += (target - p) * 0.12;

      var t = (now - t0) / 1000;
      var rot = -p * STEP * (COUNT - 1)      // scroll-driven spin
        + Math.sin(t * 0.6) * 1.3            // slow idle sway
        + mX * 6;                            // cursor lean
      ring.style.transform =
        "translateZ(" + (-R).toFixed(1) + "px) rotateX(-6deg) rotateY(" + rot.toFixed(2) + "deg)";

      // depth dimming + front-card activation
      var activeIdx = Math.max(0, Math.min(COUNT - 1, Math.round(p * (COUNT - 1))));
      panels.forEach(function (el, i) {
        var a = ((i * STEP + rot) % 360 + 540) % 360 - 180; // -180..180
        var f = Math.cos(a * Math.PI / 180);                 // 1 = facing camera
        el.style.opacity = Math.max(0.05, f).toFixed(3);
        el.classList.toggle("active", i === activeIdx);
      });

      if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      if (counter) {
        counter.textContent = ("0" + (activeIdx + 1)).slice(-2) + " / " + ("0" + COUNT).slice(-2);
      }
    })(performance.now());
  })();

  /* ---------------------------------------------------------
     12. TELEMETRY MAP — scroll-driven HUD scene. Dotted world
     map on canvas; crosshair converges on Delhi; panel decodes.
     Land data: 2° grid bitmask (180x90) from Natural Earth 110m.
     --------------------------------------------------------- */
  (function telemetryScene() {
    var section = document.getElementById("telemetry");
    var canvas = document.getElementById("mapCanvas");
    if (!section || !canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var crossV = document.getElementById("crossV");
    var crossH = document.getElementById("crossH");
    var panel = document.getElementById("telePanel");
    var connSvg = document.querySelector(".telemetry__connector");
    var connLine = document.getElementById("connectorLine");
    var sticky = section.querySelector(".telemetry__sticky");
    var plane = document.getElementById("telePlane");
    var anchor = document.getElementById("delhiAnchor");
    var mX = 0, mY = 0;
    window.addEventListener("mousemove", function (ev) {
      mX = ev.clientX / window.innerWidth - 0.5;
      mY = ev.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    var LAND_B64 = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAfAP8DAAAAAAAAAAAAAAAAAAAAAADo//z//wcAAAAAAAACAAAAAAAAAAAAhvvw//8PAPABAAAAwAMAAAAAAAAAwADkw////wEABAAAAABgAAAAAAAAAADAUT8A/v8PAAAAAAwA/j8AuAEAAAAAcBHtDcD/fwAAAAAwAPz/fwMAABCAAQD5w/wD8P8FAAAMAIL7//////9/AP//////////////B/D/SAAAAAAAQID//////////////x8AKAAEAAAAAAAA8///////////////YCgAAAAAAAAAAADw/////wEs4AEAAHz+////////////gL////8HeAAcAADg5///////////9ADgAf7/f4AnAAAAAH78////////H0QAAAiA//8f8AcAAIBB4////////38ADwAQAOD//5//AQAAHAT/////////A3AAAAAA/v//+T8AAGDz//////////8DAQAAAMD/////AwAAsP//////////LwAAAAAA6P///2IAAAD+//////////8CAAAAAAD///8/CAAA4P//////////JwAAAAAA8P///wYAAAD+/unz/////z8AAAAAAAD///8HAAAA/pgPPP//////MQAAAAAA8P//PwAAAMBD9v7n/////wcBAAAAAAD///8AAAAAPkD7f/7///8hEAAAAAAA4P//DwAAAIDhAv/n////f8YAAAAAAAD8//8AAAAA+AdE//////8jDwAAAAAAgP//AwAAAMD/APD/////PxgAAAAAAADw/x8AAAAA/n/v//////8HAAAAAAAAAPwDAgAAAOD////7////fwAAAAAAAACgHyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPj//+cv+P//PwAAAAAAAAAAHjAAAADA/////g/+//8EAAAAAAAAAOBhCAAAAP7//99/4D//AAAAAAAAAAAAPAMEAADA////+Qf84BcAAAAAAAAAAAA/AAAAAPz//58fgAf+QAAAAAAAAAAAAA8AAADg////ewA4gA8EAAAAAAAAAADAAAAAAPz//38BgAP4QQAAAAAAAAAAAAgPAADA////zwAwgAwQAAAAAAAAAAAA9Q8AAPj///8HAAVIAAAAAAAAAAAAAID/AQAA////fwBAAAAQAAAAAAAAAAAA+P8AAGDh//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAACA//8AAAAYXgAAAAAAAAAAAMD/fwAAAPz/BwAAAOOBAQAAAAAAAAAA/P8/AACA/z8AAABgbtQBAAAAAAAAAOD//w8AAPD/AwAAAAQIeAAAAAAAAAAA/P//AQAA/z8AAACAA4APAQAAAAAAAID//w8AAPD/AwAAAAARsEAAAAAAAAAA+P9/AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GIAAAAAAAAAD8/wMAAPD/cQAAAAD4ZwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8PAAAA/g8DAAAA+P8fAAAAAAAAAAD4PwAAAOB/EAAAAID//wMAAAAAAAAAgP8DAAAA/AMAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAP/gMAAAAAAAAAwB8AAAAAAAAAAAAAEIAfAAEAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAYAAAAAAABeAAAAAAAAAAAAAAAAwAAwAAAAAAAAwAMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAABAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAB4AEDwn/8HAAAAAAAAAAAwAAAAAACA/P/h/////w8AAAAAAAAAwAcAAAD4////z///////PwAAAAAAHALwAACA//////////////8HAADw/y///wMAAP7/////////////HwAA+P///38AAID///////////////8AAPL/////BwAO////////////////DwAA8P////8HEPD//////////////z8AAOD/////////////////////////HwDgPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
    var COLS = 180, ROWS = 90;
    var dots = [];
    (function decode() {
      var bin = atob(LAND_B64);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var idx = r * COLS + c;
          if (bin.charCodeAt(idx >> 3) & (1 << (idx & 7))) dots.push([c, r]);
        }
      }
    })();

    var DELHI = { lon: 77.1025, lat: 28.7041 };
    var W = 0, H = 0, dpr = 1, s = 1, offX = 0, offY = 0, delhiX = 0, delhiY = 0;
    var colText = "#f2f3f5", colDim = "#8a8f9c", colAccent = "#6ee7ff";

    function project(lon, lat) {
      return [offX + (lon + 180) * s, offY + (90 - lat) * s];
    }
    function resize() {
      W = sticky.clientWidth; H = sticky.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // cover-fit the 360x180 map
      s = Math.max(W / 360, H / 180);
      offX = (W - 360 * s) / 2; offY = (H - 180 * s) / 2;
      var d = project(DELHI.lon, DELHI.lat);
      delhiX = d[0]; delhiY = d[1];
      if (anchor) { anchor.style.left = delhiX + "px"; anchor.style.top = delhiY + "px"; }
      var cs = getComputedStyle(section);
      colText = cs.getPropertyValue("--text").trim() || colText;
      colDim = cs.getPropertyValue("--text-dim").trim() || colDim;
      colAccent = cs.getPropertyValue("--accent").trim() || colAccent;
    }
    resize();
    window.addEventListener("resize", resize);

    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

    var p = prefersReduced ? 1 : 0;
    var t0 = performance.now();
    var visible = true;
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(section);

    (function teleFrame(now) {
      requestAnimationFrame(teleFrame);
      if (!visible) return;

      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight;
      var target = Math.max(0, Math.min(1, -rect.top / (rect.height - vh)));
      if (!prefersReduced) p += (target - p) * 0.1;
      var e = easeOutCubic(Math.min(1, p * 1.6));

      // --- canvas ---
      ctx.clearRect(0, 0, W, H);
      var tsec = (now - t0) / 1000;

      // graticule (lat/lon grid)
      var gA = Math.min(0.13, e * 0.13);
      if (gA > 0.01) {
        ctx.globalAlpha = gA; ctx.strokeStyle = colDim; ctx.lineWidth = 0.5;
        for (var gl = -180; gl <= 180; gl += 30) {
          var gx = offX + (gl + 180) * s;
          ctx.beginPath(); ctx.moveTo(gx, offY); ctx.lineTo(gx, offY + 180 * s); ctx.stroke();
        }
        for (var gb = -90; gb <= 90; gb += 30) {
          var gy = offY + (90 - gb) * s;
          ctx.beginPath(); ctx.moveTo(offX, gy); ctx.lineTo(offX + 360 * s, gy); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // land dots with twinkle
      var dotAlpha = Math.min(0.8, e * 0.85);
      if (dotAlpha > 0.01) {
        ctx.fillStyle = colDim;
        var rad = Math.max(1.1, s * 0.38);
        for (var i = 0; i < dots.length; i++) {
          var x = offX + (dots[i][0] + 0.5) * 2 * s;
          var y = offY + (dots[i][1] + 0.5) * 2 * s;
          ctx.globalAlpha = dotAlpha * (0.72 + 0.28 * Math.sin(tsec * 1.8 + i * 0.73));
          ctx.fillRect(x - rad / 2, y - rad / 2, rad, rad);
        }
        ctx.globalAlpha = 1;
      }

      // scanline sweeping across the map
      if (e > 0.15) {
        var sx = ((tsec * 110) % (W + 260)) - 130;
        var scanGrad = ctx.createLinearGradient(sx - 90, 0, sx, 0);
        scanGrad.addColorStop(0, "rgba(0,0,0,0)");
        scanGrad.addColorStop(1, colAccent);
        ctx.globalAlpha = 0.09 * e;
        ctx.fillStyle = scanGrad;
        ctx.fillRect(sx - 90, 0, 90, H);
        ctx.globalAlpha = 0.35 * e;
        ctx.fillStyle = colAccent;
        ctx.fillRect(sx, 0, 1.5, H);
        ctx.globalAlpha = 1;
      }

      // Delhi node: pulse rings + rotating radar sweep
      if (e > 0.35) {
        var nodeA = Math.min(1, (e - 0.35) / 0.25);
        for (var k = 0; k < 2; k++) {
          var ringT = ((tsec * 0.55 + k * 0.5) % 1);
          ctx.beginPath();
          ctx.arc(delhiX, delhiY, 6 + ringT * 34, 0, Math.PI * 2);
          ctx.strokeStyle = colAccent;
          ctx.globalAlpha = nodeA * (1 - ringT) * 0.6;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        // radar sweep arm
        var ang = tsec * 1.15;
        for (var q = 0; q < 12; q++) {
          ctx.beginPath();
          ctx.arc(delhiX, delhiY, 46, ang - (q + 1) * 0.075, ang - q * 0.075);
          ctx.strokeStyle = colAccent;
          ctx.globalAlpha = nodeA * (1 - q / 12) * 0.55;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.globalAlpha = nodeA * 0.25;
        ctx.beginPath();
        ctx.arc(delhiX, delhiY, 46, 0, Math.PI * 2);
        ctx.strokeStyle = colAccent;
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.globalAlpha = nodeA;
        ctx.beginPath();
        ctx.arc(delhiX, delhiY, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = colAccent;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // --- crosshair converges on Delhi ---
      var cx = W * 0.88 + (delhiX - W * 0.88) * e;
      var cy = H * 0.12 + (delhiY - H * 0.12) * e;
      var crossA = Math.min(0.55, e * 0.9);
      if (crossV) { crossV.style.left = cx + "px"; crossV.style.opacity = crossA; }
      if (crossH) { crossH.style.top = cy + "px"; crossH.style.opacity = crossA; }

      // --- 3D hologram plane: tilts back at first, levels out as
      // you scroll deeper; idles with a slow drift + follows cursor ---
      if (plane && !prefersReduced) {
        var rx = 30 - 20 * e + Math.sin(tsec * 0.5) * 1.4 + mY * -2.5;
        var ryy = Math.sin(tsec * 0.36) * 1.8 + mX * 5;
        plane.style.transform =
          "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ryy.toFixed(2) + "deg) scale(" + (1.06 + e * 0.03).toFixed(3) + ")";
      }

      // --- panel + connector (endpoints tracked through the 3D transform) ---
      var on = e > 0.62;
      if (panel) panel.classList.toggle("on", on);
      if (connSvg) connSvg.classList.toggle("on", on && e > 0.7);
      if (connLine && panel && on) {
        var pr = panel.getBoundingClientRect();
        var sr = sticky.getBoundingClientRect();
        var na = anchor ? anchor.getBoundingClientRect() : null;
        connLine.setAttribute("x1", pr.right - sr.left);
        connLine.setAttribute("y1", pr.top - sr.top + 14);
        connLine.setAttribute("x2", na ? na.left - sr.left : delhiX);
        connLine.setAttribute("y2", na ? na.top - sr.top : delhiY);
      }
    })(performance.now());
  })();

  /* ---------------------------------------------------------
     13. THREE.JS HERO — particle field reacting to cursor
     --------------------------------------------------------- */
  var canvas = document.getElementById("heroCanvas");
  if (canvas && window.THREE && !prefersReduced) {
    try {
      var THREE = window.THREE;
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
      camera.position.z = 8;

      var COUNT = isTouch ? 1200 : 2600;
      var positions = new Float32Array(COUNT * 3);
      var speeds = new Float32Array(COUNT);
      for (var i = 0; i < COUNT; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 22;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
        speeds[i] = 0.2 + Math.random() * 0.8;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      var mat = new THREE.PointsMaterial({
        color: 0x6ee7ff,
        size: 0.035,
        transparent: true,
        opacity: 0.7,
        depthWrite: false
      });
      var points = new THREE.Points(geo, mat);
      scene.add(points);

      var mouseX = 0, mouseY = 0;
      window.addEventListener("mousemove", function (e) {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });

      // theme-aware particle color
      var themeColors = {
        base: 0x6ee7ff,
        gymsync: 0x8b5cf6,
        algorythms: 0x1db954,
        raincheck: 0x38bdf8
      };
      var bodyThemeObserver = new MutationObserver(function () {
        var t = document.body.getAttribute("data-theme");
        if (themeColors[t]) mat.color.setHex(themeColors[t]);
      });
      bodyThemeObserver.observe(document.body, { attributes: true, attributeFilter: ["data-theme"] });

      function resize() {
        var w = canvas.clientWidth || window.innerWidth;
        var h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener("resize", resize);

      var clock3 = new THREE.Clock();
      var heroVisible = true;
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
      }, { threshold: 0 }).observe(canvas);

      (function render3() {
        requestAnimationFrame(render3);
        if (!heroVisible) return;
        var t = clock3.getElapsedTime();
        var pos = geo.attributes.position.array;
        for (var i = 0; i < COUNT; i++) {
          pos[i * 3 + 1] += Math.sin(t * speeds[i] + i) * 0.0015;
        }
        geo.attributes.position.needsUpdate = true;
        points.rotation.y += (mouseX * 0.18 - points.rotation.y) * 0.03;
        points.rotation.x += (mouseY * 0.12 - points.rotation.x) * 0.03;
        renderer.render(scene, camera);
      })();
    } catch (err) {
      // WebGL unavailable - hero still works without particles
      canvas.style.display = "none";
    }
  }

})();
