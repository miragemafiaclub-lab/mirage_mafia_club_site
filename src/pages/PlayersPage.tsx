import Footer from "../components/Footer";
import Header from "../components/Header";
import Players from "../components/Players";

/** /players: the club's members (ЧК and КЧК), every one of a group at once. */
export default function PlayersPage() {
  return (
    <>
      <Header />
      <main id="main" className="players-page" tabIndex={-1}>
        <Players />
      </main>
      <Footer />
    </>
  );
}
