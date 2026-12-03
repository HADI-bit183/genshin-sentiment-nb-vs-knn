import { useEffect, useState, useCallback } from 'react'
import { Search, RotateCcw, LayoutGrid, List, X, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react'
import { LabelChip, Loading, ErrorBox, Stars, Pager, SemanticKpi } from '../components/ui'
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
            className="mr-1 inline-block rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-mono text-xs font-bold text-rose-700"
          >
            {w}
          </mark>
        ) : (
          <span key={i}>{w} </span>
        )
      )}
  </span>
)

/* Multi-Tab Detail Modal (Exact BeachFinder "Detail & Tarif" Modal Style) */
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ocean-navy/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="fade-up flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scenic Modal Header Banner */}
        <div className="relative bg-gradient-to-br from-[#0B1C30] via-[#073B6B] to-[#0284C7] p-6 text-white sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-ocean-navy">
              Google Play Review
            </span>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/20 text-white hover:bg-white/30"
              aria-label="Tutup"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-md bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-ocean-navy">
              ★ Rating {row.score}.0
            </span>
            <span className="rounded-md bg-brand px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              Label: {sentLabel === 'positif' ? 'Positif' : 'Negatif'}
            </span>
          </div>

          <h3 className="mt-2 truncate text-2xl font-extrabold text-white">{row.userName}</h3>
          <p className="mt-1 font-mono text-xs text-white/80">
            Tanggal Ulasan: {fmtDate(row.at)} • ID: {String(row.reviewId).slice(0, 18)}…
          </p>
        </div>

        {/* Underline Modal Sub-Tabs */}
        <div className="flex gap-6 overflow-x-auto border-b border-ocean-outline/30 px-6 pt-3 no-scrollbar">
          {[
            ['raw', 'Ulasan Asli & Ringkasan'],
            ['clean', 'Perbandingan Teks Bersih'],
            ['model', 'Fitur Vektor (teks_model)'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMTab(id)}
              className={`whitespace-nowrap pb-3 text-xs sm:text-sm font-bold transition ${
                mTab === id
                  ? 'border-b-2 border-brand text-brand-deep'
                  : 'text-ocean-muted hover:text-ocean-navy'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="space-y-4 overflow-y-auto p-6 scrollbar-thin">
          {/* 4 Structured Stat Boxes */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-surface-low p-3.5">
              <p className="text-[11px] font-bold text-ocean-muted">Rating Pemain</p>
              <p className="mt-1 text-lg font-extrabold text-brand-deep">★ {row.score}.0 / 5</p>
            </div>
            <div className="rounded-xl bg-surface-low p-3.5">
              <p className="text-[11px] font-bold text-ocean-muted">Kata Mentah</p>
              <p className="mt-1 text-lg font-extrabold text-ocean-navy">{rawWords} kata</p>
            </div>
            <div className="rounded-xl bg-surface-low p-3.5">
              <p className="text-[11px] font-bold text-ocean-muted">Token Model</p>
              <p className="mt-1 text-lg font-extrabold text-ocean-navy">{modelWords} token</p>
            </div>
            <div className="rounded-xl bg-surface-low p-3.5">
              <p className="text-[11px] font-bold text-ocean-muted">Sentimen</p>
              <div className="mt-1"><LabelChip label={sentLabel} /></div>
            </div>
          </div>

          {mTab === 'raw' && (
            <div className="rounded-2xl border border-ocean-outline/30 bg-surface-low/50 p-4">
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-ocean-muted">
                Teks Ulasan Asli (content):
              </p>
              <p className="break-words text-sm leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">
                {row.content}
              </p>
            </div>
          )}

          {mTab === 'clean' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-ocean-outline/30 bg-surface-low/50 p-4">
                <p className="mb-1 text-xs font-extrabold uppercase text-ocean-muted">Ulasan Asli:</p>
                <p className="break-words text-sm leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">{row.content}</p>
              </div>
              {row.teks_bersih !== undefined && (
                <div className="rounded-2xl border border-sky-200 bg-brand-light/40 p-4">
                  <p className="mb-1 text-xs font-extrabold uppercase text-brand-deep">
                    Teks Bersih (Cleaning + Normalisasi Slang + Stopword + Stemming):
                  </p>
                  <p className="break-words font-mono text-xs leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">
                    {row.teks_bersih}
                  </p>
                </div>
              )}
            </div>
          )}

          {mTab === 'model' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="mb-1.5 text-xs font-extrabold uppercase text-emerald-800">
                Representasi Masukan TF-IDF (teks_model + neg_&lt;kata&gt;):
              </p>
              <p className="break-words text-sm leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">
                <Highlight text={row.teks_model} />
              </p>
            </div>
          )}

          {row.pred_nb && (
            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-center text-xs">
              <div>
                <p className="font-bold text-ocean-muted">Aktual (IndoRoBERTa)</p>
                <div className="mt-1"><LabelChip label={row.actual_label} /></div>
              </div>
              <div>
                <p className="font-bold text-ocean-muted">Prediksi MNB</p>
                <div className="mt-1"><LabelChip label={row.pred_nb} /></div>
              </div>
              <div>
                <p className="font-bold text-ocean-muted">Prediksi KNN</p>
                <div className="mt-1"><LabelChip label={row.pred_knn} /></div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-ocean-outline/30 px-6 py-4">
          <span className="text-xs font-bold text-ocean-muted">
            Sumber: Korpus Bersih Genshin Impact
          </span>
          <button onClick={onClose} className="btn-brand !py-2 !px-5 text-xs">
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Explorer({ summary }) {
  const [mode, setMode] = useState('data') // 'data' | 'errors'
  const [viewType, setViewType] = useState('cards') // 'cards' | 'table'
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
    <div>
      {/* Search & Category Filter Card (Exact BeachFinder Tab 1 Filter Panel) */}
      <div className="card-coastal mb-8 p-4 sm:p-5">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ocean-muted" />
            <input
              className="input-coastal pl-10"
              placeholder={
                mode === 'data'
                  ? 'Cari teks ulasan, nama pemain, atau token bersih…'
                  : 'Cari di dalam 195 ulasan yang salah diprediksi kedua model…'
              }
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="md:col-span-4">
            <select
              className="input-coastal"
              value={score}
              disabled={mode === 'errors'}
              onChange={(e) => setScore(e.target.value)}
            >
              <option value="">Semua Skor Bintang (1–5)</option>
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s} value={s}>★ Rating {s} Bintang</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button onClick={resetAll} className="btn-soft w-full">
              <RotateCcw size={14} /> Reset Filter
            </button>
          </div>
        </div>

        {/* Filter Chips Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ocean-outline/20 pt-3.5">
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-ocean-muted">
            FILTER KATEGORI:
          </span>
          {[
            { id: 'all', text: `Semua Korpus (${num(summary.dataset.rows)})`, active: mode === 'data' && label === '' && !q, fn: () => { setMode('data'); setLabel(''); setQ('') } },
            { id: 'pos', text: '✅ Sentimen Positif (3.028)', active: mode === 'data' && label === 'positif', fn: () => { setMode('data'); setLabel('positif') } },
            { id: 'neg', text: '⚠️ Sentimen Negatif (4.945)', active: mode === 'data' && label === 'negatif', fn: () => { setMode('data'); setLabel('negatif') } },
            { id: 'skip', text: '💬 Keluhan "skip"', active: mode === 'data' && q === 'skip', fn: () => { setMode('data'); setQ('skip') } },
            { id: 'errors', text: `🚨 195 Galat Kedua Model`, active: mode === 'errors', fn: () => { setMode('errors'); setQ('') } },
          ].map((c) => (
            <button
              key={c.id}
              onClick={c.fn}
              className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                c.active
                  ? 'bg-brand font-bold text-white shadow-xs'
                  : 'border border-ocean-outline/30 bg-surface-low font-semibold text-ocean-navy hover:bg-surface-container'
              }`}
            >
              {c.text}
            </button>
          ))}
        </div>
      </div>

      {/* Error Analysis KPI Summary when in 195 Errors mode */}
      {mode === 'errors' && data?.pattern_counts && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SemanticKpi
            tone="rose"
            label="Total Galat Bersama"
            value={data.total_all}
            sub="12,2% dari 1.595 sampel uji gagal di kedua model"
          />
          <SemanticKpi
            tone="amber"
            label="Sentimen Campuran"
            value={data.pattern_counts['Sentimen campuran'] || 0}
            sub="Memuji sekaligus mengeluh dalam satu ulasan"
          />
          <SemanticKpi
            tone="orange"
            label="Cakupan Negasi"
            value={data.pattern_counts.Negasi || 0}
            sub="Pergeseran makna negasi kompleks"
          />
          <SemanticKpi
            tone="sky"
            label="Sarkasme / Kontradiktif"
            value={data.pattern_counts['Sarkasme/rating kontradiktif'] || 0}
            sub="Teks bertolak belakang dengan rating bintang"
          />
        </div>
      )}

      {/* Catalog Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ocean-navy">
            {mode === 'data' ? 'Katalog Ulasan Bersih Pemain Genshin Impact' : 'Daftar 195 Ulasan yang Gagal Diprediksi Kedua Model'}
          </h2>
          <p className="text-xs font-medium text-ocean-muted">
            Menampilkan {data ? num(data.items.length) : 0} dari total {data ? num(data.total) : 0} ulasan terdaftar
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-ocean-outline/30 bg-white p-1">
          <button
            onClick={() => setViewType('cards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              viewType === 'cards' ? 'bg-brand text-white' : 'text-ocean-muted hover:text-ocean-navy'
            }`}
          >
            <LayoutGrid size={14} /> Kartu
          </button>
          <button
            onClick={() => setViewType('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              viewType === 'table' ? 'bg-brand text-white' : 'text-ocean-muted hover:text-ocean-navy'
            }`}
          >
            <List size={14} /> Tabel
          </button>
        </div>
      </div>

      {err && <ErrorBox msg={err} onRetry={load} />}
      {!data && loading && <Loading />}

      {data && (
        <div className={loading ? 'opacity-55 transition' : ''}>
          {viewType === 'cards' ? (
            /* 4-Column Card Grid (Exact BeachFinder Card Anatomy) */
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.items.map((r) => {
                const lab = r.label || r.actual_label
                const isPos = lab === 'positif'
                const tokCount = String(r.teks_model || '').split(/\s+/).filter(Boolean).length
                return (
                  <article
                    key={r.reviewId}
                    className="card-coastal-hover group flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      {/* Card Top Banner */}
                      <div
                        className={`relative flex h-24 flex-col justify-between p-3.5 text-white ${
                          mode === 'errors'
                            ? 'bg-gradient-to-br from-[#3B122B] via-[#6D1B3B] to-[#BE123C]'
                            : isPos
                              ? 'bg-gradient-to-br from-[#0B1C30] via-[#064E5B] to-[#0D9488]'
                              : 'bg-gradient-to-br from-[#0B1C30] via-[#1E3A5F] to-[#0284C7]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate rounded-full bg-black/35 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-sm">
                            {fmtDate(r.at)}
                          </span>
                          <span className="rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-extrabold text-ocean-navy">
                            ★ {r.score}.0
                          </span>
                        </div>
                        <p className="truncate text-sm font-extrabold drop-shadow">
                          {r.userName}
                        </p>
                      </div>

                      {/* Card Body */}
                      <div className="p-4">
                        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                          <LabelChip label={lab} />
                          {mode === 'errors' && (
                            <span className="chip border border-amber-200 bg-amber-50 text-amber-700">
                              <AlertTriangle size={11} /> Salah di NB &amp; KNN
                            </span>
                          )}
                        </div>

                        <p className="line-clamp-3 min-h-[60px] break-words text-xs leading-relaxed text-ocean-navy [overflow-wrap:anywhere]">
                          {r.content}
                        </p>

                        {/* Structured Gray-Blue Info Box */}
                        <div className="mt-3 space-y-1 rounded-xl bg-surface-low/80 p-2.5 text-[11px]">
                          <div className="flex justify-between">
                            <span className="text-ocean-muted">Token Model:</span>
                            <b className="font-mono text-brand-deep">{tokCount} token</b>
                          </div>
                          {mode === 'errors' ? (
                            <div className="flex justify-between">
                              <span className="text-ocean-muted">Prediksi NB / KNN:</span>
                              <b className="text-rose-700">{r.pred_nb} / {r.pred_knn}</b>
                            </div>
                          ) : (
                            <div className="flex justify-between">
                              <span className="text-ocean-muted">Negasi (neg_):</span>
                              <b className="text-ocean-navy">
                                {String(r.teks_model).includes('neg_') ? 'Terdeteksi' : 'Tidak ada'}
                              </b>
                            </div>
                          )}
                        </div>

                        {r.patterns && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {r.patterns.map((pt) => (
                              <span key={pt} className="rounded-md bg-surface-low px-2 py-0.5 text-[10px] font-bold text-ocean-muted">
                                {pt}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between border-t border-ocean-outline/20 px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ocean-muted">
                        <ShieldCheck size={13} className="text-brand" /> IndoRoBERTa
                      </span>
                      <button
                        onClick={() => setSel(r)}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-deep"
                      >
                        Detail &amp; Teks <ArrowRight size={12} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            /* Table View (BeachFinder BMKG Table Style) */
            <div className="overflow-hidden rounded-2xl border border-ocean-outline/30 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[840px]">
                  <thead>
                    <tr>
                      <th className="th-coastal">Nama Pemain</th>
                      <th className="th-coastal">Ulasan Asli</th>
                      <th className="th-coastal">Rating</th>
                      <th className="th-coastal">Label</th>
                      {mode === 'errors' && <th className="th-coastal">Prediksi NB / KNN</th>}
                      <th className="th-coastal text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ocean-outline/15">
                    {data.items.map((r) => (
                      <tr key={r.reviewId} className="hover:bg-surface-low/60">
                        <td className="td-coastal max-w-[160px]">
                          <p className="truncate font-bold text-ocean-navy">{r.userName}</p>
                          <p className="text-[11px] text-ocean-muted">{fmtDate(r.at)}</p>
                        </td>
                        <td className="td-coastal max-w-md">
                          <p className="line-clamp-2 break-words text-xs leading-relaxed text-ocean-muted [overflow-wrap:anywhere]">
                            {r.content}
                          </p>
                        </td>
                        <td className="td-coastal whitespace-nowrap"><Stars n={r.score} /></td>
                        <td className="td-coastal whitespace-nowrap">
                          <LabelChip label={r.label || r.actual_label} />
                        </td>
                        {mode === 'errors' && (
                          <td className="td-coastal whitespace-nowrap text-xs font-bold text-rose-700">
                            {r.pred_nb} / {r.pred_knn}
                          </td>
                        )}
                        <td className="td-coastal whitespace-nowrap text-right">
                          <button
                            onClick={() => setSel(r)}
                            className="inline-flex items-center gap-1 rounded-lg bg-surface-low px-3 py-1.5 text-xs font-bold text-brand-deep transition hover:bg-brand hover:text-white"
                          >
                            Cek Teks &amp; Detail →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <Pager
            page={data.page}
            totalPages={data.total_pages}
            total={data.total}
            unit="ulasan"
            onPage={setPage}
          />
        </div>
      )}

      <DetailModal row={sel} onClose={() => setSel(null)} />
    </div>
  )
}
