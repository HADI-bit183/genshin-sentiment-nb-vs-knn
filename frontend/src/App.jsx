import { useEffect, useState, useCallback } from 'react'
import { Menu, X, Moon, Sun, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox } from './components/ui'
import { getSummary, errMsg } from './api'
import Overview from './pages/Overview'
import Methodology from './pages/Methodology'
import EDA from './pages/EDA'
import Comparison from './pages/Comparison'
import Explorer from './pages/Explorer'
import Playground from './pages/Playground'

const NAV = [
  { id: 'overview', sec: '§ 1', label: 'Abstrak & Ringkasan', el: Overview },
  { id: 'method', sec: '§ 2', label: 'Metodologi Eksperimen', el: Methodology },
  { id: 'eda', sec: '§ 3', label: 'Eksplorasi & Validasi Label', el: EDA },
  { id: 'compare', sec: '§ 4', label: 'Hasil & Uji Hipotesis', el: Comparison },
  { id: 'explorer', sec: '§ 5', label: 'Korpus & Analisis Galat', el: Explorer },
  { id: 'playground', sec: '§ 6', label: 'Simulasi Inferensi Model', el: Playground },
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
      <div className="min-h-screen lg:flex">
        {open && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Sidebar Daftar Isi Penelitian */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-300/90 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#11161e] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            collapsed ? 'lg:w-16' : 'lg:w-64'
          } w-72 ${open ? 'translate-x-0 shadow-xl' : '-translate-x-full'}`}
        >
          {/* Institutional Masthead */}
          <div className={`flex items-center border-b border-slate-200 px-4 py-4 dark:border-slate-800 ${collapsed ? 'lg:justify-center lg:px-2' : 'justify-between gap-2'}`}>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#1e4d8c] dark:text-blue-400">
                Dokumentasi Riset
              </p>
              <p className="mt-0.5 truncate font-serif text-sm font-bold text-slate-900 dark:text-slate-100">
                Universitas Teknokrat
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                S1 Informatika · FTIK
              </p>
            </div>
            {collapsed && (
              <span className="hidden font-serif text-sm font-bold text-[#1e4d8c] dark:text-blue-400 lg:inline">
                UTI
              </span>
            )}
            <button
              className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Tutup navigasi"
            >
              <X size={18} />
            </button>
          </div>

          {/* Daftar Isi */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-4 scrollbar-thin">
            <p className={`px-2.5 pb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Daftar Isi
            </p>
            <div className="space-y-0.5">
              {NAV.map((n) => {
                const active = n.id === current.id
                return (
                  <button
                    key={n.id}
                    onClick={() => go(n.id)}
                    title={collapsed ? `${n.sec} ${n.label}` : undefined}
                    className={`flex w-full items-baseline gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors ${
                      collapsed ? 'lg:justify-center lg:px-0' : ''
                    } ${
                      active
                        ? 'border-l-[3px] border-[#1e4d8c] bg-slate-100/90 font-semibold text-slate-900 dark:border-blue-400 dark:bg-slate-800/80 dark:text-white'
                        : 'text-slate-600 hover:bg-slate-100/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`shrink-0 font-mono text-xs ${
                        active ? 'font-bold text-[#1e4d8c] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {n.sec}
                    </span>
                    <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                      {n.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </nav>

          {/* Status Korpus */}
          <div className="border-t border-slate-200 p-3.5 text-xs dark:border-slate-800">
            <div className={`flex items-center gap-2 font-mono text-[11px] ${collapsed ? 'lg:justify-center' : ''}`}>
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  summary ? 'bg-teal-600 dark:bg-teal-400' : error ? 'bg-red-600' : 'bg-amber-500'
                }`}
              />
              <span className={`truncate text-slate-600 dark:text-slate-400 ${collapsed ? 'lg:hidden' : ''}`}>
                {summary
                  ? `N = ${summary.dataset.rows.toLocaleString('id-ID')} (${summary._mode === 'static' ? 'Arsip Statis' : 'Server Lokal'})`
                  : error
                    ? 'Tidak terhubung'
                    : 'Memuat…'}
              </span>
            </div>
            <p className={`mt-2 text-[11px] leading-snug text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Priono, Zaurdhan, Salma, &amp; Wardani
            </p>
          </div>
        </aside>

        {/* Area Naskah & Visualisasi */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Running Header Jurnal */}
          <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-slate-300/80 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-[#11161e]/95 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                className="btn-ghost !p-1.5 lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Buka daftar isi"
              >
                <Menu size={16} />
              </button>
              <button
                className="btn-ghost hidden !p-1.5 lg:inline-flex"
                onClick={() => setCollapsed((c) => !c)}
                title={collapsed ? 'Tampilkan daftar isi' : 'Sembunyikan daftar isi'}
              >
                {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              </button>
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                <b className="font-mono text-slate-700 dark:text-slate-300">{current.sec}</b>
                <span className="mx-1.5">·</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{current.label}</span>
                <span className="hidden md:inline"> — Komparasi Naive Bayes &amp; KNN pada Sentimen Genshin Impact</span>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setDark((d) => !d)}
                className="btn-ghost !px-2.5 !py-1 text-xs"
                aria-label="Ubah mode tampilan"
              >
                {dark ? <Sun size={14} /> : <Moon size={14} />}
                <span className="hidden sm:inline">{dark ? 'Mode Kertas' : 'Mode Gelap'}</span>
              </button>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <div className="mx-auto max-w-6xl">
              {error && (
                <div className="mb-6">
                  <ErrorBox msg={error} onRetry={load} />
                </div>
              )}
              {!summary && !error && <Loading />}
              {summary && <Page key={current.id} summary={summary} go={go} />}

              <footer className="mt-14 border-t border-slate-300/80 pt-5 pb-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <div className="flex flex-col justify-between gap-2 sm:flex-row">
                  <span>
                    <b>Sitasi:</b> Priono, H., Zaurdhan, M. B., Salma, U. K., &amp; Wardani, N. F. <i>Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact</i>.
                  </span>
                  <span className="shrink-0 font-mono text-[11px]">
                    Program Studi Informatika · Universitas Teknokrat Indonesia
                  </span>
                </div>
              </footer>
            </div>
          </main>
        </div>
      </div>
    </ThemeCtx.Provider>
  )
}
