import { useEffect, useId, useRef, useState } from "react";
import type { RefObject } from "react";
import layers from "../../config/unfazed-layers.json";

export const FLOOR_ANGLE = 50;
export const FLOOR_ASPECT = 1400 / 320;

export default function FloorText({
  floorRef,
}: {
  floorRef: RefObject<HTMLDivElement | null>;
}) {
  const uid = "floor-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const measureRef = useRef<SVGTextElement>(null);
  const [fontSize, setFontSize] = useState(188);
  const path = uid + "-path";
  const letters = uid + "-letters";
  const ink = uid + "-ink";
  const gloss = uid + "-gloss";
  const sheen = uid + "-sheen";
  const reflectionFade = uid + "-reflection-fade";
  const reflectionMask = uid + "-reflection-mask";

  useEffect(() => {
    let cancelled = false;
    const fit = () => {
      if (cancelled || !measureRef.current) return;
      const length = measureRef.current.getComputedTextLength();
      if (length > 0) setFontSize((188 * 1260) / length);
    };
    fit();
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => {
      cancelled = true;
      document.fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, []);

  // Mirror the lower TV stack onto the floor plane.
  const sx = 1400 / 2100;
  const sy = 0.27;
  const reflection = `matrix(${sx} 0 0 ${-sy} ${-1650 * sx} ${3240 * sy})`;

  return (
    <div ref={floorRef} className="scene-seated__floor-text" role="img" aria-label="UNFAZED">
      <div className="scene-seated__floor-plane">
        <svg
          className="scene-seated__floor-svg"
          viewBox="0 0 1400 320"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <path id={path} d="M 0 190 Q 700 252 1400 190" />
            <linearGradient id={ink} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#93aaa5" />
              <stop offset="0.48" stopColor="#c2c9bb" />
              <stop offset="1" stopColor="#8bafac" />
            </linearGradient>
            <linearGradient id={gloss} gradientUnits="userSpaceOnUse" x1="180" y1="20" x2="520" y2="340">
              <stop offset="0" stopColor="#d5e5df" stopOpacity="0.04" />
              <stop offset="0.28" stopColor="#d5e5df" stopOpacity="0.12" />
              <stop offset="0.43" stopColor="#edf0e4" stopOpacity="0.42" />
              <stop offset="0.5" stopColor="#edf0e4" stopOpacity="0.08" />
              <stop offset="0.59" stopColor="#edf0e4" stopOpacity="0.2" />
              <stop offset="0.67" stopColor="#d5e5df" stopOpacity="0" />
              <stop offset="1" stopColor="#d5e5df" stopOpacity="0.12" />
            </linearGradient>
            <radialGradient id={sheen}>
              <stop offset="0" stopColor="#b9d0ca" stopOpacity="0.08" />
              <stop offset="1" stopColor="#b9d0ca" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={reflectionFade} gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="290">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.65" stopColor="#999" />
              <stop offset="1" stopColor="#333" />
            </linearGradient>
            <mask id={letters} maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="320">
              <text className="scene-seated__floor-word" fontSize={fontSize} fill="#fff">
                <textPath href={"#" + path} startOffset="50%" textAnchor="middle">
                  UNFAZED
                </textPath>
              </text>
            </mask>
            <mask id={reflectionMask} maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="320">
              <rect width="1400" height="320" fill={`url(#${reflectionFade})`} />
            </mask>
            <filter id={uid + "-reflect-blur"} x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="5 9" />
            </filter>
          </defs>

          <text
            ref={measureRef}
            className="scene-seated__floor-word"
            fontSize="188"
            visibility="hidden"
            x="0"
            y="220"
          >
            UNFAZED
          </text>

          <ellipse cx="700" cy="165" rx="700" ry="150" fill={`url(#${sheen})`} />

          <g mask={`url(#${letters})`}>
            <rect className="scene-seated__floor-ink" width="1400" height="320" fill={`url(#${ink})`} fillOpacity="0.78" />
            <g mask={`url(#${reflectionMask})`} className="scene-seated__floor-reflection">
              <image
                href={layers.plate.webp}
                x="0"
                y="0"
                width={layers.plate.width}
                height={layers.plate.height}
                transform={reflection}
                filter={`url(#${uid}-reflect-blur)`}
              />
            </g>
            <g className="scene-seated__floor-streaks" filter={`url(#${uid}-reflect-blur)`}>
              <path d="M290 20 L310 20 L285 310 L250 310 Z" fill="#b9c9c0" />
              <path d="M545 20 L590 20 L610 310 L575 310 Z" fill="#a2c2bd" />
              <path d="M850 20 L875 20 L890 310 L850 310 Z" fill="#cabca5" />
              <path d="M1110 20 L1140 20 L1175 310 L1130 310 Z" fill="#a2c2bd" />
            </g>
            <image
              className="scene-seated__floor-texture"
              href="/images/layers/floor-text-texture.webp"
              x="0"
              y="0"
              width="1400"
              height="320"
              preserveAspectRatio="none"
            />
            <rect className="scene-seated__floor-gloss" width="1400" height="320" fill={`url(#${gloss})`} />
          </g>
        </svg>
      </div>
    </div>
  );
}
