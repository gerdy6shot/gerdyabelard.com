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
 * Stacking: void + stars < CRT tower (1) < floor and cables (2) < UNFAZED
 * lockup (4) < seated figure (5). In the reference the extended boot overlaps
 * the top of the wordmark, so the figure sits in front of the lockup.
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

function UnfazedWordmark() {
  return (
    <svg
      className="scene-unfazed__wordmark"
      viewBox="0 0 1340 206"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M208.0 21.0 L245.0 22.0 L111.0 117.0 L101.0 128.0 L101.0 134.0 L105.0 139.0 L45.0 181.0 L37.0 181.0 L29.0 178.0 L22.0 172.0 L21.0 158.0 L24.0 152.0 L47.0 128.0 Z M299.0 21.0 L334.0 22.0 L263.0 86.0 L209.0 131.0 L178.0 150.0 L131.0 171.0 L107.0 178.0 L69.0 183.0 L129.0 139.0 L153.0 132.0 L178.0 118.0 L243.0 64.0 Z M358.0 21.0 L396.0 22.0 L393.0 63.0 L393.0 99.0 L396.0 98.0 L453.0 21.0 L488.0 21.0 L388.0 179.0 L331.0 178.0 L340.0 127.0 L340.0 117.0 L344.0 103.0 L345.0 87.0 Z M512.0 21.0 L619.0 21.0 L613.0 43.0 L518.0 44.0 L500.0 43.0 Z M662.0 21.0 L703.0 21.0 L705.0 23.0 L790.0 179.0 L736.0 179.0 L718.0 139.0 L664.0 139.0 L677.0 105.0 L703.0 103.0 L683.0 55.0 L679.0 57.0 L674.0 67.0 L624.0 179.0 L569.0 179.0 Z M976.0 21.0 L1009.0 21.0 L1030.0 44.0 L960.0 42.0 L964.0 40.0 L960.0 37.0 L962.0 35.0 L957.0 32.0 L956.0 25.0 L953.0 23.0 Z M1029.0 21.0 L1110.0 22.0 L1145.0 29.0 L1181.0 43.0 L1216.0 62.0 L1253.0 89.0 L1257.0 90.0 L1260.0 94.0 L1264.0 95.0 L1299.0 123.0 L1315.0 142.0 L1320.0 153.0 L1320.0 163.0 L1315.0 171.0 L1306.0 176.0 L1292.0 179.0 L1272.0 179.0 L1224.0 138.0 L1239.0 137.0 L1248.0 130.0 L1246.0 118.0 L1228.0 101.0 L1184.0 68.0 L1152.0 51.0 L1125.0 44.0 L1095.0 43.0 L1094.0 45.0 L1111.0 61.0 L1117.0 64.0 L1152.0 95.0 L1154.0 99.0 L1162.0 104.0 L1244.0 177.0 L1245.0 179.0 L1193.0 179.0 Z M337.0 41.0 L325.0 92.0 L245.0 178.0 L193.0 179.0 L205.0 165.0 L283.0 90.0 Z M505.0 53.0 L533.0 53.0 L527.0 68.0 L528.0 71.0 L593.0 71.0 L593.0 78.0 L589.0 87.0 L587.0 100.0 L512.0 101.0 L474.0 179.0 L422.0 179.0 L491.0 57.0 L493.0 54.0 Z M965.0 60.0 L975.0 71.0 L1046.0 71.0 L1073.0 100.0 L1000.0 101.0 L1000.0 105.0 L1024.0 137.0 L1125.0 137.0 L1164.0 179.0 L1000.0 178.0 L957.0 108.0 L957.0 104.0 L961.0 103.0 L967.0 94.0 L969.0 85.0 L967.0 79.0 L967.0 73.0 L968.0 74.0 L969.0 71.0 L965.0 71.0 L969.0 66.0 L967.0 64.0 L965.0 65.0 L963.0 61.0 Z M830.0 75.0 L835.0 79.0 L834.0 81.0 L836.0 83.0 L839.0 83.0 L847.0 89.0 L868.0 94.0 L862.0 115.0 L852.0 135.0 L854.0 138.0 L946.0 137.0 L952.0 142.0 L972.0 179.0 L804.0 179.0 L793.0 140.0 Z"
      />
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
          // Autoplay may be blocked; the poster remains visible.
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
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      onError={(event) => {
        if (event.target === event.currentTarget) setFailed(true);
      }}
    >
      <source src={media.webm} type="video/webm" />
      <source
        src={media.mp4}
        type="video/mp4"
        onError={() => setFailed(true)}
      />
    </video>
  );
}

export default function UnfazedScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const [figureMissing, setFigureMissing] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [portrait, setPortrait] = useState(
    () => typeof window !== "undefined" && window.matchMedia(PORTRAIT_QUERY).matches,
  );
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );

  useEffect(() => {
    const pq = window.matchMedia(PORTRAIT_QUERY);
    const rq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onPortrait = () => setPortrait(pq.matches);
    const onReduced = () => setReduced(rq.matches);
    pq.addEventListener("change", onPortrait);
    rq.addEventListener("change", onReduced);
    return () => {
      pq.removeEventListener("change", onPortrait);
      rq.removeEventListener("change", onReduced);
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNearViewport(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(scene);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);


  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: REDUCED_MOTION_QUERY,
        },
        (context) => {
          const scene = sceneRef.current;
          if (!scene || context.conditions?.reduce) return;

          const tower = scene.querySelector<HTMLElement>(".crt-tower");
          const crts = Array.from(scene.querySelectorAll<HTMLElement>(".crt"));
          const floor = scene.querySelector<HTMLElement>(".scene-unfazed__floor");
          const figure = scene.querySelector<HTMLElement>(".scene-unfazed__figure");
          const wordmark = scene.querySelector<HTMLElement>(".scene-unfazed__wordmark");
          if (!tower || !figure || !wordmark) return;

          // Sort CRTs bottom-to-top by their normalized vertical position so rows rise in sequence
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

          // 1. CRT tower rises into place with row-ordered stagger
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

          // 2. Floor and cables settle in
          if (floor) {
            tl.fromTo(floor, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.18);
          }

          // 3. Seated figure rises into place
          tl.fromTo(
            figure,
            { yPercent: 12, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.36 },
            0.22,
          );

          // 4. UNFAZED wordmark tracks tight into its exact final geometry
          tl.fromTo(
            wordmark,
            { scaleX: 1.24, yPercent: 22, opacity: 0, transformOrigin: "50% 50%" },
            { scaleX: 1, yPercent: 0, opacity: 1, duration: 0.34 },
            0.34,
          );

          // 5. Hold the exact reference-matched composition before releasing to #work-handoff
          tl.to({}, { duration: 0.32 });
        },
      );

      return () => mm.revert();
    },
    { scope: sceneRef, dependencies: [portrait] },
  );

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
  }, []);

  const layout = portrait ? layouts.mobile : layouts.desktop;
  const shouldPlay = nearViewport && tabVisible && !reduced;

  return (
    <section
      ref={sceneRef}
      id="scene-unfazed"
      className="scene-unfazed"
      data-scene="unfazed"
      aria-label="Unfazed"
    >
      <div className="scene-unfazed__stage">
        <div className="scene-unfazed__glow" aria-hidden="true" />
        <div className="scene-unfazed__stars" aria-hidden="true" />

        <div className="scene-unfazed__frame">
          <div className="crt-tower" aria-hidden="true">
            {layout.map((crt, index) => {
              const style = {
                left: `${crt.x * 100}%`,
                top: `${crt.y * 100}%`,
                width: `${crt.w * 100}%`,
                height: `${crt.h * 100}%`,
                rotate: `${crt.rotation}deg`,
                zIndex: crt.z,
              } satisfies CSSProperties;

              return (
                <div
                  key={crt.id}
                  className={`crt crt--${crt.cabinet ?? "black"} ${index % 2 === 0 ? "crt--cool" : "crt--warm"}`}
                  data-crt-id={crt.id}
                  style={style}
                >
                  {crt.antenna && (
                    <svg
                      className="crt__antenna"
                      viewBox="0 0 100 60"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M50 54 L16 4 M50 54 L86 2" />
                      <circle cx="16" cy="4" r="2.5" />
                      <circle cx="86" cy="2" r="2.5" />
                      <path className="crt__antenna-base" d="M35 60 Q37 47 50 47 Q63 47 65 60 Z" />
                    </svg>
                  )}
                  <div className="crt__screen">
                    <CrtScreenMedia
                      media={mediaById[crt.id]}
                      reduced={reduced}
                      shouldPlay={shouldPlay}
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

          <svg
            className="scene-unfazed__floor"
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="unfazed-floor-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1a1c1e" stopOpacity="0.15" />
                <stop offset="0.35" stopColor="#121416" stopOpacity="0.72" />
                <stop offset="1" stopColor="#070809" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <rect className="scene-unfazed__floor-plane" x="0" y="0" width="1440" height="440" fill="url(#unfazed-floor-fade)" />
            <g className="scene-unfazed__cables">
              <path d="M250 18 C230 70 150 48 120 96 C86 148 210 168 280 132 C340 102 250 78 190 118 C120 164 70 190 20 210" />
              <path d="M430 8 C460 62 360 88 420 128 C480 168 620 140 700 176" />
              <path d="M1080 12 C1110 64 1220 42 1250 92 C1284 146 1160 176 1110 136 C1068 102 1180 78 1270 124 C1330 156 1390 150 1430 188" />
              <path d="M980 16 C950 70 1020 96 980 140 C950 172 880 176 840 204" />
              <path d="M560 10 C540 58 500 62 530 92 C580 132 820 78 910 112 C980 138 1040 118 1088 92" />
            </g>
          </svg>

          <div className="scene-unfazed__lockup">
            <h1 aria-label="UNFAZED">
              <UnfazedWordmark />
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
