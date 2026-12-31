// 9. Swipe Delete Row — Draggable Smoked Glass Inbox Row Stretching Crimson Delete Orb via smin Until Snap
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

export class PillSwipeRow extends GooStageBase {
  constructor() {
    super('Drag row left or click to swipe delete');
    this.mode = 'idle'; // idle | swiping | deleted
    this.autoDemo = false;
    this.dragging = false;
    this.dragStartX = 0;
    this.t = 0;
    this.dragSpr = new Spring(0, 155, 18); // 0 -> 1 swipe left progress
    this.delSpr = new Spring(0, 145, 17);  // 0 -> 1 collapsed deleted pill
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <radialGradient id="${u}-rose-orb" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stop-color="#FB7185" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#BE123C" stop-opacity="0.78"/>
      </radialGradient>
      <linearGradient id="${u}-del-bar" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#881337" stop-opacity="0.78"/>
        <stop offset="100%" stop-color="#E11D48" stop-opacity="0.82"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const inner = `
      <rect class="del-bg" x="60" y="${CY - 38}" width="300" height="76" fill="url(#${u}-del-bar)" opacity="0" pointer-events="none"/>

      <!-- Draggable inbox row content -->
      <g class="row-g" transform="translate(${CX}, ${CY})">
        <circle cx="-112" cy="0" r="4.5" fill="#818CF8"/>
        <text x="-96" y="-3" text-anchor="start" font-size="13.5" font-weight="620" fill="#F8FAFC">Draft: Q4 Design Spec</text>
        <text x="-96" y="13.5" text-anchor="start" font-size="11.5" font-weight="460" fill="#94A3B8">Swipe left to remove draft</text>
        <text x="116" y="-2" text-anchor="end" font-size="11" font-weight="550" fill="#64748B">2m</text>
      </g>

      <!-- Emerging crimson trash orb -->
      <g class="trash-g" transform="translate(${CX + 128}, ${CY})" opacity="0">
        <circle cx="0" cy="0" r="22" fill="url(#${u}-rose-orb)"/>
        <g fill="none" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-6 -4 H6 M-3 -4 V-6.5 H3 V-4 M-4.5 -4 L-3.8 6.5 H3.8 L4.5 -4"/>
        </g>
      </g>

      <!-- Settled deleted confirmation -->
      <g class="done-g" transform="translate(${CX}, ${CY})" opacity="0">
        <text class="t-done" x="-52" y="4.8" text-anchor="start">Draft deleted</text>
        <text x="58" y="4.8" text-anchor="middle" font-size="12.5" font-weight="650" fill="#FDA4AF">Undo</text>
      </g>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner, 'grabbable')}
        </g>
      </g>
      <g class="sparkles">${sparklesMarkup('#FB7185', '#FECDD3', 4)}</g>
    `;
  }

  setup() {
    this.rowG = this.q('.row-g');
    this.trashG = this.q('.trash-g');
    this.sparks = this.qa('.glass-spark');
    const body = this.glassEls.body;

    body.addEventListener('pointerdown', (e) => {
      if (this.mode === 'deleted') {
        this.reset();
        return;
      }
      this.autoDemo = false;
      this.dragging = true;
      this.dragStartX = this.svgPoint(e).x;
      body.classList.add('grabbing');
      body.setPointerCapture(e.pointerId);
      this.kick();
    });

    body.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = this.dragStartX - this.svgPoint(e).x;
      this.dragSpr.target = clamp(dx / 92, 0, 1.15);
      this.kick();
    });

    body.addEventListener('pointerup', (e) => {
      if (!this.dragging) return;
      const dx = this.dragStartX - this.svgPoint(e).x;
      this.dragging = false;
      body.classList.remove('grabbing');
      if (Math.abs(dx) < 8) {
        this.play();
      } else if (this.dragSpr.target >= 0.72) {
        this._delete();
      } else {
        this.dragSpr.target = 0;
      }
      this.kick();
    });
  }

  _delete() {
    this.mode = 'deleted';
    this.t = 0;
    this.delSpr.target = 1;
    this.scaleSpr.bump(1.1);
    foley.pop(420, 0.11, 0.055);
    foley.chime(587.33);
    this.setHint('Click Undo to restore draft', true);
    this.kick();
  }

  play() {
    this.reset();
    this.mode = 'swiping';
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this.setHint('Swiping left…', true);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.dragging = false;
    this.t = 0;
    this.flags = {};
    this.dragSpr.set(0);
    this.delSpr.set(0);
    this.scaleSpr.set(1);
    this.setHint('Drag row left or click to swipe delete', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'swiping' && this.autoDemo) {
      const p = ease.inOutCubic(seg(this.t, 0.08, 1.15));
      this.dragSpr.target = p * 1.05;
      if (this.t >= 0.55 && !this.flags.tick) {
        this.flags.tick = true;
        foley.click(1260, 0.032);
      }
      if (this.t >= 1.24 && !this.flags.del) {
        this.flags.del = true;
        this._delete();
      }
    }

    const drag = clamp(this.dragSpr.step(dt), 0, 1.2);
    const del = clamp(this.delSpr.step(dt), 0, 1.12);
    const sc = this.scaleSpr.step(dt);

    const rowX = lerp(CX - drag * 54, CX, ease.outCubic(clamp(del)));
    const rowW = lerp(276, 188, ease.outCubic(clamp(del)));
    const rowH = lerp(60, 52, ease.outCubic(clamp(del)));
    const orbX = lerp(CX + 116, CX + 132, clamp(drag));
    const orbR = lerp(8, 27, smoothstep(clamp(drag))) * (1 - smoothstep(seg(del, 0.08, 0.65)));
    const k = lerp(32, 12, smoothstep(seg(drag, 0.25, 0.92)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, rowX, CY, rowW, rowH);
      if (orbR > 2.5) {
        d = smin(d, sdCircle(px, py, orbX, CY, orbR), k);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: rowX - rowW * 0.5 - 32,
      x1: Math.max(rowX + rowW * 0.5, orbX + orbR) + 32,
      y0: CY - 46,
      y1: CY + 46,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);
    this.rowG.setAttribute('transform', `translate(${rowX.toFixed(2)}, ${CY})`);
    this.rowG.setAttribute('opacity', (1 - smoothstep(seg(del, 0.0, 0.45))).toFixed(3));

    this.trashG.setAttribute('transform', `translate(${orbX.toFixed(2)}, ${CY}) scale(${lerp(0.4, 1, smoothstep(clamp(drag))).toFixed(3)})`);
    this.trashG.setAttribute('opacity', (smoothstep(seg(drag, 0.22, 0.78)) * (1 - smoothstep(seg(del, 0.05, 0.48)))).toFixed(3));

    const doneP = smoothstep(seg(del, 0.42, 0.95));
    this.q('.del-bg').setAttribute('opacity', doneP.toFixed(3));
    this.q('.done-g').setAttribute('opacity', doneP.toFixed(3));

    animateSparkles(this.sparks, this.mode === 'deleted' ? this.t : -1, CX + 72, CY - 16);

    if (this.mode === 'swiping' || this.dragging) return true;
    if (this.mode === 'deleted' && this.t < 1.35) return true;
    return !(this.dragSpr.settled() && this.delSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-swiperow', PillSwipeRow);
