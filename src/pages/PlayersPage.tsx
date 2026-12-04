import { useLayoutEffect, useRef, useState } from "react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import PlayerRoster from "../components/PlayerRoster";
import Players from "../components/Players";

/** /players: the club's members (ЧК and КЧК). The full roster of a group opens over the page, as it did on home. */
export default function PlayersPage() {
  const [rosterGroup, setRosterGroup] = useState<"chk" | "kchk" | null>(null);
  // Page scroll position before the roster opened, restored when it closes.
  const savedScroll = useRef(0);
  const prevGroup = useRef(rosterGroup);

  const openRoster = (groupId: "chk" | "kchk") => {
    savedScroll.current = window.scrollY;
    setRosterGroup(groupId);
  };

  // The roster replaces the whole page: start it at the top, and return to where the user was on close.
  useLayoutEffect(() => {
    if (prevGroup.current === rosterGroup) return;
    prevGroup.current = rosterGroup;
    window.scrollTo({ top: rosterGroup ? 0 : savedScroll.current, behavior: "instant" });
  }, [rosterGroup]);

  if (rosterGroup) {
    return <PlayerRoster groupId={rosterGroup} onClose={() => setRosterGroup(null)} />;
  }

  return (
    <>
      <Header />
      <main id="main" className="players-page" tabIndex={-1}>
        <Players onOpenRoster={openRoster} titleTag="h1" />
      </main>
      <Footer />
    </>
  );
}
