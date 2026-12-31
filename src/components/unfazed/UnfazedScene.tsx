import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BackdropVideo, { backdropVideo } from "./BackdropVideo";
import layers from "./unfazed-layers.json";
import "./UnfazedScene.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Act II, standing version.
 * Back to front: Video-4 backdrop < reflective floor (mirrored video) <
 * standing figure < UNFAZED lockup on the floor below his boots.
 * The standing figure is never filtered, tinted, shadowed, blended or faded;
 * the only motion applied to it is a vertical translation of the whole layer.
 */
export default function UnfazedScene() {
  const sceneRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
  }, []);

  const fig = layers.figure;

  return (
    <section
      ref={sceneRef}
      id="scene-unfazed"
      className="scene-unfazed scene-unfazed--standing"
      data-scene="unfazed"
      aria-label="UNFAZED"
      style={
        {
          "--fig-h-desktop": fig.desktop.height,
          "--floor-desktop": fig.desktop.floorLine,
          "--fig-h-mobile": fig.mobile.height,
          "--floor-mobile": fig.mobile.floorLine,
          "--sole": fig.soleInImage,
        } as CSSProperties
      }
    >
      <div className="scene-unfazed__stage">
        {backdropVideo && (
          <BackdropVideo sceneRef={sceneRef} figureRef={figureRef} config={backdropVideo} />
        )}

        <div ref={figureRef} className="scene-unfazed__standing">
          <picture>
            <source srcSet={fig.webp} type="image/webp" />
            <img
              src={fig.src}
              alt="Gerdy Abelard standing"
              width={1500}
              height={1500}
              decoding="async"
              onLoad={() => ScrollTrigger.refresh()}
            />
          </picture>
        </div>

        <div className="scene-unfazed__lockup">
          <h1 className="scene-unfazed__title">
            <span className="scene-unfazed__wordmark">UNFAZED</span>
          </h1>
        </div>
      </div>
    </section>
  );
}
