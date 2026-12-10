import { describe, expect, it } from "vitest";
import { slugify } from "../i18n/translit";
import { buildDirectory, CLUB_PLAYERS, findByNick, findPlayer, INDEXED_PLAYERS, isPlaceholderGuest, nickKey, playerByImafiaId } from "./playerDirectory";
import { CHK_BASE, KCHK_BASE } from "./players";

describe("slugify", () => {
  it("turns nicks into Latin addresses", () => {
    expect(slugify("Логика")).toBe("logika");
    expect(slugify("Walle")).toBe("walle");
    expect(slugify("Mr. Waggi")).toBe("mr-waggi");
    expect(slugify("Січень!")).toBe("sichen");
    expect(slugify("Шахматист")).toBe("shakhmatist");
    expect(slugify("!!!")).toBe("");
  });
});

describe("buildDirectory", () => {
  it("numbers roster nicks that land on the same slug, and gives guests their stable iMafia id", () => {
    const dir = buildDirectory([
      { nick: "Мир", group: "chk" },
      { nick: "Mir", group: "kchk" },
      { nick: "МИР", group: "guest", imafiaId: "777" },
      { nick: "???", group: "guest", imafiaId: "8" },
    ]);
    expect(dir.map((p) => p.slug)).toEqual(["mir", "mir-2", "mir-777", "player"]);
  });

  it("never hands out a slug twice, even when a nick already looks like a numbered one", () => {
    const dir = buildDirectory([
      { nick: "Мир", group: "chk" },
      { nick: "Mir", group: "kchk" },
      { nick: "Mir 2", group: "guest", imafiaId: "9" },
      { nick: "Mir 777", group: "guest", imafiaId: "10" },
      { nick: "МИР", group: "guest", imafiaId: "777" },
    ]);
    const slugs = dir.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("the club's directory", () => {
  it("gives every player a unique, URL-safe slug", () => {
    const slugs = CLUB_PLAYERS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("keeps every roster player first, linked to their iMafia profile", () => {
    const roster = CLUB_PLAYERS.slice(0, CHK_BASE.length + KCHK_BASE.length);
    expect(roster.map((p) => p.nick)).toEqual([...CHK_BASE, ...KCHK_BASE].map((p) => p.nick));
    const unlinked = roster.filter((p) => !p.imafiaId).map((p) => p.nick);
    expect(unlinked).toEqual([]);
    expect(findPlayer("walle")?.imafiaId).toBe("63");
  });

  it("adds every other rating player as a guest, once, without iMafia's placeholder accounts", () => {
    const guests = CLUB_PLAYERS.filter((p) => p.group === "guest");
    expect(guests.length).toBeGreaterThan(50);
    expect(guests.some((p) => isPlaceholderGuest(p.nick))).toBe(false);
    const ids = CLUB_PLAYERS.map((p) => p.imafiaId).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of INDEXED_PLAYERS) {
      if (!isPlaceholderGuest(p.nick)) expect(playerByImafiaId(p.id), p.nick).toBeDefined();
    }
  });

  it("finds a player by slug", () => {
    expect(findPlayer("walle")?.nick).toBe("Walle");
    expect(findPlayer("nobody")).toBeUndefined();
  });
});

describe("helpers", () => {
  it("compares nicks loosely", () => {
    expect(nickKey("Musk💫")).toBe(nickKey("musk"));
    expect(nickKey("mr.Waggi")).toBe(nickKey("Mr Waggi"));
  });

  it("recognises iMafia's placeholder accounts", () => {
    expect(isPlaceholderGuest("Гость")).toBe(true);
    expect(isPlaceholderGuest("Гость1")).toBe(true);
    expect(isPlaceholderGuest("Гостья")).toBe(false);
    // iMafia also numbers them "Гость 1.1", "Гость 2.1"…: no profile pages for those either.
    expect(isPlaceholderGuest("Гость 1.1")).toBe(true);
    expect(isPlaceholderGuest("Гость 2.1")).toBe(true);
    expect(isPlaceholderGuest("ShotGuest1")).toBe(false);
    expect(isPlaceholderGuest("Гость Мира")).toBe(false);
    expect(findPlayer("gost-1-1")).toBeUndefined();
  });
});

describe("findByNick", () => {
  const players = [
    { nick: "Bob_", id: "2042" },
    { nick: "Legion", id: "2504" },
    { nick: "Bob", id: "1067" },
    { nick: "Legion🇺🇦", id: "4120" },
  ];

  it("takes the exact nick over a look-alike that comes first", () => {
    expect(findByNick(players, "Bob")?.id).toBe("1067");
    expect(findByNick(players, "Legion🇺🇦")?.id).toBe("4120");
  });

  it("still matches loosely typed nicks", () => {
    expect(findByNick(players, "  legion ")?.id).toBe("2504");
    expect(findByNick(players, "!!!")).toBeUndefined();
  });

  // The compare page's pickers offer these nicks: each must open that player, not a look-alike.
  it("finds every player with an iMafia link by their own nick, unless two share it exactly", () => {
    const linked = CLUB_PLAYERS.filter((p) => p.imafiaId);
    const shared = (nick: string) => linked.filter((p) => p.nick === nick).length > 1;
    for (const player of linked) if (!shared(player.nick)) expect(findByNick(linked, player.nick)).toBe(player);
  });
});

describe("Zolt", () => {
  it("has his iMafia id, page and photo, and is listed once", () => {
    const matches = CLUB_PLAYERS.filter((p) => p.imafiaId === "2517");
    expect(matches.map((p) => [p.nick, p.slug, p.group])).toEqual([["Zolt", "zolt", "chk"]]);
    expect(matches[0].photo).toContain("zolt");
  });
});

describe("ё and е", () => {
  it("read as the same letter, so «Мед» from a source still finds «Мёд»", () => {
    expect(nickKey("Мед")).toBe(nickKey("Мёд"));
    expect(nickKey("МЁД")).toBe(nickKey("мед"));
    expect(findByNick([{ nick: "Мёд" }], "Мед")?.nick).toBe("Мёд");
  });
});
