import { describe, expect, it } from "vitest";
import { prerenderPaths, render } from "./entry-server";

// The same rendering the build does: every page must come out as real HTML, not an empty shell.
describe("prerender", () => {
  it.each(prerenderPaths())("%s renders with a heading and its own head tags", (path) => {
    const page = render(path);
    expect(page.html).toContain("<h1");
    expect(page.head).toContain("<title>");
    expect(page.head).toContain('rel="canonical"');
    expect(page.lang).toBe(path.startsWith("/en") ? "en" : path.startsWith("/ua") ? "uk" : "ru");
  });

  it("puts the real content into the HTML: the club on home, the schedule for newcomers, the members on /players", () => {
    expect(render("/").html).toContain('id="about"');
    expect(render("/first-time").html).toContain('id="schedule"');
    const players = render("/players").html;
    expect(players).toContain('id="players"');
    expect(players).toContain("players-card");
    expect(players).toContain('<h1 class="players__title"');
    expect(render("/en/players").noindex).toBe(false);
  });

  it("ships no page data with the home page: nothing on it reads any (the month's top block is hidden)", () => {
    expect(render("/").pageData).toBe(null);
    expect(render("/en").pageData).toBe(null);
  });

  it("shows the league on the home page: the Hall of Fame podium and the player of the month, in every language", () => {
    const ru = render("/").html;
    expect(ru).toContain("Лига клуба");
    expect(ru).toContain('class="hof__steps"');
    // One nomination at a time, MVP first in the prerendered page; the next is not named in advance.
    expect(ru).toContain('class="league__name"');
    expect(ru).not.toContain("league__bar");
    // The podium photos lead to the players' pages.
    expect(ru).toMatch(/<a[^>]*class="hof__photo[^"]*"[^>]*href="\/players\//);
    expect(ru).toContain('<h2 class="league__title" id="league-title">Зал славы</h2>');
    expect(ru).toContain('href="/hall-of-fame"');
    expect(ru).toContain("Игрок месяца");
    expect(render("/ua").html).toContain('href="/ua/hall-of-fame"');
    expect(render("/en").html).toContain("Club league");
  });

  it("shows the club records under the rating, in both languages", () => {
    expect(render("/rating").html).toContain("Рекорды клуба");
    expect(render("/en/rating").html).toContain("Club records");
  });

  it("puts the whole first-visit guide into the HTML, in both languages", () => {
    const ru = render("/first-time");
    expect(ru.noindex).toBe(false);
    expect(ru.html).toContain("Ludna 2");
    expect(ru.html).toContain("70 zł");
    expect(ru.html).toContain("https://learnmafia.com");
    expect(ru.html).toContain("https://t.me/mirage_mafia_club_bot");
    expect(ru.html).toContain("https://t.me/+0o-Bcqa-NkFhNzcy");
    expect(ru.html).toContain("https://learnmafia.com/knowledge/terminology");
    expect(ru.html).toContain("Вторник и пятница, 18:30");
    expect(render("/en/first-time").html).toContain("Tuesday and Friday, 18:30");
  });

  it("links the home page to the first-visit guide", () => {
    expect(render("/").html).toContain('href="/first-time"');
    expect(render("/en").html).toContain('href="/en/first-time"');
  });

  it("leads every sign-up to the club bot and keeps the channel as news", () => {
    const ru = render("/").html;
    expect(ru).toContain("Запись на игры: бот в Telegram");
    expect(ru).toContain("Telegram-канал: новости клуба");
    expect(ru).toContain('href="https://t.me/mirage_mafia_club"');
    expect(ru).not.toContain("Telegram — запись на игры");
    const en = render("/en").html;
    expect(en).toContain("Sign up for games: Telegram bot");
    expect(en).toContain("Telegram channel: club news");
  });

  it("closes the home page with the next game, the price and a sign-up through the bot", () => {
    const ru = render("/").html;
    expect(ru).toContain('class="closing-cta"');
    expect(ru).toContain("Записаться через бот");
    expect(ru).toContain("от 50 zł");
    expect(ru).toContain("Интеллектуальная игра на логику и психологию");
    expect(render("/en").html).toContain("from 50 zł");
    const guide = render("/first-time").html;
    expect(guide).not.toContain("Впервые? Приходите в воскресенье");
    expect(guide).toContain("Записаться в Telegram");
    expect(guide).toContain("оплата в боте");
    // Home only: the guide page has its own call to action.
    expect(render("/first-time").html).not.toContain('class="closing-cta"');
  });

  it("does not promise a sign-up-free first visit, and names the map link by its text", () => {
    const ru = render("/first-time").html;
    expect(ru).toContain("без регистрации на iMafia");
    expect(ru).not.toContain("без регистрации на сайтах");
    expect(ru).toContain('aria-label="Открыть на карте (Google Maps, в новой вкладке)"');
    expect(render("/en/first-time").html).toContain('aria-label="Open the map (Google Maps, in a new tab)"');
  });

  it("shows the club's games on YouTube and the month winners on the rating page, in both languages", () => {
    const ru = render("/rating").html;
    expect(ru).toContain('id="winners"');
    expect(ru).toContain('id="videos"');
    expect(ru).toContain("Смотрите наши игры");
    expect(ru).toContain("https://www.youtube.com/@mirage_mafia_club");
    expect(render("/en/rating").html).toContain("Watch our games");
    expect(render("/").html).not.toContain('id="videos"');
    expect(render("/tournaments").html).not.toContain('id="winners"');
  });

  // A club photo is a 60–80 KB JPEG; its WebP copies are a tenth of that. A small avatar drawn from the JPEG
  // made /tournaments download over a megabyte of photos for 28–44 px circles.
  it.each(["/rating", "/tournaments"])("%s gives every club photo its light WebP copies", (path) => {
    const imgs = render(path).html.match(/<img [^>]*src="[^"]*\/assets\/players\/[^"]*"[^>]*>/g) ?? [];
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) expect(img).toMatch(/srcSet="[^"]*\.webp 320w/);
  });

  it("renders a player's profile with their nick", () => {
    expect(render("/players/walle").html).toContain(">Walle<");
  });
});
