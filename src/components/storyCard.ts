// Draws the 1080×1920 story card on a canvas, in the site's colours and fonts: logo and period on top,
// the photo in an orange ring, the headline (a final title in gold, or tournament wins), the nick,
// the nomination badges and three numbers. Pure drawing: the texts come ready-made from storyCardData.ts.

import type { Award } from "../data/podium";
import { AWARD_GLYPHS, isDarkGlyph } from "./awardGlyphs";

export type StoryCardData = {
  nick: string;
  photo: string;
  logo: string;
  /** Top right, e.g. "Октябрь 2026"; "" for none. */
  period: string;
  /** Under the photo, e.g. "4 место в рейтинге месяца"; "" when there is no place to show. */
  headline: string;
  /** Up to three numbers along the bottom. */
  stats: { label: string; value: string }[];
  /** Nomination badges with counts, in one row under the nick. */
  awards?: { award: Award; count: number; label: string }[];
  /** The headline in gold (a big-final title) instead of orange. */
  gold?: boolean;
};

export const STORY_W = 1080;
export const STORY_H = 1920;
const ORANGE = "#f2600c";
const GOLD = "#e3b341";
const BG = "#0c0a09";
const DISPLAY = '"Oswald", "Arial Narrow", sans-serif';
const BODY = '"Golos Text", -apple-system, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image ${src}`));
    img.src = src;
  });
}

/** Draws `img` to fill the box, cropped from the centre (top-weighted, where faces are). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.25, sw, sh, x, y, w, h);
}

/** Shrinks the font until `text` fits `maxWidth`. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: string, family: string, size: number, maxWidth: number) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    s -= 4;
  } while (ctx.measureText(text).width > maxWidth && s > 24);
}

/** Letter spacing where the browser's canvas has it (Chrome, Edge, Safari 17+); plain text elsewhere. */
function spacing(ctx: CanvasRenderingContext2D, value: string) {
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value;
}

/** Splits `text` into at most `maxLines` centred lines no wider than `maxWidth`. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(" ")];
  return lines;
}

/** A nomination badge: the coloured disc and its glyph, scaled from the 24×24 icon. */
function drawBadge(ctx: CanvasRenderingContext2D, award: Award, x: number, y: number, size: number) {
  const glyph = AWARD_GLYPHS[award];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.arc(12, 12, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = glyph.bg;
  ctx.fill();
  if (isDarkGlyph(award)) {
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.stroke();
  }
  const path = new Path2D(glyph.d);
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = glyph.fg;
  if (glyph.filled) {
    ctx.fillStyle = glyph.fg;
    ctx.fill(path);
  }
  ctx.stroke(path);
  ctx.restore();
}

export async function drawStoryCard(canvas: HTMLCanvasElement, data: StoryCardData): Promise<void> {
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  // The card uses the site's fonts; wait until the browser has them, or the canvas falls back silently. The fonts
  // come in subsets by script (latin, cyrillic, …): without the card's own text only the latin one would be asked for.
  const text = [
    "MIRAGE MAFIA CLUB",
    data.nick,
    data.period,
    data.headline,
    ...data.stats.flatMap((s) => [s.label, s.value]),
    ...(data.awards ?? []).map((a) => `${a.label} ${a.count}`),
  ]
    .join(" ")
    .toUpperCase();
  await Promise.all([
    document.fonts.load(`600 200px ${DISPLAY}`, text),
    document.fonts.load(`600 40px ${BODY}`, text),
    document.fonts.load(`400 40px ${BODY}`, text),
  ]).catch(() => undefined);
  const [photo, logo] = await Promise.all([loadImage(data.photo), loadImage(data.logo)]);
  const cx = STORY_W / 2;

  // Background: near-black with an orange glow behind the photo.
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, STORY_W, STORY_H);
  const glow = ctx.createRadialGradient(cx, 660, 0, cx, 660, 980);
  glow.addColorStop(0, "rgba(242, 96, 12, 0.38)");
  glow.addColorStop(0.55, "rgba(242, 96, 12, 0.1)");
  glow.addColorStop(1, "rgba(242, 96, 12, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // Top: logo and club name on the left, the month on the right.
  ctx.save();
  ctx.beginPath();
  ctx.arc(130, 140, 50, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(logo, 80, 90, 100, 100);
  ctx.restore();
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = `600 30px ${BODY}`;
  spacing(ctx, "5px");
  ctx.textAlign = "left";
  ctx.fillText("MIRAGE MAFIA CLUB", 204, 142);
  if (data.period) {
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fillText(data.period.toUpperCase(), STORY_W - 80, 142);
  }
  spacing(ctx, "0px");

  // Photo in an orange ring, with a soft halo.
  const r = 310;
  const cy = 660;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(242, 96, 12, 0.16)";
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#1a1612";
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  drawCover(ctx, photo, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 12;
  ctx.strokeStyle = ORANGE;
  ctx.stroke();

  // Headline: the title, wins or place, in orange (gold for a final title) capitals.
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  let y = cy + r + 150;
  if (data.headline) {
    ctx.fillStyle = data.gold ? GOLD : ORANGE;
    ctx.font = `600 66px ${DISPLAY}`;
    spacing(ctx, "4px");
    const lines = wrapLines(ctx, data.headline.toUpperCase(), STORY_W - 200, 2);
    lines.forEach((line, i) => ctx.fillText(line, cx, y + i * 80));
    spacing(ctx, "0px");
    y += (lines.length - 1) * 80 + 170;
  } else {
    y += 60;
  }

  // Nick.
  ctx.fillStyle = "#ffffff";
  fitFont(ctx, data.nick.toUpperCase(), "600", DISPLAY, 150, STORY_W - 160);
  ctx.fillText(data.nick.toUpperCase(), cx, y);

  // Nomination badges with counts, centred in one row.
  const awards = data.awards ?? [];
  if (awards.length) {
    const size = 64;
    const gap = 16;
    const between = 44;
    ctx.font = `600 54px ${DISPLAY}`;
    const widths = awards.map((a) => size + gap + ctx.measureText(String(a.count)).width);
    let x = cx - (widths.reduce((sum, w) => sum + w, 0) + between * (awards.length - 1)) / 2;
    const rowY = y + 80;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    awards.forEach((a, i) => {
      drawBadge(ctx, a.award, x, rowY, size);
      ctx.fillStyle = a.award === "mvp" ? GOLD : "#ffffff";
      ctx.fillText(String(a.count), x + size + gap, rowY + size / 2 + 3);
      x += widths[i] + between;
    });
    // A short name under each badge, so the row reads without a legend.
    x = cx - (widths.reduce((sum, w) => sum + w, 0) + between * (awards.length - 1)) / 2;
    ctx.textAlign = "center";
    ctx.font = `600 22px ${BODY}`;
    spacing(ctx, "3px");
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    awards.forEach((a, i) => {
      ctx.fillText(a.label.toUpperCase(), x + widths[i] / 2, rowY + size + 30);
      x += widths[i] + between;
    });
    spacing(ctx, "0px");
    ctx.textBaseline = "alphabetic";
    y = rowY + size + 40;
  }

  // Three numbers.
  if (data.stats.length) {
    const top = Math.max(y + (awards.length ? 150 : 190), 1620);
    const colW = (STORY_W - 160) / data.stats.length;
    data.stats.forEach((stat, i) => {
      const x = 80 + colW * i + colW / 2;
      ctx.fillStyle = "#ffffff";
      ctx.font = `600 96px ${DISPLAY}`;
      ctx.fillText(stat.value, x, top);
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.font = `600 28px ${BODY}`;
      spacing(ctx, "4px");
      ctx.fillText(stat.label.toUpperCase(), x, top + 56);
      spacing(ctx, "0px");
    });
  }
}
