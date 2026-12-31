// 10. Segmented Tabs — Smoked Glass Segmented Control With Mercury Lens That Stretches Liquid Necks Between Tabs
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, smin, Spring, foley,
} from './goo-engine.js';

const TABS = [
  { label: 'Overview', x: CX - 90 },
  { label: 'Activity', x: CX - 30 },
  { label: 'Files',    x: CX + 30 },
  { label: 'Settings', x: CX + 90 },
];
const TAB_Y = CY;
const LENS_W = 52;
const LENS_H = 40;

export class PillTabs extends GooStageBase {
  constructor() {
    super('Click a tab to switch');
    this.active = 0;
    this.autoDemo = false;
    this.t = 0;
    this.lensXSpr = new Spring(TABS[0].x, 180, 15);
    this.lensWSpr = new Spring(LENS_W, 170, 18);
    this.neckSpr  = new Spring(0, 150, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-lens-fill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.30"/>
        <stop offset="100%" stop-color="#818CF8" stop-opacity="0.26"/>
      </linearGradient>`;
  }

  markup(u) {
    const labels = TABS.map((t, i) => `
      <g class="tab-hit clickable" data-i="${i}" transform="translate(${t.x}, ${TAB_Y})">
        <rect x="-28" y="-24" width="56" height="48" fill="transparent"/>
        <text class="tab-lbl" x="0" y="5" text-anchor="middle" font-size="12.5" font-weight="${i === 0 ? 650 : 520}" fill="${i === 0 ? '#FFFFFF' : '#94A3B8'}">${t.label}</text>
      </g>`).join('');

    const inner = `
      <rect class="lens-pill" x="${TABS[0].x - LENS_W * 0.5}" y="${TAB_Y - LENS_H * 0.5}" width="${LENS_W}" height="${LENS_H}" rx="${LENS_H * 0.5}"
        fill="url(#${u}-lens-fill)" stroke="rgba(125,211,252,0.52)" stroke-width="1.1" pointer-events="none"/>
      ${labels}`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${TAB_Y})">
        <g transform="translate(${-CX},${-TAB_Y})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${TAB_Y + 58}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">Overview · 12 items</text>`;
  }

  setup() {
    this.tabHits = this.qa('.tab-hit');
    this.tabLbls = this.qa('.tab-lbl');
    this.lensPill = this.q('.lens-pill');
    this.botLbl = this.q('.bot-lbl');

    this.tabHits.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => { e.stopPropagation(); this.autoDemo = false; this._go(i); });
    });
    this.glassEls.body.addEventListener('pointerup', (e) => {
      const pt = this.svgPoint(e);
      let best = 0, bestD = Infinity;
      TABS.forEach((t, i) => { const d = Math.abs(pt.x - t.x); if (d < bestD) { bestD = d; best = i; } });
      this.autoDemo = false;
      this._go(best);
    });
  }

  _go(idx) {
    const i = clamp(idx, 0, TABS.length - 1);
    if (i === this.active) return;
    this.active = i;
    this.lensXSpr.target = TABS[i].x;
    this.lensWSpr.target = LENS_W * 0.86;   // squish during travel
    foley.click(1320, 0.032);
    this.botLbl.textContent = `${TABS[i].label} · 12 items`;
    this.kick();
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; }

  reset() {
    this.active = 0;
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.lensXSpr.set(TABS[0].x);
    this.lensWSpr.set(LENS_W);
    this.neckSpr.set(0);
    this.scaleSpr.set(1);
    this.botLbl.textContent = 'Overview · 12 items';
    this.setHint('Click a tab to switch', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;

    if (this.autoDemo) {
      if (this.t >= 0.55 && !this.flags.t2) { this.flags.t2 = true; this._go(2); }
      if (this.t >= 1.25 && !this.flags.t3) { this.flags.t3 = true; this._go(3); }
      if (this.t >= 2.10) this.autoDemo = false;
    }

    const lx = this.lensXSpr.step(dt);
    const sc = this.scaleSpr.step(dt);

    const moving = Math.abs(this.lensXSpr.target - lx) > 3 || Math.abs(this.lensXSpr.vel) > 6;
    const targetW = moving ? LENS_W * 0.86 : LENS_W;
    if (this.lensWSpr.target !== targetW) this.lensWSpr.target = targetW;
    this.neckSpr.target = moving ? 1 : 0;

    const neck = clamp(this.neckSpr.step(dt), 0, 1.1);
    const lw   = this.lensWSpr.step(dt);
    const k    = lerp(10, 22, smoothstep(clamp(neck)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, TAB_Y, 196, 56);
      d = smin(d, sdCapsuleH(px, py, lx, TAB_Y, lw, LENS_H), k);
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 130, x1: CX + 130,
      y0: TAB_Y - 42, y1: TAB_Y + 42,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${TAB_Y}) scale(${sc.toFixed(4)})`);

    this.lensPill.setAttribute('x', (lx - lw * 0.5).toFixed(2));
    this.lensPill.setAttribute('width', lw.toFixed(2));

    this.tabLbls.forEach((el, i) => {
      const on = i === this.active;
      el.setAttribute('fill', on ? '#FFFFFF' : '#94A3B8');
      el.setAttribute('font-weight', on ? '650' : '520');
    });

    if (this.autoDemo) return true;
    return !(this.lensXSpr.settled(0.002) && this.lensWSpr.settled(0.002) && this.neckSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-tabs', PillTabs);
