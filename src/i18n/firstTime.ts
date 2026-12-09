import type { EveningKind } from "../data/visit";
import type { RuleIconId } from "../pages/RuleIcon";
import type { Translations } from "./lang";

type Step = { title: string; text: string };
/** A club rule card: a short headline over the rule itself. */
type Rule = { icon: RuleIconId; title: string; text: string };
/** `school`: the answer ends with a link to the mafia school. */
type Question = { q: string; a: string; school?: boolean };

export const firstTime: Translations<{
  eyebrow: string;
  title: string;
  lead: string;
  signup: string;
  signupLabel: string;
  schedule: string;
  photoAlt: { table: string; group: string };
  facts: { price: (zl: number) => string; priceSub: string; place: string; placeSub: string };

  /** What happens at the table: role, play, result (getting there is in joinClub). */
  eveningTitle: string;
  steps: Step[];
  ratingLink: string;

  pricesTitle: string;
  pricesLead: string;
  evenings: Record<EveningKind, { name: string; when: string | null; note: string | null }>;
  recommended: string;
  /** "Вторник и пятница, 18:30" from full weekday names (as in the schedule) and a time. */
  slots: (days: string[], time: string | null) => string;
  timeInTelegram: string;
  /** "18:30, точное время в Telegram" for an evening whose exact time is announced. */
  usually: (time: string) => string;
  zl: (n: number) => string;
  payment: string;

  findTitle: string;
  address: string;
  building: string;
  route: string[];
  map: string;
  mapLabel: string;
  /** The embedded map's title, read out by screen readers. */
  mapTitle: string;

  rulesTitle: string;
  rulesLead: string;
  rules: Rule[];
  /** Links to the mafia school (learnmafia.com, in Russian) under the rules. */
  prepTitle: string;
  prep: { rules: string; terms: string; gestures: string };
  prepLabel: (name: string) => string;

  faqTitle: string;
  faq: Question[];
  school: string;
  schoolLabel: string;

  ctaTitle: string;
  ctaText: string;
}> = {
  ru: {
    eyebrow: "Гид для новичка",
    title: "Первый раз на мафии",
    lead: "Опыт не нужен. Для первого раза есть День новичка: без регистрации на iMafia и без подготовки. Ниже всё, что стоит знать до прихода.",
    signup: "Записаться через бот",
    signupLabel: "Записаться через бот клуба в Telegram (откроется в новой вкладке)",
    schedule: "Расписание",
    photoAlt: {
      table: "Вечер в Mirage: игроки за игровым столом клуба",
      group: "Игроки Mirage с сертификатами после клубного вечера",
    },
    facts: {
      price: (zl) => `${zl} zł`,
      priceSub: "за вечер, оплата в боте",
      place: "Ludna 2",
      placeSub: "Wisla Plaza, 5 этаж",
    },

    eveningTitle: "Как проходит вечер",
    steps: [
      {
        title: "Получите роль",
        text: "За столом 10 игроков: 7 мирных, среди них шериф, и 3 мафии, среди них дон. Свою роль знаете только вы.",
      },
      {
        title: "Играйте",
        text: "Днём все по очереди говорят и голосуют, кого вывести из игры. Ночью мафия стреляет, а шериф и дон проверяют. Ведёт игру судья.",
      },
      {
        title: "Смотрите результат",
        text: "Баллы за рейтинговые игры попадают в рейтинг клуба.",
      },
    ],
    ratingLink: "Рейтинг клуба",

    pricesTitle: "Какой вечер выбрать",
    pricesLead: "Для первого раза лучше всего День новичка. Потом можно на любой вечер.",
    evenings: {
      newcomers: { name: "День новичка", when: "Дату объявляем в Telegram", note: "Без регистрации на iMafia" },
      open: { name: "Открытый игровой вечер", when: null, note: null },
      captains: { name: "Капитанский стол", when: null, note: "По приглашению" },
      fun: { name: "Фановый вечер", when: "Анонс в Telegram", note: null },
      mps: {
        name: "Mirage Player Series (МПС)",
        when: "Раз в 2–3 месяца",
        note: "5 недель, одна серия игр в неделю. Расписание в боте",
      },
    },
    recommended: "Для первого раза",
    slots: (days, time) => `${days.map((d, i) => (i ? d.toLowerCase() : d)).join(" и ")}${time ? `, ${time}` : ""}`,
    timeInTelegram: "время в Telegram",
    usually: (time) => `${time}, точное время в Telegram`,
    zl: (n) => `${n} zł`,
    payment: "Оплата в боте. Бот всегда показывает точную цену при записи.",

    findTitle: "Как нас найти",
    address: "Ludna 2, Варшава",
    building: "Офис Wisla Plaza, 5 этаж",
    route: [
      "Заходите в Wisla Plaza и сразу в лифт. Дверь обычно открыта, если нет, напишите нам в Telegram.",
      "Поднимайтесь на 5 этаж.",
      "Дважды поверните налево, до двери.",
      "Проходите прямо, нам нужна первая дверь.",
    ],
    map: "Открыть на карте",
    mapLabel: "Открыть на карте (Google Maps, в новой вкладке)",
    mapTitle: "Карта: клуб Mirage на Ludna 2, Варшава",

    rulesTitle: "Правила клуба коротко",
    rulesLead: "Главное из регламента клуба и правил площадки. Остальное подскажет судья.",
    rules: [
      { icon: "phone", title: "Телефоны убираем", text: "Телефоны на время игры убираем: на столе их тоже быть не должно." },
      { icon: "hand", title: "Без подсказок", text: "Вышли из игры? Можно остаться в зале, но без подсказок: жесты и мимика тоже считаются." },
      { icon: "gavel", title: "Правила iMafia", text: "Рейтинговые игры идут строго по правилам iMafia. Не согласны с решением, подайте апелляцию судье после игры." },
      { icon: "ban", title: "Сговор: бан", text: "За нечестную игру, сговоры и подставы бан без апелляции." },
      { icon: "smoke", title: "Не курим, едим на кухне", text: "Не курим, еда только на кухне." },
      { icon: "chair", title: "Не качаемся", text: "На стульях не качаемся." },
    ],
    prepTitle: "Подготовиться к первой игре",
    prep: { rules: "Правила игры", terms: "Словарь терминов", gestures: "Жесты за столом" },
    prepLabel: (name) => `${name} в школе мафии LearnMafia (откроется в новой вкладке)`,

    faqTitle: "Частые вопросы",
    faq: [
      {
        q: "Я никогда не играл. Это проблема?",
        a: "Нет. День новичка как раз для этого. Правила можно заранее посмотреть в школе мафии.",
        school: true,
      },
      {
        q: "Нужна ли регистрация?",
        a: "В боте клуба да: там вы указываете ник, и только после этого можно записаться на игру. На iMafia для Дня новичка регистрироваться не нужно. Для рейтинговых вечеров нужны аккаунты на iMafia и Emotion Games: через них игры попадают в рейтинг.",
      },
      {
        q: "Я приду один и никого не знаю",
        a: "Ничего страшного. Столы собирает судья: вас посадят за стол, а судья ведёт игру и подскажет по ходу.",
      },
      {
        q: "Как стать игроком клуба?",
        a: "В клубе есть кандидаты в члены клуба (КЧК) и члены клуба (ЧК). Кандидатом можно стать после 3 месяцев в клубе, членом клуба после 6 месяцев.",
      },
    ],
    school: "Mafia School",
    schoolLabel: "Mafia School, школа мафии (откроется в новой вкладке)",

    ctaTitle: "Ждём за столом",
    ctaText: "Зарегистрируйтесь в боте и записывайтесь на ближайший вечер.",
  },
  uk: {
    eyebrow: "Гід для новачка",
    title: "Уперше на мафії",
    lead: "Досвід не потрібен. Для першого разу є «День новачка»: без реєстрації на iMafia і без підготовки. Нижче все, що варто знати до приходу.",
    signup: "Записатися через бот",
    signupLabel: "Записатися через бот клубу в Telegram (відкриється в новій вкладці)",
    schedule: "Розклад",
    photoAlt: {
      table: "Вечір у Mirage: гравці за ігровим столом клубу",
      group: "Гравці Mirage із сертифікатами після клубного вечора",
    },
    facts: {
      price: (zl) => `${zl} zł`,
      priceSub: "за вечір, оплата в боті",
      place: "Ludna 2",
      placeSub: "Wisla Plaza, 5 поверх",
    },

    eveningTitle: "Як минає вечір",
    steps: [
      {
        title: "Отримайте роль",
        text: "За столом 10 гравців: 7 мирних, серед них шериф, і 3 мафії, серед них дон. Свою роль знаєте тільки ви.",
      },
      {
        title: "Грайте",
        text: "Удень усі по черзі говорять і голосують, кого вивести з гри. Уночі мафія стріляє, а шериф і дон перевіряють. Гру веде суддя.",
      },
      {
        title: "Дивіться результат",
        text: "Бали за рейтингові ігри потрапляють у рейтинг клубу.",
      },
    ],
    ratingLink: "Рейтинг клубу",

    pricesTitle: "Який вечір обрати",
    pricesLead: "Для першого разу найкраще підійде «День новачка». Потім можна на будь-який вечір.",
    evenings: {
      newcomers: { name: "День новачка", when: "Дату оголошуємо в Telegram", note: "Без реєстрації на iMafia" },
      open: { name: "Відкритий ігровий вечір", when: null, note: null },
      captains: { name: "Капітанський стіл", when: null, note: "За запрошенням" },
      fun: { name: "Фановий вечір", when: "Анонс у Telegram", note: null },
      mps: {
        name: "Mirage Player Series (МПС)",
        when: "Раз на 2–3 місяці",
        note: "5 тижнів, одна серія ігор на тиждень. Розклад у боті",
      },
    },
    recommended: "Для першого разу",
    slots: (days, time) => `${days.map((d, i) => (i ? d.toLowerCase() : d)).join(" та ")}${time ? `, ${time}` : ""}`,
    timeInTelegram: "час у Telegram",
    usually: (time) => `${time}, точний час у Telegram`,
    zl: (n) => `${n} zł`,
    payment: "Оплата в боті. Бот завжди показує точну ціну під час запису.",

    findTitle: "Як нас знайти",
    address: "Ludna 2, Варшава",
    building: "Офіс Wisla Plaza, 5 поверх",
    route: [
      "Заходьте у Wisla Plaza й одразу до ліфта. Двері зазвичай відчинені, а якщо ні, напишіть нам у Telegram.",
      "Підніміться на 5 поверх.",
      "Двічі поверніть ліворуч, до дверей.",
      "Ідіть прямо, нам потрібні перші двері.",
    ],
    map: "Відкрити на мапі",
    mapLabel: "Відкрити на мапі (Google Maps, у новій вкладці)",
    mapTitle: "Мапа: клуб Mirage на Ludna 2, Варшава",

    rulesTitle: "Правила клубу коротко",
    rulesLead: "Головне з регламенту клубу та правил приміщення. Решту підкаже суддя.",
    rules: [
      { icon: "phone", title: "Телефони ховаємо", text: "Під час гри телефони ховаємо: на столі їх теж не має бути." },
      { icon: "hand", title: "Без підказок", text: "Вибули з гри? Можна лишитися в залі, але без підказок: жести й міміка теж рахуються." },
      { icon: "gavel", title: "Правила iMafia", text: "Рейтингові ігри йдуть суворо за правилами iMafia. Не згодні з рішенням? Подайте апеляцію судді після гри." },
      { icon: "ban", title: "Змова: бан", text: "За нечесну гру, змови й підстави дають бан без права на апеляцію." },
      { icon: "smoke", title: "Не куримо, їмо на кухні", text: "Не куримо, їжа тільки на кухні." },
      { icon: "chair", title: "Не гойдаємося", text: "На стільцях не гойдаємося." },
    ],
    prepTitle: "Підготуватися до першої гри (російською)",
    prep: { rules: "Правила гри", terms: "Словник термінів", gestures: "Жести за столом" },
    prepLabel: (name) => `${name} у школі мафії LearnMafia, російською (відкриється в новій вкладці)`,

    faqTitle: "Часті запитання",
    faq: [
      {
        q: "Я ніколи не грав. Це проблема?",
        a: "Ні. «День новачка» якраз для цього. Правила можна заздалегідь переглянути в школі мафії.",
        school: true,
      },
      {
        q: "Чи потрібна реєстрація?",
        a: "У боті клубу так: там ви вказуєте нік, і лише після цього можна записатися на гру. На iMafia для «Дня новачка» реєструватися не потрібно. Для рейтингових вечорів потрібні акаунти на iMafia та Emotion Games: через них ігри потрапляють у рейтинг.",
      },
      {
        q: "Я прийду сам і нікого не знаю",
        a: "Нічого страшного. Столи збирає суддя: вас посадять за стіл, а суддя веде гру й підкаже, що й до чого.",
      },
      {
        q: "Як стати гравцем клубу?",
        a: "У клубі є кандидати в члени клубу (КЧК) і члени клубу (ЧК). Кандидатом можна стати після 3 місяців у клубі, членом клубу можна стати після 6 місяців.",
      },
    ],
    school: "Mafia School",
    schoolLabel: "Mafia School, школа мафії (відкриється в новій вкладці)",

    ctaTitle: "Чекаємо за столом",
    ctaText: "Зареєструйтеся в боті й записуйтеся на найближчий вечір.",
  },
  en: {
    eyebrow: "Newcomer's guide",
    title: "Your first game of mafia",
    lead: "No experience needed. Newcomers' day is made for a first visit: no iMafia account needed, nothing to prepare. Here is everything worth knowing before you come.",
    signup: "Sign up via the bot",
    signupLabel: "Sign up via the bot on Telegram (opens in a new tab)",
    schedule: "Schedule",
    photoAlt: {
      table: "An evening at Mirage: players around the club's game table",
      group: "Mirage players with their certificates after a club evening",
    },
    facts: {
      price: (zl) => `${zl} zł`,
      priceSub: "per night, paid in the bot",
      place: "Ludna 2",
      placeSub: "Wisla Plaza, 5th floor",
    },

    eveningTitle: "How a game night goes",
    steps: [
      {
        title: "Get a role",
        text: "Ten players at the table: 7 town players, including the sheriff, and 3 mafia, including the don. Only you know your role.",
      },
      {
        title: "Play",
        text: "By day everyone speaks in turn and votes someone out. At night the mafia shoots, while the sheriff and the don check players. A judge runs the game.",
      },
      {
        title: "See the results",
        text: "Points from rating games go into the club rating.",
      },
    ],
    ratingLink: "Club rating",

    pricesTitle: "Which night to pick",
    pricesLead: "Newcomers' day is the best start. After that, any night is open to you.",
    evenings: {
      newcomers: { name: "Newcomers' day", when: "Date announced on Telegram", note: "No iMafia account needed" },
      open: { name: "Open game night", when: null, note: null },
      captains: { name: "Captains' table", when: null, note: "By invitation" },
      fun: { name: "Fun night", when: "Announced on Telegram", note: null },
      mps: {
        name: "Mirage Player Series (MPS)",
        when: "Every 2–3 months",
        note: "5 weeks, one series of games a week. Schedule in the bot",
      },
    },
    recommended: "Best for a first visit",
    slots: (days, time) => `${days.join(" and ")}${time ? `, ${time}` : ""}`,
    timeInTelegram: "time on Telegram",
    usually: (time) => `${time}, exact time on Telegram`,
    zl: (n) => `${n} zł`,
    payment: "You pay in the bot. It always shows the exact price when you sign up.",

    findTitle: "How to find us",
    address: "Ludna 2, Warsaw",
    building: "Wisla Plaza office building, 5th floor",
    route: [
      "Enter Wisla Plaza and go straight to the lift. The door is usually open; if not, message us on Telegram.",
      "Go up to the 5th floor.",
      "Turn left twice, up to the door.",
      "Go straight ahead: it's the first door.",
    ],
    map: "Open the map",
    mapLabel: "Open the map (Google Maps, in a new tab)",
    mapTitle: "Map: Mirage club at Ludna 2, Warsaw",

    rulesTitle: "Club rules in brief",
    rulesLead: "The essentials from the club regulation and the venue rules. The judge will help with the rest.",
    rules: [
      { icon: "phone", title: "Phones away", text: "Phones away during the game, and not on the table either." },
      { icon: "hand", title: "No hints", text: "Out of the game? You can stay in the room, but no hints: gestures and faces count too." },
      { icon: "gavel", title: "iMafia rules", text: "Rating games follow the iMafia rules strictly. Disagree with a call? Appeal to the judge after the game." },
      { icon: "ban", title: "Collusion: ban", text: "Cheating, collusion and set-ups mean a ban with no appeal." },
      { icon: "smoke", title: "No smoking, food in the kitchen", text: "No smoking, and food stays in the kitchen." },
      { icon: "chair", title: "No rocking chairs", text: "No rocking on the chairs." },
    ],
    prepTitle: "Get ready for your first game (in Russian)",
    prep: { rules: "Game rules", terms: "Glossary", gestures: "Table gestures" },
    prepLabel: (name) => `${name} at the LearnMafia school, in Russian (opens in a new tab)`,

    faqTitle: "Questions",
    faq: [
      {
        q: "I have never played. Is that a problem?",
        a: "Not at all. That is what Newcomers' day is for. You can also read the rules beforehand at the mafia school.",
        school: true,
      },
      {
        q: "Do I need to register anywhere?",
        a: "In the club bot, yes: you give your nickname there, and only then can you sign up for a game. Newcomers' day needs no iMafia account. Rating nights need accounts on iMafia and Emotion Games: that is how games get into the rating.",
      },
      {
        q: "I'm coming alone and don't know anyone",
        a: "That's fine. The judge puts the tables together: you get a seat, and the judge runs the game and helps you along.",
      },
      {
        q: "How do I become a club player?",
        a: "The club has candidate members (KChK) and members (ChK). You can become a candidate after 3 months at the club, and a member after 6 months.",
      },
    ],
    school: "Mafia School",
    schoolLabel: "Mafia School (opens in a new tab)",

    ctaTitle: "See you at the table",
    ctaText: "Register in the bot and sign up for the nearest night.",
  },
};
