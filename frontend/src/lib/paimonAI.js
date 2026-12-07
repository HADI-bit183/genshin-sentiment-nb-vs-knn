// Real Large Language Model (70B–397B) + Dual RAG (Artikel JDMSI + .ipynb + Live Wikipedia)
// Works 100% zero-config in-browser via CORS OpenAI-SSE (OVHcloud AI Endpoints) + /api/chat server fallback.

import { ARTICLE_PASSAGES, NOTEBOOK_CELLS } from './researchCorpus.js'
import { queryWikipediaSmart } from './wikiQA.js'

const OVH_ENDPOINT = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions'
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const PROD_API = 'https://genshin-sentiment-nb-vs-knn.vercel.app/api/chat'
export const USER_KEY_STORAGE = 'paimon_llm_api_key'

const OVH_MODELS = [
  'Meta-Llama-3_3-70B-Instruct',
  'Qwen2.5-VL-72B-Instruct',
  'Mistral-Small-3.2-24B-Instruct-2506',
  'gpt-oss-120b',
]

let modelCursor = 0
let ovhCooldownUntil = 0
let serverCooldownUntil = 0

export class AIUnavailableError extends Error {}

// ---------------------------------------------------------------------------
// 1. VERIFIED RESEARCH & INSTITUTION CHEAT-SHEET (ALWAYS IN CONTEXT)
// ---------------------------------------------------------------------------
const COMPACT_FACTS = `
### IDENTITAS PENELITIAN & KAMPUS
- Judul Artikel (Jurnal JDMSI): "Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact"
- Penulis & Email:
  1. Hadi Priono (hadi_priono@teknokrat.ac.id)
  2. Muhammad Ba'asith Zaurdhan (muhammad_ba'asith_zaurdhan@teknokrat.ac.id)
  3. Ukhvi Khilwa Salma (ukhvi_khilwa_salma@teknokrat.ac.id)
  4. Noni Fifit Wardani (noni_fifit_wardani@teknokrat.ac.id)
- Afiliasi: Program Studi Informatika, Fakultas Teknik dan Ilmu Komputer (FTIK), Universitas Teknokrat Indonesia (Jl. Zainal Abidin Pagar Alam No. 9–11, Labuhan Ratu, Kota Bandar Lampung, Lampung).
- Profil Singkat Universitas Teknokrat Indonesia (UTI / "Kampus Sang Juara"): Rektor saat ini adalah **Prof. Dr. H. M. Nasrullah Yusuf, S.E., M.B.A.**; Wakil Rektor adalah **Dr. H. Mahathir Muhammad, S.E., M.M.** Memiliki 3 fakultas: FTIK, FEB, dan FSIP.

### DATA, PREPROCESSING, & PELABELAN (TABEL 1–4; CELL 2–22)
- Sumber Data: Google Play Store (com.miHoYo.GenshinImpact), bahasa/negara 'id', Sort.NEWEST, pustaka google-play-scraper (TARGET_DATA=15000, MAX_MENTAH=20000, MIN_KATA=10, batch=200).
- Tabel 1 (5 Atribut Awal): reviewId, userName, at, content, score.
- Tabel 2 (Seleksi Data): 20.000 ulasan mentah -> 17.084 (hapus kosong & duplikat konten) -> 7.976 (filter > 10 kata, disimpan ke data_mentah_genshin.csv) -> **7.973 ulasan akhir** (2 kosong + 1 duplikat pasca-normalisasi dihapus, disimpan ke data_bersih_genshin.csv 8 kolom).
- 7 Tahap Preprocessing (Cell 9–10): (1) case folding, (2) regex hapus URL/angka/simbol & huruf berulang >=3, (3) tokenizing, (4) normalisasi kamus SLANG (82 entri), (5) stopword Sastrawi dikurangi 7 kata NEGASI {tidak, bukan, belum, jangan, tanpa, kurang, tak}, (6) stemming Sastrawi ber-cache (kata negasi tidak di-stem), (7) gabung_negasi ("tidak bagus" -> "neg_bagus").
- 2 Kolom Teks: teks_bersih (tanpa neg_, untuk EDA frekuensi kata) & teks_model (dengan neg_, untuk deduplikasi, TF-IDF, dan model).
- Pelabelan Utama (Cell 14): Hugging Face w11wo/indonesian-roberta-base-sentiment-classifier (max_length=128, batch_size=32). Aturan biner: p_pos >= p_neg -> positif, selain itu negatif (290 komentar condong netral dialihkan). Hasil akhir (N=7.973): **Negatif 4.945 (62%)**, **Positif 3.028 (38%)**.
- Pelabelan Pembanding Lexicon InSet (Cell 12): fajri91/InSet dikurangi 35 kata TOPIK netral game & ditambah 52 kata opini DOMAIN game (total 6.544 kata) -> negatif 4.603, positif 3.151, netral 219.
- Tabel 3 (Validasi vs Rating pada 7.324 ulasan; rating 1–2 negatif, 4–5 positif, rating 3 dikeluarkan karena ambigu):
  * IndoRoBERTa: kesepakatan **75,874%**, Cohen's Kappa **0,528** (crosstab: rating neg -> 2.961 neg / 306 pos; rating pos -> 1.461 neg / 2.596 pos).
  * Lexicon InSet: kesepakatan **64,678%**, Cohen's Kappa **0,307**.
- Tabel 4 (Top 10 Kata EDA, Cell 20):
  * Positif: game (2.516), nya (1.997), bagus (1.693), tidak (1.121), main (1.022), banget (850), karakter (660), seru (630), buat (602), sangat (600).
  * Negatif: tidak (3.484), game (2.679), nya (2.256), main (1.427), skip (1.100), kalau (999), buat (988), banget (940), aja (916), lama (911).

### PEMODELAN, GRIDSEARCHCV, & EVALUASI UJI (TABEL 5–7; CELL 24–34)
- Split Data (Cell 24): 80:20 stratified (random_state=42) -> **6.378 latih** & **1.595 uji** (989 negatif, 606 positif).
- Anti Data Leakage: TfidfVectorizer(min_df=2) + opsi SMOTE(random_state=42) dibungkus dalam imblearn.pipeline.Pipeline pada StratifiedKFold(n_splits=5), hanya di-fit pada fold latih.
- Tabel 5 (Hasil GridSearchCV 5-Fold, metrik f1_macro):
  * Multinomial Naive Bayes (16 kombinasi; alpha {0.01,0.1,0.5,1.0}): terbaik **ngram (1,2), SMOTE digunakan, alpha = 0,5** -> CV F1-macro **0,8263** (std 0,0055).
  * KNN (32 kombinasi; metric='cosine', algorithm='brute', K {3,5,7,9}, weights {uniform,distance}): terbaik **ngram (1,2), tanpa SMOTE, K = 9, weights = distance** -> CV F1-macro **0,7707** (std 0,0092).
- Tabel 6 (Evaluasi pada 1.595 Data Uji, Cell 29):
  * Naive Bayes: **Accuracy 82,45%**, **Precision macro 81,32%**, **Recall macro 81,63%**, **F1-score macro 81,46%**, Waktu training 0,7172 s (lebih lama krn menjalankan SMOTE), Waktu prediksi **0,0705 s** (~7,55x lebih cepat).
  * KNN (K=9): **Accuracy 76,68%**, **Precision macro 75,71%**, **Recall macro 73,68%**, **F1-score macro 74,34%**, Waktu training 0,3791 s, Waktu prediksi **0,5324 s**.
  * Selisih keunggulan NB: Accuracy **+5,77 poin persentase**, F1-macro **+7,12 poin persentase**.
- Confusion Matrix & Per Kelas (Gambar 4, Cell 29–30):
  * Naive Bayes: **TN=841, FP=148, FN=132, TP=474** | Kelas Negatif: P=0,86, R=0,85, F1=0,86 | Kelas Positif: P=0,76, **R=0,78**, F1=0,77.
  * KNN (K=9): **TN=852, FP=137, FN=235, TP=371** | Kelas Negatif: P=0,78, R=0,86, F1=0,82 | Kelas Positif: P=0,73, **R=0,61**, F1=0,67.
- Tabel 7 (Uji McNemar Exact & Galat, Cell 33–34):
  * Pasangan diskordan: **b = 177** (NB benar, KNN salah) vs **c = 85** (NB salah, KNN benar); scipy.stats.binomtest(85, 262, 0.5) -> tampil 0,0000 -> dilaporkan **p < 0,001** (< alpha 0,05, signifikan secara statistik).
  * Terdapat **195 ulasan** yang salah diprediksi oleh kedua model sekaligus (akibat bahasa tidak baku, singkatan kontekstual, sentimen campuran seperti ulasan Banyu Biru, negasi kompleks, dan sarkasme).
- Keterbatasan & Saran (Bab 4): Hanya ulasan Bahasa Indonesia Google Play Store, label otomatis tanpa verifikasi manusia, dan 2 kelas. Saran: perluas platform/waktu, libatkan anotator manusia, susun custom stopword ("nya", "aja", "kalau"), dan bandingkan dengan **SVM, Random Forest, atau Deep Learning**.
`.trim()

// ---------------------------------------------------------------------------
// 2. FAST IN-BROWSER BM25 RETRIEVAL OVER ARTICLE + NOTEBOOK CELLS
// ---------------------------------------------------------------------------
const STOP = new Set(
  'apa apakah siapa dimana kapan mengapa kenapa bagaimana gimana berapa yang dan atau di ke dari pada untuk dengan ini itu adalah dalam oleh tentang soal tolong coba jelaskan sebutkan nya bisa ada buat jadi kalau kalo'.split(
    ' '
  )
)

function tok(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
}

function retrieveResearchSnippets(userQuery) {
  const qTokens = [...new Set(tok(userQuery))]
  if (!qTokens.length) return ''

  // Check if user asks for a specific cell number
  const cellMentions = [...userQuery.matchAll(/\bcell\s*(\d{1,2})\b/gi)].map((m) => Number(m[1]))
  const wantsRefs = /referensi|daftar pustaka|pustaka|sitasi|\[\d+\]/i.test(userQuery)

  // Top 4 article passages
  const scoredPassages = ARTICLE_PASSAGES.map((p) => {
    const hay = `${p.section} ${p.text}`.toLowerCase()
    let score = 0
    for (const t of qTokens) {
      if (hay.includes(t)) score += t.length >= 5 ? 3 : 1.5
    }
    if (!wantsRefs && p.section === 'REFERENCES') score *= 0.3
    if (wantsRefs && p.section === 'REFERENCES') score += 4
    return { p, score }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  // Top 3 notebook cells (plus any explicitly mentioned cell)
  const scoredCells = NOTEBOOK_CELLS.map((c) => {
    const hay = `${c.source} ${c.output}`.toLowerCase()
    let score = cellMentions.includes(c.cell) ? 50 : 0
    for (const t of qTokens) {
      if (hay.includes(t)) score += t.length >= 5 ? 2.5 : 1.2
    }
    return { c, score }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  const parts = []
  if (scoredPassages.length) {
    parts.push(
      '### KUTIPAN ARTIKEL TERKAIT:\n' +
        scoredPassages.map(({ p }) => `[Hal. ${p.page} · ${p.section}] ${p.text}`).join('\n')
    )
  }
  if (scoredCells.length) {
    parts.push(
      '### CELL NOTEBOOK .IPYNB TERKAIT:\n' +
        scoredCells
          .map(
            ({ c }) =>
              `[Cell ${c.cell} · ${c.type}]\n${c.source}${c.output ? `\nOutput:\n${c.output.slice(0, 600)}` : ''}`
          )
          .join('\n\n')
    )
  }
  return parts.join('\n\n')
}

// ---------------------------------------------------------------------------
// 3. LIVE WIKIPEDIA SEARCH GROUNDING (ANTI-HALLUCINATION FOR WORLD FACTS)
// ---------------------------------------------------------------------------
async function fetchLiveWikiGrounding(userText) {
  if (
    /\b(tabel\s*[1-7]|gambar\s*[1-4]|cell\s*\d+|teks_bersih|teks_model|gabung_negasi|salah_dua|1595|7973|6378|7324)\b/i.test(
      userText
    )
  ) {
    return ''
  }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 1800)
  try {
    const hit = await queryWikipediaSmart(userText, ctrl.signal)
    return hit?.llmContext || ''
  } catch {
    return ''
  } finally {
    clearTimeout(timer)
  }
}

function buildSystemPrompt(dynamicResearch, wikiFacts) {
  return [
    `Kamu adalah **Paimon AI**, asisten cerdas berstandar akademik di website penelitian "Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact" (Universitas Teknokrat Indonesia).`,
    ``,
    `### PRINSIP MENJAWAB (WAJIB DIPATUHI):`,
    `1. **Pahami maksud pertanyaan dengan cerdas & tepat sasaran:** Jawab PERSIS apa yang ditanyakan pengguna. JANGAN PERNAH salah nyambung (contoh: jika ditanya "siapa rektor Universitas Teknokrat Indonesia", jawab rektornya yaitu Prof. Dr. H. M. Nasrullah Yusuf, S.E., M.B.A., BUKAN daftar penulis jurnal!).`,
    `2. **Jika ditanya tentang penelitian ini (metode, data, tabel, metrik, alasan, atau kode .ipynb):**`,
    `   - Gunakan HANYA angka, parameter, dan kode asli dari bagian REFERENSI RISET di bawah. Jangan pernah mengarang angka.`,
    `   - Akhiri dengan satu baris miring rujukan singkat, misal: _Rujukan: Artikel Bab 3.5 (Tabel 6); Notebook Cell 29._`,
    `3. **Jika ditanya topik UMUM di luar penelitian (tokoh, kampus, sains, sejarah, matematika, koding umum, teori algoritma lain, dll.):**`,
    `   - Jawab langsung dengan cerdas, akurat, dan informatif menggunakan pengetahuanmu + FAKTA ENSIKLOPEDIA di bawah (bila relevan). Jangan memaksakan mengaitkan ke penelitian Genshin Impact jika tidak ditanya.`,
    `4. **Format rapi & enak dibaca (TIDAK BERANTAKAN):**`,
    `   - Kalimat pertama langsung menjawab inti pertanyaan tanpa basa-basi.`,
    `   - Gunakan **teks tebal** untuk poin/angka kunci, daftar \`- \` untuk rincian, tabel Markdown \`| ... |\` untuk perbandingan >= 2 hal, dan blok \`\`\`python untuk kode.`,
    `   - Ringkas, padat, jelas (umumnya 1–3 paragraf pendek atau poin terstruktur), Bahasa Indonesia alami dan sopan.`,
    `5. **Tag metadata wajib di paling akhir baris terakhir:**`,
    `   - Tulis \`[[sumber:riset]]\` (jika soal riset ini), \`[[sumber:umum]]\` (jika di luar riset), atau \`[[sumber:campuran]]\`.`,
    `   - Opsional tambahkan \`[[buka:overview]]\`, \`[[buka:method]]\`, \`[[buka:eda]]\`, \`[[buka:compare]]\`, \`[[buka:explorer]]\`, atau \`[[buka:playground]]\` HANYA jika jawaban membahas halaman riset tersebut.`,
    ``,
    `=== REFERENSI RISET TERVERIFIKASI ===`,
    COMPACT_FACTS,
    dynamicResearch ? `\n${dynamicResearch}` : '',
    wikiFacts ? `\n=== FAKTA ENSIKLOPEDIA PENDUKUNG (GUNAKAN JIKA RELEVAN) ===\n${wikiFacts}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

// ---------------------------------------------------------------------------
// 4. DIRECT STREAMING FROM OVHCLOUD OPENAI-COMPATIBLE LLM POOL
// ---------------------------------------------------------------------------
async function streamDirectGeminiKey(apiKey, sysPrompt, history, onText, signal) {
  const contents = history.slice(-8).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 2500) }],
  }))
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(
    apiKey
  )}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sysPrompt }] },
      contents,
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
    }),
    signal,
  })
  if (!res.ok || !res.body) throw new AIUnavailableError(`gemini_${res.status}`)
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  let full = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    let nl
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim()
      buf = buf.slice(nl + 1)
      if (!line.startsWith('data:')) continue
      const payload = line.slice(5).trim()
      if (!payload || payload === '[DONE]') continue
      try {
        const evt = JSON.parse(payload)
        for (const p of evt?.candidates?.[0]?.content?.parts || []) {
          if (!p.thought && typeof p.text === 'string' && p.text) {
            full += p.text
            onText(full)
          }
        }
      } catch {}
    }
  }
  if (!full.trim()) throw new AIUnavailableError('gemini_empty')
  return full
}

async function streamOpenAICompatible(endpointUrl, apiKey, model, messages, onText, outerSignal) {
  const ctrl = new AbortController()
  const timeout = setTimeout(() => ctrl.abort(), 18000)
  const onAbort = () => ctrl.abort()
  outerSignal?.addEventListener('abort', onAbort)

  try {
    const headers = { 'Content-Type': 'application/json' }
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`

    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.2,
        max_tokens: 1800,
        messages,
      }),
      signal: ctrl.signal,
    })

    if (res.status === 429 && !apiKey) {
      ovhCooldownUntil = Date.now() + 90000
    }
    if (!res.ok || !res.body) {
      throw new AIUnavailableError(`llm_${model}_${res.status}`)
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let full = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let nl
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim()
        buffer = buffer.slice(nl + 1)
        if (!line.startsWith('data:')) continue
        const data = line.slice(5).trim()
        if (!data || data === '[DONE]') continue
        try {
          const parsed = JSON.parse(data)
          const delta = parsed?.choices?.[0]?.delta
          // Only append visible content (ignore internal reasoning tokens)
          if (typeof delta?.content === 'string' && delta.content.length > 0) {
            full += delta.content
            onText(full)
          }
        } catch {
          /* ignore partial chunk */
        }
      }
    }

    if (!full.trim()) throw new AIUnavailableError(`ovh_${model}_empty`)
    return full
  } finally {
    clearTimeout(timeout)
    outerSignal?.removeEventListener('abort', onAbort)
  }
}

// ---------------------------------------------------------------------------
// 5. SERVERLESS FALLBACK (/api/chat on Vercel)
// ---------------------------------------------------------------------------
function serverEndpoint() {
  if (typeof window !== 'undefined' && /vercel\.app$/.test(window.location.hostname)) return '/api/chat'
  return PROD_API
}

async function streamFromServer(history, onText, signal) {
  const res = await fetch(serverEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history }),
    signal,
  })
  if (!res.ok || !res.body) throw new AIUnavailableError(`server_${res.status}`)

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
  if (!full.trim()) throw new AIUnavailableError('server_empty')
  onText(full)
  return full
}

// ---------------------------------------------------------------------------
// 6. PUBLIC STREAMING ENTRYPOINT
// ---------------------------------------------------------------------------
export async function streamPaimonAI(history, onText, signal) {
  const lastUserMsg = [...history].reverse().find((m) => m.role === 'user')?.content || ''

  // Build grounded RAG + live Wikipedia context in < 1.5s
  const [dynamicResearch, wikiFacts] = await Promise.all([
    Promise.resolve(retrieveResearchSnippets(lastUserMsg)),
    fetchLiveWikiGrounding(lastUserMsg),
  ])

  const sysPrompt = buildSystemPrompt(dynamicResearch, wikiFacts)
  const llmMessages = [
    { role: 'system', content: sysPrompt },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 2500),
    })),
  ]

  // 0) Optional user API key stored in browser (Gemini AIza... or Groq gsk_...) -> unlimited high-speed LLM!
  const userKey =
    typeof window !== 'undefined' ? (window.localStorage?.getItem(USER_KEY_STORAGE) || '').trim() : ''
  if (userKey) {
    try {
      if (userKey.startsWith('gsk_')) {
        return await streamOpenAICompatible(GROQ_ENDPOINT, userKey, 'llama-3.3-70b-versatile', llmMessages, onText, signal)
      }
      return await streamDirectGeminiKey(userKey, sysPrompt, history, onText, signal)
    } catch (e) {
      if (e?.name === 'AbortError' && signal?.aborted) throw e
    }
  }

  // 1) Zero-config Direct CORS Flagship LLM (single clean call; respects 90s cooldown on 429)
  if (Date.now() >= ovhCooldownUntil) {
    const model = OVH_MODELS[modelCursor++ % OVH_MODELS.length]
    try {
      return await streamOpenAICompatible(OVH_ENDPOINT, '', model, llmMessages, onText, signal)
    } catch (e) {
      if (e?.name === 'AbortError' && signal?.aborted) throw e
    }
  }

  // 2) Fallback to Vercel /api/chat (uses Vercel server IP pool or GEMINI_API_KEY)
  if (Date.now() >= serverCooldownUntil) {
    try {
      return await streamFromServer(history, onText, signal)
    } catch (e) {
      serverCooldownUntil = Date.now() + 90000
      throw e
    }
  }

  throw new AIUnavailableError('cooldown')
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
  riset: 'Paimon AI (LLM) · Artikel JDMSI & Notebook .ipynb',
  umum: 'Paimon AI (LLM) · Pengetahuan Umum',
  campuran: 'Paimon AI (LLM) · Riset + Pengetahuan Umum',
}

export function parseAIText(raw) {
  const text = String(raw || '')
  const src = text.match(/\[\[sumber:(riset|umum|campuran)\]\]/i)
  const open = text.match(/\[\[buka:(overview|method|eda|compare|explorer|playground)\]\]/i)
  const clean = text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^<think>[\s\S]*$/gi, '')
    .replace(/\[\[(sumber|buka):[^\]]*\]\]/gi, '')
    .replace(/\[\[[^\]]*$/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  const page = open?.[1]?.toLowerCase()
  return {
    text: clean,
    source: SOURCE_LABELS[src?.[1]?.toLowerCase()] || 'Paimon AI (LLM)',
    action: page ? { label: PAGE_LABELS[page], page } : undefined,
  }
}
