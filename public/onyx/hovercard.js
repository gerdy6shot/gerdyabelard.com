// 8. Hover Profile Card — @alex Mention Pill Stretching Vertical Liquid smin Meniscus Into Floating Profile Popover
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
  sdRoundBox,
  smin,
  Spring,
  foley,
  sparklesMarkup,
  animateSparkles,
} from './goo-engine.js';

const PILL_Y = CY + 44;
const CARD_Y = CY - 34;

export class PillHoverCard extends GooStageBase {
  constructor() {
    super('Click @alex pill to open profile card');
    this.mode = 'idle'; // idle | open | closed
    this.autoDemo = false;
    this.followed = false;
    this.t = 0;
    this.openSpr = new Spring(0, 142, 17);
    this.follSpr = new Spring(0, 170, 18);
    this.scaleSpr = new Spring(1, 300, 22);
    this.flags = {};
  }

  defs(u) {
    return `
      <radialGradient id="${u}-av-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#C084FC" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#6366F1" stop-opacity="0.72"/>
      </radialGradient>
      <linearGradient id="${u}-follow-on" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#059669" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#10B981" stop-opacity="0.95"/>
      </linearGradient>
    `;
  }

  markup(u) {
    const inner = `
      <!-- Mention pill content -->
      <g class="mention-g" transform="translate(${CX}, ${PILL_Y})">
        <circle cx="-38" cy="0" r="12" fill="url(#${u}-av-grad)" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
        <text x="-38" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">A</text>
        <text class="mention-txt" x="-18" y="4.5" text-anchor="start" font-size="14" font-weight="580" fill="#E2E8F0">@alex</text>
      </g>

      <!-- Floating profile popover card content -->
      <g class="card-g" transform="translate(${CX}, ${CARD_Y})" opacity="0">
        <circle cx="-100" cy="-16" r="18" fill="url(#${u}-av-grad)" stroke="rgba(255,255,255,0.34)" stroke-width="1.1"/>
        <text x="-100" y="-10.5" text-anchor="middle" font-size="14.5" font-weight="700" fill="#FFFFFF">A</text>
        <text x="-72" y="-19" text-anchor="start" font-size="14" font-weight="650" fill="#FFFFFF">Alex Rivera</text>
        <text x="-72" y="-3" text-anchor="start" font-size="11.5" font-weight="500" fill="#94A3B8">Design Eng · Pro</text>

        <!-- Follow button inside card -->
        <g class="follow-btn clickable" transform="translate(82, -16)">
          <rect class="f-bg" x="-32" y="-13.5" width="64" height="27" rx="13.5" fill="rgba(167,139,250,0.26)" stroke="rgba(196,181,253,0.55)" stroke-width="1"/>
          <text class="f-lbl" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="650" fill="#F5F3FF">Follow</text>
        </g>

        <line x1="-116" y1="14" x2="116" y2="14" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
        <text x="-114" y="34" text-anchor="start" font-size="11.5" font-weight="600" fill="#E2E8F0">12.4k <tspan fill="#64748B" font-weight="480">followers</tspan></text>
        <text x="114" y="34" text-anchor="end" font-size="11.5" font-weight="580" fill="#A78BFA">zerowing.in</text>
      </g>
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
    this.cardG = this.q('.card-g');
    this.fBg = this.q('.f-bg');
    this.fLbl = this.q('.f-lbl');
    this.mentionTxt = this.q('.mention-txt');
    this.sparks = this.qa('.glass-spark');

    this.q('.follow-btn').addEventListener('pointerup', (e) => {
      e.stopPropagation();
      if (this.mode === 'open') this._toggleFollow();
    });

    this.glassEls.body.addEventListener('pointerdown', () => {
      this.scaleSpr.target = 0.96;
      this.kick();
    });
    this.glassEls.body.addEventListener('pointerup', () => {
      this.scaleSpr.target = 1;
      this.autoDemo = false;
      if (this.mode !== 'open') this._open(false);
      else this._close();
      this.kick();
    });
  }

  _open(auto = false) {
    this.mode = 'open';
    this.autoDemo = auto;
    this.t = 0;
    this.flags = {};
    this.openSpr.target = 1;
    foley.pop(560, 0.09, 0.05);
    this.setHint('Click Follow inside hover card', true);
    this.kick();
  }

  _toggleFollow() {
    this.followed = !this.followed;
    this.follSpr.target = this.followed ? 1 : 0;
    const u = this.uid;
    if (this.followed) {
      this.fBg.setAttribute('fill', `url(#${u}-follow-on)`);
      this.fBg.setAttribute('stroke', 'rgba(110,231,183,0.75)');
      this.fLbl.textContent = 'Following ✓';
      this.mentionTxt.textContent = '@alex ✓';
      foley.pop(720, 0.1, 0.055);
      foley.chime(659.25);
    } else {
      this.fBg.setAttribute('fill', 'rgba(167,139,250,0.26)');
      this.fBg.setAttribute('stroke', 'rgba(196,181,253,0.55)');
      this.fLbl.textContent = 'Follow';
      this.mentionTxt.textContent = '@alex';
      foley.click(1120, 0.032);
    }
    this.kick();
  }

  _close() {
    this.mode = 'closed';
    this.openSpr.target = 0;
    foley.click(1080, 0.032);
    this.setHint('Click @alex pill to reopen', true);
    this.kick();
  }

  play() {
    this.reset();
    this._open(true);
  }

  reset() {
    this.mode = 'idle';
    this.autoDemo = false;
    this.followed = false;
    this.t = 0;
    this.flags = {};
    this.openSpr.set(0);
    this.follSpr.set(0);
    this.scaleSpr.set(1);
    this.fBg.setAttribute('fill', 'rgba(167,139,250,0.26)');
    this.fBg.setAttribute('stroke', 'rgba(196,181,253,0.55)');
    this.fLbl.textContent = 'Follow';
    this.mentionTxt.textContent = '@alex';
    this.setHint('Click @alex pill to open profile card', true);
    this.stepFrame(0.016);
  }

  stepFrame(dt) {
    if (this.mode !== 'idle') this.t += dt;

    if (this.autoDemo && this.mode === 'open') {
      if (this.t >= 1.25 && !this.flags.fol) {
        this.flags.fol = true;
        this._toggleFollow();
      }
      if (this.t >= 2.38 && !this.flags.cls) {
        this.flags.cls = true;
        this._close();
      }
    }

    const op = clamp(this.openSpr.step(dt), 0, 1.12);
    const fol = clamp(this.follSpr.step(dt), 0, 1.1);
    const sc = this.scaleSpr.step(dt);

    const cardY = lerp(PILL_Y - 10, CARD_Y, ease.outCubic(clamp(op)));
    const cardHw = lerp(54, 136, ease.outCubic(clamp(op)));
    const cardHh = lerp(18, 52, ease.outCubic(clamp(op)));
    const cardR = lerp(18, 22, clamp(op));
    const k = lerp(34, 24, smoothstep(seg(op, 0.25, 0.92)));

    const sdf = (px, py) => {
      let d = sdCapsuleH(px, py, CX, PILL_Y, 134, 44);
      if (op > 0.02) {
        d = smin(d, sdRoundBox(px, py, CX, cardY, cardHw, cardHh, cardR), k);
      }
      return d;
    };

    this.applyGlass(sdf, {
      x0: CX - cardHw - 32,
      x1: CX + cardHw + 32,
      y0: cardY - cardHh - 22,
      y1: PILL_Y + 34,
    });

    this.q('.scale-wrap').setAttribute('transform', `translate(${CX},${CY}) scale(${sc.toFixed(4)})`);
    this.cardG.setAttribute('transform', `translate(${CX}, ${cardY.toFixed(2)})`);
    this.cardG.setAttribute('opacity', smoothstep(seg(op, 0.35, 0.92)).toFixed(3));

    const fW = lerp(64, 78, clamp(fol));
    this.fBg.setAttribute('x', (-fW * 0.5).toFixed(1));
    this.fBg.setAttribute('width', fW.toFixed(1));

    const sparkT = this.followed ? this.t - 1.25 : -1;
    animateSparkles(this.sparks, sparkT, CX + 82, CARD_Y - 26);

    if (this.autoDemo && this.t < 3.15) return true;
    return !(this.openSpr.settled() && this.follSpr.settled() && this.scaleSpr.settled(0.002));
  }
}

customElements.define('pill-hovercard', PillHoverCard);
