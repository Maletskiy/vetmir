/* Страницы корзины и личного кабинета. */
(function () {
  "use strict";
  var S = window.VetStore;
  var params = new URLSearchParams(location.search);
  var pendingCheckout = false;

  var ICON_CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L20 7H6"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>';
  var ICON_PILL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/></svg>';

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
    "Новый": "Ожидает подтверждения",
    "Подтверждён": "Подтверждён",
    "Готов к выдаче": "Готов к выдаче",
    "Получен": "Получен",
    "Отменён": "Отменён"
  };
  var STATUS_CLASS = {
    "Новый": "status-new",
    "Подтверждён": "status-progress",
    "Готов к выдаче": "status-progress",
    "Получен": "status-done",
    "Отменён": "status-canceled"
  };

  /* ---------- CART ---------- */
  function renderCart() {
    var root = document.querySelector("[data-cart-root]");
    if (!root) return;
    var items = S.cartDetailed();

    if (!items.length) {
      root.innerHTML = '' +
        '<div class="empty-state">' +
          '<span class="empty-icon">' + ICON_CART + '</span>' +
          '<h2>Корзина пуста</h2>' +
          '<p>Найдите препарат или корм в каталоге — покажем, где есть в наличии.</p>' +
          '<a class="btn btn-primary" href="catalog.html">Перейти в каталог</a>' +
        '</div>';
      return;
    }

    var total = S.cartTotal();
    var count = S.cartCount();
    var user = S.getUser();

    root.innerHTML = '' +
      '<div class="cart-layout">' +
        '<div class="cart-items">' +
          items.map(function (it) {
            return '<div class="cart-item" data-cart-item="' + esc(it.id) + '">' +
              '<span class="cart-item-icon">' + (it.drug.image ? '<img src="' + it.drug.image + '" alt="' + esc(it.drug.name) + '">' : ICON_PILL) + '</span>' +
              '<div class="cart-item-main">' +
                '<a class="cart-item-name" href="product.html?id=' + encodeURIComponent(it.id) + '">' + esc(it.drug.name) + '</a>' +
                '<span class="cart-item-sub">' + esc(it.drug.substance) + '</span>' +
                '<span class="cart-item-clinic">' + (it.clinic ? esc(it.clinic.name) + ' · ' + esc(it.clinic.address) : "Аптека") + '</span>' +
              '</div>' +
              '<div class="qty" role="group" aria-label="Количество: ' + esc(it.drug.name) + '">' +
                '<button type="button" class="qty-btn" data-qty="-1" data-id="' + esc(it.id) + '" aria-label="Уменьшить количество">−</button>' +
                '<span class="qty-val">' + it.qty + '</span>' +
                '<button type="button" class="qty-btn" data-qty="1" data-id="' + esc(it.id) + '" aria-label="Увеличить количество">+</button>' +
              '</div>' +
              '<div class="cart-item-price">' +
                '<b>' + fmt(it.sum) + '</b>' +
                '<span>' + fmt(it.price) + ' за шт.</span>' +
              '</div>' +
              '<button type="button" class="cart-remove" data-remove="' + esc(it.id) + '" aria-label="Удалить ' + esc(it.drug.name) + ' из корзины">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>' +
              '</button>' +
            '</div>';
          }).join("") +
        '</div>' +
        '<aside class="cart-summary panel">' +
          '<h2>Итого</h2>' +
          '<div class="summary-row"><span>' + count + ' ' + plural(count, ["товар", "товара", "товаров"]) + '</span><b>' + fmt(total) + '</b></div>' +
          '<div class="summary-note">Оплата в аптеке при получении. Бронирование бесплатное.</div>' +
          '<button type="button" class="btn btn-primary btn-lg" style="width:100%" data-checkout>' +
            (user ? "Оформить заказ" : "Войти и оформить") +
          '</button>' +
          '<p class="summary-hint">Сервис не добавляет наценку к цене аптеки.</p>' +
        '</aside>' +
      '</div>';

    root.querySelectorAll("[data-qty]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var delta = Number(btn.getAttribute("data-qty"));
        var item = S.getCart().filter(function (i) { return i.id === id; })[0];
        if (item) S.setQty(id, item.qty + delta);
      });
    });
    root.querySelectorAll("[data-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.removeFromCart(btn.getAttribute("data-remove"));
        window.vetToast("Товар удалён из корзины");
      });
    });
    var checkout = root.querySelector("[data-checkout]");
    if (checkout) {
      checkout.addEventListener("click", function () {
        if (!S.getUser()) {
          pendingCheckout = true;
          window.vetOpenAuth("login");
          window.vetToast("Войдите, чтобы оформить заказ");
          return;
        }
        placeOrder();
      });
    }
  }

  function placeOrder() {
    var order = S.createOrder();
    if (!order) return;
    pendingCheckout = false;
    window.location.href = "account.html?tab=orders&new=" + encodeURIComponent(order.id);
  }

  /* ---------- ACCOUNT ---------- */
  var accountTab = params.get("tab") || "profile";

  function renderAccount() {
    var root = document.querySelector("[data-account-root]");
    if (!root) return;
    var user = S.getUser();

    if (!user) {
      root.innerHTML = '' +
        '<div class="empty-state auth-prompt">' +
          '<span class="empty-icon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>' +
          '</span>' +
          '<h2>Войдите в личный кабинет</h2>' +
          '<p>Здесь будут ваши заказы, брони и данные профиля.</p>' +
          '<div class="empty-actions">' +
            '<button type="button" class="btn btn-primary" data-open-auth>Войти</button>' +
            '<button type="button" class="btn btn-ghost" data-open-register>Зарегистрироваться</button>' +
          '</div>' +
        '</div>';
      return;
    }

    var orders = S.getOrders();
    var newOrder = params.get("new");

    root.innerHTML = '' +
      '<div class="page-title-row">' +
        '<h1>Личный кабинет</h1>' +
      '</div>' +
      '<div class="account-layout">' +
        '<aside class="account-side panel">' +
          '<div class="account-user">' +
            '<span class="account-avatar account-avatar-lg">' + esc(user.name.charAt(0).toUpperCase()) + '</span>' +
            '<div><strong>' + esc(user.name) + '</strong><span>' + esc(user.email).replace('@', '@<wbr>') + '</span></div>' +
          '</div>' +
          '<nav class="account-tabs" aria-label="Разделы кабинета">' +
            '<button type="button" class="account-tab' + (accountTab === "profile" ? " is-active" : "") + '" data-account-tab="profile">Профиль</button>' +
            '<button type="button" class="account-tab' + (accountTab === "orders" ? " is-active" : "") + '" data-account-tab="orders">Заказы' + (orders.length ? ' <span class="account-tab-count">' + orders.length + '</span>' : '') + '</button>' +
          '</nav>' +
          '<button type="button" class="btn btn-ghost btn-sm account-logout" data-logout>Выйти</button>' +
        '</aside>' +
        '<div class="account-content" data-account-content></div>' +
      '</div>';

    root.querySelectorAll("[data-account-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        accountTab = tab.getAttribute("data-account-tab");
        history.replaceState(null, "", "account.html" + (accountTab === "orders" ? "?tab=orders" : ""));
        renderAccount();
      });
    });
    root.querySelector("[data-logout]").addEventListener("click", function () {
      S.logout();
      window.vetToast("Вы вышли из аккаунта");
      renderAccount();
    });

    renderAccountContent(user, orders, newOrder);
  }

  function renderAccountContent(user, orders, newOrder) {
    var box = document.querySelector("[data-account-content]");
    if (!box) return;

    if (accountTab === "profile") {
      box.innerHTML = '' +
        '<div class="panel">' +
          '<h2 class="panel-title">Профиль</h2>' +
          '<dl class="profile-list">' +
            '<div><dt>Имя</dt><dd>' + esc(user.name) + '</dd></div>' +
            '<div><dt>Email</dt><dd>' + esc(user.email) + '</dd></div>' +
            '<div><dt>Город</dt><dd>Екатеринбург</dd></div>' +
          '</dl>' +
          '<p class="summary-hint">Это демо-профиль: данные хранятся только в вашем браузере.</p>' +
        '</div>' +
        '<div class="panel">' +
          '<h2 class="panel-title">Как это работает</h2>' +
          '<p class="muted-text">Брони и заказы приходят в аптеку, которая подтверждает наличие. Вы забираете товар и платите на месте.</p>' +
        '</div>';
      return;
    }

    if (!orders.length) {
      box.innerHTML = '' +
        '<div class="panel">' +
          '<h2 class="panel-title">Заказы</h2>' +
          '<div class="empty-state empty-inline">' +
            '<h3>Заказов пока нет</h3>' +
            '<p>Добавьте препарат или корм в корзину, и он появится здесь.</p>' +
            '<a class="btn btn-primary" href="catalog.html">Перейти в каталог</a>' +
          '</div>' +
        '</div>';
      return;
    }

    box.innerHTML = '<div class="orders">' + orders.map(function (o) {
      var isNew = newOrder && newOrder === o.id;
      return '<article class="order-card' + (isNew ? " is-new" : "") + '" data-order="' + esc(o.id) + '">' +
        '<header class="order-head">' +
          '<div>' +
            '<div class="order-id">Заказ ' + esc(o.id) + '</div>' +
            '<div class="order-date">' + esc(o.dateText) + '</div>' +
          '</div>' +
          '<span class="order-status ' + (STATUS_CLASS[o.status] || "") + '">' + esc(STATUS_LABEL[o.status] || o.status) + '</span>' +
        '</header>' +
        '<div class="order-items">' +
          o.items.map(function (it) {
            return '<div class="order-item">' +
              '<span class="order-item-name">' + esc(it.name) + ' × ' + it.qty + '</span>' +
              '<span class="order-item-clinic">' + esc(it.clinicName) + ' · ' + esc(it.clinicAddress) + '</span>' +
              '<span class="order-item-sum">' + fmt(it.price * it.qty) + '</span>' +
            '</div>';
          }).join("") +
        '</div>' +
        '<footer class="order-foot">' +
          '<div class="order-total">Итого: <b>' + fmt(o.total) + '</b></div>' +
          (o.status === "Новый" ? '<button type="button" class="btn btn-ghost btn-sm" data-order-cancel="' + esc(o.id) + '">Отменить заказ</button>' : '') +
          (o.status === "Готов к выдаче" ? '<span class="order-hint">Можно забирать из аптеки</span>' : '') +
        '</footer>' +
      '</article>';
    }).join("") + '</div>';

    box.querySelectorAll("[data-order-cancel]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.updateOrderStatus(btn.getAttribute("data-order-cancel"), "Отменён");
        window.vetToast("Заказ отменён");
      });
    });
  }

  function init() {
    renderCart();
    renderAccount();
    S.subscribe(function () {
      renderCart();
      renderAccount();
      if (pendingCheckout && S.getUser() && S.cartCount() > 0 && document.querySelector("[data-cart-page]")) {
        placeOrder();
      }
    });
    if (params.get("new")) {
      window.vetToast("Заказ оформлен", "success");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
