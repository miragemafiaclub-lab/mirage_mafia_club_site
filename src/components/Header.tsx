import { useEffect, useRef, useState, type ComponentProps, type FocusEvent, type MouseEvent } from "react";
import { Link } from "react-router";
import logo from "../assets/web/logo-128.webp";
import { videoUrl } from "../data/youtube";
import { useYoutube } from "../hooks/useYoutube";
import { header, type NavPage } from "../i18n/header";
import { LANGS, useLang, useT } from "../i18n/lang";
import { videos } from "../i18n/videos";
import { useRoute, useSectionHref } from "../RouteContext";
import { STATIC_PAGES, localize, scheduleHref } from "../routes";
import "./Header.css";

/** Menu items in order, each a page of its own. Socials and contacts live in the footer. */
const NAV: NavPage[] = ["firstTime", "players", "rating", "tournaments"];
/** Must match the burger breakpoint in Header.css. */
const DESKTOP_QUERY = "(min-width: 1101px)";
const MENU_ID = "header-menu";

/** A link to a home-page section: a plain anchor on the home page, a router link from other pages. */
function SectionLink({ section, ...props }: { section: string } & Omit<ComponentProps<"a">, "href">) {
  const onHome = useRoute().page === "home";
  const href = useSectionHref()(section);
  return onHome ? <a href={href} {...props} /> : <Link to={href} {...props} />;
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
          aria-label={`${code.toUpperCase()}, ${t.langNames[code]}`}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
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

  const navItems = (onClick?: () => void) =>
    NAV.map((page) => (
      <li key={page}>
        <Link
          to={localize(STATIC_PAGES[page], route.lang)}
          aria-current={route.page === page ? "page" : undefined}
          onClick={onClick}
        >
          {t.pages[page]}
        </Link>
      </li>
    ));

  return (
    <header ref={headerRef} className={`header${menuOpen ? " is-menu-open" : ""}`} onBlur={onHeaderBlur}>
      <a className="header__skip" href="#main" onClick={skipToMain}>
        {t.skip}
      </a>

      <SectionLink className="header__brand" section="home" aria-label={t.homeLabel} onClick={closeMenu}>
        <img className="header__logo" src={logo} alt={t.logoAlt} width={44} height={44} />
      </SectionLink>

      <nav className="header__nav" aria-label={t.navLabel}>
        <ul>{navItems()}</ul>
      </nav>

      <div className="header__actions">
        <LiveBadge />
        <LangSwitch className="header__lang" />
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
          <ul className="header__menu-links">{navItems(closeMenu)}</ul>
        </nav>
        <div className="header__menu-footer">
          <Link className="header__cta header__menu-cta" to={scheduleHref(route.lang)} onClick={closeMenu}>
            {t.cta} <span aria-hidden="true">→</span>
          </Link>
          <div className="header__menu-row">
            <LangSwitch className="header__menu-lang" />
          </div>
        </div>
      </div>
    </header>
  );
}
