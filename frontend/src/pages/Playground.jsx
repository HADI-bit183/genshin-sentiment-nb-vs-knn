import { useState } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { Card, PageHeader, ErrorBox, LabelChip } from '../components/ui'
import { predict, errMsg } from '../api'
import { num } from '../lib/format'

const EXAMPLES = [
  {
    code: 'Kasus Uji A',
    label: 'Sentimen Positif Eksplisit',
    tag: 'Positif',
    text: 'Game nya bagus bgt, grafiknya keren dan open world nya luas banget. Ceritanya seru, musiknya juga enak didengar. Mantap pokoknya buat mihoyo!',
  },
  {
    code: 'Kasus Uji B',
    label: 'Kritik Mekanisme Gacha & Quest',
    tag: 'Negatif',
    text: 'Tolong tambahin fitur skip dialog, questnya lama banget dan membosankan. Gacha nya juga pelit, rate nya kecil, udah pity tetep rungkad. Kecewa sm developernya',
  },
  {
    code: 'Kasus Uji C',
    label: 'Konstruksi Negasi Leksikal',
    tag: 'Negasi',
    text: 'Update terbaru ini tidak bagus sama sekali, game jadi gak lancar dan sering ngelag. Grafiknya juga tidak sebagus dulu, tolong diperbaiki',
  },
  {
    code: 'Kasus Uji D',
    label: 'Klausa Opini Campuran',
    tag: 'Campuran',
    text: 'Grafik dan karakternya sih keren, eksplorasinya juga seru. Tapi storage nya makin besar tiap update, hp ku jadi panas dan lemot, ga nyaman mainnya.',
  },
]

const STEPS = [
  ['input', '1. Teks Masukan (x)', 'Teks ulasan mentah sebelum normalisasi'],
  ['case_folding', '2. Case Folding', 'Penyeragaman seluruh karakter alfabet menjadi huruf kecil'],
  ['cleaned', '3. Pembersihan Ortografis', 'Eliminasi URL, karakter non-huruf, serta reduksi repetisi karakter'],
  ['normalized', '4. Normalisasi Leksikon Slang', 'Substitusi kata tidak baku berdasarkan kamus padanan baku'],
  ['stopword_removed', '5. Eliminasi Stopword', 'Penghapusan stopword Sastrawi dengan retensi himpunan kata negasi'],
  ['stemmed', '6. Morfologi Stemming', 'Reduksi kata berimbuhan ke bentuk dasar menggunakan Sastrawi'],
  ['teks_model_negasi', '7. Pengikatan Negasi (teks_model)', 'Konstruksi fitur senyawa neg_<kata> sebagai masukan vektorisasi TF-IDF'],
]

function Tokens({ text, prev, stepKey }) {
  if (!text) return <span className="italic text-slate-400">(kosong)</span>
  if (stepKey === 'input' || stepKey === 'case_folding') {
    return (
      <p className="break-words text-[13px] leading-relaxed text-slate-800 [overflow-wrap:anywhere] dark:text-slate-200">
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
            className={`inline-block rounded border px-1.5 py-0.5 font-mono text-xs ${
              neg
                ? 'border-red-800/40 bg-red-50 font-bold text-red-900 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200'
                : changed
                  ? 'border-amber-700/40 bg-amber-50/90 font-semibold text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

function ModelReadout({ code, name, formula, r, note }) {
  const pos = r.label === 'positif'
  const conf = Math.max(r.prob_positif, r.prob_negatif) * 100

  return (
    <div className="card flex flex-col justify-between p-5">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1e4d8c] dark:text-blue-400">
              {code} · {formula}
            </p>
            <h3 className="mt-0.5 font-serif text-lg font-bold text-slate-900 dark:text-white">{name}</h3>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            t = {num(r.inference_ms, 2)} ms
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between rounded border border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Keputusan Kelas (ŷ)</p>
            <p className="mt-0.5 font-mono text-xl font-bold uppercase text-slate-900 dark:text-white">
              {pos ? 'Positif' : 'Negatif'}
            </p>
          </div>
          <div className="text-right">
            <LabelChip label={r.label} />
            <p className="mt-1 font-mono text-xs text-slate-600 dark:text-slate-400">
              Keyakinan: <b>{num(conf, 2)}%</b>
            </p>
          </div>
        </div>

        <table className="table-academic mt-4">
          <thead>
            <tr>
              <th className="th">Distribusi Kelas</th>
              <th className="th w-36">Proporsi Visual</th>
              <th className="th text-right">Nilai Probabilitas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {[
              ['P(Positif | x)', r.prob_positif, 'bg-teal-700 dark:bg-teal-500'],
              ['P(Negatif | x)', r.prob_negatif, 'bg-red-800 dark:bg-red-500'],
            ].map(([l, v, barCls]) => (
              <tr key={l}>
                <td className="td font-mono text-xs">{l}</td>
                <td className="td">
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800">
                    <div className={`h-full ${barCls}`} style={{ width: `${v * 100}%` }} />
                  </div>
                </td>
                <td className="td text-right font-mono font-semibold">{num(v, 4)} ({num(v * 100, 2)}%)</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="fig-caption">{note}</p>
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
    <div className="space-y-6">
      <PageHeader
        section="Bagian § 6 · Simulasi Inferensi"
        title="Pengujian Inferensi Dokumen Tunggal & Jejak Pra-pemrosesan"
        desc="Antarmuka pengujian langsung terhadap model terlatih Multinomial Naive Bayes dan K-Nearest Neighbors menggunakan replikasi identik prosedur pra-pemrosesan penelitian."
      />

      <Card
        code="Input Uji"
        title="Masukan Teks Ulasan"
        subtitle="Pilih salah satu kasus uji standar di bawah atau masukkan teks ulasan baru untuk dievaluasi"
      >
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {EXAMPLES.map((e) => {
            const active = text === e.text
            return (
              <button
                key={e.code}
                onClick={() => {
                  setText(e.text)
                  setRes(null)
                  setErr(null)
                }}
                className={`flex flex-col justify-between gap-1.5 rounded border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#1e4d8c] bg-[#1e4d8c]/[0.06] dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#1e4d8c] dark:text-blue-400">
                    {e.code}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">[{e.tag}]</span>
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{e.label}</p>
                <p className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">{e.text}</p>
              </button>
            )
          })}
        </div>

        <textarea
          className="input min-h-[120px] resize-y leading-relaxed"
          value={text}
          maxLength={3000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ketik teks ulasan berbahasa Indonesia di sini…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run()
          }}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            Panjang masukan: <b>{wordCount}</b> kata · Pintasan eksekusi: Ctrl/⌘ + Enter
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
              <RotateCcw size={14} /> Kosongkan
            </button>
            <button className="btn-primary" onClick={run} disabled={loading || !text.trim()}>
              {loading && <Loader2 size={15} className="animate-spin" />}
              Jalankan Inferensi Model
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
          {/* Status Konkordansi Model */}
          <div className="card flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#1e4d8c] px-5 py-3.5 text-sm dark:border-l-blue-400">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status Konkordansi:
              </span>{' '}
              <b className="text-slate-900 dark:text-white">
                {res.agree ? 'Konkordan (Kedua Model Sepakat)' : 'Diskordan (Keputusan Model Berbeda)'}
              </b>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-slate-600 dark:text-slate-400">MNB:</span>
              <LabelChip label={res.naive_bayes.label} />
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-mono text-slate-600 dark:text-slate-400">KNN:</span>
              <LabelChip label={res.knn.label} />
            </div>
          </div>

          {/* Pembacaan Inferensi Dua Model */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ModelReadout
              code="Model I"
              name="Multinomial Naive Bayes"
              formula="Posterior Probabilistik"
              r={res.naive_bayes}
              note="Dihitung melalui aturan Bayes pada fitur TF-IDF n-gram (1,2) dengan parameter penghalusan α = 0,5 dan distribusi kelas latih hasil penyeimbangan SMOTE."
            />
            <ModelReadout
              code="Model II"
              name="K-Nearest Neighbors"
              formula="Cosine Distance (K = 9)"
              r={res.knn}
              note="Dihitung dari proporsi bobot kebalikan jarak kosinus (weights = distance) terhadap 9 vektor dokumen terdekat di dalam himpunan latih."
            />
          </div>

          {/* Tabel 6.1 Jejak Pra-pemrosesan */}
          <Card
            code="Tabel 6.1"
            title="Jejak Transformasi Pra-pemrosesan Leksikal & Morfologis"
            subtitle="Perubahan bertahap dari teks masukan mentah hingga representasi fitur masukan model"
            action={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="chip border-amber-700/40 bg-amber-50 text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200">
                  Token Termodifikasi
                </span>
                <span className="chip border-red-800/40 bg-red-50 font-mono text-red-900 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200">
                  neg_&lt;kata&gt;
                </span>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="table-academic min-w-[640px]">
                <thead>
                  <tr>
                    <th className="th w-64">Tahapan Prosedur</th>
                    <th className="th">Keluaran Representasi Teks / Token</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {STEPS.map(([k, title, desc], i) => (
                    <tr key={k}>
                      <td className="td align-top">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                      </td>
                      <td className="td align-top">
                        <Tokens text={pp[k]} prev={i > 1 ? pp[STEPS[i - 1][0]] : ''} stepKey={k} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
