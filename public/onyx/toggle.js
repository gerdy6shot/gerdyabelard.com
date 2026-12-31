// 17. Mercury Toggle — Smoked Glass Track Whose Knob Stretches a Liquid Neck As It Travels
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const TRACK_W = 108;
const TRACK_H = 60;
const KNOB_R = 26;
const KNOB_OFF_X = CX - 24;
const KNOB_ON_X  = CX + 24;

export class PillToggle extends GooStageBase {
  constructor() {
    super('Click track to toggle');
    this.on = false;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.knobXSpr = new Spring(KNOB_OFF_X, 190, 14);   // mercury overshoot
    this.neckSpr  = new Spring(0, 150, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-on-fill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#059669" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#34D399" stop-opacity="0.92"/>
      </linearGradient>
      <linearGradient id="${u}-off-fill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0F172A" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#1E293B" stop-opacity="0.92"/>
      </linearGradient>`;
  }

  markup(u) {
    const inner = `
      <rect class="track-fill" x="${CX - TRACK_W * 0.5}" y="${CY - TRACK_H * 0.5}" width="${TRACK_W}" height="${TRACK_H}" rx="${TRACK_H * 0.5}" fill="url(#${u}-off-fill)" pointer-events="none"/>
      <text class="state-lbl" x="${CX}" y="${CY + 4.5}" text-anchor="middle" font-size="11.5" font-weight="650" fill="#94A3B8" letter-spacing="0.06em">OFF</text>`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${CY + 68}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">Notifications off</text>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 3)}</g>`;
  }

  setup() {
    this.trackFill = this.q('.track-fill');
    this.stateLbl  = this.q('.state-lbl');
    this.botLbl    = this.q('.bot-lbl');
    this.sparks    = this.qa('.glass-spark');

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.96; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      this.scaleSpr.target = 1;
      this.autoDemo = false;
      this._toggle(!this.on);
    });
  }

  _toggle(next) {
    this.on = next;
    this.knobXSpr.target = next ? KNOB_ON_X : KNOB_OFF_X;
    this.sparkT = 0;
    if (next) {
      foley.pop(560, 0.09, 0.05);
      this.botLbl.textContent = 'Notifications on';
      this.stateLbl.textContent = 'ON';
      this.stateLbl.setAttribute('fill', '#FFFFFF');
    } else {
      foley.click(920, 0.032);
      this.botLbl.textContent = 'Notifications off';
      this.stateLbl.textContent = 'OFF';
      this.stateLbl.setAttribute('fill', '#94A3B8');
    }
    this.setHint(next ? 'Click to turn off' : 'Click to turn on', true);
    this.kick();
  }

  play() {
    this.reset();
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this._toggle(true);
  }

  reset() {
    this.on = false;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.knobXSpr.set(KNOB_OFF_X);
    this.neckSpr.set(0);
    this.scaleSpr.set(1);
    this.stateLbl.textContent = 'OFF';
    this.stateLbl.setAttribute('fill', '#94A3B8');
    this.botLbl.textContent = 'Notifications off';
    this.setHint('Click track to toggle', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.t >= 1.10 && !this.flags.off) { this.flags.off = true; this._toggle(false); }
      if (this.t >= 1.85) this.autoDemo = false;
    }

    const kx = this.knobXSpr.step(dt);
    const sc = this.scaleSpr.step(dt);

    // Neck fattens while the knob is moving, settles when it stops
    const moving = Math.abs(this.knobXSpr.target - kx) > 3 || Math.abs(this.knobXSpr.vel) > 6;
    this.neckSpr.target = moving ? 1 : 0;
    const neck = clamp(this.neckSpr.step(dt), 0, 1.1);
    const k = lerp(10, 22, smoothstep(clamp(neck)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, CY, TRACK_W, TRACK_H);
      d = smin(d, sdCircle(px, py, kx, CY, KNOB_R), k);
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - TRACK_W * 0.5 - 24,
      x1: CX + TRACK_W * 0.5 + 24,
      y0: CY - TRACK_H * 0.5 - 24,
      y1: CY + TRACK_H * 0.5 + 24,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    const onP = smoothstep(clamp((kx - KNOB_OFF_X) / (KNOB_ON_X - KNOB_OFF_X)));
    const u = this.uid;
    this.trackFill.setAttribute('fill', onP > 0.5 ? `url(#${u}-on-fill)` : `url(#${u}-off-fill)`);

    animateSparkles(this.sparks, this.on ? this.sparkT : -1, CX + 30, CY - 20);

    if (this.autoDemo) return true;
    return !(this.knobXSpr.settled(0.002) && this.neckSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-toggle', PillToggle);
