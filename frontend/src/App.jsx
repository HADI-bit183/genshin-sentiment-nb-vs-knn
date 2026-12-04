import { useEffect, useState, useCallback } from 'react'
import {
  LayoutDashboard, GitBranch, BarChart3, Scale, Database, FlaskConical,
  Menu, X, Moon, Sun, Users, PanelLeftClose, PanelLeftOpen,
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
  { id: 'overview', label: 'Ringkasan Riset', icon: LayoutDashboard, el: Overview },
  { id: 'method', label: 'Metodologi & Pipeline', icon: GitBranch, el: Methodology },
  { id: 'eda', label: 'Eksplorasi & Validasi', icon: BarChart3, el: EDA },
  { id: 'compare', label: 'Komparasi Model', icon: Scale, el: Comparison },
  { id: 'explorer', label: 'Korpus & 195 Galat', icon: Database, el: Explorer },
  { id: 'playground', label: 'Uji Sentimen Live', icon: FlaskConical, el: Playground },
]

function AuthorsModal({ open, onClose, summary }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])

  if (!open || !summary) return null
  const P = summary.paper

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="box fade-in w-full max-w-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Identitas Penelitian
            </p>
            <h3 className="mt-1 text-base font-bold leading-snug text-zinc-900 dark:text-white">
              {P.meta.title}
            </h3>
          </div>
          <button onClick={onClose} className="btn-outline !p-1.5" aria-label="Tutup">
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {P.meta.authors.map((a, idx) => (
              <div
                key={a}
                className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-zinc-900 font-mono text-xs font-bold text-white dark:bg-teal-600">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-900 dark:text-white">{a}</p>
                  <p className="text-[11px] text-zinc-500">S1 Informatika · FTIK</p>
                </div>
              </div>
            ))}
          </div>

          <p className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
            <b>Institusi:</b> {P.meta.institution}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview')
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [authorsOpen, setAuthorsOpen] = useState(false)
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

  const current = NAV.find((n) => n.id === page) || NAV[0]
  const Page = current.el

  return (
    <ThemeCtx.Provider value={{ dark }}>
      <div className="min-h-screen lg:flex">
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Sidebar Navigasi Kiri Orisinal */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-200 bg-white transition-all duration-200 dark:border-zinc-800 dark:bg-[#12151B] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            collapsed ? 'lg:w-16' : 'lg:w-60'
          } w-64 ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}
        >
          <div className={`flex h-14 items-center border-b border-zinc-200 px-4 dark:border-zinc-800 ${collapsed ? 'lg:justify-center lg:px-2' : 'justify-between gap-2'}`}>
            <button onClick={() => go('overview')} className="flex min-w-0 items-center gap-2.5 text-left">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-teal-700 font-mono text-xs font-bold text-white">
                GI
              </span>
              <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
                <p className="truncate text-[13px] font-bold text-zinc-900 dark:text-white">Sentimen Genshin</p>
                <p className="truncate text-[10px] text-zinc-500">Naive Bayes vs KNN</p>
              </div>
            </button>
            <button onClick={() => setOpen(false)} className="text-zinc-500 lg:hidden" aria-label="Tutup">
              <X size={16} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4 scrollbar-thin">
            {NAV.map((n) => {
              const active = n.id === current.id
              return (
                <button
                  key={n.id}
                  onClick={() => go(n.id)}
                  title={collapsed ? n.label : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                    collapsed ? 'lg:justify-center lg:px-0' : ''
                  } ${
                    active
                      ? 'bg-zinc-900 font-semibold text-white dark:bg-teal-600'
                      : 'font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                  }`}
                >
                  <n.icon size={16} className="shrink-0" />
                  <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{n.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="space-y-1.5 border-t border-zinc-200 p-3 dark:border-zinc-800">
            <button
              onClick={() => setAuthorsOpen(true)}
              title={collapsed ? 'Tim Peneliti' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800/70 ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              <Users size={15} className="shrink-0" />
              <span className={collapsed ? 'lg:hidden' : ''}>Tim Peneliti</span>
            </button>
            <button
              onClick={() => setDark((d) => !d)}
              title={collapsed ? 'Ubah tema' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800/70 ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              {dark ? <Sun size={15} className="shrink-0" /> : <Moon size={15} className="shrink-0" />}
              <span className={collapsed ? 'lg:hidden' : ''}>{dark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>
            <div className={`flex items-center gap-2 px-2.5 pt-1 font-mono text-[10px] text-zinc-400 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
              <span className={`h-2 w-2 shrink-0 rounded-full ${summary ? 'bg-teal-600' : 'bg-amber-500'}`} />
              <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                {summary ? `${summary.dataset.rows.toLocaleString('id-ID')} ulasan` : 'Memuat…'}
              </span>
            </div>
          </div>
        </aside>

        {/* Area Konten Utama */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-sm dark:border-zinc-800 dark:bg-[#12151B]/90 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button onClick={() => setOpen(true)} className="btn-outline !p-1.5 lg:hidden" aria-label="Menu">
                <Menu size={16} />
              </button>
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="btn-outline hidden !p-1.5 lg:inline-flex"
                title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              >
                {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              </button>
              <span className="truncate text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                {current.label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline">
                Universitas Teknokrat Indonesia
              </span>
              {page !== 'playground' && (
                <button onClick={() => go('playground')} className="btn-primary !py-1.5 !px-3 text-xs">
                  Uji Sentimen
                </button>
              )}
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-6xl">
              {error && (
                <div className="mb-5">
                  <ErrorBox msg={error} onRetry={load} />
                </div>
              )}
              {!summary && !error && <Loading />}
              {summary && <Page key={current.id} summary={summary} go={go} onOpenAuthors={() => setAuthorsOpen(true)} />}

              <footer className="mt-12 flex flex-col justify-between gap-2 border-t border-zinc-200 pt-4 text-[11px] text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-400">
                <span>
                  Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani
                </span>
                <span>Program Studi Informatika · FTIK · Universitas Teknokrat Indonesia</span>
              </footer>
            </div>
          </main>
        </div>
      </div>

      <AuthorsModal open={authorsOpen} onClose={() => setAuthorsOpen(false)} summary={summary} />
    </ThemeCtx.Provider>
  )
}
