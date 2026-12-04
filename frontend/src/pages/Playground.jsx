import { useState } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { PageHero, Card, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num } from '../lib/format'

const SCENARIOS = [
  {
    id: 'pos',
    tag: 'Positif',
    title: 'Apresiasi Grafik & Musik',
    desc: 'Pujian terhadap open world, alur cerita, dan kualitas musik.',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    id: 'gacha',
    tag: 'Negatif',
    title: 'Keluhan Gacha & Skip Dialog',
    desc: 'Kritik ketiadaan skip dialog quest serta rate gacha.',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    id: 'neg',
    tag: 'Negasi',
    title: 'Negasi "Tidak Bagus"',
    desc: 'Uji pengikatan token negasi menjadi neg_bagus.',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    id: 'mix',
    tag: 'Campuran',
    title: 'Opini Sentimen Campuran',
    desc: 'Memuji grafik namun mengeluhkan ukuran memori dan lag.',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', '1. Teks Mentah', 'Teks ulasan asli pengguna'],
  ['case_folding', '2. Case Folding', 'Penyeragaman ke huruf kecil'],
  ['cleaned', '3. Regex Cleaning', 'Hapus URL, simbol, & huruf berulang'],
  ['normalized', '4. Normalisasi Slang', 'Substitusi kata tidak baku → baku'],
  ['stopword_removed', '5. Stopword Removal', 'Sastrawi (negasi dipertahankan)'],
  ['stemmed', '6. Stemming Sastrawi', 'Pengembalian ke kata dasar'],
  ['teks_model_negasi', '7. Penanganan Negasi', 'Konstruksi token neg_<kata>'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-gray-400">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return <p className="break-words text-xs sm:text-sm leading-relaxed text-gray-700 [overflow-wrap:anywhere]">{text}</p>
  }
  const prevSet = new Set((prev || '').split(/\s+/))
  return (
    <div className="flex flex-wrap gap-1.5">
      {text.split(/\s+/).map((w, i) => {
        const neg = w.startsWith('neg_')
        const changed = !prevSet.has(w) && stepKey !== 'cleaned'
        return (
          <span
            key={i}
            className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-xs ${
              neg
                ? 'bg-rose-600 font-bold text-white'
                : changed
                  ? 'bg-amber-100 font-semibold text-amber-900'
                  : 'bg-[#F7F8F9] text-gray-700'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function ResultCard({ title, tag, r, note, mint }) {
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100
  return (
    <div className={mint ? 'mint-card-glow rounded-3xl p-6 sm:p-7' : 'soft-card'}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className={tag === 'NB' ? 'chip-ink' : 'chip-amber'}>
            {tag === 'NB' ? 'Model Utama (MNB)' : 'Model Pembanding (KNN)'}
          </span>
          <h3 className="mt-2 text-lg font-bold text-[#111111]">{title}</h3>
        </div>
        <span className="font-mono text-xs text-gray-500">{num(r.inference_ms, 2)} ms</span>
      </div>

      <div className="mt-5 flex items-baseline justify-between rounded-2xl bg-white px-5 py-4 shadow-xs">
        <div>
          <p className="text-[11px] text-gray-500">Tingkat Keyakinan</p>
          <p className="mt-0.5 font-mono text-3xl font-bold text-[#111111]">{num(conf, 1)}%</p>
        </div>
        <LabelChip label={r.label} />
      </div>

      <div className="mt-4 space-y-3 text-xs">
        {[
          ['Probabilitas Positif', r.prob_positif, 'bg-emerald-500'],
          ['Probabilitas Negatif', r.prob_negatif, 'bg-[#111111]'],
        ].map(([lab, val, bar]) => (
          <div key={lab}>
            <div className="flex justify-between font-semibold">
              <span className="text-gray-600">{lab}</span>
              <span className="font-mono text-[#111111]">{num(val * 100, 2)}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${val * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500">{note}</p>
    </div>
  )
}

export default function Playground() {
  const [selectedId, setSelectedId] = useState('neg')
  const [text, setText] = useState(SCENARIOS[2].text)
  const [res, setRes] = useState(null)
  const [batchRes, setBatchRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [batchLoading, setBatchLoading] = useState(false)
  const [err, setErr] = useState(null)

  const run = async (overrideText) => {
    const target = typeof overrideText === 'string' ? overrideText : text
    if (!target.trim()) return
    setLoading(true)
    setErr(null)
    try {
      setRes(await predict(target))
    } catch (e) {
      setErr(errMsg(e))
      setRes(null)
    } finally {
      setLoading(false)
    }
  }

  const runBatch = async () => {
    setBatchLoading(true)
    setErr(null)
    try {
      const out = await Promise.all(
        SCENARIOS.map(async (s) => ({ ...s, result: await predict(s.text) }))
      )
      setBatchRes(out)
    } catch (e) {
      setErr(errMsg(e))
    } finally {
      setBatchLoading(false)
    }
  }

  const pp = res ? { input: res.input, ...res.preprocessing } : null
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0

  return (
    <div className="space-y-8">
      <PageHero
        badge="Live Sentiment Playground"
        title="Uji Coba Model Secara Langsung"
        desc="Pilih skenario contoh atau ketik ulasan pemain Genshin Impact untuk mengamati tahapan preprocessing real-time dan membandingkan prediksi Naive Bayes vs KNN."
      />

      <Card title="1. Pilih Skenario atau Tulis Ulasan" subtitle="Teks diproses persis sesuai pipeline penelitian (Sastrawi + neg_ + TF-IDF)">
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SCENARIOS.map((s) => {
            const on = selectedId === s.id && text === s.text
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedId(s.id)
                  setText(s.text)
                  setRes(null)
                  setErr(null)
                }}
                className={`rounded-2xl p-4 text-left transition-all ${
                  on ? 'mint-card-glow ring-2 ring-[#111111]' : 'bg-[#F7F8F9] hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase text-emerald-700">{s.tag}</span>
                  {on && <span className="font-mono text-[10px] font-bold text-[#111111]">✓ Aktif</span>}
                </div>
                <p className="mt-1.5 text-xs font-bold text-[#111111]">{s.title}</p>
                <p className="mt-1 text-[11px] leading-snug text-gray-500">{s.desc}</p>
              </button>
            )
          })}
        </div>

        <textarea
          className="input-soft min-h-[125px] resize-y leading-relaxed"
          value={text}
          maxLength={3000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis ulasan pemain di sini…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
          }}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-gray-400">
            {wordCount} kata · Ctrl/⌘ + Enter
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              className="btn-white"
              onClick={runBatch}
              disabled={batchLoading}
            >
              {batchLoading && <Loader2 size={14} className="animate-spin" />}
              Uji Semua 4 Skenario
            </button>
            <button
              className="btn-white"
              onClick={() => {
                setText('')
                setRes(null)
                setBatchRes(null)
                setErr(null)
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
            <button className="btn-ink" onClick={() => run()} disabled={loading || !text.trim()}>
              {loading && <Loader2 size={14} className="animate-spin" />}
              Analisis Sentimen
            </button>
          </div>
        </div>

        {err && <div className="mt-4"><ErrorBox msg={err} /></div>}
      </Card>

      {batchRes && (
        <Card title="Hasil Uji Serentak 4 Skenario (In-Browser)" subtitle="Perbandingan keputusan langsung Naive Bayes vs KNN pada seluruh skenario contoh">
          <div className="overflow-hidden rounded-2xl border border-gray-200/80">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead>
                  <tr>
                    <th className="th-clean">Skenario Uji</th>
                    <th className="th-clean">Naive Bayes</th>
                    <th className="th-clean">KNN (K = 9)</th>
                    <th className="th-clean">Token Negasi</th>
                    <th className="th-clean text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {batchRes.map((b) => {
                    const nb = b.result.naive_bayes
                    const knn = b.result.knn
                    const negs = b.result.preprocessing.teks_model_negasi
                      .split(/\s+/)
                      .filter((w) => w.startsWith('neg_'))
                    return (
                      <tr key={b.id} className="hover:bg-[#F7F8F9]/60">
                        <td className="td-clean">
                          <p className="font-bold text-[#111111]">{b.title}</p>
                          <p className="line-clamp-1 max-w-xs text-[11px] text-gray-500">{b.text}</p>
                        </td>
                        <td className="td-clean">
                          <div className="flex items-center gap-2">
                            <LabelChip label={nb.label} />
                            <span className="font-mono text-xs text-gray-500">
                              {num(Math.max(nb.prob_positif, nb.prob_negatif) * 100, 1)}%
                            </span>
                          </div>
                        </td>
                        <td className="td-clean">
                          <div className="flex items-center gap-2">
                            <LabelChip label={knn.label} />
                            <span className="font-mono text-xs text-gray-500">
                              {num(Math.max(knn.prob_positif, knn.prob_negatif) * 100, 1)}%
                            </span>
                          </div>
                        </td>
                        <td className="td-clean font-mono text-xs text-rose-700">
                          {negs.length ? negs.join(', ') : '—'}
                        </td>
                        <td className="td-clean text-right">
                          <span className={b.result.agree ? 'chip-pos' : 'chip-amber'}>
                            {b.result.agree ? 'Sepakat' : 'Berbeda'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}

      {res && (
        <div className="space-y-8 fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F8F9] px-6 py-4 text-xs">
            <span className="font-bold text-[#111111]">
              {res.agree ? 'Kedua model sepakat memberikan prediksi yang sama.' : 'Kedua model berbeda pendapat — merujuk uji McNemar (p < 0,001), prediksi Naive Bayes lebih andal.'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">NB:</span> <LabelChip label={res.naive_bayes.label} />
              <span className="text-gray-500">KNN:</span> <LabelChip label={res.knn.label} />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <ResultCard
              title="Multinomial Naive Bayes"
              tag="NB"
              r={res.naive_bayes}
              mint
              note="Probabilitas posterior MultinomialNB (TF-IDF n-gram (1,2) + SMOTE, α = 0,5)."
            />
            <ResultCard
              title="K-Nearest Neighbors (KNN)"
              tag="KNN"
              r={res.knn}
              note="Proporsi jarak berbobot (weights = distance) dari K = 9 tetangga terdekat menggunakan cosine distance."
            />
          </div>

          <Card title="Visualisasi Pipeline Preprocessing (Tahap 1–7)" subtitle="Kuning = token berubah · Merah = token negasi (neg_<kata>)">
            <div className="overflow-hidden rounded-2xl border border-gray-200/80">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr>
                      <th className="th-clean w-60">Tahap</th>
                      <th className="th-clean">Hasil Transformasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {STEPS.map(([k, title, desc], i) => (
                      <tr key={k}>
                        <td className="td-clean align-top">
                          <p className="font-bold text-[#111111]">{title}</p>
                          <p className="text-[11px] text-gray-500">{desc}</p>
                        </td>
                        <td className="td-clean align-top">
                          <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
