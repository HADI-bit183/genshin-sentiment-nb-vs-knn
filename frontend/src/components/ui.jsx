import { createContext } from 'react'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => ({
  dark: false,
  nb: '#10B981',
  ink: '#111111',
  knn: '#F59E0B',
  pos: '#10B981',
  neg: '#EF4444',
  grid: '#ECEEF2',
  axis: '#6B7280',
  label: '#111111',
  tooltip: {
    wrapperStyle: { zIndex: 40, outline: 'none' },
    contentStyle: {
      background: '#111111',
      border: 'none',
      borderRadius: 12,
      fontSize: 12,
      padding: '8px 12px',
      boxShadow: '0 10px 24px rgba(17,17,17,0.18)',
      color: '#FFFFFF',
    },
    labelStyle: { fontWeight: 700, marginBottom: 4, color: '#A7F3D4' },
    itemStyle: { padding: '1px 0', color: '#FFFFFF' },
    cursor: { fill: 'rgba(16, 185, 129, 0.07)' },
  },
})

export function PageHero({ badge, title, desc, right }) {
  return (
    <div className="hero-aurora fade-up mb-8 rounded-[32px] border border-emerald-100/80 px-6 py-10 sm:px-10 sm:py-12">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          {badge && (
            <span className="inline-flex items-center rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm ring-1 ring-emerald-200/70">
              {badge}
            </span>
          )}
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            {title}
          </h1>
          {desc && (
            <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-[15px]">
              {desc}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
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
            {title && <h3 className="text-base font-bold tracking-tight text-[#111111] sm:text-lg">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="chip-pos">Positif</span> : <span className="chip-neg">Negatif</span>

export const Loading = ({ text = 'Memuat data penelitian…' }) => (
  <div className="flex items-center justify-center gap-2 py-24 text-sm font-medium text-gray-500">
    <Loader2 className="animate-spin text-emerald-600" size={18} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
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
    <span className="font-mono text-xs font-semibold tabular-nums text-[#111111]">
      {n}.0 <span className="text-amber-400">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-5 text-xs sm:flex-row">
      <span className="text-gray-500 tabular-nums">
        Halaman <b className="text-[#111111]">{page}</b> dari {totalPages} · {total.toLocaleString('id-ID')} ulasan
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
