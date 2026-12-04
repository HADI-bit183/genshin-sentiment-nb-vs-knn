import { useEffect, useState, useCallback } from 'react'
import { X, ArrowUpRight } from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox } from './components/ui'
import { getSummary, errMsg } from './api'
import Overview from './pages/Overview'
import Methodology from './pages/Methodology'
import EDA from './pages/EDA'
import Comparison from './pages/Comparison'
import Explorer from './pages/Explorer'
import Playground from './pages/Playground'

const NAV = [
  { id: 'overview', label: 'Beranda', el: Overview },
  { id: 'method', label: 'Metodologi', el: Methodology },
  { id: 'eda', label: 'EDA & Validasi', el: EDA },
  { id: 'compare', label: 'Komparasi', el: Comparison },
  { id: 'explorer', label: 'Korpus & Galat', el: Explorer },
  { id: 'playground', label: 'Uji Sentimen', el: Playground },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up w-full max-w-xl overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero-aurora flex items-start justify-between gap-3 border-b border-emerald-100 px-7 py-6">
          <div>
            <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-emerald-800 shadow-xs">
              Tim Peneliti · Universitas Teknokrat Indonesia
            </span>
            <h3 className="mt-3 text-lg font-bold leading-snug text-[#111111]">
              {P.meta.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#111111] shadow-xs hover:bg-gray-100"
            aria-label="Tutup"
          >
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4 p-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {P.meta.authors.map((a) => (
              <div key={a} className="flex items-center gap-3 rounded-2xl bg-[#F7F8F9] p-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#111111] text-xs font-bold text-white">
                  {a.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#111111]">{a}</p>
                  <p className="text-[11px] text-gray-500">S1 Informatika · FTIK</p>
                </div>
              </div>
            ))}
          </div>
          <p className="rounded-2xl bg-[#F7F8F9] p-4 text-xs leading-relaxed text-gray-600">
            <b>Afiliasi:</b> {P.meta.institution}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview')
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)
  const [authorsOpen, setAuthorsOpen] = useState(false)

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

  const current = NAV.find((n) => n.id === page) || NAV[0]
  const Page = current.el

  return (
    <ThemeCtx.Provider value={{ dark: false }}>
      <div className="flex min-h-screen flex-col bg-white text-[#111111]">
        {/* Top Clean Navbar (NO Left Sidebar — Matching Uploaded Reference) */}
        <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => go('overview')}
              className="shrink-0 text-lg font-extrabold tracking-tight text-[#111111]"
            >
              SENTIMEN<span className="text-emerald-500">.</span>
            </button>

            <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto sm:gap-2">
              {NAV.map((n) => {
                const active = n.id === current.id
                return (
                  <button
                    key={n.id}
                    onClick={() => go(n.id)}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                      active
                        ? 'bg-[#EEFDF6] font-bold text-[#111111]'
                        : 'text-gray-500 hover:text-[#111111]'
                    }`}
                  >
                    {n.label}
                  </button>
                )
              })}
            </nav>

            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <button
                onClick={() => setAuthorsOpen(true)}
                className="btn-white !py-2 !px-4 text-xs"
              >
                Tim Peneliti
              </button>
              <button
                onClick={() => go('playground')}
                className="btn-ink !py-2 !px-4 text-xs"
              >
                Uji Live
              </button>
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1">
          {error && (
            <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
              <ErrorBox msg={error} onRetry={load} />
            </div>
          )}
          {!summary && !error && <Loading />}
          {summary && (
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              <Page key={current.id} summary={summary} go={go} onOpenAuthors={() => setAuthorsOpen(true)} />
            </div>
          )}
        </main>

        {/* Clean Light Editorial Footer */}
        <footer className="mt-20 border-t border-gray-100 bg-[#F7F8F9] py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-base font-extrabold tracking-tight text-[#111111]">
                  SENTIMEN<span className="text-emerald-500">.</span>
                </p>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-gray-500">
                  Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact — Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setAuthorsOpen(true)} className="btn-white !py-2 !px-4 text-xs">
                  Afiliasi Universitas Teknokrat Indonesia <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </footer>

        <AuthorsModal open={authorsOpen} onClose={() => setAuthorsOpen(false)} summary={summary} />
      </div>
    </ThemeCtx.Provider>
  )
}
