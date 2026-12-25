import { createElement, useRef } from 'react';
import { motion } from 'motion/react';

const STUDIES = [
  { tag: 'pill-daterange', title: 'Date Range Picker', desc: 'Smoked glass date pill blooming into a week row with liquid range bridge.' },
  { tag: 'pill-avatars', title: 'Avatar Stack', desc: 'Overlapping teammates fanning apart with viscous necks and invite bud.' },
  { tag: 'pill-stepper', title: 'Checkout Stepper', desc: 'Three step orbs shooting luminous emerald bridges.' },
  { tag: 'pill-counter', title: 'Quantity Counter', desc: 'Tactile mercury stepper pill stretching and popping increment droplets.' },
  { tag: 'pill-pagination', title: 'Pagination Pill', desc: 'Mercury lens gliding across pages with a budding tooltip.' },
  { tag: 'pill-hovercard', title: 'Hover Profile Card', desc: '@mention pill stretching into a floating profile popover.' },
  { tag: 'pill-swiperow', title: 'Swipe Delete Row', desc: 'Draggable inbox row pulling out a crimson delete orb.' },
] as const;

export function OnyxLabPage() {
  const refs = useRef<Record<string, HTMLElement | null>>({});

  return (
    <main className="relative min-h-screen bg-[#08080a] px-6 pb-24 pt-32 text-white sm:px-10 md:px-16 lg:px-24">
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="max-w-2xl">
          <p className="hero-meta">Onyx Lab · <span className="text-white/35">[Smoked Glass UI]</span></p>
          <h1 className="mt-4 font-title-signature text-[clamp(2rem,5vw,3.5rem)] uppercase leading-none tracking-[0.12em]">
            Interactive Glass Studies
          </h1>
          <p className="mt-5 max-w-xl font-['GFS_Didot',serif] text-base italic tracking-[0.06em] text-white/60">
            Seven tactile micro-interactions rendered through a real-time SDF smoked-glass engine. Click, drag, and hover to play.
          </p>
        </header>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {STUDIES.map((s, i) => (
            <motion.article
              key={s.tag}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="group relative overflow-hidden border border-white/10 bg-[#0b0b0f]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-3.5">
                <div>
                  <h2 className="font-title-signature text-sm uppercase tracking-[0.18em] text-white/90">{s.title}</h2>
                  <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-white/40">{s.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => (refs.current[s.tag] as any)?.play?.()}
                  className="shrink-0 border border-white/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/55 transition-colors hover:border-[#c5a059] hover:text-[#c5a059]"
                >
                  Play
                </button>
              </div>
              <div className="relative aspect-[420/260] w-full bg-[#08090C]">
                {createElement(s.tag as any, {
                  ref: (el: HTMLElement | null) => { refs.current[s.tag] = el; },
                  style: { width: '100%', height: '100%', display: 'block' },
                })}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  );
}
