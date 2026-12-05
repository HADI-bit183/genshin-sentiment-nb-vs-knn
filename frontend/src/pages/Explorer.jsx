import { useEffect, useState, useCallback } from 'react'
import { Search, RotateCcw, LayoutGrid, List, X, Download } from 'lucide-react'
import { PageHero, LabelChip, Loading, ErrorBox, Stars, Pager } from '../components/ui'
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
            className="mr-1 inline-block rounded-full bg-[#FFE4E4] px-2 py-0.5 font-mono text-xs font-bold text-[#B93838] ring-1 ring-[#F5A3A3]"
          >
            {w}
          </mark>
        ) : (
          <span key={i}>{w} </span>
        )
      )}
  </span>
)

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3423]/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#E6CEAE] bg-gradient-to-r from-[#E4F8FD] via-[#FFF8E4] to-[#E8FBE8] px-7 py-5">
          <div className="min-w-0">
            <h3 className="truncate font-genshin text-lg font-bold text-[#C86D2D]">{row.userName}</h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#6E533E]">
              <span className="font-mono">{fmtDate(row.at)}</span>
              <span>·</span>
              <Stars n={row.score} />
              <span>·</span>
              <LabelChip label={sentLabel} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#D4B08A] bg-white text-[#6B4426] hover:bg-[#FFF5E0]"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex gap-5 overflow-x-auto border-b-2 border-[#EFE0CA] px-7 pt-3">
          {[
            ['raw', 'Ulasan Asli'],
            ['clean', 'Teks Bersih'],
            ['model', 'Fitur Model (teks_model)'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMTab(id)}
              className={`whitespace-nowrap pb-3 text-xs font-bold transition-colors ${
                mTab === id ? 'border-b-2 border-[#C86D2D] text-[#C86D2D]' : 'text-[#8C6E54] hover:text-[#4A3423]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-4 overflow-y-auto p-7">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-2xl border-2 border-[#EAD6BB] bg-[#FFF8EB] p-3.5">
              <p className="text-[#7B614C]">Kata Asli</p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#4A3423]">{rawWords}</p>
            </div>
            <div className="rounded-2xl border-2 border-[#EAD6BB] bg-[#FFF8EB] p-3.5">
              <p className="text-[#7B614C]">Token Model</p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#4A3423]">{modelWords}</p>
            </div>
            <div className="rounded-2xl border-2 border-[#EAD6BB] bg-[#FFF8EB] p-3.5">
              <p className="text-[#7B614C]">Token Negasi</p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#C86D2D]">
                {String(row.teks_model).includes('neg_') ? 'Ada' : 'Tidak'}
              </p>
            </div>
          </div>

          {mTab === 'raw' && (
            <div className="rounded-2xl border-2 border-[#EAD6BB] bg-white p-4 text-sm leading-relaxed text-[#4A3423] break-words [overflow-wrap:anywhere]">
              {row.content}
            </div>
          )}
          {mTab === 'clean' && (
            <div className="rounded-2xl border-2 border-[#EAD6BB] bg-white p-4 font-mono text-xs leading-relaxed text-[#4A3423] break-words [overflow-wrap:anywhere]">
              {row.teks_bersih || '(Tidak tersedia pada baris error)'}
            </div>
          )}
          {mTab === 'model' && (
            <div className="rounded-2xl border-2 border-[#7AD6BA] bg-[#EFFCF7] p-4 font-mono text-xs leading-relaxed text-[#4A3423] break-words [overflow-wrap:anywhere]">
              <Highlight text={row.teks_model} />
            </div>
          )}

          {row.pred_nb && (
            <div className="grid grid-cols-3 gap-3 border-t-2 border-[#EFE0CA] pt-4 text-xs">
              <div>
                <p className="text-[#7B614C]">Aktual</p>
                <div className="mt-1"><LabelChip label={row.actual_label} /></div>
              </div>
              <div>
                <p className="text-[#7B614C]">Prediksi NB</p>
                <div className="mt-1"><LabelChip label={row.pred_nb} /></div>
              </div>
              <div>
                <p className="text-[#7B614C]">Prediksi KNN</p>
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

  const exportCsv = () => {
    if (!data?.items?.length) return
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const header = ['userName', 'at', 'score', 'label', 'content', 'teks_model']
    const lines = [
      header.join(','),
      ...data.items.map((r) =>
        [r.userName, r.at, r.score, r.label || r.actual_label, r.content, r.teks_model].map(esc).join(',')
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = mode === 'errors' ? 'galat_kedua_model_genshin.csv' : 'korpus_ulasan_genshin.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <PageHero
        badge="Korpus Bersih & Error Analysis"
        title="Eksplorasi 7.973 Ulasan & 195 Galat Bersama"
        desc="Cari ulasan, saring berdasarkan sentimen atau skor bintang, beralih antara mode kartu dan tabel, serta bandingkan teks mentah terhadap representasi model."
        right={
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={exportCsv} disabled={!data?.items?.length} className="btn-white !py-1.5 !px-3.5 text-xs">
              <Download size={13} /> Ekspor CSV
            </button>
            <div className="inline-flex rounded-full border-2 border-[#D4B08A] bg-white p-1">
              <button
                onClick={() => setViewType('cards')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  viewType === 'cards' ? 'bg-[#ECC44E] text-[#5B381B]' : 'text-[#7B614C]'
                }`}
              >
                <LayoutGrid size={13} /> Kartu
              </button>
              <button
                onClick={() => setViewType('table')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  viewType === 'table' ? 'bg-[#ECC44E] text-[#5B381B]' : 'text-[#7B614C]'
                }`}
              >
                <List size={13} /> Tabel
              </button>
            </div>
          </div>
        }
        character={{
          img: 'images/char-pyro.jpg',
          name: 'Klee · Mondstadt',
          element: 'PYRO · KORPUS',
          role: 'Inspektor 195 Galat Model',
        }}
      />

      {/* Search & Quick Filter Pills */}
      <div className="white-card !p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#C86D2D]" />
            <input
              className="input-soft pl-10"
              placeholder={mode === 'data' ? 'Cari ulasan, nama pemain, atau token bersih…' : 'Cari dalam 195 ulasan galat…'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <select
              className="input-soft"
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
            <button onClick={resetAll} className="btn-white w-full">
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-[#EFE0CA] pt-4">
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
              className={c.on ? 'btn-ink !py-1.5 !px-3.5 text-xs' : 'btn-white !py-1.5 !px-3.5 text-xs'}
            >
              {c.text}
            </button>
          ))}
        </div>
      </div>

      {mode === 'errors' && data?.pattern_counts && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="mint-card-glow rounded-3xl p-5">
            <p className="text-xs font-bold text-[#117A63]">Total Galat Bersama</p>
            <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{data.total_all}</p>
            <p className="mt-1 text-xs text-[#117A63]">12,2% dari 1.595 uji</p>
          </div>
          <div className="soft-card !p-5">
            <p className="text-xs font-bold text-[#C86D2D]">Sentimen Campuran</p>
            <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{data.pattern_counts['Sentimen campuran'] || 0}</p>
            <p className="mt-1 text-xs text-[#7B614C]">Pujian &amp; keluhan sekaligus</p>
          </div>
          <div className="soft-card !p-5">
            <p className="text-xs font-bold text-[#C86D2D]">Cakupan Negasi</p>
            <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{data.pattern_counts.Negasi || 0}</p>
            <p className="mt-1 text-xs text-[#7B614C]">Pergeseran makna negasi</p>
          </div>
          <div className="soft-card !p-5">
            <p className="text-xs font-bold text-[#C86D2D]">Sarkasme / Kontradiksi</p>
            <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{data.pattern_counts['Sarkasme/rating kontradiktif'] || 0}</p>
            <p className="mt-1 text-xs text-[#7B614C]">Teks vs skor berlawanan</p>
          </div>
        </div>
      )}

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={loading ? 'opacity-50 transition-opacity' : ''}>
          {viewType === 'cards' ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((r) => {
                const lab = r.label || r.actual_label
                const tokCount = String(r.teks_model || '').split(/\s+/).filter(Boolean).length
                return (
                  <article
                    key={r.reviewId}
                    className="soft-card flex flex-col justify-between !p-5 hover:border-[#C86D2D] hover:bg-white"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#4A3423]">{r.userName}</p>
                          <p className="font-mono text-[11px] text-[#8C6E54]">{fmtDate(r.at)}</p>
                        </div>
                        <Stars n={r.score} />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <LabelChip label={lab} />
                        {mode === 'errors' && (
                          <span className="chip-amber">NB: {r.pred_nb} · KNN: {r.pred_knn}</span>
                        )}
                      </div>

                      <p className="mt-3 line-clamp-3 break-words text-xs leading-relaxed text-[#6E533E] [overflow-wrap:anywhere]">
                        {r.content}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-[#EAD6BB] pt-3.5 text-xs">
                      <span className="font-mono text-[11px] text-[#8C6E54]">{tokCount} token</span>
                      <button
                        onClick={() => setSel(r)}
                        className="font-bold text-[#C86D2D] hover:text-[#117A63]"
                      >
                        Bandingkan Teks →
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border-[2.5px] border-[#C79F79] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px]">
                  <thead>
                    <tr>
                      <th className="th-clean">Pengguna</th>
                      <th className="th-clean">Ulasan</th>
                      <th className="th-clean">Rating</th>
                      <th className="th-clean">Label</th>
                      {mode === 'errors' && <th className="th-clean">NB / KNN</th>}
                      <th className="th-clean text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE0CA]">
                    {data.items.map((r) => (
                      <tr key={r.reviewId} className="hover:bg-[#FFF8EB]">
                        <td className="td-clean max-w-[150px]">
                          <p className="truncate font-bold text-[#4A3423]">{r.userName}</p>
                          <p className="font-mono text-[10px] text-[#8C6E54]">{fmtDate(r.at)}</p>
                        </td>
                        <td className="td-clean max-w-md">
                          <p className="line-clamp-2 break-words text-xs text-[#6E533E] [overflow-wrap:anywhere]">{r.content}</p>
                        </td>
                        <td className="td-clean whitespace-nowrap"><Stars n={r.score} /></td>
                        <td className="td-clean whitespace-nowrap"><LabelChip label={r.label || r.actual_label} /></td>
                        {mode === 'errors' && (
                          <td className="td-clean whitespace-nowrap font-mono text-xs font-bold text-[#B93838]">
                            {r.pred_nb} / {r.pred_knn}
                          </td>
                        )}
                        <td className="td-clean whitespace-nowrap text-right">
                          <button onClick={() => setSel(r)} className="btn-white !py-1.5 !px-3 text-xs">
                            Lihat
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
