// 2. Avatar Stack — Overlapping Smoked Glass Teammate Avatars Fanning Apart With Viscous smin Necks & Live Invite Bud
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
  sdCircle,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const MEMBERS = [
  { init: 'A', name: 'Alex', c0: '#6366F1', c1: '#818CF8' },
  { init: 'M', name: 'Maya', c0: '#0EA5E9', c1: '#38BDF8' },
  { init: 'K', name: 'Kai',  c0: '#F59E0B', c1: '#FBBF24' },
  { init: 'Z', name: 'Zoe',  c0: '#10B981', c1: '#34D399' },
];

export class PillAvatars extends GooStageBase {
  constructor() {
    super('Click stack to fan & invite');
    this.mode = 'idle'; // idle | fanned | invited | settled
    this.autoDemo = false;
    this.t = 0;
    this.fanSpr = new Spring(0, 140, 17);
    this.newSpr = new Spring(0, 138, 16);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return MEMBERS.map(
      (m, i) => `
      <radialGradient id="${u}-av${i}" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="${m.c1}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="${m.c0}" stop-opacity="0.58"/>
      </radialGradient>`
    ).join('');
  }

  markup(u) {
    const avInner = MEMBERS.map(
      (m, i) => `
        <g class="av-node" data-i="${i}" transform="translate(${CX}, ${CY})" opacity="${i < 3 ? 1 : 0}">
          <circle cx="0" cy="0" r="18.5" fill="url(#${u}-av${i})" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
          <text x="0" y="5.5" text-anchor="middle" font-size="14" font-weight="700" fill="#FFFFFF">${m.init}</text>
        </g>`
    ).join('');

    const inner = `
      ${avInner}
      <g class="plus-node" transform="translate(${CX + 50}, ${CY})">
        <line x1="-6" y1="0" x2="6" y2="0" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
        <line x1="0" y1="-6" x2="0" y2="6" stroke="#CBD5E1" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;

    const labels = MEMBERS.map(
      (m, i) => `<text class="av-lbl" data-i="${i}" x="${CX}" y="${CY + 48}" text-anchor="middle" font-size="11.5" font-weight="540" fill="#94A3B8" opacity="0">${m.name}</text>`
    ).join('');

    return `
      <text class="top-meta" x="${CX}" y="${CY - 52}" text-anchor="middle" font-size="12" font-weight="560" fill="#7DD3FC" opacity="0">3 editors active</text>
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      ${labels}
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
    `;
  }

  setup() {
    this.avNodes = this.qa('.av-node');
    this.avLbls = this.qa('.av-lbl');
    this.plusNode = this.q('.plus-node');
    this.topMeta = this.q('.top-meta');
    this.sparks = this.qa('.glass-spark');

    this.glassEls.body.addEventListener('pointerdown', () => {
      this.scaleSpr.target = 0.95;
      this.kick();
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._fan(false);
      else if (this.mode === 'fanned') this._invite();
      else if (this.mode === 'invited') this._settle();
      else this.reset();
      this.kick();
    });
  }

  _fan(auto = false) {
    this.mode = 'fanned';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.fanSpr.target = 1;
    this.topMeta.textContent = '3 editors · Click + to invite';
    foley.pop(540, 0.09, 0.048);
    this.setHint('Click again to invite collaborator', true);
    this.kick();
  }

  _invite() {
    this.mode = 'invited';
    this.newSpr.target = 1;
    this.topMeta.textContent = 'Zoe joined · 4 editors';
    foley.pop(700, 0.10, 0.055);
    foley.chime(659.25);
    this.setHint('Click to stack neatly', true);
    this.kick();
  }

  _settle() {
    this.mode = 'settled';
    this.t = 0;
    this.fanSpr.target = 0;
    this.topMeta.textContent = '4 editors online';
    foley.click(1180, 0.036);
    this.setHint('Click to replay', true);
    this.kick();
  }

  play() {
    this.reset();
    this._fan(true);
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.flags = {};
    this.fanSpr.set(0);
    this.newSpr.set(0);
    this.scaleSpr.set(1);
    this.topMeta.textContent = '3 editors active';
    this.setHint('Click stack to fan & invite', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.autoDemo) {
      if (this.mode === 'fanned' && this.t >= 0.88 && !this.flags.inv) {
        this.flags.inv = true;
        this._invite();
      }
      if (this.mode === 'invited' && this.t >= 2.15 && !this.flags.set) {
        this.flags.set = true;
        this._settle();
      }
    }

    const fan = clamp(this.fanSpr.step(dt), 0, 1.15);
    const nw = clamp(this.newSpr.step(dt), 0, 1.12);
    const sc = this.scaleSpr.step(dt);

    // Tight stacked spacing (32px) vs fanned spacing (62px)
    const step = lerp(33, 62, fan);
    const count = 3 + nw; // 3 -> 4 avatars + 1 plus orb
    const totalW = count * step;
    const xStart = CX - totalW * 0.5;

    const xs = [
      xStart,
      xStart + step,
      xStart + step * 2,
      lerp(xStart + step * 3, xStart + step * 3, nw),
    ];
    const plusX = xStart + step * (3 + nw);
    const plusR = lerp(21, 20, fan);
    const newR = lerp(6, 25, smoothstep(clamp(nw)));
    const newY = CY - Math.sin(clamp(nw) * Math.PI) * 18;
    const k = lerp(18, 22, fan) * (1 - smoothstep(seg(fan, 0.55, 1.0)) * 0.45);
    const kNew = lerp(26, 13, smoothstep(seg(nw, 0.45, 0.95)));

    const sdf = (px, py) => {
      let d = sdCircle(px, py, xs[0], CY, 25);
      d = smin(d, sdCircle(px, py, xs[1], CY, 25), k);
      d = smin(d, sdCircle(px, py, xs[2], CY, 25), k);
      if (nw > 0.02) {
        d = smin(d, sdCircle(px, py, xs[3], newY, newR), kNew);
      }
      d = smin(d, sdCircle(px, py, plusX, CY, plusR), lerp(18, 12, fan));
      return d;
    };

    this.applyGlass(sdf, {
      x0: xStart - 40,
      x1: plusX + 40,
      y0: CY - 58,
      y1: CY + 48,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    for (let i = 0; i < 3; i++) {
      this.avNodes[i].setAttribute('transform', `translate(${xs[i].toFixed(2)}, ${CY})`);
      this.avLbls[i].setAttribute('x', xs[i].toFixed(2));
      this.avLbls[i].setAttribute('opacity', smoothstep(seg(fan, 0.35, 0.92)).toFixed(3));
    }
    this.avNodes[3].setAttribute('transform', `translate(${xs[3].toFixed(2)}, ${newY.toFixed(2)}) scale(${lerp(0.35, 1, clamp(nw)).toFixed(3)})`);
    this.avNodes[3].setAttribute('opacity', smoothstep(seg(nw, 0.12, 0.65)).toFixed(3));
    this.avLbls[3].setAttribute('x', xs[3].toFixed(2));
    this.avLbls[3].setAttribute('opacity', (smoothstep(seg(fan, 0.35, 0.92)) * smoothstep(seg(nw, 0.45, 0.95))).toFixed(3));

    this.plusNode.setAttribute('transform', `translate(${plusX.toFixed(2)}, ${CY}) rotate(${(nw * 90).toFixed(1)})`);
    this.plusNode.setAttribute('opacity', lerp(0.95, 0.65, nw).toFixed(3));

    const metaOp = this.mode === 'idle' ? 0 : clamp(fan + nw);
    this.topMeta.setAttribute('opacity', metaOp.toFixed(3));
    this.topMeta.setAttribute('fill', nw > 0.5 ? '#6EE7B7' : '#7DD3FC');

    const sparkT = this.mode === 'invited' || this.mode === 'settled' ? (this.mode === 'settled' ? this.t + 0.9 : this.t - 0.88) : -1;
    animateSparkles(this.sparks, sparkT, xs[3] + 8, CY - 24);

    if (this.mode === 'fanned' || this.mode === 'invited') return true;
    if (this.mode === 'settled' && this.t < 1.0) return true;
    return !(this.fanSpr.settled() && this.newSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-avatars', PillAvatars);
