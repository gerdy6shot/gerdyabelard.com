// 3. Inline Format Bar — Rich-Text Floating Toolbar Morphing via smin Into Inline URL Input With Detached Submit Orb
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

const URL_TEXT = 'zerowing.in/onyx';
const BAR_Y = CY - 14;

export class PillToolbar extends GooStageBase {
  constructor() {
    super('Click Link to insert URL inline');
    this.mode = 'idle'; // idle | bold | link | done
    this.autoDemo = false;
    this.t = 0;
    this.boldOn = false;
    this.wSpr = new Spring(236, 150, 17);
    this.orbSpr = new Spring(0, 145, 17);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-link-bg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#4C1D95" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#7C3AED" stop-opacity="0.82"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const inner = `
      <rect class="done-bg" x="30" y="${BAR_Y - 38}" width="360" height="76" fill="url(#${u}-link-bg)" opacity="0" pointer-events="none"/>

      <!-- Rich-text toolbar controls -->
      <g class="tools-g" transform="translate(${CX}, ${BAR_Y})">
        <rect class="b-hl" x="-102" y="-17" width="36" height="34" rx="17" fill="rgba(192,132,252,0.24)" stroke="rgba(192,132,252,0.55)" stroke-width="1" opacity="0"/>
        <text class="btn-b clickable" x="-84" y="5.5" text-anchor="middle" font-size="15.5" font-weight="800" fill="#E2E8F0">B</text>
        <text x="-44" y="5.5" text-anchor="middle" font-size="15.5" font-style="italic" font-family="Georgia, serif" fill="#94A3B8">I</text>
        <text x="-4" y="5.5" text-anchor="middle" font-size="15" font-weight="550" fill="#94A3B8" text-decoration="underline">U</text>
        <line x1="20" y1="-12" x2="20" y2="12" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        <!-- Link button -->
        <g class="btn-link clickable" transform="translate(50, 0)">
          <rect x="-18" y="-17" width="36" height="34" rx="17" fill="transparent"/>
          <path d="M-4 3 L4 -3 M-8 1 a4.5 4.5 0 0 1 0 -6.4 l2.5 -2.5 a4.5 4.5 0 0 1 6.4 6.4 M8 -1 a4.5 4.5 0 0 1 0 6.4 l-2.5 2.5 a4.5 4.5 0 0 1 -6.4 -6.4"
            transform="scale(0.86)" fill="none" stroke="#C084FC" stroke-width="1.8" stroke-linecap="round"/>
        </g>
        <text x="90" y="4.8" text-anchor="middle" font-size="12.5" font-weight="650" fill="#7DD3FC">✦ AI</text>
      </g>

      <!-- Inline URL input state -->
      <g class="url-g" transform="translate(${CX - 22}, ${BAR_Y})" opacity="0">
        <text x="-102" y="4.5" text-anchor="start" font-size="12" font-weight="550" fill="#64748B" style="font-family:ui-monospace,monospace">https://</text>
        <text class="url-typed" x="-44" y="4.5" text-anchor="start" font-size="13.5" font-weight="550" fill="#F8FAFC" style="font-family:ui-monospace,monospace"></text>
        <rect class="caret" x="-42" y="-9" width="1.8" height="18" rx="0.9" fill="#C084FC"/>
      </g>

      <!-- Detached liquid confirm orb icon -->
      <g class="orb-g" transform="translate(${CX + 136}, ${BAR_Y})" opacity="0">
        <path d="M-6 0.5 L-1.5 5 L6.5 -4.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      <!-- Settled linked confirmation -->
      <g class="done-g" transform="translate(${CX}, ${BAR_Y})" opacity="0">
        <path d="M-54 0.4 L-49.5 4.9 L-40.5 -4.6" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="t-done" x="-30" y="4.8" text-anchor="start">Link applied</text>
      </g>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${BAR_Y})">
        <g transform="translate(${-CX},${-BAR_Y})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>

      <!-- Context preview text line below the floating toolbar -->
      <g class="preview-line" transform="translate(${CX}, ${CY + 58})">
        <rect class="sel-bg" x="-86" y="-14" width="172" height="24" rx="5" fill="rgba(192,132,252,0.14)"/>
        <text class="prev-txt" x="0" y="3" text-anchor="middle" font-size="14" font-weight="500" fill="#CBD5E1">Smoked Optical Glass</text>
        <line class="prev-ul" x1="-74" y1="7" x2="74" y2="7" stroke="#C084FC" stroke-width="1.5" opacity="0"/>
      </g>

      <g class="sparkles">${sparklesMarkup('#C084FC', '#E9D5FF', 4)}</g>
    `;
  }

  setup() {
    this.sparks = this.qa('.glass-spark');
    this.urlTyped = this.q('.url-typed');
    this.caret = this.q('.caret');
    this.bHl = this.q('.b-hl');
    this.prevTxt = this.q('.prev-txt');
    this.prevUl = this.q('.prev-ul');
    this.selBg = this.q('.sel-bg');

    this.glassEls.body.addEventListener('pointerdown', () => {
      this.scaleSpr.target = 0.95;
      this.kick();
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this._enterLink(false);
      else if (this.mode === 'link') this._applyLink();
      else this.reset();
      this.kick();
    });
  }

  _toggleBold() {
    this.boldOn = true;
    this.prevTxt.setAttribute('font-weight', '700');
    this.prevTxt.setAttribute('fill', '#FFFFFF');
    foley.click(1480, 0.035);
    this.kick();
  }

  _enterLink(auto = false) {
    this.mode = 'link';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.wSpr.target = 236;
    this.orbSpr.target = 1;
    foley.pop(560, 0.09, 0.05);
    this.setHint('Click confirm orb to apply link', true);
    this.kick();
  }

  _applyLink() {
    this.mode = 'done';
    this.t = 0;
    this.wSpr.target = 196;
    this.orbSpr.target = 0;
    this.scaleSpr.bump(1.1);
    this.prevTxt.setAttribute('fill', '#E9D5FF');
    this.prevUl.setAttribute('opacity', '0.9');
    this.selBg.setAttribute('fill', 'rgba(192,132,252,0.08)');
    foley.pop(720, 0.1, 0.055);
    foley.chime(659.25);
    this.setHint('Click to reset toolbar', true);
    this.kick();
  }

  play() {
    this.reset();
    this.mode = 'bold';
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this._toggleBold();
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.boldOn = false;
    this.t = 0;
    this.flags = {};
    this.wSpr.set(236);
    this.orbSpr.set(0);
    this.scaleSpr.set(1);
    this.urlTyped.textContent = '';
    this.prevTxt.setAttribute('font-weight', '500');
    this.prevTxt.setAttribute('fill', '#CBD5E1');
    this.prevUl.setAttribute('opacity', '0');
    this.selBg.setAttribute('fill', 'rgba(192,132,252,0.14)');
    this.setHint('Click Link to insert URL inline', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.autoDemo) {
      if (this.mode === 'bold' && this.t >= 0.56 && !this.flags.lnk) {
        this.flags.lnk = true;
        this._enterLink(true);
      }
      if (this.mode === 'link' && this.t >= 1.62 && !this.flags.ap) {
        this.flags.ap = true;
        this._applyLink();
      }
    }

    const w = this.wSpr.step(dt);
    const orb = clamp(this.orbSpr.step(dt), 0, 1.15);
    const sc = this.scaleSpr.step(dt);

    const barCx = CX - orb * 24;
    const orbX = lerp(barCx + w * 0.5 - 24, CX + 136, ease.outCubic(clamp(orb)));
    const orbR = lerp(16, 25, clamp(orb));
    const k = lerp(30, 14, smoothstep(seg(orb, 0.25, 0.92)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, barCx, BAR_Y, w, 52);
      if (orb > 0.02) {
        d = smin(d, sdCircle(px, py, orbX, BAR_Y, orbR), k);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: barCx - w * 0.5 - 32,
      x1: Math.max(barCx + w * 0.5, orbX + orbR) + 32,
      y0: BAR_Y - 44,
      y1: BAR_Y + 44,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${BAR_Y}) scale(${sc.toFixed(4)})`);
    this.bHl.setAttribute('opacity', this.boldOn ? '1' : '0');

    const linkP = this.mode === 'link' ? smoothstep(seg(orb, 0.2, 0.85)) : 0;
    const doneP = this.mode === 'done' ? ease.outCubic(seg(this.t, 0.08, 0.36)) : 0;

    this.q('.tools-g').setAttribute('opacity', (this.mode === 'idle' || this.mode === 'bold' ? 1 - linkP : 0).toFixed(3));
    this.q('.url-g').setAttribute('opacity', linkP.toFixed(3));
    this.q('.orb-g').setAttribute('transform', `translate(${orbX.toFixed(2)}, ${BAR_Y})`);
    this.q('.orb-g').setAttribute('opacity', smoothstep(seg(orb, 0.45, 0.95)).toFixed(3));
    this.q('.done-bg').setAttribute('opacity', doneP.toFixed(3));
    this.q('.done-g').setAttribute('opacity', doneP.toFixed(3));

    if (this.mode === 'link') {
      const chars = Math.min(URL_TEXT.length, Math.floor(seg(this.t, 0.16, 1.32) * (URL_TEXT.length + 0.5)));
      const sub = URL_TEXT.slice(0, chars);
      this.urlTyped.textContent = sub;
      const cxCaret = -43 + chars * 8.05;
      this.caret.setAttribute('x', cxCaret.toFixed(1));
      this.caret.setAttribute('opacity', Math.sin(this.t * 10) > -0.2 ? '1' : '0.2');
    }

    animateSparkles(this.sparks, this.mode === 'done' ? this.t : -1, CX + 76, BAR_Y - 14);

    if (this.mode === 'bold' || this.mode === 'link') return true;
    if (this.mode === 'done' && this.t < 1.25) return true;
    return !(this.wSpr.settled() && this.orbSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-toolbar', PillToolbar);
