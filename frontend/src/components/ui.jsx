import { createContext, useContext } from 'react'
import { Loader2, AlertTriangle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => {
  const { dark } = useContext(ThemeCtx)
  return {
    dark,
    grid: dark ? '#1e293b' : '#e2e8f0',
    axis: dark ? '#94a3b8' : '#64748b',
    label: dark ? '#cbd5e1' : '#334155',
    tooltip: {
      wrapperStyle: { zIndex: 40, outline: 'none' },
      contentStyle: {
        background: dark ? '#0f172a' : '#ffffff',
        border: `1px solid ${dark ? '#334155' : '#cbd5e1'}`,
        borderRadius: 12,
        fontSize: 12,
        padding: '10px 12px',
        boxShadow: '0 12px 28px -4px rgba(15, 23, 42, 0.18)',
        color: dark ? '#f1f5f9' : '#0f172a',
      },
      labelStyle: { fontWeight: 700, marginBottom: 4, color: dark ? '#f8fafc' : '#0f172a' },
      itemStyle: { padding: '2px 0', color: dark ? '#cbd5e1' : '#334155' },
      cursor: { fill: dark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(79, 70, 229, 0.05)' },
    },
  }
}

export function Card({ title, subtitle, icon: Icon, action, children, className = '' }) {
  return (
    <section className={`card card-pad fade-up min-w-0 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
          <div className="flex min-w-0 items-start gap-3">
            {Icon && (
              <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-500/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20">
                <Icon size={18} />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="h-section">{title}</h3>
              {subtitle && <p className="sub mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ eyebrow, title, desc, right }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800 sm:flex-row sm:items-end">
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {desc && <p className="sub mt-2">{desc}</p>}
      </div>
      {right && <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div>}
    </div>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? <span className="chip-pos">Positif</span> : <span className="chip-neg">Negatif</span>

export const Loading = ({ text = 'Memuat data…' }) => (
  <div className="flex items-center justify-center gap-2.5 py-16 text-sm font-medium text-slate-500 dark:text-slate-400">
    <Loader2 className="animate-spin text-indigo-500" size={20} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
    <AlertTriangle size={18} className="shrink-0" />
    <span className="min-w-[200px] flex-1 leading-relaxed">{msg}</span>
    {onRetry && (
      <button className="btn-ghost !py-1.5 !px-3 text-xs" onClick={onRetry}>
        Coba lagi
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap text-xs tracking-tight text-amber-500" title={`Rating ${n} dari 5`}>
      {'★'.repeat(n)}
      <span className="text-slate-300 dark:text-slate-700">{'★'.repeat(5 - n)}</span>
    </span>
  )
}

export function Pager({ page, totalPages, total, onPage }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 pt-2 text-sm sm:flex-row">
      <span className="sub tabular-nums">
        Halaman <b className="text-slate-800 dark:text-slate-200">{page}</b> dari{' '}
        <b className="text-slate-800 dark:text-slate-200">{totalPages}</b> ·{' '}
        {total.toLocaleString('id-ID')} data
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <button className="btn-ghost !px-2.5 !py-1.5" disabled={page <= 1} onClick={() => onPage(1)} title="Halaman pertama">
          <ChevronsLeft size={16} />
        </button>
        <button className="btn-ghost !px-3 !py-1.5 text-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={15} /> Sebelumnya
        </button>
        <button className="btn-ghost !px-3 !py-1.5 text-xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={15} />
        </button>
        <button className="btn-ghost !px-2.5 !py-1.5" disabled={page >= totalPages} onClick={() => onPage(totalPages)} title="Halaman terakhir">
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  )
}
