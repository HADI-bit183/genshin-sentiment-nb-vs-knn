// Client for the Paimon AI endpoint (Vercel Function /api/chat, Gemini grounded on Artikel + .ipynb).
// Caches 503 ("ai_not_configured") for the current session so static/offline mode stays instantaneous.

const PROD_API = 'https://genshin-sentiment-nb-vs-knn.vercel.app/api/chat'

let serverDisabled = false

function endpoint() {
  if (typeof window !== 'undefined' && /vercel\.app$/.test(window.location.hostname)) return '/api/chat'
  return PROD_API
}

export class AIUnavailableError extends Error {}

export async function streamPaimonAI(history, onText, signal) {
  if (serverDisabled) throw new AIUnavailableError('disabled')

  let res
  try {
    res = await fetch(endpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
      signal,
    })
  } catch (e) {
    if (e?.name === 'AbortError') throw e
    throw new AIUnavailableError('network')
  }

  if (res.status === 503 || res.status === 404) {
    serverDisabled = true
    throw new AIUnavailableError(`status ${res.status}`)
  }
  if (!res.ok || !res.body) throw new AIUnavailableError(`status ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let full = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    full += decoder.decode(value, { stream: true })
    onText(full)
  }
  full += decoder.decode()
  if (!full.trim()) throw new AIUnavailableError('empty')
  onText(full)
  return full
}

const PAGE_LABELS = {
  overview: 'Buka Beranda',
  method: 'Buka Halaman Metodologi',
  eda: 'Buka Halaman EDA',
  compare: 'Buka Halaman Komparasi',
  explorer: 'Buka Korpus Ulasan',
  playground: 'Buka Uji Sentimen',
}

const SOURCE_LABELS = {
  riset: 'Paimon AI · Artikel JDMSI & Notebook .ipynb',
  umum: 'Paimon AI · Pengetahuan Umum (Di Luar Penelitian)',
  campuran: 'Paimon AI · Artikel/Notebook + Pengetahuan Umum',
}

export function parseAIText(raw) {
  const text = String(raw || '')
  const src = text.match(/\[\[sumber:(riset|umum|campuran)\]\]/i)
  const open = text.match(/\[\[buka:(overview|method|eda|compare|explorer|playground)\]\]/i)
  const clean = text
    .replace(/\[\[(sumber|buka):[^\]]*\]\]/gi, '')
    .replace(/\[\[[^\]]*$/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  const page = open?.[1]?.toLowerCase()
  return {
    text: clean,
    source: SOURCE_LABELS[src?.[1]?.toLowerCase()] || 'Paimon AI',
    action: page ? { label: PAGE_LABELS[page], page } : undefined,
  }
}
