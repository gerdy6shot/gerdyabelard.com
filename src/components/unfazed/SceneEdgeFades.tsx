import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import layers from "../../config/unfazed-layers.json";

type Props = {
  sceneRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  worldRef?: RefObject<HTMLDivElement | null>;
  entry?: boolean;
  exit?: boolean;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/** Fade only the background at the scene boundaries; figures render above these layers. */
export default function SceneEdgeFades({ sceneRef, stageRef, worldRef, entry = false, exit = false }: Props) {
  const entryRef = useRef<HTMLDivElement>(null);
  const exitRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Child layout effects run before parent refs are attached.
    const own = entryRef.current ?? exitRef.current;
    const scene = sceneRef.current ?? own?.closest("section") ?? null;
    const stage = stageRef.current ?? own?.closest<HTMLElement>(".scene-unfazed__stage, .scene-seated__stage") ?? null;
    if (!scene || !stage) return;
    const world = worldRef ? (worldRef.current ?? own?.parentElement ?? null) : null;

    const update = () => {
      const sr = scene.getBoundingClientRect();
      const st = stage.getBoundingClientRect();
      const h = st.height || window.innerHeight;
      if (st.bottom < -h || st.top > window.innerHeight + h) return;

      let scale = 1;
      let offset = 0;
      if (world) {
        const wr = world.getBoundingClientRect();
        if (!wr.height) return;
        scale = wr.height / layers.plate.height;
        offset = st.top - wr.top;
      }

      const place = (el: HTMLDivElement | null, top: number, length: number, opacity: number) => {
        if (!el) return;
        if (length <= 0.5 || opacity <= 0.001) {
          el.style.visibility = "hidden";
          return;
        }
        el.style.visibility = "visible";
        el.style.transform = `translate3d(0, ${(offset + top) / scale}px, 0) scaleY(${length / scale / 1000})`;
        el.style.opacity = opacity.toFixed(3);
      };

      const header =
        parseFloat(getComputedStyle(stage).getPropertyValue("--unfazed-header-height")) || 64;
      place(headerRef.current, header - st.top, 56, 1);

      if (entry) {
        const top = sr.top;
        if (top <= 0) {
          place(entryRef.current, 0, 0, 0);
        } else {
          const length = h * (0.24 + 0.26 * smooth((top - header) / Math.max(1, h - header)));
          const opacity = smooth(top / header);
          place(entryRef.current, -2, length + 2, opacity);
        }
      }

      if (exit) {
        const exited = window.innerHeight - sr.bottom;
        if (exited <= 0) {
          place(exitRef.current, 0, 0, 0);
        } else {
          // Keep the boundary fully dark while the fade grows upward from it.
          const length = h * (0.08 + 0.32 * smooth(exited / (h * 0.2)));
          place(exitRef.current, h - length, length + 2, 1);
        }
      }
    };

    let activeUntil = 0;
    let ticking = false;
    const tick = () => {
      update();
      if (performance.now() > activeUntil) {
        gsap.ticker.remove(tick);
        ticking = false;
      }
    };
    const schedule = () => {
      update();
      // Follow the remaining parallax scrub after scrolling stops.
      activeUntil = performance.now() + 1500;
      if (!ticking) {
        gsap.ticker.add(tick);
        ticking = true;
      }
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    if (world) observer.observe(world);
    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sceneRef, stageRef, worldRef, entry, exit]);

  return (
    <>
      <div ref={headerRef} className="scene-edge-fade scene-edge-fade--header" aria-hidden="true" />
      {entry && <div ref={entryRef} className="scene-edge-fade scene-edge-fade--entry" aria-hidden="true" />}
      {exit && <div ref={exitRef} className="scene-edge-fade scene-edge-fade--exit" aria-hidden="true" />}
    </>
  );
}
