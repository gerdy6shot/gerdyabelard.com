import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import crtLayout from "./crt-layout.json";
import crtMedia from "./crt-media.json";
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
 * < stool contact shadow (3) < UNFAZED lockup (4) < seated figure (5).
 * In the reference the extended boot overlaps the top of the wordmark, so the
 * figure sits in front of the lockup and stays completely solid and unaltered.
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

type CrtMediaEntry =
  | {
      kind: "still";
      src: string;
      width: number;
      height: number;
      label: string;
      source: string;
    }
  | {
      kind: "video";
      mp4: string;
      webm: string;
      poster: string;
      width: number;
      height: number;
      duration: number;
      label: string;
      source: string;
    };

const mediaById = crtMedia as Record<string, CrtMediaEntry>;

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

// Neutral stand-in used only when /images/gerdy-seated.png fails to load.
function SeatedStandIn() {
  return (
    <svg
      className="scene-unfazed__standin"
      viewBox="0 0 400 640"
      aria-hidden="true"
      focusable="false"
    >
      <g className="scene-unfazed__stool">
        <ellipse cx="196" cy="414" rx="78" ry="11" />
        <path d="M139 418 L116 626 M165 423 L157 628 M230 423 L238 628 M253 418 L277 626" />
        <path d="M127 540 Q196 552 266 540" />
      </g>
      <g className="scene-unfazed__body">
        <ellipse cx="200" cy="65" rx="37" ry="51" />
        <path d="M183 103 L218 103 L222 137 L179 137 Z" />
        <path d="M180 130 C153 134 132 143 122 161 L105 216 C99 242 105 274 119 301 L151 354 C160 365 178 360 180 347 L158 282 L160 355 C158 383 151 404 153 425 L248 427 C253 400 244 375 242 349 L244 284 L224 351 C228 367 246 369 253 356 L285 294 C298 265 297 235 287 205 L274 160 C263 142 242 134 220 130 L200 145 Z" />
        <path d="M151 365 C126 371 115 391 119 419 L140 474 L145 584 L137 610 C132 625 141 633 159 633 L190 631 C202 628 202 617 191 608 L181 584 L183 462 L199 410 L190 365 Z" />
        <path
          className="scene-unfazed__crossed-leg"
          d="M238 362 C265 369 278 388 269 412 C258 435 226 442 190 442 L151 446 L177 490 L238 535 L281 558 C296 566 302 580 290 590 C279 599 263 589 250 578 L218 565 L151 526 C124 510 111 485 116 456 C119 429 139 414 166 407 L208 393 L215 365 Z"
        />
        <path d="M116 270 C104 291 112 315 130 333 L164 372 C174 384 191 384 203 375 L211 365 C237 348 265 327 279 306 C290 288 276 269 259 278 L218 326 L190 341 L151 281 C140 263 126 259 116 270 Z" />
      </g>
    </svg>
  );
}

function CrtScreenMedia({
  media,
  reduced,
  shouldPlay,
}: {
  media: CrtMediaEntry | undefined;
  reduced: boolean;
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
          // Autoplay may be blocked; poster stays visible underneath.
        });
      }
    } else {
      video.pause();
    }
  }, [media, reduced, shouldPlay, failed]);

  if (!media || failed) return null;

  if (media.kind === "still") {
    return (
      <img
        className="crt__media"
        src={media.src}
        alt=""
        width={media.width}
        height={media.height}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  if (reduced) {
    return (
      <img
        className="crt__media"
        src={media.poster}
        alt=""
        width={media.width}
        height={media.height}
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
      width={media.width}
      height={media.height}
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
      <source src={media.webm} type="video/webm" />
      <source src={media.mp4} type="video/mp4" onError={() => setFailed(true)} />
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
  const [figureMissing, setFigureMissing] = useState(false);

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
  // The seated figure is NEVER animated or filtered.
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
            { yPercent: 20, opacity: 0.15 },
            { yPercent: 0, opacity: 1, duration: 0.45 },
            0,
          );

          tl.fromTo(
            sortedCrts,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.32, stagger: 0.018 },
            0.02,
          );

          // 2. Floor cables and subtle ambient reflection settle in
          if (floor) {
            tl.fromTo(
              floor,
              { opacity: 0 },
              { opacity: 1, duration: 0.3 },
              0.18,
            );
          }

          if (reflection) {
            tl.fromTo(
              reflection,
              { opacity: 0 },
              { opacity: 1, duration: 0.34 },
              0.2,
            );
          }

          // 3. UNFAZED title tracks tight to its crisp final state
          tl.fromTo(
            title,
            { scaleX: 1.18, yPercent: 18, opacity: 0, transformOrigin: "50% 50%" },
            { scaleX: 1, yPercent: 0, opacity: 1, duration: 0.34 },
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
              const media = mediaById[crt.id];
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

          <div className="scene-unfazed__stool-shadow" aria-hidden="true" />

          <div className="scene-unfazed__lockup">
            <h1 className="scene-unfazed__title">
              <span className="scene-unfazed__wordmark">UNFAZED</span>
            </h1>
          </div>

          <div className="scene-unfazed__figure">
            <img
              src="/images/gerdy-seated.png"
              alt="Gerdy Abelard seated on a stool"
              width={596}
              height={989}
              hidden={figureMissing}
              onLoad={() => ScrollTrigger.refresh()}
              onError={() => setFigureMissing(true)}
            />
            {figureMissing && <SeatedStandIn />}
          </div>
        </div>
      </div>
    </section>
  );
}
