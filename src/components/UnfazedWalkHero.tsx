import { useEffect, useRef, useState } from 'react'
import './UnfazedWalkHero.css'

const BASE = '/unfazed'
const WALK = 90
const WORDS = [
  { t: 'DESIGNING THE FUTURE', x: -31, y: -29, z: 140, c: 'cyan' },
  { t: 'IDEAS BECOME IDENTITIES', x: 28, y: -28, z: 120, c: '' },
  { t: 'CREATIVITY', x: -34, y: -13, z: 180, c: 'gold' },
  { t: 'STRATEGY', x: 33, y: -12, z: 160, c: '' },
  { t: 'BRAND IS EXPERIENCE', x: -35, y: 2, z: 100, c: 'dim' },
  { t: 'EXECUTION', x: 34, y: 3, z: 130, c: 'cyan' },
  { t: 'VISION INTO VISUAL LANGUAGE', x: -33, y: 17, z: 150, c: '' },
  { t: 'DIRECTOR', x: 33, y: 18, z: 170, c: 'gold' },
  { t: 'PHOTOGRAPHER', x: -27, y: 31, z: 110, c: 'dim' },
  { t: 'FOUNDER', x: 27, y: 32, z: 140, c: 'cyan' },
  { t: 'LOS ANGELES · NEW YORK', x: -16, y: -37, z: 90, c: 'dim' },
  { t: 'VISUAL WORLDS', x: 18, y: -36, z: 100, c: '' },
]
const ROWS = [2, 3, 4, 3, 2]
const TONES = ['cyan', 'amber', 'grey']
const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export default function UnfazedWalkHero() {
  const root = useRef<HTMLDivElement>(null)
  const subject = useRef<HTMLDivElement>(null)
  const shadow = useRef<HTMLDivElement>(null)
  const tv = useRef<HTMLDivElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const words = useRef<(HTMLDivElement | null)[]>([])
  const audio = useRef<HTMLAudioElement | null>(null)
  const hasMp3 = useRef(false)
  const voiceOnRef = useRef(false)
  const speakRef = useRef<() => void>(() => {})
  const [voiceOn, setVoiceOn] = useState(false)
  const [dir, setDir] = useState('SCROLL DOWN TO WALK FORWARD')
  const [noCutout, setNoCutout] = useState(false)
  const [tvImgOk, setTvImgOk] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  speakRef.current = () => {
    if (hasMp3.current && audio.current) {
      audio.current.currentTime = 0
      audio.current.play().catch(() => {})
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance('Unfazed')
      u.rate = 0.78
      u.pitch = 0.55
      const v = window.speechSynthesis.getVoices().find((x) => /en-/i.test(x.lang))
      if (v) u.voice = v
      window.speechSynthesis.speak(u)
    }
    setSpeaking(true)
    setTimeout(() => setSpeaking(false), 650)
  }

  useEffect(() => {
    const el = root.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = 0, smooth = 0, prev = 0, vel = 0, phase = 0
    let spoken = false, lastDir = '', raf = 0

    const onScroll = () => {
      const r = el.getBoundingClientRect()
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
    }

    const tick = () => {
      smooth += (target - smooth) * 0.1
      const d = smooth - prev
      prev = smooth
      vel += (d * 60 - vel) * 0.15
      phase += d * WALK
      const amp = reduce ? 0 : clamp(Math.abs(vel) * 5)
      const s = Math.sin(phase)

      const sc = lerp(0.88, 1.18, smooth)
      const bob = -Math.abs(s) * 10 * amp
      subject.current!.style.transform =
        `translate3d(${s * 4.5 * amp}px, ${bob}px, 0) rotate(${s * 0.85 * amp}deg) scale(${sc})`
      shadow.current!.style.transform = `scale(${sc * (1 - 0.14 * amp * Math.abs(s))}, 1)`
      shadow.current!.style.opacity = String(0.9 - 0.25 * amp * Math.abs(s))

      tv.current!.style.transform =
        `translateY(${-smooth * 24}px) scale(${lerp(1.04, 0.94, smooth)})`
      halo.current!.style.opacity = String(0.6 + smooth * 0.4)

      words.current.forEach((w, i) => {
        if (!w) return
        const { x, z } = WORDS[i]
        const dx = Math.sign(x) * smooth * z * 0.6
        const dy = -smooth * z * 0.25
        w.style.transform =
          `translate(-50%, -50%) translate3d(${dx}px, ${dy}px, ${z * smooth}px)`
        w.style.opacity = String(ease(0.02, 0.2, smooth) * (1 - ease(0.9, 1, smooth)))
      })

      const kids = hero.current!.children
      for (let i = 0; i < kids.length; i++) {
        const t = ease(0.34 + i * 0.015, 0.46 + i * 0.015, smooth)
        const k = kids[i] as HTMLElement
        k.style.opacity = String(t)
        k.style.transform = `translateY(${(1 - t) * 28}px)`
        k.style.filter = `blur(${(1 - t) * 8}px)`
      }

      bar.current!.style.transform = `scaleX(${smooth})`

      const nd = vel > 0.02 ? 'WALKING FORWARD' : vel < -0.02 ? 'STEPPING BACKWARD' : ''
      if (nd && nd !== lastDir) { lastDir = nd; setDir(nd) }

      if (!spoken && smooth > 0.44) {
        spoken = true
        if (voiceOnRef.current) speakRef.current()
      }
      if (smooth < 0.18) spoken = false

      raf = requestAnimationFrame(tick)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="uw-root" ref={root}>
      <div className="uw-stage">
        <div className="uw-halo" ref={halo} />

        <div className="uw-tv" ref={tv}>
          <img
            src={`${BASE}/tv-stack.png`}
            className={`uw-tv-img ${tvImgOk ? 'ok' : ''}`}
            onLoad={() => setTvImgOk(true)}
            alt=""
          />
          <div className="uw-tv-fallback" style={{ opacity: tvImgOk ? 0 : 1 }}>
            {ROWS.map((n, r) => (
              <div className="uw-tv-row" key={r}>
                {Array.from({ length: n }).map((_, i) => (
                  <div className="uw-crt" key={i}>
                    <div className={`uw-screen ${TONES[(r + i) % 3]}`} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="uw-words">
          {WORDS.map((w, i) => (
            <div
              key={w.t}
              className={`uw-word ${w.c}`}
              style={{ left: `${50 + w.x}%`, top: `${50 + w.y}%` }}
              ref={(n) => { words.current[i] = n }}
            >
              {w.t}
            </div>
          ))}
        </div>

        <div className="uw-shadow" ref={shadow} />

        <div className="uw-subject" ref={subject}>
          {!noCutout && (
            <img src={`${BASE}/me-cutout.png`} alt="Gerdy Abelard" onError={() => setNoCutout(true)} />
          )}
        </div>
        {noCutout && <div className="uw-hint">Add your cutout at public/unfazed/me-cutout.png</div>}

        <div className={`uw-hero ${speaking ? 'speaking' : ''}`} ref={hero} aria-label="UNFAZED">
          {'UNFAZED'.split('').map((l, i) => <span key={i}>{l}</span>)}
        </div>

        <button
          className={`uw-sound ${voiceOn ? 'active' : ''}`}
          onClick={() => {
            voiceOnRef.current = true
            setVoiceOn(true)
            speakRef.current()
          }}
        >
          {voiceOn ? 'Voice Active' : 'Enable Voice'}
        </button>

        <div className="uw-hud">
          <span className="uw-dot" />
          <span>{dir}</span>
          <div className="uw-progress"><div ref={bar} /></div>
        </div>

        <audio
          ref={audio}
          src={`${BASE}/unfazed.mp3`}
          preload="auto"
          onCanPlayThrough={() => { hasMp3.current = true }}
        />
      </div>
    </section>
  )
}
