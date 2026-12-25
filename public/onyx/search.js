// 11. Expanding Search — Smoked Glass Pill Blooming Into Result Dropdown With Budding Clear Orb
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, sdRoundBox, sdCircle, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const FIELD_Y = CY - 46;
const DROPDOWN_Y = CY + 14;
const RESULTS = [
  { title: 'Onyx Glass Engine', sub: 'SDF + Marching Squares' },
  { title: 'Onyx Tokens',       sub: 'Design tokens · 60fps' },
  { title: 'Onyx Docs',         sub: 'Getting started' },
];

export class PillSearch extends GooStageBase {
  constructor() {
    super('Click to search · type "onyx"');
    this.mode = 'idle';
    this.query = '';
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.wSpr = new Spring(92, 150, 17);
    this.dropSpr = new Spring(0, 145, 17);
    this.orbSpr = new Spring(0, 160, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-row-hl" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#312E81" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#4338CA" stop-opacity="0.86"/>
      </linearGradient>`;
  }

  markup(u) {
    const results = RESULTS.map((r, i) => `
      <g class="res-g" data-i="${i}" transform="translate(${CX}, ${DROPDOWN_Y + (i - 1) * 26})" opacity="0">
        <text x="-140" y="4" text-anchor="start" font-size="12.5" font-weight="560" fill="#E2E8F0">${r.title}</text>
        <text x="140" y="4" text-anchor="end" font-size="10.5" font-weight="480" fill="#64748B">${r.sub}</text>
      </g>`).join('');

    const inner = `
      <g transform="translate(${CX}, ${FIELD_Y})">
        <g transform="translate(-104, 0)" fill="none" stroke="#94A3B8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="-1" cy="-1" r="5.5"/>
          <line x1="3" y1="3" x2="8.5" y2="8.5"/>
        </g>
        <text class="placeholder" x="-82" y="4.8" text-anchor="start" font-size="13.5" font-weight="480" fill="#64748B">Search…</text>
        <text class="query" x="-82" y="4.8" text-anchor="start" font-size="13.5" font-weight="560" fill="#F8FAFC"></text>
        <rect class="caret" x="-82" y="-9.5" width="1.8" height="19" rx="0.9" fill="#818CF8" opacity="0"/>
      </g>
      <g class="orb-g" transform="translate(${CX + 128}, ${FIELD_Y})" opacity="0">
        <line x1="-4" y1="-4" x2="4" y2="4" stroke="#CBD5E1" stroke-width="1.7" stroke-linecap="round"/>
        <line x1="4" y1="-4" x2="-4" y2="4" stroke="#CBD5E1" stroke-width="1.7" stroke-linecap="round"/>
      </g>
      ${results}`;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${CY + 86}" text-anchor="middle" font-size="11.5" font-weight="560" fill="#64748B">⌘K · Search anywhere</text>
      <g class="sparkles">${sparklesMarkup('#818CF8', '#C7D2FE', 3)}</g>`;
  }

  setup() {
    this.queryEl = this.q('.query');
    this.placeholder = this.q('.placeholder');
    this.caret = this.q('.caret');
    this.orbG = this.q('.orb-g');
    this.resGs = this.qa('.res-g');
    this.botLbl = this.q('.bot-lbl');
    this.sparks = this.qa('.glass-spark');

    this.orbG.addEventListener('pointerup', (e) => { e.stopPropagation(); this.autoDemo = false; this._clear(); });
    this.glassEls.body.addEventListener('pointerdown', () => { this.scaleSpr.target = 0.97; this.kick(); });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._open(false);
      else if (this.mode === 'results') this._clear();
      this.kick();
    });
  }

  _open(auto = false) {
    this.mode = 'typing';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.query = '';
    this.wSpr.target = 190;
    this.dropSpr.target = 0;
    this.orbSpr.target = 0;
    this.queryEl.textContent = '';
    foley.pop(560, 0.09, 0.05);
    this.setHint('Type to search · Esc to close', true);
    this.kick();
  }

  _typeChar(ch) {
    this.query += ch;
    this.queryEl.textContent = this.query;
    this.placeholder.setAttribute('opacity', '0');
    foley.click(1600, 0.026);
    if (this.query.length === 3) {
      this.mode = 'results';
      this.dropSpr.target = 1;
      this.orbSpr.target = 1;
      foley.pop(680, 0.09, 0.048);
      this.setHint('Results below · click × to clear', true);
    }
    this.kick();
  }

  _clear() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.query = '';
    this.wSpr.target = 92;
    this.dropSpr.target = 0;
    this.orbSpr.target = 0;
    this.queryEl.textContent = '';
    this.placeholder.setAttribute('opacity', '1');
    foley.click(1100, 0.032);
    this.botLbl.textContent = '⌘K · Search anywhere';
    this.setHint('Click to search · type "onyx"', true);
    this.kick();
  }

  play() { this.reset(); this._open(true); }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.query = '';
    this.sparkT = 10;
    this.flags = {};
    this.wSpr.set(92);
    this.dropSpr.set(0);
    this.orbSpr.set(0);
    this.scaleSpr.set(1);
    this.queryEl.textContent = '';
    this.placeholder.setAttribute('opacity', '1');
    this.botLbl.textContent = '⌘K · Search anywhere';
    this.setHint('Click to search · type "onyx"', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.mode === 'typing' && this.autoDemo) {
      if (this.t >= 0.30 && !this.flags.c1) { this.flags.c1 = true; this._typeChar('o'); }
      if (this.t >= 0.55 && !this.flags.c2) { this.flags.c2 = true; this._typeChar('n'); }
      if (this.t >= 0.80 && !this.flags.c3) { this.flags.c3 = true; this._typeChar('y'); this.botLbl.textContent = '3 results · onyx'; }
    }
    if (this.mode === 'results' && this.autoDemo) {
      if (this.t >= 2.10 && !this.flags.cl) { this.flags.cl = true; this._clear(); }
      if (this.t >= 2.90) this.autoDemo = false;
    }

    const w = this.wSpr.step(dt);
    const drop = clamp(this.dropSpr.step(dt), 0, 1.12);
    const orb = clamp(this.orbSpr.step(dt), 0, 1.12);
    const sc = this.scaleSpr.step(dt);

    const dropH = lerp(20, 90, ease.outCubic(clamp(drop)));
    const orbR = lerp(0, 13, orb);
    const orbX = CX + w * 0.5 - 22;
    const orbK = lerp(26, 10, smoothstep(clamp(orb)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, FIELD_Y, w, 56);
      if (drop > 0.02) {
        d = smin(d, sdRoundBox(px, py, CX, DROPDOWN_Y, w * 0.96, dropH * 0.5, 20), lerp(26, 14, smoothstep(clamp(drop))));
      }
      if (orb > 0.02) {
        d = smin(d, sdCircle(px, py, orbX, FIELD_Y, orbR), orbK);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - Math.max(w, 190) * 0.5 - 32,
      x1: CX + Math.max(w, 190) * 0.5 + 32,
      y0: FIELD_Y - 42,
      y1: DROPDOWN_Y + dropH * 0.5 + 22,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    this.caret.setAttribute('opacity', this.mode === 'typing' ? '0.85' : '0');

    this.resGs.forEach((el, i) => {
      const p = smoothstep(seg(drop, 0.35 + i * 0.08, 0.92 + i * 0.08));
      el.setAttribute('opacity', p.toFixed(3));
      el.setAttribute('transform', `translate(${CX}, ${(DROPDOWN_Y + (i - 1) * 26).toFixed(2)})`);
    });

    this.orbG.setAttribute('transform', `translate(${orbX.toFixed(2)}, ${FIELD_Y})`);
    this.orbG.setAttribute('opacity', smoothstep(seg(orb, 0.35, 0.92)).toFixed(3));

    animateSparkles(this.sparks, this.mode === 'results' ? this.sparkT : -1, CX + 20, DROPDOWN_Y - 10);

    if (this.mode === 'typing' && this.autoDemo) return true;
    if (this.mode === 'results') return true;
    return !(this.wSpr.settled(0.002) && this.dropSpr.settled(0.002) && this.orbSpr.settled(0.002) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-search', PillSearch);
