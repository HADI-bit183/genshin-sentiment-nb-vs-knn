import { useEffect, useState, useCallback } from 'react'
import { Search, RotateCcw, LayoutGrid, List, X } from 'lucide-react'
import { PageHead, KpiTile, LabelChip, Loading, ErrorBox, Stars, Pager } from '../components/ui'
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
            className="mr-1 inline-block rounded bg-rose-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
          >
            {w}
          </mark>
        ) : (
          <span key={i}>{w} </span>
        )
      )}
  </span>
)

/* Modal Inspeksi Multi-Tab (Fitur lengkap, desain orisinal bersih) */
function DetailModal({ row, onClose }) {
  const [mTab, setMTab] = useState('raw')

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  if (!row) return null

  const rawWords = String(row.content || '').split(/\s+/).filter(Boolean).length
  const modelWords = String(row.teks_model || '').split(/\s+/).filter(Boolean).length
  const sentLabel = row.label || row.actual_label

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="box fade-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-zinc-900 dark:text-white">{row.userName}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-mono">{fmtDate(row.at)}</span>
              <span>·</span>
              <Stars n={row.score} />
              <span>·</span>
              <LabelChip label={sentLabel} />
            </div>
          </div>
          <button onClick={onClose} className="btn-outline !p-1.5" aria-label="Tutup">
            <X size={15} />
          </button>
        </div>

        {/* Sub-tab Multi-Tampilan */}
        <div className="flex gap-5 overflow-x-auto border-b border-zinc-200 px-6 pt-3 dark:border-zinc-800">
          {[
            ['raw', 'Ulasan Asli'],
            ['clean', 'Teks Bersih'],
            ['model', 'Fitur Model (teks_model)'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMTab(id)}
              className={`whitespace-nowrap pb-2.5 text-xs font-semibold transition-colors ${
                mTab === id
                  ? 'border-b-2 border-teal-700 text-teal-700 dark:border-teal-400 dark:text-teal-300'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-4 overflow-y-auto p-6 scrollbar-thin">
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-zinc-500">Kata Asli</p>
              <p className="mt-0.5 font-mono font-bold text-zinc-900 dark:text-white">{rawWords}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-zinc-500">Token Model</p>
              <p className="mt-0.5 font-mono font-bold text-zinc-900 dark:text-white">{modelWords}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-zinc-500">Token Negasi</p>
              <p className="mt-0.5 font-mono font-bold text-zinc-900 dark:text-white">
                {String(row.teks_model).includes('neg_') ? 'Ada' : 'Tidak ada'}
              </p>
            </div>
          </div>

          {mTab === 'raw' && (
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 text-sm leading-relaxed text-zinc-800 break-words [overflow-wrap:anywhere] dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200">
              {row.content}
            </div>
          )}
          {mTab === 'clean' && (
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 font-mono text-xs leading-relaxed text-zinc-800 break-words [overflow-wrap:anywhere] dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200">
              {row.teks_bersih || '(Tidak tersedia pada sampel error)'}
            </div>
          )}
          {mTab === 'model' && (
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 font-mono text-xs leading-relaxed text-zinc-800 break-words [overflow-wrap:anywhere] dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200">
              <Highlight text={row.teks_model} />
            </div>
          )}

          {row.pred_nb && (
            <div className="grid grid-cols-3 gap-2.5 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
              <div>
                <p className="text-zinc-500">Label Aktual</p>
                <div className="mt-1"><LabelChip label={row.actual_label} /></div>
              </div>
              <div>
                <p className="text-zinc-500">Prediksi NB</p>
                <div className="mt-1"><LabelChip label={row.pred_nb} /></div>
              </div>
              <div>
                <p className="text-zinc-500">Prediksi KNN</p>
                <div className="mt-1"><LabelChip label={row.pred_knn} /></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Explorer({ summary }) {
  const [mode, setMode] = useState('data')
  const [viewType, setViewType] = useState('cards')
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
    if (mode === 'data') {
      getReviews({ page, limit: 12, search: dq, label, score })
        .then(setData)
        .catch((e) => setErr(errMsg(e)))
        .finally(() => setLoading(false))
    } else {
      getErrors({ page, limit: 12, search: dq })
        .then(setData)
        .catch((e) => setErr(errMsg(e)))
        .finally(() => setLoading(false))
    }
  }, [mode, page, dq, label, score])

  useEffect(load, [load])
  useEffect(() => setPage(1), [mode, dq, label, score])

  const resetAll = () => {
    setQ('')
    setLabel('')
    setScore('')
    setMode('data')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHead
        tag="Korpus & Error Analysis"
        title="Eksplorasi 7.973 Ulasan Bersih & 195 Galat Bersama"
        desc="Telusuri ulasan dalam mode kartu maupun tabel, gunakan filter cepat, dan klik rincian untuk membandingkan teks mentah hingga representasi model."
        right={
          <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              onClick={() => setViewType('cards')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                viewType === 'cards' ? 'bg-zinc-900 text-white dark:bg-teal-600' : 'text-zinc-500'
              }`}
            >
              <LayoutGrid size={13} /> Kartu
            </button>
            <button
              onClick={() => setViewType('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                viewType === 'table' ? 'bg-zinc-900 text-white dark:bg-teal-600' : 'text-zinc-500'
              }`}
            >
              <List size={13} /> Tabel
            </button>
          </div>
        }
      />

      {/* Panel Pencarian & Filter Cepat */}
      <div className="box p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              className="field pl-9"
              placeholder={mode === 'data' ? 'Cari teks ulasan, nama pengguna, atau token…' : 'Cari dalam 195 ulasan galat…'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <select
              className="field"
              value={score}
              disabled={mode === 'errors'}
              onChange={(e) => setScore(e.target.value)}
            >
              <option value="">Semua Rating Bintang (1–5)</option>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>Rating {s}.0 ★</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button onClick={resetAll} className="btn-outline w-full">
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
          <span className="mr-1 text-[11px] font-semibold text-zinc-400">Filter cepat:</span>
          {[
            { id: 'all', text: `Semua (${num(summary.dataset.rows)})`, on: mode === 'data' && !label && !q, fn: () => { setMode('data'); setLabel(''); setQ('') } },
            { id: 'pos', text: 'Positif (3.028)', on: mode === 'data' && label === 'positif', fn: () => { setMode('data'); setLabel('positif') } },
            { id: 'neg', text: 'Negatif (4.945)', on: mode === 'data' && label === 'negatif', fn: () => { setMode('data'); setLabel('negatif') } },
            { id: 'skip', text: 'Kata "skip"', on: mode === 'data' && q === 'skip', fn: () => { setMode('data'); setQ('skip') } },
            { id: 'err', text: '195 Galat Kedua Model', on: mode === 'errors', fn: () => { setMode('errors'); setQ('') } },
          ].map((c) => (
            <button
              key={c.id}
              onClick={c.fn}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                c.on
                  ? 'bg-zinc-900 text-white dark:bg-teal-600'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {c.text}
            </button>
          ))}
        </div>
      </div>

      {mode === 'errors' && data?.pattern_counts && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile label="Total Galat Bersama" value={data.total_all} sub="12,2% dari 1.595 data uji" />
          <KpiTile label="Sentimen Campuran" value={data.pattern_counts['Sentimen campuran'] || 0} sub="Pujian sekaligus keluhan" />
          <KpiTile label="Cakupan Negasi" value={data.pattern_counts.Negasi || 0} sub="Negasi kompleks" />
          <KpiTile label="Sarkasme / Kontradiksi" value={data.pattern_counts['Sarkasme/rating kontradiktif'] || 0} sub="Teks vs rating berlawanan" />
        </div>
      )}

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={loading ? 'opacity-50 transition-opacity' : ''}>
          {viewType === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((r) => {
                const lab = r.label || r.actual_label
                const tokCount = String(r.teks_model || '').split(/\s+/).filter(Boolean).length
                return (
                  <article key={r.reviewId} className="box flex flex-col justify-between p-4 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">{r.userName}</p>
                          <p className="font-mono text-[11px] text-zinc-400">{fmtDate(r.at)}</p>
                        </div>
                        <Stars n={r.score} />
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <LabelChip label={lab} />
                        {mode === 'errors' && (
                          <span className="badge bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            NB: {r.pred_nb} · KNN: {r.pred_knn}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 line-clamp-3 break-words text-xs leading-relaxed text-zinc-600 [overflow-wrap:anywhere] dark:text-zinc-300">
                        {r.content}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800">
                      <span className="font-mono text-[11px] text-zinc-400">{tokCount} token model</span>
                      <button onClick={() => setSel(r)} className="font-semibold text-teal-700 hover:underline dark:text-teal-400">
                        Bandingkan teks →
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="box overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px]">
                  <thead>
                    <tr>
                      <th className="th">Pengguna</th>
                      <th className="th">Ulasan</th>
                      <th className="th">Rating</th>
                      <th className="th">Label</th>
                      {mode === 'errors' && <th className="th">NB / KNN</th>}
                      <th className="th text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {data.items.map((r) => (
                      <tr key={r.reviewId} className="hover:bg-[#FAFAFA] dark:hover:bg-zinc-900/40">
                        <td className="td max-w-[150px]">
                          <p className="truncate font-medium text-zinc-900 dark:text-white">{r.userName}</p>
                          <p className="font-mono text-[10px] text-zinc-400">{fmtDate(r.at)}</p>
                        </td>
                        <td className="td max-w-md">
                          <p className="line-clamp-2 break-words text-xs text-zinc-600 [overflow-wrap:anywhere] dark:text-zinc-300">
                            {r.content}
                          </p>
                        </td>
                        <td className="td whitespace-nowrap"><Stars n={r.score} /></td>
                        <td className="td whitespace-nowrap"><LabelChip label={r.label || r.actual_label} /></td>
                        {mode === 'errors' && (
                          <td className="td whitespace-nowrap font-mono text-xs text-rose-600">
                            {r.pred_nb} / {r.pred_knn}
                          </td>
                        )}
                        <td className="td whitespace-nowrap text-right">
                          <button onClick={() => setSel(r)} className="btn-outline !py-1 !px-2.5 text-xs">
                            Rincian
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Pager page={data.page} totalPages={data.total_pages} total={data.total} onPage={setPage} />
        </div>
      )}

      <DetailModal row={sel} onClose={() => setSel(null)} />
    </div>
  )
}
