/** Line icons for the club rules on the first-time page. Decorative: each card's headline says the same. */
const PATHS = {
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2" />
      <path d="M11 18.5h2" />
      <path d="M3 3l18 18" />
    </>
  ),
  hand: (
    <>
      <path d="M8 12.5V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5" />
      <path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13" />
      <path d="M17 11a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-5.2-3L4.3 15.4a1.5 1.5 0 0 1 2.5-1.6L8 15" />
    </>
  ),
  gavel: (
    <>
      <path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10" />
      <path d="m16 16 6-6" />
      <path d="m8 8 6-6" />
      <path d="m9 7 8 8" />
      <path d="m21 11-8-8" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M5.3 5.3l13.4 13.4" />
    </>
  ),
  glass: (
    <>
      <path d="M8 21.5h8" />
      <path d="M12 15v6.5" />
      <path d="M7 2.5h10l-.8 7.5a4.2 4.2 0 0 1-8.4 0z" />
      <path d="M3 3l18 18" />
    </>
  ),
  vape: (
    <>
      <rect x="2" y="14" width="13" height="4" rx="1" />
      <path d="M15 15h3" />
      <path d="M18 11c0-2 2-2 2-4s-2-2-2-4" />
      <path d="M14 11c0-1.5 1.5-1.5 1.5-3" />
    </>
  ),
  smoke: (
    <>
      <path d="M2 2l20 20" />
      <path d="M12 12H2v4h14" />
      <path d="M22 12v4" />
      <path d="M18 12h-.5" />
      <path d="M7 12v4" />
      <path d="M18 8c0-2.5-2-2.5-2-5" />
      <path d="M22 8c0-2.5-2-2.5-2-5" />
    </>
  ),
  chair: (
    <>
      <path d="M7 2.5v10" />
      <path d="M17 2.5v10" />
      <path d="M7 2.5h10" />
      <path d="M7 7h10" />
      <path d="M5 12.5h14" />
      <path d="M6 12.5l-1 9" />
      <path d="M18 12.5l1 9" />
      <path d="M7.5 16.5h9" />
    </>
  ),
};

export type RuleIconId = keyof typeof PATHS;

export default function RuleIcon({ id }: { id: RuleIconId }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[id]}
    </svg>
  );
}
