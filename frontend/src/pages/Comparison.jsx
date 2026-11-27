import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { BarChart3, Radar as RadarIcon, Table2, Grid3x3, Timer, Sigma, CheckCircle2, XCircle, Zap } from 'lucide-react'
import { Card, PageHeader, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

function Heatmap({ name, cm, accent, badgeClass }) {
  const [hover, setHover] = useState(null)
  const rows = [
    {
      actual: 'Negatif',
      cells: [
        { k: 'TN', v: cm.tn, pred: 'Negatif', ok: true },
        { k: 'FP', v: cm.fp, pred: 'Positif', ok: false },
      ],
    },
    {
      actual: 'Positif',
      cells: [
        { k: 'FN', v: cm.fn, pred: 'Negatif', ok: false },
        { k: 'TP', v: cm.tp, pred: 'Positif', ok: true },
      ],
    },
  ]
  const total = cm.tn + cm.fp + cm.fn + cm.tp
  const acc = ((cm.tn + cm.tp) / total) * 100

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/25">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className={badgeClass}>{name}</span>
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
            Prediksi Benar: <b className="text-slate-900 dark:text-white">{num(cm.tn + cm.tp)}</b> / {num(total)} ({pct(acc, 2)})
          </span>
        </div>

        {/* Matrix Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[300px]">
            <div className="mb-1.5 grid grid-cols-[100px_1fr_1fr] gap-2.5 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <div className="text-left">Aktual \ Pred.</div>
              <div>Pred. Negatif</div>
              <div>Pred. Positif</div>
            </div>

            <div className="space-y-2.5">
              {rows.map((r) => {
                const rowSum = r.cells[0].v + r.cells[1].v
                return (
                  <div key={r.actual} className="grid grid-cols-[100px_1fr_1fr] items-stretch gap-2.5">
                    <div className="flex flex-col justify-center rounded-xl bg-slate-100/90 px-2.5 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <span>Aktual</span>
                      <span className={r.actual === 'Positif' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                        {r.actual}
                      </span>
                      <span className="mt-0.5 text-[10px] font-medium tabular-nums text-slate-400">
                        n = {num(rowSum)}
                      </span>
                    </div>

                    {r.cells.map((c) => {
                      const rowPct = (c.v / rowSum) * 100
                      const isHovered = hover && hover.k === c.k
                      return (
                        <div
                          key={c.k}
                          onMouseEnter={() => setHover({ ...c, actual: r.actual, rowPct })}
                          onMouseLeave={() => setHover(null)}
                          className={`cursor-default rounded-xl border p-3.5 text-center tabular-nums transition-all ${
                            c.ok
                              ? 'border-emerald-300/90 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100'
                              : 'border-rose-200/90 bg-rose-50/75 text-rose-950 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-100'
                          } ${isHovered ? 'ring-2 ring-indigo-500 shadow-md' : ''}`}
                        >
                          <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold uppercase tracking-wider opacity-80">
                            <span>{c.k}</span>
                            <span>·</span>
                            <span>{c.ok ? 'Benar' : 'Salah'}</span>
                          </div>
                          <p className="mt-1 text-2xl font-extrabold sm:text-3xl">{num(c.v)}</p>
                          <p className="mt-0.5 text-xs font-semibold opacity-80">{pct(rowPct, 1)} baris</p>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Hover Status Footer */}
      <div className="mt-3.5 flex min-h-[44px] items-center rounded-xl border border-slate-200/70 bg-white px-3.5 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        {hover ? (
          <span className="flex items-start gap-2">
            {hover.ok ? (
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />
            ) : (
              <XCircle size={15} className="mt-0.5 shrink-0 text-rose-500" />
            )}
            <span>
              <b>{hover.k}</b>: <b>{num(hover.v)}</b> ulasan aktual <b>{hover.actual}</b> diklasifikasikan sebagai{' '}
              <b>{hover.pred}</b> ({pct(hover.rowPct, 2)} dari kelas {hover.actual}, {pct((hover.v / total) * 100, 2)} dari total uji).
            </span>
          </span>
        ) : (
          <span className="text-slate-400 dark:text-slate-500" style={{ borderLeft: `3px solid ${accent}`, paddingLeft: 8 }}>
            Arahkan kursor ke salah satu sel matriks untuk melihat rincian proporsi prediksi.
          </span>
        )}
      </div>
    </div>
  )
}

export default function Comparison({ summary }) {
  const P = summary.paper
  const ev = P.evaluation
  const NB = ev.naive_bayes
  const KNN = ev.knn
  const t = useChartTheme()
  const M = P.mcnemar

  const metrics = [
    { m: 'Accuracy', full: 'Accuracy', NB: NB.accuracy, KNN: KNN.accuracy },
    { m: 'Precision', full: 'Precision Macro', NB: NB.precision_macro, KNN: KNN.precision_macro },
    { m: 'Recall', full: 'Recall Macro', NB: NB.recall_macro, KNN: KNN.recall_macro },
    { m: 'F1-Macro', full: 'F1-Score Macro', NB: NB.f1_macro, KNN: KNN.f1_macro },
  ]
  const time = [
    { m: 'Training', NB: NB.train_sec, KNN: KNN.train_sec },
    { m: 'Prediksi', NB: NB.predict_sec, KNN: KNN.predict_sec },
  ]
  const disc = M.nb_right_knn_wrong + M.nb_wrong_knn_right
  const bPct = (M.nb_right_knn_wrong / disc) * 100

  const reportRows = [
    { cls: 'Negatif', key: 'negatif' },
    { cls: 'Positif', key: 'positif' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="04 · Komparasi Model"
        title="Komparasi Performa & Uji Statistik"
        desc={`Evaluasi menyeluruh Multinomial Naive Bayes vs K-Nearest Neighbors pada ${num(ev.n_test)} data uji beserta analisis confusion matrix, efisiensi waktu, dan uji McNemar Exact.`}
        right={
          <>
            <span className="chip-nb">● Multinomial Naive Bayes</span>
            <span className="chip-knn">● K-Nearest Neighbors</span>
          </>
        }
      />

      {/* Row 1: Grouped Bar + Radar Chart */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-7"
          title="Perbandingan 4 Metrik Evaluasi Utama"
          subtitle="Skor macro-average pada 1.595 data uji (%)"
          icon={BarChart3}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics}
                barGap={8}
                barCategoryGap="24%"
                margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="m"
                  tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  domain={[60, 90]}
                  width={44}
                  tick={{ fill: t.axis, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  {...t.tooltip}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.full || ''}
                  formatter={(v) => pct(v)}
                />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.nb} radius={[6, 6, 0, 0]} maxBarSize={42}>
                  <LabelList
                    dataKey="NB"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[6, 6, 0, 0]} maxBarSize={42}>
                  <LabelList
                    dataKey="KNN"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <span className="chip-pos">Selisih Accuracy: +{num(ev.delta.accuracy, 2)} pp</span>
            <span className="chip-pos">Selisih F1-Macro: +{num(ev.delta.f1_macro, 2)} pp</span>
            <span className="chip-pos">Selisih Precision: +{num(NB.precision_macro - KNN.precision_macro, 2)} pp</span>
            <span className="chip-pos">Selisih Recall: +{num(NB.recall_macro - KNN.recall_macro, 2)} pp</span>
          </div>
        </Card>

        <Card
          className="xl:col-span-5"
          title="Profil Radar Performa"
          subtitle="Rentang skala 65% – 85%"
          icon={RadarIcon}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                data={metrics}
                outerRadius="64%"
                margin={{ top: 16, right: 44, bottom: 16, left: 44 }}
              >
                <PolarGrid stroke={t.grid} />
                <PolarAngleAxis
                  dataKey="m"
                  tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  domain={[65, 85]}
                  tickCount={5}
                  angle={45}
                  tick={{ fill: t.axis, fontSize: 10 }}
                />
                <Radar
                  name="Naive Bayes"
                  dataKey="NB"
                  stroke={COLORS.nb}
                  fill={COLORS.nb}
                  fillOpacity={0.28}
                  strokeWidth={2.5}
                />
                <Radar
                  name="KNN"
                  dataKey="KNN"
                  stroke={COLORS.knn}
                  fill={COLORS.knn}
                  fillOpacity={0.22}
                  strokeWidth={2.5}
                />
                <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Per-class Classification Report */}
      <Card
        title="Classification Report Lengkap per Kelas"
        subtitle="Rincian Precision, Recall, F1-Score, dan Support pada himpunan uji (n = 1.595)"
        icon={Table2}
      >
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="th" rowSpan={2}>Kelas / Rata-rata</th>
                <th className="th border-l border-slate-200 text-center text-indigo-600 dark:border-slate-800 dark:text-indigo-400" colSpan={3}>
                  Multinomial Naive Bayes
                </th>
                <th className="th border-l border-slate-200 text-center text-amber-600 dark:border-slate-800 dark:text-amber-400" colSpan={3}>
                  K-Nearest Neighbors (KNN)
                </th>
                <th className="th border-l border-slate-200 text-right dark:border-slate-800" rowSpan={2}>
                  Support
                </th>
              </tr>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="th border-l border-slate-200 text-center dark:border-slate-800">Precision</th>
                <th className="th text-center">Recall</th>
                <th className="th text-center">F1-Score</th>
                <th className="th border-l border-slate-200 text-center dark:border-slate-800">Precision</th>
                <th className="th text-center">Recall</th>
                <th className="th text-center">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {reportRows.map(({ cls, key }) => {
                const a = NB.per_class[key]
                const b = KNN.per_class[key]
                return (
                  <tr key={key}>
                    <td className="td">
                      {key === 'positif' ? <span className="chip-pos">{cls}</span> : <span className="chip-neg">{cls}</span>}
                    </td>
                    {[a.precision, a.recall, a.f1].map((v, i) => {
                      const hl = key === 'positif' && i === 1
                      return (
                        <td
                          key={i}
                          className={`td text-center font-semibold ${i === 0 ? 'border-l border-slate-100 dark:border-slate-800' : ''}`}
                        >
                          {hl ? (
                            <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 font-extrabold text-indigo-800 ring-1 ring-inset ring-indigo-400/50 dark:bg-indigo-500/25 dark:text-indigo-200">
                              {num(v, 2)} ★
                            </span>
                          ) : (
                            num(v, 2)
                          )}
                        </td>
                      )
                    })}
                    {[b.precision, b.recall, b.f1].map((v, i) => {
                      const hl = key === 'positif' && i === 1
                      return (
                        <td
                          key={i}
                          className={`td text-center font-semibold ${i === 0 ? 'border-l border-slate-100 dark:border-slate-800' : ''}`}
                        >
                          {hl ? (
                            <span className="inline-block rounded-lg bg-rose-100 px-2.5 py-1 font-extrabold text-rose-800 ring-1 ring-inset ring-rose-400/50 dark:bg-rose-500/20 dark:text-rose-200">
                              {num(v, 2)}
                            </span>
                          ) : (
                            num(v, 2)
                          )}
                        </td>
                      )
                    })}
                    <td className="td border-l border-slate-100 text-right font-semibold dark:border-slate-800">
                      {num(a.support)}
                    </td>
                  </tr>
                )
              })}
              <tr className="bg-slate-50/90 font-bold dark:bg-slate-800/40">
                <td className="td text-slate-700 dark:text-slate-200">Macro Average</td>
                <td className="td border-l border-slate-200/70 text-center dark:border-slate-800">{num(NB.precision_macro / 100, 4)}</td>
                <td className="td text-center">{num(NB.recall_macro / 100, 4)}</td>
                <td className="td text-center text-indigo-700 dark:text-indigo-300">{num(NB.f1_macro / 100, 4)}</td>
                <td className="td border-l border-slate-200/70 text-center dark:border-slate-800">{num(KNN.precision_macro / 100, 4)}</td>
                <td className="td text-center">{num(KNN.recall_macro / 100, 4)}</td>
                <td className="td text-center text-amber-700 dark:text-amber-300">{num(KNN.f1_macro / 100, 4)}</td>
                <td className="td border-l border-slate-200/70 text-right dark:border-slate-800">{num(ev.n_test)}</td>
              </tr>
              <tr className="font-extrabold">
                <td className="td text-slate-900 dark:text-white">Overall Accuracy</td>
                <td className="td border-l border-slate-200/70 text-center text-indigo-700 dark:border-slate-800 dark:text-indigo-300" colSpan={3}>
                  {pct(NB.accuracy)} ({num(NB.accuracy / 100, 4)})
                </td>
                <td className="td border-l border-slate-200/70 text-center text-amber-700 dark:border-slate-800 dark:text-amber-300" colSpan={3}>
                  {pct(KNN.accuracy)} ({num(KNN.accuracy / 100, 4)})
                </td>
                <td className="td border-l border-slate-200/70 text-right dark:border-slate-800">{num(ev.n_test)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 text-sm leading-relaxed text-indigo-950 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
          <b>Sorotan Utama:</b> Recall kelas Positif pada Naive Bayes mencapai <b>0,78</b> berbanding <b>0,61</b> pada KNN. KNN melewatkan{' '}
          <b>{num(KNN.confusion_matrix.fn)}</b> ulasan positif sebagai negatif (False Negative), sementara penerapan SMOTE pada Naive Bayes menekan FN menjadi hanya <b>{num(NB.confusion_matrix.fn)}</b> kasus.
        </div>
      </Card>

      {/* Row 3: Confusion Matrix Heatmaps */}
      <Card
        title="Confusion Matrix Berdampingan"
        subtitle="Perbandingan distribusi True Negative, False Positive, False Negative, dan True Positive"
        icon={Grid3x3}
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <Heatmap
            name="Multinomial Naive Bayes"
            cm={NB.confusion_matrix}
            accent={COLORS.nb}
            badgeClass="chip-nb"
          />
          <Heatmap
            name="K-Nearest Neighbors (KNN)"
            cm={KNN.confusion_matrix}
            accent={COLORS.knn}
            badgeClass="chip-knn"
          />
        </div>
      </Card>

      {/* Row 4: Computational Efficiency & McNemar Test */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-6"
          title="Efisiensi Waktu Komputasi"
          subtitle="Durasi eksekusi dalam detik (semakin kecil semakin efisien)"
          icon={Timer}
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={time}
                layout="vertical"
                barGap={8}
                margin={{ top: 8, right: 80, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: t.axis, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="s"
                />
                <YAxis
                  type="category"
                  dataKey="m"
                  width={84}
                  tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.nb} radius={[0, 6, 6, 0]} barSize={22}>
                  <LabelList
                    dataKey="NB"
                    position="right"
                    offset={6}
                    formatter={(v) => `${num(v, 4)} dtk`}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[0, 6, 6, 0]} barSize={22}>
                  <LabelList
                    dataKey="KNN"
                    position="right"
                    offset={6}
                    formatter={(v) => `${num(v, 4)} dtk`}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
              <Zap size={16} className="shrink-0 text-indigo-500" />
              <span>
                <b>Prediksi NB ~{num(KNN.predict_sec / NB.predict_sec, 1)}× lebih cepat</b> ({num(NB.predict_sec, 4)} dtk vs {num(KNN.predict_sec, 4)} dtk)
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
              <Timer size={16} className="shrink-0 text-amber-500" />
              <span>
                KNN bersifat <i>lazy learner</i>: ringan saat latih namun berat saat inferensi.
              </span>
            </div>
          </div>
        </Card>

        <Card
          className="xl:col-span-6"
          title="Uji Signifikansi McNemar Exact"
          subtitle={`${M.test} · taraf signifikansi α = 0,05`}
          icon={Sigma}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4 text-center dark:border-indigo-500/30 dark:bg-indigo-500/10">
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                NB Benar &amp; KNN Salah (b)
              </p>
              <p className="mt-1.5 text-4xl font-extrabold tabular-nums text-indigo-800 dark:text-indigo-200">
                {M.nb_right_knn_wrong}
              </p>
              <p className="mt-1 text-[11px] font-medium text-indigo-600/80 dark:text-indigo-300/80">
                {pct(bPct, 1)} dari kasus diskordan
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-center dark:border-amber-500/30 dark:bg-amber-500/10">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                NB Salah &amp; KNN Benar (c)
              </p>
              <p className="mt-1.5 text-4xl font-extrabold tabular-nums text-amber-800 dark:text-amber-200">
                {M.nb_wrong_knn_right}
              </p>
              <p className="mt-1 text-[11px] font-medium text-amber-600/80 dark:text-amber-300/80">
                {pct(100 - bPct, 1)} dari kasus diskordan
              </p>
            </div>
          </div>

          {/* Discordant Proportion Bar */}
          <div className="mt-4">
            <div className="flex h-6 overflow-hidden rounded-full text-xs font-extrabold tabular-nums text-white shadow-inner">
              <div className="grid place-items-center bg-indigo-600" style={{ width: `${bPct}%` }}>
                {num(bPct, 1)}%
              </div>
              <div className="grid place-items-center bg-amber-500" style={{ width: `${100 - bPct}%` }}>
                {num(100 - bPct, 1)}%
              </div>
            </div>
            <div className="mt-1.5 flex flex-wrap justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Total pasangan diskordan: <b>{disc} ulasan</b></span>
              <span>Hipotesis nol (H₀): b = c (50% : 50%)</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 text-center text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-slate-500 dark:text-slate-400">Nilai p-value</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {M.p_value_text}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-slate-500 dark:text-slate-400">Pembulatan 4 Desimal</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                {M.p_value_rounded}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-300/80 bg-emerald-50 p-2.5 dark:border-emerald-500/40 dark:bg-emerald-500/15">
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">Keputusan Uji</p>
              <p className="mt-0.5 text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                Tolak H₀ (Signifikan)
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Pada {disc} ulasan uji yang menghasilkan prediksi berbeda, Naive Bayes menjawab benar pada{' '}
            <b>{M.nb_right_knn_wrong} kasus</b> (lebih dari 2× lipat KNN yang hanya <b>{M.nb_wrong_knn_right} kasus</b>). Nilai{' '}
            <b>p {M.p_value_text}</b> membuktikan perbedaan performa kedua algoritma signifikan secara statistik.
          </p>
        </Card>
      </div>
    </div>
  )
}
