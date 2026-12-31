import { Link } from "react-router-dom";
import "./unfazed.css";

export default function UnfazedHome() {
  return (
    <div className="unfazed">
      <header className="unfazed-header">
        <Link to="/" className="unfazed-header__brand">
          GERDY ABELARD
        </Link>
        <span className="unfazed-header__divider" aria-hidden="true">
          |
        </span>
        <nav className="unfazed-header__nav" aria-label="Primary">
          <ul className="unfazed-header__list">
            <li>
              <Link to="/work">WORK</Link>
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
            <li>
              <Link to="/ventures">VENTURES</Link>
            </li>
            <li>
              <Link to="/about">ABOUT</Link>
            </li>
            <li>
              <Link to="/contact">CONTACT</Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="unfazed-main">
        <section
          id="scene-bodies"
          className="scene-bodies"
          data-scene="bodies"
          aria-label="Floating bodies"
        />
        <section
          id="scene-unfazed"
          className="scene-unfazed"
          data-scene="unfazed"
          aria-label="Unfazed"
        >
          <div className="scene-unfazed__stage" />
        </section>
        <section
          id="work-handoff"
          className="work-handoff"
          data-scene="work-handoff"
          aria-label="Selected work"
        />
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
