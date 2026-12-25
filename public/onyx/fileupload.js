// 13. File Drop Zone — Smoked Glass Pill Bulging on Drag-Over, Shedding Travelling Droplet, Closing Emerald Ring
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const ZONE_Y = CY;

export class PillFileUpload extends GooStageBase {
  constructor() {
    super('Drop files or click to upload');
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.bulgeSpr = new Spring(0, 170, 16);
    this.dropSpr  = new Spring(0, 170, 18);
    this.progSpr  = new Spring(0, 130, 20);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-done-bg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#065F46" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0.86"/>
      </linearGradient>`;
  }

  markup(u) {
    const inner = `
      <rect class="done-bg" x="${CX - 168}" y="${ZONE_Y - 40}" width="336" height="80" fill="url(#${u}-done-bg)" opacity="0" pointer-events="none"/>
      <g class="idle-g" transform="translate(${CX}, ${ZONE_Y})">
        <g transform="translate(-120, 0)" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M0 4 V-6 M-4 -2 L0 -6 L4 -2"/>
          <line x1="-7" y1="7" x2="7" y2="7"/>
        </g>
        <text class="lbl" x="-98" y="4.8" text-anchor="start" font-size="13.5" font-weight="540" fill="#E2E8F0">Drop files or click</text>
      </g>
      <g class="ring-g" transform="translate(${CX + 108}, ${ZONE_Y})" opacity="0">
        <circle cx="0" cy="0" r="20" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="2.5"/>
        <circle class="ring-arc" cx="0" cy="0" r="20" fill="none" stroke="#34D399" stroke-width="2.5" stroke-linecap="round"
          stroke-dasharray="125.66" stroke-dashoffset="125.66" transform="rotate(-90)"/>
        <text class="pct-lbl" x="0" y="4" text-anchor="middle" font-size="11" font-weight="650" fill="#FFFFFF">0%</text>
      </g>
      <g class="done-g" transform="translate(${CX}, ${ZONE_Y})" opacity="0" pointer-events="none">
        <path d="M-88 -0.4 L-83.5 4.1 L-73.5 -5.4" fill="none" stroke="#FFFFFF" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="t-done" x="-64" y="4.8" text-anchor="start">3 files · 1.2 MB</text>
      </g>`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${CY + 62}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">PDF, PNG, SVG up to 10 MB</text>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>`;
  }

  setup() {
    this.lbl = this.q('.lbl');
    this.ringG = this.q('.ring-g');
    this.ringArc = this.q('.ring-arc');
    this.pctLbl = this.q('.pct-lbl');
    this.doneG = this.q('.done-g');
    this.doneBg = this.q('.done-bg');
    this.idleG = this.q('.idle-g');
    this.botLbl = this.q('.bot-lbl');
    this.sparks = this.qa('.glass-spark');

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.96; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this.play();
      else if (this.mode === 'done') this.reset();
      this.kick();
    });
  }

  play() { this.reset(); this._start(); }

  _start() {
    this.mode = 'uploading';
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this.dropSpr.target = 1;
    this.progSpr.target = 1;
    foley.pop(560, 0.09, 0.05);
    this.setHint('Uploading…', true);
    this.kick();
  }

  _done() {
    this.mode = 'done';
    this.t = 0;
    this.lbl.textContent = '3 files · 1.2 MB';
    foley.pop(700, 0.1, 0.055);
    foley.chime(659.25);
    this.setHint('Click to upload again', true);
    this.sparkT = 0;
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.bulgeSpr.set(0);
    this.dropSpr.set(0);
    this.progSpr.set(0);
    this.scaleSpr.set(1);
    this.lbl.textContent = 'Drop files or click';
    this.ringArc.setAttribute('stroke-dashoffset', '125.66');
    this.pctLbl.textContent = '0%';
    this.botLbl.textContent = 'PDF, PNG, SVG up to 10 MB';
    this.setHint('Drop files or click to upload', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.mode === 'uploading' && this.autoDemo) {
      const p = clamp(seg(this.t, 0.30, 1.90));
      this.progSpr.target = p;
      if (this.t >= 2.15 && !this.flags.done) { this.flags.done = true; this._done(); }
    }

    const bulge = clamp(this.bulgeSpr.step(dt), 0, 1.05);
    const drop = clamp(this.dropSpr.step(dt), 0, 1.1);
    const prog = clamp(this.progSpr.step(dt), 0, 1.02);
    const sc = this.scaleSpr.step(dt);

    const bodyH = 56 * (1 + bulge * 0.10);
    const dropY = ZONE_Y + 50 + drop * 22;
    const dropR = 9 * smoothstep(clamp(drop)) * (1 - smoothstep(seg(drop, 0.85, 1.02)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, ZONE_Y, 168, bodyH);
      if (drop > 0.02 && dropR > 0.5) d = smin(d, sdCircle(px, py, CX, dropY, dropR), lerp(26, 11, smoothstep(clamp(drop))));
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 200, x1: CX + 200,
      y0: ZONE_Y - 46,
      y1: Math.max(ZONE_Y + 46, dropY + 20),
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    const showRing = this.mode === 'uploading' || this.mode === 'done';
    const ringP = this.mode === 'done' ? 1 : prog;
    this.ringG.setAttribute('opacity', showRing ? smoothstep(seg(drop, 0.35, 0.92)).toFixed(3) : '0');
    this.ringArc.setAttribute('stroke-dashoffset', (125.66 * (1 - ringP)).toFixed(2));
    this.pctLbl.textContent = `${Math.round(ringP * 100)}%`;

    const doneP = this.mode === 'done' ? smoothstep(seg(this.t, 0.05, 0.42)) : 0;
    this.idleG.setAttribute('opacity', (1 - doneP).toFixed(3));
    this.doneBg.setAttribute('opacity', doneP.toFixed(3));
    this.doneG.setAttribute('opacity', doneP.toFixed(3));

    if (this.mode === 'done') this.botLbl.textContent = 'Upload complete';

    animateSparkles(this.sparks, this.mode === 'done' ? this.sparkT : -1, CX + 60, ZONE_Y - 14);

    if (this.mode === 'uploading' && this.autoDemo) return true;
    if (this.mode === 'done' && this.t < 1.35) return true;
    return !(this.bulgeSpr.settled() && this.dropSpr.settled() && this.progSpr.settled(0.004) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-fileupload', PillFileUpload);
