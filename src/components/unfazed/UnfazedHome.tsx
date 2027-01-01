import { Link } from "react-router-dom";
import BodiesScene from "./BodiesScene";
import UnfazedScene from "./UnfazedScene";
import SeatedScene from "./SeatedScene";
import CollageFromConfig from "../collage/CollageFromConfig";
import "./unfazed.css";

export default function UnfazedHome() {
  const goHome = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="unfazed">
      <header className="unfazed-header">
        <Link
          to="/"
          onClick={goHome}
          className="unfazed-header__brand"
          aria-label="Gerdy Abelard home"
        >
          <span>GERDY</span>
          <span>ABELARD</span>
        </Link>
        <nav className="unfazed-header__nav" aria-label="Main navigation">
          <ul className="unfazed-header__list">
            <li>
              <Link to="/work">WORK</Link>
            </li>
            <li className="unfazed-header__divider" aria-hidden="true">
              |
            </li>
            <li>
              <a
                href="https://comviewmedia.com/art-world"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ART WORLD (comviewmedia.com, opens in a new tab)"
              >
                ART WORLD <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li className="unfazed-header__divider" aria-hidden="true">
              |
            </li>
            <li>
              <Link to="/ventures">VENTURES</Link>
            </li>
            <li className="unfazed-header__divider" aria-hidden="true">
              |
            </li>
            <li>
              <Link to="/about">ABOUT</Link>
            </li>
            <li className="unfazed-header__divider" aria-hidden="true">
              |
            </li>
            <li>
              <Link to="/contact">CONTACT</Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="unfazed-main">
        <BodiesScene />
        <UnfazedScene />
        <SeatedScene />
        <CollageFromConfig page="home-work" />
      </main>

      <footer className="unfazed-footer">
        <span>© GERDY ABELARD</span>
        <span className="unfazed-footer__divider" aria-hidden="true">
          |
        </span>
        <span>I BUILD THINGS FOR THE REAL WORLD</span>
      </footer>
    </div>
  );
}
