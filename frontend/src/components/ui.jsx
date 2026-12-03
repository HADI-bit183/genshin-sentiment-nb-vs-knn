import { createContext } from 'react'
import { Loader2, AlertTriangle, ChevronLeft, ChevronRight, Info, Waves } from 'lucide-react'

export const ThemeCtx = createContext({ dark: false })

export const useChartTheme = () => ({
  dark: false,
  nb: '#0284C7',
  knn: '#F59E0B',
  pos: '#10B981',
  neg: '#F43F5E',
  grid: '#E6ECF5',
  axis: '#3F4850',
  label: '#0B1C30',
  tooltip: {
    wrapperStyle: { zIndex: 40, outline: 'none' },
    contentStyle: {
      background: '#FFFFFF',
      border: '1px solid rgba(191, 199, 210, 0.5)',
      borderRadius: 14,
      fontSize: 12,
      padding: '10px 14px',
      boxShadow: '0 12px 28px -6px rgba(11, 28, 48, 0.14)',
      color: '#0B1C30',
    },
    labelStyle: { fontWeight: 800, marginBottom: 4, color: '#0B1C30' },
    itemStyle: { padding: '2px 0', fontWeight: 600, color: '#3F4850' },
    cursor: { fill: 'rgba(2, 132, 199, 0.06)' },
  },
})

/* Banner Gradien Gelap-Biru bergaya Tab 5 Telemetri BMKG BeachFinder */
export function GradientBanner({ badgeIcon: BadgeIcon, badgeText, title, desc }) {
  return (
    <div className="fade-up relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B1C30] via-[#063966] to-[#0284C7] p-7 text-white shadow-md sm:p-10">
      <div className="pointer-events-none absolute -right-6 bottom-0 opacity-15">
        <Waves size={190} strokeWidth={1.5} />
      </div>
      <div className="relative max-w-3xl">
        {badgeText && (
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-300 backdrop-blur-sm">
            {BadgeIcon && <BadgeIcon size={14} className="shrink-0" />}
            <span>{badgeText}</span>
          </div>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        {desc && (
          <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
            {desc}
          </p>
        )}
      </div>
    </div>
  )
}

/* Header Tengah bergaya Tab 3 Rekomendasi Pintar BeachFinder */
export function CenteredHeader({ pillIcon: PillIcon, pillText, title, desc }) {
  return (
    <div className="fade-up mx-auto mb-8 max-w-3xl text-center">
      {pillText && (
        <div className="eyebrow-pill mb-3">
          {PillIcon && <PillIcon size={14} className="shrink-0" />}
          <span>{pillText}</span>
        </div>
      )}
      <h1 className="text-2xl font-extrabold tracking-tight text-ocean-navy sm:text-4xl">
        {title}
      </h1>
      {desc && (
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ocean-muted sm:text-base">
          {desc}
        </p>
      )}
    </div>
  )
}

/* KPI Card berbingkai semantik 2px + status dot persis BeachFinder */
export function SemanticKpi({ label, value, sub, tone = 'emerald' }) {
  const tones = {
    emerald: {
      border: 'border-emerald-300',
      label: 'text-emerald-700',
      dot: 'bg-emerald-500',
    },
    sky: {
      border: 'border-sky-300',
      label: 'text-brand-deep',
      dot: 'bg-brand',
    },
    amber: {
      border: 'border-amber-300',
      label: 'text-amber-700',
      dot: 'bg-amber-500',
    },
    orange: {
      border: 'border-orange-300',
      label: 'text-orange-700',
      dot: 'bg-orange-500',
    },
    rose: {
      border: 'border-rose-200',
      label: 'text-rose-700',
      dot: 'bg-rose-500',
    },
  }
  const st = tones[tone] || tones.sky
  return (
    <div className={`fade-up rounded-2xl border-2 bg-white p-5 shadow-xs ${st.border}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-extrabold ${st.label}`}>{label}</span>
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.dot}`} />
      </div>
      <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-ocean-navy sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-ocean-muted">{sub}</p>
    </div>
  )
}

/* Kotak Pedoman / Catatan Metodologis bergaya SOP Advisory BeachFinder */
export function AdvisoryBox({ title, items }) {
  return (
    <div className="fade-up mb-8 flex items-start gap-3.5 rounded-2xl border border-ocean-outline/30 bg-surface-low p-5">
      <Info size={20} className="mt-0.5 shrink-0 text-brand" />
      <div className="min-w-0 text-xs leading-relaxed text-ocean-muted">
        <p className="mb-1.5 font-extrabold text-ocean-navy">{title}</p>
        <ol className="list-decimal space-y-1 pl-4">
          {items.map((it, idx) => (
            <li key={idx}>{it}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function SectionCard({ title, subtitle, right, children, className = '' }) {
  return (
    <section className={`card-coastal p-5 sm:p-6 fade-up min-w-0 ${className}`}>
      {(title || right) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-ocean-navy sm:text-lg">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs font-medium text-ocean-muted">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

export const LabelChip = ({ label }) =>
  label === 'positif' ? (
    <span className="chip-pos">● Positif</span>
  ) : (
    <span className="chip-neg">● Negatif</span>
  )

export const Loading = ({ text = 'Memuat data penelitian…' }) => (
  <div className="flex items-center justify-center gap-2.5 py-20 text-sm font-semibold text-ocean-muted">
    <Loader2 className="animate-spin text-brand" size={20} /> {text}
  </div>
)

export const ErrorBox = ({ msg, onRetry }) => (
  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
    <AlertTriangle size={18} className="shrink-0" />
    <span className="min-w-[200px] flex-1">{msg}</span>
    {onRetry && (
      <button className="btn-soft !py-1.5 !px-3 text-xs" onClick={onRetry}>
        Coba Lagi
      </button>
    )}
  </div>
)

export function Stars({ n }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-extrabold tabular-nums text-ocean-navy">
      <span className="text-amber-400">★</span>
      <span>{n}.0</span>
    </span>
  )
}

/* Pagination bulat-kotak persis BeachFinder */
export function Pager({ page, totalPages, total, unit = 'ulasan', onPage }) {
  const pages = []
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  for (let p = start; p <= end; p++) pages.push(p)

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-ocean-outline/30 pt-6 text-xs sm:flex-row">
      <span className="font-medium text-ocean-muted tabular-nums">
        Halaman <b className="font-extrabold text-ocean-navy">{page}</b> dari {totalPages} ({total.toLocaleString('id-ID')} {unit})
      </span>
      <div className="flex items-center gap-1.5">
        <button
          className="grid h-9 w-9 place-items-center rounded-xl border border-ocean-outline/30 bg-white text-ocean-navy transition hover:border-brand/40 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          aria-label="Sebelumnya"
        >
          <ChevronLeft size={15} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-bold tabular-nums transition ${
              p === page
                ? 'bg-brand text-white shadow-xs'
                : 'border border-ocean-outline/30 bg-white text-ocean-navy hover:border-brand/40'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          className="grid h-9 w-9 place-items-center rounded-xl border border-ocean-outline/30 bg-white text-ocean-navy transition hover:border-brand/40 disabled:opacity-40"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
          aria-label="Berikutnya"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
