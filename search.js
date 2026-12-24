/* Большой поиск: история, популярные запросы, рекомендации, рекламный слот и подсказки. */
(function () {
  "use strict";

  var D = window.VET_DATA;
  var S = window.VetStore;
  var R = window.VetRatings || {
    average: function () { return 0; },
    count: function () { return 0; },
    stars: function () { return ""; }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function fmt(n) { return Number(n).toLocaleString("ru-RU") + "\u202F₽"; }
  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }
  function minOffer(d) {
    return d.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, d.offers[0]);
  }
  function drugById(id) {
    for (var i = 0; i < D.drugs.length; i++) if (D.drugs[i].id === id) return D.drugs[i];
    return null;
  }
  function normalize(s) {
    return String(s || "").toLowerCase().replace(/ё/g, "е");
  }
  function corpus(d) {
    return normalize([
      d.name, d.substance, d.category, d.form, d.description,
      (d.indications || []).join(" "), (d.analogs || []).join(" ")
    ].join(" "));
  }
  function search(query) {
    var q = query.trim();
    if (!q) return [];
    var tokens = normalize(q).split(/\s+/).filter(Boolean);
    return D.drugs.filter(function (d) {
      var text = corpus(d);
      return tokens.every(function (t) { return text.indexOf(t) !== -1; });
    }).sort(function (a, b) {
      var na = normalize(a.name), nb = normalize(b.name), nq = normalize(q);
      var sa = na.indexOf(nq) === 0 ? 0 : (na.indexOf(nq) !== -1 ? 1 : 2);
      var sb = nb.indexOf(nq) === 0 ? 0 : (nb.indexOf(nq) !== -1 ? 1 : 2);
      return sa - sb;
    });
  }

  /* ---------- search panel blocks ---------- */
  function historyHtml() {
    var hist = S.getSearchHistory();
    return '<section class="search-block">' +
      '<div class="search-block-head"><h3>История поиска</h3>' +
        (hist.length ? '<button type="button" class="search-link" data-history-clear>Очистить</button>' : "") +
      "</div>" +
      (hist.length
        ? '<div class="search-chips">' + hist.map(function (q) {
            return '<button type="button" class="search-chip" data-history="' + esc(q) + '">' + esc(q) + "</button>";
          }).join("") + "</div>"
        : '<p class="search-muted">Здесь появятся ваши последние запросы.</p>') +
      "</section>";
  }
  function popularHtml() {
    var list = D.popularQueries || [];
    return '<section class="search-block">' +
      '<div class="search-block-head"><h3>Популярные запросы</h3></div>' +
      '<div class="search-chips">' + list.map(function (q) {
        return '<button type="button" class="search-chip" data-tag="' + esc(q) + '">' + esc(q) + "</button>";
      }).join("") + "</div>" +
      "</section>";
  }
  function recHtml(d) {
    var avg = R.average(d.id), count = R.count(d.id);
    var isAd = D.searchAd === d.id;
    return '<a class="search-rec' + (isAd ? " is-ad" : "") + '" href="product.html?id=' + encodeURIComponent(d.id) + '" data-rec="' + d.id + '">' +
      (isAd ? '<span class="search-rec-ad">Реклама</span>' : "") +
      '<span class="search-rec-media"><img src="' + esc(d.image) + '" alt=""></span>' +
      '<span class="search-rec-body">' +
        "<strong>" + esc(d.name) + "</strong>" +
        '<span class="search-rec-price">от ' + fmt(minOffer(d).price) + "</span>" +
        (count ? '<span class="search-rec-rating">' + R.stars(avg) + " <b>" + String(avg).replace(".", ",") + "</b></span>" : "") +
      "</span>" +
    "</a>";
  }
  function recommendationsHtml() {
    var ids = D.searchRecommendations || D.drugs.slice(0, 4).map(function (d) { return d.id; });
    var items = ids.map(drugById).filter(Boolean);
    return '<div class="search-panel-recs">' +
      '<div class="search-block-head"><h3>Рекомендуем</h3></div>' +
      '<div class="search-recs">' + items.map(recHtml).join("") + "</div>" +
      "</div>";
  }
  function emptyPanelHtml() {
    return '<div class="search-panel-grid">' +
      '<div class="search-panel-side">' + historyHtml() + popularHtml() + "</div>" +
      recommendationsHtml() +
    "</div>";
  }
  function suggestHtml(d) {
    var avg = R.average(d.id), count = R.count(d.id);
    return '<button type="button" class="search-suggest" data-goto="' + encodeURIComponent(d.id) + '">' +
      '<span class="search-suggest-media"><img src="' + esc(d.image) + '" alt=""></span>' +
      '<span class="search-suggest-main"><strong>' + esc(d.name) + "</strong><small>" + esc(d.substance) + "</small>" +
        (count ? '<span class="search-suggest-rating">' + R.stars(avg) + " <b>" + String(avg).replace(".", ",") + "</b></span>" : "") +
      "</span>" +
      '<span class="search-suggest-side"><b>от ' + fmt(minOffer(d).price) + "</b><small>" + d.offers.length + " " + plural(d.offers.length, ["аптека", "аптеки", "аптек"]) + "</small></span>" +
    "</button>";
  }
  function resultsHtml(query, list) {
    var q = query.trim();
    if (!list.length) {
      return '<div class="search-panel-results">' +
        '<div class="search-empty">Ничего не нашли. Попробуйте название препарата, действующее вещество или категорию.</div>' +
        '<div class="search-empty-suggest">' + popularHtml() + "</div>" +
      "</div>";
    }
    var shown = list.slice(0, 6);
    return '<div class="search-panel-results">' +
      '<div class="search-results-head"><span>Товары</span><span class="search-results-count">' + list.length + "</span></div>" +
      '<div class="search-suggest-list">' + shown.map(suggestHtml).join("") + "</div>" +
      '<div class="search-panel-foot"><button type="button" class="search-all" data-search-all>Показать все результаты</button></div>' +
    "</div>";
  }

  /* ---------- each search form ---------- */
  function setup(form) {
    var input = form.querySelector("[data-search-input]");
    var panel = form.querySelector("[data-search-dropdown]");
    if (!input || !panel) return;
    var clearBtn = form.querySelector("[data-search-clear]");
    var closeBtn = form.querySelector("[data-search-close]");
    var active = -1;
    var current = [];
    panel.setAttribute("aria-hidden", "true");

    function setValueClass() {
      var field = input.closest(".search-field");
      if (field) field.classList.toggle("has-value", input.value.length > 0);
    }
    function open() {
      panel.classList.add("open");
      panel.setAttribute("aria-hidden", "false");
      input.setAttribute("aria-expanded", "true");
      if (closeBtn) closeBtn.hidden = false;
    }
    function close() {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      input.setAttribute("aria-expanded", "false");
      active = -1;
      if (closeBtn) closeBtn.hidden = true;
    }
    function render() {
      var q = input.value.trim();
      current = q ? search(q) : [];
      panel.innerHTML = q ? resultsHtml(q, current) : emptyPanelHtml();
      active = -1;
      setValueClass();
      open();
    }
    function highlight() {
      Array.prototype.forEach.call(panel.querySelectorAll(".search-suggest"), function (el, i) {
        el.classList.toggle("is-active", i === active);
      });
    }
    function go(id) {
      var d = drugById(id);
      if (d) S.addSearchHistory(d.name);
      window.location.href = "product.html?id=" + encodeURIComponent(id);
    }
    function submitSearch() {
      var q = input.value.trim();
      if (!q) return;
      S.addSearchHistory(q);
      window.location.href = "catalog.html?q=" + encodeURIComponent(q);
    }
    function goAll() {
      var q = input.value.trim();
      if (!q) return;
      S.addSearchHistory(q);
      window.location.href = "catalog.html?q=" + encodeURIComponent(q);
    }
    function chooseQuery(q) {
      input.value = q;
      setValueClass();
      render();
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }

    input.addEventListener("focus", function () { render(); });
    input.addEventListener("input", function () { render(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!panel.classList.contains("open")) render();
        if (current.length) {
          active = Math.min(active + 1, Math.min(current.length, 6) - 1);
          highlight();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!panel.classList.contains("open")) render();
        if (current.length) {
          active = Math.max(active - 1, 0);
          highlight();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (active >= 0 && current[active]) go(current[active].id);
        else if (current.length === 1) go(current[0].id);
        else submitSearch();
      } else if (e.key === "Escape") {
        close();
      }
    });
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        input.value = "";
        setValueClass();
        input.focus();
        render();
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", close);
    var submitBtn = form.querySelector("[data-search-submit]");
    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        if (!input.value.trim()) { input.focus(); render(); return; }
        if (current.length === 1 && active < 0) go(current[0].id);
        else submitSearch();
      });
    }
    panel.addEventListener("click", function (e) {
      var goBtn = e.target.closest("[data-goto]");
      if (goBtn) {
        go(decodeURIComponent(goBtn.getAttribute("data-goto")));
        return;
      }
      var history = e.target.closest("[data-history]");
      if (history) {
        chooseQuery(history.getAttribute("data-history"));
        return;
      }
      var tag = e.target.closest("[data-tag]");
      if (tag) {
        chooseQuery(tag.getAttribute("data-tag"));
        return;
      }
      var clearHistory = e.target.closest("[data-history-clear]");
      if (clearHistory) {
        S.clearSearchHistory();
        render();
        input.focus();
        return;
      }
      var all = e.target.closest("[data-search-all]");
      if (all) {
        goAll();
        return;
      }
    });
    document.addEventListener("click", function (e) {
      if (!form.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) close();
    });
    setValueClass();
  }

  function init() {
    document.querySelectorAll("[data-search-form]").forEach(setup);
    document.querySelectorAll("[data-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var d = drugById(chip.getAttribute("data-chip"));
        if (!d) return;
        S.addSearchHistory(d.name);
        window.location.href = "product.html?id=" + encodeURIComponent(d.id);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
