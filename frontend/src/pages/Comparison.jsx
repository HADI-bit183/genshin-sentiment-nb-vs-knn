import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { SubBar, ColorDot, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

function MatrixPanel({ name, cm, accent }) {
  const [hover, setHover] = useState(null)
  const total = cm.tn + cm.fp + cm.fn + cm.tp
  const correct = cm.tn + cm.tp

  const rows = [
    {
      actual: 'Aktual Negatif',
      sum: cm.tn + cm.fp,
      cells: [
        { k: 'TN', v: cm.tn, ok: true, desc: 'Negatif diprediksi Negatif' },
        { k: 'FP', v: cm.fp, ok: false, desc: 'Negatif salah diprediksi Positif' },
      ],
    },
    {
      actual: 'Aktual Positif',
      sum: cm.fn + cm.tp,
      cells: [
        { k: 'FN', v: cm.fn, ok: false, desc: 'Positif salah diprediksi Negatif' },
        { k: 'TP', v: cm.tp, ok: true, desc: 'Positif diprediksi Positif' },
      ],
    },
  ]

  return (
    <div className="p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <h3 className="panel-title">{name}</h3>
        <ColorDot color={accent} />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="metric-lg">{num(correct)}</span>
        <span className="text-xs text-[#6b7280] dark:text-slate-400">
          prediksi tepat dari {num(total)} ({pct((correct / total) * 100, 2)})
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[290px]">
          <div className="mb-2 grid grid-cols-[110px_1fr_1fr] gap-2.5 text-center text-[11px] text-[#9ca3af]">
            <div className="text-left">Aktual \ Pred.</div>
            <div>Pred. Negatif</div>
            <div>Pred. Positif</div>
          </div>

          <div className="space-y-2.5">
            {rows.map((r) => (
              <div key={r.actual} className="grid grid-cols-[110px_1fr_1fr] items-center gap-2.5">
                <div>
                  <p className="text-xs font-medium text-[#374151] dark:text-slate-200">{r.actual}</p>
                  <p className="text-[11px] tabular-nums text-[#9ca3af]">n = {num(r.sum)}</p>
                </div>
                {r.cells.map((c) => {
                  const rowPct = (c.v / r.sum) * 100
                  return (
                    <div
                      key={c.k}
                      onMouseEnter={() => setHover({ ...c, rowPct })}
                      onMouseLeave={() => setHover(null)}
                      className={`relative cursor-default rounded-md border p-3.5 text-center transition-colors ${
                        c.ok
                          ? 'border-[#d3ebe7] bg-[#f3faf8] dark:border-teal-500/30 dark:bg-teal-500/10'
                          : 'border-[#f7dcd9] bg-[#fdf5f4] dark:border-rose-500/25 dark:bg-rose-500/10'
                      }`}
                    >
                      <p className="text-[10px] font-medium uppercase tracking-wider text-[#6b7280] dark:text-slate-400">
                        {c.k}
                      </p>
                      <p className="mt-0.5 text-2xl font-normal tabular-nums text-[#111827] dark:text-white">
                        {num(c.v)}
                      </p>
                      <p className="text-[11px] tabular-nums text-[#6b7280] dark:text-slate-400">
                        {pct(rowPct, 1)}
                      </p>

                      {hover?.k === c.k && (
                        <div className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded bg-[#2f343d] px-2.5 py-1 text-[11px] text-white shadow">
                          {c.desc} ({pct(rowPct, 2)})
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Comparison({ summary }) {
  const P = summary.paper
  const ev = P.evaluation
  const NB = ev.naive_bayes
  const KNN = ev.knn
  const M = P.mcnemar
  const t = useChartTheme()

  const [tab, setTab] = useState('all')

  const metrics = [
    { m: 'Accuracy', NB: NB.accuracy, KNN: KNN.accuracy },
    { m: 'Precision', NB: NB.precision_macro, KNN: KNN.precision_macro },
    { m: 'Recall', NB: NB.recall_macro, KNN: KNN.recall_macro },
    { m: 'F1-Macro', NB: NB.f1_macro, KNN: KNN.f1_macro },
  ]
  const time = [
    { m: 'Training', NB: NB.train_sec, KNN: KNN.train_sec },
    { m: 'Prediksi', NB: NB.predict_sec, KNN: KNN.predict_sec },
  ]
  const disc = M.nb_right_knn_wrong + M.nb_wrong_knn_right
  const bPct = (M.nb_right_knn_wrong / disc) * 100

  return (
    <div className="space-y-5">
      <SubBar
        tabs={[
          ['all', 'Semua Komparasi'],
          ['cm', 'Confusion Matrix'],
          ['stat', 'Waktu & Uji McNemar'],
        ]}
        active={tab}
        onChange={setTab}
        right={`Data uji n = ${num(ev.n_test)} ulasan`}
      />

      {tab === 'all' && (
        <>
          {/* Row 1: Grouped Bar | Radar */}
          <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            <div className="p-6 sm:p-7">
              <h3 className="panel-title">Empat metrik evaluasi utama</h3>
              <div className="mt-3 flex flex-wrap items-baseline gap-7">
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{pct(NB.accuracy)}</span>
                  <span className="text-xs text-[#6b7280]">Naive Bayes</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{pct(KNN.accuracy)}</span>
                  <span className="text-xs text-[#6b7280]">KNN</span>
                </div>
              </div>

              <div className="mt-5 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={metrics}
                    barGap={8}
                    barCategoryGap="26%"
                    margin={{ top: 20, right: 8, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid stroke={t.grid} vertical={false} />
                    <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} dy={6} />
                    <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                    <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.pos} radius={[3, 3, 0, 0]} maxBarSize={32}>
                      <LabelList dataKey="NB" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: t.label, fontSize: 10 }} />
                    </Bar>
                    <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[3, 3, 0, 0]} maxBarSize={32}>
                      <LabelList dataKey="KNN" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: t.label, fontSize: 10 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex items-center gap-6 text-xs text-[#4b5563] dark:text-slate-400">
                <span className="inline-flex items-center gap-2"><ColorDot color={COLORS.pos} /> Naive Bayes</span>
                <span className="inline-flex items-center gap-2"><ColorDot color={COLORS.knn} /> KNN</span>
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <h3 className="panel-title">Profil radar performa</h3>
                <span className="text-xs text-[#9ca3af]">Skala 65% – 85%</span>
              </div>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={metrics} outerRadius="64%" margin={{ top: 16, right: 44, bottom: 16, left: 44 }}>
                    <PolarGrid stroke={t.grid} />
                    <PolarAngleAxis dataKey="m" tick={{ fill: t.label, fontSize: 11 }} />
                    <PolarRadiusAxis domain={[65, 85]} tickCount={5} angle={45} tick={{ fill: t.axis, fontSize: 10 }} />
                    <Radar name="Naive Bayes" dataKey="NB" stroke={COLORS.pos} fill={COLORS.pos} fillOpacity={0.2} strokeWidth={2} />
                    <Radar name="KNN" dataKey="KNN" stroke={COLORS.knn} fill={COLORS.knn} fillOpacity={0.2} strokeWidth={2} />
                    <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Classification Report */}
          <div className="panel panel-pad fade-up">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="panel-title">Classification report per kelas</h3>
              <span className="text-xs text-[#9ca3af]">Keunggulan terbesar pada Recall Positif NB (0,78 vs 0,61)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr>
                    <th className="th">Kelas</th>
                    <th className="th text-right">NB Precision</th>
                    <th className="th text-right">NB Recall</th>
                    <th className="th text-right">NB F1</th>
                    <th className="th text-right">KNN Precision</th>
                    <th className="th text-right">KNN Recall</th>
                    <th className="th text-right">KNN F1</th>
                    <th className="th text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                  {[
                    ['Negatif', 'negatif'],
                    ['Positif', 'positif'],
                  ].map(([cls, key]) => {
                    const a = NB.per_class[key]
                    const b = KNN.per_class[key]
                    const isPos = key === 'positif'
                    return (
                      <tr key={key}>
                        <td className="td font-medium">{cls}</td>
                        <td className="td text-right">{num(a.precision, 2)}</td>
                        <td className="td text-right">
                          {isPos ? <span className="chip-pos font-semibold">{num(a.recall, 2)}</span> : num(a.recall, 2)}
                        </td>
                        <td className="td text-right">{num(a.f1, 2)}</td>
                        <td className="td text-right">{num(b.precision, 2)}</td>
                        <td className="td text-right">
                          {isPos ? <span className="chip-neg font-semibold">{num(b.recall, 2)}</span> : num(b.recall, 2)}
                        </td>
                        <td className="td text-right">{num(b.f1, 2)}</td>
                        <td className="td text-right text-[#6b7280]">{num(a.support)}</td>
                      </tr>
                    )
                  })}
                  <tr className="font-medium">
                    <td className="td">Macro average</td>
                    <td className="td text-right">{num(NB.precision_macro / 100, 4)}</td>
                    <td className="td text-right">{num(NB.recall_macro / 100, 4)}</td>
                    <td className="td text-right text-[#127488] dark:text-teal-300">{num(NB.f1_macro / 100, 4)}</td>
                    <td className="td text-right">{num(KNN.precision_macro / 100, 4)}</td>
                    <td className="td text-right">{num(KNN.recall_macro / 100, 4)}</td>
                    <td className="td text-right">{num(KNN.f1_macro / 100, 4)}</td>
                    <td className="td text-right text-[#6b7280]">{num(ev.n_test)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {(tab === 'all' || tab === 'cm') && (
        <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          <MatrixPanel name="Confusion matrix — Naive Bayes" cm={NB.confusion_matrix} accent={COLORS.pos} />
          <MatrixPanel name="Confusion matrix — KNN" cm={KNN.confusion_matrix} accent={COLORS.knn} />
        </div>
      )}

      {(tab === 'all' || tab === 'stat') && (
        <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          {/* Computational Time */}
          <div className="p-6 sm:p-7">
            <h3 className="panel-title">Efisiensi waktu komputasi</h3>
            <div className="mt-3 flex flex-wrap items-baseline gap-7">
              <div className="flex items-baseline gap-1.5">
                <span className="metric-lg">{num(NB.predict_sec, 4)}s</span>
                <span className="text-xs text-[#6b7280]">prediksi NB</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="metric-lg">{num(KNN.predict_sec, 4)}s</span>
                <span className="text-xs text-[#6b7280]">prediksi KNN (~7,5× lebih lambat)</span>
              </div>
            </div>

            <div className="mt-5 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={time} layout="vertical" barGap={8} margin={{ top: 4, right: 72, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke={t.grid} horizontal={false} />
                  <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="m" width={72} tick={{ fill: t.label, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                  <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.pos} radius={[0, 3, 3, 0]} barSize={16}>
                    <LabelList dataKey="NB" position="right" offset={6} formatter={(v) => `${num(v, 4)}s`} style={{ fill: t.axis, fontSize: 11 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[0, 3, 3, 0]} barSize={16}>
                    <LabelList dataKey="KNN" position="right" offset={6} formatter={(v) => `${num(v, 4)}s`} style={{ fill: t.axis, fontSize: 11 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* McNemar Exact */}
          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="panel-title">Uji signifikansi McNemar Exact</h3>
                <span className="text-xs text-[#9ca3af]">α = 0,05</span>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-8">
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{M.nb_right_knn_wrong}</span>
                  <span className="text-xs text-[#6b7280]">NB benar · KNN salah</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{M.nb_wrong_knn_right}</span>
                  <span className="text-xs text-[#6b7280]">NB salah · KNN benar</span>
                </div>
              </div>

              <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div style={{ width: `${bPct}%`, backgroundColor: COLORS.pos }} />
                <div style={{ width: `${100 - bPct}%`, backgroundColor: COLORS.knn }} />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xl font-normal tabular-nums text-[#111827] dark:text-white">{M.p_value_text}</p>
                  <p className="mt-1 text-xs text-[#6b7280]">p-value eksak</p>
                </div>
                <div>
                  <p className="text-xl font-normal tabular-nums text-[#111827] dark:text-white">{M.p_value_rounded}</p>
                  <p className="mt-1 text-xs text-[#6b7280]">pembulatan 4 desimal</p>
                </div>
                <div>
                  <p className="text-xl font-normal text-[#127488] dark:text-teal-300">Tolak H₀</p>
                  <p className="mt-1 text-xs text-[#6b7280]">berbeda signifikan</p>
                </div>
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#6b7280] dark:text-slate-400">
              Dari {disc} pasangan diskordan, Naive Bayes unggul lebih dari 2× lipat dibanding KNN sehingga perbedaan performa terbukti signifikan secara statistik.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
