import { useState, useRef, useEffect } from 'react'
import {
  X,
  Send,
  Sparkles,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  KeyRound,
} from 'lucide-react'
import { predict } from '../api'
import { num } from '../lib/format'
import { assetUrl, LabelChip } from './ui'
import Paimon3D from './Paimon3D'
import { askPaimonBrain } from '../lib/paimonBrain'
import { streamPaimonAI, parseAIText, USER_KEY_STORAGE } from '../lib/paimonAI'

const QUICK_PROMPTS = [
  'Siapa yang menang, Naive Bayes atau KNN?',
  'Kenapa waktu training NB lebih lama dari KNN?',
  'Berapa akurasi dan F1-score KNN vs NB?',
  'Tunjukkan kode gabung_negasi di ipynb',
  'Kenapa pakai IndoRoBERTa bukan rating bintang?',
  'Uji: Grafik keren banget tapi gacha ampas pelit',
  'Apa bedanya algoritma SVM dan Naive Bayes?',
]

const PAIMON_LINES = [
  'Halo Traveler! ✦',
  'Tanya Artikel & .ipynb!',
  'Bisa tanya umum juga! ✨',
  'Ehe~ klik Paimon!',
  'Naive Bayes 82,45%! ★',
]

function InlineRich({ text }) {
  // Tokenize **bold**, `code`, and _italic_ cleanly without nesting glitches
  const tokens = String(text || '').split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|_[^_\n]+_)/g)
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={i} className="font-bold text-[#1B2854]">
          {tok.slice(2, -2)}
        </strong>
      )
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={i}
          className="rounded-md border border-[#DCE4F7] bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#3344A8]"
        >
          {tok.slice(1, -1)}
        </code>
      )
    }
    if (tok.startsWith('_') && tok.endsWith('_') && tok.length > 2) {
      return (
        <em key={i} className="italic text-[#5B678A]">
          {tok.slice(1, -1)}
        </em>
      )
    }
    return <span key={i}>{tok}</span>
  })
}

function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="my-2 overflow-hidden rounded-xl border border-[#2D3A5E] bg-[#161E33] shadow-sm">
      <div className="flex items-center justify-between border-b border-[#283454] bg-[#1E2944] px-3 py-1.5 text-[10px] font-semibold text-[#B8C7EE]">
        <span className="font-mono uppercase tracking-wider">{lang || 'python'} · .ipynb</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#D8E3FF] hover:bg-white/10"
        >
          {copied ? <Check size={11} className="text-[#4ADE80]" /> : <Copy size={11} />}
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-[#EAF0FF]">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function parseTableBlock(lines) {
  const rows = lines
    .map((l) =>
      l
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim())
    )
    .filter((r) => r.length >= 2)
  if (rows.length < 2) return null
  const isSep = (r) => r.every((c) => /^:?-{2,}:?$/.test(c))
  const header = rows[0]
  const body = rows.slice(1).filter((r) => !isSep(r))
  if (!body.length) return null
  return { header, body }
}

// Structured Markdown renderer: tables, lists, blockquotes, headings, code blocks, paragraphs
function FormattedMessage({ text }) {
  const segments = String(text || '').split(/(```[\s\S]*?```)/g)

  return (
    <div className="space-y-2.5 text-[12.5px] leading-[1.62] text-[#283356]">
      {segments.map((seg, sIdx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const match = seg.match(/^```([a-z0-9_-]*)\n?([\s\S]*?)```$/i)
          const lang = match?.[1] || 'python'
          const code = (match?.[2] || seg.slice(3, -3)).trim()
          return <CodeBlock key={sIdx} code={code} lang={lang} />
        }

        const rawLines = seg.split('\n')
        const elements = []
        let i = 0

        while (i < rawLines.length) {
          const line = rawLines[i]
          const trimmed = line.trim()

          if (!trimmed) {
            i++
            continue
          }

          // 1. Markdown Table block
          if (trimmed.includes('|') && i + 1 < rawLines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(rawLines[i + 1])) {
            const tblLines = []
            while (i < rawLines.length && rawLines[i].trim().includes('|')) {
              tblLines.push(rawLines[i])
              i++
            }
            const tbl = parseTableBlock(tblLines)
            if (tbl) {
              elements.push(
                <div key={`tbl-${i}`} className="my-2 overflow-x-auto rounded-xl border border-[#D8E1F5] bg-white">
                  <table className="w-full border-collapse text-left text-[11.5px]">
                    <thead>
                      <tr className="border-b border-[#D8E1F5] bg-[#F1F5FF]">
                        {tbl.header.map((h, hi) => (
                          <th key={hi} className="px-2.5 py-2 font-bold text-[#253B8E]">
                            <InlineRich text={h} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2FA]">
                      {tbl.body.map((row, ri) => (
                        <tr key={ri} className="hover:bg-[#FAFBFD]">
                          {row.map((cell, ci) => (
                            <td key={ci} className="px-2.5 py-1.5 align-top text-[#2E385C]">
                              <InlineRich text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
              continue
            }
          }

          // 2. Blockquote (> ...)
          if (trimmed.startsWith('>')) {
            const qLines = []
            while (i < rawLines.length && rawLines[i].trim().startsWith('>')) {
              qLines.push(rawLines[i].trim().replace(/^>\s?/, ''))
              i++
            }
            elements.push(
              <blockquote
                key={`q-${i}`}
                className="rounded-r-xl border-l-[3px] border-[#5B50E6] bg-[#F4F6FF] px-3 py-2 text-[12px] text-[#33406B]"
              >
                <InlineRich text={qLines.join(' ')} />
              </blockquote>
            )
            continue
          }

          // 3. Unordered Bullet List (-, *, •)
          if (/^([-*•])\s+/.test(trimmed)) {
            const items = []
            while (i < rawLines.length && /^\s*([-*•])\s+/.test(rawLines[i])) {
              items.push(rawLines[i].trim().replace(/^[-*•]\s+/, ''))
              i++
            }
            elements.push(
              <ul key={`ul-${i}`} className="space-y-1.5 pl-0.5">
                {items.map((it, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F5CE5]" />
                    <span className="min-w-0 flex-1">
                      <InlineRich text={it} />
                    </span>
                  </li>
                ))}
              </ul>
            )
            continue
          }

          // 4. Ordered Numbered List (1. , 2. )
          if (/^\d+[.)]\s+/.test(trimmed)) {
            const items = []
            while (i < rawLines.length && /^\s*\d+[.)]\s+/.test(rawLines[i])) {
              const m = rawLines[i].trim().match(/^(\d+)[.)]\s+(.*)$/)
              if (m) items.push({ num: m[1], body: m[2] })
              i++
            }
            elements.push(
              <ol key={`ol-${i}`} className="space-y-1.5 pl-0.5">
                {items.map((it, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-4 min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] px-1 font-mono text-[10px] font-bold text-[#3546A8]">
                      {it.num}
                    </span>
                    <span className="min-w-0 flex-1">
                      <InlineRich text={it.body} />
                    </span>
                  </li>
                ))}
              </ol>
            )
            continue
          }

          // 5. Markdown Heading (### / ##)
          if (/^#{1,4}\s+/.test(trimmed)) {
            const hText = trimmed.replace(/^#{1,4}\s+/, '')
            i++
            elements.push(
              <p key={`h-${i}`} className="pt-1 font-genshin text-[13.5px] font-bold text-[#2450C8]">
                <InlineRich text={hText} />
              </p>
            )
            continue
          }

          // 6. Regular Paragraph (merge consecutive plain lines)
          const pLines = []
          while (
            i < rawLines.length &&
            rawLines[i].trim() &&
            !/^\s*([-*•]|\d+[.)]|>|#{1,4})\s+/.test(rawLines[i]) &&
            !(rawLines[i].includes('|') && i + 1 < rawLines.length && /^\s*\|?[\s:-]+\|/.test(rawLines[i + 1]))
          ) {
            pLines.push(rawLines[i].trim())
            i++
          }
          elements.push(
            <p key={`p-${i}`}>
              <InlineRich text={pLines.join(' ')} />
            </p>
          )
        }

        return <div key={sIdx} className="space-y-2">{elements}</div>
      })}
    </div>
  )
}

function extractLiveSentimentSample(text) {
  const explicit = text.match(/^(?:uji|tes|test|prediksi|analisis\s+kalimat|klasifikasikan|cek\s+sentimen)\s*[:\-]\s*(.+)$/i)
  if (explicit?.[1]?.trim()) return explicit[1].trim().replace(/^[""]|[""]$/g, '')
  const quoted = text.match(/(?:sentimen(?:\s+dari)?|prediksi\s+kalimat|klasifikasikan\s+kalimat)\s+[""']([^""']{5,})[""']/i)
  if (quoted?.[1]?.trim()) return quoted[1].trim()
  return null
}

export default function PaimonBot({ summary, go, open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text:
        'Halo! Aku **Paimon AI**, asisten riset interaktif website ini.\n\n' +
        '- **Tanya Penelitian:** Dijawab presisi & terstruktur langsung dari **Artikel JDMSI (Hal. 1–13)** dan **Notebook `.ipynb` (Cell 0–34)**.\n' +
        '- **Tanya Umum:** Bebas tanya konsep *Machine Learning*, pemrograman, matematika, sains, hingga topik umum di luar riset.\n' +
        '- **Uji Kalimat Live:** Ketik `uji: <kalimat ulasan>` untuk melihat prediksi Naive Bayes vs KNN.',
      source: 'Artikel JDMSI + Notebook .ipynb + Pengetahuan Umum',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [keyOpen, setKeyOpen] = useState(false)
  const [apiKeyDraft, setApiKeyDraft] = useState(() =>
    typeof window !== 'undefined' ? window.localStorage?.getItem(USER_KEY_STORAGE) || '' : ''
  )
  const [lineIdx, setLineIdx] = useState(0)
  const [paimonHover, setPaimonHover] = useState(false)
  const [lastContext, setLastContext] = useState({})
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
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setTyping(true)

    try {
      // 1. Direct In-Browser Sentiment Prediction if user wants to test a sentence
      const sample = extractLiveSentimentSample(text)
      if (sample) {
        const res = await predict(sample)
        const negs = res.preprocessing.teks_model_negasi
          .split(/\s+/)
          .filter((w) => w.startsWith('neg_'))
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: `Berikut hasil klasifikasi kalimat tersebut menggunakan model **MultinomialNB** & **Cosine KNN (K=9)** dari notebook:`,
            source: 'Engine ML In-Browser · Pipeline Sentimen_Genshin_NB_vs_KNN.ipynb',
            prediction: {
              sample,
              clean: res.preprocessing.teks_model_negasi,
              nb: res.naive_bayes,
              knn: res.knn,
              agree: res.agree,
              negs,
            },
            action: { label: 'Buka Analisis 7 Tahap di Uji Sentimen', page: 'playground' },
          },
        ])
        return
      }

      // 2. Try Real Streaming LLM (/api/chat) grounded on full Article + .ipynb first
      const apiHistory = nextHistory
        .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'bot'))
        .slice(-10)
        .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))

      const streamMsgId = `b-${Date.now()}`
      let streamedOk = false

      try {
        let addedBubble = false
        const finalRaw = await streamPaimonAI(apiHistory, (partialRaw) => {
          const parsed = parseAIText(partialRaw)
          if (!parsed.text) return
          if (!addedBubble) {
            addedBubble = true
            setTyping(false)
            setMessages((prev) => [
              ...prev,
              { id: streamMsgId, role: 'bot', ...parsed },
            ])
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === streamMsgId ? { ...m, ...parsed } : m))
            )
          }
        })
        const finalParsed = parseAIText(finalRaw)
        if (finalParsed.text) {
          streamedOk = true
          setMessages((prev) =>
            prev.map((m) => (m.id === streamMsgId ? { ...m, ...finalParsed } : m))
          )
        }
      } catch {
        streamedOk = false
      }

      if (streamedOk) return

      // 3. Smart Deterministic Grounded + General Knowledge Engine (instant & works 100% offline / static)
      const reply = await askPaimonBrain(text, summary, lastContext)
      setLastContext((prev) => ({
        lastChunkId: reply.chunkId || prev.lastChunkId || null,
        lastTopic: reply.topic || prev.lastTopic || null,
        lastQuestion: reply.isFollowUp ? prev.lastQuestion : text,
      }))
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, role: 'bot', ...reply },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: 'Maaf, terjadi gangguan sesaat saat memproses pertanyaanmu. Silakan kirim ulang ya!',
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const resetChat = () => {
    setLastContext({})
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'bot',
        text:
          'Obrolan telah di-reset! Silakan ajukan pertanyaan spesifik seputar **Artikel JDMSI & kode `.ipynb`**, maupun **pertanyaan bebas di luar penelitian**.',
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

      {/* HoYoFEST Clean Structured Chat Window */}
      {open && (
        <div
          className={`fade-up fixed bottom-4 right-4 z-50 flex flex-col overflow-hidden rounded-[28px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-[0_12px_0_-4px_#E2C6A5,0_24px_50px_rgba(74,52,35,0.32)] transition-all duration-200 ${
            expanded
              ? 'h-[82vh] w-[650px] max-w-[calc(100vw-2rem)]'
              : 'h-[590px] max-h-[85vh] w-[420px] max-w-[calc(100vw-2rem)]'
          }`}
        >
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#E6CEAE] bg-gradient-to-r from-[#E2F7FC] via-[#FFF6DC] to-[#E7FBE8] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src={assetUrl('paimon-icon.png')}
                  alt="Paimon"
                  className="h-10 w-10 rounded-2xl border-2 border-[#D9A73E] object-cover shadow-sm"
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
                onClick={() => setKeyOpen((v) => !v)}
                className={`grid h-8 w-8 place-items-center rounded-full border-2 bg-white transition-colors ${
                  apiKeyDraft.trim()
                    ? 'border-[#26A68A] text-[#117A63]'
                    : 'border-[#DEC4A3] text-[#7B614C] hover:text-[#2450C8]'
                }`}
                title="Pengaturan API Key Gemini / Groq (Opsional)"
              >
                <KeyRound size={13} />
              </button>
              <button
                onClick={() => setExpanded((v) => !v)}
                className="hidden h-8 w-8 place-items-center rounded-full border-2 border-[#DEC4A3] bg-white text-[#7B614C] hover:text-[#2450C8] sm:grid"
                title={expanded ? 'Perkecil jendela chat' : 'Perlebar jendela chat'}
              >
                {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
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

          {/* Optional Gemini / Groq API Key Drawer */}
          {keyOpen && (
            <div className="border-b-2 border-[#E6CEAE] bg-[#FFF8EB] px-4 py-3 text-[11px] text-[#4A3423]">
              <p className="font-bold text-[#2450C8]">
                Mode Turbo LLM Tanpa Batas (Opsional)
              </p>
              <p className="mt-0.5 leading-relaxed text-[#5B678A]">
                Tempel API Key gratis dari <b>Google AI Studio</b> (<code>AIza…</code>) atau <b>Groq</b> (<code>gsk_…</code>) agar tersimpan di browser Anda tanpa kuota antrean publik.
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <input
                  type="password"
                  value={apiKeyDraft}
                  onChange={(e) => setApiKeyDraft(e.target.value)}
                  placeholder="AIzaSy... atau gsk_..."
                  className="input-soft !rounded-xl !py-1.5 !px-2.5 !text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = apiKeyDraft.trim()
                    if (clean) window.localStorage?.setItem(USER_KEY_STORAGE, clean)
                    else window.localStorage?.removeItem(USER_KEY_STORAGE)
                    setKeyOpen(false)
                  }}
                  className="btn-ink !rounded-xl !px-3 !py-1.5 !text-[11px]"
                >
                  Simpan
                </button>
              </div>
            </div>
          )}

          {/* Messages List */}
          <div ref={listRef} className="flex-1 space-y-3.5 overflow-y-auto bg-[#FFFBF2] p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    m.role === 'user'
                      ? 'max-w-[85%] rounded-br-md border-2 border-[#D9A73E] bg-[#FFF2BE] text-xs font-semibold leading-relaxed text-[#5B381B]'
                      : 'max-w-[94%] rounded-bl-md border-2 border-[#E6CEAE] bg-white shadow-sm'
                  }`}
                >
                  {m.role === 'user' ? (
                    <p className="whitespace-pre-line">{m.text}</p>
                  ) : (
                    <FormattedMessage text={m.text} />
                  )}

                  {m.prediction && (
                    <div className="mt-3 space-y-2 rounded-xl border border-[#EAD6BB] bg-[#FFF8EB] p-3">
                      <p className="italic text-[11.5px] text-[#6B5039]">
                        &ldquo;{m.prediction.sample}&rdquo;
                      </p>
                      {m.prediction.clean && (
                        <p className="font-mono text-[10.5px] text-[#5B678A]">
                          Token model: <span className="font-semibold text-[#2E385C]">{m.prediction.clean || '(kosong)'}</span>
                        </p>
                      )}
                      <div className="flex items-center justify-between pt-0.5 text-[11.5px]">
                        <span className="font-bold text-[#117A63]">Naive Bayes:</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.nb.label} />
                          <span className="font-mono font-bold text-[#1E2B58]">
                            {num(Math.max(m.prediction.nb.prob_positif, m.prediction.nb.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="font-bold text-[#5B47C7]">KNN (K=9):</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.knn.label} />
                          <span className="font-mono font-bold text-[#1E2B58]">
                            {num(Math.max(m.prediction.knn.prob_positif, m.prediction.knn.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      {m.prediction.negs.length > 0 && (
                        <p className="font-mono text-[10.5px] font-bold text-[#B93838]">
                          Negasi terdeteksi: {m.prediction.negs.join(', ')}
                        </p>
                      )}
                    </div>
                  )}

                  {m.source && (
                    <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#EFE4D2] pt-2 text-[10.5px] font-semibold text-[#5C6891]">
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
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border-2 border-[#E6CEAE] bg-white px-4 py-2.5 text-xs font-medium text-[#5B678A]">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#5B50E6]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#2FAEEB] [animation-delay:120ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#E5A726] [animation-delay:240ms]" />
                  <span className="ml-1">Paimon sedang menyusun jawaban…</span>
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
                {q.length > 34 ? `${q.slice(0, 34)}…` : q}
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
              placeholder="Tanya soal artikel/.ipynb atau topik umum apa saja…"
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
