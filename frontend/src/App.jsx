import { useEffect, useState, useCallback } from 'react'
import {
  LayoutGrid, GitBranch, PieChart, BarChart2, Database, MessageSquare,
  Menu, X, Moon, Sun, HelpCircle, Info, ChevronDown,
} from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox } from './components/ui'
import { getSummary, errMsg } from './api'
import Overview from './pages/Overview'
import Methodology from './pages/Methodology'
import EDA from './pages/EDA'
import Comparison from './pages/Comparison'
import Explorer from './pages/Explorer'
import Playground from './pages/Playground'

const GROUPS = [
  [
    { id: 'overview', label: 'Dashboard', title: 'Dashboard', icon: LayoutGrid, el: Overview },
    { id: 'method', label: 'Metodologi', title: 'Metodologi & Pipeline', icon: GitBranch, el: Methodology },
    { id: 'eda', label: 'EDA & Validasi', title: 'Eksplorasi Data & Validasi', icon: PieChart, el: EDA },
  ],
  [
    { id: 'compare', label: 'Komparasi Model', title: 'Komparasi Model & Statistik', icon: BarChart2, el: Comparison },
    { id: 'explorer', label: 'Korpus & Galat', title: 'Eksplorasi Korpus & Error Analysis', icon: Database, el: Explorer },
    { id: 'playground', label: 'Uji Sentimen', title: 'Live Sentiment Playground', icon: MessageSquare, el: Playground },
  ],
]

const ALL_NAV = GROUPS.flat()

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview')
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)
  const [showAuthorInfo, setShowAuthorInfo] = useState(false)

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

  const current = ALL_NAV.find((n) => n.id === page) || ALL_NAV[0]
  const Page = current.el

  return (
    <ThemeCtx.Provider value={{ dark }}>
      <div className="min-h-screen lg:flex">
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/25 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Minimalist Left Sidebar (exact reference style) */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#eceef2] bg-[#fafbfc] transition-all duration-200 dark:border-slate-800 dark:bg-[#11151d] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            collapsed ? 'lg:w-16' : 'lg:w-56'
          } w-60 ${open ? 'translate-x-0 shadow-xl' : '-translate-x-full'}`}
        >
          {/* Top Hamburger + Black Circle Monogram */}
          <div className={`flex h-16 items-center px-5 ${collapsed ? 'lg:justify-center lg:px-2' : 'gap-3.5'}`}>
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden text-[#6b7280] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white lg:inline-flex"
              aria-label="Ciutkan menu"
            >
              <Menu size={17} strokeWidth={1.75} />
            </button>
            <button
              onClick={() => go('overview')}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#111827] text-[11px] font-bold tracking-tighter text-white dark:bg-white dark:text-[#111827]"
              title="Sentimen Genshin Impact — Universitas Teknokrat Indonesia"
            >
              GI
            </button>
            <span className={`truncate text-xs font-semibold text-[#111827] dark:text-white ${collapsed ? 'lg:hidden' : ''}`}>
              Riset Sentimen
            </span>
            <button
              className="ml-auto text-[#6b7280] lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
            >
              <X size={17} />
            </button>
          </div>

          {/* Menu Groups */}
          <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3 scrollbar-thin">
            {GROUPS.map((grp, gi) => (
              <div key={gi} className="space-y-1">
                {grp.map((n) => {
                  const active = n.id === current.id
                  return (
                    <button
                      key={n.id}
                      onClick={() => go(n.id)}
                      title={collapsed ? n.label : undefined}
                      className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] transition-colors ${
                        collapsed ? 'lg:justify-center lg:px-0' : ''
                      } ${
                        active
                          ? 'bg-[#e6eefc] font-medium text-[#2554c7] dark:bg-blue-500/20 dark:text-blue-300'
                          : 'font-normal text-[#4b5563] hover:bg-slate-200/50 hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                      }`}
                    >
                      <n.icon
                        size={16}
                        strokeWidth={1.7}
                        className={`shrink-0 ${active ? 'text-[#2554c7] dark:text-blue-300' : 'text-[#6b7280] dark:text-slate-400'}`}
                      />
                      <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>{n.label}</span>
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>

          {/* Bottom Utility Links (like Help / Settings in reference) */}
          <div className="space-y-1 px-3 pb-5 pt-2">
            <button
              onClick={() => setDark((d) => !d)}
              title={collapsed ? 'Ubah tema' : undefined}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] text-[#4b5563] hover:bg-slate-200/50 hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200 ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              {dark ? <Sun size={16} strokeWidth={1.7} className="text-[#6b7280]" /> : <Moon size={16} strokeWidth={1.7} className="text-[#6b7280]" />}
              <span className={collapsed ? 'lg:hidden' : ''}>{dark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>

            <button
              onClick={() => setShowAuthorInfo((s) => !s)}
              title={collapsed ? 'Tim Peneliti' : undefined}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] text-[#4b5563] hover:bg-slate-200/50 hover:text-[#111827] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200 ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              <HelpCircle size={16} strokeWidth={1.7} className="text-[#6b7280]" />
              <span className={collapsed ? 'lg:hidden' : ''}>Info Penelitian</span>
            </button>

            <div
              className={`flex items-center gap-2.5 px-3 pt-2 text-[11px] text-[#9ca3af] ${
                collapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  summary ? 'bg-[#127488]' : error ? 'bg-[#eb5e55]' : 'bg-[#f5b841]'
                }`}
              />
              <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                {summary ? `${summary.dataset.rows.toLocaleString('id-ID')} ulasan aktif` : 'Memuat…'}
              </span>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Clean White Top Header (exact reference style) */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#eceef2] bg-white px-5 dark:border-slate-800 dark:bg-[#141922] sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                className="text-[#6b7280] hover:text-[#111827] lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Buka menu"
              >
                <Menu size={19} />
              </button>
              <h1 className="truncate text-xl font-semibold tracking-tight text-[#111827] dark:text-white sm:text-[22px]">
                {current.title}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                onClick={() => go(page === 'playground' ? 'compare' : 'playground')}
                className="btn-primary"
              >
                <span>{page === 'playground' ? 'Lihat Komparasi' : 'Uji Sentimen'}</span>
                <ChevronDown size={13} className="-rotate-90 opacity-80" />
              </button>
            </div>
          </header>

          {/* Optional Collapsible Research Info Banner */}
          {showAuthorInfo && summary && (
            <div className="border-b border-[#eceef2] bg-white px-5 py-4 text-xs dark:border-slate-800 dark:bg-[#141922] sm:px-8">
              <div className="mx-auto flex max-w-6xl items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-semibold text-[#111827] dark:text-white">
                    {summary.paper.meta.title}
                  </p>
                  <p className="text-[#4b5563] dark:text-slate-300">
                    Penulis: {summary.paper.meta.authors.join(', ')}
                  </p>
                  <p className="text-[#6b7280] dark:text-slate-400">
                    {summary.paper.meta.institution}
                  </p>
                </div>
                <button
                  onClick={() => setShowAuthorInfo(false)}
                  className="text-[#9ca3af] hover:text-[#111827] dark:hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Content Container */}
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-7">
            <div className="mx-auto max-w-6xl">
              {error && (
                <div className="mb-5">
                  <ErrorBox msg={error} onRetry={load} />
                </div>
              )}
              {!summary && !error && <Loading />}
              {summary && <Page key={current.id} summary={summary} go={go} />}

              <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-[#e5e7eb] pt-4 text-[11px] text-[#9ca3af] sm:flex-row dark:border-slate-800">
                <span>
                  Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani
                </span>
                <span>Program Studi Informatika · Universitas Teknokrat Indonesia</span>
              </footer>
            </div>
          </main>
        </div>
      </div>
    </ThemeCtx.Provider>
  )
}
