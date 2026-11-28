import { createContext, useContext } from 'react'
import { Loader2, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => {
  const { dark } = useContext(ThemeCtx)
  return {
    dark,
    nb: dark ? '#60a5fa' : '#1e4d8c',
    knn: dark ? '#f59e0b' : '#b45309',
    pos: dark ? '#2dd4bf' : '#0f766e',
    neg: dark ? '#f87171' : '#b91c1c',
    grid: dark ? '#222b38' : '#dde2e8',
    axis: dark ? '#94a3b8' : '#475569',
    label: dark ? '#e2e8f0' : '#1e293b',
    tooltip: {
      wrapperStyle: { zIndex: 40, outline: 'none' },
      contentStyle: {
        background: dark ? '#0f172a' : '#ffffff',
        border: `1px solid ${dark ? '#334155' : '#94a3b8'}`,
        borderRadius: 4,
        fontSize: 12,
        padding: '8px 11px',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
        color: dark ? '#f1f5f9' : '#0f172a',
      },
      labelStyle: { fontWeight: 700, marginBottom: 4, color: dark ? '#f8fafc' : '#0f172a' },
      itemStyle: { padding: '1px 0', fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: dark ? '#cbd5e1' : '#334155' },
      cursor: { fill: dark ? 'rgba(148, 163, 184, 0.07)' : 'rgba(30, 77, 140, 0.05)' },
    },
  }
}

export function Card({ code, title, subtitle, action, children, className = '' }) {
  return (
    <section className={`card card-pad fade-up min-w-0 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="min-w-0">
            <h3 className="h-section">
              {code && (
                <span className="mr-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#1e4d8c] dark:text-blue-400">
                  {code}
                </span>
              )}
              {title}
            </h3>
            {subtitle && <p className="sub mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ section, title, desc, right }) {
  return (
    <header className="mb-6 border-b-2 border-slate-800 pb-4 dark:border-slate-300">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 max-w-3xl">
          {section && (
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#1e4d8c] dark:text-blue-400">
              {section}
            </p>
          )}
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-[28px]">
            {title}
          </h1>
          {desc && <p className="sub mt-1.5">{desc}</p>}
        </div>
        {right && <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div>}
      </div>
    </header>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="chip-pos">Positif</span> : <span className="chip-neg">Negatif</span>

export const Loading = ({ text = 'Memuat data penelitian…' }) => (
  <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-slate-600 dark:text-slate-400">
    <Loader2 className="animate-spin text-[#1e4d8c] dark:text-blue-400" size={18} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-md border border-red-300 bg-red-50/80 p-4 text-sm text-red-900 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200">
    <AlertCircle size={17} className="shrink-0" />
    <span className="min-w-[200px] flex-1 leading-relaxed">{msg}</span>
    {onRetry && (
      <button className="btn-ghost !py-1 !px-3 text-xs" onClick={onRetry}>
        Muat Ulang
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300" title={`Skor rating ${n} dari 5`}>
      {n}/5 <span className="text-amber-600 dark:text-amber-400">★</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs sm:flex-row dark:border-slate-800">
      <span className="font-mono text-slate-600 dark:text-slate-400">
        Halaman <b className="text-slate-900 dark:text-slate-100">{page}</b> / {totalPages} (N = {total.toLocaleString('id-ID')})
      </span>
      <div className="flex items-center gap-1.5">
        <button className="btn-ghost !px-2 !py-1" disabled={page <= 1} onClick={() => onPage(1)} title="Halaman pertama">
          <ChevronsLeft size={14} />
        </button>
        <button className="btn-ghost !px-2.5 !py-1 text-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={14} /> Sebelumnya
        </button>
        <button className="btn-ghost !px-2.5 !py-1 text-xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={14} />
        </button>
        <button className="btn-ghost !px-2 !py-1" disabled={page >= totalPages} onClick={() => onPage(totalPages)} title="Halaman terakhir">
          <ChevronsRight size={14} />
        </button>
      </div>
    </div>
  )
}
