import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { Scale } from 'lucide-react'
import { GradientBanner, SemanticKpi, AdvisoryBox, SectionCard, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

function ConfusionCard({ title, badge, cm, tone }) {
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
    <div className="rounded-2xl border border-ocean-outline/30 bg-surface-low/50 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className={tone === 'nb' ? 'chip-nb' : 'chip-knn'}>{badge}</span>
          <h4 className="mt-1.5 text-base font-extrabold text-ocean-navy">{title}</h4>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-extrabold text-ocean-navy">
            {num(correct)} / {num(total)}
          </p>
          <p className="text-[11px] font-bold text-ocean-muted">
            Akurasi {pct((correct / total) * 100, 2)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[290px]">
          <div className="mb-2 grid grid-cols-[105px_1fr_1fr] gap-2.5 text-center text-[11px] font-extrabold uppercase tracking-wider text-ocean-muted">
            <div className="text-left">Aktual \ Pred</div>
            <div>Pred. Negatif</div>
            <div>Pred. Positif</div>
          </div>

          <div className="space-y-2.5">
            {rows.map((r) => (
              <div key={r.actual} className="grid grid-cols-[105px_1fr_1fr] items-stretch gap-2.5">
                <div className="flex flex-col justify-center rounded-xl bg-white px-3 py-2 border border-ocean-outline/25">
                  <span className="text-xs font-extrabold text-ocean-navy">{r.actual}</span>
                  <span className="font-mono text-[11px] text-ocean-muted">n = {num(r.sum)}</span>
                </div>
                {r.cells.map((c) => {
                  const rowPct = (c.v / r.sum) * 100
                  const active = hover?.k === c.k
                  return (
                    <div
                      key={c.k}
                      onMouseEnter={() => setHover({ ...c, actual: r.actual, rowPct })}
                      onMouseLeave={() => setHover(null)}
                      className={`cursor-default rounded-xl border-2 bg-white p-3.5 text-center transition-all ${
                        c.ok ? 'border-emerald-300' : 'border-rose-200'
                      } ${active ? 'shadow-coastal ring-2 ring-brand/30' : ''}`}
                    >
                      <span className={`text-[10px] font-extrabold uppercase ${c.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {c.k} • {c.ok ? 'Benar' : 'Salah'}
                      </span>
                      <p className="mt-1 font-mono text-2xl font-extrabold text-ocean-navy">
                        {num(c.v)}
                      </p>
                      <p className="text-[11px] font-semibold text-ocean-muted">
                        {pct(rowPct, 1)} baris
                      </p>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3.5 rounded-xl bg-white px-3.5 py-2.5 text-xs text-ocean-muted border border-ocean-outline/25">
        {hover ? (
          <span>
            <b>{hover.k}:</b> {num(hover.v)} ulasan <b>{hover.actual}</b> diprediksi <b>{hover.pred}</b> ({pct(hover.rowPct, 2)} dari baris).
          </span>
        ) : (
          <span>Arahkan kursor ke sel matriks untuk rincian persentase baris.</span>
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
    <div>
      <GradientBanner
        badgeIcon={Scale}
        badgeText="Evaluasi Himpunan Uji & Uji Signifikansi Statistik (n = 1.595)"
        title="Komparasi Performa Naive Bayes vs KNN"
        desc="Pengukuran komprehensif metrik evaluasi per kelas, matriks konfusi berdampingan, efisiensi waktu komputasi, serta pengujian signifikansi McNemar Exact."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SemanticKpi
          tone="emerald"
          label="Akurasi Naive Bayes"
          value={pct(NB.accuracy)}
          sub={`F1-Macro ${pct(NB.f1_macro)} • 1.315 benar`}
        />
        <SemanticKpi
          tone="amber"
          label="Akurasi KNN (K = 9)"
          value={pct(KNN.accuracy)}
          sub={`F1-Macro ${pct(KNN.f1_macro)} • 1.223 benar`}
        />
        <SemanticKpi
          tone="sky"
          label="Recall Kelas Positif"
          value="0,78 vs 0,61"
          sub="NB + SMOTE jauh lebih sensitif pada kelas minoritas"
        />
        <SemanticKpi
          tone="orange"
          label="McNemar Exact (α = 0,05)"
          value="p < 0,001"
          sub="177 NB benar vs 85 KNN benar (Tolak H₀)"
        />
      </div>

      <AdvisoryBox
        title="Interpretasi Statistik & Keunggulan Algoritma:"
        items={[
          <>
            <b>Selisih Keunggulan MNB:</b> Multinomial Naive Bayes unggul <b>+{num(ev.delta.accuracy, 2)} poin persentase Accuracy</b> dan <b>+{num(ev.delta.f1_macro, 2)} poin persentase F1-Macro</b> di atas KNN.
          </>,
          <>
            <b>Dampak SMOTE pada Kelas Positif:</b> Tanpa SMOTE, KNN melewatkan 235 ulasan positif (FN = 235), sedangkan pipeline MNB + SMOTE menekan kesalahan tersebut menjadi hanya 132 ulasan.
          </>,
          <>
            <b>Signifikansi McNemar:</b> Nilai <b>p = 0,0000 (&lt; 0,001)</b> membuktikan perbedaan performa bukan faktor kebetulan pembagian sampel uji.
          </>,
        ]}
      />

      <div className="space-y-8">
        {/* Row 1: Grouped Bar & Radar */}
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            className="lg:col-span-7"
            title="Perbandingan 4 Metrik Evaluasi Utama"
            subtitle="Nilai macro-average dalam satuan persen (%)"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics}
                  barGap={8}
                  barCategoryGap="24%"
                  margin={{ top: 24, right: 12, left: -8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="NB" name="Multinomial Naive Bayes" fill={t.nb} radius={[8, 8, 0, 0]} maxBarSize={40}>
                    <LabelList dataKey="NB" position="top" offset={6} formatter={(v) => num(v, 2)} style={{ fill: t.label, fontSize: 11, fontWeight: 800 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="K-Nearest Neighbors" fill={t.knn} radius={[8, 8, 0, 0]} maxBarSize={40}>
                    <LabelList dataKey="KNN" position="top" offset={6} formatter={(v) => num(v, 2)} style={{ fill: t.label, fontSize: 11, fontWeight: 800 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            title="Profil Radar Performa"
            subtitle="Rentang skala 65% – 85%"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={metrics} outerRadius="64%" margin={{ top: 16, right: 44, bottom: 16, left: 44 }}>
                  <PolarGrid stroke={t.grid} />
                  <PolarAngleAxis dataKey="m" tick={{ fill: t.label, fontSize: 11, fontWeight: 700 }} />
                  <PolarRadiusAxis domain={[65, 85]} tickCount={5} angle={45} tick={{ fill: t.axis, fontSize: 10 }} />
                  <Radar name="Naive Bayes" dataKey="NB" stroke={t.nb} fill={t.nb} fillOpacity={0.25} strokeWidth={2.5} />
                  <Radar name="KNN" dataKey="KNN" stroke={t.knn} fill={t.knn} fillOpacity={0.2} strokeWidth={2.5} />
                  <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>

        {/* Row 2: Classification Report Table (BMKG Table Style) */}
        <div className="overflow-hidden rounded-2xl border border-ocean-outline/30 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 p-6">
            <div>
              <h3 className="text-base font-extrabold text-ocean-navy sm:text-lg">
                Classification Report Lengkap per Kelas (1.595 Data Uji)
              </h3>
              <p className="mt-0.5 text-xs text-ocean-muted">
                Perhatikan keunggulan signifikan pada Recall Positif Naive Bayes (0,78) dibanding KNN (0,61)
              </p>
            </div>
            <span className="chip-nb">Stratified Test Split</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead>
                <tr>
                  <th className="th-coastal">Kelas Sentimen</th>
                  <th className="th-coastal text-right">NB Precision</th>
                  <th className="th-coastal text-right">NB Recall</th>
                  <th className="th-coastal text-right">NB F1-Score</th>
                  <th className="th-coastal text-right">KNN Precision</th>
                  <th className="th-coastal text-right">KNN Recall</th>
                  <th className="th-coastal text-right">KNN F1-Score</th>
                  <th className="th-coastal text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ocean-outline/15">
                {[
                  ['Negatif', 'negatif'],
                  ['Positif', 'positif'],
                ].map(([cls, key]) => {
                  const a = NB.per_class[key]
                  const b = KNN.per_class[key]
                  const isPos = key === 'positif'
                  return (
                    <tr key={key} className="hover:bg-surface-low/60">
                      <td className="td-coastal font-bold">
                        {isPos ? <span className="chip-pos">● {cls}</span> : <span className="chip-neg">● {cls}</span>}
                      </td>
                      <td className="td-coastal text-right font-mono">{num(a.precision, 2)}</td>
                      <td className="td-coastal text-right font-mono">
                        {isPos ? (
                          <span className="rounded-md bg-brand px-2.5 py-1 text-xs font-extrabold text-white">
                            {num(a.recall, 2)} ★
                          </span>
                        ) : (
                          num(a.recall, 2)
                        )}
                      </td>
                      <td className="td-coastal text-right font-mono font-bold">{num(a.f1, 2)}</td>
                      <td className="td-coastal text-right font-mono">{num(b.precision, 2)}</td>
                      <td className="td-coastal text-right font-mono">
                        {isPos ? (
                          <span className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-700 border border-rose-200">
                            {num(b.recall, 2)}
                          </span>
                        ) : (
                          num(b.recall, 2)
                        )}
                      </td>
                      <td className="td-coastal text-right font-mono font-bold">{num(b.f1, 2)}</td>
                      <td className="td-coastal text-right font-mono font-bold text-ocean-muted">{num(a.support)}</td>
                    </tr>
                  )
                })}
                <tr className="bg-surface-low/60 font-extrabold">
                  <td className="td-coastal">Macro Average</td>
                  <td className="td-coastal text-right font-mono">{num(NB.precision_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono">{num(NB.recall_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono text-brand-deep">{num(NB.f1_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono">{num(KNN.precision_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono">{num(KNN.recall_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono text-amber-700">{num(KNN.f1_macro / 100, 4)}</td>
                  <td className="td-coastal text-right font-mono">{num(ev.n_test)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Row 3: Confusion Matrix Side-by-Side */}
        <SectionCard
          title="Confusion Matrix Heatmap Side-by-Side"
          subtitle="Distribusi True Negative, False Positive, False Negative, dan True Positive pada 1.595 data uji"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ConfusionCard
              title="Multinomial Naive Bayes"
              badge="Model Terbaik"
              cm={NB.confusion_matrix}
              tone="nb"
            />
            <ConfusionCard
              title="K-Nearest Neighbors (K = 9)"
              badge="Model Pembanding"
              cm={KNN.confusion_matrix}
              tone="knn"
            />
          </div>
        </SectionCard>

        {/* Row 4: Computational Time & McNemar */}
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Efisiensi Komputasi (Training vs Prediksi)"
            subtitle="Durasi eksekusi dalam satuan detik (semakin rendah semakin cepat)"
          >
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={time} layout="vertical" barGap={8} margin={{ top: 8, right: 82, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
                  <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="s" />
                  <YAxis type="category" dataKey="m" width={76} tick={{ fill: t.label, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="NB" name="Naive Bayes" fill={t.nb} radius={[0, 6, 6, 0]} barSize={20}>
                    <LabelList dataKey="NB" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: t.label, fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[0, 6, 6, 0]} barSize={20}>
                    <LabelList dataKey="KNN" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: t.label, fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ocean-muted">
              Prediksi Naive Bayes <b>~7,55× lebih cepat</b> ({num(NB.predict_sec, 4)} dtk vs {num(KNN.predict_sec, 4)} dtk) karena KNN harus menghitung jarak cosine ke seluruh 6.378 data latih.
            </p>
          </SectionCard>

          <SectionCard
            title="Uji Signifikansi McNemar Exact (α = 0,05)"
            subtitle="Perbandingan pasangan prediksi berbeda (discordant pairs)"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-sky-300 bg-white p-4 text-center">
                <p className="text-xs font-extrabold text-brand-deep">NB Benar &amp; KNN Salah (b)</p>
                <p className="mt-1 font-mono text-3xl font-extrabold text-ocean-navy">{M.nb_right_knn_wrong}</p>
                <p className="text-[11px] font-semibold text-ocean-muted">{pct(bPct, 1)} diskordan</p>
              </div>
              <div className="rounded-2xl border-2 border-amber-300 bg-white p-4 text-center">
                <p className="text-xs font-extrabold text-amber-700">NB Salah &amp; KNN Benar (c)</p>
                <p className="mt-1 font-mono text-3xl font-extrabold text-ocean-navy">{M.nb_wrong_knn_right}</p>
                <p className="text-[11px] font-semibold text-ocean-muted">{pct(100 - bPct, 1)} diskordan</p>
              </div>
            </div>

            <div className="mt-4 flex h-5 overflow-hidden rounded-full text-[11px] font-extrabold text-white">
              <div className="grid place-items-center bg-brand" style={{ width: `${bPct}%` }}>
                {pct(bPct, 1)}
              </div>
              <div className="grid place-items-center bg-amber-500" style={{ width: `${100 - bPct}%` }}>
                {pct(100 - bPct, 1)}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-xl bg-surface-low p-3">
                <p className="text-ocean-muted">p-value</p>
                <p className="mt-0.5 font-mono text-sm font-extrabold text-ocean-navy">{M.p_value_text}</p>
              </div>
              <div className="rounded-xl bg-surface-low p-3">
                <p className="text-ocean-muted">Pembulatan</p>
                <p className="mt-0.5 font-mono text-sm font-extrabold text-ocean-navy">{M.p_value_rounded}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <p className="font-bold text-emerald-700">Keputusan</p>
                <p className="mt-0.5 text-sm font-extrabold text-emerald-800">Signifikan</p>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
