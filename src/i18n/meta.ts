import type { Translations } from "./lang";

export const meta: Translations<{
  siteName: string;
  locale: string;
  home: { title: string; description: string };
  rating: { title: string; description: string };
  tournaments: { title: string; description: string };
  firstTime: { title: string; description: string };
  compare: { title: string; description: string };
  players: { title: string; description: string };
  hallOfFame: { title: string; description: string };
  notFound: { title: string; description: string };
  player: {
    title: (nick: string) => string;
    description: (parts: { name?: string; title: string | null; joinedAt?: string }) => string;
    imageAlt: (nick: string) => string;
  };
  defaultImageAlt: string;
}> = {
  ru: {
    siteName: "Mirage Mafia Club",
    locale: "ru_RU",
    home: {
      title: "Mirage Mafia Club — спортивная мафия в Варшаве",
      description:
        "Mirage Mafia Club — клуб спортивной мафии в Варшаве. Открытые игровые вечера по вторникам и пятницам, капитанский стол, день новичка. Ludna 2.",
    },
    players: {
      title: "Члены клуба — Mirage Mafia Club",
      description: "Члены Mirage Mafia Club: чемпионы клуба (ЧК) и кандидаты (КЧК), их звания, фото и профили со статистикой iMafia.",
    },
    rating: {
      title: "Рейтинг клуба — Mirage Mafia Club",
      description: "Рейтинг игроков Mirage Mafia Club по лигам и сезонам iMafia: места, баллы и изменения позиций.",
    },
    tournaments: {
      title: "Турниры — Mirage Mafia Club",
      description:
        "Календарь турниров по спортивной мафии, в которых играют члены Mirage Mafia Club: Европа и онлайн, на три месяца вперёд. А ещё призовые места игроков клуба и лучший игрок каждого месяца.",
    },
    firstTime: {
      title: "Первый раз на мафии — Mirage Mafia Club",
      description: "Как проходит игровой вечер в Mirage Mafia Club, сколько стоит, где нас найти и как записаться в первый раз.",
    },
    hallOfFame: {
      title: "Зал славы — Mirage Mafia Club",
      description: "Зал славы Mirage Mafia Club: кто из членов клуба чаще всех брал MVP, победы и номинации на турнирах, больше всех играл и выше всех в рейтинге.",
    },
    compare: {
      title: "Сравнение игроков — Mirage Mafia Club",
      description: "Сравните двух игроков Mirage Mafia Club: места в рейтинге, игры, победы и роли.",
    },
    notFound: {
      title: "Страница не найдена — Mirage Mafia Club",
      description: "Такой страницы нет. Вернитесь на главную Mirage Mafia Club.",
    },
    player: {
      title: (nick) => `${nick} — игрок Mirage Mafia Club`,
      description: ({ name, title, joinedAt }) =>
        joinedAt
          ? [name, title, `в клубе с ${joinedAt}`].filter(Boolean).join(" · ") + ". Игрок Mirage Mafia Club, Варшава."
          : "Игрок рейтинга Mirage Mafia Club, Варшава: места и результаты в лигах iMafia.",
      imageAlt: (nick) => `${nick}, игрок Mirage Mafia Club`,
    },
    defaultImageAlt: "Игроки Mirage Mafia Club",
  },
  uk: {
    siteName: "Mirage Mafia Club",
    locale: "uk_UA",
    home: {
      title: "Mirage Mafia Club — спортивна мафія у Варшаві",
      description:
        "Mirage Mafia Club — клуб спортивної мафії у Варшаві. Відкриті ігрові вечори щовівторка та щоп’ятниці, «Капітанський стіл», «День новачка». Ludna 2.",
    },
    players: {
      title: "Члени клубу — Mirage Mafia Club",
      description: "Члени Mirage Mafia Club: чемпіони клубу (ЧК) і кандидати (КЧК), їхні звання, фото та профілі зі статистикою iMafia.",
    },
    rating: {
      title: "Рейтинг клубу — Mirage Mafia Club",
      description: "Рейтинг гравців Mirage Mafia Club за лігами та сезонами iMafia: місця, бали й зміни позицій.",
    },
    tournaments: {
      title: "Турніри — Mirage Mafia Club",
      description:
        "Календар турнірів зі спортивної мафії, у яких грають члени Mirage Mafia Club: Європа й онлайн, на три місяці вперед. А ще призові місця гравців клубу та найкращий гравець кожного місяця.",
    },
    firstTime: {
      title: "Уперше на мафії — Mirage Mafia Club",
      description: "Як минає ігровий вечір у Mirage Mafia Club, скільки це коштує, де нас знайти та як записатися вперше.",
    },
    hallOfFame: {
      title: "Зала слави — Mirage Mafia Club",
      description: "Зала слави Mirage Mafia Club: хто з членів клубу найчастіше брав MVP, перемоги й номінації на турнірах, найбільше грав і стоїть найвище в рейтингу.",
    },
    compare: {
      title: "Порівняння гравців — Mirage Mafia Club",
      description: "Порівняйте двох гравців Mirage Mafia Club: місця в рейтингу, ігри, перемоги та ролі.",
    },
    notFound: {
      title: "Сторінку не знайдено — Mirage Mafia Club",
      description: "Такої сторінки немає. Поверніться на головну Mirage Mafia Club.",
    },
    player: {
      title: (nick) => `${nick} — гравець Mirage Mafia Club`,
      description: ({ name, title, joinedAt }) =>
        joinedAt
          ? [name, title, `у клубі з ${joinedAt}`].filter(Boolean).join(" · ") + ". Гравець Mirage Mafia Club, Варшава."
          : "Гравець рейтингу Mirage Mafia Club, Варшава: місця та результати в лігах iMafia.",
      imageAlt: (nick) => `${nick}, гравець Mirage Mafia Club`,
    },
    defaultImageAlt: "Гравці Mirage Mafia Club",
  },
  en: {
    siteName: "Mirage Mafia Club",
    locale: "en_US",
    home: {
      title: "Mirage Mafia Club — sports mafia in Warsaw",
      description:
        "Mirage Mafia Club is a sports mafia club in Warsaw. Open game nights on Tuesdays and Fridays, a captains' table and a newcomers' day. Ludna 2.",
    },
    players: {
      title: "Club members — Mirage Mafia Club",
      description: "Mirage Mafia Club members: club champions (ЧК) and candidates (КЧК), their ranks, photos and profiles with iMafia stats.",
    },
    rating: {
      title: "Club rating — Mirage Mafia Club",
      description: "Mirage Mafia Club player rating by iMafia league and season: places, points and position changes.",
    },
    tournaments: {
      title: "Tournaments — Mirage Mafia Club",
      description:
        "Calendar of sports mafia tournaments Mirage Mafia Club members are playing: Europe and online, three months ahead. Plus club members' prize places and the best player of every month.",
    },
    firstTime: {
      title: "First time at mafia — Mirage Mafia Club",
      description: "What a game night at Mirage Mafia Club looks like, what it costs, how to find us and how to sign up for your first game.",
    },
    hallOfFame: {
      title: "Hall of Fame — Mirage Mafia Club",
      description: "Mirage Mafia Club Hall of Fame: which members won the most MVPs, tournaments and awards, played the most and rank the highest.",
    },
    compare: {
      title: "Compare players — Mirage Mafia Club",
      description: "Compare two Mirage Mafia Club players: rating places, games, wins and roles.",
    },
    notFound: {
      title: "Page not found — Mirage Mafia Club",
      description: "This page does not exist. Go back to the Mirage Mafia Club home page.",
    },
    player: {
      title: (nick) => `${nick} — Mirage Mafia Club player`,
      description: ({ name, title, joinedAt }) =>
        joinedAt
          ? [name, title, `member since ${joinedAt}`].filter(Boolean).join(" · ") + ". Mirage Mafia Club player, Warsaw."
          : "A player in the Mirage Mafia Club rating, Warsaw: places and results in iMafia leagues.",
      imageAlt: (nick) => `${nick}, Mirage Mafia Club player`,
    },
    defaultImageAlt: "Mirage Mafia Club players",
  },
};
