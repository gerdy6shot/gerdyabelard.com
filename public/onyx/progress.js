// 19. Range Slider — Dual Mercury Handles That Bridge Into One Lens When Close & Separate When Far
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const TRACK_W = 300;
const TRACK_H = 16;
const HANDLE_R = 15;
const HANDLE_LEFT_MIN  = CX - 150 + HANDLE_R;
const HANDLE_RIGHT_MAX = CX + 150 - HANDLE_R;
const SPAN = HANDLE_RIGHT_MAX - HANDLE_LEFT_MIN;
const ROW_Y = CY + 8;

export class PillProgress extends GooStageBase {
  constructor() {
    super('Drag handles to set range');
    this.v0 = 0.36;
    this.v1 = 0.74;
    this.draggingIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.h0Spr = new Spring(this._x0(), 180, 16);
    this.h1Spr = new Spring(this._x1(), 180, 16);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  _x0() { return HANDLE_LEFT_MIN + this.v0 * SPAN; }
  _x1() { return HANDLE_LEFT_MIN + this.v1 * SPAN; }

  defs(u) {
    return `
      <linearGradient id="${u}-fill-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#6366F1" stop-opacity="0.86"/>
        <stop offset="100%" stop-color="#818CF8" stop-opacity="0.90"/>
      </linearGradient>`;
  }

  markup(u) {
    const inner = `
      <rect class="track-groove" x="${CX - TRACK_W * 0.5}" y="${ROW_Y - TRACK_H * 0.5}" width="${TRACK_W}" height="${TRACK_H}" rx="${TRACK_H * 0.5}" fill="rgba(255,255,255,0.10)" pointer-events="none"/>
      <rect class="fill-bar" x="${this._x0()}" y="${ROW_Y - TRACK_H * 0.5 + 3}" width="${this._x1() - this._x0()}" height="${TRACK_H - 6}" rx="${(TRACK_H - 6) * 0.5}" fill="url(#${u}-fill-grad)" pointer-events="none"/>
      <g class="h0-g clickable" transform="translate(${this._x0()}, ${ROW_Y})"><circle cx="0" cy="0" r="22" fill="transparent"/></g>
      <g class="h1-g clickable" transform="translate(${this._x1()}, ${ROW_Y})"><circle cx="0" cy="0" r="22" fill="transparent"/></g>`;

    return `
      <text class="meta-lbl" x="${CX}" y="${ROW_Y - 44}" text-anchor="middle" font-size="11.5" font-weight="560" fill="#64748B">Range</text>
      <g class="scale-wrap" transform="translate(${CX},${ROW_Y})">
        <g transform="translate(${-CX},${-ROW_Y})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="readout" x="${CX}" y="${ROW_Y + 56}" text-anchor="middle" font-size="12" font-weight="600" fill="#94A3B8" style="font-variant-numeric:tabular-nums">36 – 74%</text>
      <g class="sparkles">${sparklesMarkup('#818CF8', '#C7D2FE', 3)}</g>`;
  }

  setup() {
    this.fillBar = this.q('.fill-bar');
    this.readout = this.q('.readout');
    this.sparks  = this.qa('.glass-spark');
    this.h0G = this.q('.h0-g');
    this.h1G = this.q('.h1-g');
    const body = this.glassEls.body;

    const startDrag = (idx) => (e) => {
      e.stopPropagation();
      this.autoDemo = false;
      this.draggingIdx = idx;
      body.setPointerCapture(e.pointerId);
      foley.click(1400, 0.03);
      this.kick();
    };
    this.h0G.addEventListener('pointerdown', startDrag(0));
    this.h1G.addEventListener('pointerdown', startDrag(1));

    body.addEventListener('pointermove', (e) => {
      if (this.draggingIdx === -1) return;
      const pt = this.svgPoint(e);
      const v = clamp((pt.x - HANDLE_LEFT_MIN) / SPAN, 0, 1);
      if (this.draggingIdx === 0) {
        this.v0 = Math.min(v, this.v1 - 0.02);
        this.h0Spr.target = this._x0();
      } else {
        this.v1 = Math.max(v, this.v0 + 0.02);
        this.h1Spr.target = this._x1();
      }
      this.readout.textContent = `${Math.round(this.v0 * 100)} – ${Math.round(this.v1 * 100)}%`;
      this.kick();
    });

    const endDrag = () => {
      if (this.draggingIdx === -1) return;
      this.draggingIdx = -1;
      foley.pop(620, 0.09, 0.048);
      this.h0Spr.bump(0.4);
      this.h1Spr.bump(0.4);
      this.sparkT = 0;
      this.kick();
    };
    body.addEventListener('pointerup', endDrag);
    body.addEventListener('pointercancel', endDrag);
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; }

  reset() {
    this.v0 = 0.36;
    this.v1 = 0.74;
    this.draggingIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.h0Spr.set(this._x0());
    this.h1Spr.set(this._x1());
    this.scaleSpr.set(1);
    this.readout.textContent = '36 – 74%';
    this.setHint('Drag handles to set range', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.t >= 0.30 && !this.flags.d1) {
        this.flags.d1 = true;
        this.v1 = 0.52;
        this.h1Spr.target = this._x1();
        this.readout.textContent = `36 – 52%`;
      }
      if (this.t >= 0.95 && !this.flags.d2) {
        this.flags.d2 = true;
        this.h1Spr.bump(0.5);
        foley.pop(620, 0.09, 0.048);
        this.sparkT = 0;
      }
      if (this.t >= 1.65 && !this.flags.d3) {
        this.flags.d3 = true;
        this.v1 = 0.86;
        this.h1Spr.target = this._x1();
        this.readout.textContent = '36 – 86%';
      }
      if (this.t >= 2.30) this.autoDemo = false;
    }

    const x0 = this.h0Spr.step(dt);
    const x1 = this.h1Spr.step(dt);
    const sc = this.scaleSpr.step(dt);

    const span = Math.abs(x1 - x0);
    const bridge = 1 - seg(span, 40, 90);   // 1 when close, 0 when far

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, ROW_Y, TRACK_W, TRACK_H);
      d = smin(d, sdCircle(px, py, x0, ROW_Y, HANDLE_R), lerp(4, 16, bridge));
      d = smin(d, sdCircle(px, py, x1, ROW_Y, HANDLE_R), lerp(4, 16, bridge));
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - TRACK_W * 0.5 - 24,
      x1: CX + TRACK_W * 0.5 + 24,
      y0: ROW_Y - 28,
      y1: ROW_Y + 28,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${ROW_Y}) scale(${sc.toFixed(4)})`);

    const fx = Math.min(x0, x1);
    const fw = Math.max(4, Math.abs(x1 - x0));
    this.fillBar.setAttribute('x', fx.toFixed(2));
    this.fillBar.setAttribute('width', fw.toFixed(2));
    this.h0G.setAttribute('transform', `translate(${x0.toFixed(2)}, ${ROW_Y})`);
    this.h1G.setAttribute('transform', `translate(${x1.toFixed(2)}, ${ROW_Y})`);

    animateSparkles(this.sparks, this.sparkT, x1, ROW_Y - 20);

    if (this.autoDemo || this.draggingIdx !== -1) return true;
    return !(this.h0Spr.settled(0.002) && this.h1Spr.settled(0.002) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-progress', PillProgress);
