import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { useInView } from "../hooks/useInView";
import "./Players.css";
import { useLang, useT } from "../i18n/lang";
import { displayName } from "../i18n/translit";
import { players as playersDict } from "../i18n/players";
import { nickKey, rosterPlayer } from "../data/playerDirectory";
import { CHK_BASE, KCHK_BASE, playerTitle, type RosterPlayer } from "../data/players";
import { localize } from "../routes";
import NoPhoto from "./NoPhoto";
import RankTitle from "./RankTitle";
import { photoProps } from "../data/playerPhoto";
import { useRemembered } from "../pageMemory";

/** Shown width of the photo, for picking the WebP copy. */
const PHOTO_SIZES = "(max-width: 700px) 45vw, 260px";
/** Cards in the first row on a wide screen (two rows on a phone): their photos are not lazy. */
const EAGER_PHOTOS = 4;

/** Where the search field is shown (Players.css). */
const PHONE_QUERY = "(max-width: 640px)";

type GroupId = "chk" | "kchk";

const GROUPS: { id: GroupId; players: RosterPlayer[] }[] = [
  { id: "chk", players: CHK_BASE },
  { id: "kchk", players: KCHK_BASE },
];

/**
 * /players: the club's members. Tabs switch between the two groups; the whole group is a grid of cards,
 * each opening the player's page.
 */
export default function Players() {
  const t = useT(playersDict);
  const { lang } = useLang();
  const profileHref = (player: RosterPlayer) => localize(`/players/${rosterPlayer(player.nick)?.slug ?? ""}`, lang);
  const [active, setActive] = useRemembered("players-group", 0);
  const group = GROUPS[active];
  const copy = t.groups[group.id];
  const [gridRef, gridInView] = useInView<HTMLDivElement>(0.05);
  // Phones: a search over both groups (the field is shown on phones only, see Players.css).
  const [query, setQuery] = useState("");
  // Past 640px the field is hidden (a phone turned sideways): its results must not stay behind with no way to clear them.
  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    const onChange = () => {
      if (!phone.matches) setQuery("");
    };
    phone.addEventListener("change", onChange);
    return () => phone.removeEventListener("change", onChange);
  }, []);
  // Loose (case, spaces, emoji, ё/е) but literal: Latin look-alikes are not mixed in, so "мё" does not find "Metro".
  const key = nickKey(query);
  const shown = key
    ? GROUPS.flatMap((g) => g.players).filter((p) =>
        [p.nick, p.name, displayName(p.name, lang)].some((text) => nickKey(text).includes(key)),
      )
    : group.players;

  return (
    <section className="players" id="players">
      <div className="players__layout">
        <div className="players__intro">
          <p className="players__eyebrow">{t.eyebrow}</p>

          <div className="players__tabs" role="group" aria-label={t.tabsLabel}>
            {GROUPS.map((g, index) => (
              <button
                type="button"
                key={g.id}
                className={`players__tab${index === active ? " is-active" : ""}`}
                aria-pressed={index === active}
                onClick={() => {
                  setActive(index);
                  // A picked group replaces the search results (otherwise the tab would seem to do nothing).
                  setQuery("");
                }}
              >
                {t.groups[g.id].shortTitle}
                {t.groups[g.id].tabHint && <span className="players__tab-hint">{t.groups[g.id].tabHint}</span>}
              </button>
            ))}
          </div>

          <h1 className="players__title">{copy.title}</h1>
          <p className="players__subtitle">{copy.subtitle}</p>
          <p className="players__lead">{copy.description}</p>

          <label className="players__search">
            <span className="visually-hidden">{t.search.label}</span>
            <input
              type="search"
              value={query}
              placeholder={t.search.placeholder}
              autoComplete="off"
              enterKeyHint="search"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {/* Always in the page: a live region added together with its text is often not read out. */}
          <p className="players__empty" role="status">
            {key && shown.length === 0 ? t.search.empty(query.trim()) : ""}
          </p>
        </div>

        <div className={`players__grid${gridInView ? " is-in" : ""}`} ref={gridRef}>
          {shown.map((player, index) => (
            <Link
              className="players-card"
              style={{ "--i": index } as CSSProperties}
              key={player.nick}
              to={profileHref(player)}
            >
              <div className="players-card__photo" aria-hidden="true">
                {player.photo ? (
                  <img
                    {...photoProps(player.photo, PHOTO_SIZES)}
                    alt=""
                    width={300}
                    height={400}
                    // The first row is on screen at once (the page's largest picture): load it straight away.
                    loading={index < EAGER_PHOTOS ? "eager" : "lazy"}
                    fetchPriority={index < 2 ? "high" : undefined}
                    decoding="async"
                  />
                ) : (
                  <NoPhoto />
                )}
              </div>

              <div className="players-card__body">
                <div className="players-card__head">
                  <div className="players-card__who">
                    <p className="players-card__nick">{player.nick}</p>
                    <p className="players-card__name">{displayName(player.name, lang) || " "}</p>
                    {playerTitle(player, lang) && <RankTitle className="players-card__title" title={playerTitle(player, lang)!} />}
                  </div>
                </div>

                <div className="players-card__foot">
                  <p className="players-card__joined">
                    {t.joined}
                    <br />
                    <strong>{player.joinedAt}</strong>
                  </p>
                  <span className="players-card__arrow" aria-hidden="true">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
