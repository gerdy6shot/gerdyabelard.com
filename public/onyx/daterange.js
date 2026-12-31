// 1. Date Range Picker — Smoked Glass Date Pill Blooming Into Week Row With Liquid smin Range Bridge & Floating Badge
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
  sdRoundBox,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const DAYS = [
  { dow: 'M', num: 11, x: CX - 114 },
  { dow: 'T', num: 12, x: CX - 76 },
  { dow: 'W', num: 13, x: CX - 38 },
  { dow: 'T', num: 14, x: CX },
  { dow: 'F', num: 15, x: CX + 38 },
  { dow: 'S', num: 16, x: CX + 76 },
  { dow: 'S', num: 17, x: CX + 114 },
];
const ROW_Y = CY + 24;

export class PillDateRange extends GooStageBase {
  constructor() {
    super('Click pill to pick a date range');
    this.mode = 'idle'; // idle | open | done
    this.autoDemo = false;
    this.t = 0;
    this.startIdx = 1; // Dec 12
    this.endIdx = 1;   // drags to 6 (Dec 17)
    this.hwSpr = new Spring(92, 145, 17);
    this.hhSpr = new Spring(26, 145, 17);
    this.rSpr = new Spring(26, 150, 18);
    this.badgeSpr = new Spring(0, 150, 17);
    this.selX0Spr = new Spring(DAYS[1].x, 165, 18);
    this.selX1Spr = new Spring(DAYS[1].x, 165, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-range-fill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#6366F1" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#818CF8" stop-opacity="0.72"/>
      </linearGradient>
      <linearGradient id="${u}-done-fill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#4338CA" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#6366F1" stop-opacity="0.86"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const daysMarkup = DAYS.map(
      (d, i) => `
        <g class="day-hit clickable" data-i="${i}" transform="translate(${d.x}, ${ROW_Y})">
          <rect x="-18" y="-34" width="36" height="54" fill="transparent"/>
          <text x="0" y="-22" text-anchor="middle" font-size="10.5" font-weight="550" fill="#64748B">${d.dow}</text>
          <text class="day-num" x="0" y="5" text-anchor="middle" font-size="13.5" font-weight="580" fill="#CBD5E1">${d.num}</text>
        </g>`
    ).join('');

    const inner = `
      <rect class="done-bg" x="50" y="${CY - 40}" width="320" height="80" fill="url(#${u}-done-fill)" opacity="0" pointer-events="none"/>

      <!-- Idle compact date pill -->
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <g transform="translate(-66, 0)" fill="none" stroke="#818CF8" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
          <rect x="-7.5" y="-6.5" width="15" height="14" rx="3"/>
          <line x1="-7.5" y1="-1.5" x2="7.5" y2="-1.5"/>
          <line x1="-3.5" y1="-9" x2="-3.5" y2="-5"/>
          <line x1="3.5" y1="-9" x2="3.5" y2="-5"/>
        </g>
        <text class="t-main" x="-46" y="4.8" text-anchor="start">Dec 12 → 18</text>
      </g>

      <!-- Blooming week calendar view -->
      <g class="cal-ui" opacity="0">
        <text x="${CX - 126}" y="${CY - 27}" text-anchor="start" font-size="12.5" font-weight="600" fill="#E2E8F0">December 2026</text>
        <text class="range-sub" x="${CX + 126}" y="${CY - 27}" text-anchor="end" font-size="11.5" font-weight="540" fill="#A5B4FC">Dec 12</text>
        <line x1="${CX - 128}" y1="${CY - 15}" x2="${CX + 128}" y2="${CY - 15}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>

        <!-- Liquid range bridge highlight across selected days -->
        <rect class="range-bar" x="${DAYS[1].x - 16}" y="${ROW_Y - 16}" width="32" height="32" rx="16"
          fill="url(#${u}-range-fill)" stroke="rgba(199,210,254,0.48)" stroke-width="1" pointer-events="none"/>

        ${daysMarkup}
      </g>

      <!-- Floating top smin badge text -->
      <g class="badge-g" transform="translate(${CX}, ${CY - 82})" opacity="0" pointer-events="none">
        <text class="badge-lbl" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="650" fill="#E0E7FF" letter-spacing="0.01em">6 nights</text>
      </g>

      <!-- Settled confirmation -->
      <g class="done-g" transform="translate(${CX}, ${CY})" opacity="0" pointer-events="none">
        <path d="M-76 0.4 L-71.5 4.9 L-62.5 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="t-done done-lbl" x="-52" y="4.8" text-anchor="start">Dec 12 – 17 · 6n</text>
      </g>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      <g class="sparkles">${sparklesMarkup('#818CF8', '#C7D2FE', 4)}</g>
    `;
  }

  setup() {
    this.dayHits = this.qa('.day-hit');
    this.dayNums = this.qa('.day-num');
    this.sparks = this.qa('.glass-spark');
    this.rangeBar = this.q('.range-bar');
    this.rangeSub = this.q('.range-sub');
    this.badgeG = this.q('.badge-g');
    this.badgeLbl = this.q('.badge-lbl');
    this.doneLbl = this.q('.done-lbl');

    this.glassEls.body.addEventListener('pointerdown', () => {
      if (this.mode === 'idle') { this.scaleSpr.target = 0.94; this.kick(); }
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._open(false);
      else if (this.mode === 'done') this.reset();
      this.kick();
    });

    this.dayHits.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        if (this.mode !== 'open') return;
        if (i < this.startIdx) {
          this.startIdx = i;
          this.endIdx = i;
        } else if (i === this.endIdx && this.endIdx > this.startIdx) {
          this._confirm();
          return;
        } else {
          this.endIdx = i;
        }
        this._syncRange();
        foley.click(1260 + i * 110, 0.032);
        this.kick();
      });
    });
  }

  _syncRange() {
    this.selX0Spr.target = DAYS[this.startIdx].x;
    this.selX1Spr.target = DAYS[this.endIdx].x;
    const nights = Math.max(1, this.endIdx - this.startIdx + 1);
    const d0 = DAYS[this.startIdx].num;
    const d1 = DAYS[this.endIdx].num;
    this.rangeSub.textContent = d0 === d1 ? `Dec ${d0}` : `Dec ${d0} – ${d1}`;
    this.badgeLbl.textContent = nights === 1 ? '1 night' : `${nights} nights`;
    this.doneLbl.textContent = `Dec ${d0} – ${d1} · ${nights}n`;
    this.badgeSpr.target = this.endIdx > this.startIdx ? 1 : 0;
  }

  _open(auto = false) {
    this.mode = 'open';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.startIdx = 1;
    this.endIdx = 1;
    this.selX0Spr.set(DAYS[1].x);
    this.selX1Spr.set(DAYS[1].x);
    this.hwSpr.target = 152;
    this.hhSpr.target = 58;
    this.rSpr.target = 22;
    this.badgeSpr.target = 0;
    this._syncRange();
    foley.pop(560, 0.09, 0.05);
    this.setHint('Click end date to stretch range', true);
    this.kick();
  }

  _confirm() {
    this.mode = 'done';
    this.t = 0;
    this.hwSpr.target = 104;
    this.hhSpr.target = 26;
    this.rSpr.target = 26;
    this.badgeSpr.target = 0;
    this.scaleSpr.bump(1.1);
    foley.pop(700, 0.1, 0.055);
    foley.chime(659.25);
    this.setHint('Click to pick again', true);
    this.kick();
  }

  play() {
    this.reset();
    this._open(true);
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.startIdx = 1;
    this.endIdx = 1;
    this.hwSpr.set(92);
    this.hhSpr.set(26);
    this.rSpr.set(26);
    this.badgeSpr.set(0);
    this.selX0Spr.set(DAYS[1].x);
    this.selX1Spr.set(DAYS[1].x);
    this.scaleSpr.set(1);
    this.setHint('Click pill to pick a date range', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'open' && this.autoDemo) {
      if (this.t >= 0.72 && !this.flags.s2) {
        this.flags.s2 = true;
        this.endIdx = 3;
        this._syncRange();
        foley.click(1420, 0.03);
      }
      if (this.t >= 1.18 && !this.flags.s3) {
        this.flags.s3 = true;
        this.endIdx = 6;
        this._syncRange();
        foley.pop(640, 0.09, 0.048);
      }
      if (this.t >= 2.28 && !this.flags.cf) {
        this.flags.cf = true;
        this._confirm();
      }
    }

    const hw = this.hwSpr.step(dt);
    const hh = this.hhSpr.step(dt);
    const r = Math.min(this.rSpr.step(dt), hh);
    const badge = clamp(this.badgeSpr.step(dt), 0, 1.15);
    const x0 = this.selX0Spr.step(dt);
    const x1 = this.selX1Spr.step(dt);
    const sc = this.scaleSpr.step(dt);

    const badgeY = lerp(CY - hh + 12, CY - 74, ease.outCubic(clamp(badge)));
    const badgeK = lerp(26, 20, smoothstep(clamp(badge)));
    const badgeW = lerp(42, 86, clamp(badge));
    const badgeH = lerp(18, 28, clamp(badge));

    const sdf = (px, py) => {
      let d = sdRoundBox(px, py, CX, CY, hw, hh, r);
      if (badge > 0.02) {
        d = smin(d, sdCapsuleH(px, py, CX, badgeY, badgeW, badgeH), badgeK);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - hw - 36,
      x1: CX + hw + 36,
      y0: Math.min(CY - hh, badgeY - badgeH * 0.5) - 24,
      y1: CY + hh + 24,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    const openP = clamp((hh - 28) / 26);
    const doneP = this.mode === 'done' ? ease.outCubic(seg(this.t, 0.06, 0.36)) : 0;

    this.q('.idle-g').setAttribute('opacity', (this.mode === 'idle' ? 1 - openP : 0).toFixed(3));
    this.q('.cal-ui').setAttribute('opacity', (this.mode === 'open' ? smoothstep(seg(openP, 0.25, 0.9)) : (1 - doneP) * openP).toFixed(3));
    this.q('.done-bg').setAttribute('opacity', doneP.toFixed(3));
    this.q('.done-g').setAttribute('opacity', doneP.toFixed(3));

    const rx = Math.min(x0, x1) - 16;
    const rw = Math.max(32, Math.abs(x1 - x0) + 32);
    this.rangeBar.setAttribute('x', rx.toFixed(2));
    this.rangeBar.setAttribute('width', rw.toFixed(2));

    this.dayNums.forEach((el, i) => {
      const inRange = i >= this.startIdx && i <= this.endIdx;
      el.setAttribute('fill', inRange ? '#FFFFFF' : '#94A3B8');
      el.setAttribute('font-weight', inRange ? '700' : '540');
    });

    this.badgeG.setAttribute('transform', `translate(${CX}, ${badgeY.toFixed(2)})`);
    this.badgeG.setAttribute('opacity', smoothstep(seg(badge, 0.35, 0.92)).toFixed(3));

    animateSparkles(this.sparks, this.mode === 'done' ? this.t : -1, CX + 84, CY - 14);

    if (this.mode === 'open') return true;
    if (this.mode === 'done' && this.t < 1.35) return true;
    return !(this.hwSpr.settled() && this.hhSpr.settled() && this.badgeSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-daterange', PillDateRange);
