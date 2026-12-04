import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { PageHead, Panel, KpiTile, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

function ConfusionBox({ title, cm }) {
  const [hover, setHover] = useState(null)
  const total = cm.tn + cm.fp + cm.fn + cm.tp
  const correct = cm.tn + cm.tp

  const rows = [
    {
      actual: 'Aktual Negatif',
      sum: cm.tn + cm.fp,
      cells: [
        { k: 'TN', v: cm.tn, ok: true, pred: 'Negatif' },
        { k: 'FP', v: cm.fp, ok: false, pred: 'Positif' },
      ],
    },
    {
      actual: 'Aktual Positif',
      sum: cm.fn + cm.tp,
      cells: [
        { k: 'FN', v: cm.fn, ok: false, pred: 'Negatif' },
        { k: 'TP', v: cm.tp, ok: true, pred: 'Positif' },
      ],
    },
  ]

  return (
    <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-zinc-900 dark:text-white">{title}</p>
        <span className="font-mono text-xs text-zinc-500">
          Benar: <b className="text-zinc-900 dark:text-white">{num(correct)}</b>/{num(total)} ({pct((correct / total) * 100, 2)})
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[290px]">
          <div className="mb-1.5 grid grid-cols-[100px_1fr_1fr] gap-2 text-center text-[11px] font-semibold text-zinc-500">
            <div className="text-left">Aktual \ Pred</div>
            <div>Pred. Negatif</div>
            <div>Pred. Positif</div>
          </div>
          <div className="space-y-2">
            {rows.map((r) => (
              <div key={r.actual} className="grid grid-cols-[100px_1fr_1fr] items-stretch gap-2">
                <div className="flex flex-col justify-center rounded-md border border-zinc-200 bg-white px-2.5 py-2 dark:border-zinc-800 dark:bg-[#15181E]">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{r.actual}</span>
                  <span className="font-mono text-[10px] text-zinc-400">n = {num(r.sum)}</span>
                </div>
                {r.cells.map((c) => {
                  const rowPct = (c.v / r.sum) * 100
                  return (
                    <div
                      key={c.k}
                      onMouseEnter={() => setHover({ ...c, actual: r.actual, rowPct })}
                      onMouseLeave={() => setHover(null)}
                      className={`cursor-default rounded-md border p-3 text-center transition-colors ${
                        c.ok
                          ? 'border-teal-700/25 bg-teal-50/70 dark:border-teal-500/30 dark:bg-teal-500/15'
                          : 'border-rose-700/20 bg-rose-50/60 dark:border-rose-500/25 dark:bg-rose-500/10'
                      }`}
                    >
                      <p className="font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                        {c.k} · {c.ok ? 'Benar' : 'Salah'}
                      </p>
                      <p className="mt-0.5 font-mono text-xl font-bold text-zinc-900 dark:text-white">{num(c.v)}</p>
                      <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{pct(rowPct, 1)}</p>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        {hover
          ? `${hover.k}: ${num(hover.v)} ulasan ${hover.actual} diprediksi ${hover.pred} (${pct(hover.rowPct, 2)} baris).`
          : 'Arahkan kursor pada sel matriks untuk melihat proporsi baris.'}
      </p>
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
    <div className="space-y-6">
      <PageHead
        tag="Evaluasi & Uji Hipotesis"
        title="Komparasi Model Naive Bayes vs KNN"
        desc={`Evaluasi komprehensif pada ${num(ev.n_test)} sampel uji beserta confusion matrix, efisiensi komputasi, dan uji signifikansi McNemar Exact.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Akurasi Naive Bayes" value={pct(NB.accuracy)} delta={`+${num(ev.delta.accuracy, 2)}%`} sub="1.315 dari 1.595 benar" />
        <KpiTile label="Akurasi KNN (K = 9)" value={pct(KNN.accuracy)} sub="1.223 dari 1.595 benar" />
        <KpiTile label="Recall Positif (NB vs KNN)" value="0,78 vs 0,61" sub="SMOTE menekan FN 235 → 132" />
        <KpiTile label="Uji McNemar Exact" value="p < 0,001" sub="177 vs 85 · Tolak H₀ (α = 0,05)" />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel className="xl:col-span-7" title="Perbandingan 4 Metrik Utama" subtitle="Skor macro-average pada data uji (%)">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics} barGap={8} barCategoryGap="24%" margin={{ top: 24, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={t.nb} radius={[4, 4, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="NB" position="top" offset={6} formatter={(v) => num(v, 2)} style={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[4, 4, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="KNN" position="top" offset={6} formatter={(v) => num(v, 2)} style={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="xl:col-span-5" title="Profil Radar Performa" subtitle="Rentang skala 65% – 85%">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={metrics} outerRadius="64%" margin={{ top: 16, right: 44, bottom: 16, left: 44 }}>
                <PolarGrid stroke={t.grid} />
                <PolarAngleAxis dataKey="m" tick={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis domain={[65, 85]} tickCount={5} angle={45} tick={{ fill: t.axis, fontSize: 10 }} />
                <Radar name="Naive Bayes" dataKey="NB" stroke={t.nb} fill={t.nb} fillOpacity={0.22} strokeWidth={2} />
                <Radar name="KNN" dataKey="KNN" stroke={t.knn} fill={t.knn} fillOpacity={0.18} strokeWidth={2} />
                <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Classification Report per Kelas" subtitle="Rincian Precision, Recall, F1-Score & Support (n = 1.595)">
        <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[660px]">
            <thead>
              <tr>
                <th className="th">Kelas</th>
                <th className="th text-right">NB P</th>
                <th className="th text-right">NB R</th>
                <th className="th text-right">NB F1</th>
                <th className="th text-right">KNN P</th>
                <th className="th text-right">KNN R</th>
                <th className="th text-right">KNN F1</th>
                <th className="th text-right">Support</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {[
                ['Negatif', 'negatif'],
                ['Positif', 'positif'],
              ].map(([cls, key]) => {
                const a = NB.per_class[key]
                const b = KNN.per_class[key]
                const isPos = key === 'positif'
                return (
                  <tr key={key}>
                    <td className="td font-semibold">{cls}</td>
                    <td className="td text-right font-mono">{num(a.precision, 2)}</td>
                    <td className="td text-right font-mono">
                      {isPos ? <span className="badge-pos font-bold">{num(a.recall, 2)}</span> : num(a.recall, 2)}
                    </td>
                    <td className="td text-right font-mono font-semibold">{num(a.f1, 2)}</td>
                    <td className="td text-right font-mono">{num(b.precision, 2)}</td>
                    <td className="td text-right font-mono">
                      {isPos ? <span className="badge-neg font-bold">{num(b.recall, 2)}</span> : num(b.recall, 2)}
                    </td>
                    <td className="td text-right font-mono font-semibold">{num(b.f1, 2)}</td>
                    <td className="td text-right font-mono text-zinc-500">{num(a.support)}</td>
                  </tr>
                )
              })}
              <tr className="bg-[#FAFAFA] font-semibold dark:bg-zinc-900/60">
                <td className="td">Macro Average</td>
                <td className="td text-right font-mono">{num(NB.precision_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(NB.recall_macro / 100, 4)}</td>
                <td className="td text-right font-mono text-teal-700 dark:text-teal-400">{num(NB.f1_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(KNN.precision_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(KNN.recall_macro / 100, 4)}</td>
                <td className="td text-right font-mono text-orange-700 dark:text-orange-400">{num(KNN.f1_macro / 100, 4)}</td>
                <td className="td text-right font-mono">{num(ev.n_test)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Confusion Matrix Berdampingan" subtitle="Hover pada sel untuk melihat jumlah absolut dan persentase baris">
        <div className="grid gap-5 lg:grid-cols-2">
          <ConfusionBox title="Multinomial Naive Bayes" cm={NB.confusion_matrix} />
          <ConfusionBox title="K-Nearest Neighbors (K = 9)" cm={KNN.confusion_matrix} />
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Efisiensi Waktu Komputasi" subtitle="Waktu pelatihan dan prediksi dalam detik">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={time} layout="vertical" barGap={8} margin={{ top: 8, right: 78, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="s" />
                <YAxis type="category" dataKey="m" width={72} tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={t.nb} radius={[0, 4, 4, 0]} barSize={18}>
                  <LabelList dataKey="NB" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: t.label, fontSize: 11 }} />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[0, 4, 4, 0]} barSize={18}>
                  <LabelList dataKey="KNN" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: t.label, fontSize: 11 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            Prediksi NB <b>~7,55× lebih cepat</b> ({num(NB.predict_sec, 4)} dtk vs {num(KNN.predict_sec, 4)} dtk) karena KNN harus menghitung jarak cosine terhadap seluruh 6.378 data latih.
          </p>
        </Panel>

        <Panel title="Uji Signifikansi McNemar Exact" subtitle="Taraf signifikansi α = 0,05">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-medium text-zinc-500">NB Benar · KNN Salah (b)</p>
              <p className="mt-1 font-mono text-3xl font-bold text-teal-700 dark:text-teal-400">{M.nb_right_knn_wrong}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-medium text-zinc-500">NB Salah · KNN Benar (c)</p>
              <p className="mt-1 font-mono text-3xl font-bold text-orange-700 dark:text-orange-400">{M.nb_wrong_knn_right}</p>
            </div>
          </div>

          <div className="mt-4 flex h-4 overflow-hidden rounded-full text-[10px] font-bold text-white">
            <div className="grid place-items-center bg-teal-700" style={{ width: `${bPct}%` }}>{pct(bPct, 1)}</div>
            <div className="grid place-items-center bg-orange-700" style={{ width: `${100 - bPct}%` }}>{pct(100 - bPct, 1)}</div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
              <p className="text-zinc-500">p-value</p>
              <p className="mt-0.5 font-mono font-bold text-zinc-900 dark:text-white">{M.p_value_text}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 p-2.5 dark:border-zinc-800">
              <p className="text-zinc-500">Pembulatan</p>
              <p className="mt-0.5 font-mono font-bold text-zinc-900 dark:text-white">{M.p_value_rounded}</p>
            </div>
            <div className="rounded-lg border border-teal-700/25 bg-teal-50/70 p-2.5 dark:border-teal-500/30 dark:bg-teal-500/15">
              <p className="text-teal-700 dark:text-teal-300">Keputusan</p>
              <p className="mt-0.5 font-bold text-teal-800 dark:text-teal-200">Tolak H₀</p>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
