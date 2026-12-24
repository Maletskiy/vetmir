/* Карточка товара: блоки как у Ютеки, Яндекс-карта с ценами и отзывы. */
(function () {
  "use strict";

  var D = window.VET_DATA;
  var S = window.VetStore;
  var REG = window.VET_REGISTRY || { products: {} };
  var DEMO_REVIEWS = window.VET_REVIEWS || {};
  var HISTORY = window.VET_PRICE_HISTORY || {};
  var R = window.VetRatings || { average: function () { return 0; }, count: function () { return 0; }, stars: function () { return ""; } };
  /* Ключ Яндекс Карт взят из другого проекта на этом компьютере.
     Для запуска на своём домене замените на собственный ключ Яндекс MapKit. */
  var YMAP_KEY = "66674ae5-ccec-4897-8204-f5e1cd13cef0";
  var params = new URLSearchParams(location.search);
  var root = document.querySelector("[data-product-page]");
  if (!root) return;

  var IC = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>'
  };

  function fmt(n) { return Number(n).toLocaleString("ru-RU") + "\u202F₽"; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function plural(n, forms) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }
  function prefersReduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function clinicById(id) {
    for (var i = 0; i < D.clinics.length; i++) if (D.clinics[i].id === id) return D.clinics[i];
    return null;
  }
  function drugById(id) {
    for (var i = 0; i < D.drugs.length; i++) if (D.drugs[i].id === id) return D.drugs[i];
    return null;
  }
  function minOffer(drug) {
    return drug.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, drug.offers[0]);
  }
  function shortOrg(s) {
    s = String(s || "").trim();
    var quoted = s.match(/"([^"]+)"/);
    if (quoted) {
      var name = quoted[1].trim();
      if (!/^(ОБЩЕСТВО|ООО|АО|ПАО|ФГУП|ФГБУ|ИП)/i.test(name)) return name;
    }
    return s.split(",")[0].replace(/"/g, "").trim();
  }

  var drug = drugById(params.get("id") || "") || D.drugs[0];
  var reg = REG.products[drug.id] || null;
  var inst = reg ? reg.instruction : null;
  var offers = drug.offers.slice().sort(function (a, b) { return a.price - b.price; });
  var closest = offers[0];
  var historyRange = 12;
  var state = {
    selectedClinicId: null,
    selectedGroupKey: null,
    reviewRating: 5,
    map: null,
    mapGroups: null,
    clinicToGroup: null,
    navObserver: null
  };

  /* ---------- reviews ---------- */
  function getReviews() {
    var demo = DEMO_REVIEWS[drug.id] || [];
    var own = S.getUserReviews(drug.id);
    return demo.concat(own);
  }
  function reviewsCount() { return getReviews().length; }
  function averageRating(reviews) {
    if (!reviews.length) return 0;
    var sum = reviews.reduce(function (s, r) { return s + (Number(r.rating) || 0); }, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }

  function ratingText(avg) { return avg.toFixed(1).replace(".", ","); }

  /* ---------- helpers ---------- */
  function cartLabel() {
    return S.getCart().some(function (i) { return i.id === drug.id; }) ? "В корзине" : "В корзину";
  }
  function releaseText() {
    if (inst && inst.release) return inst.release;
    return drug.recipe ? "По рецепту" : "Без рецепта";
  }
  function isPrescription() { return /по рецепту/i.test(releaseText()); }
  function releaseBadge() {
    if (!reg) return '<span class="badge badge-green">Свободная продажа</span>';
    return isPrescription()
      ? '<span class="badge badge-warn">Отпускается по рецепту</span>'
      : '<span class="badge badge-green">Без рецепта</span>';
  }
  function secHead(title, count, sub) {
    return '<div class="pp-sec-head">' +
      '<h2 class="pp-h2">' + esc(title) + (count !== undefined ? ' <span class="pp-count">' + count + "</span>" : "") + "</h2>" +
      (sub ? '<p class="pp-sub">' + sub + "</p>" : "") +
    "</div>";
  }
  function factHtml(label, value) {
    if (!value) return "";
    return '<div class="pp-fact"><dt>' + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>";
  }

  /* ---------- hero ---------- */
  function renderHero() {
    var el = document.querySelector("[data-product-hero]");
    if (!el) return;
    var reviews = getReviews();
    var avg = averageRating(reviews);
    var count = reviews.length;
    var rating = count
      ? '<a class="pp-rating" href="#pp-reviews">' + R.stars(avg) + '<span>' + ratingText(avg) + " · " + count + " " + plural(count, ["отзыв", "отзыва", "отзывов"]) + "</span></a>"
      : '<a class="pp-rating pp-rating-empty" href="#pp-reviews">Отзывов пока нет — оставьте первый</a>';

    el.innerHTML = "" +
      '<div class="pp-hero">' +
        '<div class="pp-hero-media">' +
          (drug.image ? '<img src="' + esc(drug.image) + '" alt="' + esc(drug.name) + '" width="360" height="360">' : "") +
        "</div>" +
        '<div class="pp-hero-info">' +
          '<div class="pp-hero-badges">' + releaseBadge() + '<span class="badge">' + esc(drug.category) + "</span></div>" +
          "<h1>" + esc(drug.name) + "</h1>" +
          '<p class="pp-hero-sub">' + esc(inst ? inst.inn : drug.substance) + " · " + esc(inst ? inst.form : drug.form) + "</p>" +
          rating +
          '<p class="pp-hero-desc">' + esc(drug.description) + "</p>" +
          '<div class="pp-hero-meta">' +
            '<a class="pp-hero-meta-item" href="#pp-pickup">' + IC.pin + " В наличии в " + offers.length + " " + plural(offers.length, ["аптеке", "аптеках", "аптеках"]) + "</a>" +
            '<span class="pp-hero-meta-item">' + IC.clock + " Бронь держится 24 часа</span>" +
          "</div>" +
        "</div>" +
      "</div>";

    var crumb = document.querySelector("[data-breadcrumb-current]");
    if (crumb) crumb.textContent = drug.name;
    document.title = drug.name + " — цены и наличие в аптеках Екатеринбурга | ВетРядом";
  }

  function renderSide() {
    var el = document.querySelector("[data-pp-side]");
    if (!el) return;
    var fav = S.isFavorite(drug.id);
    el.innerHTML = '<div class="pp-buy pp-buy-side">' +
      '<div class="pp-buy-head"><span>Цена от</span><span class="pp-buy-status">В наличии</span></div>' +
      '<div class="pp-buy-price">' + fmt(closest.price) + "</div>" +
      '<div class="pp-buy-meta">' + offers.length + " " + plural(offers.length, ["аптека", "аптеки", "аптек"]) + " · забрать сегодня</div>" +
      '<button type="button" class="btn btn-primary btn-lg pp-buy-cart' + (cartLabel() === "В корзине" ? " is-added" : "") + '" data-add-cart="' + drug.id + '">' + cartLabel() + "</button>" +
      '<button type="button" class="btn btn-ghost btn-lg pp-buy-book" data-book="' + closest.clinicId + '" data-price="' + closest.price + '">' + IC.check + " Забронировать сейчас</button>" +
      '<button type="button" class="btn btn-ghost pp-fav-btn' + (fav ? " is-active" : "") + '" data-fav="' + drug.id + '" aria-pressed="' + (fav ? "true" : "false") + '">' + IC.heart + ' <span data-fav-label>' + (fav ? "В избранном" : "В избранное") + "</span></button>" +
      '<p class="pp-buy-note">Оплата в аптеке при получении. Аптека подтвердит наличие и позвонит.</p>' +
      '<a class="pp-buy-link" href="#pp-pickup">Смотреть все аптеки на карте →</a>' +
    "</div>";
  }

  function renderSticky() {
    var el = document.querySelector("[data-pp-sticky]");
    if (!el) return;
    el.innerHTML = '<div class="pp-sticky-inner">' +
      '<div class="pp-sticky-price"><span>от</span><b>' + fmt(closest.price) + "</b></div>" +
      '<button type="button" class="btn btn-primary" data-add-cart="' + drug.id + '">' + cartLabel() + "</button>" +
    "</div>";
    document.body.classList.add("has-pp-sticky");
  }

  /* ---------- nav ---------- */
  function navItems() {
    var instLabel = reg ? "Инструкция" : "Характеристики";
    return [
      { href: "#pp-main", label: "Основное" },
      { href: "#pp-instruction", label: instLabel },
      { href: "#pp-certificates", label: "Сертификаты" },
      { href: "#pp-forms", label: "Формы выпуска" },
      { href: "#pp-related", label: "С этим берут" },
      { href: "#pp-prices", label: "Цены", count: offers.length },
      { href: "#pp-history", label: "История цены" },
      { href: "#pp-pickup", label: "Самовывоз", count: offers.length },
      { href: "#pp-reviews", label: "Отзывы", count: reviewsCount(), attr: "data-nav-reviews" }
    ];
  }
  function renderNav() {
    var el = document.querySelector("[data-product-nav]");
    if (!el) return;
    el.innerHTML = '<nav class="pp-nav" aria-label="Разделы товара">' +
      navItems().map(function (item) {
        var count = item.count !== undefined
          ? '<span class="pp-nav-count"' + (item.attr ? " " + item.attr : "") + ">" + item.count + "</span>"
          : "";
        return '<a class="pp-nav-link" href="' + item.href + '">' + esc(item.label) + count + "</a>";
      }).join("") +
    "</nav>";
  }
  function updateNavCounts() {
    var el = document.querySelector("[data-nav-reviews]");
    if (el) el.textContent = String(reviewsCount());
  }

  /* ---------- main section ---------- */
  function renderMain() {
    var el = document.querySelector("[data-pp-main]");
    if (!el) return;
    var facts = "";
    facts += factHtml("Категория", drug.category);
    facts += factHtml("Действующее вещество", inst ? inst.inn : drug.substance);
    facts += factHtml("Лекарственная форма", inst ? inst.form : drug.form);
    if (inst) facts += factHtml("Дозировка", inst.dosage);
    facts += factHtml("Условия отпуска", inst ? inst.release : "Свободная продажа");
    if (inst) {
      facts += factHtml("Производитель", shortOrg(inst.manufacturer));
      facts += factHtml("Регистрационный номер", inst.regNo);
      facts += factHtml("Срок годности", inst.shelfLife);
      facts += factHtml("Условия хранения", inst.storage);
      facts += factHtml("Количество в упаковке", inst.pack);
    }

    var indications = (drug.indications || []).length
      ? '<div class="pp-block-title">Показания</div><div class="pp-chips">' +
        drug.indications.map(function (i) { return '<span class="pp-chip">' + esc(i) + "</span>"; }).join("") + "</div>"
      : "";
    var analogs = (drug.analogs || []).length
      ? '<div class="pp-block-title">Аналоги</div><div class="pp-chips">' +
        drug.analogs.map(function (a) { return '<span class="pp-chip">' + esc(a) + "</span>"; }).join("") + "</div>"
      : "";

    el.innerHTML = secHead("Основное", undefined, "Главное о товаре и характеристики.") +
      '<div class="pp-main-grid">' +
        '<div class="pp-main-text">' +
          '<p class="pp-lead">' + esc(drug.description) + "</p>" +
          indications + analogs +
          (isPrescription() ? '<div class="pp-notice">Отпускается по рецепту ветеринарного врача. Аптека проверит рецепт при получении.</div>' : "") +
        "</div>" +
        '<dl class="pp-facts">' + facts + "</dl>" +
      "</div>";
  }

  /* ---------- instruction ---------- */
  function accHtml(title, text, open) {
    if (!text) return "";
    return '<div class="pp-acc' + (open ? " is-open" : "") + '">' +
      '<button type="button" class="pp-acc-btn" aria-expanded="' + (open ? "true" : "false") + '" data-acc>' +
        esc(title) + '<span class="pp-acc-icon" aria-hidden="true">+</span>' +
      "</button>" +
      '<div class="pp-acc-body"><div class="pp-acc-inner"><p>' + esc(text).replace(/\r?\n/g, "<br>") + "</p></div></div>" +
    "</div>";
  }
  function renderInstruction() {
    var el = document.querySelector("[data-pp-instruction]");
    if (!el) return;
    if (inst) {
      var body =
        accHtml("Состав", inst.composition, true) +
        accHtml("Показания к применению", inst.indications) +
        accHtml("Противопоказания", inst.contraindications) +
        accHtml("Побочные действия", inst.sideEffects) +
        accHtml("Способ применения и дозы", "Схему применения и дозы смотрите в инструкции производителя. Перед применением проконсультируйтесь с ветеринарным врачом.") +
        accHtml("Условия хранения", inst.storage) +
        accHtml("Срок годности", inst.shelfLife) +
        accHtml("Условия отпуска", inst.release) +
        accHtml("Производитель", inst.manufacturer) +
        accHtml("Держатель регистрационного удостоверения", inst.holder) +
        accHtml("Количество в упаковке", inst.pack) +
        accHtml("Фармакотерапевтическая группа", inst.atc);
      el.innerHTML = secHead("Инструкция", undefined, "Данные из государственного реестра Россельхознадзора, актуальны на " + esc(REG.source ? REG.source.date : "03.12.2026") + ".") +
        '<div class="pp-acc-list">' + body + "</div>" +
        '<p class="pp-note">Источник: <a class="pp-inline-link" href="' + esc(REG.source ? REG.source.url : "#") + '" target="_blank" rel="noopener">' + esc(REG.source ? REG.source.title : "реестр Россельхознадзора") + "</a>. В реестре нет дозировок и схем применения, поэтому они не приводятся.</p>";
    } else {
      el.innerHTML = secHead("Характеристики", undefined, "Состав и параметры товара.") +
        '<dl class="pp-facts pp-facts-wide">' +
          factHtml("Категория", drug.category) +
          factHtml("Состав или материал", drug.substance) +
          factHtml("Форма выпуска", drug.form) +
          factHtml("Условия отпуска", "Свободная продажа") +
          ((drug.indications || []).length ? factHtml("Назначение", drug.indications.join(", ")) : "") +
          ((drug.analogs || []).length ? factHtml("Аналоги", drug.analogs.join(", ")) : "") +
        "</dl>" +
        '<p class="pp-note">Товар не является лекарственным препаратом, инструкция по применению не требуется.</p>';
      var accs = el.querySelectorAll("[data-acc]");
      accs.forEach(function (b) {
        b.addEventListener("click", function () {
          var item = b.closest(".pp-acc");
          var open = item.classList.toggle("is-open");
          b.setAttribute("aria-expanded", open ? "true" : "false");
        });
      });
    }
  }

  function bindAccordions() {
    document.querySelectorAll("[data-acc]").forEach(function (btn) {
      if (btn.getAttribute("data-acc-bound")) return;
      btn.setAttribute("data-acc-bound", "1");
      btn.addEventListener("click", function () {
        var item = btn.closest(".pp-acc");
        var open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  /* ---------- certificates ---------- */
  function renderCertificates() {
    var el = document.querySelector("[data-pp-certificates]");
    if (!el) return;
    if (inst) {
      el.innerHTML = secHead("Сертификаты", undefined, "Документы, подтверждающие регистрацию препарата.") +
        '<div class="pp-certs">' +
          '<div class="pp-cert">' +
            '<div class="pp-cert-icon">' + IC.doc + "</div>" +
            '<div class="pp-cert-body">' +
              '<span class="pp-cert-type">Регистрационное удостоверение</span>' +
              "<strong>" + esc(inst.regNo) + "</strong>" +
              '<span class="pp-cert-meta">Дата регистрации: ' + esc(inst.regDate || "—") + " · Россельхознадзор</span>" +
              '<span class="pp-cert-meta">' + esc(inst.name) + "</span>" +
            "</div>" +
          "</div>" +
          '<a class="pp-cert pp-cert-link" href="' + esc(REG.source ? REG.source.url : "#") + '" target="_blank" rel="noopener">' +
            '<div class="pp-cert-icon">' + IC.doc + "</div>" +
            '<div class="pp-cert-body">' +
              '<span class="pp-cert-type">Проверка документа</span>' +
              "<strong>Государственный реестр</strong>" +
              '<span class="pp-cert-meta">Открыть запись на сайте Россельхознадзора →</span>' +
            "</div>" +
          "</a>" +
        "</div>" +
        '<p class="pp-note">Скан документа предоставит аптека при получении заказа.</p>';
    } else {
      el.innerHTML = secHead("Сертификаты", undefined, "Документы поставщика на товар.") +
        '<div class="pp-certs">' +
          '<div class="pp-cert">' +
            '<div class="pp-cert-icon">' + IC.doc + "</div>" +
            '<div class="pp-cert-body">' +
              '<span class="pp-cert-type">Сертификат соответствия</span>' +
              "<strong>Запрашивается у аптеки</strong>" +
              '<span class="pp-cert-meta">Сведения о документах поставщика появятся после подключения прайса.</span>' +
              '<button type="button" class="btn btn-ghost btn-sm pp-cert-btn" data-request-doc>Запросить документ</button>' +
            "</div>" +
          "</div>" +
        "</div>";
    }
  }

  /* ---------- forms ---------- */
  function renderForms() {
    var el = document.querySelector("[data-pp-forms]");
    if (!el) return;
    var forms = reg && reg.forms && reg.forms.length ? reg.forms : [{
      name: drug.name, form: drug.form, dosage: drug.substance, regNo: "", current: true
    }];
    el.innerHTML = secHead("Формы выпуска", undefined, reg ? "Зарегистрированные формы и дозировки." : "Фасовка и форма товара.") +
      '<div class="pp-forms">' +
        forms.map(function (f) {
          var meta = [f.dosage, f.form].filter(Boolean).map(esc).join(" · ");
          return '<div class="pp-form' + (f.current ? " is-current" : "") + '">' +
            '<div class="pp-form-main"><strong>' + esc(f.name) + "</strong>" + (meta ? "<span>" + meta + "</span>" : "") + "</div>" +
            (f.regNo ? '<span class="pp-form-reg">РУ ' + esc(f.regNo) + "</span>" : "") +
            (f.current ? '<span class="pp-form-badge">На этой странице</span>' : "") +
          "</div>";
        }).join("") +
      "</div>" +
      (forms.length > 1 ? '<p class="pp-note">Другие формы выпуска есть в реестре, их наличие уточняйте в аптеках.</p>' : "");
  }

  /* ---------- related ---------- */
  function card(d) {
    var min = minOffer(d);
    var added = S.getCart().some(function (i) { return i.id === d.id; });
    var fav = S.isFavorite(d.id);
    var rCount = R.count(d.id);
    var rAvg = R.average(d.id);
    var ratingHtml = rCount
      ? '<div class="drug-rating">' + R.stars(rAvg) + '<b>' + String(rAvg).replace(".", ",") + '</b><span>' + rCount + ' ' + plural(rCount, ["отзыв", "отзыва", "отзывов"]) + '</span></div>'
      : "";
    return '<article class="drug-card">' +
      '<button type="button" class="card-fav' + (fav ? " is-active" : "") + '" data-fav="' + d.id + '" aria-label="' + (fav ? "Убрать из избранного" : "Добавить в избранное") + ': ' + esc(d.name) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + IC.heart + '</button>' +
      '<a class="drug-card-link" href="product.html?id=' + encodeURIComponent(d.id) + '">' +
        '<div class="drug-media">' +
          (d.image ? '<img src="' + esc(d.image) + '" alt="' + esc(d.name) + '" width="240" height="160">' : "") +
        "</div>" +
        '<div class="drug-card-top"><span class="drug-tag">' + esc(d.category) + "</span></div>" +
        "<div><h3>" + esc(d.name) + '</h3><div class="sub">' + esc(d.substance) + "</div>" + ratingHtml + "</div>" +
      "</a>" +
      '<div class="drug-card-foot">' +
        '<div class="drug-card-price"><span class="from">от</span> <b>' + fmt(min.price) + "</b>" +
          "<small>" + d.offers.length + " " + plural(d.offers.length, ["аптека", "аптеки", "аптек"]) + "</small></div>" +
        '<button type="button" class="btn btn-soft btn-sm card-cart' + (added ? " is-added" : "") + '" data-add-cart="' + d.id + '">' + (added ? "В корзине" : "В корзину") + "</button>" +
      "</div>" +
    "</article>";
  }
  function relatedItems() {
    var chosen = [];
    function add(d) {
      if (!d || d.id === drug.id || chosen.length >= 4) return;
      if (chosen.some(function (x) { return x.id === d.id; })) return;
      chosen.push(d);
    }
    (drug.analogs || []).forEach(function (name) {
      add(D.drugs.filter(function (d) { return d.name === name; })[0]);
    });
    D.drugs.filter(function (d) { return d.category === drug.category; }).forEach(add);
    ["Корма", "Зоотовары", "Уход", "Аксессуары"].forEach(function (cat) {
      if (chosen.length < 4) D.drugs.filter(function (d) { return d.category === cat; }).forEach(add);
    });
    D.drugs.forEach(add);
    return chosen.slice(0, 4);
  }
  function renderRelated() {
    var el = document.querySelector("[data-pp-related]");
    if (!el) return;
    el.innerHTML = secHead("С этим берут", undefined, "Подобрано по действующему веществу и категории.") +
      '<div class="drug-grid">' + relatedItems().map(card).join("") + "</div>";
  }

  /* ---------- prices ---------- */
  function renderPrices() {
    var el = document.querySelector("[data-pp-prices]");
    if (!el) return;
    var avg = Math.round(offers.reduce(function (s, o) { return s + o.price; }, 0) / offers.length);
    var max = offers[offers.length - 1].price;
    el.innerHTML = secHead("Цены", offers.length, "Сравните цены и наличие в аптеках Екатеринбурга.") +
      '<div class="pp-price-summary">' +
        '<div><span>Минимальная</span><b>' + fmt(closest.price) + "</b></div>" +
        '<div><span>Средняя</span><b>' + fmt(avg) + "</b></div>" +
        '<div><span>Максимальная</span><b>' + fmt(max) + "</b></div>" +
      "</div>" +
      '<div class="pp-price-list">' +
        offers.map(function (o) {
          var c = clinicById(o.clinicId);
          var low = o.stock <= 1;
          return '<div class="pp-price-row">' +
            '<div class="pp-price-clinic"><strong>' + esc(c.name) + "</strong><span>" + esc(c.address) + " · " + esc(c.district) + "</span></div>" +
            '<div class="pp-price-hours"><span class="pp-price-stock' + (low ? " low" : "") + '">' + (low ? "Осталось " : "В наличии ") + o.stock + " шт.</span><span>" + esc(c.hours) + "</span></div>" +
            '<div class="pp-price-value">' + fmt(o.price) + "</div>" +
            '<button type="button" class="btn btn-primary btn-sm" data-book="' + o.clinicId + '" data-price="' + o.price + '">Забронировать</button>' +
          "</div>";
        }).join("") +
      "</div>";
  }

  /* ---------- price history ---------- */
  function niceStep(raw) {
    if (!raw || raw <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var f = raw / p;
    var nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return nf * p;
  }
  function renderHistory() {
    var el = document.querySelector("[data-pp-history]");
    if (!el) return;
    var hist = HISTORY[drug.id];
    if (!hist || !hist.points || !hist.points.length) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = secHead("История стоимости", undefined, "Средняя цена в аптеках за 12 месяцев. Демо-данные.") +
      '<div class="pp-history">' +
        '<div class="pp-history-head">' +
          '<div class="pp-history-kpis" data-chart-stats></div>' +
          '<div class="pp-history-ranges" role="group" aria-label="Период">' +
            '<button type="button" class="pp-range-btn' + (historyRange === 6 ? " is-active" : "") + '" data-history-range="6">6 месяцев</button>' +
            '<button type="button" class="pp-range-btn' + (historyRange === 12 ? " is-active" : "") + '" data-history-range="12">12 месяцев</button>' +
          "</div>" +
        "</div>" +
        '<div class="pp-chart-wrap" data-chart-wrap>' +
          '<svg class="pp-chart" data-chart role="img"></svg>' +
          '<div class="pp-chart-tip" data-chart-tip hidden></div>' +
        "</div>" +
      "</div>";
    bindHistory();
    drawHistory();
  }
  function bindHistory() {
    document.querySelectorAll("[data-history-range]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        historyRange = Number(btn.getAttribute("data-history-range")) || 12;
        document.querySelectorAll("[data-history-range]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        drawHistory();
      });
    });
  }
  function drawHistory() {
    var hist = HISTORY[drug.id];
    var wrap = document.querySelector("[data-chart-wrap]");
    var svg = document.querySelector("[data-chart]");
    var stats = document.querySelector("[data-chart-stats]");
    if (!hist || !wrap || !svg) return;
    var all = hist.points || [];
    var points = all.slice(-historyRange);
    if (!points.length) return;

    var width = Math.max(300, Math.round(wrap.clientWidth || 720));
    var height = width < 520 ? 250 : 280;
    var left = width < 520 ? 52 : 64, right = 16, top = 20, bottom = 34;
    var plotW = width - left - right, plotH = height - top - bottom;
    var values = points.map(function (p) { return p.price; });
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min;
    var step = niceStep(span > 0 ? span / 4 : Math.max(1, max * 0.1));
    var yMin = Math.max(0, Math.floor(min / step) * step);
    var yMax = Math.ceil(max / step) * step;
    if (yMax === yMin) yMax = yMin + step * 4;
    var xStep = points.length > 1 ? plotW / (points.length - 1) : 0;
    function x(i) { return left + xStep * i; }
    function y(v) { return top + plotH - ((v - yMin) / (yMax - yMin)) * plotH; }

    var labelStep = width < 480 ? 3 : (width < 760 ? 2 : 1);
    var grid = "";
    var ticks = "";
    for (var v = yMin; v <= yMax + step * 0.001; v += step) {
      var yy = y(v);
      grid += '<line class="pp-chart-grid" x1="' + left + '" y1="' + yy.toFixed(1) + '" x2="' + (left + plotW) + '" y2="' + yy.toFixed(1) + '" />';
      ticks += '<text class="pp-chart-label" x="' + (left - 10) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end">' + Math.round(v) + "</text>";
    }
    var xLabels = "";
    points.forEach(function (p, i) {
      if (i % labelStep !== 0 && i !== points.length - 1) return;
      xLabels += '<text class="pp-chart-label" x="' + x(i).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle">' + esc(p.label) + "</text>";
    });
    var line = points.map(function (p, i) {
      return (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(p.price).toFixed(1);
    }).join(" ");
    var baseY = (top + plotH).toFixed(1);
    var area = line + " L" + x(points.length - 1).toFixed(1) + " " + baseY + " L" + x(0).toFixed(1) + " " + baseY + " Z";
    var dots = points.map(function (p, i) {
      return '<circle class="pp-chart-dot' + (i === points.length - 1 ? " is-last" : "") + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.price).toFixed(1) + '" r="' + (i === points.length - 1 ? 4.5 : 3) + '" />';
    }).join("");

    var first = points[0].price, last = points[points.length - 1].price;
    var diff = first ? ((last - first) / first) * 100 : 0;
    var sign = diff > 0 ? "+" : diff < 0 ? "−" : "";
    var percent = Math.abs(diff).toFixed(1).replace(".", ",") + "%";
    var changeClass = diff < 0 ? " is-down" : diff > 0 ? " is-up" : "";
    if (stats) {
      stats.innerHTML =
        '<div><span>Сейчас</span><b>' + fmt(last) + "</b></div>" +
        '<div><span>Минимум</span><b>' + fmt(min) + "</b></div>" +
        '<div><span>Максимум</span><b>' + fmt(max) + "</b></div>" +
        '<div><span>Изменение</span><b class="' + changeClass + '">' + sign + percent + "</b></div>";
    }

    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("aria-label", "График средней цены с " + (points[0].month || points[0].label) + " по " + (points[points.length - 1].month || points[points.length - 1].label) + ": от " + min + " до " + max + " рублей");
    svg.innerHTML =
      '<defs><linearGradient id="ppHistGrad" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#0E5A45" stop-opacity="0.16"/>' +
        '<stop offset="100%" stop-color="#0E5A45" stop-opacity="0.01"/>' +
      "</linearGradient></defs>" +
      grid + ticks +
      '<path class="pp-chart-area" d="' + area + '" fill="url(#ppHistGrad)" />' +
      '<path class="pp-chart-line" d="' + line + '" />' +
      dots + xLabels +
      '<line class="pp-chart-cross" data-chart-cross x1="0" x2="0" y1="' + top + '" y2="' + (top + plotH) + '" />' +
      '<circle class="pp-chart-active" data-chart-active r="5" cx="0" cy="0" />' +
      '<rect class="pp-chart-hit" x="' + left + '" y="' + top + '" width="' + plotW + '" height="' + plotH + '" fill="transparent" />';

    var cross = svg.querySelector("[data-chart-cross]");
    var active = svg.querySelector("[data-chart-active]");
    var tip = wrap.querySelector("[data-chart-tip]");
    function hideTip() {
      if (tip) tip.hidden = true;
      if (cross) cross.classList.remove("is-visible");
      if (active) active.classList.remove("is-visible");
    }
    function showTip(clientX) {
      var rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      var rel = (clientX - rect.left) / rect.width;
      if (rel < 0 || rel > 1) { hideTip(); return; }
      var px = rel * width;
      var index = 0;
      if (points.length > 1) index = Math.round((px - left) / xStep);
      index = Math.max(0, Math.min(points.length - 1, index));
      var p = points[index];
      var pxPos = x(index), pyPos = y(p.price);
      if (cross) { cross.setAttribute("x1", pxPos); cross.setAttribute("x2", pxPos); cross.classList.add("is-visible"); }
      if (active) { active.setAttribute("cx", pxPos); active.setAttribute("cy", pyPos); active.classList.add("is-visible"); }
      if (tip) {
        tip.innerHTML = "<strong>" + esc(p.month) + " " + hist.year + "</strong><span>" + fmt(p.price) + "</span>";
        var tipX = (pxPos / width) * rect.width;
        var tipY = (pyPos / height) * rect.height;
        tip.style.left = Math.max(64, Math.min(rect.width - 64, tipX)) + "px";
        tip.style.top = Math.max(38, tipY) + "px";
        tip.hidden = false;
      }
    }
    svg.addEventListener("pointermove", function (e) { showTip(e.clientX); });
    svg.addEventListener("pointerdown", function (e) { showTip(e.clientX); });
    svg.addEventListener("pointerleave", hideTip);
  }

  /* ---------- pickup & map ---------- */
  function buildGroups() {
    var groups = {};
    offers.forEach(function (o) {
      var c = clinicById(o.clinicId);
      if (!c || !c.coords) return;
      var key = c.coords[0] + "," + c.coords[1];
      if (!groups[key]) {
        groups[key] = { key: key, coords: c.coords, address: c.address, offers: [] };
      }
      groups[key].offers.push(o);
    });
    return groups;
  }
  function groupCardHtml(group, focusClinicId) {
    return '<button type="button" class="pp-map-close" data-map-close aria-label="Закрыть">×</button>' +
      '<div class="pp-map-card-head">' +
        "<strong>" + (group.offers.length > 1
          ? group.offers.length + " " + plural(group.offers.length, ["аптека", "аптеки", "аптек"]) + " по адресу"
          : "Аптека") + "</strong>" +
        "<span>" + esc(group.address) + "</span>" +
      "</div>" +
      '<div class="pp-map-offers">' +
        group.offers.map(function (o) {
          var c = clinicById(o.clinicId);
          return '<div class="pp-map-offer' + (focusClinicId === o.clinicId ? " is-selected" : "") + '">' +
            '<div class="pp-map-offer-main"><strong>' + esc(c.name) + "</strong><span>" + esc(c.hours) + " · " + esc(c.address) + "</span></div>" +
            '<div class="pp-map-offer-side"><b>' + fmt(o.price) + "</b>" +
              '<button type="button" class="btn btn-primary btn-sm" data-book="' + o.clinicId + '" data-price="' + o.price + '">Забронировать</button></div>' +
          "</div>";
        }).join("") +
      "</div>";
  }
  function renderPickup() {
    var el = document.querySelector("[data-pp-pickup]");
    if (!el) return;
    state.mapGroups = buildGroups();
    state.clinicToGroup = {};
    Object.keys(state.mapGroups).forEach(function (key) {
      state.mapGroups[key].offers.forEach(function (o) { state.clinicToGroup[o.clinicId] = key; });
    });

    el.innerHTML = secHead("Самовывоз из " + offers.length + " " + plural(offers.length, ["аптеки", "аптек", "аптек"]), undefined,
      "Забронируйте на сайте и заберите в аптеке. Оплата при получении, бронь держится 24 часа.") +
      '<div class="pp-pickup-grid">' +
        '<div class="pp-map-wrap">' +
          '<div class="pp-map" data-ymap aria-label="Карта аптек с ценами"></div>' +
          '<div class="pp-map-hint" data-map-hint>Нажмите на метку с ценой, чтобы выбрать аптеку</div>' +
          '<div class="pp-map-card" data-map-card hidden></div>' +
        "</div>" +
        '<div class="pp-pickup-list" data-pickup-list>' +
          offers.map(function (o) {
            var c = clinicById(o.clinicId);
            return '<div class="pp-pickup-item" data-pickup="' + o.clinicId + '" tabindex="0" role="button" aria-label="' + esc(c.name + ", " + c.address + ", " + fmt(o.price)) + '">' +
              '<div class="pp-pickup-main"><strong>' + esc(c.name) + "</strong><span>" + esc(c.address) + "</span>" +
                '<span class="pp-pickup-hours">' + esc(c.hours) + " · " + esc(c.district) + "</span></div>" +
              '<div class="pp-pickup-side"><b>' + fmt(o.price) + '</b><button type="button" class="btn btn-primary btn-sm" data-book="' + o.clinicId + '" data-price="' + o.price + '">Забронировать</button></div>' +
            "</div>";
          }).join("") +
        "</div>" +
      "</div>";
  }
  function hideMapCard() {
    var card = document.querySelector("[data-map-card]");
    if (card) { card.hidden = true; card.innerHTML = ""; }
    var hint = document.querySelector("[data-map-hint]");
    if (hint) hint.hidden = false;
    document.querySelectorAll("[data-pickup]").forEach(function (item) { item.classList.remove("is-active"); });
    state.selectedGroupKey = null;
  }
  function openGroup(key, focusClinicId) {
    var group = state.mapGroups && state.mapGroups[key];
    if (!group) return;
    state.selectedGroupKey = key;
    state.selectedClinicId = focusClinicId || (group.offers[0] && group.offers[0].clinicId);
    var card = document.querySelector("[data-map-card]");
    if (card) {
      card.innerHTML = groupCardHtml(group, focusClinicId);
      card.hidden = false;
    }
    var hint = document.querySelector("[data-map-hint]");
    if (hint) hint.hidden = true;
    document.querySelectorAll("[data-pickup]").forEach(function (item) {
      var id = item.getAttribute("data-pickup");
      item.classList.toggle("is-active", group.offers.some(function (o) { return o.clinicId === id; }));
    });
    if (state.map && group.coords) {
      var zoom = Math.max(state.map.getZoom(), 13);
      if (prefersReduced()) state.map.setCenter(group.coords, zoom);
      else state.map.setCenter(group.coords, zoom, { duration: 250 });
    }
  }
  function bindPickup() {
    document.querySelectorAll("[data-pickup]").forEach(function (item) {
      function activate() {
        var clinicId = item.getAttribute("data-pickup");
        var key = state.clinicToGroup && state.clinicToGroup[clinicId];
        if (key) openGroup(key, clinicId);
      }
      item.addEventListener("click", function (e) {
        if (e.target.closest("[data-book]")) return;
        activate();
      });
      item.addEventListener("keydown", function (e) {
        if (e.target.closest("[data-book]")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }
  function loadYmaps(cb) {
    if (window.ymaps && window.ymaps.ready) { cb(true); return; }
    if (window.__vetYmapsQueue) { window.__vetYmapsQueue.push(cb); return; }
    window.__vetYmapsQueue = [cb];
    var s = document.createElement("script");
    s.src = "https://api-maps.yandex.ru/2.1/?apikey=" + encodeURIComponent(YMAP_KEY) + "&lang=ru_RU";
    s.async = true;
    s.onload = function () {
      var q = window.__vetYmapsQueue || [];
      window.__vetYmapsQueue = null;
      q.forEach(function (fn) { try { fn(true); } catch (e) {} });
    };
    s.onerror = function () {
      var q = window.__vetYmapsQueue || [];
      window.__vetYmapsQueue = null;
      q.forEach(function (fn) { try { fn(false); } catch (e) {} });
    };
    document.head.appendChild(s);
  }
  function initPickupMap() {
    var box = document.querySelector("[data-ymap]");
    if (!box) return;
    var groups = state.mapGroups || {};
    if (!Object.keys(groups).length) {
      box.innerHTML = '<div class="pp-map-fallback">Нет аптек с наличием в Екатеринбурге.</div>';
      return;
    }
    loadYmaps(function (ok) {
      if (!ok || !window.ymaps || !window.ymaps.ready) {
        box.innerHTML = '<div class="pp-map-fallback">Карта недоступна без интернета. Адреса аптек и цены — в списке рядом.</div>';
        return;
      }
      drawMap(box, groups);
    });
  }
  function drawMap(box, groups) {
    window.ymaps.ready(function () {
      if (!document.body.contains(box)) return;
      var map = new window.ymaps.Map(box, {
        center: [56.838011, 60.597465],
        zoom: 11,
        controls: ["zoomControl"]
      });
      state.map = map;

      var pillLayout = window.ymaps.templateLayoutFactory.createClass(
        '<div class="ymap-pill">{{ properties.label }}</div>'
      );

      var points = [];
      Object.keys(groups).forEach(function (key) {
        var group = groups[key];
        if (!group.coords) return;
        var min = group.offers.reduce(function (a, b) { return b.price < a.price ? b : a; });
        var label = (group.offers.length > 1 ? "от " : "") + fmt(min.price);
        var placemark = new window.ymaps.Placemark(group.coords, { label: label, groupKey: key }, {
          iconLayout: pillLayout,
          iconShape: { type: "Rectangle", coordinates: [[-70, -44], [70, 0]] },
          zIndex: 200
        });
        placemark.events.add("click", function () {
          openGroup(key);
        });
        map.geoObjects.add(placemark);
        points.push(group.coords);
      });

      if (points.length > 1) {
        if (prefersReduced()) map.setBounds(map.geoObjects.getBounds(), { checkZoomRange: true, zoomMargin: 45 });
        else map.setBounds(map.geoObjects.getBounds(), { checkZoomRange: true, zoomMargin: 45, duration: 300 });
      } else if (points.length === 1) {
        map.setCenter(points[0], 14);
      }
    });
  }

  /* ---------- reviews section ---------- */
  function reviewHtml(r) {
    var initial = String(r.name || "Г").trim().charAt(0).toUpperCase() || "Г";
    return '<article class="pp-review">' +
      '<div class="pp-review-head">' +
        '<span class="pp-review-avatar" aria-hidden="true">' + esc(initial) + "</span>" +
        '<div class="pp-review-author"><strong>' + esc(r.name) + "</strong><span>" + esc(r.date || "") + "</span></div>" +
        '<span class="pp-review-stars" aria-label="Оценка ' + esc(r.rating) + ' из 5">' + R.stars(r.rating) + "</span>" +
      "</div>" +
      "<p>" + esc(r.text) + "</p>" +
      (r.user ? '<span class="pp-review-own">Ваш отзыв</span>' : "") +
    "</article>";
  }
  function reviewFormHtml() {
    var stars = "";
    for (var i = 1; i <= 5; i++) {
      stars += '<button type="button" class="pp-rate-star is-on" data-rate="' + i + '" aria-label="' + i + ' из 5" aria-pressed="true">★</button>';
    }
    return '<form class="pp-review-form" data-review-form novalidate>' +
      "<h3>Оставить отзыв</h3>" +
      '<div class="pp-rate" role="radiogroup" aria-label="Оценка">' + stars + "</div>" +
      '<div class="field"><label for="rv-name">Имя</label>' +
        '<input id="rv-name" name="name" type="text" maxlength="60" placeholder="Как вас зовут" required>' +
        '<div class="error-msg">Укажите имя</div></div>' +
      '<div class="field"><label for="rv-text">Отзыв</label>' +
        '<textarea id="rv-text" name="text" rows="3" maxlength="1000" placeholder="Расскажите, как вам препарат" required></textarea>' +
        '<div class="error-msg">Напишите хотя бы пару предложений</div></div>' +
      '<button type="submit" class="btn btn-primary">Отправить отзыв</button>' +
    "</form>";
  }
  function renderReviews() {
    var el = document.querySelector("[data-pp-reviews]");
    if (!el) return;
    var reviews = getReviews();
    var avg = averageRating(reviews);
    var html = secHead("Отзывы", reviews.length, "Что говорят покупатели.");
    if (reviews.length) {
      html += '<div class="pp-reviews-summary">' +
        '<div class="pp-reviews-avg">' + ratingText(avg) + "</div>" +
        '<div class="pp-reviews-meta">' + R.stars(avg) +
          "<span>" + reviews.length + " " + plural(reviews.length, ["отзыв", "отзыва", "отзывов"]) + "</span></div>" +
      "</div>" +
      '<p class="pp-reviews-note">Демонстрационные отзывы для прототипа. Ваши отзывы сохраняются в этом браузере.</p>' +
      '<div class="pp-reviews-list">' + reviews.map(reviewHtml).join("") + "</div>";
    } else {
      html += '<div class="pp-empty">Пока нет отзывов. Расскажите, как вам препарат.</div>';
    }
    html += reviewFormHtml();
    el.innerHTML = html;
    bindReviewForm();
  }
  function bindReviewForm() {
    var form = document.querySelector("[data-review-form]");
    if (!form) return;
    var stars = form.querySelectorAll("[data-rate]");
    function paintStars() {
      stars.forEach(function (b) {
        var n = Number(b.getAttribute("data-rate"));
        b.classList.toggle("is-on", n <= state.reviewRating);
        b.setAttribute("aria-pressed", n <= state.reviewRating ? "true" : "false");
      });
    }
    paintStars();
    stars.forEach(function (b) {
      b.addEventListener("click", function () {
        state.reviewRating = Number(b.getAttribute("data-rate"));
        paintStars();
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameEl = form.elements.name;
      var textEl = form.elements.text;
      var nameField = nameEl.closest(".field");
      var textField = textEl.closest(".field");
      var nameOk = nameEl.value.trim().length >= 2;
      var textOk = textEl.value.trim().length >= 10;
      nameField.classList.toggle("error", !nameOk);
      textField.classList.toggle("error", !textOk);
      nameEl.setAttribute("aria-invalid", nameOk ? "false" : "true");
      textEl.setAttribute("aria-invalid", textOk ? "false" : "true");
      if (!nameOk || !textOk) {
        (nameOk ? textEl : nameEl).focus();
        return;
      }
      S.addReview(drug.id, {
        name: nameEl.value.trim(),
        rating: state.reviewRating,
        date: new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" }),
        text: textEl.value.trim(),
        user: true
      });
      window.vetToast("Спасибо! Отзыв добавлен", "success");
      renderReviews();
      renderHero();
      updateNavCounts();
    });
  }

  /* ---------- modal ---------- */
  var backdrop = document.querySelector("[data-modal]");
  var modalBody = document.querySelector("[data-modal-body]");

  function openBooking(clinicId, price) {
    if (!backdrop || !modalBody) return;
    var c = clinicById(clinicId) || clinicById(closest.clinicId);
    if (!c) return;
    var p = Number(price) || closest.price;
    modalBody.innerHTML = "" +
      '<div class="modal-head">' +
        "<h2>Бронирование</h2>" +
        '<button type="button" class="modal-close" data-modal-close aria-label="Закрыть">' + IC.close + "</button>" +
      "</div>" +
      '<div class="modal-summary">' +
        "<strong>" + esc(drug.name) + "</strong>" +
        "<span>" + esc(c.name) + " · " + esc(c.address) + "</span>" +
        '<div class="row"><span>Цена в аптеке</span><b>' + fmt(p) + "</b></div>" +
      "</div>" +
      '<form data-booking-form novalidate>' +
        '<div class="field">' +
          '<label for="bk-name">Ваше имя</label>' +
          '<input id="bk-name" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" required>' +
          '<div class="error-msg">Укажите имя</div>' +
        "</div>" +
        '<div class="field">' +
          '<label for="bk-phone">Телефон</label>' +
          '<input id="bk-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7 900 000-00-00" required>' +
          '<div class="hint">Аптека позвонит, чтобы подтвердить бронь.</div>' +
          '<div class="error-msg">Укажите телефон для связи</div>' +
        "</div>" +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-ghost" data-modal-close>Отмена</button>' +
          '<button type="submit" class="btn btn-primary">Забронировать</button>' +
        "</div>" +
      "</form>";

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var first = modalBody.querySelector("input");
    if (first) setTimeout(function () { first.focus(); }, 120);

    var form = modalBody.querySelector("[data-booking-form]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name, phone = form.elements.phone;
      var ok = true;
      ok = setError(name, name.value.trim().length >= 2) && ok;
      ok = setError(phone, phone.value.trim().length >= 5) && ok;
      if (!ok) return;
      var order = S.addQuickOrder(drug.id, c.id, p, name.value.trim(), phone.value.trim());
      if (!order) return;
      modalBody.innerHTML = "" +
        '<div class="modal-head">' +
          "<h2>Бронирование</h2>" +
          '<button type="button" class="modal-close" data-modal-close aria-label="Закрыть">' + IC.close + "</button>" +
        "</div>" +
        '<div class="modal-success">' +
          '<div class="ok">' + IC.check + "</div>" +
          "<h3>Бронь " + esc(order.id) + " отправлена</h3>" +
          "<p>" + esc(c.name) + " подтвердит наличие в течение 15 минут и позвонит по номеру " + esc(phone.value.trim()) + ".</p>" +
          '<button type="button" class="btn btn-primary" style="margin-top:20px" data-modal-close>Понятно</button>' +
        "</div>";
    });
  }
  function setError(input, valid) {
    var fieldEl = input.closest(".field");
    fieldEl.classList.toggle("error", !valid);
    input.setAttribute("aria-invalid", valid ? "false" : "true");
    return valid;
  }
  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ---------- offsets and nav observer ---------- */
  function syncOffsets() {
    var header = document.querySelector(".site-header");
    var nav = document.querySelector(".pp-nav");
    var h = header ? header.getBoundingClientRect().height : 0;
    var nh = nav ? nav.getBoundingClientRect().height : 0;
    document.documentElement.style.setProperty("--header-h", Math.round(h) + "px");
    document.documentElement.style.setProperty("--pp-offset", Math.round(h + nh + 16) + "px");
  }
  function setupNavObserver() {
    if (!("IntersectionObserver" in window)) return;
    if (state.navObserver) state.navObserver.disconnect();
    var links = Array.prototype.slice.call(document.querySelectorAll(".pp-nav-link"));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    var offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--pp-offset"), 10) || 170;
    state.navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === id;
          a.classList.toggle("is-active", on);
          if (on) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-" + offset + "px 0px -62% 0px", threshold: 0 });
    sections.forEach(function (s) { if (s) state.navObserver.observe(s); });
  }

  /* ---------- init ---------- */
  function bindGlobalEvents() {
    document.addEventListener("click", function (e) {
      var book = e.target.closest("[data-book]");
      if (book) {
        openBooking(book.getAttribute("data-book"), Number(book.getAttribute("data-price")));
        return;
      }
      if (e.target.closest("[data-modal-close]")) { closeModal(); return; }
      if (backdrop && e.target === backdrop) { closeModal(); return; }
      if (e.target.closest("[data-map-close]")) { hideMapCard(); return; }
      if (e.target.closest("[data-request-doc]")) {
        window.vetToast("Запрос отправлен аптеке. Документ пришлют вместе с заказом.", "success");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) closeModal();
    });
  }

  function init() {
    renderHero();
    renderSide();
    renderSticky();
    renderNav();
    renderMain();
    renderInstruction();
    renderCertificates();
    renderForms();
    renderRelated();
    renderPrices();
    renderHistory();
    renderPickup();
    renderReviews();
    bindAccordions();
    bindPickup();
    initPickupMap();
    bindGlobalEvents();
    syncOffsets();
    setupNavObserver();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { syncOffsets(); });
    }
    window.addEventListener("resize", function () {
      syncOffsets();
      drawHistory();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
