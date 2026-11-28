import { useEffect, useState, useCallback } from 'react'
import { Search, X } from 'lucide-react'
import { SubBar, ColorDot, LabelChip, Loading, ErrorBox, Stars, Pager } from '../components/ui'
import { getReviews, getErrors, errMsg } from '../api'
import { num, fmtDate, COLORS } from '../lib/format'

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
            className="mr-1 inline-block rounded bg-[#fdeceb] px-1.5 py-0.5 font-mono text-xs font-medium text-[#b91c2c] dark:bg-rose-500/20 dark:text-rose-300"
          >
            {w}
          </mark>
        ) : (
          <span key={i}>{w} </span>
        )
      )}
  </span>
)

const PATTERN_META = [
  ['Sentimen campuran', 'Memuat pujian sekaligus keluhan', COLORS.neg],
  ['Negasi', 'Pergeseran cakupan kata negasi', COLORS.knn],
  ['Slang/singkatan', 'Istilah komunitas di luar kamus baku', COLORS.pos],
  ['Sarkasme/rating kontradiktif', 'Ironi atau kontradiksi skor rating', COLORS.navy],
  ['Lainnya', 'Ambiguitas konteks / label noise', COLORS.plum],
]

function CompareModal({ row, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  if (!row) return null

  const blocks = [
    ['Ulasan asli (content)', row.content, false],
    ['Teks bersih (cleaning, normalisasi, stemming)', row.teks_bersih, false],
    ['Teks model (+ penggabungan negasi)', row.teks_model, true],
  ]

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4"
      onClick={onClose}
    >
      <div
        className="fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#e5e7eb] bg-white shadow-xl dark:border-slate-800 dark:bg-[#141922]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#eceef2] px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold text-[#111827] dark:text-white">
              {row.userName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#6b7280]">
              <span>{fmtDate(row.at)}</span>
              <span>·</span>
              <Stars n={row.score} />
              <span>·</span>
              <LabelChip label={row.label || row.actual_label} />
            </div>
          </div>
          <button className="text-[#9ca3af] hover:text-[#111827] dark:hover:text-white" onClick={onClose}>
            <X size={17} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6 scrollbar-thin">
          {blocks
            .filter((b) => b[1] !== undefined && b[1] !== null)
            .map(([title, val, hl]) => (
              <div key={title} className="rounded-md border border-[#eceef2] p-4 dark:border-slate-800">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#9ca3af]">
                  <span className="font-medium text-[#6b7280] dark:text-slate-400">{title}</span>
                  <span>{String(val).split(/\s+/).filter(Boolean).length} token</span>
                </div>
                <p className="break-words text-[13px] leading-relaxed text-[#1f2937] [overflow-wrap:anywhere] dark:text-slate-200">
                  {hl ? <Highlight text={val} /> : val}
                </p>
              </div>
            ))}

          {row.pred_nb && (
            <div className="grid grid-cols-3 gap-3 border-t border-[#eceef2] pt-4 text-xs dark:border-slate-800">
              <div>
                <p className="text-[#9ca3af]">Label aktual</p>
                <div className="mt-1"><LabelChip label={row.actual_label} /></div>
              </div>
              <div>
                <p className="text-[#9ca3af]">Prediksi NB</p>
                <div className="mt-1"><LabelChip label={row.pred_nb} /></div>
              </div>
              <div>
                <p className="text-[#9ca3af]">Prediksi KNN</p>
                <div className="mt-1"><LabelChip label={row.pred_knn} /></div>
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
    <div className="panel panel-pad fade-up">
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
          <input
            className="input pl-9"
            placeholder="Cari ulasan, nama pengguna, atau teks bersih…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['', 'Semua'],
            ['positif', 'Positif'],
            ['negatif', 'Negatif'],
          ].map(([v, l]) => (
            <button
              key={l}
              onClick={() => setLabel(v)}
              className={label === v ? 'pill-tab-active' : 'pill-tab-idle'}
            >
              {l}
            </button>
          ))}

          <select
            className="input ml-1 !w-auto min-w-[135px] !py-1.5 text-xs"
            value={score}
            onChange={(e) => setScore(e.target.value)}
          >
            <option value="">Semua rating</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>Rating {s}.0 ★</option>
            ))}
          </select>
        </div>
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr>
                  <th className="th w-36">Pengguna</th>
                  <th className="th w-28">Tanggal</th>
                  <th className="th">Ulasan</th>
                  <th className="th w-20">Rating</th>
                  <th className="th w-24">Sentimen</th>
                  <th className="th w-24 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                {data.items.map((r) => (
                  <tr key={r.reviewId} className="hover:bg-[#fafbfc] dark:hover:bg-slate-800/30">
                    <td className="td max-w-[150px] truncate font-medium text-[#111827] dark:text-white" title={r.userName}>
                      {r.userName}
                    </td>
                    <td className="td whitespace-nowrap text-xs text-[#9ca3af]">{fmtDate(r.at)}</td>
                    <td className="td align-top">
                      <p className="line-clamp-2 break-words text-[13px] leading-relaxed text-[#4b5563] [overflow-wrap:anywhere] dark:text-slate-300">
                        {r.content}
                      </p>
                    </td>
                    <td className="td whitespace-nowrap"><Stars n={r.score} /></td>
                    <td className="td whitespace-nowrap"><LabelChip label={r.label} /></td>
                    <td className="td whitespace-nowrap text-right">
                      <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => setSel(r)}>
                        Bandingkan
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={6} className="td py-12 text-center text-xs text-[#9ca3af]">
                      Tidak ada ulasan yang cocok dengan filter.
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
    </div>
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
    <div className="space-y-5 fade-up">
      {data && (
        /* Summary in exact reference "Funnel count" + "Reasons of leads lost" 2-column style */
        <div className="panel grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          <div className="p-6 sm:p-7">
            <h3 className="panel-title">Sebaran pola galat bersama</h3>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="metric-lg">{data.total_all}</span>
              <span className="text-xs text-[#6b7280]">ulasan salah di kedua model (12,2% dari data uji)</span>
            </div>

            <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              {PATTERN_META.map(([k, , col]) => {
                const v = pc[k] || 0
                return <div key={k} style={{ width: `${Math.max(6, (v / data.total_all) * 100)}%`, backgroundColor: col }} />
              })}
            </div>

            <div className="mt-5 space-y-3">
              {PATTERN_META.map(([k, desc, col]) => {
                const v = pc[k] || 0
                return (
                  <div key={k} className="grid grid-cols-[1fr_52px_48px] items-center gap-2 text-[13px]" title={desc}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ColorDot color={col} />
                      <span className="truncate text-[#374151] dark:text-slate-200">{k}</span>
                    </div>
                    <span className="text-right tabular-nums text-[#374151] dark:text-slate-200">{v}</span>
                    <span className="text-right tabular-nums text-[#9ca3af]">
                      {num((v / data.total_all) * 100, 0)}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="panel-title">Faktor penyebab kegagalan model</h3>
            <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-7">
              {PATTERN_META.slice(0, 4).map(([k, desc]) => {
                const v = pc[k] || 0
                return (
                  <div key={k}>
                    <p className="metric-md">{num((v / data.total_all) * 100, 0)}%</p>
                    <p className="mt-1.5 text-xs leading-snug text-[#6b7280] dark:text-slate-400">
                      {desc}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="panel panel-pad">
        <div className="relative mb-5">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
          <input
            className="input pl-9"
            placeholder="Cari di dalam 195 ulasan yang salah diprediksi kedua model…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {err && <ErrorBox msg={err} onRetry={load} />}
        {!data && loading && <Loading />}

        {data && (
          <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr>
                    <th className="th w-36">Pengguna</th>
                    <th className="th">Ulasan</th>
                    <th className="th w-20">Rating</th>
                    <th className="th w-24">Aktual</th>
                    <th className="th w-24">NB</th>
                    <th className="th w-24">KNN</th>
                    <th className="th w-48">Pola</th>
                    <th className="th w-20 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                  {data.items.map((r) => (
                    <tr key={r.reviewId} className="hover:bg-[#fafbfc] dark:hover:bg-slate-800/30">
                      <td className="td max-w-[140px] truncate font-medium text-[#111827] dark:text-white" title={r.userName}>
                        {r.userName}
                      </td>
                      <td className="td align-top">
                        <p className="line-clamp-2 break-words text-[13px] leading-relaxed text-[#4b5563] [overflow-wrap:anywhere] dark:text-slate-300">
                          {r.content}
                        </p>
                      </td>
                      <td className="td whitespace-nowrap"><Stars n={r.score} /></td>
                      <td className="td whitespace-nowrap"><LabelChip label={r.actual_label} /></td>
                      <td className="td whitespace-nowrap opacity-80"><LabelChip label={r.pred_nb} /></td>
                      <td className="td whitespace-nowrap opacity-80"><LabelChip label={r.pred_knn} /></td>
                      <td className="td">
                        <div className="flex flex-wrap gap-1">
                          {r.patterns.map((p) => (
                            <span key={p} className="chip bg-[#f4f5f7] text-[#4b5563] dark:bg-slate-800 dark:text-slate-300">
                              {p === 'Sarkasme/rating kontradiktif' ? 'Sarkasme' : p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="td whitespace-nowrap text-right">
                        <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => setSel(r)}>
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!data.items.length && (
                    <tr>
                      <td colSpan={8} className="td py-12 text-center text-xs text-[#9ca3af]">
                        Tidak ada ulasan yang cocok.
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
      </div>
    </div>
  )
}

export default function Explorer({ summary }) {
  const [tab, setTab] = useState('data')

  return (
    <div className="space-y-5">
      <SubBar
        tabs={[
          ['data', `Dataset Explorer (${num(summary.dataset.rows)})`],
          ['errors', `Analisis ${summary.paper.error_analysis.both_wrong} Kesalahan`],
        ]}
        active={tab}
        onChange={setTab}
        right="Klik baris untuk membandingkan teks asli vs teks_model"
      />
      {tab === 'data' ? <DatasetTab /> : <ErrorsTab />}
    </div>
  )
}
