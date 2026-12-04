import { describe, expect, it } from "vitest";
import { closingCta } from "./closingCta";
import { firstTime } from "./firstTime";
import { joinClub } from "./joinClub";
import { videos } from "./videos";

// WCAG 2.5.3 (Label in Name): a link's aria-label has to contain its visible text,
// so that a voice-control user can say what they see ("click Sign up via the bot").
const pairs = (["ru", "uk", "en"] as const).flatMap((lang) => [
  [lang, closingCta[lang].signup, closingCta[lang].signupLabel],
  [lang, firstTime[lang].signup, firstTime[lang].signupLabel],
  [lang, joinClub[lang].bot, joinClub[lang].botLabel],
  [lang, videos[lang].channel, videos[lang].channelLabel],
]);

describe("aria-labels contain the visible text", () => {
  it.each(pairs)("%s: %s", (_lang, text, label) => {
    expect(label.toLowerCase()).toContain(text.toLowerCase());
  });
});
