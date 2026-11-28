import { useState } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { SubBar, ColorDot, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num, COLORS } from '../lib/format'

const EXAMPLES = [
  {
    id: 'pos',
    label: 'Ulasan positif',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    id: 'gacha',
    label: 'Keluhan gacha & skip',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    id: 'neg',
    label: 'Negasi "tidak bagus"',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    id: 'mix',
    label: 'Sentimen campuran',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', 'Teks mentah', 'Ulasan asli pengguna'],
  ['case_folding', 'Case folding', 'Penyeragaman huruf kecil'],
  ['cleaned', 'Regex cleaning', 'Hapus URL, simbol, & huruf berulang'],
  ['normalized', 'Normalisasi slang', 'Konversi ke kata baku'],
  ['stopword_removed', 'Stopword removal', 'Sastrawi (negasi dipertahankan)'],
  ['stemmed', 'Stemming', 'Kata dasar Sastrawi'],
  ['teks_model_negasi', 'Penanganan negasi', 'Masukan vektor TF-IDF (neg_<kata>)'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-[#9ca3af]">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return (
      <p className="break-words text-[13px] leading-relaxed text-[#374151] [overflow-wrap:anywhere] dark:text-slate-200">
        {text}
      </p>
    )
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
            className={`inline-block rounded px-2 py-0.5 font-mono text-xs ${
              neg
                ? 'bg-[#fdeceb] font-medium text-[#b91c2c] dark:bg-rose-500/20 dark:text-rose-300'
                : changed
                  ? 'bg-[#fef6e4] text-[#9a6700] dark:bg-amber-500/20 dark:text-amber-200'
                  : 'bg-[#f4f5f7] text-[#374151] dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function PredictionHalf({ name, r, note }) {
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100
  return (
    <div className="flex flex-col justify-between p-6 sm:p-7">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="panel-title">{name}</h3>
          <span className="text-xs tabular-nums text-[#9ca3af]">{num(r.inference_ms, 2)} ms</span>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="metric-lg">{num(conf, 1)}%</span>
          <LabelChip label={r.label} />
        </div>

        <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div style={{ width: `${r.prob_positif * 100}%`, backgroundColor: COLORS.pos }} />
          <div style={{ width: `${r.prob_negatif * 100}%`, backgroundColor: COLORS.neg }} />
        </div>

        <div className="mt-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[#4b5563] dark:text-slate-300">
              <ColorDot color={COLORS.pos} /> Probabilitas positif
            </span>
            <span className="tabular-nums font-medium text-[#111827] dark:text-white">
              {num(r.prob_positif * 100, 2)}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[#4b5563] dark:text-slate-300">
              <ColorDot color={COLORS.neg} /> Probabilitas negatif
            </span>
            <span className="tabular-nums font-medium text-[#111827] dark:text-white">
              {num(r.prob_negatif * 100, 2)}%
            </span>
          </div>
        </div>
      </div>

      <p className="mt-5 border-t border-[#eceef2] pt-3 text-xs leading-relaxed text-[#6b7280] dark:border-slate-800 dark:text-slate-400">
        {note}
      </p>
    </div>
  )
}

export default function Playground() {
  const [text, setText] = useState(EXAMPLES[2].text)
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
    <div className="space-y-5">
      <SubBar
        tabs={[['sim', 'Uji Sentimen Interaktif']]}
        active="sim"
        onChange={() => {}}
        right="Replikasi pipeline Sastrawi + TF-IDF n-gram (1,2)"
      />

      <div className="panel panel-pad fade-up">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="panel-title">Masukkan teks ulasan pemain</h3>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map((e) => (
              <button
                key={e.id}
                onClick={() => {
                  setText(e.text)
                  setRes(null)
                  setErr(null)
                }}
                className={text === e.text ? 'pill-tab-active' : 'pill-tab-idle'}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          className="input min-h-[115px] resize-y leading-relaxed"
          value={text}
          maxLength={3000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ketik ulasan pemain Genshin Impact di sini…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
          }}
        />

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs tabular-nums text-[#9ca3af]">
            {wordCount} kata · Ctrl/⌘ + Enter untuk analisis
          </span>
          <div className="flex items-center gap-2">
            <button
              className="btn-ghost"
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

        {err && (
          <div className="mt-4">
            <ErrorBox msg={err} />
          </div>
        )}
      </div>

      {res && (
        <>
          {/* Unified 2-Column Model Comparison */}
          <div className="panel fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eceef2] px-6 py-3.5 text-xs dark:border-slate-800">
              <span className="font-medium text-[#111827] dark:text-white">
                {res.agree ? 'Kedua model menghasilkan keputusan yang sama' : 'Kedua model menghasilkan keputusan berbeda'}
              </span>
              {!res.agree && (
                <span className="text-[#6b7280]">
                  Berdasarkan uji McNemar (p &lt; 0,001), prediksi Naive Bayes lebih direkomendasikan
                </span>
              )}
            </div>
            <div className="grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
              <PredictionHalf
                name="Multinomial Naive Bayes"
                r={res.naive_bayes}
                note="Probabilitas posterior MultinomialNB (TF-IDF 1–2 gram + SMOTE, α = 0,5)"
              />
              <PredictionHalf
                name="K-Nearest Neighbors (KNN)"
                r={res.knn}
                note="Proporsi bobot jarak kosinus dari K = 9 tetangga terdekat (weights = distance)"
              />
            </div>
          </div>

          {/* Minimalist Preprocessing Trace */}
          <div className="panel panel-pad fade-up">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="panel-title">Tahapan preprocessing teks</h3>
              <div className="flex items-center gap-4 text-xs text-[#6b7280]">
                <span className="inline-flex items-center gap-1.5"><ColorDot color={COLORS.knn} /> Token berubah</span>
                <span className="inline-flex items-center gap-1.5"><ColorDot color={COLORS.neg} /> Token negasi (neg_)</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th className="th w-56">Tahap</th>
                    <th className="th">Hasil Transformasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                  {STEPS.map(([k, title, desc], i) => (
                    <tr key={k}>
                      <td className="td align-top">
                        <p className="font-medium text-[#111827] dark:text-white">{title}</p>
                        <p className="text-[11px] text-[#9ca3af]">{desc}</p>
                      </td>
                      <td className="td align-top">
                        <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
