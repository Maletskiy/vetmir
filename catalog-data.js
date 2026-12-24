/* Дополнительные товары и структура каталога.
   Названия реальные, цены и остатки — демонстрационные. */
(function () {
  var D = window.VET_DATA;

  D.drugs.push(
    {
      id: "renal", name: "Royal Canin Renal", category: "Лечебные корма",
      substance: "лечебная диета при МКБ", form: "сухой корм, 2 кг", recipe: false,
      description: "Лечебный корм для кошек с хронической болезнью почек. Поддерживает работу почек и снижает нагрузку на них.",
      indications: ["Хроническая болезнь почек", "Мочекаменная болезнь", "После перенесённых операций"],
      analogs: ["Purina Pro Plan EN", "Hill's k/d"],
      offers: [
        { clinicId: "c6", price: 2290, stock: 2 },
        { clinicId: "c5", price: 2390, stock: 3 },
        { clinicId: "c1", price: 2450, stock: 4 },
        { clinicId: "c10", price: 2500, stock: 1 }
      ]
    },
    {
      id: "proplan", name: "Purina Pro Plan EN", category: "Лечебные корма",
      substance: "лечебная диета при расстройствах пищеварения", form: "влажный корм, 85 г", recipe: false,
      description: "Лечебный влажный корм для кошек при расстройствах пищеварения. Поддерживает работу желудочно-кишечного тракта.",
      indications: ["Расстройства пищеварения", "Восстановление после болезни"],
      analogs: ["Royal Canin Gastrointestinal", "Hill's i/d"],
      offers: [
        { clinicId: "c6", price: 189, stock: 4 },
        { clinicId: "c1", price: 199, stock: 3 },
        { clinicId: "c4", price: 215, stock: 2 }
      ]
    },
    {
      id: "food-cat", name: "Корм для кошек сухой", category: "Корма",
      substance: "полнорационный корм", form: "2 кг", recipe: false,
      description: "Полнорационный сухой корм для взрослых кошек. Подходит для ежедневного рациона.",
      indications: ["Ежедневный рацион"],
      analogs: ["Влажный корм для кошек"],
      offers: [
        { clinicId: "c6", price: 1190, stock: 6 },
        { clinicId: "c1", price: 1240, stock: 5 },
        { clinicId: "c5", price: 1290, stock: 4 },
        { clinicId: "c7", price: 1350, stock: 3 }
      ]
    },
    {
      id: "litter", name: "Наполнитель комкующийся", category: "Зоотовары",
      substance: "бентонит", form: "5,3 л", recipe: false,
      description: "Комкующийся наполнитель для кошачьего туалета. Хорошо удерживает запах и не пылит.",
      indications: ["Для кошачьего туалета"],
      analogs: ["Наполнитель силикагелевый"],
      offers: [
        { clinicId: "c6", price: 460, stock: 7 },
        { clinicId: "c1", price: 490, stock: 5 },
        { clinicId: "c7", price: 500, stock: 4 },
        { clinicId: "c5", price: 520, stock: 6 }
      ]
    },
    {
      id: "shampoo", name: "Шампунь для кошек", category: "Уход",
      substance: "восстанавливающий", form: "220 мл", recipe: false,
      description: "Шампунь деликатно очищает шерсть и кожу, помогает восстановить шерсть после стрижки и купания.",
      indications: ["Уход за шерстью", "Гигиена"],
      analogs: ["Шампунь для собак"],
      offers: [
        { clinicId: "c5", price: 590, stock: 4 },
        { clinicId: "c6", price: 620, stock: 3 },
        { clinicId: "c1", price: 650, stock: 2 }
      ]
    },
    {
      id: "collar", name: "Ошейник от блох", category: "От блох и клещей",
      substance: "инсектицидный", form: "ошейник", pack: "1 шт.", recipe: false,
      description: "Ошейник защищает питомца от блох и клещей. Срок действия — до 4 месяцев.",
      indications: ["Блохи", "Клещи", "Профилактика"],
      analogs: ["Капли от блох", "Симпарика"],
      offers: [
        { clinicId: "c6", price: 350, stock: 5 },
        { clinicId: "c1", price: 380, stock: 4 },
        { clinicId: "c7", price: 400, stock: 3 },
        { clinicId: "c5", price: 420, stock: 2 }
      ]
    },
    {
      id: "toy", name: "Игрушка для кошек", category: "Аксессуары",
      substance: "плюш, мяч", form: "1 шт.", recipe: false,
      description: "Плюшевый мяч со звуком для активных игр. Не содержит мелких деталей.",
      indications: ["Игры", "Активность"],
      analogs: ["Игрушка с кошачьей мятой"],
      offers: [
        { clinicId: "c5", price: 250, stock: 8 },
        { clinicId: "c7", price: 280, stock: 5 }
      ]
    },
    {
      id: "carrier", name: "Переноска для кошек", category: "Аксессуары",
      substance: "пластик", form: "до 6 кг", recipe: false,
      description: "Пластиковая переноска для кошек. Есть вентиляция и надёжный замок.",
      indications: ["Перевозка", "Поездки"],
      analogs: ["Сумка-переноска"],
      offers: [
        { clinicId: "c6", price: 1790, stock: 2 },
        { clinicId: "c1", price: 1890, stock: 1 },
        { clinicId: "c5", price: 1990, stock: 1 }
      ]
    }
  );

  D.catalog = [
    {
      slug: "vet", title: "Ветаптека", desc: "Препараты и обработки",
      cats: ["От гельминтов", "От блох и клещей", "Дерматология", "Антибиотики", "Иммунитет", "Успокоительные"],
      groups: [
        { title: "Защита от паразитов", items: ["От блох и клещей", "От гельминтов"] },
        { title: "Лечение", items: ["Антибиотики", "Дерматология"] },
        { title: "Поддержка", items: ["Иммунитет", "Успокоительные"] }
      ]
    },
    {
      slug: "vetfood", title: "Лечебные корма", desc: "Диеты по назначению врача",
      cats: ["Лечебные корма"],
      groups: [
        { title: "По назначению", items: ["Лечебные корма"] }
      ]
    },
    {
      slug: "food", title: "Корма и лакомства", desc: "Ежедневный рацион",
      cats: ["Корма"],
      groups: [
        { title: "Для кошек", items: ["Корма"] }
      ]
    },
    {
      slug: "goods", title: "Зоотовары", desc: "Туалеты, наполнители, уход",
      cats: ["Зоотовары"],
      groups: [
        { title: "Для кошачьего туалета", items: ["Зоотовары"] }
      ]
    },
    {
      slug: "care", title: "Уход и гигиена", desc: "Шампуни и груминг",
      cats: ["Уход"],
      groups: [
        { title: "Забота о шерсти", items: ["Уход"] }
      ]
    },
    {
      slug: "accessories", title: "Аксессуары", desc: "Игрушки, переноски, миски",
      cats: ["Аксессуары"],
      groups: [
        { title: "Для игр и поездок", items: ["Аксессуары"] }
      ]
    }
  ];

  D.banners = [
    {
      tone: "green", badge: "Реклама",
      title: "Лечебные корма при мочекаменной болезни",
      text: "Подборка диет для кошек и собак. Цены — от 2 050 ₽.",
      cta: "Смотреть лечебные корма", href: "catalog.html?cat=vetfood"
    },
    {
      tone: "orange", badge: "Реклама",
      title: "Симпарика: защита от блох и клещей",
      text: "Таблетки для собак, действуют до 12 недель. В наличии в 5 аптеках.",
      cta: "Найти в аптеках", href: "product.html?id=symparica"
    },
    {
      tone: "blue", badge: "Реклама",
      title: "Вакцинация и осмотр рядом",
      text: "Выберите ветклинику на карте и запишитесь на приём.",
      cta: "Открыть карту", href: "index.html#map"
    },
    {
      tone: "dark", badge: "Реклама",
      title: "Подключите ветаптеку к ВетРядом",
      text: "Бесплатная витрина и брони. Клиенты увидят наличие и цену.",
      cta: "Стать партнёром", href: "pharmacy.html"
    }
  ];

  /* Фото товаров: локальные файлы в images/products.
     Источники: открытые карточки товаров Eapteka и 4lapy (демонстрационное использование). */
  D.drugs.forEach(function (d) {
    d.image = "images/products/" + d.id + ".webp";
  });

  /* Поиск: популярные запросы и витрина рекомендаций с рекламным местом. */
  D.popularQueries = [
    "Мильбемакс", "Стронгхолд", "Апоквел", "капли от блох",
    "корм для кошек", "ошейник", "наполнитель", "иммунитет"
  ];
  D.searchRecommendations = ["milbemaks", "stronghold", "apokvel", "renal"];
  D.searchAd = "renal";
})();
