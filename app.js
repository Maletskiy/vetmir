/* ВетРядом — логика витрины: поиск, слайдер, каталог, главная, FAQ. Карточка товара — в product-page.js. */
(function () {
  "use strict";

  var D = window.VET_DATA;
  var S = window.VetStore;
  var R = window.VetRatings || { average: function () { return 0; }, count: function () { return 0; }, stars: function () { return ""; } };
  var params = new URLSearchParams(location.search);

  function icon(name) {
    return (window.VET_ICONS && window.VET_ICONS[name]) || "";
  }

  var IC = {
    pill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L20 7H6"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>'
  };

  function fmt(n) { return Number(n).toLocaleString("ru-RU") + "\u202F₽"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }
  function clinicById(id) {
    for (var i = 0; i < D.clinics.length; i++) if (D.clinics[i].id === id) return D.clinics[i];
    return null;
  }
  function drugById(id) {
    for (var i = 0; i < D.drugs.length; i++) if (D.drugs[i].id === id) return D.drugs[i];
    return null;
  }
  function distanceKm(c) {
    var dx = c.x - 50, dy = c.y - 56;
    return Math.max(0.3, Math.sqrt(dx * dx + dy * dy) * 0.28).toFixed(1).replace(".", ",");
  }
  function minOffer(drug) {
    return drug.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, drug.offers[0]);
  }
  function prefersReduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- product card ---------- */
  function productCard(d) {
    var min = minOffer(d);
    var inCart = S.getCart().some(function (i) { return i.id === d.id; });
    var fav = S.isFavorite(d.id);
    var rCount = R.count(d.id);
    var rAvg = R.average(d.id);
    var ratingHtml = rCount
      ? '<div class="drug-rating">' + R.stars(rAvg) + '<b>' + String(rAvg).replace(".", ",") + '</b><span>' + rCount + ' ' + plural(rCount, ["отзыв", "отзыва", "отзывов"]) + '</span></div>'
      : '';
    return '<article class="drug-card">' +
      '<button type="button" class="card-fav' + (fav ? " is-active" : "") + '" data-fav="' + d.id + '" aria-label="' + (fav ? "Убрать из избранного" : "Добавить в избранное") + ': ' + esc(d.name) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + IC.heart + '</button>' +
      '<a class="drug-card-link" href="product.html?id=' + encodeURIComponent(d.id) + '">' +
        '<div class="drug-media">' +
          (d.image
            ? '<img src="' + d.image + '" alt="' + esc(d.name) + '" width="240" height="160">'
            : '<span class="drug-icon">' + IC.pill + '</span>') +
        '</div>' +
        '<div class="drug-card-top">' +
          '<span class="drug-tag">' + esc(d.category) + '</span>' +
        '</div>' +
        '<div>' +
          '<h3>' + esc(d.name) + '</h3>' +
          '<div class="sub">' + esc(d.substance) + '</div>' +
          ratingHtml +
        '</div>' +
      '</a>' +
      '<div class="drug-card-foot">' +
        '<div class="drug-card-price">' +
          '<span class="from">от</span> <b>' + fmt(min.price) + '</b>' +
          '<small>' + d.offers.length + ' ' + plural(d.offers.length, ["аптека", "аптеки", "аптек"]) + '</small>' +
        '</div>' +
        '<button type="button" class="btn btn-soft btn-sm card-cart' + (inCart ? " is-added" : "") + '" data-add-cart="' + d.id + '" aria-label="Добавить ' + esc(d.name) + ' в корзину">' + (inCart ? "В корзине" : "В корзину") + '</button>' +
      '</div>' +
    '</article>';
  }

  function syncCartButtons() {
    document.querySelectorAll("[data-add-cart]").forEach(function (btn) {
      var id = btn.getAttribute("data-add-cart");
      var inCart = S.getCart().some(function (i) { return i.id === id; });
      btn.classList.toggle("is-added", inCart);
      btn.textContent = inCart ? "В корзине" : "В корзину";
    });
  }

  function syncFavButtons() {
    document.querySelectorAll("[data-fav]").forEach(function (btn) {
      var id = btn.getAttribute("data-fav");
      var on = S.isFavorite(id);
      var d = drugById(id);
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", (on ? "Убрать из избранного" : "Добавить в избранное") + (d ? ": " + d.name : ""));
      var label = btn.querySelector("[data-fav-label]");
      if (label) label.textContent = on ? "В избранном" : "В избранное";
    });
  }

  /* ---------- home popular / catalog grids ---------- */
  function renderPopular() {
    var grid = document.querySelector("[data-popular]");
    if (!grid) return;
    grid.innerHTML = D.drugs.slice(0, 8).map(productCard).join("");
  }

  function initCategories() {
    var grid = document.querySelector("[data-categories]");
    if (!grid || !D.catalog) return;
    grid.innerHTML = D.catalog.map(function (c) {
      var count = D.drugs.filter(function (d) { return c.cats.indexOf(d.category) !== -1; }).length;
      return '<a class="cat-tile" href="catalog.html?cat=' + encodeURIComponent(c.slug) + '">' +
        '<span class="cat-icon">' + (window.VET_ICONS && window.VET_ICONS.cat[c.slug] || IC.pill) + '</span>' +
        '<span class="cat-body"><strong>' + esc(c.title) + '</strong><small>' + esc(c.desc) + ' · ' + count + ' ' + plural(count, ["товар", "товара", "товаров"]) + '</small></span>' +
        '<span class="cat-arrow">' + IC.arrowRight + '</span>' +
      '</a>';
    }).join("");
  }

  /* ---------- banner slider ---------- */
  function initSlider() {
    var root = document.querySelector("[data-slider]");
    if (!root || !D.banners) return;
    var slides = D.banners;
    root.innerHTML = '' +
      '<div class="slider-viewport">' +
        '<div class="slider-track" data-slider-track>' +
          slides.map(function (b, i) {
            return '<a class="slide slide-' + b.tone + '" href="' + b.href + '" role="group" aria-roledescription="слайд" aria-label="' + (i + 1) + ' из ' + slides.length + '">' +
              '<span class="slide-badge">' + esc(b.badge) + '</span>' +
              '<span class="slide-content">' +
                '<span class="slide-title">' + esc(b.title) + '</span>' +
                '<span class="slide-text">' + esc(b.text) + '</span>' +
                '<span class="slide-cta">' + esc(b.cta) + ' ' + IC.arrowRight + '</span>' +
              '</span>' +
            '</a>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="slider-controls">' +
        '<button type="button" class="slider-arrow" data-slider-prev aria-label="Предыдущий баннер">' + IC.arrowLeft + '</button>' +
        '<div class="slider-dots" data-slider-dots role="tablist" aria-label="Баннеры">' +
          slides.map(function (b, i) {
            return '<button type="button" role="tab" class="slider-dot' + (i === 0 ? " is-active" : "") + '" data-slider-dot="' + i + '" aria-label="Баннер ' + (i + 1) + '" aria-selected="' + (i === 0 ? "true" : "false") + '"></button>';
          }).join("") +
        '</div>' +
        '<button type="button" class="slider-arrow" data-slider-next aria-label="Следующий баннер">' + IC.arrowRight + '</button>' +
      '</div>';

    var track = root.querySelector("[data-slider-track]");
    var dots = root.querySelectorAll("[data-slider-dot]");
    var index = 0;
    var timer = null;

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(" + (-index * 100) + "%)";
      dots.forEach(function (d, j) {
        d.classList.toggle("is-active", j === index);
        d.setAttribute("aria-selected", j === index ? "true" : "false");
      });
    }
    function start() {
      if (prefersReduced()) return;
      stop();
      timer = setInterval(function () { go(index + 1); }, 5500);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    root.querySelector("[data-slider-prev]").addEventListener("click", function () { go(index - 1); start(); });
    root.querySelector("[data-slider-next]").addEventListener("click", function () { go(index + 1); start(); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () { go(Number(d.getAttribute("data-slider-dot"))); start(); });
    });
    root.addEventListener("pointerenter", stop);
    root.addEventListener("pointerleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) start(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });

    // свайп
    var startX = null;
    track.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    track.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); start(); }
    });

    go(0);
    start();
  }

  /* ---------- FAQ ---------- */
  function initFaq() {
    var root = document.querySelector("[data-faq]");
    if (!root) return;
    root.querySelectorAll("[data-faq-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var open = item.classList.contains("is-open");
        root.querySelectorAll(".faq-item.is-open").forEach(function (x) {
          x.classList.remove("is-open");
          x.querySelector("[data-faq-btn]").setAttribute("aria-expanded", "false");
        });
        if (!open) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ---------- home map ---------- */
  function initHomeMap() {
    var map = document.querySelector("[data-home-map]");
    if (!map) return;
    var filterWrap = document.querySelector("[data-district-filter]");
    var listWrap = document.querySelector("[data-clinic-list]");
    if (!listWrap) return;
    var currentDistrict = "Все районы";
    var selectedId = null;

    function visibleClinics() {
      return D.clinics.filter(function (c) {
        return currentDistrict === "Все районы" || c.district === currentDistrict;
      });
    }
    function select(id, fromMap) {
      selectedId = id;
      map.querySelectorAll(".pin").forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-id") === id); });
      listWrap.querySelectorAll(".clinic-row").forEach(function (row) {
        var on = row.getAttribute("data-id") === id;
        row.classList.toggle("is-active", on);
        if (on && !fromMap) row.scrollIntoView({ block: "nearest", behavior: prefersReduced() ? "auto" : "smooth" });
      });
      if (fromMap) {
        var target = listWrap.querySelector('.clinic-row[data-id="' + id + '"]');
        if (target) target.scrollIntoView({ block: "nearest", behavior: prefersReduced() ? "auto" : "smooth" });
      }
    }
    function render() {
      var vis = visibleClinics();
      map.querySelectorAll(".pin").forEach(function (p) { p.remove(); });
      vis.forEach(function (c, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pin";
        b.setAttribute("data-id", c.id);
        b.setAttribute("aria-label", c.name + ", " + c.address);
        b.style.left = c.x + "%";
        b.style.top = c.y + "%";
        b.textContent = String(i + 1);
        b.addEventListener("click", function () { select(c.id, true); });
        map.appendChild(b);
      });
      listWrap.innerHTML = vis.map(function (c, i) {
        return '<button type="button" class="clinic-row" data-id="' + c.id + '">' +
          '<span class="clinic-avatar">' + (i + 1) + '</span>' +
          '<span class="clinic-info">' +
            '<strong>' + esc(c.name) + '</strong>' +
            '<span>' + esc(c.address) + ' · ' + esc(c.type) + '</span>' +
          '</span>' +
          '<span class="clinic-meta"><span class="open">' + esc(c.hours) + '</span><br>' + distanceKm(c) + ' км</span>' +
        '</button>';
      }).join("");
      listWrap.querySelectorAll(".clinic-row").forEach(function (row) {
        row.addEventListener("click", function () { select(row.getAttribute("data-id"), false); });
      });
      if (selectedId && !vis.some(function (c) { return c.id === selectedId; })) selectedId = null;
      if (selectedId) select(selectedId, false);
    }
    if (filterWrap) {
      filterWrap.innerHTML = D.districts.map(function (d, i) {
        return '<button type="button" data-district="' + esc(d) + '" class="' + (i === 0 ? "is-active" : "") + '">' + esc(d) + '</button>';
      }).join("");
      filterWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-district]");
        if (!btn) return;
        currentDistrict = btn.getAttribute("data-district");
        filterWrap.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        selectedId = null;
        render();
      });
    }
    render();
  }

  /* ---------- catalog page ---------- */
  function initCatalog() {
    var root = document.querySelector("[data-catalog-page]");
    if (!root) return;
    var sideEl = document.querySelector("[data-catalog-side]");
    var chipsEl = document.querySelector("[data-catalog-chips]");
    var gridEl = document.querySelector("[data-catalog-grid]");
    var countEl = document.querySelector("[data-catalog-count]");
    var sortSel = document.querySelector("[data-catalog-sort]");
    var titleEl = document.querySelector("[data-catalog-title]");
    var emptyEl = document.querySelector("[data-catalog-empty]");
    if (!gridEl) return;

    var cat = params.get("cat") || "";
    var category = params.get("category") || "";
    var q = (params.get("q") || "").trim();
    var sort = "popular";

    function sectionBySlug(slug) {
      for (var i = 0; i < D.catalog.length; i++) if (D.catalog[i].slug === slug) return D.catalog[i];
      return null;
    }
    function filtered() {
      var arr = D.drugs.slice();
      var sec = sectionBySlug(cat);
      if (sec) arr = arr.filter(function (d) { return sec.cats.indexOf(d.category) !== -1; });
      if (category) arr = arr.filter(function (d) { return d.category === category; });
      if (q) {
        var tokens = q.toLowerCase().replace(/ё/g, "е").split(/\s+/).filter(Boolean);
        arr = arr.filter(function (d) {
          var text = [d.name, d.substance, d.category, d.form, d.description, (d.indications || []).join(" "), (d.analogs || []).join(" ")].join(" ").toLowerCase().replace(/ё/g, "е");
          return tokens.every(function (t) { return text.indexOf(t) !== -1; });
        });
      }
      if (sort === "price-asc") arr.sort(function (a, b) { return minOffer(a).price - minOffer(b).price; });
      if (sort === "price-desc") arr.sort(function (a, b) { return minOffer(b).price - minOffer(a).price; });
      return arr;
    }
    function render() {
      var sec = sectionBySlug(cat);
      if (sideEl) {
        sideEl.innerHTML = '<a class="cat-side-link' + (!sec ? " is-active" : "") + '" href="catalog.html">Все товары</a>' +
          D.catalog.map(function (c) {
            return '<a class="cat-side-link' + (sec && sec.slug === c.slug ? " is-active" : "") + '" href="catalog.html?cat=' + c.slug + '">' +
              '<span>' + esc(c.title) + '</span>' +
              '<span class="cat-side-count">' + D.drugs.filter(function (d) { return c.cats.indexOf(d.category) !== -1; }).length + '</span>' +
            '</a>';
          }).join("");
      }
      if (chipsEl) {
        var cats = sec ? sec.cats : [];
        chipsEl.innerHTML = cats.map(function (c) {
          return '<a class="chip' + (category === c ? " is-active" : "") + '" href="catalog.html?cat=' + encodeURIComponent(sec.slug) + '&category=' + encodeURIComponent(c) + '">' + esc(c) + '</a>';
        }).join("");
      }
      if (titleEl) {
        if (sec) titleEl.textContent = category || sec.title;
        else if (q) titleEl.textContent = "Поиск: " + q;
        else if (category) titleEl.textContent = category;
        else titleEl.textContent = "Каталог";
      }
      var arr = filtered();
      if (countEl) countEl.textContent = arr.length + " " + plural(arr.length, ["товар", "товара", "товаров"]);
      if (emptyEl) emptyEl.hidden = arr.length !== 0;
      gridEl.innerHTML = arr.map(productCard).join("");
      syncCartButtons();
    }
    if (sortSel) sortSel.addEventListener("change", function () { sort = sortSel.value; render(); });
    render();
  }

  /* ---------- favorites page ---------- */
  function initFavoritesPage() {
    var root = document.querySelector("[data-favorites-page]");
    if (!root) return;
    var grid = root.querySelector("[data-favorites-grid]");
    var empty = root.querySelector("[data-favorites-empty]");
    var countEl = root.querySelector("[data-favorites-count]");
    function render() {
      var items = S.getFavorites().map(drugById).filter(Boolean);
      if (grid) {
        grid.innerHTML = items.map(productCard).join("");
        grid.hidden = items.length === 0;
      }
      if (empty) empty.hidden = items.length !== 0;
      if (countEl) countEl.textContent = items.length + " " + plural(items.length, ["товар", "товара", "товаров"]);
      syncFavButtons();
      syncCartButtons();
    }
    render();
    S.subscribe(render);
  }

  /* ---------- init ---------- */
  function init() {
    renderPopular();
    initCategories();
    initSlider();
    initFaq();
    initHomeMap();
    initCatalog();
    initFavoritesPage();

    document.addEventListener("click", function (e) {
      var fav = e.target.closest("[data-fav]");
      if (fav) {
        e.preventDefault();
        var favId = fav.getAttribute("data-fav");
        var added = S.toggleFavorite(favId);
        window.vetToast(added ? "Добавлено в избранное" : "Удалено из избранного", added ? "success" : "");
        return;
      }
      var btn = e.target.closest("[data-add-cart]");
      if (!btn) return;
      var id = btn.getAttribute("data-add-cart");
      if (S.addToCart(id)) window.vetToast("Добавлено в корзину", "success");
    });
    S.subscribe(syncCartButtons);
    S.subscribe(syncFavButtons);
    syncCartButtons();
    syncFavButtons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
