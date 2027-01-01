import { useEffect, useRef } from "react";
import "./SiteBackdrop.css";

/** One looping video fixed behind every page. */
export default function SiteBackdrop() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    const play = () => void video.play().catch(() => {});
    play();
    // Low Power Mode blocks autoplay, so try again on the first tap.
    window.addEventListener("touchend", play, { passive: true });
    window.addEventListener("click", play);
    return () => {
      window.removeEventListener("touchend", play);
      window.removeEventListener("click", play);
    };
  }, []);
  return (
    <video ref={ref} className="site-backdrop" src="/media/bodies-site.mp4" muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
  );
}
