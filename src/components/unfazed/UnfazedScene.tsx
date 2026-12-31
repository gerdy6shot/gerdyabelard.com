import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import BackdropVideo, { backdropVideo } from "./BackdropVideo";
import "./UnfazedScene.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function UnfazedScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const hasBackdrop = backdropVideo !== null;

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
      className={`scene-unfazed${hasBackdrop ? " scene-unfazed--backdrop" : ""}`}
      data-scene="unfazed"
      aria-label="UNFAZED"
    >
      <div className="scene-unfazed__stage">
        {backdropVideo ? (
          <BackdropVideo sceneRef={sceneRef} config={backdropVideo} />
        ) : (
          /* Edge-to-edge bleed: the same photograph, covering the stage,
             enlarged, heavily blurred and darkened, so the starfield and
             floor continue past the 3:4 frame to every stage edge. */
          <div className="scene-unfazed__bleed" aria-hidden="true">
            <img src="/images/unfazed-photo.webp" alt="" decoding="async" />
          </div>
        )}
        <div className="scene-unfazed__frame">
          <picture className="scene-unfazed__picture">
            {hasBackdrop ? (
              <>
                {/* Sky/starfield around the tower is transparent so the
                    backdrop video shows through; TVs, antennas, cables,
                    Gerdy, floor and UNFAZED stay pixel-exact and opaque. */}
                <source srcSet="/images/unfazed-photo-cutout-wide.webp" type="image/webp" />
                <img
                  className="scene-unfazed__photo"
                  src="/images/unfazed-photo-cutout-wide.png"
                  alt="UNFAZED — Gerdy Abelard seated before a pyramid of vintage CRT televisions"
                  width={hasBackdrop ? 2400 : 1500}
                  height={2000}
                  decoding="async"
                  onLoad={() => ScrollTrigger.refresh()}
                />
              </>
            ) : (
              <>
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
              </>
            )}
          </picture>
        </div>
        <div className="scene-unfazed__vignette" aria-hidden="true" />
      </div>
    </section>
  );
}
