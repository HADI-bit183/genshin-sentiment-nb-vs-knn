import { useEffect, useState, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { Card, PageHeader, LabelChip, Loading, ErrorBox, Stars, Pager } from '../components/ui'
import { getReviews, getErrors, errMsg } from '../api'
import { num, fmtDate } from '../lib/format'

function useDebounced(v, ms = 350) {
  const [d, setD] = useState(v)
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms)
    return () => clearTimeout(t)
  }, [v, ms])
  return d
}

const Highlight = ({ text }) => (
  <span className="font-mono text-xs leading-relaxed">
    {String(text)
      .split(/\s+/)
      .filter(Boolean)
      .map((w, i) =>
        w.startsWith('neg_') ? (
          <mark
            key={i}
            className="mr-1 inline-block rounded border border-red-800/30 bg-red-50 px-1.5 py-0.5 font-mono text-xs font-bold text-red-900 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-200"
          >
            {w}
          </mark>
        ) : (
          <span key={i}>{w} </span>
        )
      )}
  </span>
)

const PATTERN_INFO = {
  'Sentimen campuran': {
    short: 'Sentimen campuran',
    desc: 'Dokumen memuat klausa pujian sekaligus kritik secara bersamaan.',
  },
  Negasi: {
    short: 'Cakupan negasi',
    desc: 'Pergeseran lingkup kata negasi di luar jendela penggabungan dua kata (neg_).',
  },
  'Slang/singkatan': {
    short: 'Leksikon non-baku',
    desc: 'Istilah komunitas pemain atau singkatan kontekstual di luar kamus normalisasi.',
  },
  'Sarkasme/rating kontradiktif': {
    short: 'Sarkasme / kontradiksi',
    desc: 'Ungkapan ironi atau ketidakselarasan antara teks ulasan dan skor bintang.',
  },
  Lainnya: {
    short: 'Ambiguitas / lainnya',
    desc: 'Kasus di luar aturan heuristik atau potensi derau pelabelan otomatis.',
  },
}

function CompareModal({ row, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  if (!row) return null

  const blocks = [
    ['Atribut: content (Teks Ulasan Mentah)', row.content, false],
    ['Atribut: teks_bersih (Hasil Pembersihan, Normalisasi & Stemming)', row.teks_bersih, false],
    ['Atribut: teks_model (Representasi Masukan TF-IDF + Token Negasi)', row.teks_model, true],
  ]

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4"
      onClick={onClose}
    >
      <div
        className="fade-up flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#131922]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#1e4d8c] dark:text-blue-400">
              Inspeksi Dokumen Korpus
            </p>
            <h3 className="mt-0.5 truncate font-serif text-lg font-bold text-slate-900 dark:text-white">
              {row.userName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono">{fmtDate(row.at)}</span>
              <span>·</span>
              <Stars n={row.score} />
              <span>·</span>
              <LabelChip label={row.label || row.actual_label} />
            </div>
          </div>
          <button className="btn-ghost shrink-0 !p-1.5" onClick={onClose} aria-label="Tutup">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3.5 overflow-y-auto p-5 scrollbar-thin">
          {blocks
            .filter((b) => b[1] !== undefined && b[1] !== null)
            .map(([title, val, hl]) => {
              const tokenCount = String(val).split(/\s+/).filter(Boolean).length
              return (
                <div
                  key={title}
                  className="rounded border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-1.5 dark:border-slate-800">
                    <p className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {title}
                    </p>
                    <span className="font-mono text-[11px] text-slate-500">
                      {tokenCount} token
                    </span>
                  </div>
                  <p className="break-words text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere] dark:text-slate-200">
                    {hl ? <Highlight text={val} /> : val}
                  </p>
                </div>
              )
            })}

          {row.pred_nb && (
            <table className="table-academic">
              <thead>
                <tr>
                  <th className="th">Label Referensi (IndoRoBERTa)</th>
                  <th className="th">Prediksi MNB</th>
                  <th className="th">Prediksi KNN</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="td"><LabelChip label={row.actual_label} /></td>
                  <td className="td"><LabelChip label={row.pred_nb} /></td>
                  <td className="td"><LabelChip label={row.pred_knn} /></td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

function DatasetTab() {
  const [q, setQ] = useState('')
  const [label, setLabel] = useState('')
  const [score, setScore] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sel, setSel] = useState(null)
  const dq = useDebounced(q)

  const load = useCallback(() => {
    setLoading(true)
    setErr(null)
    getReviews({ page, limit: 15, search: dq, label, score })
      .then(setData)
      .catch((e) => setErr(errMsg(e)))
      .finally(() => setLoading(false))
  }, [page, dq, label, score])

  useEffect(load, [load])
  useEffect(() => setPage(1), [dq, label, score])

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Cari leksikon ulasan, nama pengguna, atau hasil pra-pemrosesan…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded border border-slate-300 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {[
              ['', 'Semua Kelas'],
              ['positif', 'Positif'],
              ['negatif', 'Negatif'],
            ].map(([v, l]) => (
              <button
                key={l}
                onClick={() => setLabel(v)}
                className={`rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors ${
                  label === v
                    ? 'bg-[#1e3a6d] text-white dark:bg-blue-700'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <select
            className="input !w-auto min-w-[145px] !py-1.5 text-xs font-medium"
            value={score}
            onChange={(e) => setScore(e.target.value)}
          >
            <option value="">Semua Skor (1–5)</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                Skor {s}/5 (★)
              </option>
            ))}
          </select>
        </div>
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-55' : ''}`}>
          <div className="overflow-x-auto">
            <table className="table-academic min-w-[860px]">
              <thead>
                <tr>
                  <th className="th w-36">Pengguna</th>
                  <th className="th w-28">Tanggal</th>
                  <th className="th">Teks Ulasan (content)</th>
                  <th className="th w-24 text-right">Rating</th>
                  <th className="th w-28">Label</th>
                  <th className="th w-28 text-right">Inspeksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.items.map((r) => (
                  <tr key={r.reviewId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="td max-w-[150px] truncate font-medium" title={r.userName}>
                      {r.userName}
                    </td>
                    <td className="td whitespace-nowrap font-mono text-xs text-slate-500">
                      {fmtDate(r.at)}
                    </td>
                    <td className="td align-top">
                      <p className="line-clamp-2 break-words text-[13px] leading-relaxed text-slate-700 [overflow-wrap:anywhere] dark:text-slate-300">
                        {r.content}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <Stars n={r.score} />
                    </td>
                    <td className="td whitespace-nowrap">
                      <LabelChip label={r.label} />
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <button
                        className="btn-ghost !px-2.5 !py-1 text-xs"
                        onClick={() => setSel(r)}
                      >
                        Rincian Teks
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={6} className="td py-10 text-center text-slate-500">
                      Tidak ada dokumen yang memenuhi kriteria penyaringan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.total_pages} total={data.total} onPage={setPage} />
        </div>
      )}
      <CompareModal row={sel} onClose={() => setSel(null)} />
    </>
  )
}

function ErrorsTab() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)
  const [loading, setLoading] = useState(false)
  const [sel, setSel] = useState(null)
  const dq = useDebounced(q)

  const load = useCallback(() => {
    setLoading(true)
    setErr(null)
    getErrors({ page, limit: 10, search: dq })
      .then(setData)
      .catch((e) => setErr(errMsg(e)))
      .finally(() => setLoading(false))
  }, [page, dq])

  useEffect(load, [load])
  useEffect(() => setPage(1), [dq])

  const pc = data?.pattern_counts || {}

  return (
    <>
      {data && (
        <div className="mb-6">
          <p className="tab-caption">
            <b>Tabel 5.1.</b> Distribusi pola linguistik pada <b>{data.total_all}</b> dokumen uji yang gagal diklasifikasikan oleh kedua algoritma ({num((data.total_all / 1595) * 100, 2)}% dari <i>n</i> = 1.595; Aktual Negatif = {data.actual_label_counts.negatif || 0}, Aktual Positif = {data.actual_label_counts.positif || 0}).
          </p>
          <div className="overflow-x-auto">
            <table className="table-academic min-w-[620px]">
              <thead>
                <tr>
                  <th className="th">Kategori Pola Kesalahan (Heuristik)</th>
                  <th className="th">Deskripsi Karakteristik Linguistik</th>
                  <th className="th text-right">Frekuensi</th>
                  <th className="th w-36">Proporsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {Object.entries(PATTERN_INFO).map(([k, info]) => {
                  const v = pc[k] || 0
                  const pctVal = (v / data.total_all) * 100
                  return (
                    <tr key={k}>
                      <td className="td font-semibold">{info.short}</td>
                      <td className="td text-xs text-slate-600 dark:text-slate-400">{info.desc}</td>
                      <td className="td text-right font-mono font-semibold">{v}</td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800">
                            <div className="h-full bg-[#1e4d8c] dark:bg-blue-500" style={{ width: `${pctVal}%` }} />
                          </div>
                          <span className="w-10 text-right font-mono text-xs">{num(pctVal, 0)}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="relative mb-4">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-9"
          placeholder="Cari kata kunci di dalam 195 dokumen salah klasifikasi…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-55' : ''}`}>
          <div className="overflow-x-auto">
            <table className="table-academic min-w-[960px]">
              <thead>
                <tr>
                  <th className="th w-36">Pengguna</th>
                  <th className="th">Teks Ulasan</th>
                  <th className="th w-20 text-right">Rating</th>
                  <th className="th w-24">Aktual</th>
                  <th className="th w-24">MNB</th>
                  <th className="th w-24">KNN</th>
                  <th className="th w-52">Indikasi Pola</th>
                  <th className="th w-24 text-right">Inspeksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.items.map((r) => (
                  <tr key={r.reviewId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="td max-w-[140px] truncate font-medium" title={r.userName}>
                      {r.userName}
                    </td>
                    <td className="td align-top">
                      <p className="line-clamp-2 break-words text-[13px] leading-relaxed text-slate-700 [overflow-wrap:anywhere] dark:text-slate-300">
                        {r.content}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <Stars n={r.score} />
                    </td>
                    <td className="td whitespace-nowrap">
                      <LabelChip label={r.actual_label} />
                    </td>
                    <td className="td whitespace-nowrap opacity-85">
                      <LabelChip label={r.pred_nb} />
                    </td>
                    <td className="td whitespace-nowrap opacity-85">
                      <LabelChip label={r.pred_knn} />
                    </td>
                    <td className="td">
                      <div className="flex flex-wrap gap-1">
                        {r.patterns.map((p) => {
                          const info = PATTERN_INFO[p] || PATTERN_INFO.Lainnya
                          return (
                            <span
                              key={p}
                              className="chip border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {info.short}
                            </span>
                          )
                        })}
                      </div>
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <button
                        className="btn-ghost !px-2.5 !py-1 text-xs"
                        onClick={() => setSel(r)}
                      >
                        Rincian
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={8} className="td py-10 text-center text-slate-500">
                      Tidak ditemukan dokumen yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.total_pages} total={data.total} onPage={setPage} />
        </div>
      )}
      <CompareModal row={sel} onClose={() => setSel(null)} />
    </>
  )
}

export default function Explorer({ summary }) {
  const [tab, setTab] = useState('data')

  return (
    <div className="space-y-6">
      <PageHeader
        section="Bagian § 5 · Korpus & Analisis Galat"
        title="Eksplorasi Korpus Bersih & Bedah Kesalahan Klasifikasi"
        desc={`Basis data interaktif N = ${num(summary.dataset.rows)} dokumen ulasan beserta analisis kualitatif terhadap ${summary.paper.error_analysis.both_wrong} sampel uji yang gagal diprediksi kedua model.`}
      />

      <div className="flex flex-wrap gap-1.5 border-b border-slate-300 pb-3 dark:border-slate-800">
        {[
          ['data', `5.1 Korpus Ulasan Bersih (N = ${num(summary.dataset.rows)})`],
          ['errors', `5.2 Analisis Galat Bersama (n = ${summary.paper.error_analysis.both_wrong})`],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              tab === id
                ? 'bg-[#1e3a6d] text-white dark:bg-blue-700'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <Card
        code={tab === 'data' ? 'Tabel 5.2' : 'Daftar Galat'}
        title={tab === 'data' ? 'Basis Data Ulasan Pemain Genshin Impact' : 'Dokumen Uji dengan Kegagalan Klasifikasi Ganda'}
        subtitle={
          tab === 'data'
            ? 'Pilih tombol "Rincian Teks" untuk memeriksa perubahan teks dari bentuk mentah ke representasi fitur model'
            : 'Kasus pada himpunan uji (n = 1.595) ketika prediksi MNB ≠ label aktual dan prediksi KNN ≠ label aktual'
        }
      >
        {tab === 'data' ? <DatasetTab /> : <ErrorsTab />}
      </Card>
    </div>
  )
}
