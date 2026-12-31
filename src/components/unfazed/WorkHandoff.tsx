import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./WorkHandoff.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface WorkCard {
  index: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  to: string;
  cta: string;
}

const SELECTED_WORK: WorkCard[] = [
  {
    index: "01",
    title: "Motion & Directing",
    category: "Film / Commercial",
    description:
      "High-contrast cinema optics, commercial campaigns, and visual narrative systems directed by Gerdy Abelard.",
    image: "/images/work-motion.jpg",
    alt: "Still frame from Gerdy Abelard motion directing reel",
    to: "/film",
    cta: "Watch Film",
  },
  {
    index: "02",
    title: "Shawty — Short Film",
    category: "Narrative / Direction",
    description:
      "Atmospheric character study shot in nocturnal sodium and CRT-lit interiors.",
    image: "/images/projects/shawty/shawty-48s.jpg",
    alt: "Frame from Shawty short film",
    to: "/work",
    cta: "View Work",
  },
  {
    index: "03",
    title: "Editorial Stills",
    category: "Photography / Archive",
    description:
      "Portraits, surreal monochrome studies, and sculptural editorial frames.",
    image: "/images/work-stills.jpeg",
    alt: "Editorial portrait photograph by Gerdy Abelard",
    to: "/archive",
    cta: "Open Archive",
  },
  {
    index: "04",
    title: "Venture Systems",
    category: "Comviewmedia / Ophionoir / Overhaultrain",
    description:
      "Independent brands, production architecture, and physical-world products built from the ground up.",
    image: "/images/ventures/comviewmedia-og.jpg",
    alt: "Comviewmedia venture visual",
    to: "/ventures",
    cta: "Explore Ventures",
  },
];

export default function WorkHandoff() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: REDUCED_MOTION_QUERY,
        },
        (context) => {
          const section = sectionRef.current;
          const surface = section?.querySelector<HTMLElement>(".work-handoff__surface");
          if (!section || !surface || context.conditions?.reduce) return;

          gsap.fromTo(
            surface,
            { filter: "blur(16px)", opacity: 0.35, scale: 0.97 },
            {
              filter: "blur(0px)",
              opacity: 1,
              scale: 1,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: section,
                start: "top 95%",
                end: "top 30%",
                scrub: 0.3,
                invalidateOnRefresh: true,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="work-handoff"
      className="work-handoff"
      data-scene="work-handoff"
      aria-label="Selected work"
    >
      <div className="work-handoff__surface">
        <div className="work-handoff__inner">
          <header className="work-handoff__head">
            <div>
              <p className="work-handoff__eyebrow">ACT III / SELECTED WORK</p>
              <h2 className="work-handoff__title">BUILT FOR THE REAL WORLD</h2>
            </div>
            <Link to="/work" className="work-handoff__cta">
              ALL WORK <span aria-hidden="true">→</span>
            </Link>
          </header>

          <div className="work-handoff__grid">
            {SELECTED_WORK.map((item) => (
              <article key={item.index} className="work-card">
                <Link to={item.to} className="work-card__link">
                  <div className="work-card__media">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="work-card__index" aria-hidden="true">
                      {item.index}
                    </span>
                  </div>
                  <div className="work-card__body">
                    <p className="work-card__category">{item.category}</p>
                    <h3 className="work-card__title">{item.title}</h3>
                    <p className="work-card__desc">{item.description}</p>
                    <span className="work-card__action">
                      {item.cta} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          <div className="work-handoff__footer-bar">
            <Link to="/work" className="work-handoff__primary">
              ENTER FULL ARCHIVE <span aria-hidden="true">→</span>
            </Link>
            <div className="work-handoff__quick-links">
              <Link to="/film">FILM</Link>
              <Link to="/archive">ARCHIVE</Link>
              <Link to="/ventures">VENTURES</Link>
              <Link to="/contact">CONTACT</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
