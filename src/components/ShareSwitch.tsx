import { useT } from "../i18n/lang";
import { hallOfFame as dict } from "../i18n/hallOfFame";
import "./ShareSwitch.css";

/**
 * Total awards or the share of 30+ tournaments: two halves of a pill with an orange thumb that slides under the
 * picked one. The Hall of Fame page and the home page's league card.
 */
export default function ShareSwitch({
  share,
  onChange,
  className = "",
}: {
  share: boolean;
  onChange: (share: boolean) => void;
  className?: string;
}) {
  const t = useT(dict);
  return (
    <div className={`share-switch${share ? " is-share" : ""} ${className}`.trim()} role="group" aria-label={t.countBy}>
      <span className="share-switch__thumb" aria-hidden="true" />
      <button type="button" aria-pressed={!share} onClick={() => onChange(false)}>
        {t.modes.total}
      </button>
      <button type="button" aria-pressed={share} onClick={() => onChange(true)}>
        {t.modes.share}
      </button>
    </div>
  );
}
