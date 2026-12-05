import { useState, useRef, useEffect } from 'react'
import { X, Send, Sparkles, RotateCcw, ArrowRight, BookOpen } from 'lucide-react'
import { predict } from '../api'
import { num } from '../lib/format'
import { assetUrl, LabelChip } from './ui'
import Paimon3D from './Paimon3D'
import { askPaimonBrain } from '../lib/paimonBrain'

const QUICK_PROMPTS = [
  'Hasil akhir penelitian ini apa?',
  'Tunjukkan kode gabung_negasi di ipynb',
  'Kenapa training NB lebih lama dari KNN?',
  'Apa isi Tabel 4 & Tabel 7 di artikel?',
  'Uji: Game nya bagus bgt tapi gacha pelit',
  'Di luar riset: Apa itu algoritma SVM?',
  'Siapa penemu bahasa Python?',
]

const PAIMON_LINES = [
  'Halo Traveler! ✦',
  'Tanya Artikel & .ipynb!',
  'Bisa tanya umum juga! ✨',
  'Ehe~ klik Paimon!',
  'Naive Bayes 82,45%! ★',
]

// Clean lightweight formatter for **bold**, `inline code`, and ```python code blocks```
function FormattedMessage({ text }) {
  const blocks = String(text || '').split(/(```[\s\S]*?```)/g)
  return (
    <div className="space-y-2">
      {blocks.map((block, idx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const cleanCode = block.replace(/^```[a-z]*\n?/i, '').replace(/```$/, '').trim()
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-xl border border-[#DCE4F7] bg-[#1A2238] p-2.5 font-mono text-[10.5px] leading-relaxed text-[#E6EEFF]"
            >
              <code>{cleanCode}</code>
            </pre>
          )
        }
        if (!block.trim()) return null

        const tokens = block.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
        return (
          <p key={idx} className="whitespace-pre-line">
            {tokens.map((tok, i) => {
              if (tok.startsWith('**') && tok.endsWith('**')) {
                return (
                  <strong key={i} className="font-bold text-[#1E2B58]">
                    {tok.slice(2, -2)}
                  </strong>
                )
              }
              if (tok.startsWith('`') && tok.endsWith('`')) {
                return (
                  <code
                    key={i}
                    className="rounded bg-[#EEF2FF] px-1 py-0.5 font-mono text-[11px] font-semibold text-[#3B4BA8]"
                  >
                    {tok.slice(1, -1)}
                  </code>
                )
              }
              return <span key={i}>{tok}</span>
            })}
          </p>
        )
      })}
    </div>
  )
}

export default function PaimonBot({ summary, go, open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text:
        'Halo Traveler! ✦ Aku **Paimon AI**.\n' +
        '• Tanya **soal penelitian** → kujawab akurat dari **Artikel JDMSI** & **Notebook `.ipynb`**!\n' +
        '• Tanya **di luar penelitian** → sains, matematika, teori AI, sejarah, hingga lore Genshin siap kujawab!\n' +
        '• Ketik `uji: <ulasan>` untuk klasifikasi sentimen live!',
      source: 'Artikel JDMSI + Notebook .ipynb + Pengetahuan Umum',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [lineIdx, setLineIdx] = useState(0)
  const [paimonHover, setPaimonHover] = useState(false)
  const [lastChunkId, setLastChunkId] = useState(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (open) return
    const timer = setInterval(() => {
      setLineIdx((i) => (i + 1) % PAIMON_LINES.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [open])

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, typing, open])

  const send = async (override) => {
    const text = (typeof override === 'string' ? override : input).trim()
    if (!text || typing) return
    setInput('')

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    setTyping(true)

    try {
      const testMatch = text.match(/^(?:uji|tes|test|prediksi|analisis\s+kalimat|klasifikasikan)\s*[:\-]\s*(.+)$/i)
      if (testMatch && testMatch[1].trim()) {
        const sample = testMatch[1].trim()
        const res = await predict(sample)
        const negs = res.preprocessing.teks_model_negasi
          .split(/\s+/)
          .filter((w) => w.startsWith('neg_'))
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: `Hasil klasifikasi live menggunakan pipeline \`Sentimen_Genshin_NB_vs_KNN.ipynb\`:`,
            source: 'Engine ML In-Browser (MultinomialNB & Cosine KNN K=9)',
            prediction: {
              sample,
              nb: res.naive_bayes,
              knn: res.knn,
              agree: res.agree,
              negs,
            },
            action: { label: 'Lihat Detail 7 Tahap di Playground', page: 'playground' },
          },
        ])
      } else {
        const reply = await askPaimonBrain(text, summary, { lastChunkId })
        if (reply.chunkId) setLastChunkId(reply.chunkId)
        setMessages((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, role: 'bot', ...reply },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: 'Ups, terjadi kendala jaringan sesaat. Coba kirim ulang pertanyaanmu ya Traveler!',
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const resetChat = () => {
    setLastChunkId(null)
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'bot',
        text: 'Obrolan sudah di-reset! ✦ Silakan tanya apa saja — baik dari **Artikel JDMSI & file `.ipynb`** maupun **pertanyaan umum di luar penelitian**!',
        source: 'Paimon AI · Siap Menjawab',
      },
    ])
  }

  return (
    <>
      {/* Real-Time 3D WebGL Rigged Paimon */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          onMouseEnter={() => setPaimonHover(true)}
          onMouseLeave={() => setPaimonHover(false)}
          className="group fixed bottom-20 right-2 z-50 flex flex-col items-center focus:outline-none sm:bottom-24 sm:right-5"
          aria-label="Buka Chatbot Paimon 3D"
          title="Klik Paimon 3D untuk bertanya!"
        >
          <span
            key={lineIdx}
            className="bubble-pop relative -mb-2 z-10 rounded-full border-2 border-[#7C8CF8]/60 bg-[#FFFDF8]/95 px-3 py-1 font-genshin text-[11px] font-bold text-[#2D45B8] shadow-[0_6px_16px_rgba(91,80,230,0.16)] transition-transform group-hover:scale-105"
          >
            {PAIMON_LINES[lineIdx]}
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#7C8CF8]/60 bg-[#FFFDF8]" />
          </span>

          <div className="relative flex items-center justify-center">
            <span
              className="paimon-halo pointer-events-none absolute h-28 w-28 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(circle, rgba(99,138,247,0.34) 0%, rgba(167,139,250,0.26) 52%, transparent 74%)',
              }}
            />
            <Paimon3D size={168} hovered={paimonHover} className="relative z-10" />
          </div>

          <span className="paimon-shadow -mt-3 h-2.5 w-16 rounded-full bg-[#3B4BA8]/25 blur-[3px]" />
        </button>
      )}

      {/* HoYoFEST Sketchbook Chat Window */}
      {open && (
        <div className="fade-up fixed bottom-4 right-4 z-50 flex h-[560px] max-h-[84vh] w-[390px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[28px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-[0_12px_0_-4px_#E2C6A5,0_24px_50px_rgba(74,52,35,0.32)]">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#E6CEAE] bg-gradient-to-r from-[#E2F7FC] via-[#FFF6DC] to-[#E7FBE8] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src={assetUrl('images/paimon-float.png')}
                  alt="Paimon"
                  className="h-10 w-10 rounded-full border-2 border-[#D9A73E] bg-[#FFF8EB] object-contain p-0.5"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#26A68A]" />
              </div>
              <div>
                <p className="font-genshin flex items-center gap-1 text-sm font-bold text-[#2450C8]">
                  Paimon Smart AI <Sparkles size={13} className="text-[#E5A726]" />
                </p>
                <p className="text-[10.5px] font-medium text-[#5B678A]">
                  Artikel JDMSI · Notebook .ipynb · Pengetahuan Umum
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={resetChat}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#DEC4A3] bg-white text-[#7B614C] hover:text-[#2450C8]"
                title="Reset obrolan"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#DEC4A3] bg-white text-[#7B614C] hover:text-[#2450C8]"
                title="Tutup"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FFFBF2] p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-br-md border-2 border-[#D9A73E] bg-[#FFF2BE] font-semibold text-[#5B381B]'
                      : 'rounded-bl-md border-2 border-[#E6CEAE] bg-white text-[#2E385C]'
                  }`}
                >
                  {m.role === 'user' ? (
                    <p className="whitespace-pre-line">{m.text}</p>
                  ) : (
                    <FormattedMessage text={m.text} />
                  )}

                  {m.prediction && (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-[#EAD6BB] bg-[#FFF8EB] p-2.5">
                      <p className="line-clamp-2 italic text-[11px] text-[#7B614C]">
                        &ldquo;{m.prediction.sample}&rdquo;
                      </p>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#117A63]">Naive Bayes:</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.nb.label} />
                          <span className="font-mono font-bold">
                            {num(Math.max(m.prediction.nb.prob_positif, m.prediction.nb.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#5B47C7]">KNN (K=9):</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.knn.label} />
                          <span className="font-mono font-bold">
                            {num(Math.max(m.prediction.knn.prob_positif, m.prediction.knn.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      {m.prediction.negs.length > 0 && (
                        <p className="font-mono text-[10px] font-bold text-[#B93838]">
                          Token negasi: {m.prediction.negs.join(', ')}
                        </p>
                      )}
                    </div>
                  )}

                  {m.source && (
                    <p className="mt-2 flex items-center gap-1 border-t border-[#EFE4D2] pt-1.5 text-[10px] font-semibold text-[#647096]">
                      <BookOpen size={11} className="shrink-0 text-[#5B50E6]" />
                      <span>{m.source}</span>
                    </p>
                  )}

                  {m.action && (
                    <button
                      onClick={() => {
                        go(m.action.page)
                        setOpen(false)
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#E3BE5B] bg-[#FFF4C8] px-3 py-1 text-[11px] font-bold text-[#7A4B1B] hover:bg-[#FCE489]"
                    >
                      {m.action.label} <ArrowRight size={11} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border-2 border-[#E6CEAE] bg-white px-3.5 py-2 text-xs text-[#5B678A]">
                  Paimon sedang mencari jawaban… ✦
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EFE0CA] bg-[#FFF8EB] px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="shrink-0 rounded-full border border-[#DEC4A3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#39456E] hover:border-[#5B50E6] hover:text-[#2450C8]"
              >
                {q.length > 32 ? `${q.slice(0, 32)}…` : q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="flex items-center gap-2 border-t-2 border-[#E6CEAE] bg-[#FFFDF8] p-3"
          >
            <input
              className="input-soft !rounded-full !py-2 !text-xs"
              placeholder="Tanya artikel/.ipynb atau topik bebas apa saja…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="btn-ink !h-9 !w-9 shrink-0 !p-0"
              aria-label="Kirim pesan"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
