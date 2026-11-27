import { useEffect, useState, useCallback } from 'react'
import { Search, Database, Bug, Eye, X, Filter, AlertOctagon } from 'lucide-react'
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
  <span className="leading-relaxed">
    {String(text)
      .split(/\s+/)
      .filter(Boolean)
      .map((w, i) =>
        w.startsWith('neg_') ? (
          <mark
            key={i}
            className="mr-1 inline-block rounded-md bg-rose-100 px-1.5 py-0.5 font-mono text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300"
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
    desc: 'Ulasan memuat pujian sekaligus keluhan (mis. "grafik bagus tapi gacha pelit").',
    bar: 'bg-violet-500',
    pill: 'bg-violet-50 text-violet-700 ring-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300',
  },
  Negasi: {
    short: 'Negasi kompleks',
    desc: 'Cakupan kata negasi bergeser sehingga tidak sepenuhnya tertangkap token neg_.',
    bar: 'bg-rose-500',
    pill: 'bg-rose-50 text-rose-700 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300',
  },
  'Slang/singkatan': {
    short: 'Slang / singkatan',
    desc: 'Istilah komunitas pemain gim atau singkatan di luar kamus normalisasi.',
    bar: 'bg-sky-500',
    pill: 'bg-sky-50 text-sky-700 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300',
  },
  'Sarkasme/rating kontradiktif': {
    short: 'Sarkasme / kontradiksi',
    desc: 'Nada sarkasme, ironi, atau teks bertolak belakang dengan skor bintang.',
    bar: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300',
  },
  Lainnya: {
    short: 'Lainnya',
    desc: 'Kasus ambigu lainnya atau potensi label noise dari pelabelan otomatis.',
    bar: 'bg-slate-400',
    pill: 'bg-slate-100 text-slate-600 ring-slate-400/20 dark:bg-slate-800 dark:text-slate-300',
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
    ['content — Ulasan Asli Pengguna', row.content, 'border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-800/50', false],
    ['teks_bersih — Hasil Cleaning, Normalisasi, Stopword & Stemming', row.teks_bersih, 'border-indigo-200/80 bg-indigo-50/50 dark:border-indigo-500/30 dark:bg-indigo-500/10', false],
    ['teks_model — Input Vektorisasi (+ Penanganan Negasi)', row.teks_model, 'border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-500/10', true],
  ]

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold text-slate-900 dark:text-white">
              {row.userName}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{fmtDate(row.at)}</span>
              <span>·</span>
              <Stars n={row.score} />
              <span>·</span>
              <LabelChip label={row.label || row.actual_label} />
            </div>
          </div>
          <button className="btn-ghost shrink-0 !p-2" onClick={onClose} aria-label="Tutup modal">
            <X size={17} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="space-y-3.5 overflow-y-auto p-5 scrollbar-thin sm:p-6">
          {blocks
            .filter((b) => b[1] !== undefined && b[1] !== null)
            .map(([title, val, cls, hl]) => {
              const tokenCount = String(val).split(/\s+/).filter(Boolean).length
              return (
                <div key={title} className={`rounded-xl border p-4 ${cls}`}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {title}
                    </p>
                    <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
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
            <div className="grid grid-cols-1 gap-3 pt-1 text-center text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="mb-1.5 text-xs font-semibold text-slate-500">Label Aktual (IndoRoBERTa)</p>
                <LabelChip label={row.actual_label} />
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <p className="mb-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">Prediksi Naive Bayes</p>
                <LabelChip label={row.pred_nb} />
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
                <p className="mb-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">Prediksi KNN</p>
                <LabelChip label={row.pred_knn} />
              </div>
            </div>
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
      {/* Filter Toolbar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Cari isi ulasan, nama pengguna, atau token teks bersih…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
            {[
              ['', 'Semua'],
              ['positif', 'Positif'],
              ['negatif', 'Negatif'],
            ].map(([v, l]) => (
              <button
                key={l}
                onClick={() => setLabel(v)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  label === v
                    ? v === 'positif'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : v === 'negatif'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <select
            className="input !w-auto min-w-[155px] !py-2 text-xs font-semibold"
            value={score}
            onChange={(e) => setScore(e.target.value)}
          >
            <option value="">Semua Rating (1–5)</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>
                {'★'.repeat(s)} ({s} Bintang)
              </option>
            ))}
          </select>
        </div>
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-55' : ''}`}>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <table className="w-full min-w-[880px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="th w-40">Pengguna</th>
                  <th className="th w-28">Tanggal</th>
                  <th className="th">Ulasan Asli</th>
                  <th className="th w-28">Rating</th>
                  <th className="th w-28">Sentimen</th>
                  <th className="th w-32 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {data.items.map((r) => (
                  <tr key={r.reviewId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="td max-w-[160px] truncate font-semibold text-slate-800 dark:text-slate-100" title={r.userName}>
                      {r.userName}
                    </td>
                    <td className="td whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                      {fmtDate(r.at)}
                    </td>
                    <td className="td align-top">
                      <p className="line-clamp-2 break-words text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                        {r.content}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap">
                      <Stars n={r.score} />
                    </td>
                    <td className="td whitespace-nowrap">
                      <LabelChip label={r.label} />
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <button
                        className="btn-ghost !px-3 !py-1.5 text-xs"
                        onClick={() => setSel(r)}
                      >
                        <Eye size={14} /> Bandingkan
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={6} className="td py-12 text-center text-slate-500">
                      Tidak ditemukan ulasan yang sesuai dengan kriteria pencarian.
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
        <div className="mb-6 grid gap-5 xl:grid-cols-12">
          {/* Summary Highlight Card */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-rose-600 via-rose-500 to-orange-500 p-5 text-white shadow-lg shadow-rose-500/20 xl:col-span-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-inset ring-white/25">
                <AlertOctagon size={14} /> Error Bersama
              </div>
              <p className="mt-4 text-4xl font-extrabold tabular-nums sm:text-5xl">{data.total_all}</p>
              <p className="mt-2 text-sm leading-relaxed text-rose-50">
                ulasan data uji gagal diklasifikasikan dengan tepat oleh <b>kedua algoritma</b> ({num((data.total_all / 1595) * 100, 1)}% dari 1.595 sampel uji).
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/15 pt-3 text-xs font-semibold tabular-nums">
              <span className="rounded-full bg-slate-950/25 px-3 py-1">
                Aktual Negatif: {data.actual_label_counts.negatif || 0}
              </span>
              <span className="rounded-full bg-slate-950/25 px-3 py-1">
                Aktual Positif: {data.actual_label_counts.positif || 0}
              </span>
            </div>
          </div>

          {/* Heuristic Pattern Breakdown */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/30 xl:col-span-8">
            <div className="mb-3">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                Distribusi Pola Kesalahan (Kategorisasi Heuristik)
              </p>
              <p className="sub text-xs">
                Satu ulasan dapat mengandung lebih dari satu pola kebahasaan yang memicu salah klasifikasi pada ruang fitur TF-IDF.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(PATTERN_INFO).map(([k, info]) => {
                const v = pc[k] || 0
                const pctVal = (v / data.total_all) * 100
                return (
                  <div
                    key={k}
                    className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{info.short}</span>
                      <span className="font-semibold text-slate-500">
                        {v} ({num(pctVal, 0)}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${info.bar}`} style={{ width: `${pctVal}%` }} />
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {info.desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-10"
          placeholder="Telusuri kata kunci pada 195 ulasan yang salah diprediksi kedua model…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-55' : ''}`}>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <table className="w-full min-w-[980px]">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="th w-36">Pengguna</th>
                  <th className="th">Ulasan</th>
                  <th className="th w-24">Rating</th>
                  <th className="th w-24">Aktual</th>
                  <th className="th w-24">Pred. NB</th>
                  <th className="th w-24">Pred. KNN</th>
                  <th className="th w-52">Pola Terdeteksi</th>
                  <th className="th w-20 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {data.items.map((r) => (
                  <tr key={r.reviewId} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30">
                    <td className="td max-w-[145px] truncate font-semibold text-slate-800 dark:text-slate-100" title={r.userName}>
                      {r.userName}
                    </td>
                    <td className="td align-top">
                      <p className="line-clamp-2 break-words text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                        {r.content}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap">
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
                      <div className="flex flex-wrap gap-1.5">
                        {r.patterns.map((p) => {
                          const info = PATTERN_INFO[p] || PATTERN_INFO.Lainnya
                          return (
                            <span
                              key={p}
                              className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${info.pill}`}
                            >
                              {info.short}
                            </span>
                          )
                        })}
                      </div>
                    </td>
                    <td className="td whitespace-nowrap text-right">
                      <button
                        className="btn-ghost !px-2.5 !py-1.5 text-xs"
                        onClick={() => setSel(r)}
                        title="Lihat perbandingan teks"
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={8} className="td py-12 text-center text-slate-500">
                      Tidak ada ulasan yang cocok dengan kata kunci pencarian.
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
        eyebrow="05 · Eksplorasi & Error Analysis"
        title="Dataset Explorer & Analisis 195 Kesalahan"
        desc={`Telusuri keseluruhan ${num(summary.dataset.rows)} ulasan bersih beserta transformasi teksnya, atau pelajari ${summary.paper.error_analysis.both_wrong} sampel uji yang gagal diklasifikasikan oleh kedua algoritma.`}
      />

      {/* Tab Selector */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:inline-flex">
        {[
          ['data', `Dataset Explorer (${num(summary.dataset.rows)})`, Database],
          ['errors', `Analisis ${summary.paper.error_analysis.both_wrong} Kesalahan`, Bug],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
              tab === id
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <Card
        title={tab === 'data' ? 'Penjelajah Dataset Bersih' : 'Daftar Ulasan yang Salah Diprediksi Kedua Model'}
        subtitle={
          tab === 'data'
            ? 'Gunakan pencarian dan filter, lalu klik "Bandingkan" untuk meninjau hasil preprocessing tiap baris'
            : 'Sampel himpunan uji (n = 1.595) ketika prediksi Naive Bayes ≠ aktual sekaligus KNN ≠ aktual'
        }
        icon={tab === 'data' ? Filter : Bug}
      >
        {tab === 'data' ? <DatasetTab /> : <ErrorsTab />}
      </Card>
    </div>
  )
}
