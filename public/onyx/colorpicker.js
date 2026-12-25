// 16. Color Swatch Picker — Smoked Glass Pill Shedding Five Colored Droplets Into a Row
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const SWATCHES = ['#F472B6', '#A78BFA', '#38BDF8', '#34D399', '#FBBF24'];
const ROW_Y = CY + 10;
const PILL_Y = CY - 24;
const DROP_R = 14;

export class PillColorPicker extends GooStageBase {
  constructor() {
    super('Click pill to fan swatches · click a droplet');
    this.mode = 'idle';
    this.pickedIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.rowSpr = new Spring(0, 145, 17);
    this.pickSpr = new Spring(0, 170, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.xSprs = SWATCHES.map(() => new Spring(CX, 160, 17));
    this.ySprs = SWATCHES.map(() => new Spring(PILL_Y, 160, 17));
    this.rSprs = SWATCHES.map(() => new Spring(DROP_R * 0.4, 170, 18));
    this.flags = {};
  }

  markup(u) {
    const drops = SWATCHES.map((c, i) => `
      <g class="drop-g clickable" data-i="${i}" transform="translate(${CX}, ${PILL_Y})">
        <circle class="drop-c" cx="0" cy="0" r="${DROP_R}" fill="${c}" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
        <path class="drop-chk" d="M-4.5 0.4 L-1.5 3.4 L5 -3.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
      </g>`).join('');

    const inner = `
      <g class="center-swatch" transform="translate(${CX}, ${PILL_Y})">
        <circle class="cs-circle" cx="0" cy="0" r="20" fill="#1E293B" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
        <text class="cs-lbl" x="0" y="5" text-anchor="middle" font-size="11" font-weight="650" fill="#94A3B8">Color</text>
      </g>
      ${drops}`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${CY + 78}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">Pick a swatch</text>
      <g class="sparkles">${sparklesMarkup('#F472B6', '#FBCFE8', 4)}</g>`;
  }

  setup() {
    this.dropGs = this.qa('.drop-g');
    this.dropChks = this.qa('.drop-chk');
    this.csCircle = this.q('.cs-circle');
    this.csLbl = this.q('.cs-lbl');
    this.botLbl = this.q('.bot-lbl');
    this.sparks = this.qa('.glass-spark');

    this.dropGs.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => { e.stopPropagation(); this.autoDemo = false; this._pick(i); });
    });

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.96; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._open();
      else if (this.mode === 'picked') this._close();
      this.kick();
    });
  }

  _open() {
    this.mode = 'open';
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.rowSpr.target = 1;
    SWATCHES.forEach((_, i) => {
      this.xSprs[i].target = CX + (i - 2) * 40;
      this.ySprs[i].target = ROW_Y;
      this.rSprs[i].target = DROP_R;
    });
    foley.pop(560, 0.09, 0.05);
    this.setHint('Click a droplet to pick', true);
    this.kick();
  }

  _pick(idx) {
    if (this.mode !== 'open') return;
    this.pickedIdx = idx;
    this.mode = 'picked';
    this.t = 0;
    this.pickSpr.set(0);
    this.pickSpr.target = 1;
    this.xSprs[idx].target = CX;
    this.ySprs[idx].target = PILL_Y;
    this.rSprs[idx].target = 22;
    SWATCHES.forEach((_, i) => { if (i !== idx) this.rSprs[i].target = DROP_R * 0.6; });
    this.sparkT = 0;
    foley.pop(700 + idx * 40, 0.09, 0.05);
    foley.chime(659.25);
    this.botLbl.textContent = `Picked ${SWATCHES[idx]}`;
    this.setHint('Click to close · pick again', true);
    this.kick();
  }

  _close() {
    this.mode = 'idle';
    this.pickedIdx = -1;
    this.t = 0;
    this.rowSpr.target = 0;
    SWATCHES.forEach((_, i) => {
      this.xSprs[i].target = CX;
      this.ySprs[i].target = PILL_Y;
      this.rSprs[i].target = DROP_R * 0.4;
    });
    foley.click(1080, 0.032);
    this.csLbl.textContent = 'Color';
    this.csLbl.setAttribute('fill', '#94A3B8');
    this.botLbl.textContent = 'Pick a swatch';
    this.setHint('Click pill to fan swatches · click a droplet', true);
    this.kick();
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; this._open(); }

  reset() {
    this.mode = 'idle';
    this.pickedIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.rowSpr.set(0);
    this.pickSpr.set(0);
    this.scaleSpr.set(1);
    SWATCHES.forEach((_, i) => {
      this.xSprs[i].set(CX);
      this.ySprs[i].set(PILL_Y);
      this.rSprs[i].set(DROP_R * 0.4);
    });
    this.csCircle.setAttribute('fill', '#1E293B');
    this.csLbl.textContent = 'Color';
    this.csLbl.setAttribute('fill', '#94A3B8');
    this.dropChks.forEach((el) => el.setAttribute('opacity', '0'));
    this.botLbl.textContent = 'Pick a swatch';
    this.setHint('Click pill to fan swatches · click a droplet', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.mode === 'open' && this.t >= 0.85 && !this.flags.pk) { this.flags.pk = true; this._pick(2); }
      if (this.mode === 'picked' && this.t >= 1.95 && !this.flags.cl) { this.flags.cl = true; this._close(); }
      if (this.t >= 2.80) this.autoDemo = false;
    }

    const row = clamp(this.rowSpr.step(dt), 0, 1.1);
    const pick = clamp(this.pickSpr.step(dt), 0, 1.1);
    const sc = this.scaleSpr.step(dt);
    const xs = this.xSprs.map((s) => s.step(dt));
    const ys = this.ySprs.map((s) => s.step(dt));
    const rs = this.rSprs.map((s) => s.step(dt));

    const k = lerp(24, 13, smoothstep(clamp(row)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, PILL_Y, 116, 56);
      for (let i = 0; i < SWATCHES.length; i++) {
        if (rs[i] > 2) d = smin(d, sdCircle(px, py, xs[i], ys[i], rs[i]), k);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 140, x1: CX + 140,
      y0: PILL_Y - 40,
      y1: Math.max(PILL_Y, ROW_Y) + 40,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    for (let i = 0; i < SWATCHES.length; i++) {
      const rScale = rs[i] / DROP_R;
      this.dropGs[i].setAttribute('transform', `translate(${xs[i].toFixed(2)}, ${ys[i].toFixed(2)}) scale(${rScale.toFixed(3)})`);
    }

    this.dropChks.forEach((el, i) => {
      el.setAttribute('opacity', i === this.pickedIdx && pick > 0.5 ? '1' : '0');
    });

    if (this.pickedIdx >= 0) {
      const c = SWATCHES[this.pickedIdx];
      const p = smoothstep(seg(pick, 0.4, 0.95));
      this.csCircle.setAttribute('fill', c);
      this.csCircle.setAttribute('opacity', p.toFixed(3));
      this.csLbl.textContent = '';
    } else {
      this.csCircle.setAttribute('fill', '#1E293B');
      this.csCircle.setAttribute('opacity', '1');
      this.csLbl.textContent = 'Color';
    }

    animateSparkles(this.sparks, this.pickedIdx >= 0 ? this.sparkT : -1, CX, PILL_Y - 24);

    if (this.autoDemo) return true;
    return !(this.rowSpr.settled(0.002) && this.pickSpr.settled(0.002) && this.scaleSpr.settled(0.002) &&
      this.xSprs.every((s) => s.settled(0.002)) &&
      this.ySprs.every((s) => s.settled(0.002)) &&
      this.rSprs.every((s) => s.settled(0.002)));
  }
}

customElements.define('pill-colorpicker', PillColorPicker);
