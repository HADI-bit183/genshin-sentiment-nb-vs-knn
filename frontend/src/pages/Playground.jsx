import { useState } from 'react'
import {
  Sparkles, Smile, AlertTriangle, Ban, Shuffle, Loader2, RotateCcw, Timer, CheckCircle2,
} from 'lucide-react'
import { CenteredHeader, SectionCard, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num } from '../lib/format'

const SCENARIOS = [
  {
    id: 'pos',
    icon: Smile,
    priority: 'Fokus: Apresiasi Visual & Musik',
    title: 'Ulasan Positif Pemain',
    desc: 'Memuji kualitas grafik open world, alur cerita seru, dan aransemen musik gim.',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    id: 'gacha',
    icon: AlertTriangle,
    priority: 'Fokus: Keluhan Quest & Gacha',
    title: 'Keluhan Gacha & Skip Dialog',
    desc: 'Mengeluhkan ketiadaan tombol skip dialog quest serta rate gacha yang pelit.',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    id: 'neg',
    icon: Ban,
    priority: 'Fokus: Penanganan Token neg_',
    title: 'Kalimat Negasi "Tidak Bagus"',
    desc: 'Menguji penggabungan kata negasi "tidak bagus" menjadi token tunggal neg_bagus.',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    id: 'mix',
    icon: Shuffle,
    priority: 'Fokus: Klausa Kontradiktif',
    title: 'Ulasan Sentimen Campuran',
    desc: 'Memuji grafik dan karakter namun mengeluhkan ukuran memori besar serta lag.',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', '1. Teks Mentah', 'Ulasan asli yang dimasukkan'],
  ['case_folding', '2. Case Folding', 'Seluruh huruf diubah menjadi huruf kecil'],
  ['cleaned', '3. Regex Cleaning', 'Hapus URL, simbol/angka, dan reduksi huruf berulang'],
  ['normalized', '4. Normalisasi Slang', 'Konversi kata tidak baku ke kamus baku'],
  ['stopword_removed', '5. Stopword Removal', 'Hapus stopword Sastrawi (kata negasi dipertahankan)'],
  ['stemmed', '6. Stemming Sastrawi', 'Pengembalian kata berimbuhan ke bentuk dasar'],
  ['teks_model_negasi', '7. Penanganan Negasi (teks_model)', 'Penggabungan negasi dengan kata berikutnya (neg_<kata>)'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-ocean-muted">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return (
      <p className="break-words text-xs sm:text-sm leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">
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
            className={`inline-block rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${
              neg
                ? 'bg-rose-600 text-white shadow-xs'
                : changed
                  ? 'border border-amber-300 bg-amber-50 text-amber-800'
                  : 'border border-ocean-outline/30 bg-surface-low text-ocean-navy'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function ResultCard({ title, badge, r, desc }) {
  const isPos = r.label === 'positif'
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100

  return (
    <div className="card-coastal-hover overflow-hidden">
      <div
        className={`flex items-center justify-between px-5 py-3.5 text-white ${
          isPos
            ? 'bg-gradient-to-r from-[#0B1C30] via-[#065F46] to-[#10B981]'
            : 'bg-gradient-to-r from-[#0B1C30] via-[#7F1D1D] to-[#E11D48]'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-1 text-xs font-extrabold backdrop-blur-sm">
          <Sparkles size={12} className="text-cyan-300" /> Keyakinan {num(conf, 1)}%
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90">
          <Timer size={13} /> {num(r.inference_ms, 2)} ms
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className={badge === 'MNB' ? 'chip-nb' : 'chip-knn'}>
              {badge === 'MNB' ? 'Model Terbaik (MNB)' : 'Model Pembanding (KNN)'}
            </span>
            <h3 className="mt-1.5 text-lg font-extrabold text-ocean-navy">{title}</h3>
          </div>
          <LabelChip label={r.label} />
        </div>

        <div className="mt-4 space-y-3 rounded-2xl bg-surface-low p-4">
          {[
            ['Probabilitas Positif', r.prob_positif, 'bg-emerald-500'],
            ['Probabilitas Negatif', r.prob_negatif, 'bg-rose-500'],
          ].map(([lab, val, bar]) => (
            <div key={lab}>
              <div className="flex justify-between text-xs font-bold text-ocean-navy">
                <span>{lab}</span>
                <span className="font-mono">{num(val * 100, 2)}%</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${bar}`}
                  style={{ width: `${val * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 border-t border-ocean-outline/20 pt-3 text-xs leading-relaxed text-ocean-muted">
          <b>Metode:</b> {desc}
        </p>
      </div>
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
    <div className="space-y-8">
      {/* Exact BeachFinder Tab 3 Centered Header */}
      <CenteredHeader
        pillIcon={Sparkles}
        pillText="Mesin Inferensi Sentimen Real-Time (MNB & KNN)"
        title="Uji Sentimen Ulasan Pemain Secara Langsung"
        desc="Algoritma memproses teks ulasan melalui tahapan normalisasi slang, Sastrawi stemming, dan pengikatan negasi sebelum menghitung skor probabilitas pada kedua model."
      />

      {/* Exact BeachFinder Tab 3 Interactive Persona Playground Card */}
      <div className="fade-up rounded-3xl border border-ocean-outline/30 bg-white p-6 shadow-xs sm:p-8">
        <p className="mb-4 text-xs font-extrabold uppercase tracking-wider text-ocean-navy">
          1. PILIH SKENARIO CONTOH ULASAN PEMAIN:
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SCENARIOS.map((s) => {
            const active = selectedId === s.id && text === s.text
            return (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedId(s.id)
                  setText(s.text)
                  setRes(null)
                  setErr(null)
                }}
                className={`flex flex-col justify-between rounded-2xl p-5 text-left transition-all ${
                  active
                    ? 'border-2 border-brand bg-white shadow-coastal'
                    : 'border border-ocean-outline/30 bg-surface-low hover:border-brand/40 hover:bg-surface-container'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        active ? 'bg-brand text-white' : 'bg-white text-ocean-navy shadow-xs'
                      }`}
                    >
                      <s.icon size={19} />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        active ? 'bg-brand text-white' : 'bg-white/80 text-ocean-muted'
                      }`}
                    >
                      {s.priority}
                    </span>
                  </div>
                  <h4 className="mt-3.5 text-sm font-extrabold text-ocean-navy">{s.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-ocean-muted">{s.desc}</p>
                </div>

                <div className="mt-4 border-t border-ocean-outline/25 pt-2.5 text-xs font-extrabold">
                  {active ? (
                    <span className="text-brand">✓ Terpilih</span>
                  ) : (
                    <span className="text-brand-deep">Pilih Skenario</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Step 2: Textarea Input */}
        <div className="mt-7 border-t border-ocean-outline/30 pt-6">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-ocean-navy">
              2. TULIS ATAU SUNTING TEKS ULASAN GENSHIN IMPACT:
            </label>
            <span className="text-xs font-bold text-brand-deep">{wordCount} Kata Terdeteksi</span>
          </div>

          <textarea
            className="input-coastal min-h-[125px] resize-y leading-relaxed"
            value={text}
            maxLength={3000}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ketik ulasan pemain di sini… (mis. 'Grafiknya keren tapi gachanya pelit bgt')"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
            }}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-ocean-muted">
              Tekan <b>Ctrl/⌘ + Enter</b> atau klik tombol di kanan untuk menjalankan prediksi
            </span>
            <div className="flex items-center gap-2.5">
              <button
                className="btn-soft"
                onClick={() => {
                  setText('')
                  setRes(null)
                  setErr(null)
                }}
              >
                <RotateCcw size={15} /> Reset
              </button>
              <button className="btn-brand" onClick={run} disabled={loading || !text.trim()}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                Analisis Sentimen Sekarang
              </button>
            </div>
          </div>

          {err && (
            <div className="mt-4">
              <ErrorBox msg={err} />
            </div>
          )}
        </div>
      </div>

      {/* Scored Results Section */}
      {res && (
        <div className="space-y-8 fade-up">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-ocean-navy">
                  Hasil Prediksi Komparasi Kedua Algoritma
                </h2>
                <p className="text-xs font-medium text-ocean-muted">
                  {res.agree
                    ? 'Kedua model sepakat memberikan label sentimen yang sama.'
                    : 'Kedua model berbeda pendapat — merujuk uji McNemar (p < 0,001), prediksi Naive Bayes lebih andal.'}
                </p>
              </div>
              <span className={res.agree ? 'chip-pos' : 'chip-knn'}>
                <CheckCircle2 size={13} /> {res.agree ? 'Model Sepakat' : 'Prediksi Berbeda'}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <ResultCard
                title="Multinomial Naive Bayes"
                badge="MNB"
                r={res.naive_bayes}
                desc="Probabilitas posterior MultinomialNB pada TF-IDF n-gram (1,2) + SMOTE dengan smoothing α = 0,5."
              />
              <ResultCard
                title="K-Nearest Neighbors (KNN)"
                badge="KNN"
                r={res.knn}
                desc="Proporsi jarak berbobot (weights = distance) dari K = 9 tetangga terdekat menggunakan cosine distance."
              />
            </div>
          </div>

          {/* Step-by-Step Preprocessing Table */}
          <SectionCard
            title="Visualisasi Pipeline Preprocessing Real-Time (Tahap 1–7)"
            subtitle="Kuning = token termodifikasi • Merah = token hasil penggabungan negasi (neg_<kata>)"
          >
            <div className="overflow-hidden rounded-2xl border border-ocean-outline/30">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px]">
                  <thead>
                    <tr>
                      <th className="th-coastal w-64">Tahapan Preprocessing</th>
                      <th className="th-coastal">Hasil Transformasi Teks / Token</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ocean-outline/15">
                    {STEPS.map(([k, title, desc], i) => (
                      <tr key={k} className="hover:bg-surface-low/40">
                        <td className="td-coastal align-top">
                          <p className="font-extrabold text-ocean-navy">{title}</p>
                          <p className="mt-0.5 text-xs text-ocean-muted">{desc}</p>
                        </td>
                        <td className="td-coastal align-top">
                          <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  )
}
