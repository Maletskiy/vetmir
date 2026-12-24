/* Демонстрационные данные прототипа.
   Адреса и названия аптек взяты из открытых источников (см. Ветагрегатор-список-точек-ЕКБ.md).
   Цены, остатки, рейтинги — вымышленные, для показа интерфейса. */

window.VET_DATA = {
  city: "Екатеринбург",
  updated: "сегодня, 09:40",

  districts: [
    "Все районы", "Центр", "Южный", "ЖБИ", "Уралмаш", "Эльмаш", "Ботанический"
  ],

  clinics: [
    { id: "c1",  name: "Заповедник",         type: "Зоомагазин · ветпрепараты", address: "ул. Белинского, 112а", district: "Южный",         hours: "09:00–21:00", x: 54,   y: 61,   rating: 4.6, coords: [56.817937, 60.619627] },
    { id: "c2",  name: "Ветаптека Инвет",      type: "Ветаптека",                 address: "ул. Белинского, 112а", district: "Южный",         hours: "09:30–20:00", x: 55.5, y: 61.5, rating: 4.5, coords: [56.817937, 60.619627] },
    { id: "c3",  name: "Клиника Неовит",       type: "Ветклиника · ветаптека",    address: "ул. Белинского, 112А", district: "Южный",         hours: "круглосуточно", x: 53.5, y: 61.8, rating: 4.7, coords: [56.817937, 60.619627] },
    { id: "c4",  name: "Зоодоктор",            type: "Сеть ветаптек",             address: "ул. Московская, 219",  district: "Центр",         hours: "круглосуточно", x: 46,   y: 58,   rating: 4.8, coords: [56.809556, 60.592561] },
    { id: "c5",  name: "Мир хвостатых",        type: "Зоомагазин",                address: "ул. 8 Марта, 149",     district: "Ботанический",  hours: "10:00–21:00", x: 58,   y: 55,   rating: 4.4, coords: [56.806905, 60.612324] },
    { id: "c6",  name: "ВетФарм",              type: "Зоомагазин · ветпрепараты", address: "ул. Чкалова, 239",     district: "ЖБИ",           hours: "10:00–21:00", x: 63,   y: 67,   rating: 4.5, coords: [56.78387, 60.541986] },
    { id: "c7",  name: "Верные друзья",        type: "Зоомагазин",                address: "ул. Сурикова, 24",     district: "Центр",         hours: "10:00–20:00", x: 49,   y: 48,   rating: 4.3, coords: [56.81334, 60.599208] },
    { id: "c8",  name: "Эфа",                  type: "Ветаптека",                 address: "ул. Бакинских Комиссаров, 95", district: "Эльмаш",       hours: "круглосуточно", x: 59,   y: 33,   rating: 4.6, coords: [56.902693, 60.58338] },
    { id: "c9",  name: "Ника",                 type: "Ветаптека",                 address: "ул. 8 Марта, 204/2",   district: "Южный",         hours: "круглосуточно", x: 62,   y: 62,   rating: 4.4, coords: [56.795973, 60.607158] },
    { id: "c10", name: "Доктор Айболит",       type: "Ветаптека",                 address: "ул. Родонитовая, 26",  district: "Ботанический",  hours: "09:00–20:00", x: 52,   y: 70,   rating: 4.2, coords: [56.790432, 60.625304] }
  ],

  drugs: [
    {
      id: "milbemaks", name: "Мильбемакс", category: "От гельминтов",
      substance: "мильбемицина оксим + празиквантел", form: "таблетки", pack: "2 шт.", recipe: false,
      description: "Антигельминтный препарат для кошек и собак. Эффективен против круглых и ленточных червей.",
      indications: ["Гельминтозы", "Профилактика заражения", "Перед вакцинацией"],
      analogs: ["Дронтал", "Празицид", "Каниквантел"],
      offers: [
        { clinicId: "c2", price: 690,  stock: 1 },
        { clinicId: "c6", price: 710,  stock: 2 },
        { clinicId: "c1", price: 720,  stock: 3 },
        { clinicId: "c3", price: 740,  stock: 5 },
        { clinicId: "c5", price: 760,  stock: 4 },
        { clinicId: "c4", price: 780,  stock: 2 }
      ]
    },
    {
      id: "stronghold", name: "Стронгхолд", category: "От блох и клещей",
      substance: "селамектин", form: "капли на холку", pack: "3 пипетки", recipe: true,
      description: "Препарат для защиты кошек и собак от блох, клещей и гельминтов.",
      indications: ["Блохи", "Клещи", "Профилактика дирофиляриоза"],
      analogs: ["Адвантейдж", "Фронтлайн", "Симпарика"],
      offers: [
        { clinicId: "c4", price: 1090, stock: 3 },
        { clinicId: "c1", price: 1150, stock: 2 },
        { clinicId: "c3", price: 1190, stock: 4 },
        { clinicId: "c8", price: 1240, stock: 1 }
      ]
    },
    {
      id: "apokvel", name: "Апоквел", category: "Дерматология",
      substance: "оклацитиниб", form: "таблетки", pack: "20 шт.", recipe: true,
      description: "Препарат для лечения аллергического дерматита у собак. Требует назначения врача.",
      indications: ["Атопический дерматит", "Аллергические реакции"],
      analogs: ["Преднизолон"],
      offers: [
        { clinicId: "c2", price: 1850, stock: 1 },
        { clinicId: "c9", price: 1890, stock: 2 },
        { clinicId: "c3", price: 1920, stock: 3 }
      ]
    },
    {
      id: "enroksil", name: "Энроксил", category: "Антибиотики",
      substance: "энрофлоксацин", form: "таблетки", pack: "10 шт.", recipe: true,
      description: "Антибактериальный препарат широкого спектра действия для кошек и собак.",
      indications: ["Инфекции кожи", "Инфекции мочевыводящих путей", "Респираторные инфекции"],
      analogs: ["Байтрил", "Синулокс"],
      offers: [
        { clinicId: "c6", price: 320, stock: 4 },
        { clinicId: "c4", price: 340, stock: 2 },
        { clinicId: "c8", price: 360, stock: 3 }
      ]
    },
    {
      id: "symparica", name: "Симпарика", category: "От блох и клещей",
      substance: "сароланер", form: "жевательные таблетки", pack: "3 шт.", recipe: false,
      description: "Таблетки от блох и клещей для собак. Действуют до 12 недель.",
      indications: ["Блохи", "Клещи", "Профилактика"],
      analogs: ["Бравекто", "Фронтлайн"],
      offers: [
        { clinicId: "c2", price: 790,  stock: 2 },
        { clinicId: "c6", price: 800,  stock: 3 },
        { clinicId: "c5", price: 820,  stock: 1 },
        { clinicId: "c1", price: 850,  stock: 4 },
        { clinicId: "c9", price: 860,  stock: 2 }
      ]
    },
    {
      id: "drontal", name: "Дронтал", category: "От гельминтов",
      substance: "пирантел + празиквантел", form: "таблетки", pack: "6 шт.", recipe: false,
      description: "Распространённый антигельминтик для кошек и собак.",
      indications: ["Гельминтозы", "Профилактика"],
      analogs: ["Мильбемакс", "Празицид"],
      offers: [
        { clinicId: "c6", price: 280, stock: 5 },
        { clinicId: "c1", price: 290, stock: 3 },
        { clinicId: "c3", price: 300, stock: 4 },
        { clinicId: "c2", price: 310, stock: 2 },
        { clinicId: "c7", price: 320, stock: 1 },
        { clinicId: "c5", price: 330, stock: 6 },
        { clinicId: "c8", price: 350, stock: 2 }
      ]
    },
    {
      id: "prazitsid", name: "Празицид", category: "От гельминтов",
      substance: "празиквантел + пирантел", form: "таблетки", pack: "6 шт.", recipe: false,
      description: "Антигельминтные таблетки для кошек и собак.",
      indications: ["Гельминтозы", "Профилактика"],
      analogs: ["Мильбемакс", "Дронтал"],
      offers: [
        { clinicId: "c5", price: 220, stock: 3 },
        { clinicId: "c9", price: 230, stock: 2 },
        { clinicId: "c1", price: 240, stock: 4 },
        { clinicId: "c7", price: 250, stock: 1 },
        { clinicId: "c3", price: 260, stock: 3 }
      ]
    },
    {
      id: "bravecto", name: "Бравекто", category: "От блох и клещей",
      substance: "флураланер", form: "жевательные таблетки", pack: "1 шт.", recipe: false,
      description: "Таблетки длительного действия от блох и клещей для собак.",
      indications: ["Блохи", "Клещи", "Профилактика"],
      analogs: ["Симпарика", "Нексгард"],
      offers: [
        { clinicId: "c4", price: 1950, stock: 1 },
        { clinicId: "c1", price: 2100, stock: 1 },
        { clinicId: "c9", price: 2200, stock: 2 }
      ]
    },
    {
      id: "gamavit", name: "Гамавит", category: "Иммунитет",
      substance: "плацента денатурированная + витамины", form: "раствор", pack: "10 мл", recipe: false,
      description: "Витаминно-аминокислотный комплекс для поддержки иммунитета.",
      indications: ["Иммунитет", "Развитие", "Восстановление после болезни"],
      analogs: ["Риботан", "Максидин"],
      offers: [
        { clinicId: "c5", price: 390, stock: 3 },
        { clinicId: "c2", price: 420, stock: 2 },
        { clinicId: "c3", price: 450, stock: 4 },
        { clinicId: "c8", price: 460, stock: 1 }
      ]
    },
    {
      id: "stopstress", name: "Стоп-стресс", category: "Успокоительные",
      substance: "экстракты трав", form: "капли", pack: "15 мл", recipe: false,
      description: "Успокоительные капли для кошек и собак при стрессе.",
      indications: ["Стресс", "Поездки", "Гиперактивность"],
      analogs: ["Кот Баюн", "Зоострес"],
      offers: [
        { clinicId: "c5", price: 460, stock: 2 },
        { clinicId: "c1", price: 480, stock: 3 },
        { clinicId: "c3", price: 520, stock: 1 }
      ]
    },
    {
      id: "fosprenil", name: "Фоспренил", category: "Иммунитет",
      substance: "фосфат полипренилов", form: "раствор для инъекций", pack: "10 мл", recipe: false,
      description: "Иммуномодулирующий препарат для кошек и собак.",
      indications: ["Иммунитет", "Инфекции", "Профилактика"],
      analogs: ["Риботан", "Гамавит"],
      offers: [
        { clinicId: "c4", price: 990, stock: 2 },
        { clinicId: "c8", price: 1020, stock: 1 }
      ]
    },
    {
      id: "frontline", name: "Фронтлайн", category: "От блох и клещей",
      substance: "фипронил", form: "спрей / капли", pack: "250 мл", recipe: false,
      description: "Средство для защиты от блох и клещей.",
      indications: ["Блохи", "Клещи"],
      analogs: ["Стронгхолд", "Адвантейдж"],
      offers: [
        { clinicId: "c6", price: 560, stock: 2 },
        { clinicId: "c7", price: 600, stock: 1 },
        { clinicId: "c1", price: 620, stock: 3 },
        { clinicId: "c5", price: 640, stock: 2 }
      ]
    }
  ]
};
