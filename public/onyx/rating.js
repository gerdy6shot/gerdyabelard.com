// 15. Star Rating — Fused Smoked Glass Orb Cluster Where Hover Swells One Star & Pulls Neighbours Through smin
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCircle, sdCapsuleH, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const STARS = 5;
const PITCH = 34;
const STAR_XS = Array.from({ length: STARS }, (_, i) => CX + (i - 2) * PITCH);
const BASE_R = 15;
const HOVER_R = 19;
const ROW_Y = CY - 6;

export class PillRating extends GooStageBase {
  constructor() {
    super('Hover stars to preview · click to rate');
    this.rating = 0;
    this.hover = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.rSprs = Array.from({ length: STARS }, () => new Spring(BASE_R, 170, 18));
    this.badgeSpr = new Spring(0, 150, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-badge-bg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#78350F" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.86"/>
      </linearGradient>`;
  }

  markup(u) {
    const stars = STAR_XS.map((x, i) => `
      <g class="star-g clickable" data-i="${i}" transform="translate(${x}, ${ROW_Y})">
        <path class="star-glyph" d="M0 -6.5 L1.9 -2.1 L6.5 -1.6 L3.1 1.3 L4.2 5.8 L0 3.4 L-4.2 5.8 L-3.1 1.3 L-6.5 -1.6 L-1.9 -2.1 Z" fill="#475569"/>
      </g>`).join('');

    const inner = `${stars}`;

    return `
      <text class="meta-lbl" x="${CX}" y="${ROW_Y + 62}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">Tap a star to rate</text>
      <g class="badge-g" transform="translate(${CX}, ${ROW_Y - 62})" opacity="0" pointer-events="none">
        <text class="badge-lbl" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="650" fill="#FDE68A">0.0</text>
      </g>
      <g class="scale-wrap" transform="translate(${CX},${ROW_Y})">
        <g transform="translate(${-CX},${-ROW_Y})">${glassShellMarkup(u, inner)}</g>
      </g>
      <g class="sparkles">${sparklesMarkup('#FBBF24', '#FDE68A', 4)}</g>`;
  }

  setup() {
    this.starGs   = this.qa('.star-g');
    this.starGlyphs = this.qa('.star-glyph');
    this.metaLbl  = this.q('.meta-lbl');
    this.badgeG   = this.q('.badge-g');
    this.badgeLbl = this.q('.badge-lbl');
    this.sparks   = this.qa('.glass-spark');

    this.starGs.forEach((el, i) => {
      el.addEventListener('pointermove', () => { if (!this.autoDemo) this._hover(i); });
      el.addEventListener('pointerleave', () => { if (!this.autoDemo) this._hover(-1); });
      el.addEventListener('pointerup', (e) => { e.stopPropagation(); this.autoDemo = false; this._rate(i + 1); });
    });

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.97; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.hover === -1 && this.rating > 0) this.reset();
      this.kick();
    });
  }

  _hover(i) {
    if (this.hover === i) return;
    this.hover = i;
    this._sync();
    if (i >= 0) foley.click(1500 + i * 60, 0.026);
    this.kick();
  }

  _rate(n) {
    this.rating = n;
    this.hover = n - 1;
    this._sync();
    this.badgeSpr.target = 1;
    this.badgeLbl.textContent = n.toFixed(1);
    this.sparkT = 0;
    foley.pop(700 + n * 40, 0.09, 0.05);
    foley.chime(659.25);
    this.setHint('Click empty to reset', true);
    this.kick();
  }

  _sync() {
    const preview = this.hover >= 0 ? this.hover + 1 : this.rating;
    for (let i = 0; i < STARS; i++) {
      const lit = i < preview;
      const hovered = i === this.hover;
      this.starGlyphs[i].setAttribute('fill', lit ? (hovered ? '#FDE68A' : '#F59E0B') : '#475569');
      this.rSprs[i].target = hovered ? HOVER_R : BASE_R;
    }
    this.metaLbl.textContent = preview === 0 ? 'Tap a star to rate' : (preview === 1 ? '1 star' : `${preview} stars`);
    this.metaLbl.setAttribute('fill', preview > 0 ? '#FBBF24' : '#64748B');
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; }

  reset() {
    this.rating = 0;
    this.hover = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.rSprs.forEach((s) => s.set(BASE_R));
    this.badgeSpr.set(0);
    this.scaleSpr.set(1);
    this.badgeLbl.textContent = '0.0';
    this._sync();
    this.setHint('Hover stars to preview · click to rate', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.t >= 0.35 && !this.flags.h0) { this.flags.h0 = true; this._hover(0); }
      if (this.t >= 0.55 && !this.flags.h1) { this.flags.h1 = true; this._hover(1); }
      if (this.t >= 0.75 && !this.flags.h2) { this.flags.h2 = true; this._hover(2); }
      if (this.t >= 0.95 && !this.flags.h3) { this.flags.h3 = true; this._hover(3); }
      if (this.t >= 1.30 && !this.flags.rt) { this.flags.rt = true; this._rate(4); }
      if (this.t >= 2.30) this.autoDemo = false;
    }

    const sc = this.scaleSpr.step(dt);
    const badge = clamp(this.badgeSpr.step(dt), 0, 1.15);
    const rs = this.rSprs.map((s) => s.step(dt));

    const badgeY = lerp(ROW_Y - 34, ROW_Y - 62, ease.outCubic(clamp(badge)));
    const badgeW = lerp(38, 58, clamp(badge));
    const badgeH = lerp(18, 26, clamp(badge));
    const badgeK = lerp(26, 18, smoothstep(clamp(badge)));

    const sdf = (px, py) => {
      let d = sdCircle(px, py, STAR_XS[0], ROW_Y, rs[0]);
      for (let i = 1; i < STARS; i++) d = smin(d, sdCircle(px, py, STAR_XS[i], ROW_Y, rs[i]), 15);
      if (badge > 0.02) d = smin(d, sdCapsuleH(px, py, CX, badgeY, badgeW, badgeH), badgeK);
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - PITCH * 2 - 30,
      x1: CX + PITCH * 2 + 30,
      y0: Math.min(ROW_Y - 30, badgeY - badgeH * 0.5) - 22,
      y1: ROW_Y + 30,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${ROW_Y}) scale(${sc.toFixed(4)})`);

    this.starGlyphs.forEach((el, i) => {
      const s = rs[i] / BASE_R;
      el.setAttribute('transform', `scale(${(s * 0.86).toFixed(3)})`);
    });

    this.badgeG.setAttribute('transform', `translate(${CX}, ${badgeY.toFixed(2)})`);
    this.badgeG.setAttribute('opacity', smoothstep(seg(badge, 0.35, 0.92)).toFixed(3));

    animateSparkles(this.sparks, this.rating > 0 ? this.sparkT : -1, STAR_XS[Math.max(0, this.rating - 1)], ROW_Y - 22);

    if (this.autoDemo) return true;
    return !(this.rSprs.every((s) => s.settled(0.002)) && this.badgeSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-rating', PillRating);
