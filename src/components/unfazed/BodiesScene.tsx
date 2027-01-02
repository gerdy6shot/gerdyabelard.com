import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./BodiesScene.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Muted 8.0s loop of Gerdy's footage of dancers falling and floating in a black
// void (native 1100x720 from Video-3.mp4; see public/media/README.md).
// ACT1-PHONE
const BODIES_VIDEO = window.matchMedia("(max-width: 900px), (pointer: coarse)").matches
  ? "/media/bodies-act1-small.mp4"
  : "/media/bodies-act1.mp4";
const BODIES_POSTER = "/media/bodies-act1.webp";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export default function BodiesScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches,
  );
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia(REDUCED_MOTION);
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const syncMotion = () => setReduced(motionQuery.matches);
    const syncMobile = () => setMobile(mobileQuery.matches);
    motionQuery.addEventListener("change", syncMotion);
    mobileQuery.addEventListener("change", syncMobile);
    return () => {
      motionQuery.removeEventListener("change", syncMotion);
      mobileQuery.removeEventListener("change", syncMobile);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: REDUCED_MOTION,
        },
        (context) => {
          const media = sceneRef.current?.querySelector<HTMLElement>(".scene-bodies__media");
          if (!media || context.conditions?.reduce) return;

          gsap.fromTo(
            media,
            { yPercent: 0, scale: 1 },
            {
              yPercent: -12,
              scale: 1.02,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: sceneRef.current,
                start: "top top",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
          // Finish fading before Act I leaves the viewport.
          gsap.fromTo(
            media,
            { opacity: 1 },
            {
              opacity: 0,
              ease: "sine.inOut",
              scrollTrigger: {
                trigger: sceneRef.current,
                start: "top top",
                end: "bottom 25%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: sceneRef },
  );

  useEffect(() => {
    const scene = sceneRef.current;
    const video = videoRef.current;
    if (!scene || !video || reduced || failed) return;

    let visible = false;
    let active = true;
    video.muted = true;

    const sync = () => {
      if (!active) return;
      if (visible && !document.hidden) {
        const playing = video.play();
        if (playing) {
          playing.catch(() => {
            // Autoplay can be interrupted by pausing or blocked by the browser;
            // the poster underneath remains visible in that case.
          });
        }
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0;
        sync();
      },
      { threshold: 0 },
    );
    observer.observe(scene);
    document.addEventListener("visibilitychange", sync);
    if (video.error) setFailed(true);

    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [reduced, mobile, failed]);

  const posterOnly = reduced || failed;

  return (
    <section
      ref={sceneRef}
      id="scene-bodies"
      className="scene-bodies"
      data-scene="bodies"
      aria-label="Floating bodies"
    >
      <div className="scene-bodies__media" aria-hidden="true">
        {posterOnly ? (
          <img
            className="scene-bodies__video"
            src={BODIES_POSTER}
            alt=""
            decoding="async"
          />
        ) : (
          <video
            ref={videoRef}
            className="scene-bodies__video"
            poster={BODIES_POSTER}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
            onError={(event) => {
              if (event.target === event.currentTarget) setFailed(true);
            }}
          >
            <source
              src={BODIES_VIDEO}
              type="video/mp4"
              onError={() => setFailed(true)}
            />
          </video>
        )}
      </div>
      <div className="scene-bodies__vignette" aria-hidden="true" />
      <div className="scene-bodies__grain" aria-hidden="true" />
      <div className="scene-bodies__fade" aria-hidden="true" />
      <div className="scene-header-track" aria-hidden="true">
        <div className="scene-header-fade" />
      </div>
      <div className="scene-bodies__content" />
    </section>
  );
}
