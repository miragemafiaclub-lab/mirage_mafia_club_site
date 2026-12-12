import { useEffect, useRef, useState, type ComponentProps, type FocusEvent, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router";
import logo from "../assets/web/logo-128.webp";
import { TELEGRAM_URL } from "../data/schedule";
import { YOUTUBE_URL, videoUrl } from "../data/youtube";
import { useYoutube } from "../hooks/useYoutube";
import { header, type NavPage } from "../i18n/header";
import { LANG_LABEL, LANGS, useLang, useT } from "../i18n/lang";
import { videos } from "../i18n/videos";
import { useRoute } from "../RouteContext";
import { STATIC_PAGES, localize, scheduleHref } from "../routes";
import "./Header.css";

const INSTAGRAM_URL = "https://instagram.com/mirage_mafia_club";
/** Menu items in order, each a page of its own; the newcomers' page sits last, next to the sign-up button. */
const NAV: NavPage[] = ["players", "rating", "tournaments", "hallOfFame", "firstTime"];
/** Must match the burger breakpoint in Header.css. */
const DESKTOP_QUERY = "(min-width: 1101px)";
const MENU_ID = "header-menu";

/**
 * The logo: the home page at its bare address ("/", not "/#home"). On the home page it scrolls back to the top and
 * drops any #section from the address instead of navigating.
 */
function HomeLink({ onClick, ...props }: Omit<ComponentProps<"a">, "href">) {
  const route = useRoute();
  const navigate = useNavigate();
  const to = localize("/", route.lang);
  const onHome = route.page === "home";
  return (
    <Link
      to={to}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!onHome || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (window.location.hash) navigate(to, { replace: true, preventScrollReset: true });
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    />
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21.5 3.5 2.8 10.9c-1.1.44-1.1 1.06-.2 1.34l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.2-2.1 4.5 3.3c.8.5 1.4.2 1.6-.8l3-14.1c.3-1.2-.4-1.7-1.2-1.4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M7.4 13.7 17.6 7l-8.3 8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 9.2v5.6l4.8-2.8L10 9.2Z" fill="currentColor" />
    </svg>
  );
}

function LangSwitch({ className }: { className: string }) {
  const { lang, setLang } = useLang();
  const t = useT(header);
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t.langLabel}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className="lang-switch__btn"
          lang={code}
          aria-pressed={lang === code}
          aria-label={`${LANG_LABEL[code]}, ${t.langNames[code]}`}
          onClick={() => setLang(code)}
        >
          {LANG_LABEL[code]}
        </button>
      ))}
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </svg>
  );
}

/**
 * The bar's language picker: one button with the current language, which opens the list of all three.
 * Closes on a pick or Escape (focus back on the button either way), and on a click or focus anywhere else.
 */
function LangMenu({ className }: { className: string }) {
  const { lang, setLang } = useLang();
  const t = useT(header);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = "lang-menu-list";

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className={`lang-menu ${className}`} ref={root}>
      <button
        ref={button}
        type="button"
        className="lang-menu__toggle"
        aria-expanded={open}
        aria-controls={listId}
        // The name starts with the visible "RU" / "UA" / "EN" so voice control ("click RU") finds the button.
        aria-label={`${LANG_LABEL[lang]}, ${t.langLabel}: ${t.langNames[lang]}`}
        onClick={() => setOpen((o) => !o)}
      >
        <GlobeIcon />
        <span lang={lang}>{LANG_LABEL[lang]}</span>
        <svg className="lang-menu__chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ul className="lang-menu__list" id={listId} hidden={!open}>
        {LANGS.map((code) => (
          <li key={code}>
            <button
              type="button"
              className="lang-menu__item"
              lang={code}
              aria-pressed={lang === code}
              onClick={() => {
                setLang(code);
                setOpen(false);
                // The picked item is hidden with the list: keep keyboard focus in the header, on the menu's button.
                button.current?.focus();
              }}
            >
              <b>{LANG_LABEL[code]}</b>
              <span>{t.langNames[code]}</span>
              {lang === code && (
                <svg className="lang-menu__check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLinks({ className }: { className: string }) {
  const t = useT(header);
  const v = useT(videos);
  const live = useYoutube()?.live ?? null;
  return (
    <>
      <a className={className} href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t.instagram}>
        <InstagramIcon />
      </a>
      <a className={className} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t.telegram}>
        <TelegramIcon />
      </a>
      {/* While a stream is on air the icon links straight to it (the header also shows the "Live" badge). */}
      <a
        className={className}
        href={live ? videoUrl(live.id) : YOUTUBE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={live ? v.liveBadge : t.youtube}
      >
        <YoutubeIcon />
      </a>
    </>
  );
}

/** While a stream is on air: a pulsing orange "Live" badge in the header, on every page and screen size. */
function LiveBadge() {
  const v = useT(videos);
  const live = useYoutube()?.live ?? null;
  if (!live) return null;
  return (
    <a className="header__live" href={videoUrl(live.id)} target="_blank" rel="noopener noreferrer" aria-label={v.liveBadge}>
      <span className="header__live-dot" aria-hidden="true" />
      <span className="header__live-text" aria-hidden="true">{v.liveShort}</span>
    </a>
  );
}

export default function Header() {
  const t = useT(header);
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const route = useRoute();

  // Another page shown without a menu click (browser Back/Forward): the menu must not stay open over it.
  const [menuPath, setMenuPath] = useState(route.path);
  if (menuPath !== route.path) {
    setMenuPath(route.path);
    setMenuOpen(false);
  }

  // While the menu is open: lock page scroll, close on Esc and when the window grows past the breakpoint.
  useEffect(() => {
    if (!menuOpen) return;

    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", onChange);

    return () => {
      body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onChange);
    };
  }, [menuOpen]);

  // After a page change (a click or browser Back) the pointer still rests where it was, often on a menu item of the
  // new page: its hover underline would look like a current-page mark. Hover styles wait for the pointer to move.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    el.classList.add("is-pointer-idle");
    const wake = () => el.classList.remove("is-pointer-idle");
    window.addEventListener("pointermove", wake, { once: true, passive: true });
    return () => window.removeEventListener("pointermove", wake);
  }, [route.path]);

  const closeMenu = () => setMenuOpen(false);

  // The skip link moves focus itself: a bare #main jump would also push a history entry and leave focus unset in some browsers.
  const skipToMain = (e: MouseEvent<HTMLAnchorElement>) => {
    const main = document.getElementById("main");
    if (!main) return;
    e.preventDefault();
    main.focus();
  };

  // Tabbing out of the header leaves the overlay behind: close it so it never covers the focused element.
  const onHeaderBlur = (e: FocusEvent<HTMLElement>) => {
    // relatedTarget is null for clicks on non-focusable spots (and buttons in Safari) — keep the menu then.
    const next = e.relatedTarget;
    if (menuOpen && next instanceof Node && !e.currentTarget.contains(next)) setMenuOpen(false);
  };

  // The bar's menu marks the open page with a line (header__nav-line) that slides to the new item between pages
  // (a View Transition, motion.css); the burger menu has no line, so the name stays unique.
  const navItems = (onClick?: () => void, withLine = false) =>
    NAV.map((page) => (
      <li key={page}>
        <Link
          to={localize(STATIC_PAGES[page], route.lang)}
          aria-current={route.page === page ? "page" : undefined}
          onClick={onClick}
        >
          {t.pages[page]}
          {withLine && route.page === page && <span className="header__nav-line" aria-hidden="true" />}
        </Link>
      </li>
    ));

  return (
    <header ref={headerRef} className={`header${menuOpen ? " is-menu-open" : ""}`} onBlur={onHeaderBlur}>
      <a className="header__skip" href="#main" onClick={skipToMain}>
        {t.skip}
      </a>

      <HomeLink className="header__brand" aria-label={t.homeLabel} onClick={closeMenu}>
        <img className="header__logo" src={logo} alt={t.logoAlt} width={44} height={44} />
      </HomeLink>

      <nav className="header__nav" aria-label={t.navLabel}>
        <ul>{navItems(undefined, true)}</ul>
      </nav>

      <div className="header__actions">
        <LiveBadge />
        <SocialLinks className="header__social" />
        <LangMenu className="header__lang" />
        <Link className="header__cta" to={scheduleHref(route.lang)} onClick={closeMenu}>
          <span className="header__cta-full">{t.cta}</span>
          <span className="header__cta-short">{t.ctaShort}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <button
          ref={burgerRef}
          type="button"
          className="header__burger"
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
          aria-label={menuOpen ? t.menuClose : t.menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="header__burger-lines" aria-hidden="true" />
        </button>
      </div>

      <div className="header__menu" id={MENU_ID} inert={!menuOpen}>
        <nav aria-label={t.menuLabel}>
          <ul className="header__menu-links">
            <li className="header__menu-home">
              <Link to={localize("/", route.lang)} aria-current={route.page === "home" ? "page" : undefined} onClick={closeMenu}>
                {t.home}
              </Link>
            </li>
            {navItems(closeMenu)}
          </ul>
        </nav>
        <div className="header__menu-footer">
          <Link className="header__cta header__menu-cta" to={scheduleHref(route.lang)} onClick={closeMenu}>
            {t.cta} <span aria-hidden="true">→</span>
          </Link>
          <div className="header__menu-row">
            <div className="header__menu-socials">
              <SocialLinks className="header__social" />
            </div>
            <LangSwitch className="header__menu-lang" />
          </div>
        </div>
      </div>
    </header>
  );
}
