import { useState } from 'react'
import {
  Sparkles, Loader2, Wand2, ArrowDown, Timer, Handshake, GitCompareArrows, FlaskConical, RotateCcw, Info,
} from 'lucide-react'
import { Card, PageHeader, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num } from '../lib/format'

const EXAMPLES = [
  {
    label: 'Contoh Ulasan Positif',
    badge: 'Positif',
    badgeCls: 'chip-pos',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    label: 'Keluhan Gacha & Skip Dialog',
    badge: 'Negatif',
    badgeCls: 'chip-neg',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    label: 'Kalimat Negasi "tidak bagus"',
    badge: 'Negasi',
    badgeCls: 'chip-neg',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    label: 'Ulasan Sentimen Campuran',
    badge: 'Campuran',
    badgeCls: 'chip-nb',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', 'Teks Mentah', 'Teks ulasan asli yang dimasukkan pengguna'],
  ['case_folding', 'Case Folding', 'Penyeragaman seluruh karakter menjadi huruf kecil'],
  ['cleaned', 'Regex Cleaning', 'Hapus URL, simbol/angka, dan reduksi karakter berulang'],
  ['normalized', 'Normalisasi Slang', 'Konversi kata slang/singkatan ke bahasa Indonesia baku'],
  ['stopword_removed', 'Stopword Removal', 'Hapus stopword Sastrawi dengan tetap mempertahankan kata negasi'],
  ['stemmed', 'Stemming Sastrawi', 'Pengembalian kata berimbuhan ke kata dasar'],
  ['teks_model_negasi', 'Penanganan Negasi (teks_model)', 'Penggabungan kata negasi dengan token setelahnya menjadi neg_<kata>'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-slate-400">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return (
      <p className="break-words text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere] dark:text-slate-200">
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
            className={`inline-block rounded-lg px-2 py-0.5 font-mono text-xs ${
              neg
                ? 'bg-rose-600 font-bold text-white shadow-sm shadow-rose-500/25'
                : changed
                  ? 'bg-amber-100 font-semibold text-amber-900 ring-1 ring-inset ring-amber-400/50 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/35'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function ModelCard({ name, short, r, color, note }) {
  const pos = r.label === 'positif'
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100

  return (
    <div className="card fade-up relative flex flex-col justify-between overflow-hidden p-5 sm:p-6">
      <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: color }} />

      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className={short === 'NB' ? 'chip-nb' : 'chip-knn'}>
              {short === 'NB' ? 'Model Utama' : 'Model Pembanding'}
            </span>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">{name}</h3>
          </div>
          <span className="chip bg-slate-100 tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Timer size={13} /> {num(r.inference_ms, 2)} ms
          </span>
        </div>

        <div
          className={`mt-4 rounded-2xl border p-4 text-center ${
            pos
              ? 'border-emerald-200/80 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              : 'border-rose-200/80 bg-rose-50/80 dark:border-rose-500/30 dark:bg-rose-500/10'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Hasil Prediksi Sentimen
          </p>
          <p
            className={`mt-1 text-3xl font-extrabold tracking-tight ${
              pos ? 'text-emerald-600 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'
            }`}
          >
            {pos ? 'POSITIF' : 'NEGATIF'}
          </p>
          <p className="mt-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            Tingkat Keyakinan (Confidence): <b>{num(conf, 2)}%</b>
          </p>
        </div>

        <div className="mt-5 space-y-3.5">
          {[
            ['Probabilitas Positif', r.prob_positif, 'bg-emerald-500'],
            ['Probabilitas Negatif', r.prob_negatif, 'bg-rose-500'],
          ].map(([l, v, c]) => (
            <div key={l}>
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{l}</span>
                <span className="font-bold text-slate-900 dark:text-white">{num(v * 100, 2)}%</span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${c}`}
                  style={{ width: `${v * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
        <Info size={14} className="mt-0.5 shrink-0 text-slate-400" />
        <span>{note}</span>
      </div>
    </div>
  )
}

export default function Playground() {
  const [text, setText] = useState(EXAMPLES[2].text)
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)

  const run = async (customText) => {
    const target = typeof customText === 'string' ? customText : text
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

  const pp = res ? { input: res.input, ...res.preprocessing } : null
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="06 · Live Playground"
        title="Uji Coba Model Sentimen Real-Time"
        desc="Masukkan teks ulasan pemain Genshin Impact untuk melihat tahapan transformasi preprocessing secara transparan serta perbandingan prediksi langsung antara Naive Bayes dan KNN."
      />

      <Card
        title="Input Ulasan Pemain Genshin Impact"
        subtitle="Pilih salah satu preset skenario uji atau ketik ulasan Anda sendiri"
        icon={FlaskConical}
      >
        {/* Preset Cards */}
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {EXAMPLES.map((e) => {
            const active = text === e.text
            return (
              <button
                key={e.label}
                onClick={() => {
                  setText(e.text)
                  setRes(null)
                  setErr(null)
                }}
                className={`flex flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                    : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <Wand2 size={14} className="shrink-0 text-indigo-500" />
                  <span className={`${e.badgeCls} !px-2 !py-0.5 text-[10px]`}>{e.badge}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{e.label}</p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {e.text}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        <textarea
          className="input min-h-[130px] resize-y leading-relaxed"
          value={text}
          maxLength={3000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis ulasan pemain di sini… (contoh: 'Grafiknya bagus tapi gachanya pelit banget dan sering ngelag')"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
          }}
        />

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            <b>{wordCount}</b> kata · Pintasan: <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 text-[10px] dark:border-slate-700 dark:bg-slate-800">Ctrl/⌘ + Enter</kbd>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="btn-ghost"
              onClick={() => {
                setText('')
                setRes(null)
                setErr(null)
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
            <button className="btn-primary" onClick={() => run()} disabled={loading || !text.trim()}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              Analisis Sentimen
            </button>
          </div>
        </div>

        {err && (
          <div className="mt-4">
            <ErrorBox msg={err} />
          </div>
        )}
      </Card>

      {res && (
        <>
          {/* Agreement Banner */}
          <div
            className={`fade-up flex flex-wrap items-center gap-3 rounded-2xl border p-4 ${
              res.agree
                ? 'border-emerald-200/90 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                : 'border-amber-200/90 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10'
            }`}
          >
            {res.agree ? (
              <Handshake size={22} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <GitCompareArrows size={22} className="shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <div className="min-w-[220px] flex-1 text-sm">
              <b className="text-slate-900 dark:text-white">
                {res.agree ? 'Kedua Algoritma Sepakat' : 'Kedua Algoritma Berbeda Prediksi'}
              </b>
              <span className="mx-2 text-slate-400">·</span>
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Naive Bayes:</span>
                <LabelChip label={res.naive_bayes.label} />
                <span className="mx-1 text-slate-400">/</span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">KNN:</span>
                <LabelChip label={res.knn.label} />
              </span>
            </div>
            {!res.agree && (
              <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
                Merujuk uji McNemar (p &lt; 0,001), prediksi Naive Bayes memiliki tingkat keandalan lebih tinggi.
              </span>
            )}
          </div>

          {/* Side-by-Side Model Cards */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ModelCard
              name="Multinomial Naive Bayes"
              short="NB"
              r={res.naive_bayes}
              color="#4f46e5"
              note="Probabilitas posterior MultinomialNB dengan TF-IDF n-gram (1,2), penyeimbang SMOTE, dan smoothing α = 0,5."
            />
            <ModelCard
              name="K-Nearest Neighbors (KNN)"
              short="KNN"
              r={res.knn}
              color="#f59e0b"
              note="Proporsi jarak berbobot (weights = distance) dari K = 9 tetangga terdekat menggunakan metrik cosine distance."
            />
          </div>

          {/* Step-by-Step Preprocessing Visualizer */}
          <Card
            title="Visualisasi Pipeline Preprocessing Real-Time"
            subtitle="Transformasi teks bertahap sebelum masuk ke vektorisasi TF-IDF"
            icon={Sparkles}
            action={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                  Token Berubah
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-1 font-semibold text-white">
                  neg_&lt;kata&gt;
                </span>
              </div>
            }
          >
            <ol className="space-y-1">
              {STEPS.map(([k, title, desc], i) => (
                <li key={k} className="fade-up" style={{ animationDelay: `${i * 45}ms` }}>
                  <div className="grid items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 lg:grid-cols-[260px_1fr]">
                    <div className="flex items-start gap-3">
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold tabular-nums ${
                          i === STEPS.length - 1
                            ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                            : 'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
                        <p className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">{desc}</p>
                      </div>
                    </div>

                    <div className="min-w-0 rounded-xl border border-slate-200/70 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="flex justify-center py-1 text-slate-300 dark:text-slate-700">
                      <ArrowDown size={15} />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        </>
      )}
    </div>
  )
}
