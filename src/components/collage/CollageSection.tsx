import { useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./CollageSection.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface CollageArtwork {
  src: string;
  alt: string;
  href?: string;
}

export interface CollageCta {
  label: string;
  href: string;
}

export interface CollageSectionProps {
  /** Stacked center title, one entry per line. */
  title: string[];
  /** 8–12 square artworks placed on the ring. */
  artworks: CollageArtwork[];
  /** Pre-blurred background. Defaults to a baked blur of the first artwork. */
  background?: string;
  eyebrow?: string;
  subtitle?: string;
  cta?: CollageCta;
  id?: string;
  /** "section" sits in the home page flow; "hero" tops an inner page. */
  variant?: "section" | "hero";
  className?: string;
}

const isExternal = (href: string) => /^(https?:\/\/|mailto:)/.test(href);

function ArtworkLink({
  art,
  index,
}: {
  art: CollageArtwork;
  index: number;
}) {
  const img = (
    <span className="collage__lift">
      <img src={art.src} alt={art.alt} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
  const cls = "collage__item";
  const style = { zIndex: index + 1 } as CSSProperties;
  if (!art.href) {
    return (
      <div className={cls} style={style}>
        {img}
      </div>
    );
  }
  if (isExternal(art.href)) {
    return (
      <a className={cls} style={style} href={art.href} target="_blank" rel="noopener noreferrer">
        {img}
      </a>
    );
  }
  return (
    <Link className={cls} style={style} to={art.href}>
      {img}
    </Link>
  );
}

export default function CollageSection({
  title,
  artworks,
  background,
  eyebrow,
  subtitle,
  cta,
  id,
  variant = "section",
  className,
}: CollageSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const bg = background ?? artworks[0]?.src;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const ring = ringRef.current;
      if (!section || !ring) return;
      const items = gsap.utils.toArray<HTMLElement>(ring.querySelectorAll(".collage__item"));
      const n = items.length;
      if (!n) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const state = { enter: reduce ? 1 : 0, angle: 0, boost: 0, scrollScale: 1 };
      let radius = 0;
      let tile = 0;
      let rowGap = 0;
      let visible = true;

      const measure = () => {
        const w = ring.clientWidth;
        tile = items[0].offsetWidth;
        radius = Math.max(0, w / 2 - tile / 2);
        rowGap = Math.min(tile * 0.62, (section.clientWidth * 0.92) / n);
      };

      const render = () => {
        const e = state.enter;
        const spin = state.angle;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + spin;
          const cx = Math.cos(a) * radius;
          const cy = Math.sin(a) * radius;
          const rowX = (i - (n - 1) / 2) * rowGap;
          let x = cx;
          let y = cy;
          let s = 1;
          if (e < 1) {
            const mx = (rowX + cx) / 2;
            const my = cy / 2;
            const len = Math.hypot(mx, my) || 1;
            const bow = radius * 0.42;
            const ctrlX = mx + (mx / len) * bow;
            const ctrlY = my + (my / len) * bow;
            const u = 1 - e;
            x = u * u * rowX + 2 * u * e * ctrlX + e * e * cx;
            y = 2 * u * e * ctrlY + e * e * cy;
            s = 0.58 + 0.42 * e;
          }
          items[i].style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(3)})`;
        }
        ring.style.transform = `scale(${state.scrollScale.toFixed(3)})`;
      };

      measure();
      render();

      const onResize = () => {
        measure();
        render();
      };
      window.addEventListener("resize", onResize);

      if (reduce) {
        return () => window.removeEventListener("resize", onResize);
      }

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "80px" },
      );
      io.observe(section);

      const playEntrance = () => {
        if (state.enter >= 1) return;
        gsap.to(state, {
          enter: 1,
          duration: 2.1,
          ease: "power3.out",
          onUpdate: render,
        });
      };

      const entrance = ScrollTrigger.create({
        trigger: section,
        start: "top 16%",
        once: true,
        onEnter: playEntrance,
      });
      if (section.getBoundingClientRect().top < window.innerHeight * 0.16) playEntrance();

      const scroll = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          state.boost += gsap.utils.clamp(-0.05, 0.05, v * 0.000012);
          const p = self.progress;
          state.scrollScale = 1 + Math.sin(p * Math.PI) * 0.055;
        },
      });

      const tick = (_t: number, dt: number) => {
        if (!visible) return;
        // counter-clockwise, one turn about every 52s, plus scroll boost
        state.angle -= (dt / 1000) * ((Math.PI * 2) / 52);
        state.angle -= state.boost;
        state.boost *= 0.9;
        render();
      };
      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener("resize", onResize);
        io.disconnect();
        entrance.kill();
        scroll.kill();
        gsap.ticker.remove(tick);
      };
    },
    { scope: sectionRef, dependencies: [artworks.length] },
  );

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`collage collage--${variant}${className ? ` ${className}` : ""}`}
      aria-label={title.join(" ")}
    >
      <div
        className="collage__bg"
        style={{ backgroundImage: `url(${bg})` }}
        aria-hidden="true"
      />
      <div className="collage__shade" aria-hidden="true" />
      <div className="collage__grain" aria-hidden="true" />

      <div className="collage__stage">
        {eyebrow ? <p className="collage__eyebrow">{eyebrow}</p> : null}
        <div ref={ringRef} className="collage__ring">
          {artworks.map((art, i) => (
            <ArtworkLink key={`${art.src}-${i}`} art={art} index={i} />
          ))}
          <h2 className="collage__title">
            {title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
        </div>
        {subtitle ? <p className="collage__subtitle">{subtitle}</p> : null}
        {cta ? (
          isExternal(cta.href) ? (
            <a className="collage__cta" href={cta.href} target="_blank" rel="noopener noreferrer">
              {cta.label} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <Link className="collage__cta" to={cta.href}>
              {cta.label} <span aria-hidden="true">→</span>
            </Link>
          )
        ) : null}
      </div>
    </section>
  );
}
