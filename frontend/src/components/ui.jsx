import { createContext } from 'react'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: true })

export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export const useChartTheme = () => ({
  dark: true,
  nb: '#4CC9B0',
  ink: '#F5EFE6',
  knn: '#A78BFA',
  gold: '#D3BC8E',
  pos: '#4CC9B0',
  neg: '#F87171',
  grid: 'rgba(211, 188, 142, 0.12)',
  axis: '#9AA6C0',
  label: '#F5EFE6',
  tooltip: {
    wrapperStyle: { zIndex: 40, outline: 'none' },
    contentStyle: {
      background: '#0E1424',
      border: '1px solid rgba(211, 188, 142, 0.4)',
      borderRadius: 14,
      fontSize: 12,
      padding: '9px 13px',
      boxShadow: '0 14px 32px rgba(0, 0, 0, 0.65)',
      color: '#F5EFE6',
    },
    labelStyle: { fontWeight: 700, marginBottom: 4, color: '#F0DCAC' },
    itemStyle: { padding: '1px 0', color: '#F5EFE6' },
    cursor: { fill: 'rgba(211, 188, 142, 0.08)' },
  },
})

export function VisionStar({ className = 'h-4 w-4 text-[#D3BC8E]' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
    </svg>
  )
}

export function PageHero({ badge, title, desc, right, character }) {
  return (
    <div className="hero-aurora fade-up relative mb-8 overflow-hidden rounded-[32px] px-6 py-9 sm:px-10 sm:py-11">
      {/* Subtle Genshin corner starlight watermark */}
      <VisionStar className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 text-[#D3BC8E]/[0.07]" />
      <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          {badge && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D3BC8E]/40 bg-[#0B101D]/75 px-3.5 py-1 text-xs font-semibold text-[#F0DCAC] shadow-sm">
              <VisionStar className="h-3 w-3 text-[#D3BC8E]" />
              {badge}
            </span>
          )}
          <h1 className="font-genshin mt-4 text-2xl font-bold tracking-wide text-[#F5EFE6] sm:text-4xl">
            {title}
          </h1>
          {desc && (
            <p className="mt-3 text-sm leading-relaxed text-[#B6C0D6] sm:text-[15px]">
              {desc}
            </p>
          )}
          {right && <div className="mt-5">{right}</div>}
        </div>

        {character && (
          <div className="flex shrink-0 items-center gap-4 rounded-3xl border border-[#D3BC8E]/30 bg-[#0B101D]/75 p-3 pr-5 backdrop-blur-md">
            <img
              src={assetUrl(character.img)}
              alt={character.name}
              className="h-20 w-20 rounded-2xl border border-[#D3BC8E]/40 object-cover shadow-lg sm:h-24 sm:w-24"
            />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D3BC8E]">
                {character.element}
              </p>
              <p className="font-genshin text-sm font-bold text-[#F5EFE6] sm:text-base">{character.name}</p>
              <p className="mt-0.5 text-[11px] text-[#9AA6C0]">{character.role}</p>
              <p className="mt-1 text-xs tracking-widest text-[#F0DCAC]">★★★★★</p>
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
              <h3 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#F5EFE6] sm:text-lg">
                <VisionStar className="h-3.5 w-3.5 shrink-0 text-[#D3BC8E]" />
                <span>{title}</span>
              </h3>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-[#9AA6C0]">{subtitle}</p>}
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

export const Loading = ({ text = 'Memuat arsip Teyvat…' }) => (
  <div className="flex items-center justify-center gap-2 py-24 text-sm font-medium text-[#D3BC8E]">
    <Loader2 className="animate-spin text-[#D3BC8E]" size={18} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#F87171]/40 bg-[#F87171]/10 px-4 py-3 text-xs text-[#FCA5A5]">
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
    <span className="font-mono text-xs font-semibold tabular-nums text-[#F0DCAC]">
      {n}.0 <span className="text-[#E7C873]">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#D3BC8E]/20 pt-5 text-xs sm:flex-row">
      <span className="text-[#9AA6C0] tabular-nums">
        Halaman <b className="text-[#F5EFE6]">{page}</b> dari {totalPages} · {total.toLocaleString('id-ID')} ulasan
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
