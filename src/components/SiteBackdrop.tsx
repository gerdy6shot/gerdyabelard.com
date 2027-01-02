import { useEffect, useRef } from "react";
import "./SiteBackdrop.css";

/** One video behind the whole page, so the Acts flow without doubling. */
export default function SiteBackdrop() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    let raf = 0;
    const play = () => {
      if (video.paused) void video.play().catch(() => {});
      // Also restart the opening video if Low Power Mode held it back.
      const act1 = document.querySelector<HTMLVideoElement>(".scene-bodies__video");
      if (act1?.paused && act1.getBoundingClientRect().bottom > 0) void act1.play().catch(() => {});
    };
    const drift = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      video.style.transform = `translate3d(0, ${8 - progress * 16}%, 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(drift); };
    play();
    drift();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchend", play, { passive: true });
    window.addEventListener("click", play);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchend", play);
      window.removeEventListener("click", play);
    };
  }, []);
  return (
    <div className="site-backdrop-wrap" aria-hidden="true">
      <div className="site-backdrop-box">
        <video ref={ref} className="site-backdrop" src="/media/bodies-site.mp4" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      </div>
    </div>
  );
}
