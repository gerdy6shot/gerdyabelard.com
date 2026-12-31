import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import crtLayout from "./crt-layout.json";
import crtMedia from "./crt-media.json";
import BackdropVideo, { backdropVideo } from "./BackdropVideo";
import "./UnfazedScene.css";

/**
 * crt-layout.json coordinates: x and y are the TOP-LEFT corner, and x, y, w, h
 * are normalized 0–1 values relative to the inner .crt-tower box.
 * The tower box is the reference tower region (image x 0.090–0.959,
 * y 0.080–0.786), aspect 0.923. Desktop and mobile share these coordinates.
 * The stage contains a 3:4 reference frame: full width and bottom-aligned in
 * portrait, and height-fitted and centered in landscape.
 * rotation is in degrees; z is an integer stacking order.
 *
 * Stacking: void + stars < CRT tower (1) < floor cables & ambient reflection (2)
 * < floor contact shadow (3) < UNFAZED lockup (4) < standing figure (5).
 * The boots may overlap the top of the wordmark, so the figure sits in front
 * of the lockup and stays completely solid and unaltered.
 */

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PORTRAIT_QUERY = "(orientation: portrait)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface CrtLayoutEntry {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  z: number;
  cabinet?: "wood" | "black" | "silver";
  antenna?: boolean;
}

/**
 * Per-screen media, keyed by CRT id in crt-media.json.
 * null (or a missing key) = glowing CRT placeholder screen, no media.
 */
type CrtMediaEntry =
  | {
      kind: "image";
      src: string;
    }
  | {
      kind: "video";
      src: string;
      webm?: string;
      poster?: string;
    };

const mediaById = crtMedia as Record<string, CrtMediaEntry | null>;

function cabinetOf(value: string | undefined): "wood" | "black" | "silver" {
  if (value === "wood" || value === "silver") return value;
  return "black";
}

const layouts: { desktop: CrtLayoutEntry[]; mobile: CrtLayoutEntry[] } = {
  desktop: crtLayout.desktop.map((crt) => ({
    ...crt,
    cabinet: cabinetOf(crt.cabinet),
  })),
  mobile: crtLayout.mobile.map((crt) => ({
    ...crt,
    cabinet: cabinetOf(crt.cabinet),
  })),
};

function CrtScreenMedia({
  media,
  reduced,
  nearViewport,
  shouldPlay,
}: {
  media: CrtMediaEntry | null | undefined;
  reduced: boolean;
  nearViewport: boolean;
  shouldPlay: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !media || media.kind !== "video" || reduced || failed) return;

    video.muted = true;
    if (shouldPlay && !document.hidden) {
      const playing = video.play();
      if (playing) {
        playing.catch(() => {
          // Autoplay may be blocked; poster (or the glow) stays visible underneath.
        });
      }
    } else {
      video.pause();
    }
  }, [media, reduced, shouldPlay, failed, nearViewport]);

  // Glowing placeholder until a screen is configured, and if its media fails.
  if (!media || failed) return null;

  if (media.kind === "image") {
    return (
      <img
        className="crt__media"
        src={media.src}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  // Reduced motion: never play; show the poster when one is supplied,
  // otherwise the glowing placeholder.
  if (reduced) {
    if (!media.poster) return null;
    return (
      <img
        className="crt__media"
        src={media.poster}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      className="crt__media"
      poster={media.poster}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      disablePictureInPicture
      aria-hidden="true"
      onError={(event) => {
        if (event.target === event.currentTarget) setFailed(true);
      }}
    >
      {/* Sources attach only once Act II is near the viewport (lazy-load). */}
      {nearViewport && media.webm && <source src={media.webm} type="video/webm" />}
      {nearViewport && (
        <source src={media.src} type="video/mp4" onError={() => setFailed(true)} />
      )}
    </video>
  );
}

export default function UnfazedScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const [portrait, setPortrait] = useState(
    () => typeof window !== "undefined" && window.matchMedia(PORTRAIT_QUERY).matches,
  );
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );
  const [sceneNearViewport, setSceneNearViewport] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  useEffect(() => {
    const portraitQuery = window.matchMedia(PORTRAIT_QUERY);
    const onPortraitChange = () => setPortrait(portraitQuery.matches);
    portraitQuery.addEventListener("change", onPortraitChange);

    const reducedQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const onReducedChange = () => setReduced(reducedQuery.matches);
    reducedQuery.addEventListener("change", onReducedChange);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      portraitQuery.removeEventListener("change", onPortraitChange);
      reducedQuery.removeEventListener("change", onReducedChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSceneNearViewport(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  // Scrubbed GSAP scroll sequence across the 250vh runway.
  // The end state matches the static reference composition exactly.
  // The standing figure is NEVER animated or filtered.
  // Nothing starts from opacity 0: Act II stays visible before ScrollTrigger
  // runs and at every scroll position (only transforms are scrubbed).
  useGSAP(
    () => {
      const scene = sceneRef.current;
      if (!scene) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: REDUCED_MOTION_QUERY,
        },
        (context) => {
          if (context.conditions?.reduce) return;

          const tower = scene.querySelector<HTMLElement>(".crt-tower");
          const crts = Array.from(scene.querySelectorAll<HTMLElement>(".crt"));
          const floor = scene.querySelector<SVGElement>(".scene-unfazed__floor");
          const reflection = scene.querySelector<HTMLElement>(
            ".scene-unfazed__floor-reflection",
          );
          const title = scene.querySelector<HTMLElement>(".scene-unfazed__title");

          if (!tower || !title) return;

          // Stagger CRT rows from bottom to top using each CRT's normalized top %
          const sortedCrts = [...crts].sort(
            (a, b) => parseFloat(b.style.top || "0") - parseFloat(a.style.top || "0"),
          );

          const tl = gsap.timeline({
            defaults: { ease: "power2.out", force3D: true },
            scrollTrigger: {
              trigger: scene,
              start: "top 85%",
              end: "bottom bottom",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          });

          // 1. CRT tower rises into place with subtle row stagger
          tl.fromTo(
            tower,
            { yPercent: 6 },
            { yPercent: 0, duration: 0.45 },
            0,
          );

          tl.fromTo(
            sortedCrts,
            { y: 26 },
            { y: 0, duration: 0.32, stagger: 0.018 },
            0.02,
          );

          // 2. Floor cables and subtle ambient reflection settle in
          if (floor) {
            tl.fromTo(
              floor,
              { y: 10 },
              { y: 0, duration: 0.3 },
              0.18,
            );
          }

          if (reflection) {
            tl.fromTo(
              reflection,
              { scale: 0.96 },
              { scale: 1, duration: 0.34 },
              0.2,
            );
          }

          // 3. UNFAZED title tracks tight to its crisp final state
          tl.fromTo(
            title,
            { scaleX: 1.08, yPercent: 12, transformOrigin: "50% 50%" },
            { scaleX: 1, yPercent: 0, duration: 0.34 },
            0.32,
          );

          // 4. Hold the exact final reference-matched composition before handoff
          tl.to({}, { duration: 0.34 });
        },
      );

      return () => mm.revert();
    },
    { scope: sceneRef, dependencies: [portrait] },
  );

  // Refresh ScrollTrigger once media/fonts settle so pin & scrub offsets stay exact.
  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
  }, []);

  const crts = portrait ? layouts.mobile : layouts.desktop;
  const shouldPlayVideos = sceneNearViewport && tabVisible && !reduced;

  return (
    <section
      ref={sceneRef}
      id="scene-unfazed"
      className="scene-unfazed"
      data-scene="unfazed"
      aria-label="UNFAZED"
    >
      <div className="scene-unfazed__stage">
        <div className="scene-unfazed__glow" aria-hidden="true" />
        <div className="scene-unfazed__stars" aria-hidden="true" />
        {backdropVideo && <BackdropVideo sceneRef={sceneRef} config={backdropVideo} />}

        <div className="scene-unfazed__frame">
          <div className="crt-tower" aria-hidden="true">
            {crts.map((crt, index) => {
              const style: CSSProperties = {
                left: `${crt.x * 100}%`,
                top: `${crt.y * 100}%`,
                width: `${crt.w * 100}%`,
                height: `${crt.h * 100}%`,
                rotate: `${crt.rotation}deg`,
                zIndex: crt.z,
              };
              const tone = index % 3 === 1 ? "crt--warm" : "crt--cool";
              const cabinet = `crt--${crt.cabinet ?? "black"}`;
              const media = mediaById[crt.id] ?? null;
              return (
                <div
                  key={crt.id}
                  className={`crt ${tone} ${cabinet}`}
                  data-crt={crt.id}
                  style={style}
                >
                  {crt.antenna && (
                    <svg
                      className="crt__antenna"
                      viewBox="0 0 120 70"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M54 66 L10 6" />
                      <path d="M66 66 L112 4" />
                      <circle cx="10" cy="6" r="2.2" />
                      <circle cx="112" cy="4" r="2.2" />
                      <rect className="crt__antenna-base" x="46" y="62" width="28" height="8" rx="3" />
                    </svg>
                  )}
                  <div className="crt__screen">
                    <CrtScreenMedia
                      media={media}
                      reduced={reduced}
                      nearViewport={sceneNearViewport}
                      shouldPlay={shouldPlayVideos}
                    />
                    <div className="crt__tint" />
                    <div className="crt__scanlines" />
                    <div className="crt__glass" />
                  </div>
                  <div className="crt__controls">
                    <span className="crt__knob" />
                    <span className="crt__knob" />
                    <span className="crt__speaker" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="scene-unfazed__floor-reflection" aria-hidden="true" />

          <svg
            className="scene-unfazed__floor"
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <g className="scene-unfazed__cables">
              <path d="M250 18 C230 70 150 48 120 96 C86 148 210 168 280 132 C340 102 250 78 190 118 C120 164 70 190 20 210" />
              <path d="M430 8 C460 62 360 88 420 128 C480 168 620 140 700 176" />
              <path d="M1080 12 C1110 64 1220 42 1250 92 C1284 146 1160 176 1110 136 C1068 102 1180 78 1270 124 C1330 156 1390 150 1430 188" />
              <path d="M980 16 C950 70 1020 96 980 140 C950 172 880 176 840 204" />
              <path d="M560 10 C540 58 500 62 530 92 C580 132 820 78 910 112 C980 138 1040 118 1088 92" />
            </g>
          </svg>

          <div className="scene-unfazed__floor-shadow" aria-hidden="true" />

          <div className="scene-unfazed__lockup">
            <h1 className="scene-unfazed__title">
              <span className="scene-unfazed__wordmark">UNFAZED</span>
            </h1>
          </div>

          <div className="scene-unfazed__figure">
            <picture>
              <source srcSet="/images/gerdy-standing.webp" type="image/webp" />
              <img
                src="/images/gerdy-standing.png"
                alt="Gerdy Abelard standing in front of a tower of vintage CRT televisions"
                width={1500}
                height={1500}
                decoding="async"
                onLoad={() => ScrollTrigger.refresh()}
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}
