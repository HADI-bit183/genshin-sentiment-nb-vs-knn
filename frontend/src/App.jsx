import { useEffect, useState, useCallback } from 'react'
import { X, ArrowUpRight, Sparkles } from 'lucide-react'
import { ThemeCtx, Loading, ErrorBox, VisionStar, assetUrl } from './components/ui'
import PaimonBot from './components/PaimonBot'
import SplashIntro from './components/SplashIntro'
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
  { id: 'eda', label: 'EDA', el: EDA },
  { id: 'compare', label: 'Komparasi', el: Comparison },
  { id: 'explorer', label: 'Korpus', el: Explorer },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3423]/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up w-full max-w-xl overflow-hidden rounded-[28px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#E6CEAE] bg-gradient-to-r from-[#E4F8FD] via-[#FFF8E4] to-[#E8FBE8] px-7 py-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E3BE5B] bg-[#FFF4C8] px-3 py-1 text-[11px] font-bold text-[#7A4B1B]">
              <VisionStar className="h-3 w-3 text-[#D68B22]" />
              Tim Peneliti · Universitas Teknokrat Indonesia
            </span>
            <h3 className="font-genshin mt-3 text-lg font-bold leading-snug text-[#C86D2D]">
              {P.meta.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#D4B08A] bg-white text-[#6B4426] hover:bg-[#FFF5E0]"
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
                className="flex items-center gap-3 rounded-2xl border-2 border-[#E8D2B5] bg-[#FFF8EB] p-3.5"
              >
                <img
                  src={assetUrl(AUTHOR_AVATARS[idx % AUTHOR_AVATARS.length])}
                  alt={a}
                  className="h-11 w-11 shrink-0 rounded-full border-2 border-[#E3BE5B] object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#4A3423]">{a}</p>
                  <p className="text-[11px] text-[#7B614C]">S1 Informatika · FTIK</p>
                </div>
              </div>
            ))}
          </div>
          <p className="rounded-2xl border-2 border-[#E8D2B5] bg-[#FFF8EB] p-4 text-xs leading-relaxed text-[#6E533E]">
            <b className="text-[#C86D2D]">Afiliasi:</b> {P.meta.institution}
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
  const [chatOpen, setChatOpen] = useState(false)
  const [introKey, setIntroKey] = useState(1)
  const [showIntro, setShowIntro] = useState(true)

  const replayIntro = () => {
    setIntroKey((k) => k + 1)
    setShowIntro(true)
  }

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
      {showIntro && <SplashIntro key={introKey} onDone={() => setShowIntro(false)} />}
      <div className="flex min-h-screen flex-col text-[#4A3423]">
        {/* Bright Sunny HoYoFEST Top Navbar */}
        <header className="sticky top-0 z-40 border-b-2 border-[#E2C6A5] bg-[#FFFDF8]/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => go('overview')}
              className="flex shrink-0 items-center gap-2 text-left"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#D9A73E] bg-[#FFF3C2] text-[#D68B22] shadow-xs">
                <VisionStar className="h-3.5 w-3.5" />
              </span>
              <span className="font-genshin text-base font-bold tracking-tight text-[#C86D2D] sm:text-lg">
                GENSHIN<span className="text-[#28A98E]">FEST</span>
              </span>
            </button>

            <nav className="no-scrollbar flex items-center gap-0.5 overflow-x-auto rounded-full border border-[#E6CEAE] bg-[#FFF8EB]/90 p-1">
              {NAV.map((n) => {
                const active = n.id === current.id
                return (
                  <button
                    key={n.id}
                    onClick={() => go(n.id)}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all sm:px-3.5 sm:text-[13px] ${
                      active
                        ? 'bg-[#FCE489] text-[#5B381B] shadow-xs ring-1 ring-[#D9A73E]'
                        : 'text-[#7B614C] hover:bg-white/70 hover:text-[#C86D2D]'
                    }`}
                  >
                    {n.label}
                  </button>
                )
              })}
            </nav>

            <div className="hidden shrink-0 items-center gap-2 md:flex">
              <button
                onClick={replayIntro}
                className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#C79F79] bg-[#FFFDF8] text-[#D68B22] shadow-[0_3px_0_#E6CEAE] transition-all hover:bg-[#FFF5E0] active:translate-y-0.5 active:shadow-none"
                title="Putar ulang animasi pembuka"
                aria-label="Putar ulang animasi pembuka"
              >
                <Sparkles size={15} />
              </button>
              <button
                onClick={() => setAuthorsOpen(true)}
                className="btn-ink !py-2 !px-4 text-xs"
              >
                Tim Peneliti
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
            <div className="page-reveal mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              <Page key={current.id} summary={summary} go={go} onOpenAuthors={() => setAuthorsOpen(true)} />
            </div>
          )}
        </main>

        {/* Bright Sunny HoYoFEST Footer */}
        <footer className="mt-20 border-t-2 border-[#E2C6A5] bg-[#FFF8EB] py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-3.5">
                <img
                  src={assetUrl('images/char-guide.jpg')}
                  alt="Chibi Guide"
                  className="h-12 w-12 shrink-0 rounded-2xl border-2 border-[#E3BE5B] object-cover"
                />
                <div>
                  <p className="font-genshin text-base font-bold text-[#C86D2D]">
                    GENSHIN<span className="text-[#28A98E]">FEST</span> · Sentimen Analytics
                  </p>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#7B614C]">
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
        <PaimonBot summary={summary} go={go} open={chatOpen} setOpen={setChatOpen} />
      </div>
    </ThemeCtx.Provider>
  )
}
