// 12. Time Scrubber — Smoked Glass Pill Blooming Clock Dial With Sweeping Hands & Time Badge
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdRoundBox, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const DIAL_R = 54;
const DIAL_Y = CY;

export class PillTimepicker extends GooStageBase {
  constructor() {
    super('Click pill to pick time');
    this.mode = 'idle';
    this.hour = 9;
    this.minute = 30;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.dialSpr = new Spring(0, 145, 17);
    this.hourSpr = new Spring(0, 150, 16);
    this.minSpr  = new Spring(0, 150, 16);
    this.badgeSpr = new Spring(0, 150, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  markup(u) {
    const ticks = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = DIAL_R - 8, r1 = DIAL_R - 3;
      return `<line class="tick" data-i="${i}" x1="${(Math.cos(a) * r0).toFixed(2)}" y1="${(Math.sin(a) * r0).toFixed(2)}" x2="${(Math.cos(a) * r1).toFixed(2)}" y2="${(Math.sin(a) * r1).toFixed(2)}" stroke="#334155" stroke-width="1.6" stroke-linecap="round"/>`;
    }).join('');

    const inner = `
      <g class="idle-g" transform="translate(${CX}, ${CY})">
        <g transform="translate(-50, 0)" fill="none" stroke="#818CF8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="0" cy="0" r="8"/>
          <polyline points="0,-4 0,0 3,2"/>
        </g>
        <text class="t-main" x="-30" y="4.8" text-anchor="start">9:30 AM</text>
      </g>
      <g class="dial-g" transform="translate(${CX}, ${DIAL_Y})" opacity="0">
        ${ticks}
        <line class="hour-hand" x1="0" y1="0" x2="0" y2="-26" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <line class="min-hand" x1="0" y1="0" x2="0" y2="-38" stroke="#818CF8" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="3.5" fill="#E2E8F0"/>
      </g>
      <g class="badge-g" transform="translate(${CX}, ${CY - 82})" opacity="0" pointer-events="none">
        <text class="badge-lbl" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="650" fill="#E0E7FF">9:30 AM</text>
      </g>`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, inner)}</g>
      </g>
      <g class="sparkles">${sparklesMarkup('#818CF8', '#C7D2FE', 4)}</g>`;
  }

  setup() {
    this.idleG = this.q('.idle-g');
    this.dialG = this.q('.dial-g');
    this.hourHand = this.q('.hour-hand');
    this.minHand = this.q('.min-hand');
    this.ticks = this.qa('.tick');
    this.badgeG = this.q('.badge-g');
    this.badgeLbl = this.q('.badge-lbl');
    this.sparks = this.qa('.glass-spark');

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.95; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._open(false);
      else if (this.mode === 'done') this.reset();
      this.kick();
    });
  }

  _open(auto = false) {
    this.mode = 'open';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.dialSpr.target = 1;
    this.hourSpr.target = 1;
    this.minSpr.target = 0;
    this.badgeSpr.target = 0;
    foley.pop(560, 0.09, 0.05);
    this.setHint('Time sweeps into position', true);
    this.kick();
  }

  _commit() {
    this.mode = 'done';
    this.t = 0;
    this.dialSpr.target = 0;
    this.badgeSpr.target = 1;
    this.badgeLbl.textContent = `${this.hour}:${String(this.minute).padStart(2, '0')} AM`;
    this.scaleSpr.bump(1.05);
    foley.pop(700, 0.1, 0.055);
    foley.chime(659.25);
    this.setHint('Click to pick again', true);
    this.kick();
  }

  play() { this.reset(); this._open(true); }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.dialSpr.set(0);
    this.hourSpr.set(0);
    this.minSpr.set(0);
    this.badgeSpr.set(0);
    this.scaleSpr.set(1);
    this.setHint('Click pill to pick time', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.mode === 'open' && this.autoDemo) {
      if (this.t >= 0.95 && !this.flags.m) { this.flags.m = true; this.minSpr.target = 1; }
      if (this.t >= 1.85 && !this.flags.cf) { this.flags.cf = true; this._commit(); }
    }

    const dial = clamp(this.dialSpr.step(dt), 0, 1.12);
    const h = clamp(this.hourSpr.step(dt), 0, 1.05);
    const m = clamp(this.minSpr.step(dt), 0, 1.05);
    const badge = clamp(this.badgeSpr.step(dt), 0, 1.15);
    const sc = this.scaleSpr.step(dt);

    const dialR = DIAL_R * ease.outCubic(clamp(dial));
    const badgeY = lerp(CY - 40, CY - 82, ease.outCubic(clamp(badge)));
    const badgeW = lerp(42, 76, clamp(badge));
    const badgeH = lerp(18, 26, clamp(badge));
    const badgeK = lerp(26, 18, smoothstep(clamp(badge)));

    const sdf = (px, py) => {
      let d = sdRoundBox(px, py, CX, CY, 104, 26, 26);
      if (dial > 0.02) d = smin(d, sdCircle(px, py, CX, DIAL_Y, dialR), lerp(26, 16, smoothstep(clamp(dial))));
      if (badge > 0.02) d = smin(d, sdCapsuleH(px, py, CX, badgeY, badgeW, badgeH), badgeK);
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - Math.max(104, dialR) - 32,
      x1: CX + Math.max(104, dialR) + 32,
      y0: Math.min(CY - 26, badgeY - badgeH * 0.5) - 22,
      y1: CY + Math.max(26, dialR) + 22,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    this.idleG.setAttribute('opacity', this.mode === 'idle' ? '1' : '0');
    this.dialG.setAttribute('opacity', smoothstep(seg(dial, 0.35, 0.92)).toFixed(3));

    const hAng = lerp(-120, 285, ease.outCubic(h));
    const mAng = lerp(-40, 180, ease.outCubic(m));
    this.hourHand.setAttribute('transform', `rotate(${hAng.toFixed(1)})`);
    this.minHand.setAttribute('transform', `rotate(${mAng.toFixed(1)})`);

    this.ticks.forEach((el, i) => {
      el.setAttribute('stroke', i === (this.hour % 12) && h > 0.85 ? '#818CF8' : '#334155');
    });

    this.badgeG.setAttribute('transform', `translate(${CX}, ${badgeY.toFixed(2)})`);
    this.badgeG.setAttribute('opacity', smoothstep(seg(badge, 0.35, 0.92)).toFixed(3));

    animateSparkles(this.sparks, this.mode === 'done' ? this.sparkT : -1, CX + 60, CY - 14);

    if (this.mode === 'open' && this.autoDemo) return true;
    if (this.mode === 'done' && this.t < 1.2) return true;
    return !(this.dialSpr.settled(0.002) && this.hourSpr.settled(0.002) && this.minSpr.settled(0.002) && this.badgeSpr.settled(0.002) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-timepicker', PillTimepicker);
