import type { ReactNode } from "react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import "./pages.css";

/**
 * Header, content and footer for every page except the home page. `after` holds full-width sections (the home
 * page's own blocks, such as the podium) that bring their own padding and background, below the page's content.
 */
export default function PageLayout({ children, after }: { children: ReactNode; after?: ReactNode }) {
  if (after) {
    return (
      <>
        <Header />
        <main id="main" tabIndex={-1}>
          <div className="page page--with-after">{children}</div>
          {after}
        </main>
        <Footer />
      </>
    );
  }
  return (
    <>
      <Header />
      <main id="main" className="page" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
