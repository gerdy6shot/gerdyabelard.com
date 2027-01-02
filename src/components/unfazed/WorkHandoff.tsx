import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import "./WorkHandoff.css";

const C = "/images/comviewmedia/";
const S = "/images/projects/shawty/shawty-";

// Swap these for any images. `work` picks the project a tile belongs to.
const WORK = [
  { title: "Motion & Directing", to: "/film" },
  { title: "Shawty, a short film", to: "/work" },
  { title: "Editorial Stills", to: "/archive" },
  { title: "Venture Systems", to: "/ventures" },
];
const TILES = [
  { src: "/images/work-small/11C1F314-7D4D-4397-B885-7322031B62A2.jpg", work: 0 },
  { src: "/images/work-small/shawty-48s.jpg", work: 1 },
  { src: "/images/work-small/367A1A36-DBEA-4479-A208-4733243D3885.jpg", work: 2 },
  { src: "/images/work-small/comviewmedia-og.jpg", work: 3 },
  { src: "/images/work-small/3F93AE2E-9D14-434B-996D-AA69150AB018.jpg", work: 0 },
  { src: "/images/work-small/shawty-96s.jpg", work: 1 },
  { src: "/images/work-small/466E1840-3160-4130-81D8-2A633816D7B0.jpg", work: 2 },
  { src: "/images/work-small/4B9CC685-E658-4686-9C80-F1C8A1F8F34B.jpg", work: 0 },
  { src: "/images/work-small/shawty-173s.jpg", work: 1 },
  { src: "/images/work-small/5B2D6299-114F-4212-ABDA-0FD0D1AFF831.jpg", work: 2 },
];

type Phase = "strip" | "ring" | "focus";
const DURATION: Record<Phase, number> = { strip: 2000, ring: 4500, focus: 3500 };

export default function WorkHandoff() {
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("strip");
  const [focus, setFocus] = useState(0);
  const [visible, setVisible] = useState(false);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (stage.current) io.observe(stage.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || still) return;
    const t = window.setTimeout(() => {
      if (phase === "ring") setPhase("focus");
      else {
        if (phase === "focus") setFocus((f) => (f + 1) % TILES.length);
        setPhase(phase === "strip" ? "ring" : "strip");
      }
    }, DURATION[phase]);
    return () => window.clearTimeout(t);
  }, [phase, visible, still]);

  // The ring turns while tiles stay upright.
  useEffect(() => {
    if (!visible || still || phase !== "ring") return;
    let id = 0;
    let last = performance.now();
    let turn = parseFloat(stage.current?.style.getPropertyValue("--turn") || "0");
    const tick = (now: number) => {
      turn += (now - last) * 0.012;
      last = now;
      stage.current?.style.setProperty("--turn", `${turn}deg`);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [phase, visible, still]);

  const shown = still ? "ring" : phase;
  const active = WORK[TILES[focus].work];

  return (
    <section id="work-handoff" className="work-handoff" data-scene="work-handoff" aria-label="Selected work">
      <div ref={stage} className={`orbit orbit--${shown}`}>
        <img className="orbit__backdrop" src={TILES[focus].src} alt="" />
        <h2 className="orbit__title">
          <span>Built for the</span>
          <span>real world</span>
        </h2>
        {TILES.map((tile, i) => (
          <button
            key={tile.src}
            type="button"
            className={`orbit__tile${i === focus ? " is-focus" : ""}`}
            style={{ "--i": i } as CSSProperties}
            aria-label={`Show ${WORK[tile.work].title}`}
            onClick={() => { setFocus(i); setPhase("focus"); }}
          >
            <img src={tile.src} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
        <Link to={active.to} className="orbit__caption">{active.title}</Link>
        <Link to="/work" className="orbit__all">All work</Link>
      </div>
    </section>
  );
}
