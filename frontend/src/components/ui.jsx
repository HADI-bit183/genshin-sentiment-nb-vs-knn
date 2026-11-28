import { createContext, useContext } from 'react'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => {
  const { dark } = useContext(ThemeCtx)
  return {
    dark,
    nb: dark ? '#38bdf8' : '#127488',
    knn: dark ? '#fbbf24' : '#f5b841',
    pos: dark ? '#2dd4bf' : '#127488',
    mint: dark ? '#5eead4' : '#7ac2ab',
    neg: dark ? '#fb7185' : '#eb5e55',
    crimson: dark ? '#f43f5e' : '#b81d2c',
    grid: dark ? '#1f2937' : '#f0f2f5',
    axis: dark ? '#9ca3af' : '#9ca3af',
    label: dark ? '#e5e7eb' : '#374151',
    /* Dark tooltip seperti referensi ("average time on this stage" / "from leads total") */
    tooltip: {
      wrapperStyle: { zIndex: 40, outline: 'none' },
      contentStyle: {
        background: '#2f343d',
        border: 'none',
        borderRadius: 4,
        fontSize: 11,
        padding: '6px 10px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
        color: '#ffffff',
      },
      labelStyle: { fontWeight: 600, marginBottom: 2, color: '#e5e7eb' },
      itemStyle: { padding: '1px 0', fontSize: 11, color: '#ffffff' },
      cursor: { fill: dark ? 'rgba(255,255,255,0.04)' : 'rgba(17,24,39,0.03)', stroke: '#e5e7eb' },
    },
  }
}

export function Card({ title, right, children, className = '' }) {
  return (
    <section className={`panel panel-pad fade-up min-w-0 ${className}`}>
      {(title || right) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h3 className="panel-title">{title}</h3>}
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function SubBar({ tabs, active, onChange, right }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] dark:border-slate-800">
      <div className="flex items-center gap-6">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={active === id ? 'under-tab-active' : 'under-tab-idle'}
          >
            {label}
          </button>
        ))}
      </div>
      {right && (
        <div className="pb-2 text-xs text-[#6b7280] dark:text-slate-400">
          {right}
        </div>
      )}
    </div>
  )
}

export const ColorDot = ({ color }) => (
  <span
    className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
    style={{ backgroundColor: color }}
  />
)

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="chip-pos">Positif</span> : <span className="chip-neg">Negatif</span>

export const Loading = ({ text = 'Memuat data…' }) => (
  <div className="flex items-center justify-center gap-2 py-20 text-xs text-[#6b7280]">
    <Loader2 className="animate-spin text-[#2b50aa]" size={16} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
    <AlertCircle size={15} className="shrink-0" />
    <span className="min-w-[200px] flex-1">{msg}</span>
    {onRetry && (
      <button className="btn-ghost !py-1 !px-2.5 text-xs" onClick={onRetry}>
        Coba lagi
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-xs tabular-nums text-[#4b5563] dark:text-slate-300">
      <span>{n}.0</span>
      <span className="text-[#f5b841]">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-[#eceef2] pt-3.5 text-xs sm:flex-row dark:border-slate-800">
      <span className="tabular-nums text-[#6b7280] dark:text-slate-400">
        Halaman <b className="font-medium text-[#111827] dark:text-white">{page}</b> dari {totalPages} · {total.toLocaleString('id-ID')} ulasan
      </span>
      <div className="flex items-center gap-1.5">
        <button className="btn-ghost !px-2.5 !py-1 text-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={14} /> Sebelumnya
        </button>
        <button className="btn-ghost !px-2.5 !py-1 text-xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
