/* Кабинет аптеки: брони, прайс, настройки. */
(function () {
  "use strict";
  var S = window.VetStore;
  var D = window.VET_DATA;

  var IC = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3h16v-3"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>'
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
  var STATUS_LABEL = {
    "Новый": "Новая бронь",
    "Подтверждён": "Подтверждена",
    "Готов к выдаче": "Готова к выдаче",
    "Получен": "Выдана",
    "Отменён": "Отменена"
  };
  var STATUS_CLASS = {
    "Новый": "status-new",
    "Подтверждён": "status-progress",
    "Готов к выдаче": "status-progress",
    "Получен": "status-done",
    "Отменён": "status-canceled"
  };

  var tab = "overview";

  function orders() { return S.getOrders(); }
  function newCount() { return orders().filter(function (o) { return o.status === "Новый"; }).length; }
  function inProgressCount() { return orders().filter(function (o) { return o.status === "Подтверждён" || o.status === "Готов к выдаче"; }).length; }
  function doneCount() { return orders().filter(function (o) { return o.status === "Получен"; }).length; }

  function renderNav() {
    document.querySelectorAll("[data-ph-tab]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-ph-tab") === tab);
      btn.setAttribute("aria-current", btn.getAttribute("data-ph-tab") === tab ? "page" : "false");
    });
    var count = document.querySelector("[data-ph-count]");
    if (count) {
      var n = newCount();
      count.textContent = n ? String(n) : "";
      count.hidden = !n;
    }
  }

  function orderActions(o) {
    var html = "";
    if (o.status === "Новый") {
      html = '<button type="button" class="btn btn-primary btn-sm" data-ph-status="Подтверждён" data-ph-order="' + esc(o.id) + '">Подтвердить</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-ph-status="Отменён" data-ph-order="' + esc(o.id) + '">Отклонить</button>';
    } else if (o.status === "Подтверждён") {
      html = '<button type="button" class="btn btn-primary btn-sm" data-ph-status="Готов к выдаче" data-ph-order="' + esc(o.id) + '">Готов к выдаче</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-ph-status="Отменён" data-ph-order="' + esc(o.id) + '">Отменить</button>';
    } else if (o.status === "Готов к выдаче") {
      html = '<button type="button" class="btn btn-primary btn-sm" data-ph-status="Получен" data-ph-order="' + esc(o.id) + '">Выдан</button>';
    }
    return html;
  }

  function bookingCard(o) {
    return '<article class="ph-booking">' +
      '<header class="ph-booking-head">' +
        '<div><div class="order-id">Заказ ' + esc(o.id) + '</div>' +
        '<div class="order-date">' + esc(o.dateText) + ' · ' + esc(o.user) + '</div></div>' +
        '<span class="order-status ' + (STATUS_CLASS[o.status] || "") + '">' + esc(STATUS_LABEL[o.status] || o.status) + '</span>' +
      '</header>' +
      '<div class="ph-booking-items">' +
        o.items.map(function (it) {
          return '<div class="ph-booking-item"><span>' + esc(it.name) + ' × ' + it.qty + '</span><b>' + fmt(it.price * it.qty) + '</b></div>';
        }).join("") +
      '</div>' +
      '<footer class="ph-booking-foot">' +
        '<div class="order-total">Итого: <b>' + fmt(o.total) + '</b></div>' +
        '<div class="ph-booking-actions">' + orderActions(o) + '</div>' +
      '</footer>' +
    '</article>';
  }

  function panelOverview() {
    var list = orders().slice(0, 4);
    return '' +
      '<div class="ph-head">' +
        '<div><h1>Обзор</h1><p class="ph-sub">Сводка по броням и прайсу на сегодня</p></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-ph-add-sample>Тестовая бронь</button>' +
      '</div>' +
      '<div class="ph-stats">' +
        '<div class="ph-stat"><b>' + newCount() + '</b><span>новых броней</span></div>' +
        '<div class="ph-stat"><b>' + inProgressCount() + '</b><span>в работе</span></div>' +
        '<div class="ph-stat"><b>' + doneCount() + '</b><span>выдано</span></div>' +
        '<div class="ph-stat"><b>' + D.drugs.length + '</b><span>позиций в прайсе</span></div>' +
      '</div>' +
      '<section class="ph-panel">' +
        '<div class="ph-panel-head"><h2>Последние брони</h2>' +
          (list.length ? '<button type="button" class="section-link" data-ph-goto="bookings">Все брони →</button>' : '') +
        '</div>' +
        (list.length
          ? '<div class="ph-bookings">' + list.map(bookingCard).join("") + '</div>'
          : '<div class="ph-empty">' +
              '<p>Пока нет броней. Оформите заказ на сайте или создайте тестовую бронь, чтобы посмотреть, как это работает.</p>' +
              '<button type="button" class="btn btn-primary btn-sm" data-ph-add-sample>Создать тестовую бронь</button>' +
            '</div>') +
      '</section>';
  }

  function panelBookings() {
    var list = orders();
    return '' +
      '<div class="ph-head">' +
        '<div><h1>Брони</h1><p class="ph-sub">Подтверждайте наличие и отмечайте готовность к выдаче</p></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-ph-add-sample>Тестовая бронь</button>' +
      '</div>' +
      '<section class="ph-panel">' +
        (list.length
          ? '<div class="ph-bookings">' + list.map(bookingCard).join("") + '</div>'
          : '<div class="ph-empty"><p>Броней пока нет. Когда покупатель оформит заказ на сайте, он появится здесь.</p>' +
            '<button type="button" class="btn btn-primary btn-sm" data-ph-add-sample>Создать тестовую бронь</button></div>') +
      '</section>';
  }

  function panelPrice() {
    var rows = D.drugs.map(function (d, i) {
      var min = d.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, d.offers[0]);
      return '<tr>' +
        '<td class="ph-td-name">' + esc(d.name) + '<small>' + esc(d.substance) + '</small></td>' +
        '<td><input class="ph-input" type="number" min="0" step="10" value="' + min.price + '" data-price-price="' + i + '" aria-label="Цена: ' + esc(d.name) + '"></td>' +
        '<td><input class="ph-input" type="number" min="0" step="1" value="' + min.stock + '" data-price-stock="' + i + '" aria-label="Остаток: ' + esc(d.name) + '"></td>' +
      '</tr>';
    }).join("");
    return '' +
      '<div class="ph-head"><div><h1>Прайс</h1><p class="ph-sub">Цены и остатки, которые видят покупатели</p></div></div>' +
      '<section class="ph-panel">' +
        '<div class="ph-upload-row">' +
          '<label class="ph-upload" for="ph-file">' +
            '<span class="ph-upload-icon">' + IC.upload + '</span>' +
            '<span><strong>Загрузить прайс</strong><small>CSV или XLSX · обновим остатки автоматически</small></span>' +
            '<input id="ph-file" type="file" accept=".csv,.xlsx,.xls" class="sr-only" data-ph-file>' +
          '</label>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-ph-template>' + IC.doc + ' Скачать шаблон CSV</button>' +
        '</div>' +
        '<div class="ph-file-note" data-ph-file-note></div>' +
        '<div class="ph-table-wrap">' +
          '<table class="ph-table">' +
            '<thead><tr><th>Товар</th><th>Цена, ₽</th><th>Остаток, шт.</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="ph-panel-foot">' +
          '<span class="ph-hint">Демо: изменения сохраняются до перезагрузки страницы.</span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-ph-save-price>Сохранить прайс</button>' +
        '</div>' +
      '</section>';
  }

  function panelSettings() {
    return '' +
      '<div class="ph-head"><div><h1>Настройки</h1><p class="ph-sub">Как аптека работает с сервисом</p></div></div>' +
      '<section class="ph-panel ph-settings">' +
        '<div class="ph-field-row">' +
          '<div class="field"><label for="ph-hours">Режим работы</label><input id="ph-hours" type="text" value="09:00–21:00" data-ph-setting></div>' +
          '<div class="field"><label for="ph-phone">Телефон</label><input id="ph-phone" type="tel" value="+7 (343) 000-00-00" data-ph-setting></div>' +
        '</div>' +
        '<div class="field"><label for="ph-notify">Куда присылать уведомления</label><input id="ph-notify" type="email" value="apteka@example.com" data-ph-setting></div>' +
        '<label class="ph-check"><input type="checkbox" checked> Присылать уведомление о новой брони</label>' +
        '<label class="ph-check"><input type="checkbox" checked> Напоминать о брони, которую не забрали сутки</label>' +
        '<div class="ph-panel-foot">' +
          '<span class="ph-hint">Демо-настройки: сохраняются только в этой сессии.</span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-ph-save-settings>Сохранить</button>' +
        '</div>' +
      '</section>';
  }

  function render() {
    var root = document.querySelector("[data-ph-root]");
    if (!root) return;
    root.innerHTML = tab === "overview" ? panelOverview()
      : tab === "bookings" ? panelBookings()
      : tab === "price" ? panelPrice()
      : panelSettings();
    renderNav();
    bind();
  }

  function bind() {
    document.querySelectorAll("[data-ph-status]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.updateOrderStatus(btn.getAttribute("data-ph-order"), btn.getAttribute("data-ph-status"));
        window.vetToast("Статус брони обновлён", "success");
      });
    });
    document.querySelectorAll("[data-ph-add-sample]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.addSampleOrder();
        window.vetToast("Тестовая бронь создана", "success");
      });
    });
    document.querySelectorAll("[data-ph-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () { tab = btn.getAttribute("data-ph-goto"); render(); });
    });
    var savePrice = document.querySelector("[data-ph-save-price]");
    if (savePrice) {
      savePrice.addEventListener("click", function () {
        var prices = document.querySelectorAll("[data-price-price]");
        var stocks = document.querySelectorAll("[data-price-stock]");
        var changed = 0;
        D.drugs.forEach(function (d, i) {
          var min = d.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, d.offers[0]);
          var p = Number(prices[i].value), s = Number(stocks[i].value);
          if (p > 0 && p !== min.price) { min.price = p; changed++; }
          if (s >= 0 && s !== min.stock) { min.stock = s; changed++; }
        });
        window.vetToast(changed ? "Прайс обновлён: " + changed + " " + plural(changed, ["изменение", "изменения", "изменений"]) : "Изменений нет", "success");
      });
    }
    var file = document.querySelector("[data-ph-file]");
    if (file) {
      file.addEventListener("change", function () {
        if (!file.files || !file.files.length) return;
        var note = document.querySelector("[data-ph-file-note]");
        if (note) note.textContent = "Файл «" + file.files[0].name + "» принят. В демо-режиме прайс не пересчитывается.";
        window.vetToast("Файл принят", "success");
      });
    }
    var tpl = document.querySelector("[data-ph-template]");
    if (tpl) {
      tpl.addEventListener("click", function () {
        var rows = ["товар;цена;остаток"].concat(D.drugs.map(function (d) {
          var min = d.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, d.offers[0]);
          return d.name + ";" + min.price + ";" + min.stock;
        }));
        var blob = new Blob(["\ufeff" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "шаблон-прайса-ветрядом.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      });
    }
    var saveSettings = document.querySelector("[data-ph-save-settings]");
    if (saveSettings) {
      saveSettings.addEventListener("click", function () {
        window.vetToast("Настройки сохранены", "success");
      });
    }
  }

  document.querySelectorAll("[data-ph-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      tab = btn.getAttribute("data-ph-tab");
      render();
    });
  });

  if (!window.vetToast) {
    window.vetToast = function (message, kind) {
      var root = document.querySelector("[data-toasts]");
      if (!root) {
        root = document.createElement("div");
        root.className = "toasts";
        root.setAttribute("data-toasts", "");
        root.setAttribute("aria-live", "polite");
        document.body.appendChild(root);
      }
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
  }
  render();
  S.subscribe(function () {
    if (tab === "overview" || tab === "bookings") render();
    else renderNav();
  });
})();
