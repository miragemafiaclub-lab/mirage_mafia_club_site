import { Link } from "react-router";
import JoinClub from "../components/JoinClub";
import Schedule from "../components/Schedule";
import { SIGNUP_URL } from "../data/schedule";
import {
  EVENING_ORDER,
  MAFIA_SCHOOL_URL,
  MAP_URL,
  MIN_PRICE_ZL,
  PRICES_ZL,
  SCHOOL_PAGES,
  weeklySlots,
  type EveningKind,
} from "../data/visit";
import { firstTime } from "../i18n/firstTime";
import { useLang, useT } from "../i18n/lang";
import { schedule } from "../i18n/schedule";
import { STATIC_PAGES, localize } from "../routes";
import groupPhoto from "../assets/web/about-main-640.webp";
import { HERO_IMAGE as tableSrc } from "../components/heroImage";
import RuleIcon from "./RuleIcon";
import NextGameTicket from "../components/NextGameTicket";
import "./first-time.css";

function SignupLink({ className }: { className: string }) {
  const t = useT(firstTime);
  return (
    <a className={className} href={SIGNUP_URL} target="_blank" rel="noopener noreferrer" aria-label={t.signupLabel}>
      {t.signup} <span aria-hidden="true">↗</span>
    </a>
  );
}

/** "Вторник и пятница, 18:30" from the weekly schedule, or the copy's own line for evenings outside it. */
function useWhen(): (kind: EveningKind) => string | null {
  const t = useT(firstTime);
  const days = useT(schedule).daysFull;
  return (kind) => {
    const slots = weeklySlots(kind);
    if (!slots.length) return t.evenings[kind].when;
    return t.slots(
      slots.map((slot) => days[slot.dayIndex]),
      slots[0].time ?? (slots[0].usualTime ? t.usually(slots[0].usualTime) : t.timeInTelegram),
    );
  };
}

/** Ludna 2 (OpenStreetMap geocode), on an OpenStreetMap embed: no cookies, no API key. */
const CLUB_LAT = 52.2331;
const CLUB_LON = 21.03788;
const MAP_EMBED = `https://www.openstreetmap.org/export/embed.html?bbox=${CLUB_LON - 0.008},${CLUB_LAT - 0.0035},${CLUB_LON + 0.008},${CLUB_LAT + 0.0035}&layer=mapnik&marker=${CLUB_LAT},${CLUB_LON}`;

export default function FirstTimePage() {
  const t = useT(firstTime);
  const { lang } = useLang();
  const when = useWhen();

  const facts = [
    { value: t.facts.price(MIN_PRICE_ZL), sub: t.facts.priceSub },
    { value: t.facts.place, sub: t.facts.placeSub },
  ];

  return (
    <article className="first-time">
      <header className="first-time__intro">
        <div className="first-time__intro-text">
          <p className="page__eyebrow">{t.eyebrow}</p>
          <h1 className="page__title">{t.title}</h1>
          <p className="page__lead">{t.lead}</p>
          <div className="page__actions">
            <SignupLink className="page__btn page__btn--primary" />
            <a className="page__btn" href="#schedule">
              {t.schedule} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <dl className="first-time__facts">
            {facts.map((fact) => (
              <div key={fact.value}>
                <dt>{fact.value}</dt>
                <dd>{fact.sub}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Desktop: the club's table next to the text. Phones: one photo under the facts, the group shot hidden. */}
        <div className="first-time__photos">
          <img
            className="first-time__photo first-time__photo--main"
            src={tableSrc.src}
            srcSet={tableSrc.srcSet}
            sizes="(min-width: 1024px) 40vw, 100vw"
            width={tableSrc.width}
            height={tableSrc.height}
            alt={t.photoAlt.table}
            decoding="async"
          />
          <img
            className="first-time__photo first-time__photo--accent"
            src={groupPhoto}
            width={640}
            height={434}
            alt={t.photoAlt.group}
            loading="lazy"
            decoding="async"
          />
        </div>
      </header>

      <div className="first-time__section first-time__schedule">
        <Schedule />
      </div>

      <div className="first-time__section">
        <JoinClub id="ft-join" />
      </div>

      <section className="first-time__section" aria-labelledby="ft-evening">
        <h2 className="first-time__h2" id="ft-evening">
          {t.eveningTitle}
        </h2>
        <ol className="first-time__steps">
          {t.steps.map((step, i) => (
            <li key={step.title}>
              <span className="first-time__step-num" aria-hidden="true">
                <span className="first-time__step-pad">0</span>
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              {i === t.steps.length - 1 && (
                <Link className="first-time__link" to={localize(STATIC_PAGES.rating, lang)}>
                  {t.ratingLink} <span aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="first-time__section" aria-labelledby="ft-prices">
        <h2 className="first-time__h2" id="ft-prices">
          {t.pricesTitle}
        </h2>
        <p className="first-time__lead">{t.pricesLead}</p>
        <ul className="first-time__evenings">
          {EVENING_ORDER.map((kind, i) => {
            const copy = t.evenings[kind];
            return (
              <li className={`first-time__evening${i === 0 ? " is-recommended" : ""}`} key={kind}>
                {i === 0 && <p className="first-time__badge">{t.recommended}</p>}
                <h3>{copy.name}</h3>
                <p className="first-time__when">{when(kind)}</p>
                {copy.note && <p className="first-time__note">{copy.note}</p>}
                <p className="first-time__price">{t.zl(PRICES_ZL[kind])}</p>
              </li>
            );
          })}
        </ul>
        <p className="first-time__payment">{t.payment}</p>
      </section>

      <section className="first-time__section first-time__split" aria-labelledby="ft-find">
        <div>
          <h2 className="first-time__h2" id="ft-find">
            {t.findTitle}
          </h2>
          <p className="first-time__address">{t.address}</p>
          <p className="first-time__lead">{t.building}</p>
          <a className="page__btn first-time__map" href={MAP_URL} target="_blank" rel="noopener noreferrer" aria-label={t.mapLabel}>
            {t.map} <span aria-hidden="true">↗</span>
          </a>
          <div className="first-time__map-frame">
            <iframe src={MAP_EMBED} title={t.mapTitle} loading="lazy" referrerPolicy="no-referrer" />
          </div>
        </div>
        <ol className="first-time__route">
          {t.route.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </section>

      <section className="first-time__section" aria-labelledby="ft-rules">
        <h2 className="first-time__h2" id="ft-rules">
          {t.rulesTitle}
        </h2>
        <p className="first-time__lead">{t.rulesLead}</p>
        <ul className="first-time__rules">
          {t.rules.map((rule) => (
            <li className="first-time__rule" key={rule.title}>
              <span className="first-time__rule-icon">
                <RuleIcon id={rule.icon} />
              </span>
              <h3>{rule.title}</h3>
              <p>{rule.text}</p>
            </li>
          ))}
        </ul>
        <h3 className="first-time__prep-title">{t.prepTitle}</h3>
        <ul className="first-time__prep">
          {(Object.keys(SCHOOL_PAGES) as (keyof typeof SCHOOL_PAGES)[]).map((page) => (
            <li key={page}>
              <a
                className="first-time__link"
                href={SCHOOL_PAGES[page]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.prepLabel(t.prep[page])}
              >
                {t.prep[page]} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="first-time__section" aria-labelledby="ft-faq">
        <h2 className="first-time__h2" id="ft-faq">
          {t.faqTitle}
        </h2>
        <div className="first-time__faq">
          {t.faq.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary>{item.q}</summary>
              <p>
                {item.a}
                {item.school && (
                  <>
                    {" "}
                    <a
                      className="first-time__link"
                      href={MAFIA_SCHOOL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t.schoolLabel}
                    >
                      {t.school} <span aria-hidden="true">↗</span>
                    </a>
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="first-time__cta" aria-labelledby="ft-cta">
        <div>
          <h2 className="first-time__h2" id="ft-cta">
            {t.ctaTitle}
          </h2>
          <p className="first-time__lead">{t.ctaText}</p>
          <div className="page__actions">
            <SignupLink className="page__btn page__btn--primary" />
          </div>
        </div>
        <NextGameTicket className="first-time__ticket" />
      </section>
    </article>
  );
}
