import { useEffect, useState, useCallback } from 'react'
import {
  Compass, GitBranch, BarChart3, Scale, Database, Sparkles,
  GraduationCap, ShieldCheck, X, Users, Building2, CheckCircle2,
} from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox } from './components/ui'
import { getSummary, errMsg } from './api'
import { num } from './lib/format'
import Overview from './pages/Overview'
import Methodology from './pages/Methodology'
import EDA from './pages/EDA'
import Comparison from './pages/Comparison'
import Explorer from './pages/Explorer'
import Playground from './pages/Playground'

const TABS = [
  { id: 'overview', label: 'Ringkasan Riset', icon: Compass, el: Overview, fullBleedHero: true },
  { id: 'method', label: 'Metodologi & Pipeline', icon: GitBranch, el: Methodology },
  { id: 'eda', label: 'EDA & Validasi', icon: BarChart3, el: EDA },
  { id: 'compare', label: 'Komparasi & Statistik', icon: Scale, el: Comparison },
  { id: 'explorer', label: 'Korpus & 195 Galat', icon: Database, el: Explorer },
  { id: 'playground', label: 'Uji Sentimen Pintar', icon: Sparkles, el: Playground },
]

function BrandEmblem({ size = 34 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#0B1C30] text-white shadow-xs ring-1 ring-white/20"
    >
      <Sparkles size={Math.round(size * 0.52)} strokeWidth={2.2} className="text-cyan-200" />
    </div>
  )
}

function ResearchModal({ open, onClose, summary }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])

  if (!open || !summary) return null
  const P = summary.paper

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-navy/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-r from-[#0B1C30] via-[#063966] to-[#0284C7] p-6 text-white sm:p-7">
          <button
            onClick={onClose}
            className="absolute right-5 top-5 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-extrabold text-amber-200 ring-1 ring-amber-300/30">
            <GraduationCap size={13} /> Publikasi Penelitian Akademik
          </div>
          <h3 className="mt-3 pr-8 text-lg font-extrabold leading-snug sm:text-xl">
            {P.meta.title}
          </h3>
          <p className="mt-2 flex items-center gap-2 text-xs text-cyan-200">
            <Building2 size={14} className="shrink-0" /> {P.meta.institution}
          </p>
        </div>

        <div className="max-h-[60vh] space-y-5 overflow-y-auto p-6 scrollbar-thin sm:p-7">
          <div>
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ocean-muted">
              <Users size={14} className="text-brand" /> Tim Peneliti
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {P.meta.authors.map((a, idx) => (
                <div
                  key={a}
                  className="flex items-center gap-3 rounded-xl border border-ocean-outline/30 bg-surface-low p-3"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-xs font-extrabold text-white">
                    {a.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-ocean-navy">{a}</p>
                    <p className="text-[11px] text-ocean-muted">Penulis {idx + 1} · S1 Informatika</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ocean-outline/30 bg-surface-low p-4 text-xs leading-relaxed text-ocean-muted">
            <p className="mb-1.5 font-extrabold text-ocean-navy">Spesifikasi Replikasi &amp; Validitas Data</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                <span>Korpus bersih: <b>{num(summary.dataset.rows)} ulasan</b> (Latih 6.378 · Uji 1.595)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                <span>Model terbaik: <b>Multinomial Naive Bayes (82,45%)</b> vs KNN (76,68%)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                <span>Signifikansi statistik: <b>Uji McNemar Exact p &lt; 0,001</b> (177 vs 85)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-ocean-outline/30 px-6 py-4">
          <span className="text-xs font-bold text-brand-deep">
            Universitas Teknokrat Indonesia
          </span>
          <button onClick={onClose} className="btn-brand !py-2 !px-5 text-xs">
            Tutup Dialog
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview')
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const load = useCallback(() => {
    setError(null)
    getSummary().then(setSummary).catch((e) => setError(errMsg(e)))
  }, [])
  useEffect(load, [load])

  useEffect(() => {
    const onHash = () => setPage(location.hash.slice(1) || 'overview')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id) => {
    location.hash = id
    setPage(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const current = TABS.find((t) => t.id === page) || TABS[0]
  const Page = current.el

  return (
    <ThemeCtx.Provider value={{ dark: false }}>
      <div className="flex min-h-screen flex-col bg-surface-bg text-ocean-navy">
        {/* Sticky Frosted-Glass Top Navbar (Exact BeachFinder Architecture) */}
        <header className="sticky top-0 z-40 border-b border-ocean-outline/30 bg-white/90 shadow-xs backdrop-blur-md transition-all">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            {/* Left: Brand Identity */}
            <button
              onClick={() => go('overview')}
              className="flex shrink-0 items-center gap-2.5 text-left"
            >
              <BrandEmblem size={34} />
              <span className="text-lg font-extrabold tracking-tight text-ocean-navy">
                GenshinSense
              </span>
              <span className="rounded-md bg-brand-light px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-deep">
                ID
              </span>
            </button>

            {/* Center: Horizontal SPA Pill Tabs */}
            <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto py-0.5">
              {TABS.map((t) => {
                const active = t.id === current.id
                return (
                  <button
                    key={t.id}
                    onClick={() => go(t.id)}
                    className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs transition-all xl:px-3.5 xl:text-sm ${
                      active
                        ? 'bg-brand-light/80 font-bold text-brand-deep ring-1 ring-brand/30'
                        : 'font-semibold text-ocean-muted hover:bg-surface-low hover:text-ocean-navy'
                    }`}
                  >
                    <t.icon size={15} strokeWidth={active ? 2.3 : 1.9} className="shrink-0" />
                    <span>{t.label}</span>
                  </button>
                )
              })}
            </nav>

            {/* Right: Institutional / Author Portal Button */}
            <button
              onClick={() => setModalOpen(true)}
              className="hidden shrink-0 items-center gap-2 rounded-xl border border-ocean-outline/40 bg-surface-low px-3.5 py-2 text-xs font-bold text-ocean-navy transition-all hover:border-brand/40 hover:bg-surface-container md:flex xl:text-sm"
            >
              <GraduationCap size={16} className="text-brand-deep" />
              <span>Tim Peneliti</span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">
          {error && (
            <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
              <ErrorBox msg={error} onRetry={load} />
            </div>
          )}
          {!summary && !error && <Loading />}
          {summary && (
            current.fullBleedHero ? (
              <Page key={current.id} summary={summary} go={go} onOpenAuthors={() => setModalOpen(true)} />
            ) : (
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Page key={current.id} summary={summary} go={go} onOpenAuthors={() => setModalOpen(true)} />
              </div>
            )
          )}
        </main>

        {/* Full-Width Dark Navy Institutional Footer (Exact BeachFinder Style) */}
        <footer className="mt-16 bg-ocean-navy pb-8 pt-12 text-xs text-white/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {/* Col 1: Brand */}
              <div>
                <div className="flex items-center gap-3">
                  <BrandEmblem size={38} />
                  <div>
                    <p className="text-base font-extrabold text-white">GenshinSense</p>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-400">
                      INDONESIA
                    </p>
                  </div>
                </div>
                <p className="mt-3.5 leading-relaxed text-white/70">
                  Platform dashboard interaktif hasil penelitian komparasi algoritma Multinomial Naive Bayes dan K-Nearest Neighbors pada sentimen pemain gim Genshin Impact.
                </p>
                <p className="mt-3 text-[11px] text-white/50">
                  Official Research Dashboard • {summary ? `${num(summary.dataset.rows)} Ulasan Google Play` : 'Google Play Store'}
                </p>
              </div>

              {/* Col 2: Eksplorasi */}
              <div>
                <p className="mb-3.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  EKSPLORASI RISET
                </p>
                <ul className="space-y-2.5 text-white/70">
                  <li><button onClick={() => go('overview')} className="hover:text-white">Ringkasan Eksekutif &amp; KPI</button></li>
                  <li><button onClick={() => go('method')} className="hover:text-white">10 Tahap Metodologi &amp; Funnel</button></li>
                  <li><button onClick={() => go('eda')} className="hover:text-white">Eksplorasi Data &amp; Validasi Label</button></li>
                  <li><button onClick={() => go('explorer')} className="hover:text-white">Katalog 7.973 Ulasan Bersih</button></li>
                </ul>
              </div>

              {/* Col 3: Transparansi & Evaluasi */}
              <div>
                <p className="mb-3.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  EVALUASI &amp; VALIDASI
                </p>
                <ul className="space-y-2.5 text-white/70">
                  <li><button onClick={() => go('compare')} className="hover:text-white">Komparasi Metrik &amp; Confusion Matrix</button></li>
                  <li><button onClick={() => go('compare')} className="hover:text-white">Uji Signifikansi McNemar (p &lt; 0,001)</button></li>
                  <li><button onClick={() => go('playground')} className="hover:text-white">Mesin Inferensi Sentimen Live</button></li>
                  <li>
                    <button onClick={() => setModalOpen(true)} className="font-bold text-amber-400 hover:text-amber-300">
                      Profil Tim Peneliti &amp; Afiliasi
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 4: Pernyataan Resmi */}
              <div>
                <p className="mb-3.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  <ShieldCheck size={14} className="text-cyan-400" /> PERNYATAAN AKADEMIK
                </p>
                <p className="leading-relaxed text-white/70">
                  Seluruh angka statistik pada dashboard ini disinkronkan 100% dengan naskah penelitian oleh Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, dan Noni Fifit Wardani.
                </p>
              </div>
            </div>

            {/* Institutional Showcase Strip (Universitas Teknokrat Indonesia + AI Center) */}
            <div className="mt-10 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">
                    DIDUKUNG &amp; DIKEMBANGKAN DI LINGKUNGAN:
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-white">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-rose-600 text-[9px] font-extrabold text-white">
                      UTI
                    </span>
                    Universitas Teknokrat Indonesia
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-ocean-navy">
                    <span className="text-blue-700">AI</span>
                    <span className="h-3.5 w-0.5 bg-amber-500" />
                    <span>Prodi S1 Informatika · FTIK</span>
                  </span>
                </div>

                <span className="text-[11px] text-white/45">
                  Coastal Discovery Design System • Plus Jakarta Sans • React + FastAPI
                </span>
              </div>
            </div>
          </div>
        </footer>

        <ResearchModal open={modalOpen} onClose={() => setModalOpen(false)} summary={summary} />
      </div>
    </ThemeCtx.Provider>
  )
}
