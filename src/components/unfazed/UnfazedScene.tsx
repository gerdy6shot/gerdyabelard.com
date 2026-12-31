import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import crtLayout from "./crt-layout.json";
import "./UnfazedScene.css";

/**
 * crt-layout.json coordinates: x and y are the TOP-LEFT corner, and x, y, w, h
 * are normalized 0–1 values relative to the inner .crt-tower box (not the
 * whole stage). The box is centered and anchored to the bottom of the stage.
 * Landscape uses the 4:3 box and a 5-4-3-2-1 pyramid (desktop). Portrait uses
 * a narrower 0.68:1 box and a taller 4-3-3-2-2-1 pyramid (mobile), so the
 * tower still rises above the figure without stretching individual CRTs.
 * rotation is in degrees; z is an integer stacking order. Both arrays run
 * from the bottom row to the top.
 *
 * Stacking: void background < CRT tower (1) < seated figure (2) < UNFAZED
 * lockup (3). The lockup passes in front of the lower part of the stool but
 * leaves the seated figure fully recognizable, keeping the title legible.
 */

const PORTRAIT_QUERY = "(orientation: portrait)";

// Neutral stand-in used only when /images/gerdy-seated.png fails to load.
// It is a generic figure on a stool, not a depiction of Gerdy.
function SeatedStandIn() {
  return (
    <svg
      className="scene-unfazed__standin"
      viewBox="0 0 400 640"
      aria-hidden="true"
      focusable="false"
    >
      <g className="scene-unfazed__stool">
        <ellipse cx="174" cy="390" rx="91" ry="15" />
        <path d="M104 394 L78 626 M139 400 L128 628 M213 400 L226 628 M247 394 L274 626" />
        <path d="M91 535 Q176 551 261 535" />
      </g>
      <g className="scene-unfazed__body">
        <path d="M158 69 C151 34 172 12 201 14 C232 16 246 40 239 76 C235 104 224 121 213 128 L218 151 C250 159 274 176 282 207 L302 287 C307 313 294 334 270 341 L242 348 C246 365 256 374 285 381 C319 390 333 408 330 443 L317 568 L344 596 C351 608 340 620 322 621 L282 616 C272 612 270 601 272 583 L278 450 C249 449 223 443 201 435 L197 565 L219 598 C222 613 211 622 190 621 L151 614 C143 609 143 594 145 578 L139 443 C119 423 111 391 116 354 L124 285 L105 309 C91 324 73 313 72 294 C70 270 86 219 102 192 C114 171 139 157 171 149 L176 124 C166 111 160 91 158 69 Z" />
        <path d="M243 273 C267 287 271 316 251 337 L179 356 C158 362 145 346 151 331 C154 321 165 316 179 313 Z" />
      </g>
      <path
        className="scene-unfazed__body-line"
        d="M128 279 C133 242 139 215 145 198 M239 190 C253 222 262 250 260 278 M145 390 C170 399 198 400 224 395"
      />
    </svg>
  );
}

export default function UnfazedScene() {
  const [figureMissing, setFigureMissing] = useState(false);
  const [portrait, setPortrait] = useState(
    () => typeof window !== "undefined" && window.matchMedia(PORTRAIT_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(PORTRAIT_QUERY);
    const onChange = () => setPortrait(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const layout = portrait ? crtLayout.mobile : crtLayout.desktop;

  return (
    <section
      id="scene-unfazed"
      className="scene-unfazed"
      data-scene="unfazed"
      aria-label="Unfazed"
    >
      <div className="scene-unfazed__stage">
        <div className="scene-unfazed__glow" aria-hidden="true" />

        <div className="crt-tower" aria-hidden="true">
          {layout.map((crt, index) => {
            const style = {
              left: `${crt.x * 100}%`,
              top: `${crt.y * 100}%`,
              width: `${crt.w * 100}%`,
              height: `${crt.h * 100}%`,
              transform: `rotate(${crt.rotation}deg)`,
              zIndex: crt.z,
            } satisfies CSSProperties;

            return (
              <div
                key={crt.id}
                className={`crt ${index % 2 === 0 ? "crt--cool" : "crt--warm"}`}
                data-crt-id={crt.id}
                style={style}
              >
                <div className="crt__screen">
                  <div className="crt__scanlines" />
                  <div className="crt__glass" />
                </div>
                <div className="crt__controls">
                  <span className="crt__knob" />
                  <span className="crt__knob" />
                  <span className="crt__speaker" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="scene-unfazed__figure">
          <img
            src="/images/gerdy-seated.png"
            alt="Gerdy Abelard seated on a stool"
            width={1000}
            height={1600}
            hidden={figureMissing}
            onError={() => setFigureMissing(true)}
          />
          {figureMissing && <SeatedStandIn />}
        </div>

        <div className="scene-unfazed__lockup">
          <h1 aria-label="UNFAZED">UNFAZED</h1>
        </div>
      </div>
    </section>
  );
}
