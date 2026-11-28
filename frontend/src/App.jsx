import { useEffect, useState, useCallback } from 'react'
import {
  LayoutDashboard, Workflow, BarChart3, Scale, Database, FlaskConical,
  Menu, X, Moon, Sun, GraduationCap, PanelLeftClose, PanelLeftOpen, Sparkles,
} from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox } from './components/ui'
import { getSummary, errMsg } from './api'
import Overview from './pages/Overview'
import Methodology from './pages/Methodology'
import EDA from './pages/EDA'
import Comparison from './pages/Comparison'
import Explorer from './pages/Explorer'
import Playground from './pages/Playground'

const NAV = [
  { id: 'overview', label: 'Ringkasan Riset', short: 'Ringkasan', icon: LayoutDashboard, el: Overview },
  { id: 'method', label: 'Metodologi & Pipeline', short: 'Metodologi', icon: Workflow, el: Methodology },
  { id: 'eda', label: 'EDA & Validasi', short: 'EDA', icon: BarChart3, el: EDA },
  { id: 'compare', label: 'Komparasi Model', short: 'Komparasi', icon: Scale, el: Comparison },
  { id: 'explorer', label: 'Data & Error Analysis', short: 'Dataset', icon: Database, el: Explorer },
  { id: 'playground', label: 'Live Playground', short: 'Playground', icon: FlaskConical, el: Playground },
]

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview')
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setError(null)
    getSummary().then(setSummary).catch((e) => setError(errMsg(e)))
  }, [])
  useEffect(load, [load])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const onHash = () => setPage(location.hash.slice(1) || 'overview')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id) => {
    location.hash = id
    setPage(id)
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const currentIdx = Math.max(0, NAV.findIndex((n) => n.id === page))
  const current = NAV[currentIdx]
  const Page = current.el

  return (
    <ThemeCtx.Provider value={{ dark }}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 lg:flex">
        {/* Mobile backdrop */}
        {open && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            collapsed ? 'lg:w-20' : 'lg:w-64'
          } w-72 ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}
        >
          {/* Brand */}
          <div className={`flex h-16 items-center border-b border-slate-100 px-4 dark:border-slate-800/80 ${collapsed ? 'lg:justify-center lg:px-2' : 'gap-3'}`}>
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-md shadow-indigo-500/25">
              <GraduationCap size={20} />
            </div>
            <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                Sentimen Genshin
              </p>
              <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Naive Bayes vs KNN
              </p>
            </div>
            <button
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav items */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-thin">
            <p className={`px-2.5 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Menu Penelitian
            </p>
            {NAV.map((n, i) => {
              const active = n.id === current.id
              return (
                <button
                  key={n.id}
                  onClick={() => go(n.id)}
                  title={collapsed ? `${i + 1}. ${n.label}` : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                    collapsed ? 'lg:justify-center lg:px-0' : ''
                  } ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25 dark:bg-indigo-500'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200'
                  }`}
                >
                  <n.icon
                    size={18}
                    className={`shrink-0 ${
                      active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                    }`}
                  />
                  <span className={`min-w-0 flex-1 truncate text-left ${collapsed ? 'lg:hidden' : ''}`}>
                    {n.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${collapsed ? 'lg:hidden' : ''} ${
                      active ? 'text-indigo-200' : 'text-slate-300 dark:text-slate-600'
                    }`}
                  >
                    0{i + 1}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="space-y-3 border-t border-slate-100 p-3.5 dark:border-slate-800/80">
            <div className={`flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  summary ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : error ? 'bg-rose-500' : 'animate-pulse bg-amber-400'
                }`}
              />
              <span className={`truncate font-medium text-slate-600 dark:text-slate-300 ${collapsed ? 'lg:hidden' : ''}`}>
                {summary
                  ? `${summary._mode === 'static' ? 'Mode Online' : 'API Aktif'} · ${summary.dataset.rows.toLocaleString('id-ID')} data`
                  : error
                    ? 'API Terputus'
                    : 'Menghubungkan…'}
              </span>
            </div>
            <p className={`px-1 text-[11px] leading-snug text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Program Studi Informatika · FTIK<br />
              Universitas Teknokrat Indonesia
            </p>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                className="btn-ghost !p-2 lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Buka navigasi"
              >
                <Menu size={18} />
              </button>
              <button
                className="btn-ghost hidden !p-2 lg:inline-flex"
                onClick={() => setCollapsed((c) => !c)}
                title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              >
                {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              </button>
              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="hidden text-xs font-bold tabular-nums text-indigo-600 dark:text-indigo-400 sm:inline">
                  0{currentIdx + 1} / 06
                </span>
                <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">·</span>
                <span className="truncate font-bold text-slate-800 dark:text-slate-100">{current.label}</span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {page !== 'playground' && (
                <button
                  onClick={() => go('playground')}
                  className="hidden items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/30 dark:hover:bg-indigo-500/25 sm:inline-flex"
                >
                  <Sparkles size={13} /> Uji Sentimen Live
                </button>
              )}
              <button
                onClick={() => setDark((d) => !d)}
                className="btn-ghost !px-3 !py-1.5 text-xs"
                aria-label="Ganti tema"
              >
                {dark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-slate-600" />}
                <span className="hidden sm:inline">{dark ? 'Terang' : 'Gelap'}</span>
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-7xl">
              {error && (
                <div className="mb-6">
                  <ErrorBox
                    msg={`${error} — Pastikan server backend aktif: uvicorn main:app --port 8000`}
                    onRetry={load}
                  />
                </div>
              )}
              {!summary && !error && <Loading text="Memuat data & metrik penelitian…" />}
              {summary && <Page key={current.id} summary={summary} go={go} />}

              <footer className="mt-14 border-t border-slate-200/80 pt-6 pb-4 text-center text-xs leading-relaxed text-slate-400 dark:border-slate-800">
                © {new Date().getFullYear()} Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani
                <span className="mx-1.5 hidden sm:inline">·</span>
                <br className="sm:hidden" />
                Program Studi Informatika, Fakultas Teknik dan Ilmu Komputer, Universitas Teknokrat Indonesia
              </footer>
            </div>
          </main>
        </div>
      </div>
    </ThemeCtx.Provider>
  )
}
