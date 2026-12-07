import { useReducer, useRef, type CSSProperties, type PointerEvent } from "react";
import logo from "../assets/web/logo-480.webp";
import { CLUB_STATS } from "../data/clubStats";
import { warsawNow } from "../data/schedule";
import { buildMonths, type WinnerMonth } from "../data/winners";
import { useInView } from "../hooks/useInView";
import { useT } from "../i18n/lang";
import { winnersText } from "../i18n/winners";
import { BUILD_TIME } from "../site";
import "./Winners.css";
import { photoProps } from "../data/playerPhoto";

/** Shown width of the photo, for picking the WebP copy. */
const PHOTO_SIZES = "360px";

// The month list is fixed at build time (the site rebuilds whenever new winner data arrives),
// so the prerendered HTML and the live page show the same months.
const NOW = warsawNow(new Date(BUILD_TIME));
const MONTHS = buildMonths(NOW);

function latestWithWinner(months: WinnerMonth[]) {
  return [...months].reverse().find((month) => month.winner) ?? months[months.length - 1];
}

const MONTHLY_WINNERS = MONTHS.filter((month) => month.winner).length;

// Which side the new month slides in from: 1 from the right (→, an earlier month), -1 from the left (←, a later one).
type Direction = 1 | -1;

type View = {
  key: string;
  // 0 until the first change, so nothing slides on load.
  direction: Direction | 0;
  // The month that is on its way out; it stays until its exit has played.
  leaving: WinnerMonth | null;
};

type Change =
  | { type: "show"; key: string; towards?: Direction; still: boolean }
  | { type: "gone" };

function changeView(view: View, change: Change): View {
  if (change.type === "gone") return { ...view, leaving: null };
  if (change.key === view.key) return view;
  const from = MONTHS.findIndex((month) => month.key === view.key);
  const to = MONTHS.findIndex((month) => month.key === change.key);
  return {
    key: change.key,
    direction: change.towards ?? (to < from ? 1 : -1),
    leaving: change.still ? null : MONTHS[from],
  };
}

// A swipe across the card has to travel this far to turn the month.
const SWIPE_MIN = 40;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Shot({ month, onGone }: { month: WinnerMonth; onGone?: () => void }) {
  const t = useT(winnersText);
  const winner = month.winner;
  return (
    <div className={`winners__shot${onGone ? " is-leaving" : ""}`} onAnimationEnd={onGone}>
      {winner?.photo ? (
        <img {...photoProps(winner.photo, PHOTO_SIZES)} alt={onGone ? "" : t.photoAlt(winner.nick)} width={360} height={480} draggable={false} />
      ) : (
        <img className="winners__frame-logo" src={logo} alt="" width={480} height={480} draggable={false} />
      )}
    </div>
  );
}

function FrameText({ month, leaving }: { month: WinnerMonth; leaving?: boolean }) {
  const t = useT(winnersText);
  const winner = month.winner;
  return (
    <div className={`winners__frame-text${leaving ? " is-leaving" : ""}`} aria-hidden={leaving || undefined}>
      <p className="winners__frame-month">
        {t.months[month.month]} {month.year}
      </p>
      <p className="winners__frame-badge">{t.badge}</p>
      <p className="winners__frame-nick">{winner?.nick ?? t.soon}</p>
    </div>
  );
}

export default function Winners() {
  const t = useT(winnersText);
  const [view, change] = useReducer(changeView, {
    key: latestWithWinner(MONTHS).key,
    direction: 0,
    leaving: null,
  });
  const [showcaseRef, showcaseInView] = useInView<HTMLDivElement>(0.35);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const { key: activeKey, leaving } = view;
  const activeIndex = MONTHS.findIndex((month) => month.key === activeKey);
  const active = MONTHS[activeIndex];
  const winner = active.winner;
  const yearMonths = MONTHS.filter((month) => month.year === active.year);
  const sidebarMonths = [...yearMonths].reverse();

  const stats = [
    { value: String(MONTHLY_WINNERS), lines: t.stats.monthly },
    { value: CLUB_STATS.tournamentWins, lines: t.stats.wins },
    { value: CLUB_STATS.players, lines: t.stats.players },
    { value: "3+", lines: t.stats.years },
  ];

  function show(key: string, towards?: Direction) {
    change({ type: "show", key, towards, still: reducedMotion() });
  }

  // The newest month is shown first, so → (and a swipe to the left) goes back in time and ← comes forward.
  // Both wrap around the list, so they say which way the photo slides: in from the side of the arrow pressed.
  function step(towards: Direction) {
    show(MONTHS[(activeIndex - towards + MONTHS.length) % MONTHS.length].key, towards);
  }

  function onSwipeStart(event: PointerEvent) {
    swipeStart.current = { x: event.clientX, y: event.clientY };
  }

  function onSwipeEnd(event: PointerEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < SWIPE_MIN || Math.abs(x) < Math.abs(y)) return;
    // Dragging the photo to the left does what → does: an earlier month.
    step(x < 0 ? 1 : -1);
  }

  function onSwipeCancel() {
    swipeStart.current = null;
  }

  return (
    <div className="winners-page">
      <section className="winners" id="winners">
        <div className="winners__bg" aria-hidden="true">
          <img className="winners__watermark-logo" src={logo} alt="" width={480} height={480} loading="lazy" decoding="async" />
          <span className="winners__ring" />
        </div>

        <div className="winners__layout">
          <div className="winners__intro">
            <p className="winners__eyebrow">{t.eyebrow}</p>
            <h2 className="winners__title">
              <span className="winners__title-line">{t.titleLines[0]}</span>{" "}
              <span className="winners__title-line winners__title-line--accent">{t.titleLines[1]}</span>
            </h2>
            <p className="winners__lead">{t.lead}</p>

            <dl className="winners__stats">
              {stats.map((stat) => (
                <div className="winners__stat" key={stat.lines.join(" ")}>
                  <dt>{stat.value}</dt>
                  <dd>
                    {stat.lines[0]}
                    <br />
                    {stat.lines[1]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div
            className={`winners__showcase${showcaseInView ? " is-in" : ""}`}
            style={{ "--dir": view.direction } as CSSProperties}
            ref={showcaseRef}
          >
            <button
              type="button"
              className="winners__nav winners__nav--prev"
              onClick={() => step(-1)}
              aria-label={t.next}
            >
              ←
            </button>


            <div
              className="winners__card"
              onPointerDown={onSwipeStart}
              onPointerUp={onSwipeEnd}
              onPointerCancel={onSwipeCancel}
              onPointerLeave={onSwipeCancel}
            >
              <svg className="winners__card-lines" viewBox="0 0 360 480" preserveAspectRatio="none" aria-hidden="true">
                <path d="M-20 360 L380 100 M-20 400 L380 140 M-20 440 L380 180" />
              </svg>
              <div className="winners__frame">
                {leaving && (
                  <Shot month={leaving} onGone={() => change({ type: "gone" })} key={`out-${leaving.key}`} />
                )}
                <Shot month={active} key={active.key} />

                <div className="winners__frame-overlay">
                  {leaving && <FrameText month={leaving} leaving key={`out-${leaving.key}`} />}
                  <FrameText month={active} key={active.key} />
                </div>
                {winner && (
                  <a
                    className="winners__frame-link"
                    href={winner.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.profile(winner.nick)}
                  >
                    <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            </div>

            <button
              type="button"
              className="winners__nav winners__nav--next"
              onClick={() => step(1)}
              aria-label={t.prev}
            >
              →
            </button>
          </div>

          <div className="winners__side">
            <div className="winners__months">
              {sidebarMonths.map((month) => (
                <button
                  type="button"
                  key={month.key}
                  className={`winners__month${month.key === activeKey ? " is-active" : ""}`}
                  aria-pressed={month.key === activeKey}
                  onClick={() => show(month.key)}
                >
                  {t.months[month.month]}
                </button>
              ))}
            </div>

            <p className="winners__select-hint">
              {active.year}
              <br />
              <span>{t.selectMonth}</span>
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}
