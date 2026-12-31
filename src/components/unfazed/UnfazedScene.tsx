import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./UnfazedScene.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function UnfazedScene() {
  const sceneRef = useRef<HTMLElement>(null);

  // Subtle scrubbed entrance of the unaltered photograph across the 250vh runway.
  // Starts visible (opacity >= 0.85) so Act II can never be left blank/invisible
  // if ScrollTrigger has not run yet, and holds at 100% unaltered state.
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

          const frame = scene.querySelector<HTMLElement>(".scene-unfazed__frame");
          if (!frame) return;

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

          tl.fromTo(
            frame,
            { scale: 0.96, opacity: 0.85 },
            { scale: 1, opacity: 1, duration: 0.55 },
            0,
          );

          // Hold full unaltered final frame through the rest of the sticky runway.
          tl.to({}, { duration: 0.45 });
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

  return (
    <section
      ref={sceneRef}
      id="scene-unfazed"
      className="scene-unfazed"
      data-scene="unfazed"
      aria-label="UNFAZED"
    >
      <div className="scene-unfazed__stage">
        <div className="scene-unfazed__frame">
          <picture className="scene-unfazed__picture">
            <source srcSet="/images/unfazed-photo.webp" type="image/webp" />
            <img
              className="scene-unfazed__photo"
              src="/images/unfazed-photo.jpg"
              alt="UNFAZED — Gerdy Abelard seated before a pyramid of vintage CRT televisions"
              width={1500}
              height={2000}
              decoding="async"
              onLoad={() => ScrollTrigger.refresh()}
            />
          </picture>
        </div>
      </div>
    </section>
  );
}
