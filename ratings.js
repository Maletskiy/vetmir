/* Рейтинг товара на основе демо-отзывов и отзывов из localStorage. */
(function () {
  "use strict";
  var S = window.VetStore;
  function demo(id) { return (window.VET_REVIEWS || {})[id] || []; }
  function user(id) { return S ? S.getUserReviews(id) : []; }
  function list(id) { return demo(id).concat(user(id)); }
  function count(id) { return list(id).length; }
  function average(id) {
    var arr = list(id);
    if (!arr.length) return 0;
    var sum = arr.reduce(function (s, r) { return s + (Number(r.rating) || 0); }, 0);
    return Math.round((sum / arr.length) * 10) / 10;
  }
  function stars(rating) {
    var value = Math.max(0, Math.min(5, Number(rating) || 0));
    var width = (value / 5) * 100;
    return '<span class="vstars" aria-hidden="true"><span class="vstars-base">★★★★★</span><span class="vstars-fill" style="width:' + width.toFixed(1) + '%">★★★★★</span></span>';
  }
  window.VetRatings = { list: list, count: count, average: average, stars: stars };
})();
