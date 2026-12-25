// 6. Quantity Counter — Tactile Mercury Stepper Pill Stretching Directionally & Popping Increment Droplets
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
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

export class PillCounter extends GooStageBase {
  constructor() {
    super('Click − or + to step quantity');
    this.count = 1;
    this.prevCount = 1;
    this.stepDir = 1;
    this.autoDemo = false;
    this.t = 0;
    this.stepT = 9;
    this.pullSpr = new Spring(0, 175, 16);
    this.dropSpr = new Spring(0, 145, 16);
    this.rollSpr = new Spring(1, 200, 19);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <radialGradient id="${u}-amber-pop" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FB923C" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#FB923C" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="${u}-num-clip">
        <rect x="${CX - 34}" y="${CY - 22}" width="68" height="44"/>
      </clipPath>
    `;
  }

  markup(u) {
    const inner = `
      <circle class="pop-glow" cx="${CX}" cy="${CY}" r="42" fill="url(#${u}-amber-pop)" opacity="0" pointer-events="none"/>

      <!-- Left minus button -->
      <g class="btn-minus clickable" transform="translate(${CX - 62}, ${CY})">
        <rect x="-28" y="-28" width="56" height="56" fill="transparent"/>
        <line x1="-7" y1="0" x2="7" y2="0" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
      </g>

      <!-- Odometer rolling digit center -->
      <g clip-path="url(#${u}-num-clip)">
        <text class="num-prev" x="${CX}" y="${CY + 9}" text-anchor="middle" font-size="28" font-weight="700" fill="#F8FAFC" opacity="0">1</text>
        <text class="num-curr" x="${CX}" y="${CY + 9}" text-anchor="middle" font-size="28" font-weight="700" fill="#F8FAFC">1</text>
      </g>

      <!-- Right plus button -->
      <g class="btn-plus clickable" transform="translate(${CX + 62}, ${CY})">
        <rect x="-28" y="-28" width="56" height="56" fill="transparent"/>
        <line x1="-7" y1="0" x2="7" y2="0" stroke="#FDBA74" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="0" y1="-7" x2="0" y2="7" stroke="#FDBA74" stroke-width="2.2" stroke-linecap="round"/>
      </g>

      <!-- Floating increment label inside popping droplet -->
      <text class="drop-lbl" x="${CX + 108}" y="${CY + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FDBA74" opacity="0">+1</text>
    `;

    return `
      <text class="top-meta" x="${CX}" y="${CY - 54}" text-anchor="middle" font-size="12" font-weight="580" fill="#94A3B8">Team seats · $29/mo</text>
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      <text class="bot-meta" x="${CX}" y="${CY + 58}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#FDBA74">1 seat · $29/mo</text>
      <g class="sparkles">${sparklesMarkup('#FB923C', '#FED7AA', 3)}</g>
    `;
  }

  setup() {
    this.numPrev = this.q('.num-prev');
    this.numCurr = this.q('.num-curr');
    this.dropLbl = this.q('.drop-lbl');
    this.popGlow = this.q('.pop-glow');
    this.botMeta = this.q('.bot-meta');
    this.sparks = this.qa('.glass-spark');

    this.q('.btn-plus').addEventListener('pointerup', (e) => {
      e.stopPropagation();
      this.autoDemo = false;
      this._step(1);
    });
    this.q('.btn-minus').addEventListener('pointerup', (e) => {
      e.stopPropagation();
      this.autoDemo = false;
      this._step(-1);
    });
    this.glassEls.body.addEventListener('pointerup', (e) => {
      const pt = this.svgPoint(e);
      this.autoDemo = false;
      this._step(pt.x >= CX ? 1 : -1);
    });
  }

  _step(delta) {
    const next = clamp(this.count + delta, 1, 9);
    if (next === this.count) {
      this.pullSpr.bump(delta * 45);
      foley.click(820, 0.03);
      this.kick();
      return;
    }
    this.prevCount = this.count;
    this.count = next;
    this.stepDir = delta;
    this.stepT = 0;
    this.pullSpr.bump(delta * 175);
    this.dropSpr.set(0);
    this.dropSpr.bump(delta * 12);
    this.rollSpr.set(0);
    this.rollSpr.target = 1;
    this.scaleSpr.bump(0.85);
    this.numPrev.textContent = String(this.prevCount);
    this.numCurr.textContent = String(this.count);
    this.dropLbl.textContent = delta > 0 ? '+1' : '−1';
    this.botMeta.textContent = `${this.count} ${this.count === 1 ? 'seat' : 'seats'} · $${this.count * 29}/mo`;
    foley.pop(delta > 0 ? 560 + this.count * 48 : 480, 0.09, 0.05);
    this.kick();
  }

  play() {
    this.reset();
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this._step(1);
  }

  reset() {
    this.count = 1;
    this.prevCount = 1;
    this.stepDir = 1;
    this.autoDemo = false;
    this.t = 0;
    this.stepT = 9;
    this.flags = {};
    this.pullSpr.set(0);
    this.dropSpr.set(0);
    this.rollSpr.set(1);
    this.scaleSpr.set(1);
    this.numPrev.textContent = '1';
    this.numCurr.textContent = '1';
    this.botMeta.textContent = '1 seat · $29/mo';
    this.setHint('Click − or + to step quantity', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.autoDemo) this.t += dt;
    this.stepT += dt;

    if (this.autoDemo) {
      if (this.t >= 0.62 && !this.flags.s2) { this.flags.s2 = true; this._step(1); }
      if (this.t >= 1.24 && !this.flags.s3) { this.flags.s3 = true; this._step(1); }
      if (this.t >= 1.98 && !this.flags.s4) { this.flags.s4 = true; this._step(-1); foley.chime(659.25); }
      if (this.t >= 3.10) this.autoDemo = false;
    }

    const pull = this.pullSpr.step(dt); // damped shift toward +/- side
    const drop = this.dropSpr.step(dt);
    const roll = clamp(this.rollSpr.step(dt), 0, 1.05);
    const sc = this.scaleSpr.step(dt);

    const dropMag = Math.sin(clamp(this.stepT / 0.44) * Math.PI);
    const pillW = 192 + Math.abs(pull) * 0.85;
    const pillCx = CX + pull * 0.65;
    const beadX = CX + this.stepDir * lerp(84, 128, ease.outCubic(dropMag));
    const beadR = lerp(8, 19, dropMag);

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, pillCx, CY, pillW, 60);
      if (dropMag > 0.03) {
        d = smin(d, sdCircle(px, py, beadX, CY, beadR), 22);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 165,
      x1: CX + 165,
      y0: CY - 46,
      y1: CY + 46,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    // Vertical odometer roll
    const dy = 26 * this.stepDir;
    const r = ease.outCubic(clamp(roll));
    this.numPrev.setAttribute('y', (CY + 9 - dy * r).toFixed(2));
    this.numPrev.setAttribute('opacity', (1 - r).toFixed(3));
    this.numCurr.setAttribute('y', (CY + 9 + dy * (1 - r)).toFixed(2));
    this.numCurr.setAttribute('opacity', r.toFixed(3));

    this.dropLbl.setAttribute('x', beadX.toFixed(2));
    this.dropLbl.setAttribute('opacity', smoothstep(seg(dropMag, 0.35, 0.9)).toFixed(3));
    this.popGlow.setAttribute('cx', (CX + this.stepDir * 52).toFixed(1));
    this.popGlow.setAttribute('opacity', (dropMag * 0.7).toFixed(3));

    animateSparkles(this.sparks, this.stepT < 1.1 ? this.stepT : -1, CX + this.stepDir * 86, CY - 18);

    if (this.autoDemo || this.stepT < 1.1) return true;
    return !(this.pullSpr.settled() && this.dropSpr.settled() && this.rollSpr.settled(0.004) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-counter', PillCounter);
