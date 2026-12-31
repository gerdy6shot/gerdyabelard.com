import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import backdropConfig from "./backdrop-video.json";
import layers from "./unfazed-layers.json";

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-bleed Video-4 backdrop behind the standing figure, plus a reflective
 * floor: a second <video> that plays the same file and is flipped with
 * scaleY(-1) around the floor line, so it always shows the same frame as the
 * backdrop (kept in sync by currentTime) without a second decode pipeline
 * being drawn by hand.
 *
 * Configure the media in backdrop-video.json. Layout and speeds live in
 * unfazed-layers.json.
 */
export type BackdropVideoConfig = {
  src: string;
  webm?: string;
  poster?: string;
} | null;

export const backdropVideo: BackdropVideoConfig =
  (backdropConfig as { backdropVideo: BackdropVideoConfig }).backdropVideo ?? null;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function BackdropVideo({
  sceneRef,
  figureRef,
  config,
}: {
  sceneRef: RefObject<HTMLElement | null>;
  figureRef: RefObject<HTMLElement | null>;
  config: NonNullable<BackdropVideoConfig>;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const reflectRef = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );
  const [near, setNear] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      query.removeEventListener("change", onChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Lazy: sources attach only once Act II is near the viewport.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(scene);
    return () => observer.disconnect();
  }, [sceneRef]);

  const shouldPlay = near && tabVisible && !reduced && !failed;

  useEffect(() => {
    const videos = [videoRef.current, reflectRef.current].filter(
      (v): v is HTMLVideoElement => Boolean(v),
    );
    if (!videos.length || reduced) return;
    for (const video of videos) {
      video.muted = true;
      if (shouldPlay) {
        const playing = video.play();
        if (playing) playing.catch(() => {});
      } else {
        video.pause();
      }
    }
  }, [shouldPlay, reduced, near]);

  // Keep the reflection on the same frame as the backdrop.
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const tick = () => {
      const master = videoRef.current;
      const mirror = reflectRef.current;
      if (master && mirror && master.readyState >= 2 && mirror.readyState >= 1) {
        if (Math.abs(master.currentTime - mirror.currentTime) > 0.045) {
          try {
            mirror.currentTime = master.currentTime;
          } catch {
            /* seeking can throw before metadata; ignore */
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, near]);

  // Parallax across the 250vh runway.
  // Backdrop: slowest (about 4vh total) with a slight scale.
  // Figure: faster (about 10vh total), translation of the whole layer only.
  // The floor line follows the figure's feet, so he always stands on it.
  useEffect(() => {
    const scene = sceneRef.current;
    const layer = layerRef.current;
    if (!scene || !layer || reduced) return;

    const media = Array.from(
      layer.querySelectorAll<HTMLElement>(".scene-unfazed__backdrop-media"),
    );
    const figure = figureRef.current;
    const floor = floorRef.current;
    const stage = scene.querySelector<HTMLElement>(".scene-unfazed__stage");

    const trigger = {
      trigger: scene,
      start: "top bottom",
      end: "bottom bottom",
      scrub: 0.35,
      invalidateOnRefresh: true,
    } as const;

    const tweens: gsap.core.Tween[] = [];
    const bgHalf = () => (window.innerHeight * layers.backdrop.parallaxVh) / 200;
    const fgHalf = () => (window.innerHeight * layers.figure.parallaxVh) / 200;

    tweens.push(
      gsap.fromTo(
        media,
        { y: () => -bgHalf(), scale: layers.backdrop.scaleFrom },
        {
          y: () => bgHalf(),
          scale: layers.backdrop.scaleTo,
          ease: "none",
          scrollTrigger: { ...trigger },
        },
      ),
    );

    if (figure) {
      tweens.push(
        gsap.fromTo(
          figure,
          { y: () => -fgHalf() },
          {
            y: () => fgHalf(),
            ease: "none",
            scrollTrigger: {
              ...trigger,
              onUpdate: (self) => {
                if (!floor || !stage) return;
                // Derived from progress so the floor line matches the figure's
                // rendered position on this same frame.
                const dy = -fgHalf() + self.progress * 2 * fgHalf();
                floor.style.setProperty("--floor-shift", `${dy}px`);
              },
            },
          },
        ),
      );
    }

    return () => {
      for (const tween of tweens) {
        tween.scrollTrigger?.kill();
        tween.kill();
      }
    };
  }, [reduced, figureRef, sceneRef]);

  const showPosterOnly = reduced || failed;

  const sources = (video: "main" | "reflect") =>
    near && !showPosterOnly ? (
      <>
        {config.webm && <source src={config.webm} type="video/webm" />}
        <source
          src={config.src}
          type="video/mp4"
          onError={video === "main" ? () => setFailed(true) : undefined}
        />
      </>
    ) : null;

  return (
    <>
      <div ref={layerRef} className="scene-unfazed__backdrop" aria-hidden="true">
        {showPosterOnly ? (
          config.poster ? (
            <img
              className="scene-unfazed__backdrop-media"
              src={config.poster}
              alt=""
              decoding="async"
            />
          ) : null
        ) : (
          <video
            ref={videoRef}
            className="scene-unfazed__backdrop-media"
            poster={config.poster}
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            disablePictureInPicture
            onError={(event) => {
              if (event.target === event.currentTarget) setFailed(true);
            }}
          >
            {sources("main")}
          </video>
        )}

      </div>

        {/* Reflective floor: the same footage, mirrored vertically around the
            floor line, masked to the area below his feet and faded out. */}
        <div ref={floorRef} className="scene-unfazed__reflect">
          <div className="scene-unfazed__reflect-mirror">
            <div className="scene-unfazed__reflect-frame">
            {showPosterOnly ? (
              config.poster ? (
                <img
                  className="scene-unfazed__backdrop-media"
                  src={config.poster}
                  alt=""
                  decoding="async"
                />
              ) : null
            ) : (
              <video
                ref={reflectRef}
                className="scene-unfazed__backdrop-media"
                poster={config.poster}
                muted
                loop
                playsInline
                preload="none"
                tabIndex={-1}
                disablePictureInPicture
              >
                {sources("reflect")}
              </video>
            )}
            </div>
          </div>
          <div className="scene-unfazed__reflect-shade" />
        </div>
    </>
  );
}
