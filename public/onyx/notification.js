// 14. Toast Stack — Smoked Glass Notifications That Fuse When Collapsed & Tear Apart When Dismissed
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const CARDS = [
  { title: 'Deployment succeeded', body: 'onyx/v5 → production', dot: '#34D399' },
  { title: 'New comment on #142', body: 'Maya Chen · 2m ago',    dot: '#818CF8' },
  { title: 'Build warning', body: 'Bundle size grew 4%',         dot: '#FBBF24' },
];

export class PillNotification extends GooStageBase {
  constructor() {
    super('Click stack to expand toasts');
    this.mode = 'idle';
    this.expanded = false;
    this.dismissedIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.expSpr = new Spring(0, 145, 17);
    this.ySprs = CARDS.map((_, i) => new Spring(CY + i * 30 - 40, 160, 17));
    this.tearSpr = new Spring(0, 170, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  markup(u) {
    const cards = CARDS.map((c, i) => `
      <g class="card-g" data-i="${i}" transform="translate(${CX}, ${CY + i * 30 - 40})">
        <circle cx="-138" cy="0" r="4" fill="${c.dot}"/>
        <text x="-124" y="-2" text-anchor="start" font-size="12.5" font-weight="620" fill="#F8FAFC">${c.title}</text>
        <text x="-124" y="12" text-anchor="start" font-size="10.5" font-weight="460" fill="#94A3B8">${c.body}</text>
        <g class="x-btn clickable" data-i="${i}" transform="translate(138, 0)">
          <circle cx="0" cy="0" r="14" fill="transparent"/>
          <line x1="-3.5" y1="-3.5" x2="3.5" y2="3.5" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="3.5" y1="-3.5" x2="-3.5" y2="3.5" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>`).join('');

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, cards)}</g>
      </g>
      <text class="meta-lbl" x="${CX}" y="${CY - 82}" text-anchor="middle" font-size="12" font-weight="560" fill="#7DD3FC">3 notifications</text>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 3)}</g>`;
  }

  setup() {
    this.cardGs = this.qa('.card-g');
    this.xBtns = this.qa('.x-btn');
    this.metaLbl = this.q('.meta-lbl');
    this.sparks = this.qa('.glass-spark');

    this.xBtns.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => { e.stopPropagation(); this.autoDemo = false; this._dismiss(i); });
    });

    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.97; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      this.autoDemo = false;
      if (this.mode === 'stacked' || this.mode === 'idle' || this.mode === 'dismissed') this._expand();
      else if (this.mode === 'expanded') this._collapse();
      this.kick();
    });
  }

  _expand() {
    this.mode = 'expanded';
    this.expanded = true;
    this.dismissedIdx = -1;
    this.expSpr.target = 1;
    this.tearSpr.set(0);
    this.ySprs.forEach((s, i) => { s.target = CY + (i - 1) * 56 + 8; });
    foley.click(1400, 0.032);
    this.setHint('Click × to dismiss a toast', true);
    this.kick();
  }

  _collapse() {
    this.mode = 'stacked';
    this.expanded = false;
    this.expSpr.target = 0;
    this.ySprs.forEach((s, i) => { s.target = CY + i * 30 - 40; });
    foley.click(1080, 0.032);
    this.setHint('Click stack to expand', true);
    this.kick();
  }

  _dismiss(idx) {
    if (this.mode !== 'expanded') return;
    this.dismissedIdx = idx;
    this.tearSpr.set(0);
    this.tearSpr.target = 1;
    this.mode = 'dismissed';
    this.t = 0;
    foley.pop(480, 0.1, 0.05);
    this.setHint('Toast dismissed · click stack to reopen', true);
    this.kick();
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; }

  reset() {
    this.mode = 'idle';
    this.expanded = false;
    this.dismissedIdx = -1;
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.expSpr.set(0);
    this.ySprs.forEach((s, i) => s.set(CY + i * 30 - 40));
    this.tearSpr.set(0);
    this.scaleSpr.set(1);
    this.metaLbl.textContent = '3 notifications';
    this.setHint('Click stack to expand toasts', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.mode === 'idle' && this.t >= 0.30 && !this.flags.ex) { this.flags.ex = true; this._expand(); }
      if (this.mode === 'expanded' && this.t >= 1.10 && !this.flags.ds) { this.flags.ds = true; this._dismiss(0); }
      if (this.t >= 2.40) this.autoDemo = false;
    }

    const exp = clamp(this.expSpr.step(dt), 0, 1.1);
    const tear = clamp(this.tearSpr.step(dt), 0, 1.1);
    const sc = this.scaleSpr.step(dt);
    const ys = this.ySprs.map((s) => s.step(dt));

    const k = lerp(4, 20, smoothstep(clamp(exp)));

    const sdf = (px, py) => {
      let d = 1e9;
      for (let i = 0; i < CARDS.length; i++) {
        let cx = CX;
        if (i === this.dismissedIdx && tear > 0.02) cx += tear * 60;
        const w = 300 * (i === this.dismissedIdx ? lerp(1, 0.7, tear) : 1);
        const h = 44 * (i === this.dismissedIdx ? lerp(1, 0.5, tear) : 1);
        const kk = i === this.dismissedIdx ? lerp(k, 2, smoothstep(seg(tear, 0, 0.6))) : k;
        d = smin(d, sdCapsuleH(px, py, cx, ys[i], w, h), kk);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - 220, x1: CX + 220,
      y0: Math.min(...ys) - 40,
      y1: Math.max(...ys) + 40,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    for (let i = 0; i < CARDS.length; i++) {
      const cx = CX + (i === this.dismissedIdx ? tear * 60 : 0);
      const opacity = i === this.dismissedIdx ? clamp(1 - tear * 1.2) : 1;
      this.cardGs[i].setAttribute('transform', `translate(${cx.toFixed(2)}, ${ys[i].toFixed(2)})`);
      this.cardGs[i].setAttribute('opacity', opacity.toFixed(3));
    }

    const remaining = CARDS.length - (this.dismissedIdx >= 0 && tear > 0.5 ? 1 : 0);
    this.metaLbl.textContent = `${remaining} ${remaining === 1 ? 'notification' : 'notifications'}`;

    animateSparkles(this.sparks, this.dismissedIdx >= 0 ? this.t : -1, CX + 80, CY - 20);

    if (this.autoDemo) return true;
    return !(this.expSpr.settled(0.002) && this.ySprs.every((s) => s.settled(0.002)) && this.tearSpr.settled(0.002) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-notification', PillNotification);
