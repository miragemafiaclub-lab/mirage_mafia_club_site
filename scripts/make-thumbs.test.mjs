import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rosterPhotoIds, rosterPhotos } from "./make-thumbs.mjs";

describe("rosterPhotos", () => {
  it("matches nicks to their photo files", () => {
    const ts = `import aPhoto from "../assets/players/a.jpg";
import bPhoto from "../assets/players/b.jpeg";
export const CHK_BASE: RosterPlayer[] = [
  {
    nick: "Alpha",
    photo: aPhoto,
  },
  {
    nick: "NoPhoto",
    name: "x",
  },
  {
    nick: "Beta",
    photo: bPhoto,
  },
];`;
    expect([...rosterPhotos(ts)]).toEqual([
      ["Alpha", "a.jpg"],
      ["Beta", "b.jpeg"],
    ]);
  });

  it("finds a photo for every roster player that has one in players.ts", () => {
    const ts = readFileSync(new URL("../src/data/players.ts", import.meta.url), "utf8");
    const withPhoto = (ts.match(/^\s+photo: \w+,$/gm) ?? []).length;
    expect(rosterPhotos(ts).size).toBe(withPhoto);
  });
});

describe("rosterPhotoIds", () => {
  it("uses an entry's own imafiaId when its nick is not the one on iMafia", () => {
    const ts = `import aPhoto from "../assets/players/a.jpg";
import bPhoto from "../assets/players/b.jpg";
export const CHK_BASE: RosterPlayer[] = [
  {
    nick: "Alpha",
    photo: aPhoto,
  },
  {
    nick: "Renamed",
    imafiaId: "7",
    photo: bPhoto,
  },
];`;
    const index = { members: [{ id: "1", nick: "alpha" }], players: [{ id: "7", nick: "OldNick" }] };
    expect([...rosterPhotoIds(ts, index)]).toEqual([
      ["1", "a.jpg"],
      ["7", "b.jpg"],
    ]);
  });
});
