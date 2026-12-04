import { useState } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { PageHead, Panel, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num } from '../lib/format'

const SCENARIOS = [
  {
    id: 'pos',
    tag: 'Positif',
    title: 'Apresiasi Grafik & Musik',
    desc: 'Ulasan positif terhadap kualitas open world, cerita, dan audio.',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    id: 'gacha',
    tag: 'Negatif',
    title: 'Keluhan Gacha & Skip Dialog',
    desc: 'Kritik ketiadaan fitur skip dialog quest serta rate gacha.',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    id: 'neg',
    tag: 'Negasi',
    title: 'Kalimat Negasi "Tidak Bagus"',
    desc: 'Pengujian pengikatan token negasi menjadi neg_bagus.',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    id: 'mix',
    tag: 'Campuran',
    title: 'Opini Sentimen Campuran',
    desc: 'Pujian visual disertai keluhan memori dan performa perangkat.',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', '1. Teks Mentah', 'Teks asli masukan pengguna'],
  ['case_folding', '2. Case Folding', 'Konversi ke huruf kecil'],
  ['cleaned', '3. Regex Cleaning', 'Hapus URL, simbol, & pengulangan huruf'],
  ['normalized', '4. Normalisasi Slang', 'Pemetaan kata tidak baku → baku'],
  ['stopword_removed', '5. Stopword Removal', 'Sastrawi (kata negasi dipertahankan)'],
  ['stemmed', '6. Stemming Sastrawi', 'Pengembalian ke kata dasar'],
  ['teks_model_negasi', '7. Penanganan Negasi', 'Token senyawa neg_<kata>'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-zinc-400">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return <p className="break-words text-xs sm:text-[13px] leading-relaxed text-zinc-700 [overflow-wrap:anywhere] dark:text-zinc-200">{text}</p>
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
            className={`inline-block rounded px-1.5 py-0.5 font-mono text-xs ${
              neg
                ? 'bg-rose-600 font-bold text-white'
                : changed
                  ? 'bg-amber-100 font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                  : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function ResultBox({ title, tag, r, note }) {
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100
  return (
    <div className="box p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className={tag === 'NB' ? 'badge-nb' : 'badge-knn'}>
            {tag === 'NB' ? 'Model Utama' : 'Model Pembanding'}
          </span>
          <h3 className="mt-1.5 text-base font-bold text-zinc-900 dark:text-white">{title}</h3>
        </div>
        <span className="font-mono text-xs text-zinc-400">{num(r.inference_ms, 2)} ms</span>
      </div>

      <div className="mt-4 flex items-baseline justify-between rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div>
          <p className="text-[11px] text-zinc-500">Keputusan Sentimen</p>
          <p className="mt-0.5 font-mono text-2xl font-bold text-zinc-900 dark:text-white">
            {num(conf, 1)}%
          </p>
        </div>
        <LabelChip label={r.label} />
      </div>

      <div className="mt-4 space-y-2.5 text-xs">
        {[
          ['Probabilitas Positif', r.prob_positif, 'bg-teal-700 dark:bg-teal-500'],
          ['Probabilitas Negatif', r.prob_negatif, 'bg-rose-700 dark:bg-rose-500'],
        ].map(([lab, val, bar]) => (
          <div key={lab}>
            <div className="flex justify-between font-medium">
              <span className="text-zinc-600 dark:text-zinc-400">{lab}</span>
              <span className="font-mono font-semibold text-zinc-900 dark:text-white">{num(val * 100, 2)}%</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div className={`h-full rounded-full ${bar}`} style={{ width: `${val * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 border-t border-zinc-100 pt-3 text-[11px] leading-relaxed text-zinc-500 dark:border-zinc-800">
        {note}
      </p>
    </div>
  )
}

export default function Playground() {
  const [selectedId, setSelectedId] = useState('neg')
  const [text, setText] = useState(SCENARIOS[2].text)
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)

  const run = async () => {
    if (!text.trim()) return
    setLoading(true)
    setErr(null)
    try {
      setRes(await predict(text))
    } catch (e) {
      setErr(errMsg(e))
      setRes(null)
    } finally {
      setLoading(false)
    }
  }

  const pp = res ? { input: res.input, ...res.preprocessing } : null
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0

  return (
    <div className="space-y-6">
      <PageHead
        tag="Simulasi Inferensi Live"
        title="Uji Coba Klasifikasi Sentimen Real-Time"
        desc="Pilih skenario contoh atau ketik ulasan pemain Genshin Impact untuk melihat hasil preprocessing bertahap dan prediksi Naive Bayes vs KNN."
      />

      <Panel title="Input Teks Ulasan" subtitle="Pilih salah satu skenario uji atau tulis ulasan Anda sendiri">
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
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
                className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                  on
                    ? 'border-teal-700 bg-teal-50/60 dark:border-teal-400 dark:bg-teal-500/15'
                    : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-teal-700 dark:text-teal-400">
                      {s.tag}
                    </span>
                    {on && <span className="font-mono text-[10px] font-bold text-teal-700 dark:text-teal-300">Aktif</span>}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-white">{s.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">{s.desc}</p>
                </div>
              </button>
            )
          })}
        </div>

        <textarea
          className="field min-h-[120px] resize-y leading-relaxed"
          value={text}
          maxLength={3000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis ulasan pemain di sini…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
          }}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-zinc-400">
            {wordCount} kata · Ctrl/⌘ + Enter
          </span>
          <div className="flex gap-2">
            <button
              className="btn-outline"
              onClick={() => {
                setText('')
                setRes(null)
                setErr(null)
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
            <button className="btn-primary" onClick={run} disabled={loading || !text.trim()}>
              {loading && <Loader2 size={14} className="animate-spin" />}
              Analisis Sentimen
            </button>
          </div>
        </div>

        {err && <div className="mt-4"><ErrorBox msg={err} /></div>}
      </Panel>

      {res && (
        <div className="space-y-6 fade-in">
          <div className="box flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
            <span className="font-semibold text-zinc-900 dark:text-white">
              {res.agree ? 'Kedua model sepakat memberikan prediksi yang sama.' : 'Kedua model berbeda pendapat — prediksi Naive Bayes lebih direkomendasikan (McNemar p < 0,001).'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">NB:</span> <LabelChip label={res.naive_bayes.label} />
              <span className="text-zinc-500">KNN:</span> <LabelChip label={res.knn.label} />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <ResultBox
              title="Multinomial Naive Bayes"
              tag="NB"
              r={res.naive_bayes}
              note="Probabilitas posterior MultinomialNB (TF-IDF n-gram (1,2) + SMOTE, α = 0,5)."
            />
            <ResultBox
              title="K-Nearest Neighbors (KNN)"
              tag="KNN"
              r={res.knn}
              note="Proporsi bobot jarak kosinus dari K = 9 tetangga terdekat (weights = distance)."
            />
          </div>

          <Panel title="Jejak Preprocessing Real-Time (Tahap 1–7)" subtitle="Kuning = token berubah · Merah = token negasi (neg_<kata>)">
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th className="th w-60">Tahap</th>
                    <th className="th">Hasil Transformasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {STEPS.map(([k, title, desc], i) => (
                    <tr key={k}>
                      <td className="td align-top">
                        <p className="font-semibold text-zinc-900 dark:text-white">{title}</p>
                        <p className="text-[11px] text-zinc-500">{desc}</p>
                      </td>
                      <td className="td align-top">
                        <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}
    </div>
  )
}
