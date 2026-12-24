/* Хранилище прототипа: корзина, пользователь, заказы. localStorage с запасным вариантом в памяти. */
(function () {
  "use strict";
  var KEYS = { cart: "vet_cart_v1", user: "vet_user_v1", orders: "vet_orders_v1", reviews: "vet_reviews_v1", favorites: "vet_favorites_v1", history: "vet_search_history_v1" };
  var memory = {};
  var listeners = [];

  function read(key) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return memory[key] ? JSON.parse(JSON.stringify(memory[key])) : null;
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    emit();
  }
  function emit() {
    try { window.dispatchEvent(new CustomEvent("vetstore:change")); } catch (e) {}
    for (var i = 0; i < listeners.length; i++) listeners[i]();
  }

  function data() { return window.VET_DATA; }
  function findDrug(id) {
    var arr = data().drugs;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function findClinic(id) {
    var arr = data().clinics;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }
  function minOffer(drug) {
    return drug.offers.reduce(function (a, b) { return b.price < a.price ? b : a; }, drug.offers[0]);
  }

  var Store = {
    /* ---- cart ---- */
    getCart: function () { return read(KEYS.cart) || []; },
    addToCart: function (drugId, qty) {
      qty = qty || 1;
      var drug = findDrug(drugId);
      if (!drug) return false;
      var offer = minOffer(drug);
      var cart = this.getCart();
      var existing = null;
      for (var i = 0; i < cart.length; i++) if (cart[i].id === drugId) existing = cart[i];
      if (existing) existing.qty += qty;
      else cart.push({ id: drugId, qty: qty, clinicId: offer.clinicId, price: offer.price });
      write(KEYS.cart, cart);
      return true;
    },
    removeFromCart: function (drugId) {
      var cart = this.getCart().filter(function (i) { return i.id !== drugId; });
      write(KEYS.cart, cart);
    },
    setQty: function (drugId, qty) {
      var cart = this.getCart();
      for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === drugId) {
          if (qty <= 0) { cart.splice(i, 1); break; }
          cart[i].qty = qty;
          break;
        }
      }
      write(KEYS.cart, cart);
    },
    clearCart: function () { write(KEYS.cart, []); },
    cartCount: function () {
      return this.getCart().reduce(function (s, i) { return s + i.qty; }, 0);
    },
    cartTotal: function () {
      return this.getCart().reduce(function (s, i) { return s + i.qty * i.price; }, 0);
    },
    cartDetailed: function () {
      var self = this;
      return this.getCart().map(function (i) {
        var d = findDrug(i.id), c = findClinic(i.clinicId);
        return {
          id: i.id, qty: i.qty, price: i.price,
          drug: d, clinic: c,
          sum: i.price * i.qty
        };
      }).filter(function (x) { return x.drug; });
    },

    /* ---- user ---- */
    getUser: function () { return read(KEYS.user); },
    login: function (email) {
      var user = { email: email, name: email.split("@")[0] };
      write(KEYS.user, user);
      return user;
    },
    register: function (name, email) {
      var user = { email: email, name: name };
      write(KEYS.user, user);
      return user;
    },
    logout: function () { write(KEYS.user, null); },

    /* ---- reviews ---- */
    getUserReviews: function (productId) {
      var all = read(KEYS.reviews) || {};
      return (all[productId] || []).slice();
    },
    addReview: function (productId, review) {
      var all = read(KEYS.reviews) || {};
      if (!all[productId]) all[productId] = [];
      all[productId].push(review);
      write(KEYS.reviews, all);
      return review;
    },

    /* ---- favorites ---- */
    getFavorites: function () { return read(KEYS.favorites) || []; },
    isFavorite: function (productId) { return this.getFavorites().indexOf(productId) !== -1; },
    toggleFavorite: function (productId) {
      var arr = this.getFavorites();
      var i = arr.indexOf(productId);
      if (i === -1) arr.push(productId);
      else arr.splice(i, 1);
      write(KEYS.favorites, arr);
      return i === -1;
    },

    /* ---- search history ---- */
    getSearchHistory: function () { return read(KEYS.history) || []; },
    addSearchHistory: function (query) {
      var q = String(query || "").trim();
      if (!q) return;
      var arr = this.getSearchHistory().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); });
      arr.unshift(q);
      write(KEYS.history, arr.slice(0, 8));
    },
    removeSearchHistory: function (query) {
      write(KEYS.history, this.getSearchHistory().filter(function (x) { return x !== query; }));
    },
    clearSearchHistory: function () { write(KEYS.history, []); },

    /* ---- orders ---- */
    getOrders: function () {
      var arr = read(KEYS.orders) || [];
      return arr.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    },
    createOrder: function () {
      var user = this.getUser();
      if (!user) return null;
      var items = this.getCart();
      if (!items.length) return null;
      var detailed = this.cartDetailed();
      var order = {
        id: "VR-" + String(Date.now()).slice(-6),
        createdAt: Date.now(),
        dateText: new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" }),
        user: user.email,
        items: detailed.map(function (x) {
          return {
            id: x.id, name: x.drug.name, price: x.price, qty: x.qty,
            clinicId: x.clinicId, clinicName: x.clinic ? x.clinic.name : "Аптека",
            clinicAddress: x.clinic ? x.clinic.address : ""
          };
        }),
        total: detailed.reduce(function (s, x) { return s + x.sum; }, 0),
        status: "Новый"
      };
      var arr = read(KEYS.orders) || [];
      arr.push(order);
      write(KEYS.cart, []);
      write(KEYS.orders, arr);
      return order;
    },
    addQuickOrder: function (drugId, clinicId, price, name, phone) {
      var drug = findDrug(drugId);
      var clinic = findClinic(clinicId);
      if (!drug || !clinic) return null;
      var currentUser = this.getUser();
      var order = {
        id: "VR-" + String(Date.now()).slice(-6),
        createdAt: Date.now(),
        dateText: new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" }),
        user: currentUser ? currentUser.email : (phone || name || "Гость"),
        contactName: name || "",
        contactPhone: phone || "",
        items: [{
          id: drug.id, name: drug.name, price: Number(price), qty: 1,
          clinicId: clinic.id, clinicName: clinic.name, clinicAddress: clinic.address
        }],
        total: Number(price),
        status: "Новый"
      };
      var arr = read(KEYS.orders) || [];
      arr.push(order);
      write(KEYS.orders, arr);
      return order;
    },
    addSampleOrder: function () {
      var arr = read(KEYS.orders) || [];
      var samples = [
        { id: "milbemaks", qty: 1, price: 690, clinicId: "c2" },
        { id: "food-cat", qty: 2, price: 1190, clinicId: "c6" }
      ];
      var items = samples.map(function (s) {
        var d = findDrug(s.id), c = findClinic(s.clinicId);
        if (!d) return null;
        return {
          id: s.id, name: d.name, price: s.price, qty: s.qty,
          clinicId: s.clinicId, clinicName: c ? c.name : "Аптека",
          clinicAddress: c ? c.address : ""
        };
      }).filter(Boolean);
      var order = {
        id: "VR-" + String(Date.now()).slice(-6),
        createdAt: Date.now(),
        dateText: new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "long", year: "numeric" }),
        user: "demo@example.com",
        items: items,
        total: items.reduce(function (s, i) { return s + i.price * i.qty; }, 0),
        status: "Новый"
      };
      arr.push(order);
      write(KEYS.orders, arr);
      return order;
    },
    updateOrderStatus: function (orderId, status) {
      var arr = read(KEYS.orders) || [];
      for (var i = 0; i < arr.length; i++) if (arr[i].id === orderId) arr[i].status = status;
      write(KEYS.orders, arr);
    },
    subscribe: function (fn) { listeners.push(fn); }
  };

  window.VetStore = Store;
  window.addEventListener("storage", function () { /* other tab changed storage */ });
})();
