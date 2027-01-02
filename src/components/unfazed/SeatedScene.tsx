import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import layers from "../../config/unfazed-layers.json";
import crtMedia from "../../config/crt-media.json";
import SceneEdgeFades from "./SceneEdgeFades";
import FloorText, { FLOOR_ANGLE, FLOOR_ASPECT } from "./FloorText";
import "./SeatedScene.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Phones and tablets run out of memory on the full scene, so they get a lighter one.
const LITE = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;

type Quad = [number, number][];
type Screen = {
  id: string;
  quad: Quad;
  kind: "image" | "video" | null;
  src: string | null;
  webm: string | null;
  poster: string | null;
};

/** Homography from the element box (0,0)-(w,h) to a destination quad, as CSS matrix3d. */
function quadMatrix(w: number, h: number, quad: Quad): string {
  const src: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = quad[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];
    const div = A[col][col] || 1e-12;
    for (let k = col; k < n; k++) A[col][k] /= div;
    b[col] /= div;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const f = A[row][col];
      for (let k = col; k < n; k++) A[row][k] -= f * A[col][k];
      b[row] -= f * b[col];
    }
  }
  const [a, c, e, d, f, g, p, q] = b;
  // Column-major matrix3d. Maps x' = a x + c y + e, y' = d x + f y + g, w' = p x + q y + 1.
  return `matrix3d(${a}, ${d}, 0, ${p}, ${c}, ${f}, 0, ${q}, 0, 0, 1, 0, ${e}, ${g}, 0, 1)`;
}

function screenBox(quad: Quad) {
  const width = Math.max(
    Math.hypot(quad[1][0] - quad[0][0], quad[1][1] - quad[0][1]),
    Math.hypot(quad[2][0] - quad[3][0], quad[2][1] - quad[3][1]),
  );
  const height = Math.max(
    Math.hypot(quad[3][0] - quad[0][0], quad[3][1] - quad[0][1]),
    Math.hypot(quad[2][0] - quad[1][0], quad[2][1] - quad[1][1]),
  );
  return { width, height };
}

function CrtScreen({ screen }: { screen: Screen }) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const filled = screen.kind === "image" || screen.kind === "video";

  useEffect(() => {
    if (LITE || !filled || screen.kind !== "video") return;
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [filled, screen.kind]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !near) return;
    video.muted = true;
    const play = video.play();
    if (play) play.catch(() => {});
  }, [near]);

  if (!filled) return null;

  const { width, height } = screenBox(screen.quad);
  const ox = layers.plate.sourceX;
  const oy = layers.plate.sourceY;
  const plateQuad = screen.quad.map(([x, y]) => [x + ox, y + oy]) as Quad;

  return (
    <div
      ref={ref}
      className="scene-seated__crt"
      data-crt={screen.id}
      style={{
        width,
        height,
        transform: quadMatrix(width, height, plateQuad),
      }}
    >
      {screen.kind === "video" && LITE ? (
        <img className="scene-seated__crt-media" src={screen.poster ?? undefined} alt="" decoding="async" />
      ) : screen.kind === "video" ? (
        <video
          ref={videoRef}
          className="scene-seated__crt-media"
          poster={screen.poster ?? undefined}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          disablePictureInPicture
        >
          {near && screen.webm ? <source src={screen.webm} type="video/webm" /> : null}
          {near && screen.src ? <source src={screen.src} type="video/mp4" /> : null}
        </video>
      ) : screen.src ? (
        <img className="scene-seated__crt-media" src={screen.src} alt="" decoding="async" />
      ) : null}
      <span className="scene-seated__crt-glass" aria-hidden="true" />
    </div>
  );
}

function SkyVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const syncMotion = () => setReduced(motionQuery.matches);
    const syncMobile = () => setMobile(mobileQuery.matches);
    syncMotion();
    syncMobile();
    motionQuery.addEventListener("change", syncMotion);
    mobileQuery.addEventListener("change", syncMobile);
    return () => {
      motionQuery.removeEventListener("change", syncMotion);
      mobileQuery.removeEventListener("change", syncMobile);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced || mobile) return;
    video.muted = true;
    const play = video.play();
    if (play) play.catch(() => {});
    return () => video.pause();
  }, [reduced, mobile]);

  const posterOnly = reduced || mobile || failed;
  const media = posterOnly ? (
    <img className="scene-seated__sky-media" src={layers.skyVideo.poster} alt="" decoding="async" />
  ) : (
    <video
      ref={videoRef}
      className="scene-seated__sky-media"
      poster={layers.skyVideo.poster}
      muted
      loop
      playsInline
      preload="metadata"
      tabIndex={-1}
      disablePictureInPicture
      onError={() => setFailed(true)}
    >
      <source src={layers.skyVideo.webm} type="video/webm" />
      <source src={layers.skyVideo.src} type="video/mp4" />
    </video>
  );

  return (
    <div
      className="scene-seated__sky"
      aria-hidden="true"
      style={{
        opacity: layers.skyVideo.opacity,
        WebkitMaskImage: `url("${layers.skyVideo.mask}")`,
        maskImage: `url("${layers.skyVideo.mask}")`,
      }}
    >
      {media}
    </div>
  );
}

export default function SeatedScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const skyHostRef = useRef<HTMLDivElement>(null);
  const floorTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    const anchor = anchorRef.current;
    if (!stage || !world || !anchor) return;

    const layout = () => {
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const figure = figureRef.current;
      const floorText = floorTextRef.current;
      if (!figure || !floorText || sw <= 0 || sh <= 0) return;
      const portrait = sh >= sw;
      const f = layers.figure;
      const l = layers.lockup;
      const px = (n: number) => n + "px";

      // Preserve the existing foreground floor and figure placement.
      const reservedWidth = portrait
        ? Math.min(sw * l.mobileWidth, sh * 0.5)
        : Math.min(sw * l.desktopWidth, sh * l.maxHeightRatio);
      const reservedHeight = (width: number) => Math.round(width * 0.142 * 1.04);
      let bottom = Math.max(12, sh * l.bottom);
      let gap = Math.max(14, sh * l.gap);
      let feetY = sh - bottom - reservedHeight(reservedWidth) - gap;

      // Keep the complete tower above the foreground floor.
      const top = Math.max(8, sh * 0.012);
      const span = f.feetSourceY - l.towerTop;
      const fitHeight = (feetY - top) / span;
      let scale = portrait
        ? Math.min(sw / f.mobileFrameWidth, fitHeight)
        : Math.min(fitHeight, sw / layers.plate.sourceWidth);

      // On ultrawide screens, recover a little space below the figure so the
      // original plate and its sky still cover the full width.
      const coverScale = (sw + 2) / layers.plate.width;
      if (!portrait && scale < coverScale) {
        const needed = (coverScale - scale) * span;
        const lockHeight = reservedHeight(reservedWidth);
        const bottomSave = Math.max(0, bottom - Math.max(12, sh * 0.014));
        const gapSave = Math.max(0, gap - Math.max(14, sh * 0.022));
        const lockSave = lockHeight * 0.2;
        const available = bottomSave + gapSave + lockSave;
        if (needed > 0 && available >= needed + 1) {
          const ratio = (needed + 1) / available;
          bottom -= bottomSave * ratio;
          gap -= gapSave * ratio;
          feetY = sh - bottom - reservedHeight(reservedWidth * (1 - 0.2 * ratio)) - gap;
          scale = (feetY - top) / span;
        }
      }

      const cx = layers.plate.sourceX + layers.plate.sourceWidth / 2;
      const feetPlateY = layers.plate.sourceY + f.feetSourceY;
      world.style.transform = "scale(" + scale + ")";
      anchor.style.left = px(sw / 2 - cx * scale);
      anchor.style.top = px(feetY - feetPlateY * scale);
      anchor.dataset.scale = String(scale);

      // Keep the under-glass word attached to the floor, below the figure.
      const compression = Math.cos((FLOOR_ANGLE * Math.PI) / 180);
      const floorTop = feetY + Math.max(2, sh * 0.006);
      const floorBottom = sh - Math.max(10, sh * 0.024);
      const available = Math.max(20, floorBottom - floorTop);
      const maxWidth = portrait ? sw * 0.92 : Math.min(sw * 0.5, sh * 0.82);
      const floorWidth = Math.min(maxWidth, (available / compression) * FLOOR_ASPECT);
      const floorHeight = floorWidth / FLOOR_ASPECT;
      const floorCenter = (floorTop + floorBottom) / 2;
      floorText.style.width = px(floorWidth / scale);
      floorText.style.height = px(floorHeight / scale);
      floorText.style.left = px(cx - floorWidth / scale / 2);
      floorText.style.top = px(feetPlateY + (floorCenter - floorHeight / 2 - feetY) / scale);
      floorText.style.setProperty("--floor-blur", px(0.45 / scale));
      floorText.style.setProperty("--floor-perspective", px(Math.max(1200, floorWidth * 1.7) / scale));


      const visibleHeight = f.boundsBottom - f.boundsTop;
      const figureFraction = portrait ? f.mobileHeight : f.desktopHeight;

      // Foreground perspective: larger figure, feet closer to the viewer.
      const foregroundScale = portrait ? 0.98 : 1.02;
      const foregroundDepth = sh * (portrait ? 0.035 : 0.055);
      const figureScale =
        (sh * figureFraction * foregroundScale) / visibleHeight;

      // Keep the torso aligned with the TV stack while bringing the chair
      // forward onto the studio floor, closer to the UNFAZED floor lockup.
      const center = f.centerX;
      const foregroundFeetY = feetY + foregroundDepth;

      figure.style.width = px(1500 * figureScale);
      figure.style.height = px(2000 * figureScale);
      figure.style.left = px(sw / 2 - center * figureScale);
      figure.style.top = px(foregroundFeetY - f.boundsBottom * figureScale);

      // SEATED-LEFT: chair on the floor, lettering beside it.
      const wordW = portrait ? sw * 0.56 : Math.min(floorWidth, sw * 0.4);
      const wordH = wordW / FLOOR_ASPECT;
      const wordX = portrait ? sw * 0.69 : sw * 0.57;
      const size = Math.min(
        (sh * 0.4) / visibleHeight,
        (wordX - wordW / 2) / (f.boundsRight - f.boundsLeft),
      );
      const ground = Math.min(sh * 0.85, feetY + (sh - feetY) * 0.3); // RAISED
      floorText.style.width = px(wordW / scale);
      floorText.style.height = px(wordH / scale);
      floorText.style.left = px(cx + (wordX - sw / 2 - wordW / 2) / scale);
      floorText.style.top = px(feetPlateY + (ground - wordH * 0.6 - feetY) / scale);
      figure.style.width = px(1500 * size);
      figure.style.height = px(2000 * size);
      figure.style.left = px(wordX - wordW / 2 - f.boundsRight * size);
      figure.style.top = px(ground - f.boundsBottom * size);
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    document.fonts?.ready.then(() => {
      if (stage.isConnected) layout();
    });
    window.addEventListener("resize", layout);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", layout);
    };
  }, []);

  useGSAP(
    () => {
      const scene = sceneRef.current;
      const world = anchorRef.current;
      const figure = figureRef.current;
      if (!scene || !world || !figure) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: REDUCED_MOTION_QUERY,
        },
        (context) => {
          if (context.conditions?.reduce) return;
          const sky = skyHostRef.current;
          const trigger = {
            trigger: scene,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          };
          const vh = () => window.innerHeight / 100;
          gsap.fromTo(
            world,
            { y: () => layers.plate.parallaxVh * vh() * 0.5 },
            { y: () => -layers.plate.parallaxVh * vh() * 0.5, ease: "none", scrollTrigger: trigger },
          );
          gsap.fromTo(
            figure,
            { y: () => layers.figure.parallaxVh * vh() * 0.5 },
            { y: () => -layers.figure.parallaxVh * vh() * 0.5, ease: "none", scrollTrigger: { ...trigger } },
          );
          if (sky) {
            // Sky video lives inside the plate world, so offset it back toward
            // the slower drift. Net travel = skyVideo.parallaxVh.
            const delta = layers.plate.parallaxVh - layers.skyVideo.parallaxVh;
            gsap.fromTo(
              sky,
              { y: () => -delta * vh() * 0.5 },
              { y: () => delta * vh() * 0.5, ease: "none", scrollTrigger: { ...trigger } },
            );
          }
        },
      );
      return () => mm.revert();
    },
    { scope: sceneRef },
  );

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
  }, []);


  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const update = () => {
      const top = scene.getBoundingClientRect().top;
      const vh = window.innerHeight || 1;
      // 1 while the section is still below the viewport top, 0 once pinned.
      const t = Math.min(1, Math.max(0, top / (vh * 0.42)));
      scene.style.setProperty("--seated-blend", t.toFixed(3));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const screens = crtMedia.screens as Screen[];

  return (
    <section
      ref={sceneRef}
      id="scene-seated"
      className="scene-seated scene-seated--layered"
      data-scene="seated"
      aria-label="UNFAZED"
    >
      <div ref={stageRef} className="scene-seated__stage">
        <div className="scene-seated__blend" aria-hidden="true" />
        <div ref={anchorRef} className="scene-seated__anchor">
        <div
          ref={worldRef}
          className="scene-seated__world"
          style={{ width: layers.plate.width, height: layers.plate.height }}
        >
          <picture>
            <source srcSet={LITE ? "/images/layers/unfazed-plate-mobile.webp" : layers.plate.webp} type="image/webp" />
            <img
              className="scene-seated__plate"
              src={layers.plate.jpg}
              alt="UNFAZED — Gerdy Abelard seated before a pyramid of vintage CRT televisions"
              width={layers.plate.width}
              height={layers.plate.height}
              decoding="async"
              onLoad={() => ScrollTrigger.refresh()}
            />
          </picture>
          {layers.videoInSky && !LITE ? (
            <div ref={skyHostRef} className="scene-seated__sky-host">
              <SkyVideo />
            </div>
          ) : null}
          <div className="scene-seated__screens" aria-hidden="true">
            {screens.map((screen) => (
              <CrtScreen key={screen.id} screen={screen} />
            ))}
          </div>
          <FloorText floorRef={floorTextRef} />
          <SceneEdgeFades
            sceneRef={sceneRef}
            stageRef={stageRef}
            worldRef={worldRef}
            exit
          />
        </div>
        </div>
        <div
          ref={figureRef}
          className="scene-seated__figure"
        >
          <picture>
            <source srcSet={layers.figure.webp} type="image/webp" />
            <img
              src={layers.figure.png}
              alt=""
              width={1500}
              height={2000}
              decoding="async"
            />
          </picture>
        </div>
      </div>
    </section>
  );
}
