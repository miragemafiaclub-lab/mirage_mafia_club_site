import About from "../components/About";
import ClosingCta from "../components/ClosingCta";
import Footer from "../components/Footer";
import Header from "../components/Header";
import Hero from "../components/Hero";
import HomeLeague from "../components/HomeLeague";

/**
 * The club itself: who we are, the league (Hall of Fame podium, player of the month) and a way in. Newcomers' material (joining, schedule, rules)
 * lives on /first-time, the members on /players, the rating (with the month winners and videos) and tournaments on their own pages.
 */
export default function HomePage() {
  return (
    <>
      <Header />
      {/* Skip-link target (Header); tabIndex lets it take focus. */}
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <HomeLeague />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
