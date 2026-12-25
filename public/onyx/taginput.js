// 18. Tag Input — Typed Tags Bud Out as Smoked Glass Chips That Fuse Adjacent & Shrink When Removed
import {
  GooStageBase, glassShellMarkup, CX, CY, clamp, lerp, seg, ease, smoothstep,
  sdCapsuleH, smin, Spring, foley, sparklesMarkup, animateSparkles,
} from './goo-engine.js';

const MAX_CHIPS = 4;
const CHIP_H = 30;
const CHIP_GAP = 8;
const FIELD_W = 380;
const FIELD_Y = CY - 8;
const CHIP_Y  = FIELD_Y - 14;

export class PillTagInput extends GooStageBase {
  constructor() {
    super('Click to add a tag · click × to remove');
    this.tags = ['design', 'onyx', 'glass'];
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.scaleSpr = new Spring(1, 300, 22);
    this.chipWSprs = Array.from({ length: MAX_CHIPS }, () => new Spring(0, 170, 18));
    this.flags = {};
    this._syncSprings(true);
  }

  _syncSprings(instant = false) {
    for (let i = 0; i < MAX_CHIPS; i++) {
      const active = i < this.tags.length;
      if (instant) this.chipWSprs[i].set(active ? 1 : 0);
      this.chipWSprs[i].target = active ? 1 : 0;
    }
  }

  _chipWidth(tag) { return Math.max(52, tag.length * 7 + 42); }

  _positions(chipWs) {
    const xs = [];
    let cursorX = CX - FIELD_W * 0.5 + 16;
    for (let i = 0; i < this.tags.length; i++) {
      const w = this._chipWidth(this.tags[i]) * clamp(chipWs[i]);
      xs.push(cursorX + w * 0.5);
      cursorX += w + CHIP_GAP;
    }
    return { xs, cursorX };
  }

  defs(u) {
    return `
      <linearGradient id="${u}-chip-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E293B" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#0F172A" stop-opacity="0.94"/>
      </linearGradient>`;
  }

  markup(u) {
    const slots = Array.from({ length: MAX_CHIPS }, (_, i) => `
      <g class="chip-g" data-i="${i}" opacity="0">
        <rect class="chip-bg" x="0" y="${-CHIP_H * 0.5}" width="80" height="${CHIP_H}" rx="${CHIP_H * 0.5}" fill="url(#${u}-chip-bg)" stroke="rgba(148,163,184,0.24)" stroke-width="1"/>
        <text class="chip-lbl" x="14" y="4.5" text-anchor="start" font-size="11.5" font-weight="560" fill="#E2E8F0"></text>
        <g class="chip-x" data-i="${i}">
          <circle cx="0" cy="0" r="11" fill="transparent"/>
          <line x1="-3" y1="-3" x2="3" y2="3" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="3" y1="-3" x2="-3" y2="3" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round"/>
        </g>
      </g>`).join('');

    const inner = `
      <text class="placeholder" x="${CX - FIELD_W * 0.5 + 16}" y="${FIELD_Y + 12}" text-anchor="start" font-size="12.5" font-weight="480" fill="#475569">Add tag…</text>
      ${slots}
      <rect class="caret" x="${CX - FIELD_W * 0.5 + 16}" y="${FIELD_Y + 2}" width="1.8" height="20" rx="0.9" fill="#818CF8" opacity="0.85"/>`;

    return `
      <text class="meta-lbl" x="${CX}" y="${FIELD_Y - 50}" text-anchor="middle" font-size="11.5" font-weight="560" fill="#64748B">Tags</text>
      <g class="scale-wrap" transform="translate(${CX},${FIELD_Y})">
        <g transform="translate(${-CX},${-FIELD_Y})">${glassShellMarkup(u, inner)}</g>
      </g>
      <text class="bot-lbl" x="${CX}" y="${FIELD_Y + 62}" text-anchor="middle" font-size="12" font-weight="560" fill="#64748B">3 tags</text>
      <g class="sparkles">${sparklesMarkup('#818CF8', '#C7D2FE', 3)}</g>`;
  }

  setup() {
    this.chipGs   = this.qa('.chip-g');
    this.chipBgs  = this.qa('.chip-bg');
    this.chipLbls = this.qa('.chip-lbl');
    this.chipXs   = this.qa('.chip-x');
    this.placeholder = this.q('.placeholder');
    this.caret = this.q('.caret');
    this.botLbl = this.q('.bot-lbl');
    this.sparks = this.qa('.glass-spark');

    this.chipXs.forEach((el, i) => {
      el.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        this.autoDemo = false;
        this._remove(i);
      });
    });

    this.glassEls.body.addEventListener('pointerup', () => {
      if (this.autoDemo) return;
      this._add();
    });
  }

  _add() {
    if (this.tags.length >= MAX_CHIPS) return;
    const pool = ['motion', 'spring', 'smin', 'vector', 'caustics', 'optics'];
    const next = pool.find((c) => !this.tags.includes(c));
    if (!next) return;
    this.tags.push(next);
    const idx = this.tags.length - 1;
    this.chipWSprs[idx].set(0.4);
    this.chipWSprs[idx].target = 1;
    this.sparkT = 0;
    foley.pop(640 + this.tags.length * 30, 0.08, 0.045);
    this.botLbl.textContent = `${this.tags.length} tags`;
    this.kick();
  }

  _remove(idx) {
    if (idx < 0 || idx >= this.tags.length) return;
    this.tags.splice(idx, 1);
    for (let i = 0; i < MAX_CHIPS; i++) {
      const active = i < this.tags.length;
      if (active) {
        if (i >= idx) { this.chipWSprs[i].set(0.4); this.chipWSprs[i].target = 1; }
        else          { this.chipWSprs[i].target = 1; }
      } else {
        this.chipWSprs[i].target = 0;
      }
    }
    this.botLbl.textContent = `${this.tags.length} tags`;
    foley.click(1000, 0.03);
    this.kick();
  }

  play() { this.reset(); this.autoDemo = true; this.t = 0; this.flags = {}; }

  reset() {
    this.tags = ['design', 'onyx', 'glass'];
    this.autoDemo = false;
    this.t = 0;
    this.sparkT = 10;
    this.flags = {};
    this.scaleSpr.set(1);
    this._syncSprings(true);
    this.botLbl.textContent = '3 tags';
    this.setHint('Click to add a tag · click × to remove', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    this.t += dt;
    this.sparkT += dt;

    if (this.autoDemo) {
      if (this.t >= 0.55 && !this.flags.add) { this.flags.add = true; this._add(); }
      if (this.t >= 1.25 && !this.flags.rm)  { this.flags.rm  = true; this._remove(1); }
      if (this.t >= 2.10) this.autoDemo = false;
    }

    const sc = this.scaleSpr.step(dt);
    const chipWs = this.chipWSprs.map((s) => s.step(dt));
    const { xs, cursorX } = this._positions(chipWs);

    for (let i = 0; i < MAX_CHIPS; i++) {
      const active = i < this.tags.length;
      const w = active ? this._chipWidth(this.tags[i]) * clamp(chipWs[i]) : 0;
      const x = active ? xs[i] : CX - FIELD_W * 0.5 + 16;

      this.chipGs[i].setAttribute('transform', `translate(${(x - w * 0.5).toFixed(2)}, ${CHIP_Y})`);
      this.chipGs[i].setAttribute('opacity', active && w > 4 ? '1' : '0');
      this.chipBgs[i].setAttribute('width', Math.max(0, w).toFixed(2));
      this.chipLbls[i].textContent = active ? this.tags[i] : '';
      this.chipXs[i].setAttribute('transform', `translate(${(w - 15).toFixed(2)}, 0)`);
    }

    this.placeholder.setAttribute('opacity', this.tags.length > 0 ? '0' : '1');
    this.caret.setAttribute('x', cursorX.toFixed(2));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, FIELD_Y, FIELD_W, 60);
      for (let i = 0; i < this.tags.length; i++) {
        const w = this._chipWidth(this.tags[i]) * clamp(chipWs[i]);
        if (w > 8) {
          const chipH = CHIP_H * clamp(chipWs[i]);
          d = smin(d, sdCapsuleH(px, py, xs[i], CHIP_Y, w, chipH), 22);
        }
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - FIELD_W * 0.5 - 24,
      x1: CX + FIELD_W * 0.5 + 24,
      y0: FIELD_Y - 46,
      y1: FIELD_Y + 46,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${FIELD_Y}) scale(${sc.toFixed(4)})`);

    animateSparkles(this.sparks, this.sparkT, cursorX - 20, FIELD_Y - 32);

    if (this.autoDemo) return true;
    return !(this.chipWSprs.every((s) => s.settled(0.002)) && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-taginput', PillTagInput);
