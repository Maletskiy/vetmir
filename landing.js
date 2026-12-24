/* Ветмир — лендинг: прелоадер, hero-интро, scroll-reveal, Lenis, FAQ. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var preloader = doc.querySelector("[data-preloader]");
  var experienceStarted = false;

  function qs(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  function finishPreloader() {
    if (preloader) preloader.classList.add("is-done");
    doc.body.classList.remove("is-loading");
  }

  /* ---------- split text, preserving accessible name ---------- */
  function splitWords(el) {
    if (!el || el.getAttribute("data-split-done") === "1") {
      return el ? qsa(".split-word", el) : [];
    }
    var original = el.textContent.replace(/\s+/g, " ").trim();
    if (!original) return [];
    el.setAttribute("aria-label", original);
    var walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split(/([ \t\n\r]+)/);
      var frag = doc.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(doc.createTextNode(" "));
          return;
        }
        var word = doc.createElement("span");
        word.className = "split-word";
        word.setAttribute("aria-hidden", "true");
        word.textContent = part;
        frag.appendChild(word);
      });
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
    el.setAttribute("data-split-done", "1");
    return qsa(".split-word", el);
  }

  /* ---------- header ---------- */
  function initHeader() {
    var header = qs("[data-header]");
    var dock = qs(".mobile-dock");
    var actionsSection = qs("#demo");
    var footer = qs(".landing-footer");
    if (!header) return;
    function update() {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 16);
      if (!dock) return;
      var vh = window.innerHeight;
      var actionsRect = actionsSection ? actionsSection.getBoundingClientRect() : null;
      var footerRect = footer ? footer.getBoundingClientRect() : null;
      var inActions = actionsRect && actionsRect.top < vh * 0.82 && actionsRect.bottom > 0;
      var inFooter = footerRect && footerRect.top < vh;
      dock.classList.toggle("is-visible", y > vh * 0.78 && !inActions && !inFooter);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  /* ---------- faq ---------- */
  function initFaq() {
    var list = qs("[data-accordion]");
    if (!list) return;
    var buttons = qsa(".faq-btn", list);
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var isOpen = item.classList.contains("is-open");
        qsa(".faq-item", list).forEach(function (i) {
          i.classList.remove("is-open");
          var b = qs(".faq-btn", i);
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ---------- smooth scroll + anchors ---------- */
  var lenis = null;

  function initLenis() {
    if (reduced || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false });
    lenis.on("scroll", window.ScrollTrigger.update);
    window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  }

  function initAnchors() {
    qsa('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href || href === "#") return;
      var target = doc.querySelector(href);
      if (!target) return;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -88, duration: 1.2 });
        else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", href);
      });
    });
  }

  /* ---------- motion ---------- */
  function initMotion() {
    var heroTitle = qs("[data-hero-title]");
    var heroWords = splitWords(heroTitle);
    var revealEls = qsa("[data-reveal]");
    var splitEls = qsa("[data-split]");
    var heroEls = {
      eyebrow: qs('[data-hero="eyebrow"]'),
      lead: qs('[data-hero="lead"]'),
      actions: qs('[data-hero="actions"]'),
      facts: qs('[data-hero="facts"]'),
      visual: qs('[data-hero="visual"]'),
      sun: qs('[data-hero="sun"]'),
      photo: qs('[data-hero="photo"]'),
      card: qs('[data-hero="card"]'),
      pill: qs('[data-hero="pill"]'),
      stamp: qs('[data-hero="stamp"]')
    };

    // Prepare initial states before the preloader lifts.
    window.gsap.set(heroWords, { yPercent: 125, opacity: 0 });
    [heroEls.eyebrow, heroEls.lead, heroEls.actions, heroEls.facts].forEach(function (el) {
      if (el) window.gsap.set(el, { y: 18, opacity: 0 });
    });
    if (heroEls.photo) window.gsap.set(heroEls.photo, { clipPath: "inset(0 0 100% 0)" });
    if (heroEls.sun) window.gsap.set(heroEls.sun, { scale: 0.72, opacity: 0 });
    if (heroEls.card) window.gsap.set(heroEls.card, { y: 32, opacity: 0, rotate: 7 });
    if (heroEls.pill) window.gsap.set(heroEls.pill, { x: -28, opacity: 0 });
    if (heroEls.stamp) window.gsap.set(heroEls.stamp, { scale: 0.5, opacity: 0, rotate: -22 });
    revealEls.forEach(function (el) { window.gsap.set(el, { opacity: 0, y: 30 }); });
    splitEls.forEach(function (el) { splitWords(el); });

    function whenLoaded() {
      return new Promise(function (resolve) {
        if (doc.readyState === "complete") return resolve();
        var done = false;
        function finish() { if (!done) { done = true; resolve(); } }
        window.addEventListener("load", finish, { once: true });
        window.setTimeout(finish, 2600);
      });
    }
    function fontsReady() {
      return new Promise(function (resolve) {
        if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(resolve, resolve);
        else resolve();
        window.setTimeout(resolve, 1200);
      });
    }

    function runPreloader() {
      if (!preloader) return Promise.resolve();
      return new Promise(function (resolve) {
        var tl = window.gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: function () {
            preloader.classList.add("is-done");
            doc.body.classList.remove("is-loading");
            resolve();
          }
        });
        tl.from(".preloader__mark", { scale: 0.6, opacity: 0, rotate: -18, duration: 0.6 }, 0)
          .from(".preloader__word", { y: 18, opacity: 0, duration: 0.55 }, 0.12)
          .to(".preloader__line i", { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 0.25)
          .to(preloader, { autoAlpha: 0, duration: 0.55, ease: "power2.inOut" }, "+=0.12");
      });
    }

    function playHero() {
      var tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.to(heroWords, { yPercent: 0, opacity: 1, duration: 0.95, stagger: 0.045 }, 0)
        .to(heroEls.eyebrow, { y: 0, opacity: 1, duration: 0.7 }, 0)
        .to(heroEls.lead, { y: 0, opacity: 1, duration: 0.8 }, 0.22)
        .to(heroEls.actions, { y: 0, opacity: 1, duration: 0.8 }, 0.34)
        .to(heroEls.facts, { y: 0, opacity: 1, duration: 0.8 }, 0.46)
        .to(heroEls.photo, { clipPath: "inset(0 0 0% 0)", duration: 1.15, ease: "power3.inOut" }, 0.1)
        .to(heroEls.sun, { scale: 1, opacity: 1, duration: 1.0 }, 0.2)
        .to(heroEls.card, { y: 0, opacity: 1, rotate: -3, duration: 0.9 }, 0.62)
        .to(heroEls.pill, { x: 0, opacity: 1, duration: 0.7 }, 0.78)
        .to(heroEls.stamp, { scale: 1, opacity: 1, rotate: 8, duration: 0.85, ease: "back.out(1.55)" }, 0.86);
      return tl;
    }

    function initReveals() {
      revealEls.forEach(function (el) {
        window.gsap.to(el, {
          opacity: 1, y: 0, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });
      splitEls.forEach(function (el) {
        var words = qsa(".split-word", el);
        if (!words.length) return;
        window.gsap.set(words, { yPercent: 115, opacity: 0 });
        window.gsap.to(words, {
          yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.032, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 84%", once: true }
        });
      });
      // Gentle parallax on the editorial photo.
      var media = qs(".photo-break__media img");
      if (media) {
        window.gsap.fromTo(media, { yPercent: -5 }, {
          yPercent: 5, ease: "none",
          scrollTrigger: { trigger: ".photo-break", start: "top bottom", end: "bottom top", scrub: true }
        });
      }
      window.ScrollTrigger.refresh();
    }

    function initPointer() {
      var visual = heroEls.visual;
      if (!visual || reduced || !window.matchMedia("(pointer: fine)").matches) return;
      var items = [
        { el: heroEls.photo, x: 12, y: 8 },
        { el: heroEls.card, x: 20, y: 12 },
        { el: heroEls.pill, x: 18, y: 10 },
        { el: heroEls.stamp, x: 24, y: 14 }
      ];
      visual.addEventListener("pointermove", function (e) {
        var r = visual.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        items.forEach(function (it) {
          if (!it.el) return;
          window.gsap.to(it.el, { x: dx * it.x, y: dy * it.y, duration: 0.6, ease: "power2.out", overwrite: "auto" });
        });
      });
      visual.addEventListener("pointerleave", function () {
        items.forEach(function (it) {
          if (it.el) window.gsap.to(it.el, { x: 0, y: 0, duration: 0.6, ease: "power2.out", overwrite: "auto" });
        });
      });
    }

    // Lock the page while the preloader is visible.
    doc.body.classList.add("is-loading");
    var started = false;
    Promise.all([whenLoaded(), fontsReady()]).then(function () {
      if (started) return;
      started = true;
      runPreloader().then(function () {
        initLenis();
        var heroTl = playHero();
        initReveals();
        initAnchors();
        initHeader();
        initFaq();
        heroTl.eventCallback("onComplete", initPointer);
      });
    });
    // Safety: never leave the user behind a preloader if something goes wrong.
    window.setTimeout(function () {
      if (!preloader || preloader.classList.contains("is-done")) return;
      finishPreloader();
      if (!started) {
        started = true;
        initLenis();
        initAnchors();
        initHeader();
        initFaq();
      }
    }, 5200);
  }

  function initStatic() {
    finishPreloader();
    initHeader();
    initFaq();
    initAnchors();
  }

  function boot() {
    if (experienceStarted) return;
    experienceStarted = true;
    if (reduced || !hasGsap) {
      if (window.gsap) window.gsap.globalTimeline.clear();
      initStatic();
      return;
    }
    window.gsap.registerPlugin(window.ScrollTrigger);
    initMotion();
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
