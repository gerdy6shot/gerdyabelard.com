// 5. Password Field — Smoked Glass Auth Input With Fusing smin Strength Droplets & Optical Reveal Wave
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

const SECRET = 'onyx-60fps!';
const FIELD_Y = CY - 16;
const BAR_Y = CY + 42;

export class PillPassword extends GooStageBase {
  constructor() {
    super('Click field to type & reveal');
    this.mode = 'idle'; // idle | typing | revealed
    this.autoDemo = false;
    this.t = 0;
    this.chars = 0;
    this.revealed = false;
    this.fuseSpr = new Spring(0, 145, 17);
    this.eyeSpr = new Spring(0, 160, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <linearGradient id="${u}-str-ruby" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#E11D48" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#FB7185" stop-opacity="0.92"/>
      </linearGradient>
      <linearGradient id="${u}-str-amber" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#D97706" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#FBBF24" stop-opacity="0.92"/>
      </linearGradient>
      <linearGradient id="${u}-str-em" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#059669" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#34D399" stop-opacity="0.94"/>
      </linearGradient>
      <radialGradient id="${u}-reveal-glint" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#7DD3FC" stop-opacity="0"/>
      </radialGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Subtle optical lens wave when revealing password -->
      <circle class="reveal-wave" cx="${CX + 108}" cy="${FIELD_Y}" r="0" fill="url(#${u}-reveal-glint)" opacity="0" pointer-events="none"/>

      <!-- Main password input content -->
      <g transform="translate(${CX}, ${FIELD_Y})">
        <!-- Lock icon -->
        <g transform="translate(-108, 0)" fill="none" stroke="#94A3B8" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
          <rect x="-6.5" y="-1" width="13" height="9.5" rx="2.5"/>
          <path d="M-3.5 -1 V-4.5 a3.5 3.5 0 0 1 7 0 V-1"/>
        </g>

        <text class="placeholder" x="-86" y="4.8" text-anchor="start" font-size="14" font-weight="480" fill="#64748B">Enter password</text>
        <text class="pw-dots" x="-86" y="5.5" text-anchor="start" font-size="18" font-weight="700" fill="#F8FAFC" letter-spacing="0.16em" opacity="0"></text>
        <text class="pw-plain" x="-86" y="4.8" text-anchor="start" font-size="14.5" font-weight="600" fill="#7DD3FC" style="font-family:ui-monospace,monospace" opacity="0"></text>
        <rect class="caret" x="-86" y="-9.5" width="1.8" height="19" rx="0.9" fill="#34D399" opacity="0"/>

        <!-- Eye reveal button -->
        <g class="eye-btn clickable" transform="translate(106, 0)">
          <rect x="-18" y="-18" width="36" height="36" fill="transparent"/>
          <path d="M-9 0 C-6 -5.5 6 -5.5 9 0 C6 5.5 -6 5.5 -9 0 Z" fill="none" stroke="#CBD5E1" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="2.6" fill="#CBD5E1"/>
          <line class="eye-slash" x1="-7.5" y1="6.5" x2="7.5" y2="-6.5" stroke="#94A3B8" stroke-width="1.7" stroke-linecap="round"/>
        </g>
      </g>

      <!-- Live strength tint fill inside lower SDF bar/beads -->
      <rect class="str-fill" x="${CX - 140}" y="${BAR_Y - 18}" width="280" height="36" fill="url(#${u}-str-ruby)" opacity="0" pointer-events="none"/>
      <text class="str-lbl" x="${CX}" y="${BAR_Y + 4}" text-anchor="middle" font-size="11" font-weight="650" fill="#FFFFFF" opacity="0">Strong · 128-bit</text>
    `;

    return `
      <g class="scale-wrap" transform="translate(${CX},${CY})">
        <g transform="translate(${-CX},${-CY})">
          ${glassShellMarkup(u, inner)}
        </g>
      </g>
      <g class="sparkles">${sparklesMarkup('#34D399', '#A7F3D0', 4)}</g>
    `;
  }

  setup() {
    this.placeholder = this.q('.placeholder');
    this.pwDots = this.q('.pw-dots');
    this.pwPlain = this.q('.pw-plain');
    this.caret = this.q('.caret');
    this.eyeSlash = this.q('.eye-slash');
    this.revealWave = this.q('.reveal-wave');
    this.strFill = this.q('.str-fill');
    this.strLbl = this.q('.str-lbl');
    this.sparks = this.qa('.glass-spark');

    this.q('.eye-btn').addEventListener('pointerup', (e) => {
      e.stopPropagation();
      if (this.chars > 0) this._toggleReveal();
      else this.play();
    });

    this.glassEls.body.addEventListener('pointerdown', () => {
      this.scaleSpr.target = 0.96;
      this.kick();
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      if (this.mode === 'idle') this.play();
      else if (this.mode === 'revealed') this.reset();
      else this._toggleReveal();
      this.kick();
    });
  }

  _toggleReveal() {
    this.revealed = !this.revealed;
    this.eyeSpr.target = this.revealed ? 1 : 0;
    this.mode = this.revealed ? 'revealed' : 'typing';
    foley.pop(this.revealed ? 720 : 520, 0.09, 0.05);
    this.setHint(this.revealed ? 'Click eye to mask or replay' : 'Click eye to reveal password', true);
    this.kick();
  }

  play() {
    this.reset();
    this.mode = 'typing';
    this.autoDemo = true;
    this.t = 0;
    this.flags = {};
    this.setHint('Typing secure passphrase…', true);
    this.kick();
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.t = 0;
    this.chars = 0;
    this.revealed = false;
    this.flags = {};
    this.fuseSpr.set(0);
    this.eyeSpr.set(0);
    this.scaleSpr.set(1);
    this.setHint('Click field to type & reveal', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.mode === 'typing' && this.autoDemo) {
      const targetChars = Math.min(SECRET.length, Math.floor(seg(this.t, 0.12, 1.38) * (SECRET.length + 0.5)));
      if (targetChars > this.chars) {
        this.chars = targetChars;
        foley.click(1220 + this.chars * 65, 0.026);
        if (this.chars === 4) foley.pop(480, 0.08, 0.036);
        if (this.chars === 8) foley.pop(580, 0.08, 0.04);
        if (this.chars === SECRET.length) {
          this.fuseSpr.target = 1;
          foley.pop(700, 0.1, 0.052);
          foley.chime(659.25);
        }
      }
      if (this.t >= 1.82 && !this.flags.rev) {
        this.flags.rev = true;
        this._toggleReveal();
      }
    }

    const fuse = clamp(this.fuseSpr.step(dt), 0, 1.1);
    const eye = clamp(this.eyeSpr.step(dt), 0, 1.12);
    const sc = this.scaleSpr.step(dt);

    // 3 strength beads below the field pull inward and fuse into 1 glowing bar!
    const spread = lerp(56, 36, ease.inOutCubic(clamp(fuse)));
    const beadW = lerp(34, 68, ease.outCubic(clamp(fuse)));
    const beadH = lerp(14, 24, ease.outCubic(clamp(fuse)));
    const kFuse = lerp(0, 26, smoothstep(seg(fuse, 0.1, 0.85)));
    const eyeBulge = Math.sin(clamp(eye) * Math.PI) * 10;

    const sdf = (px, py) => {
      let dField = sdCapsuleH(px, py, CX, FIELD_Y, 272, 56);
      if (eyeBulge > 0.2) {
        dField = smin(dField, sdCircle(px, py, CX + 106, FIELD_Y, 22 + eyeBulge), 22);
      }
      const b0 = sdCapsuleH(px, py, CX - spread, BAR_Y, beadW, beadH);
      const b1 = sdCapsuleH(px, py, CX, BAR_Y, beadW, beadH);
      const b2 = sdCapsuleH(px, py, CX + spread, BAR_Y, beadW, beadH);
      const dBar = smin(smin(b0, b1, kFuse), b2, kFuse);
      return Math.min(dField, dBar);
    };

    this.applyGlass(sdf, {
      x0: CX - 165,
      x1: CX + 165,
      y0: FIELD_Y - 46,
      y1: BAR_Y + 26,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);

    const sub = SECRET.slice(0, this.chars);
    this.placeholder.setAttribute('opacity', this.chars === 0 ? '1' : '0');
    this.pwDots.textContent = '•'.repeat(this.chars);
    this.pwPlain.textContent = sub;

    const revP = smoothstep(clamp(eye));
    this.pwDots.setAttribute('opacity', (this.chars > 0 ? 1 - revP : 0).toFixed(3));
    this.pwPlain.setAttribute('opacity', (this.chars > 0 ? revP : 0).toFixed(3));
    this.eyeSlash.setAttribute('opacity', (1 - revP).toFixed(3));

    const caretX = -85 + this.chars * (this.revealed ? 8.8 : 11.4);
    this.caret.setAttribute('x', caretX.toFixed(1));
    this.caret.setAttribute('opacity', this.mode === 'typing' && this.chars < SECRET.length ? '0.95' : '0');

    // Reveal shimmer wave sweeping left from eye icon
    const waveP = seg(eye, 0.02, 0.95);
    this.revealWave.setAttribute('r', (waveP * 240).toFixed(1));
    this.revealWave.setAttribute('opacity', (Math.sin(waveP * Math.PI) * 0.72).toFixed(3));

    // Strength tint color progression (ruby -> amber -> emerald)
    const u = this.uid;
    if (this.chars === 0) {
      this.strFill.setAttribute('opacity', '0');
    } else if (this.chars <= 4) {
      this.strFill.setAttribute('fill', `url(#${u}-str-ruby)`);
      this.strFill.setAttribute('opacity', '0.68');
    } else if (this.chars <= 8) {
      this.strFill.setAttribute('fill', `url(#${u}-str-amber)`);
      this.strFill.setAttribute('opacity', '0.78');
    } else {
      this.strFill.setAttribute('fill', `url(#${u}-str-em)`);
      this.strFill.setAttribute('opacity', '0.92');
    }

    this.strLbl.setAttribute('opacity', smoothstep(seg(fuse, 0.5, 0.95)).toFixed(3));

    const sparkT = this.chars >= SECRET.length ? this.t - 1.38 : -1;
    animateSparkles(this.sparks, sparkT, CX + 62, BAR_Y - 10);

    if (this.mode === 'typing') return true;
    if (this.mode === 'revealed' && this.t < 3.0) return true;
    return !(this.fuseSpr.settled() && this.eyeSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-password', PillPassword);
