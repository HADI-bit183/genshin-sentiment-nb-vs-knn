import { useEffect, useState, useCallback } from 'react'
import { X, ArrowUpRight } from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox, VisionStar, assetUrl } from './components/ui'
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

const AUTHOR_AVATARS = [
  'images/char-anemo.jpg',
  'images/char-electro.jpg',
  'images/char-pyro.jpg',
  'images/char-guide.jpg',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up w-full max-w-xl overflow-hidden rounded-[28px] border border-[#D3BC8E]/35 bg-[#12192B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hero-aurora flex items-start justify-between gap-3 border-b border-[#D3BC8E]/25 px-7 py-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D3BC8E]/40 bg-[#0B101D]/80 px-3 py-1 text-[11px] font-semibold text-[#F0DCAC]">
              <VisionStar className="h-3 w-3 text-[#D3BC8E]" />
              Party Peneliti · Universitas Teknokrat Indonesia
            </span>
            <h3 className="font-genshin mt-3 text-lg font-bold leading-snug text-[#F5EFE6]">
              {P.meta.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#D3BC8E]/30 bg-[#0B101D]/80 text-[#F5EFE6] hover:border-[#D3BC8E]"
            aria-label="Tutup"
          >
            <X size={15} />
          </button>
        </div>

        <div className="space-y-4 p-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {P.meta.authors.map((a, idx) => (
              <div
                key={a}
                className="flex items-center gap-3 rounded-2xl border border-[#D3BC8E]/20 bg-[#182136] p-3.5"
              >
                <img
                  src={assetUrl(AUTHOR_AVATARS[idx % AUTHOR_AVATARS.length])}
                  alt={a}
                  className="h-10 w-10 shrink-0 rounded-full border border-[#D3BC8E]/50 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#F5EFE6]">{a}</p>
                  <p className="text-[11px] text-[#9AA6C0]">S1 Informatika · FTIK</p>
                </div>
              </div>
            ))}
          </div>
          <p className="rounded-2xl border border-[#D3BC8E]/20 bg-[#0F1627] p-4 text-xs leading-relaxed text-[#B6C0D6]">
            <b className="text-[#F0DCAC]">Afiliasi:</b> {P.meta.institution}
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
    <ThemeCtx.Provider value={{ dark: true }}>
      <div className="flex min-h-screen flex-col text-[#F5EFE6]">
        {/* Official Genshin-Style Starry Gold Top Navbar */}
        <header className="sticky top-0 z-40 border-b border-[#D3BC8E]/25 bg-[#0B101D]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => go('overview')}
              className="flex shrink-0 items-center gap-2.5 text-left"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border border-[#D3BC8E]/50 bg-[#182136] text-[#F0DCAC] shadow-[0_0_16px_rgba(211,188,142,0.28)]">
                <VisionStar className="h-4 w-4" />
              </span>
              <span className="font-genshin text-base font-bold tracking-widest text-[#F5EFE6] sm:text-lg">
                GENSHIN<span className="text-[#D3BC8E]">.ML</span>
              </span>
            </button>

            <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto sm:gap-1.5">
              {NAV.map((n) => {
                const active = n.id === current.id
                return (
                  <button
                    key={n.id}
                    onClick={() => go(n.id)}
                    className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-[13px] ${
                      active
                        ? 'border border-[#D3BC8E]/55 bg-[#D3BC8E]/15 text-[#F0DCAC] shadow-[0_0_14px_rgba(211,188,142,0.18)]'
                        : 'text-[#9AA6C0] hover:text-[#F5EFE6]'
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
                ✦ Uji Live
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

        {/* Teyvat Celestial Footer */}
        <footer className="mt-20 border-t border-[#D3BC8E]/20 bg-[#090D18]/95 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-3.5">
                <img
                  src={assetUrl('images/char-guide.jpg')}
                  alt="Teyvat Guide"
                  className="h-12 w-12 shrink-0 rounded-2xl border border-[#D3BC8E]/40 object-cover"
                />
                <div>
                  <p className="font-genshin flex items-center gap-2 text-base font-bold tracking-widest text-[#F5EFE6]">
                    GENSHIN<span className="text-[#D3BC8E]">.ML</span>
                  </p>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#9AA6C0]">
                    Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact — Hadi Priono, Muhammad Ba&apos;asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani.
                  </p>
                </div>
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
