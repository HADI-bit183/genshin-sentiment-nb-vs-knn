import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { Card, PageHeader, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

function ConfusionMatrix({ labelCode, name, cm }) {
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
    <div className="flex flex-col justify-between rounded border border-slate-300/90 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/40">
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
          <p className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
            <span className="mr-1.5 font-mono text-xs text-[#1e4d8c] dark:text-blue-400">{labelCode}</span>
            {name}
          </p>
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            Benar: <b>{num(cm.tn + cm.tp)}</b>/{num(total)} ({pct(acc, 2)})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="border-b border-slate-300 py-2 pr-2 text-left font-mono text-[11px] uppercase text-slate-500 dark:border-slate-700">
                  Aktual \ Prediksi
                </th>
                <th className="border-b border-slate-300 px-2 py-2 text-center font-mono text-[11px] uppercase text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  Pred. Negatif
                </th>
                <th className="border-b border-slate-300 px-2 py-2 text-center font-mono text-[11px] uppercase text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  Pred. Positif
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const rowSum = r.cells[0].v + r.cells[1].v
                return (
                  <tr key={r.actual}>
                    <td className="border-r border-slate-300 py-3 pr-3 align-middle dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Aktual {r.actual}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">n = {num(rowSum)}</p>
                    </td>
                    {r.cells.map((c) => {
                      const rowPct = (c.v / rowSum) * 100
                      const active = hover?.k === c.k
                      return (
                        <td key={c.k} className="p-1.5">
                          <div
                            onMouseEnter={() => setHover({ ...c, actual: r.actual, rowPct })}
                            onMouseLeave={() => setHover(null)}
                            className={`cursor-default rounded border p-3 text-center font-mono transition-colors ${
                              c.ok
                                ? 'border-teal-700/35 bg-teal-50/75 text-teal-950 dark:border-teal-500/40 dark:bg-teal-950/40 dark:text-teal-100'
                                : 'border-red-800/25 bg-red-50/55 text-red-950 dark:border-red-500/30 dark:bg-red-950/25 dark:text-red-100'
                            } ${active ? 'ring-2 ring-[#1e4d8c] dark:ring-blue-400' : ''}`}
                          >
                            <div className="text-[10px] font-semibold uppercase tracking-wider opacity-75">
                              {c.k} ({c.ok ? 'Diagonal' : 'Galat'})
                            </div>
                            <div className="mt-1 text-2xl font-bold">{num(c.v)}</div>
                            <div className="mt-0.5 text-[11px] opacity-80">{pct(rowPct, 1)}</div>
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 border-t border-slate-200 pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
        {hover ? (
          <span>
            <b>{hover.k}:</b> {num(hover.v)} dokumen berlabel aktual <i>{hover.actual}</i> diprediksi sebagai{' '}
            <i>{hover.pred}</i> ({pct(hover.rowPct, 2)} dari kelas {hover.actual}; {pct((hover.v / total) * 100, 2)} dari total uji).
          </span>
        ) : (
          <span>Arahkan kursor pada sel matriks untuk menampilkan proporsi baris dan proporsi total.</span>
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
    { m: 'Precision', full: 'Precision (Macro)', NB: NB.precision_macro, KNN: KNN.precision_macro },
    { m: 'Recall', full: 'Recall (Macro)', NB: NB.recall_macro, KNN: KNN.recall_macro },
    { m: 'F1-Macro', full: 'F1-Score (Macro)', NB: NB.f1_macro, KNN: KNN.f1_macro },
  ]
  const time = [
    { m: 'Pelatihan', NB: NB.train_sec, KNN: KNN.train_sec },
    { m: 'Inferensi', NB: NB.predict_sec, KNN: KNN.predict_sec },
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
        section="Bagian § 4 · Evaluasi & Pengujian Hipotesis"
        title="Hasil Komparasi Algoritma & Signifikansi Statistik"
        desc={`Evaluasi kuantitatif kinerja Multinomial Naive Bayes (MNB) dan K-Nearest Neighbors (KNN) pada himpunan uji independen (n = ${num(ev.n_test)}), dilengkapi analisis waktu komputasi serta uji McNemar Exact.`}
      />

      {/* Tabel 4.1 diletakkan di atas selaras standar jurnal ilmiah */}
      <Card
        code="Tabel 4.1"
        title="Laporan Klasifikasi per Kelas pada Himpunan Uji"
        subtitle="Nilai Precision, Recall, F1-Score, dan Support untuk masing-masing kelas sentimen"
      >
        <p className="tab-caption">
          <b>Tabel 4.1.</b> Perbandingan metrik evaluasi per kelas, rata-rata makro, dan akurasi keseluruhan (<i>n</i> = {num(ev.n_test)}).
        </p>
        <div className="overflow-x-auto">
          <table className="table-academic min-w-[680px]">
            <thead>
              <tr>
                <th className="th" rowSpan={2}>Kelas / Indeks</th>
                <th className="th border-l border-slate-300 text-center dark:border-slate-700" colSpan={3}>
                  Multinomial Naive Bayes (MNB)
                </th>
                <th className="th border-l border-slate-300 text-center dark:border-slate-700" colSpan={3}>
                  K-Nearest Neighbors (KNN)
                </th>
                <th className="th border-l border-slate-300 text-right dark:border-slate-700" rowSpan={2}>
                  Support (n)
                </th>
              </tr>
              <tr>
                <th className="th border-l border-slate-300 text-right dark:border-slate-700">Precision</th>
                <th className="th text-right">Recall</th>
                <th className="th text-right">F1-Score</th>
                <th className="th border-l border-slate-300 text-right dark:border-slate-700">Precision</th>
                <th className="th text-right">Recall</th>
                <th className="th text-right">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {reportRows.map(({ cls, key }) => {
                const a = NB.per_class[key]
                const b = KNN.per_class[key]
                return (
                  <tr key={key}>
                    <td className="td font-semibold">{cls}</td>
                    {[a.precision, a.recall, a.f1].map((v, i) => {
                      const hl = key === 'positif' && i === 1
                      return (
                        <td
                          key={i}
                          className={`td text-right font-mono ${i === 0 ? 'border-l border-slate-200 dark:border-slate-800' : ''} ${
                            hl ? 'bg-[#1e4d8c]/[0.08] font-bold text-[#1e4d8c] dark:bg-blue-950/40 dark:text-blue-300' : ''
                          }`}
                        >
                          {num(v, 2)}{hl ? '†' : ''}
                        </td>
                      )
                    })}
                    {[b.precision, b.recall, b.f1].map((v, i) => {
                      const hl = key === 'positif' && i === 1
                      return (
                        <td
                          key={i}
                          className={`td text-right font-mono ${i === 0 ? 'border-l border-slate-200 dark:border-slate-800' : ''} ${
                            hl ? 'bg-red-50 font-bold text-red-800 dark:bg-red-950/35 dark:text-red-300' : ''
                          }`}
                        >
                          {num(v, 2)}{hl ? '†' : ''}
                        </td>
                      )
                    })}
                    <td className="td border-l border-slate-200 text-right font-mono dark:border-slate-800">
                      {num(a.support)}
                    </td>
                  </tr>
                )
              })}
              <tr className="bg-slate-50/80 font-semibold dark:bg-slate-800/40">
                <td className="td">Macro Average</td>
                <td className="td border-l border-slate-200 text-right font-mono dark:border-slate-800">{num(NB.precision_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(NB.recall_macro / 100, 4)}</td>
                <td className="td text-right font-mono font-bold text-[#1e4d8c] dark:text-blue-400">{num(NB.f1_macro / 100, 4)}</td>
                <td className="td border-l border-slate-200 text-right font-mono dark:border-slate-800">{num(KNN.precision_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(KNN.recall_macro / 100, 4)}</td>
                <td className="td text-right font-mono font-bold text-amber-800 dark:text-amber-400">{num(KNN.f1_macro / 100, 4)}</td>
                <td className="td border-l border-slate-200 text-right font-mono dark:border-slate-800">{num(ev.n_test)}</td>
              </tr>
              <tr className="font-bold">
                <td className="td">Accuracy</td>
                <td className="td border-l border-slate-200 text-center font-mono text-[#1e4d8c] dark:border-slate-800 dark:text-blue-400" colSpan={3}>
                  {num(NB.accuracy / 100, 4)} ({pct(NB.accuracy)})
                </td>
                <td className="td border-l border-slate-200 text-center font-mono text-amber-800 dark:border-slate-800 dark:text-amber-400" colSpan={3}>
                  {num(KNN.accuracy / 100, 4)} ({pct(KNN.accuracy)})
                </td>
                <td className="td border-l border-slate-200 text-right font-mono dark:border-slate-800">{num(ev.n_test)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="fig-caption">
          <b>Catatan kaki (†):</b> Perbedaan kinerja paling substansial terletak pada <i>Recall</i> kelas minoritas (Positif), di mana MNB mencatat 0,78 berbanding 0,61 pada KNN (selisih +0,17 atau pengurangan <i>False Negative</i> dari 235 menjadi 132 dokumen).
        </p>
      </Card>

      {/* Gambar 4.1 & Gambar 4.2 */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-7"
          code="Gambar 4.1"
          title="Komparasi Grafik Batang Metrik Makro"
          subtitle="Nilai dalam satuan persen (%)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics}
                barGap={8}
                barCategoryGap="26%"
                margin={{ top: 24, right: 16, left: 0, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="2 2" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="m"
                  tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                  dy={5}
                />
                <YAxis
                  domain={[60, 90]}
                  width={44}
                  tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  {...t.tooltip}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.full || ''}
                  formatter={(v) => pct(v)}
                />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="MNB" fill={t.nb} radius={[2, 2, 0, 0]} maxBarSize={40}>
                  <LabelList
                    dataKey="NB"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 600, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[2, 2, 0, 0]} maxBarSize={40}>
                  <LabelList
                    dataKey="KNN"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 600, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="fig-caption">
            <b>Gambar 4.1.</b> Margin keunggulan MNB atas KNN: Accuracy +{num(ev.delta.accuracy, 2)} pp, Precision +{num(NB.precision_macro - KNN.precision_macro, 2)} pp, Recall +{num(NB.recall_macro - KNN.recall_macro, 2)} pp, dan F1-Macro +{num(ev.delta.f1_macro, 2)} pp.
          </p>
        </Card>

        <Card
          className="xl:col-span-5"
          code="Gambar 4.2"
          title="Profil Poligon Metrik (Radar)"
          subtitle="Domain radial 65% – 85%"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                data={metrics}
                outerRadius="64%"
                margin={{ top: 16, right: 44, bottom: 16, left: 44 }}
              >
                <PolarGrid stroke={t.grid} />
                <PolarAngleAxis
                  dataKey="m"
                  tick={{ fill: t.label, fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  domain={[65, 85]}
                  tickCount={5}
                  angle={45}
                  tick={{ fill: t.axis, fontSize: 10, fontFamily: '"JetBrains Mono", monospace' }}
                />
                <Radar
                  name="MNB"
                  dataKey="NB"
                  stroke={t.nb}
                  fill={t.nb}
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Radar
                  name="KNN"
                  dataKey="KNN"
                  stroke={t.knn}
                  fill={t.knn}
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <p className="fig-caption">
            <b>Gambar 4.2.</b> Poligon MNB mencakup area kinerja yang lebih luas dan simetris dibandingkan KNN.
          </p>
        </Card>
      </div>

      {/* Gambar 4.3 Confusion Matrix */}
      <Card
        code="Gambar 4.3"
        title="Matriks Konfusi (Confusion Matrix) pada Himpunan Uji"
        subtitle="Distribusi klasifikasi benar pada diagonal utama (TN, TP) dan galat klasifikasi (FP, FN)"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <ConfusionMatrix labelCode="(a)" name="Multinomial Naive Bayes" cm={NB.confusion_matrix} />
          <ConfusionMatrix labelCode="(b)" name="K-Nearest Neighbors" cm={KNN.confusion_matrix} />
        </div>
      </Card>

      {/* Gambar 4.4 & Tabel 4.2 Uji McNemar */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-6"
          code="Gambar 4.4"
          title="Kompleksitas Waktu Komputasi"
          subtitle="Durasi pelatihan (n = 6.378) dan inferensi uji (n = 1.595) dalam detik"
        >
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={time}
                layout="vertical"
                barGap={8}
                margin={{ top: 8, right: 82, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="2 2" stroke={t.grid} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                  unit="s"
                />
                <YAxis
                  type="category"
                  dataKey="m"
                  width={82}
                  tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                />
                <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="MNB" fill={t.nb} radius={[0, 2, 2, 0]} barSize={20}>
                  <LabelList
                    dataKey="NB"
                    position="right"
                    offset={6}
                    formatter={(v) => `${num(v, 4)} dtk`}
                    style={{ fill: t.label, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[0, 2, 2, 0]} barSize={20}>
                  <LabelList
                    dataKey="KNN"
                    position="right"
                    offset={6}
                    formatter={(v) => `${num(v, 4)} dtk`}
                    style={{ fill: t.label, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="fig-caption">
            <b>Gambar 4.4.</b> Sebagai <i>eager learner</i>, MNB memerlukan waktu pelatihan sedikit lebih lama akibat tahap pembangkitan sampel sintetis SMOTE (0,7172 dtk), namun menghasilkan inferensi <b>7,55× lebih cepat</b> (0,0705 dtk) dibandingkan KNN (0,5324 dtk) yang harus menghitung jarak kosinus terhadap seluruh 6.378 vektor latih.
          </p>
        </Card>

        <Card
          className="xl:col-span-6"
          code="Tabel 4.2"
          title="Pengujian Hipotesis McNemar Exact"
          subtitle="Uji signifikansi komparatif berpasangan pada α = 0,05"
        >
          <p className="tab-caption">
            <b>Tabel 4.2.</b> Distribusi pasangan diskordan dan hasil uji binomial eksak dua arah.
          </p>
          <table className="table-academic">
            <thead>
              <tr>
                <th className="th">Parameter Statistik</th>
                <th className="th text-right">Nilai Terukur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="td">MNB benar &amp; KNN salah (sel <i>b</i>)</td>
                <td className="td text-right font-mono font-bold text-[#1e4d8c] dark:text-blue-400">
                  {M.nb_right_knn_wrong} ({pct(bPct, 1)})
                </td>
              </tr>
              <tr>
                <td className="td">MNB salah &amp; KNN benar (sel <i>c</i>)</td>
                <td className="td text-right font-mono font-bold text-amber-800 dark:text-amber-400">
                  {M.nb_wrong_knn_right} ({pct(100 - bPct, 1)})
                </td>
              </tr>
              <tr>
                <td className="td">Total pasangan diskordan (<i>b + c</i>)</td>
                <td className="td text-right font-mono">{disc}</td>
              </tr>
              <tr>
                <td className="td">Nilai probabilitas (<i>p-value</i> eksak)</td>
                <td className="td text-right font-mono font-bold">{M.p_value_text} ({M.p_value_rounded})</td>
              </tr>
              <tr className="bg-teal-50/60 dark:bg-teal-950/30">
                <td className="td font-semibold">Keputusan Hipotesis (α = 0,05)</td>
                <td className="td text-right font-mono font-bold text-teal-800 dark:text-teal-300">
                  Tolak H₀ (Berbeda Signifikan)
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-3.5">
            <div className="flex h-4 overflow-hidden rounded-sm border border-slate-300 font-mono text-[10px] font-bold text-white dark:border-slate-700">
              <div className="grid place-items-center bg-[#1e4d8c]" style={{ width: `${bPct}%` }}>
                b = {M.nb_right_knn_wrong}
              </div>
              <div className="grid place-items-center bg-amber-700" style={{ width: `${100 - bPct}%` }}>
                c = {M.nb_wrong_knn_right}
              </div>
            </div>
          </div>

          <p className="fig-caption">
            <b>Interpretasi:</b> Hipotesis nol (<i>H</i>₀: <i>p<sub>b</sub> = p<sub>c</sub></i> = 0,5) ditolak karena <i>p</i> &lt; 0,001 &lt; α = 0,05. Hal ini membuktikan bahwa keunggulan akurasi MNB atas KNN bersifat konsisten dan bukan fluktuasi acak pencuplikan data.
          </p>
        </Card>
      </div>
    </div>
  )
}
