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
