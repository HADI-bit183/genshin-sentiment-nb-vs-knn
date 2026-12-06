import { useEffect, useMemo, useState } from 'react'
import { assetUrl, VisionStar } from './ui'

const ELEMENTS = [
  { name: 'Pyro', label: 'Pra-pemrosesan Teks', color: '#E86432', glow: 'rgba(232,100,50,0.42)', img: 'images/elements/pyro.svg' },
  { name: 'Hydro', label: 'Pelabelan IndoRoBERTa', color: '#2FAEEB', glow: 'rgba(47,174,235,0.42)', img: 'images/elements/hydro.svg' },
  { name: 'Anemo', label: 'Pembobotan TF-IDF (1,2)', color: '#2BB393', glow: 'rgba(43,179,147,0.42)', img: 'images/elements/anemo.svg' },
  { name: 'Electro', label: 'Penyeimbangan SMOTE', color: '#8F5FE8', glow: 'rgba(143,95,232,0.42)', img: 'images/elements/electro.svg' },
  { name: 'Dendro', label: 'Multinomial Naive Bayes', color: '#74B72E', glow: 'rgba(116,183,46,0.42)', img: 'images/elements/dendro.svg' },
  { name: 'Cryo', label: 'Cosine KNN (K = 9)', color: '#47B8DE', glow: 'rgba(71,184,222,0.42)', img: 'images/elements/cryo.svg' },
  { name: 'Geo', label: 'Uji McNemar Exact', color: '#E09E22', glow: 'rgba(224,158,34,0.45)', img: 'images/elements/geo.svg' },
]

const LOADING_TIPS = [
  'Tahukah Traveler? Multinomial Naive Bayes meraih akurasi uji 82,45% — unggul signifikan 5,77 poin atas KNN K=9 (McNemar Exact p < 0,001).',
  'Korpus penelitian mencakup 7.973 ulasan bersih pemain Genshin Impact berbahasa Indonesia dari 10.000 data unduhan Google Play Store.',
  'SMOTE hanya diterapkan pada data latih (3.739 Positif : 3.739 Negatif) agar evaluasi pada 1.595 data uji bebas dari data leakage.',
  'Waktu komputasi Naive Bayes (0,2354 detik) tercatat 7,55× lebih cepat dibandingkan Cosine KNN K=9 (1,7778 detik).',
]

const SPARKLES = [
  { left: '14%', top: '20%', size: 'h-3.5 w-3.5', delay: '0s', color: 'text-[#EAB338]' },
  { left: '84%', top: '18%', size: 'h-4 w-4', delay: '0.6s', color: 'text-[#5BA8FF]' },
  { left: '20%', top: '74%', size: 'h-3 w-3', delay: '1.1s', color: 'text-[#7C6CE6]' },
  { left: '81%', top: '71%', size: 'h-3.5 w-3.5', delay: '0.3s', color: 'text-[#EAB338]' },
  { left: '10%', top: '48%', size: 'h-2.5 w-2.5', delay: '0.9s', color: 'text-[#2BB393]' },
  { left: '89%', top: '46%', size: 'h-2.5 w-2.5', delay: '1.4s', color: 'text-[#E86432]' },
]

export default function SplashIntro({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('loading') // 'loading' -> 'opening' -> 'done'

  const tip = useMemo(
    () => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)],
    []
  )

  // Preload Paimon splash & element icons immediately
  useEffect(() => {
    const urls = ['images/paimon-splash.png', ...ELEMENTS.map((e) => e.img)]
    urls.forEach((u) => {
      const img = new Image()
      img.src = assetUrl(u)
    })
  }, [])

  useEffect(() => {
    let raf
    let startTime = null
    let holdTimer = null
    const loadDuration = 2150

    const tick = (now) => {
      if (startTime === null) startTime = now
      const elapsed = Math.max(0, now - startTime)
      const raw = Math.min(1, elapsed / loadDuration)
      // Smooth cubic ease-in-out with gentle finish so every element fills visibly
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2
      const pct = Math.max(0, Math.min(100, eased * 100))
      setProgress(pct)

      if (raw < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setProgress(100)
        holdTimer = setTimeout(() => setPhase('opening'), 220)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      if (holdTimer) clearTimeout(holdTimer)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'opening') return
    const t = setTimeout(() => {
      setPhase('done')
      onDone?.()
    }, 640)
    return () => clearTimeout(t)
  }, [phase, onDone])

  if (phase === 'done') return null

  const opening = phase === 'opening'
  const activeIdx = Math.min(
    ELEMENTS.length - 1,
    Math.max(0, Math.floor((progress / 100) * ELEMENTS.length))
  )
  const currentStage = progress >= 99.5 ? 'Gerbang Teyvat Siap Dibuka ✦' : ELEMENTS[activeIdx].label

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden select-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        opening ? 'pointer-events-none scale-[1.04] opacity-0' : 'scale-100 opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 80% 55% at 50% 0%, #D9F2FF 0%, transparent 65%), radial-gradient(ellipse 70% 50% at 85% 95%, #FFF0C4 0%, transparent 62%), radial-gradient(ellipse 65% 50% at 12% 90%, #E8E5FF 0%, transparent 60%), linear-gradient(180deg, #F7FBFF 0%, #FFFDF9 52%, #FFF9EC 100%)',
      }}
      aria-label="Layar Pemuatan Genshin Impact"
    >
      {/* Dreamy Washed Mondstadt Panorama Watermark */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.13]"
        style={{ backgroundImage: `url(${assetUrl('images/hero-teyvat.jpg')})` }}
      />

      {/* Luminous Starlight Bloom on Portal Open */}
      <div
        className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-500 ${
          opening ? 'opacity-70' : 'opacity-0'
        }`}
      />

      {/* Ornate Golden Celestia Corner Frames */}
      <div className="pointer-events-none absolute inset-4 rounded-[28px] border border-[#E5C787]/65 sm:inset-6">
        <span className="absolute -left-1.5 -top-1.5 text-[#D89E2B]">✦</span>
        <span className="absolute -right-1.5 -top-1.5 text-[#D89E2B]">✦</span>
        <span className="absolute -bottom-1.5 -left-1.5 text-[#D89E2B]">✦</span>
        <span className="absolute -bottom-1.5 -right-1.5 text-[#D89E2B]">✦</span>
      </div>

      {/* Floating Ambient Primogem Stars */}
      {SPARKLES.map((s, idx) => (
        <div
          key={idx}
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
          className={`paimon-sparkle pointer-events-none absolute ${s.color}`}
        >
          <VisionStar className={s.size} />
        </div>
      ))}

      {/* Top Header Strip + Skip Button */}
      <div className="relative z-20 flex w-full max-w-6xl items-center justify-between px-7 pt-7 sm:px-10 sm:pt-9">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E3BE5B]/80 bg-white/85 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#7A4B1B] shadow-sm backdrop-blur-sm">
          <VisionStar className="h-3 w-3 text-[#D68B22]" />
          <span>CELESTIA RESEARCH ARCHIVE</span>
        </div>

        {!opening && (
          <button
            onClick={() => setPhase('opening')}
            className="btn-white !py-1.5 !px-4 text-xs backdrop-blur-sm"
          >
            Lewati ✦
          </button>
        )}
      </div>

      {/* Centerpiece: Spinning Celestial Astrolabe + Chibi Paimon + Authentic 7-Element Progressive Fill */}
      <div className="relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center">
        {/* Celestial Astrolabe Halo + Instant Crisp Chibi Paimon */}
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
          {/* Soft Radiant Glow Behind Paimon */}
          <div
            className="paimon-halo pointer-events-none absolute h-36 w-36 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(253,228,142,0.65) 0%, rgba(125,211,252,0.32) 55%, transparent 74%)',
            }}
          />

          {/* Outer Rotating Golden Astrolabe SVG */}
          <svg
            viewBox="0 0 200 200"
            className="astrolabe-slow pointer-events-none absolute inset-0 h-full w-full text-[#D9A73E]/55"
            fill="none"
          >
            <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5" />
            <circle cx="100" cy="100" r="78" stroke="#6B7AE8" strokeOpacity="0.32" strokeWidth="1" />
            <polygon
              points="100,12 120,80 188,100 120,120 100,188 80,120 12,100 80,80"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </svg>

          {/* Inner Counter-Rotating Ring */}
          <svg
            viewBox="0 0 200 200"
            className="astrolabe-reverse pointer-events-none absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)] text-[#4F86F7]/40"
            fill="none"
          >
            <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="1.2" strokeDasharray="12 8" />
          </svg>

          {/* Instant High-Res Transparent Chibi Paimon */}
          <img
            src={assetUrl('images/paimon-splash.png')}
            alt="Paimon"
            className="paimon-float relative z-10 h-36 w-36 object-contain drop-shadow-[0_10px_18px_rgba(59,82,178,0.22)] sm:h-40 sm:w-40"
          />
        </div>

        {/* Title & Subtitle */}
        <h1 className="font-genshin text-wonderland mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          GENSHINFEST
        </h1>
        <p className="mt-1 text-xs font-bold tracking-wide text-[#4C5882] sm:text-[13px]">
          Analisis Komparasi Naive Bayes &amp; KNN · Sentimen Genshin Impact
        </p>

        {/* Authentic Genshin Impact 7-Element Progressive Fill Row */}
        <div className="mt-7 flex items-center justify-center gap-2.5 sm:gap-4">
          {ELEMENTS.map((el, i) => {
            const segStart = (i / ELEMENTS.length) * 100
            const segEnd = ((i + 1) / ELEMENTS.length) * 100
            const fillPct = Math.max(0, Math.min(100, ((progress - segStart) / (segEnd - segStart)) * 100))
            const isFilled = fillPct >= 99
            const isFilling = fillPct > 0 && fillPct < 99

            return (
              <div
                key={el.name}
                className="relative flex flex-col items-center"
                title={`${el.name} — ${el.label}`}
              >
                <div
                  className={`relative grid h-10 w-10 place-items-center rounded-full border transition-all duration-300 sm:h-11 sm:w-11 ${
                    isFilled
                      ? 'scale-105 border-[#E3BE5B] bg-white'
                      : isFilling
                        ? 'scale-110 border-[#D9A73E] bg-white'
                        : 'scale-95 border-[#E2D5C1]/80 bg-white/60'
                  }`}
                  style={{
                    boxShadow:
                      fillPct > 5
                        ? `0 4px 16px -2px ${el.glow}, 0 0 0 2px rgba(255,255,255,0.85)`
                        : 'none',
                  }}
                >
                  {/* Unlit Soft Silhouette Base */}
                  <img
                    src={assetUrl(el.img)}
                    alt=""
                    aria-hidden="true"
                    className="h-5 w-5 object-contain opacity-20 grayscale sm:h-6 sm:w-6"
                  />
                  {/* Progressive Left-to-Right Lit Reveal (Exact Genshin Loading Bar Mechanic) */}
                  <img
                    src={assetUrl(el.img)}
                    alt={el.name}
                    className="absolute h-5 w-5 object-contain sm:h-6 sm:w-6"
                    style={{
                      clipPath: `inset(0 ${(100 - fillPct).toFixed(1)}% 0 0)`,
                      filter: isFilled ? `drop-shadow(0 0 5px ${el.glow})` : 'none',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        {/* Sleek Celestia Progress Line with Glowing Primogem Cursor */}
        <div className="relative mt-6 w-72 sm:w-96">
          <div className="relative h-2 w-full overflow-hidden rounded-full border border-[#DFC79E] bg-[#FFF3D9]/90 shadow-inner">
            <div
              className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#2FAEEB] via-[#5B50E6] to-[#E5A726]"
              style={{ width: `${progress.toFixed(1)}%` }}
            >
              <div className="bar-shimmer absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
            </div>
          </div>

          {/* Primogem Diamond Star Riding the Progress Tip */}
          <div
            className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
            style={{ left: `${progress.toFixed(1)}%` }}
          >
            <VisionStar className="h-4 w-4 text-[#D9911A] drop-shadow-[0_0_6px_rgba(245,184,46,0.9)]" />
          </div>
        </div>

        {/* Active Pipeline Stage + Percentage (Never Negative!) */}
        <div className="mt-3 flex items-center gap-2.5 text-xs">
          <span className="font-medium text-[#5B678A]">{currentStage}</span>
          <span className="text-[#D9A73E]">•</span>
          <span className="font-mono font-bold tabular-nums text-[#3649B8]">
            {Math.max(0, Math.min(100, Math.round(progress)))}%
          </span>
        </div>
      </div>

      {/* Bottom Genshin-Style Ornamental Tip Footer */}
      <div className="relative z-10 w-full max-w-2xl px-6 pb-7 text-center sm:pb-9">
        <div className=" flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B8862D]">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#DFC082] sm:w-20" />
          <span className="inline-flex items-center gap-1.5">
            <VisionStar className="h-2.5 w-2.5 text-[#D68B22]" />
            Catatan Riset Teyvat
            <VisionStar className="h-2.5 w-2.5 text-[#D68B22]" />
          </span>
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#DFC082] sm:w-20" />
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#526085] sm:text-xs">{tip}</p>
      </div>
    </div>
  )
}
