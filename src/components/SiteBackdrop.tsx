import { useEffect } from "react";
import "./SiteBackdrop.css";

/** Floating bodies that play normally and drift with the scroll. */
const SCENES = [
  // [container, class, element to stay behind]
  [".scene-unfazed__stage", "bodies--standing", ".scene-unfazed__standing"],
  [".scene-seated__stage", "bodies--seated", ""],
  [".work-handoff", "bodies--work", ""],
] as const;

export default function SiteBackdrop() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const made = new Set<HTMLVideoElement>();
    const seen = new Set<Element>();
    const play = (v: HTMLVideoElement) => void v.play().catch(() => {});

    // Only videos on screen play, which keeps phones smooth.
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) { seen.add(v); play(v); }
        else { seen.delete(v); v.pause(); }
      }
    });

    const add = (host: Element, cls: string, before: Element | null) => {
      const v = document.createElement("video");
      v.className = `bodies ${cls}`;
      v.src = "/media/bodies-site.mp4";
      v.muted = v.loop = v.playsInline = true;
      v.preload = "metadata";
      v.setAttribute("aria-hidden", "true");
      host.insertBefore(v, before);
      made.add(v);
      io.observe(v);
    };

    let raf = 0;
    const update = () => {
      raf = 0;
      for (const [box, cls, front] of SCENES) {
        const host = document.querySelector(box);
        if (host && !host.querySelector(`.${cls}`)) add(host, cls, front ? host.querySelector(front) : null);
      }
      // Other pages get one background layer.
      const home = document.querySelector(".unfazed");
      const base = document.querySelector(".bodies--base");
      if (!home && !base) add(document.body, "bodies--base", null);
      if (home && base) { (base as HTMLVideoElement).pause(); base.remove(); }

      const act1 = document.querySelector<HTMLVideoElement>(".scene-bodies__video");
      if (act1 && !seen.has(act1)) io.observe(act1);

      for (const v of made) {
        if (!v.isConnected) { made.delete(v); seen.delete(v); io.unobserve(v); continue; }
        if (!seen.has(v) || v.classList.contains("bodies--base")) continue;
        const r = v.parentElement!.getBoundingClientRect();
        const through = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        v.style.transform = `translate3d(0, ${(through - 0.5) * 30}%, 0)`;
      }
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(update); };
    // Low Power Mode blocks autoplay until the first tap.
    const wake = () => seen.forEach((v) => { if ((v as HTMLVideoElement).paused) play(v as HTMLVideoElement); });

    const timer = window.setInterval(request, 500);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("touchend", wake, { passive: true });
    window.addEventListener("click", wake);
    request();

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("touchend", wake);
      window.removeEventListener("click", wake);
      made.forEach((v) => v.remove());
    };
  }, []);
  return null;
}
