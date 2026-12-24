/* Общая шапка, подвал, мега-меню, модальное окно входа и тосты. */
(function () {
  "use strict";
  var D = window.VET_DATA;
  var S = window.VetStore;

  var IC = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L20 7H6"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    brandMark: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#0E5A45"/><path d="M15 29 L17 11 L29 19 Z" fill="#F6F0E4"/><path d="M49 29 L47 11 L35 19 Z" fill="#F6F0E4"/><path d="M32 51 C23 44 16 38 16 28 C16 22 20 19 24 19 C27.5 19 30 20.5 32 24 C34 20.5 36.5 19 40 19 C44 19 48 22 48 28 C48 38 41 44 32 51 Z" fill="#F6F0E4"/><circle cx="32" cy="30" r="3.2" fill="#F2C14E"/></svg>',
    paw: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="7" cy="8" r="2"/><circle cx="12" cy="5.5" r="2"/><circle cx="17" cy="8" r="2"/><path d="M12 11c-2.8 0-5 2.2-5 4.6 0 1.6 1.3 2.4 2.6 2.4 1 0 1.7-.5 2.4-.5s1.4.5 2.4.5c1.3 0 2.6-.8 2.6-2.4C17 13.2 14.8 11 12 11z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
    cat: {
      vet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/></svg>',
      vetfood: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M8 7c0-1.2 1-1.4 1-2.5M12 7c0-1.2 1-1.4 1-2.5M16 7c0-1.2 1-1.4 1-2.5"/></svg>',
      food: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13c0-4 3-7 7-7s7 3 7 7"/><path d="M4 13h16v2a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/></svg>',
      goods: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/></svg>',
      care: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c2.8 3.4 5 6 5 9a5 5 0 0 1-10 0c0-3 2.2-5.6 5-9z"/></svg>',
      accessories: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.4"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/></svg>'
    }
  };

  window.VET_ICONS = IC;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function fmt(n) { return Number(n).toLocaleString("ru-RU") + "\u202F₽"; }

  /* ---------- toasts ---------- */
  function ensureToastRoot() {
    var root = document.querySelector("[data-toasts]");
    if (!root) {
      root = document.createElement("div");
      root.className = "toasts";
      root.setAttribute("data-toasts", "");
      root.setAttribute("aria-live", "polite");
      document.body.appendChild(root);
    }
    return root;
  }
  window.vetToast = function (message, kind) {
    var root = ensureToastRoot();
    var el = document.createElement("div");
    el.className = "toast" + (kind ? " toast-" + kind : "");
    el.textContent = message;
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-in"); });
    setTimeout(function () {
      el.classList.remove("is-in");
      setTimeout(function () { el.remove(); }, 220);
    }, 2800);
  };

  /* ---------- skip link + header ---------- */
  function renderHeader() {
    var slot = document.querySelector("[data-site-header]");
    if (!slot) return;
    var withSearch = document.body.hasAttribute("data-header-search");
    var searchHTML = withSearch
      ? '<div class="search header-search" data-search-form role="search">' +
          '<div class="search-field">' +
            IC.search +
            '<label class="sr-only" for="hdr-search">Поиск по каталогу</label>' +
            '<input id="hdr-search" type="search" placeholder="Поиск по препаратам, кормам и брендам" autocomplete="off" data-search-input aria-expanded="false">' +
            '<button class="search-clear" type="button" data-search-clear aria-label="Очистить поиск">' + IC.close + '</button>' +
          '</div>' +
          '<div class="search-panel" data-search-dropdown role="dialog" aria-label="Поиск по каталогу"></div>' +
          '<button class="search-close" type="button" data-search-close aria-label="Закрыть поиск" hidden>' + IC.close + '</button>' +
        '</div>'
      : '';

    slot.innerHTML = '' +
      '<a class="skip-link" href="#main">К содержанию</a>' +
      '<div class="site-header">' +
      '<div class="topbar">' +
        '<div class="container topbar-inner">' +
          '<div class="topbar-left">' +
            '<span class="topbar-city">' + IC.pin + ' Екатеринбург</span>' +
            '<span class="topbar-note">Наличие ветпрепаратов в аптеках города</span>' +
          '</div>' +
          '<nav class="topbar-links" aria-label="Сервис">' +
            '<a href="index.html#popular">Препараты</a>' +
            '<a href="index.html#map">Аптеки</a>' +
            '<a href="account.html?tab=orders">Заказы</a>' +
            '<a href="pharmacy.html">Для бизнеса</a>' +
            '<a href="index.html#promo">Акции</a>' +
            '<a href="index.html#faq">Помощь</a>' +
            '<a href="index.html#journal">Журнал</a>' +
          '</nav>' +
        '</div>' +
      '</div>' +
      '<div class="container header-inner">' +
        '<a class="logo" href="index.html" aria-label="Ветмир — на главную">' +
          '<span class="logo-mark">' + IC.brandMark + '</span>Ветмир' +
        '</a>' +
        '<button class="catalog-btn" type="button" data-mega-toggle aria-expanded="false" aria-controls="mega-menu" aria-label="Каталог">' +
          IC.grid + '<span>Каталог</span>' +
        '</button>' +
        searchHTML +
        '<div class="header-actions">' +
          '<a class="header-action header-fav" href="favorites.html" aria-label="Избранное">' +
            '<span class="action-icon">' + IC.heart + '<span class="cart-badge" data-fav-count>0</span></span>' +
            '<span class="action-label">Избранное</span>' +
          '</a>' +
          '<a class="header-action cart-link" href="cart.html" aria-label="Корзина">' +
            '<span class="action-icon">' + IC.cart + '<span class="cart-badge" data-cart-count>0</span></span>' +
            '<span class="action-label">Корзина</span>' +
          '</a>' +
          '<span class="account-slot" data-account-slot></span>' +
        '</div>' +
      '</div>' +
      '</div>' +
      '<div class="mega" id="mega-menu" data-mega aria-hidden="true">' +
        '<div class="container mega-inner">' +
          '<nav class="mega-side" aria-label="Разделы каталога" data-mega-side></nav>' +
          '<div class="mega-content" data-mega-content></div>' +
        '</div>' +
      '</div>';

    renderMega();
    renderAccountSlot();
  }

  /* ---------- mega menu ---------- */
  var megaActive = 0;

  function renderMegaSide() {
    var side = document.querySelector("[data-mega-side]");
    if (!side) return;
    side.innerHTML = D.catalog.map(function (c, i) {
      return '<button type="button" class="mega-cat' + (i === megaActive ? " is-active" : "") + '" data-mega-cat="' + i + '" aria-current="' + (i === megaActive ? "true" : "false") + '">' +
        '<span class="mega-cat-icon">' + (IC.cat[c.slug] || IC.grid) + '</span>' +
        '<span>' + esc(c.title) + '</span>' + IC.chevron +
      '</button>';
    }).join("");
    side.querySelectorAll("[data-mega-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () { megaActive = Number(btn.getAttribute("data-mega-cat")); renderMega(); });
      btn.addEventListener("pointerenter", function () { megaActive = Number(btn.getAttribute("data-mega-cat")); renderMega(); });
    });
  }

  var MEGA_BANNERS = { vet: 1, vetfood: 0, food: 0, goods: 1, care: 2, accessories: 1 };

  function renderMegaContent() {
    var el = document.querySelector("[data-mega-content]");
    if (!el) return;
    var c = D.catalog[megaActive];
    if (!c) return;
    var categoryDrugs = D.drugs.filter(function (d) {
      return c.cats.indexOf(d.category) !== -1;
    });
    var groups = c.groups.map(function (g) {
      return '<div class="mega-group">' +
        '<div class="mega-group-title">' + esc(g.title) + '</div>' +
        g.items.map(function (item) {
          return '<a class="mega-link" href="catalog.html?category=' + encodeURIComponent(item) + '">' + esc(item) + '</a>';
        }).join("") +
      '</div>';
    }).join("");
    var popular = [];
    categoryDrugs.forEach(function (d) {
      (d.indications || []).forEach(function (item) {
        if (popular.indexOf(item) === -1) popular.push(item);
      });
    });
    if (popular.length) {
      groups += '<div class="mega-group mega-group-popular">' +
        '<div class="mega-group-title">Популярное</div>' +
        '<div class="mega-popular-links">' +
          popular.map(function (item) {
            return '<a class="mega-link" href="catalog.html?q=' + encodeURIComponent(item) + '">' + esc(item) + '</a>';
          }).join("") +
        '</div>' +
      '</div>';
    }
    var hits = categoryDrugs.slice().sort(function (a, b) {
      return b.offers.length - a.offers.length;
    }).slice(0, 4);
    var promo = "";
    if (hits.length) {
      var bannerIndex = Object.prototype.hasOwnProperty.call(MEGA_BANNERS, c.slug) ? MEGA_BANNERS[c.slug] : 0;
      var banner = D.banners && D.banners[bannerIndex];
      promo = '<div class="mega-promo">' +
        '<div class="mega-promo-title">Хиты продаж</div>' +
        hits.map(function (d) {
          var min = d.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, d.offers[0]);
          var meta = d.form + (d.pack ? ", " + d.pack : "");
          return '<a class="mega-hit" href="product.html?id=' + encodeURIComponent(d.id) + '">' +
            '<span class="mega-hit-media">' + (d.image ? '<img src="' + esc(d.image) + '" alt="">' : "") + '</span>' +
            '<span class="mega-hit-body">' +
              '<span class="mega-hit-name">' + esc(d.name) + '</span>' +
              '<span class="mega-hit-meta">' + esc(meta) + '</span>' +
              '<span class="mega-hit-price">от ' + fmt(min.price) + '</span>' +
            '</span>' +
          '</a>';
        }).join("") +
        '<a class="mega-all" href="catalog.html?cat=' + encodeURIComponent(c.slug) + '">Все товары раздела →</a>' +
        (banner ? '<a class="mega-ad mega-ad-' + esc(banner.tone) + '" href="' + esc(banner.href) + '">' +
          '<span class="mega-ad-badge">' + esc(banner.badge) + '</span>' +
          '<span class="mega-ad-title">' + esc(banner.title) + '</span>' +
          '<span class="mega-ad-text">' + esc(banner.text) + '</span>' +
          '<span class="mega-ad-cta">' + esc(banner.cta) + ' ' + IC.chevron + '</span>' +
        '</a>' : "") +
      '</div>';
    }
    el.classList.toggle("is-no-promo", !promo);
    el.innerHTML = '' +
      '<div class="mega-head">' +
        '<h2>' + esc(c.title) + '</h2>' +
        '<p>' + esc(c.desc) + '</p>' +
      '</div>' +
      '<div class="mega-groups">' + groups + '</div>' +
      promo;
  }

  function renderMega() {
    renderMegaSide();
    renderMegaContent();
  }

  function initMega() {
    var mega = document.querySelector("[data-mega]");
    var toggle = document.querySelector("[data-mega-toggle]");
    if (!mega || !toggle) return;

    var header = document.querySelector(".site-header");
    function syncMegaTop() {
      if (header) mega.style.top = Math.max(0, header.getBoundingClientRect().bottom) + "px";
    }
    syncMegaTop();
    window.addEventListener("resize", syncMegaTop);

    function open() {
      mega.classList.add("is-open");
      mega.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("mega-open");
    }
    function close() {
      mega.classList.remove("is-open");
      mega.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("mega-open");
    }
    toggle.addEventListener("click", function () {
      if (mega.classList.contains("is-open")) close(); else open();
    });
    document.addEventListener("click", function (e) {
      if (!mega.classList.contains("is-open")) return;
      if (e.target.closest("[data-mega]") || e.target.closest("[data-mega-toggle]")) return;
      close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mega.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });
    mega.addEventListener("click", function (e) {
      if (e.target.closest("a")) close();
    });
    // Закрытие мега-меню при переходе фокуса наружу
    mega.addEventListener("focusout", function () {
      setTimeout(function () {
        if (!mega.classList.contains("is-open")) return;
        if (mega.contains(document.activeElement) || document.activeElement === toggle) return;
        close();
      }, 0);
    });
  }

  /* ---------- header account + cart badge ---------- */
  function renderAccountSlot() {
    var slot = document.querySelector("[data-account-slot]");
    if (!slot) return;
    var user = S.getUser();
    if (user) {
      slot.innerHTML = '<a class="header-action account-link" href="account.html" title="Личный кабинет">' +
        '<span class="account-avatar">' + esc(user.name.charAt(0).toUpperCase()) + '</span>' +
        '<span class="action-label">' + esc(user.name) + '</span></a>';
    } else {
      slot.innerHTML = '<button class="header-action account-btn" type="button" data-open-auth aria-label="Войти">' +
        '<span class="action-icon">' + IC.user + '</span>' +
        '<span class="action-label">Войти</span></button>';
      slot.querySelector("[data-open-auth]").addEventListener("click", function () { openAuth("login"); });
    }
  }

  function updateCartBadge() {
    var count = S.cartCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = count > 99 ? "99+" : String(count);
      el.classList.toggle("is-empty", count === 0);
    });
  }

  function updateFavBadge() {
    var count = S.getFavorites().length;
    document.querySelectorAll("[data-fav-count]").forEach(function (el) {
      el.textContent = count > 99 ? "99+" : String(count);
      el.classList.toggle("is-empty", count === 0);
    });
  }

  /* ---------- auth modal ---------- */
  var authMode = "login";
  var authModal, authForm, authTitle;

  function buildAuthModal() {
    var wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.setAttribute("data-auth-modal", "");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '' +
      '<div class="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">' +
        '<div class="modal-head">' +
          '<h2 id="auth-title" data-auth-title>Вход</h2>' +
          '<button type="button" class="modal-close" data-auth-close aria-label="Закрыть">' + IC.close + '</button>' +
        '</div>' +
        '<div class="auth-tabs" role="tablist" aria-label="Вход или регистрация">' +
          '<button type="button" role="tab" class="auth-tab is-active" data-auth-tab="login" aria-selected="true">Вход</button>' +
          '<button type="button" role="tab" class="auth-tab" data-auth-tab="register" aria-selected="false">Регистрация</button>' +
        '</div>' +
        '<form class="auth-form" data-auth-form novalidate>' +
          '<div class="field" data-auth-name-field>' +
            '<label for="auth-name">Имя</label>' +
            '<input id="auth-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться">' +
            '<div class="error-msg">Укажите имя — минимум 2 символа</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="auth-email">Email</label>' +
            '<input id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>' +
            '<div class="error-msg">Проверьте email</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="auth-password">Пароль</label>' +
            '<input id="auth-password" name="password" type="password" autocomplete="current-password" placeholder="Минимум 4 символа" required>' +
            '<div class="error-msg">Пароль — минимум 4 символа</div>' +
          '</div>' +
          '<button class="btn btn-primary btn-lg auth-submit" type="submit" data-auth-submit>Войти</button>' +
        '</form>' +
        '<p class="auth-hint">Демо-режим: данные сохраняются только в этом браузере.</p>' +
      '</div>';
    document.body.appendChild(wrap);
    authModal = wrap;
    authForm = wrap.querySelector("[data-auth-form]");
    authTitle = wrap.querySelector("[data-auth-title]");

    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.closest("[data-auth-close]")) closeAuth();
    });
    wrap.querySelectorAll("[data-auth-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () { setAuthMode(tab.getAttribute("data-auth-tab")); });
    });
    authForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = authForm.elements.name;
      var email = authForm.elements.email;
      var pass = authForm.elements.password;
      var ok = true;
      if (authMode === "register") ok = setAuthError(name, name.value.trim().length >= 2) && ok;
      ok = setAuthError(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) && ok;
      ok = setAuthError(pass, pass.value.length >= 4) && ok;
      if (!ok) return;
      if (authMode === "register") S.register(name.value.trim(), email.value.trim().toLowerCase());
      else S.login(email.value.trim().toLowerCase());
      var user = S.getUser();
      closeAuth();
      window.vetToast("Здравствуйте, " + user.name + "!", "success");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && authModal && authModal.classList.contains("open")) closeAuth();
    });
  }

  function setAuthError(input, valid) {
    var field = input.closest(".field");
    if (field) field.classList.toggle("error", !valid);
    input.setAttribute("aria-invalid", valid ? "false" : "true");
    return valid;
  }

  function setAuthMode(mode) {
    authMode = mode;
    authModal.querySelectorAll("[data-auth-tab]").forEach(function (t) {
      var on = t.getAttribute("data-auth-tab") === mode;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    authTitle.textContent = mode === "register" ? "Регистрация" : "Вход";
    authModal.querySelector("[data-auth-name-field]").style.display = mode === "register" ? "" : "none";
    authModal.querySelector("[data-auth-submit]").textContent = mode === "register" ? "Зарегистрироваться" : "Войти";
    authModal.querySelector("#auth-password").setAttribute("autocomplete", mode === "register" ? "new-password" : "current-password");
    authForm.querySelectorAll(".field.error").forEach(function (f) { f.classList.remove("error"); });
  }

  function openAuth(mode) {
    if (!authModal) buildAuthModal();
    setAuthMode(mode || "login");
    authForm.reset();
    authModal.classList.add("open");
    authModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(function () { var f = authModal.querySelector("input:not([style*='none'])"); if (f) f.focus(); }, 150);
  }
  function closeAuth() {
    if (!authModal) return;
    authModal.classList.remove("open");
    authModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  window.vetOpenAuth = openAuth;

  /* ---------- footer ---------- */
  function renderFooter() {
    var slot = document.querySelector("[data-site-footer]");
    if (!slot) return;
    slot.innerHTML = '' +
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div class="footer-col footer-brand">' +
              '<a class="logo" href="index.html" style="font-size:18px">' +
                '<span class="logo-mark" style="width:30px;height:30px">' + IC.brandMark + '</span>Ветмир</a>' +
              '<p>Все ветклиники и зоомагазины города в одном месте. Первый регион — Екатеринбург.</p>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h4>Покупателям</h4>' +
              '<a href="catalog.html">Каталог</a>' +
              '<a href="index.html#map">Аптеки на карте</a>' +
              '<a href="index.html#how">Как забронировать</a>' +
              '<a href="index.html#faq">Вопросы и ответы</a>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h4>Партнёрам</h4>' +
              '<a href="pharmacy.html">Кабинет аптеки</a>' +
              '<a href="pharmacy-offer.html">Предложение для аптек</a>' +
              '<a href="mailto:maletskiy.designer@gmail.com">Связаться с нами</a>' +
            '</div>' +
            '<div class="footer-col">' +
              '<h4>Документы</h4>' +
              '<a href="documents/legal/offer.md">Оферта</a>' +
              '<a href="documents/legal/privacy-policy.md">Политика конфиденциальности</a>' +
              '<a href="documents/legal/personal-data-consent.md">Согласие на обработку данных</a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-note">' +
            '<span>© 2026 Ветмир · Демонстрационный прототип</span>' +
            '<span>Цены, остатки и рейтинги вымышлены. Адреса и названия аптек — из открытых источников.</span>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  /* ---------- init ---------- */
  function init() {
    renderHeader();
    initMega();
    updateCartBadge();
    updateFavBadge();
    renderFooter();
    S.subscribe(function () {
      updateCartBadge();
      updateFavBadge();
      renderAccountSlot();
    });
    // Делегированные обработчики для динамически появляющихся кнопок входа
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open-auth]");
      if (btn && !btn.closest("[data-account-slot]")) openAuth("login");
      var reg = e.target.closest("[data-open-register]");
      if (reg) openAuth("register");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
