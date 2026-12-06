import { createContext } from 'react'
import { AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const useChartTheme = () => ({
  dark: false,
  nb: '#26A68A',
  ink: '#4A3423',
  knn: '#7C6CE6',
  gold: '#E3B642',
  pos: '#26A68A',
  neg: '#E05D5D',
  grid: '#EFE0CA',
  axis: '#7B614C',
  label: '#4A3423',
  tooltip: {
    wrapperStyle: { zIndex: 40, outline: 'none' },
    contentStyle: {
      background: '#FFFDF8',
      border: '2px solid #C79F79',
      borderRadius: 14,
      fontSize: 12,
      padding: '9px 13px',
      boxShadow: '0 10px 24px rgba(107, 68, 38, 0.16)',
      color: '#4A3423',
    },
    labelStyle: { fontWeight: 700, marginBottom: 4, color: '#C86D2D' },
    itemStyle: { padding: '1px 0', color: '#4A3423' },
    cursor: { fill: 'rgba(236, 196, 78, 0.14)' },
  },
})

export function VisionStar({ className = 'h-4 w-4 text-[#E3A930]' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
    </svg>
  )
}

export function PageHero({ badge, title, desc, right, character }) {
  return (
    <div className="hero-aurora fade-up relative mb-8 overflow-hidden rounded-[32px] px-6 py-8 sm:px-10 sm:py-10">
      <VisionStar className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 text-[#F3D26B]/30" />
      <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          {badge && (
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#E3BE5B] bg-[#FFF4C8] px-3.5 py-1 text-xs font-bold text-[#7A4B1B]">
              <VisionStar className="h-3 w-3 text-[#D68B22]" />
              {badge}
            </span>
          )}
          <h1 className="font-genshin text-wonderland mt-3.5 text-2xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          {desc && (
            <p className="mt-2.5 text-sm leading-relaxed text-[#4C5882] sm:text-[15px]">
              {desc}
            </p>
          )}
          {right && <div className="mt-5">{right}</div>}
        </div>

        {character && (
          <div className="flex shrink-0 items-center gap-4 rounded-3xl border-2 border-[#D4B08A] bg-white/90 p-3 pr-5 shadow-md">
            <img
              src={assetUrl(character.img)}
              alt={character.name}
              className="h-20 w-20 rounded-2xl border-2 border-[#E7C673] object-cover sm:h-24 sm:w-24"
            />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A56B8]">
                {character.element}
              </p>
              <p className="font-genshin text-base font-bold text-[#242F56]">{character.name}</p>
              <p className="mt-0.5 text-[11px] font-medium text-[#5B678A]">{character.role}</p>
              <p className="mt-1 text-xs tracking-widest text-[#E5A726]">★★★★★</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Card({ title, subtitle, right, children, className = '' }) {
  return (
    <section className={`white-card fade-up min-w-0 ${className}`}>
      {(title || right) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h3 className="font-genshin flex items-center gap-2 text-lg font-bold tracking-tight sm:text-xl">
                <VisionStar className="h-4 w-4 shrink-0 text-[#5B50E6]" />
                <span className="text-wonderland">{title}</span>
              </h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-[#5B678A]">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="chip-pos">✦ Positif</span> : <span className="chip-neg">✦ Negatif</span>

const MINI_ELEMENTS = [
  'images/elements/pyro.svg',
  'images/elements/hydro.svg',
  'images/elements/anemo.svg',
  'images/elements/electro.svg',
  'images/elements/dendro.svg',
  'images/elements/cryo.svg',
  'images/elements/geo.svg',
]

export const Loading = ({ text = 'Memuat arsip petualangan Teyvat…' }) => (
  <div className="mx-auto my-14 flex max-w-md flex-col items-center justify-center rounded-3xl border-2 border-[#E5CEB0] bg-[#FFFDF8]/95 px-8 py-9 text-center shadow-[0_10px_28px_-14px_rgba(91,80,230,0.18)]">
    <img
      src={assetUrl('paimon-icon.png')}
      alt="Memuat Paimon"
      className="paimon-float h-14 w-14 rounded-2xl object-cover shadow-sm"
    />
    <p className="font-genshin text-wonderland mt-3.5 text-base font-bold">{text}</p>
    <div className="mt-3.5 flex items-center justify-center gap-2">
      {MINI_ELEMENTS.map((img, i) => (
        <img
          key={img}
          src={assetUrl(img)}
          alt=""
          aria-hidden="true"
          style={{ animationDelay: `${i * 0.12}s` }}
          className="paimon-sparkle h-4 w-4 object-contain"
        />
      ))}
    </div>
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-[#F5A3A3] bg-[#FFF0F0] px-4 py-3 text-xs font-medium text-[#B93838]">
    <AlertCircle size={16} className="shrink-0" />
    <span className="min-w-[200px] flex-1">{msg}</span>
    {onRetry && (
      <button className="btn-white !py-1.5 !px-3 text-xs" onClick={onRetry}>
        Coba lagi
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="font-mono text-xs font-bold tabular-nums text-[#7A4B1B]">
      {n}.0 <span className="text-[#E5A726]">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t-2 border-[#E6CEAE] pt-5 text-xs sm:flex-row">
      <span className="text-[#7B614C] tabular-nums">
        Halaman <b className="text-[#4A3423]">{page}</b> dari {totalPages} · {total.toLocaleString('id-ID')} ulasan
      </span>
      <div className="flex items-center gap-2">
        <button className="btn-white !px-3.5 !py-1.5 text-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={14} /> Sebelumnya
        </button>
        <button className="btn-ink !px-3.5 !py-1.5 text-xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
