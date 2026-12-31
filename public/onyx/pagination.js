// 7. Pagination Pill — Smoked Glass Page Bar With Viscous Mercury Lens Glide & Budding smin Page Tooltip
import {
  GooStageBase,
  glassShellMarkup,
  CX,
  CY,
  clamp,
  lerp,
  seg,
  ease,
  smoothstep,
  sdCapsuleH,
  sdCircle,
  smin,
  Spring,
  foley,
} from './goo-engine.js';

const PAGES = [1, 2, 3, 4, 5];
const PAGE_XS = PAGES.map((_, i) => CX + (i - 2) * 44);
const BAR_Y = CY + 14;

export class PillPagination extends GooStageBase {
  constructor() {
    super('Click any page number 1–5');
    this.active = 0; // index 0..4
    this.autoDemo = false;
    this.t = 0;
    this.leadSpr = new Spring(PAGE_XS[0], 170, 19);
    this.trailSpr = new Spring(PAGE_XS[0], 105, 16);
    this.tipSpr = new Spring(0, 145, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-lens-fill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#818CF8" stop-opacity="0.28"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const nums = PAGES.map(
      (n, i) => `
        <g class="pg-hit clickable" data-i="${i}" transform="translate(${PAGE_XS[i]}, ${BAR_Y})">
          <rect x="-20" y="-24" width="40" height="48" fill="transparent"/>
          <text class="pg-num" x="0" y="5" text-anchor="middle" font-size="14.5" font-weight="${i === 0 ? 700 : 540}" fill="${i === 0 ? '#FFFFFF' : '#94A3B8'}">${n}</text>
        </g>`
    ).join('');

    const inner = `
      <!-- Stretchy frosted liquid indicator lens -->
      <rect class="lens-pill" x="${PAGE_XS[0] - 18}" y="${BAR_Y - 18}" width="36" height="36" rx="18"
        fill="url(#${u}-lens-fill)" stroke="rgba(125,211,252,0.58)" stroke-width="1.15" pointer-events="none"/>

      <!-- Left & right chevrons -->
      <path class="pg-prev clickable" d="M${CX - 120} ${BAR_Y - 5} L${CX - 125} ${BAR_Y} L${CX - 120} ${BAR_Y + 5}" fill="none" stroke="#64748B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="pg-next clickable" d="M${CX + 120} ${BAR_Y - 5} L${CX + 125} ${BAR_Y} L${CX + 120} ${BAR_Y + 5}" fill="none" stroke="#64748B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

      ${nums}

      <!-- Floating budding tooltip label -->
      <g class="tip-g" transform="translate(${PAGE_XS[0]}, ${BAR_Y - 54})" opacity="0" pointer-events="none">
        <text class="tip-lbl" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="650" fill="#E0F2FE" style="font-variant-numeric:tabular-nums">Page 1 / 12</text>
      </g>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${BAR_Y})">
        <g transform="translate(${-CX},${-BAR_Y})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      <text class="bot-meta" x="${CX}" y="${BAR_Y + 58}" text-anchor="middle" font-size="12" font-weight="540" fill="#64748B">Showing 1 – 20 of 240</text>
    `;
  }

  setup() {
    this.pgHits = this.qa('.pg-hit');
    this.pgNums = this.qa('.pg-num');
    this.lensPill = this.q('.lens-pill');
    this.tipG = this.q('.tip-g');
    this.tipLbl = this.q('.tip-lbl');
    this.botMeta = this.q('.bot-meta');

    this.pgHits.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        this.autoDemo = false;
        this._go(i, true);
      });
    });
    this.glassEls.body.addEventListener('pointerup', (e) => {
      const pt = this.svgPoint(e);
      let best = 0, bestD = Infinity;
      PAGE_XS.forEach((x, i) => {
        const d = Math.abs(pt.x - x);
        if (d < bestD) { bestD = d; best = i; }
      });
      this.autoDemo = false;
      this._go(best, true);
    });
  }

  _go(idx, showTip = true) {
    this.active = clamp(idx, 0, PAGES.length - 1);
    const tx = PAGE_XS[this.active];
    this.leadSpr.target = tx;
    this.trailSpr.target = tx;
    this.tipSpr.target = showTip ? 1 : 0;
    const p = this.active + 1;
    this.tipLbl.textContent = `Page ${p} / 12`;
    this.botMeta.textContent = `Showing ${(p - 1) * 20 + 1} – ${p * 20} of 240`;
    foley.pop(520 + this.active * 65, 0.09, 0.048);
    this.kick();
  }

  play() {
    this.reset();
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this._go(3, true); // jump 1 -> 4!
  }

  reset() {
    this.active = 0;
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.leadSpr.set(PAGE_XS[0]);
    this.trailSpr.set(PAGE_XS[0]);
    this.tipSpr.set(0);
    this.scaleSpr.set(1);
    this.tipLbl.textContent = 'Page 1 / 12';
    this.botMeta.textContent = 'Showing 1 – 20 of 240';
    this.setHint('Click any page number 1–5', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.autoDemo) this.t += dt;

    if (this.autoDemo) {
      if (this.t >= 1.25 && !this.flags.p2) {
        this.flags.p2 = true;
        this._go(1, true); // jump 4 -> 2!
      }
      if (this.t >= 2.45 && !this.flags.hide) {
        this.flags.hide = true;
        this.tipSpr.target = 0;
      }
      if (this.t >= 3.25) this.autoDemo = false;
    }

    const xLead = this.leadSpr.step(dt);
    const xTrail = this.trailSpr.step(dt);
    const tip = clamp(this.tipSpr.step(dt), 0, 1.12);
    const sc = this.scaleSpr.step(dt);

    const xMin = Math.min(xLead, xTrail);
    const xMax = Math.max(xLead, xTrail);
    const midX = (xLead + xTrail) * 0.5;
    const stretch = xMax - xMin;

    const tipY = lerp(BAR_Y - 12, BAR_Y - 47, ease.outCubic(clamp(tip)));
    const tipW = lerp(34, 92, clamp(tip));
    const tipH = lerp(18, 29, clamp(tip));
    const tipK = lerp(28, 22, smoothstep(clamp(tip)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, BAR_Y, 294, 54);
      // Local subtle rim swell around the moving mercury lens
      if (stretch > 2) {
        d = smin(d, sdCapsuleH(px, py, midX, BAR_Y, stretch + 42, 58), 16);
      }
      if (tip > 0.02) {
        d = smin(d, sdCapsuleH(px, py, xLead, tipY, tipW, tipH), tipK);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 170,
      x1: CX + 170,
      y0: tipY - 30,
      y1: BAR_Y + 44,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${BAR_Y}) scale(${sc.toFixed(4)})`);

    const lensH = clamp(36 - stretch * 0.06, 28, 36);
    this.lensPill.setAttribute('x', (xMin - 18).toFixed(2));
    this.lensPill.setAttribute('y', (BAR_Y - lensH * 0.5).toFixed(2));
    this.lensPill.setAttribute('width', (stretch + 36).toFixed(2));
    this.lensPill.setAttribute('height', lensH.toFixed(2));
    this.lensPill.setAttribute('rx', (lensH * 0.5).toFixed(2));

    this.pgNums.forEach((el, i) => {
      const on = i === this.active;
      el.setAttribute('fill', on ? '#FFFFFF' : '#94A3B8');
      el.setAttribute('font-weight', on ? '700' : '540');
    });

    this.tipG.setAttribute('transform', `translate(${xLead.toFixed(2)}, ${tipY.toFixed(2)})`);
    this.tipG.setAttribute('opacity', smoothstep(seg(tip, 0.35, 0.92)).toFixed(3));

    if (this.autoDemo) return true;
    return !(this.leadSpr.settled() && this.trailSpr.settled() && this.tipSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-pagination', PillPagination);
