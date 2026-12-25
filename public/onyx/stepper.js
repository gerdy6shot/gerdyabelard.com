// 4. Checkout Stepper — 3 Smoked Glass Step Orbs Shooting Luminous Emerald smin Bridges Step 1 -> 2 -> 3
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

const NODES = [
  { num: '1', label: 'Plan', x: CX - 110 },
  { num: '2', label: 'Pay',  x: CX },
  { num: '3', label: 'Done', x: CX + 110 },
];
const STEP_Y = CY - 8;

export class PillStepper extends GooStageBase {
  constructor() {
    super('Click steps to advance checkout');
    this.mode = 'idle'; // idle | running | done
    this.stepIdx = 0;   // 0 | 1 | 2 | 3
    this.t = 0;
    this.b1Spr = new Spring(0, 145, 17);
    this.b2Spr = new Spring(0, 145, 17);
    this.fuseSpr = new Spring(0, 138, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-em-flow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#059669" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#34D399" stop-opacity="0.92"/>
      </linearGradient>
      <clipPath id="${u}-fill-clip">
        <rect class="fill-clip-rect" x="${CX - 150}" y="${STEP_Y - 40}" width="0" height="80"/>
      </clipPath>
    `;
  }

  markup(u) {
    const orbs = NODES.map(
      (n, i) => `
        <g class="step-g" data-i="${i}" transform="translate(${n.x}, ${STEP_Y})">
          <text class="step-num" x="0" y="5.5" text-anchor="middle" font-size="15" font-weight="650" fill="${i === 0 ? '#FFFFFF' : '#94A3B8'}">${n.num}</text>
          <path class="step-chk" d="M-6.5 0.5 L-2 5 L7 -4.5" fill="none" stroke="#FFFFFF" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
        </g>`
    ).join('');

    const inner = `
      <g clip-path="url(#${u}-fill-clip)">
        <rect x="${CX - 160}" y="${STEP_Y - 42}" width="320" height="84" fill="url(#${u}-em-flow)" pointer-events="none"/>
      </g>
      ${orbs}
      <g class="done-g" transform="translate(${CX}, ${STEP_Y})" opacity="0">
        <path d="M-66 0.4 L-61.5 4.9 L-52.5 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="t-done" x="-42" y="4.8" text-anchor="start">Order confirmed</text>
      </g>
    `;

    const captions = NODES.map(
      (n, i) => `<text class="step-lbl" data-i="${i}" x="${n.x}" y="${STEP_Y + 50}" text-anchor="middle" font-size="12" font-weight="550" fill="${i === 0 ? '#E2E8F0' : '#64748B'}">${n.label}</text>`
    ).join('');

    return `
      <!-- Subtle guide track behind glass orbs -->
      <line class="track-line" x1="${NODES[0].x}" y1="${STEP_Y}" x2="${NODES[2].x}" y2="${STEP_Y}" stroke="rgba(255,255,255,0.08)" stroke-width="2" stroke-dasharray="4 6"/>
      <g class="scale-wrap" transform="translate(${CX},${STEP_Y})">
        <g transform="translate(${-CX},${-STEP_Y})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      ${captions}
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
    `;
  }

  setup() {
    this.stepNums = this.qa('.step-num');
    this.stepChks = this.qa('.step-chk');
    this.stepLbls = this.qa('.step-lbl');
    this.fillClip = this.q('.fill-clip-rect');
    this.sparks = this.qa('.glass-spark');

    this.glassEls.body.addEventListener('pointerdown', () => {
      this.scaleSpr.target = 0.95;
      this.kick();
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this.play();
      else if (this.mode === 'done') this.reset();
      this.kick();
    });
  }

  play() {
    this.reset();
    this.mode = 'running';
    this.t = 0;
    this.stepIdx = 1;
    this.b1Spr.target = 1;
    foley.pop(560, 0.09, 0.05);
    this.setHint('Confirming order…', true);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.stepIdx = 0;
    this.t = 0;
    this.flags = {};
    this.b1Spr.set(0);
    this.b2Spr.set(0);
    this.fuseSpr.set(0);
    this.scaleSpr.set(1);
    this.setHint('Click steps to advance checkout', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'running') {
      if (this.t >= 0.85 && !this.flags.s2) {
        this.flags.s2 = true;
        this.stepIdx = 2;
        this.b2Spr.target = 1;
        foley.pop(660, 0.09, 0.052);
      }
      if (this.t >= 1.72 && !this.flags.s3) {
        this.flags.s3 = true;
        this.stepIdx = 3;
        this.mode = 'done';
        this.t = 0;
        this.fuseSpr.target = 1;
        this.scaleSpr.bump(1.0);
        foley.pop(760, 0.1, 0.056);
        foley.chime(659.25);
        this.setHint('Click to replay checkout', true);
      }
    }

    const b1 = clamp(this.b1Spr.step(dt), 0, 1.1);
    const b2 = clamp(this.b2Spr.step(dt), 0, 1.1);
    const fuse = clamp(this.fuseSpr.step(dt), 0, 1.08);
    const sc = this.scaleSpr.step(dt);

    const drop1X = lerp(NODES[0].x, NODES[1].x, ease.inOutCubic(clamp(b1)));
    const drop2X = lerp(NODES[1].x, NODES[2].x, ease.inOutCubic(clamp(b2)));
    const bridge1W = lerp(16, 114, ease.outCubic(clamp(b1)));
    const bridge2W = lerp(16, 114, ease.outCubic(clamp(b2)));
    const fuseW = lerp(240, 226, ease.outCubic(clamp(fuse)));
    const fuseH = lerp(16, 54, ease.outCubic(clamp(fuse)));
    const nodeSpan = lerp(110, 86, ease.inOutCubic(clamp(fuse)));
    const nodeR = lerp(26, 26.8, clamp(fuse));

    const sdf = (px, py) => {
      if (fuse > 0.92) return sdCapsuleH(px, py, CX, STEP_Y, fuseW, fuseH);
      let d = sdCircle(px, py, CX - nodeSpan, STEP_Y, nodeR);
      d = smin(d, sdCircle(px, py, CX, STEP_Y, nodeR), 14);
      d = smin(d, sdCircle(px, py, CX + nodeSpan, STEP_Y, nodeR), 14);
      if (b1 > 0.02) {
        d = smin(d, sdCapsuleH(px, py, CX - nodeSpan + bridge1W * 0.5, STEP_Y, bridge1W, lerp(11, 14, clamp(b1))), 22);
        d = smin(d, sdCircle(px, py, drop1X, STEP_Y, 15 * Math.sin(clamp(b1) * Math.PI)), 22);
      }
      if (b2 > 0.02) {
        d = smin(d, sdCapsuleH(px, py, CX + bridge2W * 0.5, STEP_Y, bridge2W, lerp(11, 14, clamp(b2))), 22);
        d = smin(d, sdCircle(px, py, drop2X, STEP_Y, 15 * Math.sin(clamp(b2) * Math.PI)), 22);
      }
      if (fuse > 0.02) {
        d = smin(d, sdCapsuleH(px, py, CX, STEP_Y, fuseW, fuseH), lerp(24, 6, smoothstep(seg(fuse, 0.5, 0.92))));
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: NODES[0].x - 42,
      x1: NODES[2].x + 42,
      y0: STEP_Y - 44,
      y1: STEP_Y + 44,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${STEP_Y}) scale(${sc.toFixed(4)})`);

    // Progressive emerald fill clip width across the 3 nodes
    const fillProg = clamp((b1 * 0.5 + b2 * 0.5) * 0.84 + (this.stepIdx > 0 ? 0.16 : 0));
    this.fillClip.setAttribute('width', (fillProg * 310).toFixed(1));

    const orbsOp = (1 - smoothstep(seg(fuse, 0.15, 0.65))).toFixed(3);
    for (let i = 0; i < 3; i++) {
      const doneStep = (i === 0 && b1 > 0.15) || (i === 1 && b2 > 0.15) || (i === 2 && this.stepIdx >= 3);
      this.stepNums[i].setAttribute('opacity', doneStep ? '0' : orbsOp);
      this.stepChks[i].setAttribute('opacity', doneStep ? orbsOp : '0');
      this.stepLbls[i].setAttribute('fill', doneStep ? '#6EE7B7' : i === this.stepIdx ? '#FFFFFF' : '#64748B');
      this.stepLbls[i].setAttribute('opacity', orbsOp);
    }

    this.q('.done-g').setAttribute('opacity', smoothstep(seg(fuse, 0.55, 0.95)).toFixed(3));
    this.q('.track-line').setAttribute('opacity', (1 - smoothstep(seg(fuse, 0.1, 0.6))).toFixed(3));

    animateSparkles(this.sparks, this.mode === 'done' ? this.t : -1, CX + 82, STEP_Y - 16);

    if (this.mode === 'running') return true;
    if (this.mode === 'done' && this.t < 1.35) return true;
    return !(this.b1Spr.settled() && this.b2Spr.settled() && this.fuseSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-stepper', PillStepper);
