import { createContext, useContext } from 'react'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => {
  const { dark } = useContext(ThemeCtx)
  return {
    dark,
    nb: dark ? '#2DD4BF' : '#0F766E',
    knn: dark ? '#FB923C' : '#C2410C',
    pos: dark ? '#2DD4BF' : '#0F766E',
    neg: dark ? '#FB7185' : '#BE123C',
    grid: dark ? '#27272A' : '#ECECE8',
    axis: dark ? '#A1A1AA' : '#71717A',
    label: dark ? '#E4E4E7' : '#27272A',
    tooltip: {
      wrapperStyle: { zIndex: 40, outline: 'none' },
      contentStyle: {
        background: dark ? '#18181B' : '#FFFFFF',
        border: `1px solid ${dark ? '#3F3F46' : '#E4E4E7'}`,
        borderRadius: 8,
        fontSize: 12,
        padding: '8px 12px',
        boxShadow: '0 6px 18px rgba(0,0,0,0.08)',
        color: dark ? '#F4F4F5' : '#18181B',
      },
      labelStyle: { fontWeight: 600, marginBottom: 4, color: dark ? '#F4F4F5' : '#18181B' },
      itemStyle: { padding: '1px 0', fontSize: 12, color: dark ? '#D4D4D8' : '#3F3F46' },
      cursor: { fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(15,118,110,0.05)' },
    },
  }
}

export function Panel({ title, subtitle, right, children, className = '' }) {
  return (
    <section className={`box box-pad fade-in min-w-0 ${className}`}>
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className="title-sec">{title}</h3>}
            {subtitle && <p className="sub mt-0.5">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHead({ tag, title, desc, right }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 border-b border-zinc-200 pb-4 sm:flex-row sm:items-end dark:border-zinc-800">
      <div className="min-w-0 max-w-3xl">
        {tag && (
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            {tag}
          </p>
        )}
        <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
          {title}
        </h1>
        {desc && <p className="sub mt-1">{desc}</p>}
      </div>
      {right && <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div>}
    </div>
  )
}

export function KpiTile({ label, value, delta, sub }) {
  return (
    <div className="box p-4 sm:p-5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-zinc-900 dark:text-white">
          {value}
        </span>
        {delta && <span className="badge-pos">{delta}</span>}
      </div>
      {sub && <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{sub}</p>}
    </div>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="badge-pos">Positif</span> : <span className="badge-neg">Negatif</span>

export const Loading = ({ text = 'Memuat data…' }) => (
  <div className="flex items-center justify-center gap-2 py-20 text-xs font-medium text-zinc-500">
    <Loader2 className="animate-spin text-teal-700 dark:text-teal-400" size={16} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
    <AlertCircle size={15} className="shrink-0" />
    <span className="min-w-[200px] flex-1">{msg}</span>
    {onRetry && (
      <button className="btn-outline !py-1 !px-2.5 text-xs" onClick={onRetry}>
        Coba lagi
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="font-mono text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
      {n}.0 <span className="text-amber-500">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-4 text-xs sm:flex-row dark:border-zinc-800">
      <span className="font-mono text-zinc-500 dark:text-zinc-400">
        Halaman <b className="text-zinc-900 dark:text-white">{page}</b> / {totalPages} · {total.toLocaleString('id-ID')} data
      </span>
      <div className="flex items-center gap-1.5">
        <button className="btn-outline !px-2.5 !py-1.5 text-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={14} /> Sebelumnya
        </button>
        <button className="btn-outline !px-2.5 !py-1.5 text-xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
