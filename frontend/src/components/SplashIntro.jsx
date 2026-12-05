import { useEffect, useState } from 'react'
import { assetUrl, VisionStar } from './ui'

const ELEMENTS = [
  { name: 'Pyro', color: '#E05D5D', icon: 'M12 2.5C12 2.5 17 7.5 17 12.2A5 5 0 0 1 7 12.2C7 9.8 8.3 7.6 9.8 6C9.6 7.8 10.6 8.8 11.4 8.6C10.9 6.6 12 2.5 12 2.5Z' },
  { name: 'Hydro', color: '#38BDF8', icon: 'M12 2.5C12 2.5 17.5 9.2 17.5 13.5A5.5 5.5 0 0 1 6.5 13.5C6.5 9.2 12 2.5 12 2.5Z' },
  { name: 'Anemo', color: '#26A68A', icon: 'M5 9.5C7 6.8 11.5 6.5 14 8.5C16.2 10.2 15.8 13.5 13.5 14.5C11.5 15.4 9.5 14 9.8 12.2C10.1 10.6 12 10.4 12.6 11.5M4 15.5C7 17.5 13.5 18 17.5 15' },
  { name: 'Electro', color: '#7C6CE6', icon: 'M13.2 2.5L6.5 12.8H11.5L10.3 21.5L17.5 10.8H12.4L13.2 2.5Z' },
  { name: 'Dendro', color: '#5DBB63', icon: 'M12 3C7.5 5.5 5.5 10.2 7.5 14.8C9.2 18.5 12 20.5 12 20.5C12 20.5 14.8 18.5 16.5 14.8C18.5 10.2 16.5 5.5 12 3ZM12 8V17' },
  { name: 'Cryo', color: '#56C4E8', icon: 'M12 2.5V21.5M3.8 7.2L20.2 16.8M20.2 7.2L3.8 16.8' },
  { name: 'Geo', color: '#D9A036', icon: 'M12 2.5L19.5 12L12 21.5L4.5 12L12 2.5ZM12 7.2L15.8 12L12 16.8L8.2 12L12 7.2Z' },
]

export default function SplashIntro({ onDone }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('loading') // 'loading' -> 'opening' -> 'done'

  useEffect(() => {
    let raf
    const start = performance.now()
    const loadDuration = 1650

    const tick = (now) => {
      const elapsed = now - start
      const pct = Math.min(100, (elapsed / loadDuration) * 100)
      setProgress(pct)
      if (pct < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        setPhase('opening')
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (phase !== 'opening') return
    const t = setTimeout(() => {
      setPhase('done')
      onDone?.()
    }, 820)
    return () => clearTimeout(t)
  }, [phase, onDone])

  if (phase === 'done') return null

  const litCount = Math.ceil((progress / 100) * ELEMENTS.length)
  const opening = phase === 'opening'

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        opening ? 'pointer-events-none' : ''
      }`}
      aria-label="Animasi Pembuka Genshin Impact"
    >
      {/* Top & Bottom Sunlit Celestia Gate Curtains that smoothly part open */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 border-b-[3px] border-[#D9B675] bg-gradient-to-b from-[#DFF7FD] via-[#F7FDFF] to-[#FFFBF0] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? '-translate-y-full' : 'translate-y-0'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 border-t-[3px] border-[#D9B675] bg-gradient-to-t from-[#FFF4D8] via-[#FFFBF2] to-[#FFFDF8] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Golden Radial Burst Ring on Gate Open */}
      <div
        className={`pointer-events-none absolute h-64 w-64 rounded-full border-2 border-[#E3BE5B]/70 bg-radial transition-all duration-700 ${
          opening ? 'scale-[4.5] opacity-0' : 'scale-90 opacity-40'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(252,228,137,0.38) 0%, rgba(155,231,248,0.12) 55%, transparent 72%)',
        }}
      />

      {/* Center Emblem, Floating Paimon & 7 Elemental Loading Bar */}
      <div
        className={`relative z-10 flex w-full max-w-md flex-col items-center px-6 text-center transition-all duration-500 ${
          opening ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Floating Paimon + Orbiting Stars */}
        <div className="relative mb-3">
          <span className="paimon-sparkle absolute -left-5 top-3 text-lg text-[#E5A726]">✦</span>
          <span className="paimon-sparkle-delay absolute -right-5 top-5 text-base text-[#26A68A]">✦</span>
          <span className="paimon-sparkle absolute -right-2 bottom-2 text-xs text-[#7C6CE6]">✧</span>
          <img
            src={assetUrl('images/paimon-float.png')}
            alt="Paimon"
            className="paimon-float h-28 w-28 object-contain drop-shadow-[0_12px_18px_rgba(181,136,99,0.28)]"
          />
        </div>

        {/* Title Emblem */}
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#E3BE5B] bg-[#FFF4C8] px-3.5 py-1 text-[11px] font-bold text-[#7A4B1B]">
          <VisionStar className="h-3 w-3 text-[#D68B22]" />
          <span>TEYVAT SENTIMENT CHRONICLE</span>
          <VisionStar className="h-3 w-3 text-[#D68B22]" />
        </div>

        <h2 className="font-genshin mt-3 text-2xl font-bold tracking-tight text-[#C86D2D] sm:text-3xl">
          GENSHIN<span className="text-[#28A98E]">FEST</span> · ML
        </h2>
        <p className="mt-1 text-xs font-medium text-[#7B614C]">
          Memuat Gerbang Analisis Naive Bayes &amp; KNN…
        </p>

        {/* Iconic 7 Genshin Impact Elemental Symbols Loading Row */}
        <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4">
          {ELEMENTS.map((el, i) => {
            const active = i < litCount
            return (
              <div
                key={el.name}
                className={`grid h-9 w-9 place-items-center rounded-full border-2 transition-all duration-300 ${
                  active
                    ? 'scale-110 border-[#E3BE5B] bg-white shadow-[0_0_16px_rgba(227,190,91,0.55)]'
                    : 'scale-95 border-[#E6D3B8] bg-[#FFF8EB]/70 opacity-45'
                }`}
                title={el.name}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill={el.name === 'Anemo' || el.name === 'Cryo' ? 'none' : active ? el.color : '#C7B299'}
                  stroke={active ? el.color : '#C7B299'}
                  strokeWidth={el.name === 'Anemo' || el.name === 'Cryo' ? '2.2' : '1.4'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={el.icon} />
                </svg>
              </div>
            )
          })}
        </div>

        {/* Golden Shimmer Progress Bar */}
        <div className="mt-5 h-2 w-64 overflow-hidden rounded-full border border-[#DEC4A3] bg-[#FFF4DE]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#26A68A] via-[#ECC44E] to-[#C86D2D] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 font-mono text-[11px] font-bold text-[#8C562B]">
          {Math.round(progress)}%
        </p>
      </div>

      {/* Skip Button */}
      {!opening && (
        <button
          onClick={() => setPhase('opening')}
          className="btn-white fixed right-5 top-5 z-20 !py-1.5 !px-3.5 text-xs"
        >
          Lewati Intro ✦
        </button>
      )}
    </div>
  )
}
