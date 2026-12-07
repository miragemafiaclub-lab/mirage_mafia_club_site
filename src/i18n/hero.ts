import type { Translations } from "./lang";

export const hero: Translations<{
  bgAlt: string;
  subtitle: string;
  script: string;
  leadTitle: string;
  leadText: string;
  play: string;
  firstTime: string;
  scroll: string;
}> = {
  ru: {
    bgAlt: "Игроки за столом Mirage Mafia Club",
    subtitle: "Клуб спортивной мафии в Варшаве",
    script: "Делай то, что любишь",
    leadTitle: "Интеллектуальная игра на логику и психологию.",
    leadText: "10 игроков за столом, судья ведёт игру, опыт не нужен.",
    play: "Играть с нами",
    firstTime: "Первый раз?",
    scroll: "Листайте",
  },
  uk: {
    bgAlt: "Гравці за столом Mirage Mafia Club",
    subtitle: "Клуб спортивної мафії у Варшаві",
    script: "Роби те, що любиш",
    leadTitle: "Інтелектуальна гра на логіку та психологію.",
    leadText: "10 гравців за столом, суддя веде гру, досвід не потрібен.",
    play: "Грати з нами",
    firstTime: "Перший раз?",
    scroll: "Гортайте",
  },
  en: {
    bgAlt: "Players around the Mirage Mafia Club table",
    subtitle: "Sports mafia club in Warsaw",
    script: "Do what makes you happy",
    leadTitle: "A game of logic and psychology.",
    leadText: "10 players at the table, a judge runs the game, no experience needed.",
    play: "Play with us",
    firstTime: "First time?",
    scroll: "Scroll",
  },
};
