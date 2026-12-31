import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import backdropConfig from "./backdrop-video.json";

gsap.registerPlugin(ScrollTrigger);

/**
 * Optional full-bleed backdrop video behind the Act II composition.
 * Configure it in backdrop-video.json:
 *   { "backdropVideo": { "src": "/media/x.mp4", "webm": "/media/x.webm", "poster": "/media/x.webp" } }
 * Set "backdropVideo": null to hide the layer and keep the previous look.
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
  config,
}: {
  sceneRef: RefObject<HTMLElement | null>;
  config: NonNullable<BackdropVideoConfig>;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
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
    const video = videoRef.current;
    if (!video || reduced) return;
    video.muted = true;
    if (shouldPlay) {
      const playing = video.play();
      if (playing) playing.catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlay, reduced, near]);

  // Parallax across the 250vh runway: the backdrop drifts slower than the
  // tower. Transform-only; the layer is oversized so no edge is revealed.
  useEffect(
    () => {
      const scene = sceneRef.current;
      const layer = layerRef.current;
      if (!scene || !layer || reduced) return;
      const media = layer.querySelector<HTMLElement>(".scene-unfazed__backdrop-media");
      if (!media) return;
      gsap.fromTo(
        media,
        { yPercent: -6, scale: 1.08 },
        {
          yPercent: 6,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: scene,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    [reduced],
  );

  const showPosterOnly = reduced || failed;

  return (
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
          {near && config.webm && <source src={config.webm} type="video/webm" />}
          {near && (
            <source
              src={config.src}
              type="video/mp4"
              onError={() => setFailed(true)}
            />
          )}
        </video>
      )}
    </div>
  );
}
