import { Link, useSearchParams } from "react-router";
import { useHydrated } from "../hooks/useHydrated";
import { playerByImafiaId, thumbFor } from "../data/playerDirectory";
import type { RatingRow, Season } from "../data/rating";
import {
  formatNumber,
  podiumRows,
  winRate,
  type RankMetric,
} from "../data/ratingView";
import { useLang, useT } from "../i18n/lang";
import { rating as dict } from "../i18n/rating";
import { textLang } from "../i18n/translit";
import { localize } from "../routes";
import NoPhoto from "../components/NoPhoto";
import MemberBadge from "../components/MemberBadge";

/** The profile photo when there is one; the small table thumb otherwise; the club's lion as a last resort. */
export function PlayerPhoto({
  id,
  size,
  className,
}: {
  id: string;
  size: number;
  className: string;
}) {
  const src = playerByImafiaId(id)?.photo ?? thumbFor(id);
  return (
    <span className={className} aria-hidden="true">
      {src ? (
        <img src={src} alt="" width={size} height={size} decoding="async" />
      ) : (
        <NoPhoto />
      )}
    </span>
  );
}

/** The ways to show the top three, tried on the preview with ?top=0..5 (0 is the podium as it was). */
export const TOP_VARIANTS = [
  { id: "now", label: "0 · Сейчас" },
  { id: "table", label: "1 · Только таблица" },
  { id: "rows", label: "2 · Строки-лидеры" },
  { id: "steps", label: "3 · Пьедестал" },
  { id: "leader", label: "4 · Лидер крупно" },
  { id: "medals", label: "5 · Медали" },
] as const;

export type TopVariant = (typeof TOP_VARIANTS)[number]["id"];

/** The variant in the address (once the page is live, so the prerendered HTML and the first render agree). */
export function useTopVariant(): { variant: TopVariant; picking: boolean } {
  const [params] = useSearchParams();
  const hydrated = useHydrated();
  const n = hydrated ? params.get("top") : null;
  const found = TOP_VARIANTS.find((_, i) => String(i) === n);
  return {
    variant: found?.id ?? "now",
    picking: hydrated && params.has("top"),
  };
}

/** The preview's variant switch; goes once one is picked. */
export function TopPicker({ variant }: { variant: TopVariant }) {
  const [, setParams] = useSearchParams();
  return (
    <div className="top-pick" role="group" aria-label="Вариант топ-3">
      {TOP_VARIANTS.map((v, i) => (
        <button
          key={v.id}
          type="button"
          className={`top-pick__btn${v.id === variant ? " is-on" : ""}`}
          onClick={() =>
            setParams(
              (p) => {
                p.set("top", String(i));
                return p;
              },
              { replace: true, preventScrollReset: true },
            )
          }
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}

/** The numbers of one of the top three, all the same size: none of them is the headline. */
function TopStats({
  row,
  metric,
}: {
  row: RatingRow;
  metric: RankMetric | null;
}) {
  const t = useT(dict).podium.stats;
  const items: [string, string][] = [
    [t.avg, formatNumber(row.avg)],
    [t.points, formatNumber(row.points)],
    [t.games, String(row.games)],
    [t.wins, String(row.wins)],
    [t.winRate, `${Math.round(winRate(row))}%`],
  ];
  if (metric === "points") items.unshift(items.splice(1, 1)[0]);
  return (
    <dl className="top-stats">
      {items.map(([label, value]) => (
        <div className="top-stats__item" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A player's name, linking to their page when they have one. */
function TopName({ row }: { row: RatingRow }) {
  const { lang } = useLang();
  const player = playerByImafiaId(row.id);
  const nick = (
    <>
      <span className="top-name__text" lang={textLang(row.nick)}>
        {row.nick}
      </span>
      <MemberBadge id={row.id} />
    </>
  );
  return player ? (
    <Link
      className={`top-name${row.nick.length > 28 ? " is-long" : ""}`}
      to={localize(`/players/${player.slug}`, lang)}
      title={row.nick}
    >
      {nick}
    </Link>
  ) : (
    <span className={`top-name${row.nick.length > 28 ? " is-long" : ""}`} title={row.nick}>
      {nick}
    </span>
  );
}

function Medal({ place }: { place: number }) {
  const t = useT(dict);
  return (
    <span className={`top-medal is-${place}`}>
      <span aria-hidden="true">{place}</span>
      <span className="visually-hidden">{t.podium.place(place)}</span>
    </span>
  );
}

/** Variants 2–5: the same three players and numbers, laid out differently. */
function TopThree({
  variant,
  top,
  metric,
}: {
  variant: Exclude<TopVariant, "now" | "table">;
  top: RatingRow[];
  metric: RankMetric | null;
}) {
  const t = useT(dict);
  const order =
    variant === "steps" || variant === "medals"
      ? [top[1], top[0], top[2]]
      : top;
  if (variant === "leader") {
    const [first, ...rest] = top;
    return (
      <section className={`top3 top3--leader`} aria-label={t.podium.title}>
        <div className="top3__lead is-1">
          <PlayerPhoto id={first.id} size={220} className="top3__photo" />
          <div className="top3__lead-body">
            <Medal place={1} />
            <TopName row={first} />
            <TopStats row={first} metric={metric} />
          </div>
        </div>
        <ol className="top3__rest">
          {rest.map((row) => (
            <li key={row.id} className={`top3__item is-${row.place}`}>
              <PlayerPhoto id={row.id} size={96} className="top3__photo" />
              <div className="top3__body">
                <div className="top3__head">
                  <Medal place={row.place} />
                  <TopName row={row} />
                </div>
                <TopStats row={row} metric={metric} />
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <section className={`top3 top3--${variant}`} aria-label={t.podium.title}>
      <ol className="top3__list">
        {order.map((row) => (
          <li key={row.id} className={`top3__item is-${row.place}`}>
            {variant === "rows" && <Medal place={row.place} />}
            {variant === "medals" && <Medal place={row.place} />}
            <PlayerPhoto
              id={row.id}
              size={variant === "rows" ? 96 : 160}
              className="top3__photo"
            />
            <div className="top3__body">
              <TopName row={row} />
              <TopStats row={row} metric={metric} />
            </div>
            {variant === "steps" && (
              <div className="top3__step">
                <span>{row.place}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * The shown table's top three (counted rows) as a podium: 2 · 1 · 3 on wide screens, 1 on top of 2 · 3 on phones,
 * 1 · 2 · 3 for screen readers. The big number is what the places follow (average, or points where iMafia sorts by them).
 */
export default function RatingPodium({
  season,
  metric,
}: {
  season: Season;
  metric: RankMetric | null;
}) {
  const t = useT(dict);
  const { lang } = useLang();
  const { variant, picking } = useTopVariant();
  const top = podiumRows(season);
  if (top.length < 3) return picking ? <TopPicker variant={variant} /> : null;
  if (variant !== "now") {
    return (
      <>
        {picking && <TopPicker variant={variant} />}
        {variant !== "table" && (
          <TopThree variant={variant} top={top} metric={metric} />
        )}
      </>
    );
  }

  const body = (row: RatingRow) => (
    <>
      <span className="podium-card__place">
        <span aria-hidden="true">{row.place}</span>
        <span className="visually-hidden">{t.podium.place(row.place)}:</span>
      </span>
      <PlayerPhoto id={row.id} size={160} className="podium-card__photo" />
      <span
        className={`podium-card__nick${row.nick.length > 28 ? " is-long" : ""}`}
        lang={textLang(row.nick)}
        title={row.nick}
      >
        {row.nick}
        <MemberBadge id={row.id} />
      </span>
      <span className="podium-card__score">
        {metric === "points" ? formatNumber(row.points) : formatNumber(row.avg)}
        <small>
          {metric === "points" ? t.podium.points : t.podium.perGame}
        </small>
      </span>
      <span className="podium-card__chips">
        <span className="podium-card__chip">{t.podium.games(row.games)}</span>
        <span className="podium-card__chip">{t.podium.wins(row.wins)}</span>
        <span className="podium-card__chip">
          {Math.round(winRate(row))}%{" "}
          <span className="visually-hidden">{t.podium.winRate}</span>
        </span>
      </span>
    </>
  );

  return (
    <>
      {picking && <TopPicker variant={variant} />}
      <section className="podium-top" aria-label={t.podium.title}>
        <ol className="podium-top__list">
          {top.map((row) => {
            const player = playerByImafiaId(row.id);
            return (
              <li key={row.id} className={`podium-card is-place-${row.place}`}>
                {player ? (
                  <Link
                    className="podium-card__link"
                    to={localize(`/players/${player.slug}`, lang)}
                  >
                    {body(row)}
                  </Link>
                ) : (
                  <span className="podium-card__link">{body(row)}</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
