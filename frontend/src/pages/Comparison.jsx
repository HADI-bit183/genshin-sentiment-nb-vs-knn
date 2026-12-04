import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { Download } from 'lucide-react'
import { PageHero, Card, useChartTheme, assetUrl } from '../components/ui'
import { num, pct } from '../lib/format'

function ConfusionCard({ title, cm, avatar, element }) {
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
    <div className="rounded-3xl border border-[#D3BC8E]/20 bg-[#0F1627] p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {avatar && (
            <img
              src={assetUrl(avatar)}
              alt={title}
              className="h-10 w-10 rounded-xl border border-[#D3BC8E]/40 object-cover"
            />
          )}
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#D3BC8E]">{element}</p>
            <p className="text-sm font-bold text-[#F5EFE6]">{title}</p>
          </div>
        </div>
        <span className="font-mono text-xs text-[#9AA6C0]">
          Benar: <b className="text-[#F0DCAC]">{num(correct)}</b>/{num(total)} ({pct((correct / total) * 100, 2)})
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[290px]">
          <div className="mb-2 grid grid-cols-[100px_1fr_1fr] gap-2.5 text-center text-[11px] font-semibold text-[#9AA6C0]">
            <div className="text-left">Aktual \ Pred</div>
            <div>Pred. Negatif</div>
            <div>Pred. Positif</div>
          </div>
          <div className="space-y-2.5">
            {rows.map((r) => (
              <div key={r.actual} className="grid grid-cols-[100px_1fr_1fr] items-stretch gap-2.5">
                <div className="flex flex-col justify-center rounded-2xl border border-[#D3BC8E]/15 bg-[#182136] px-3 py-2">
                  <span className="text-xs font-bold text-[#F5EFE6]">{r.actual}</span>
                  <span className="font-mono text-[10px] text-[#9AA6C0]">n = {num(r.sum)}</span>
                </div>
                {r.cells.map((c) => {
                  const rowPct = (c.v / r.sum) * 100
                  return (
                    <div
                      key={c.k}
                      onMouseEnter={() => setHover({ ...c, actual: r.actual, rowPct })}
                      onMouseLeave={() => setHover(null)}
                      className={`cursor-default rounded-2xl p-3.5 text-center transition-all ${
                        c.ok
                          ? 'mint-card-glow'
                          : 'border border-[#F87171]/35 bg-[#F87171]/10'
                      }`}
                    >
                      <p className={`font-mono text-[10px] font-bold uppercase ${c.ok ? 'text-[#7AE6D0]' : 'text-[#FCA5A5]'}`}>
                        {c.k} · {c.ok ? 'Benar' : 'Salah'}
                      </p>
                      <p className="mt-0.5 font-mono text-2xl font-bold text-[#F5EFE6]">{num(c.v)}</p>
                      <p className="font-mono text-[11px] text-[#B6C0D6]">{pct(rowPct, 1)}</p>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[#9AA6C0]">
        {hover
          ? `${hover.k}: ${num(hover.v)} ulasan ${hover.actual} diprediksi ${hover.pred} (${pct(hover.rowPct, 2)} baris).`
          : 'Arahkan kursor pada sel matriks untuk melihat rincian baris.'}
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
  const [scope, setScope] = useState('macro')

  const metrics = [
    { m: 'Accuracy', NB: NB.accuracy, KNN: KNN.accuracy },
    { m: 'Precision', NB: NB.precision_macro, KNN: KNN.precision_macro },
    { m: 'Recall', NB: NB.recall_macro, KNN: KNN.recall_macro },
    { m: 'F1-Macro', NB: NB.f1_macro, KNN: KNN.f1_macro },
  ]
  const barData =
    scope === 'macro'
      ? metrics
      : [
          { m: 'Precision', NB: NB.per_class[scope].precision * 100, KNN: KNN.per_class[scope].precision * 100 },
          { m: 'Recall', NB: NB.per_class[scope].recall * 100, KNN: KNN.per_class[scope].recall * 100 },
          { m: 'F1-Score', NB: NB.per_class[scope].f1 * 100, KNN: KNN.per_class[scope].f1 * 100 },
        ]
  const exportMetricsCsv = () => {
    const rows = [
      ['Metrik', 'Naive Bayes', 'KNN'],
      ['Accuracy (%)', NB.accuracy, KNN.accuracy],
      ['Precision Macro (%)', NB.precision_macro, KNN.precision_macro],
      ['Recall Macro (%)', NB.recall_macro, KNN.recall_macro],
      ['F1-Macro (%)', NB.f1_macro, KNN.f1_macro],
      ['Negatif Precision', NB.per_class.negatif.precision, KNN.per_class.negatif.precision],
      ['Negatif Recall', NB.per_class.negatif.recall, KNN.per_class.negatif.recall],
      ['Negatif F1', NB.per_class.negatif.f1, KNN.per_class.negatif.f1],
      ['Positif Precision', NB.per_class.positif.precision, KNN.per_class.positif.precision],
      ['Positif Recall', NB.per_class.positif.recall, KNN.per_class.positif.recall],
      ['Positif F1', NB.per_class.positif.f1, KNN.per_class.positif.f1],
      ['Train Sec', NB.train_sec, KNN.train_sec],
      ['Predict Sec', NB.predict_sec, KNN.predict_sec],
      ['McNemar p-value', M.p_value_text, '177 vs 85'],
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'evaluasi_naive_bayes_vs_knn_genshin.csv'
    a.click()
    URL.revokeObjectURL(url)
  }
  const time = [
    { m: 'Training', NB: NB.train_sec, KNN: KNN.train_sec },
    { m: 'Prediksi', NB: NB.predict_sec, KNN: KNN.predict_sec },
  ]
  const disc = M.nb_right_knn_wrong + M.nb_wrong_knn_right
  const bPct = (M.nb_right_knn_wrong / disc) * 100

  return (
    <div className="space-y-8">
      <PageHero
        badge={`Duel Algoritma · n = ${num(ev.n_test)}`}
        title="Komparasi Model & Uji Signifikansi"
        desc="Evaluasi menyeluruh Multinomial Naive Bayes (Anemo) vs K-Nearest Neighbors (Electro) lengkap dengan Confusion Matrix, efisiensi komputasi, dan Uji McNemar Exact."
        right={
          <button onClick={exportMetricsCsv} className="btn-ink">
            <Download size={14} /> Unduh CSV Evaluasi
          </button>
        }
        character={{
          img: 'images/char-anemo.jpg',
          name: 'Anemo Strategist',
          element: 'ANEMO · PEMENANG RISET',
          role: 'Naive Bayes 82,45% Akurasi',
        }}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="mint-card-glow rounded-3xl p-5">
          <p className="text-xs text-[#7AE6D0]">Akurasi Naive Bayes</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">{pct(NB.accuracy)}</p>
          <p className="mt-1 text-xs font-semibold text-[#7AE6D0]">+5,77% di atas KNN</p>
        </div>
        <div className="electro-card-glow rounded-3xl p-5">
          <p className="text-xs text-[#DDD6FE]">Akurasi KNN (K = 9)</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">{pct(KNN.accuracy)}</p>
          <p className="mt-1 text-xs text-[#B6C0D6]">1.223 dari 1.595 benar</p>
        </div>
        <div className="soft-card !p-5">
          <p className="text-xs text-[#D3BC8E]">Recall Positif (NB vs KNN)</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">0,78</p>
          <p className="mt-1 text-xs text-[#9AA6C0]">vs KNN 0,61 (FN 235 → 132)</p>
        </div>
        <div className="soft-card !p-5">
          <p className="text-xs text-[#D3BC8E]">Uji McNemar Exact</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">p &lt; 0,001</p>
          <p className="mt-1 text-xs text-[#9AA6C0]">177 vs 85 · Tolak H₀</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card
          className="lg:col-span-7"
          title="Perbandingan Metrik Evaluasi"
          subtitle="Pilih cakupan metrik untuk membandingkan NB vs KNN (%)"
          right={
            <div className="flex gap-1.5">
              {[
                ['macro', 'Macro'],
                ['positif', 'Positif'],
                ['negatif', 'Negatif'],
              ].map(([id, lab]) => (
                <button
                  key={id}
                  onClick={() => setScope(id)}
                  className={scope === id ? 'btn-ink !py-1 !px-3 text-xs' : 'btn-white !py-1 !px-3 text-xs'}
                >
                  {lab}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barGap={8} barCategoryGap="24%" margin={{ top: 24, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                <YAxis domain={[50, 95]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="NB" name="Naive Bayes (Anemo)" fill="#4CC9B0" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="NB" position="top" offset={6} formatter={(v) => num(v, 1)} style={{ fill: '#7AE6D0', fontSize: 11, fontWeight: 700 }} />
                </Bar>
                <Bar dataKey="KNN" name="KNN (Electro)" fill="#A78BFA" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="KNN" position="top" offset={6} formatter={(v) => num(v, 1)} style={{ fill: '#DDD6FE', fontSize: 11, fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5" title="Profil Radar Performa" subtitle="Rentang skala 65% – 85%">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={metrics} outerRadius="64%" margin={{ top: 16, right: 44, bottom: 16, left: 44 }}>
                <PolarGrid stroke={t.grid} />
                <PolarAngleAxis dataKey="m" tick={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis domain={[65, 85]} tickCount={5} angle={45} tick={{ fill: t.axis, fontSize: 10 }} />
                <Radar name="Naive Bayes" dataKey="NB" stroke="#4CC9B0" fill="#4CC9B0" fillOpacity={0.28} strokeWidth={2.2} />
                <Radar name="KNN" dataKey="KNN" stroke="#A78BFA" fill="#A78BFA" fillOpacity={0.22} strokeWidth={2.2} />
                <Legend verticalAlign="bottom" height={28} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Classification Report per Kelas" subtitle="Precision, Recall, F1-Score & Support pada data uji (n = 1.595)">
        <div className="overflow-hidden rounded-2xl border border-[#D3BC8E]/20">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px]">
              <thead>
                <tr>
                  <th className="th-clean">Kelas</th>
                  <th className="th-clean text-right">NB P</th>
                  <th className="th-clean text-right">NB R</th>
                  <th className="th-clean text-right">NB F1</th>
                  <th className="th-clean text-right">KNN P</th>
                  <th className="th-clean text-right">KNN R</th>
                  <th className="th-clean text-right">KNN F1</th>
                  <th className="th-clean text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3BC8E]/10">
                {[
                  ['Negatif', 'negatif'],
                  ['Positif', 'positif'],
                ].map(([cls, key]) => {
                  const a = NB.per_class[key]
                  const b = KNN.per_class[key]
                  const isPos = key === 'positif'
                  return (
                    <tr key={key}>
                      <td className="td-clean font-bold text-[#F5EFE6]">{cls}</td>
                      <td className="td-clean text-right font-mono">{num(a.precision, 2)}</td>
                      <td className="td-clean text-right font-mono">
                        {isPos ? <span className="chip-pos font-bold">{num(a.recall, 2)}</span> : num(a.recall, 2)}
                      </td>
                      <td className="td-clean text-right font-mono font-bold text-[#F5EFE6]">{num(a.f1, 2)}</td>
                      <td className="td-clean text-right font-mono">{num(b.precision, 2)}</td>
                      <td className="td-clean text-right font-mono">
                        {isPos ? <span className="chip-neg font-bold">{num(b.recall, 2)}</span> : num(b.recall, 2)}
                      </td>
                      <td className="td-clean text-right font-mono font-bold text-[#F5EFE6]">{num(b.f1, 2)}</td>
                      <td className="td-clean text-right font-mono text-[#9AA6C0]">{num(a.support)}</td>
                    </tr>
                  )
                })}
                <tr className="bg-[#0F1627] font-bold">
                  <td className="td-clean text-[#F0DCAC]">Macro Average</td>
                  <td className="td-clean text-right font-mono">{num(NB.precision_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono">{num(NB.recall_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono text-[#7AE6D0]">{num(NB.f1_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono">{num(KNN.precision_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono">{num(KNN.recall_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono text-[#DDD6FE]">{num(KNN.f1_macro / 100, 4)}</td>
                  <td className="td-clean text-right font-mono">{num(ev.n_test)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <Card title="Confusion Matrix Berdampingan" subtitle="Arahkan kursor pada sel matriks untuk melihat proporsi baris">
        <div className="grid gap-6 lg:grid-cols-2">
          <ConfusionCard
            title="Multinomial Naive Bayes"
            element="ANEMO · MODEL TERBAIK"
            avatar="images/char-anemo.jpg"
            cm={NB.confusion_matrix}
          />
          <ConfusionCard
            title="K-Nearest Neighbors (K = 9)"
            element="ELECTRO · PEMBANDING"
            avatar="images/char-electro.jpg"
            cm={KNN.confusion_matrix}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Efisiensi Waktu Komputasi" subtitle="Waktu pelatihan dan prediksi (detik)">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={time} layout="vertical" barGap={8} margin={{ top: 8, right: 78, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} unit="s" />
                <YAxis type="category" dataKey="m" width={72} tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip {...t.tooltip} formatter={(v) => `${num(v, 4)} detik`} />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill="#4CC9B0" radius={[0, 6, 6, 0]} barSize={18}>
                  <LabelList dataKey="NB" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: '#7AE6D0', fontSize: 11 }} />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill="#A78BFA" radius={[0, 6, 6, 0]} barSize={18}>
                  <LabelList dataKey="KNN" position="right" offset={6} formatter={(v) => `${num(v, 4)} dtk`} style={{ fill: '#DDD6FE', fontSize: 11 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-[#9AA6C0]">
            Prediksi NB <b className="text-[#7AE6D0]">~7,55× lebih cepat</b> ({num(NB.predict_sec, 4)} dtk vs {num(KNN.predict_sec, 4)} dtk pada KNN).
          </p>
        </Card>

        <Card title="Uji Signifikansi McNemar Exact (α = 0,05)" subtitle="Pasangan prediksi berbeda (discordant pairs)">
          <div className="grid grid-cols-2 gap-3">
            <div className="mint-card-glow rounded-2xl p-4 text-center">
              <p className="text-xs font-semibold text-[#7AE6D0]">NB Benar · KNN Salah (b)</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">{M.nb_right_knn_wrong}</p>
            </div>
            <div className="electro-card-glow rounded-2xl p-4 text-center">
              <p className="text-xs font-semibold text-[#DDD6FE]">NB Salah · KNN Benar (c)</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#F5EFE6]">{M.nb_wrong_knn_right}</p>
            </div>
          </div>

          <div className="mt-4 flex h-4 overflow-hidden rounded-full text-[10px] font-bold text-[#0B101D]">
            <div className="grid place-items-center bg-[#4CC9B0]" style={{ width: `${bPct}%` }}>{pct(bPct, 1)}</div>
            <div className="grid place-items-center bg-[#A78BFA]" style={{ width: `${100 - bPct}%` }}>{pct(100 - bPct, 1)}</div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs">
            <div className="rounded-2xl border border-[#D3BC8E]/15 bg-[#0F1627] p-3">
              <p className="text-[#9AA6C0]">p-value</p>
              <p className="mt-0.5 font-mono font-bold text-[#F5EFE6]">{M.p_value_text}</p>
            </div>
            <div className="rounded-2xl border border-[#D3BC8E]/15 bg-[#0F1627] p-3">
              <p className="text-[#9AA6C0]">Pembulatan</p>
              <p className="mt-0.5 font-mono font-bold text-[#F5EFE6]">{M.p_value_rounded}</p>
            </div>
            <div className="mint-card-glow rounded-2xl p-3">
              <p className="text-[#7AE6D0]">Keputusan</p>
              <p className="mt-0.5 font-bold text-[#F5EFE6]">Tolak H₀</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
