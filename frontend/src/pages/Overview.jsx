import { useState } from 'react'
import {
  PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
} from 'recharts'
import { Calendar, Info, ArrowUpRight } from 'lucide-react'
import { SubBar, ColorDot, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

export default function Overview({ summary, go }) {
  const P = summary.paper
  const D = summary.dataset
  const ev = P.evaluation
  const t = useChartTheme()

  const [subTab, setSubTab] = useState('analytics')
  const [donutMode, setDonutMode] = useState('test')
  const [chartMode, setChartMode] = useState('trend')
  const [hoverStage, setHoverStage] = useState(null)

  const funnelRows = [
    { label: 'Scraping Play Store', count: 20000, pctText: '100%', meta: 'Sort.NEWEST', note: 'Ulasan mentah com.miHoYo.GenshinImpact', color: COLORS.neg },
    { label: 'Bebas duplikat & kosong', count: 17084, pctText: '85,4%', meta: '−2.916', note: 'dropna & drop_duplicates(content)', color: COLORS.knn },
    { label: 'Seleksi > 10 kata', count: 7976, pctText: '39,9%', meta: '−9.108', note: 'Hanya ulasan informatif', color: COLORS.navy },
    { label: 'Data latih (80%)', count: P.split.train, pctText: '80,0%', meta: '5-Fold CV', note: 'Stratified split dari 7.973 korpus final', color: COLORS.mint },
    { label: 'Data uji (20%)', count: P.split.test, pctText: '20,0%', meta: 'Evaluasi', note: '989 negatif · 606 positif (random_state=42)', color: COLORS.plum },
  ]

  const donutViews = {
    test: {
      title: ' Sebaran hasil uji (n = 1.595)',
      slices: [
        { name: 'Keduanya benar', val: 1138, pct: '71,3%', color: COLORS.pos },
        { name: 'Keduanya salah', val: 195, pct: '12,2%', color: COLORS.neg },
        { name: 'Hanya NB benar', val: 177, pct: '11,1%', color: COLORS.mint },
        { name: 'Hanya KNN benar', val: 85, pct: '5,3%', color: COLORS.knn },
      ],
    },
    label: {
      title: 'Distribusi sentimen (N = 7.973)',
      slices: [
        { name: 'Sentimen negatif', val: P.labeling.negatif, pct: '62,0%', color: COLORS.neg },
        { name: 'Sentimen positif', val: P.labeling.positif, pct: '38,0%', color: COLORS.pos },
        { name: 'Netral dialihkan', val: P.labeling.neutral_redirected, pct: '3,6%', color: COLORS.knn },
      ],
    },
    rating: {
      title: 'Crosstab IndoRoBERTa (n = 7.324)',
      slices: [
        { name: 'Rating 1–2 → Neg', val: 2961, pct: '40,4%', color: COLORS.neg },
        { name: 'Rating 4–5 → Pos', val: 2596, pct: '35,4%', color: COLORS.pos },
        { name: 'Rating 4–5 → Neg', val: 1461, pct: '20,0%', color: COLORS.knn },
        { name: 'Rating 1–2 → Pos', val: 306, pct: '4,2%', color: COLORS.mint },
      ],
    },
  }

  const currentDonut = donutViews[donutMode]

  const metricCompare = [
    { m: 'Accuracy', NB: ev.naive_bayes.accuracy, KNN: ev.knn.accuracy },
    { m: 'Precision', NB: ev.naive_bayes.precision_macro, KNN: ev.knn.precision_macro },
    { m: 'Recall', NB: ev.naive_bayes.recall_macro, KNN: ev.knn.recall_macro },
    { m: 'F1-Macro', NB: ev.naive_bayes.f1_macro, KNN: ev.knn.f1_macro },
  ]

  return (
    <div className="space-y-5">
      <SubBar
        tabs={[
          ['analytics', 'Ikhtisar Analitik'],
          ['paper', 'Profil & Temuan Penelitian'],
        ]}
        active={subTab}
        onChange={setSubTab}
        right={
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={13} className="text-[#9ca3af]" />
            <span>Korpus Google Play · {num(D.rows)} ulasan</span>
          </span>
        }
      />

      {subTab === 'analytics' ? (
        <>
          {/* ROW 1: Unified 2-Column Panel (Funnel count | Sources Donut) */}
          <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            {/* Left: Funnel Korpus */}
            <div className="p-6 sm:p-7">
              <h3 className="panel-title">Seleksi korpus ulasan</h3>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="metric-lg">{num(P.funnel[3].value)}</span>
                <span className="text-xs text-[#6b7280] dark:text-slate-400">ulasan bersih final</span>
              </div>

              {/* Multi-segment color bar */}
              <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div style={{ width: '34%', backgroundColor: COLORS.neg }} />
                <div style={{ width: '24%', backgroundColor: COLORS.knn }} />
                <div style={{ width: '16%', backgroundColor: COLORS.navy }} />
                <div style={{ width: '17%', backgroundColor: COLORS.mint }} />
                <div style={{ width: '9%', backgroundColor: COLORS.plum }} />
              </div>

              {/* Clean borderless rows */}
              <div className="mt-5 space-y-3">
                {funnelRows.map((r, idx) => (
                  <div
                    key={r.label}
                    onMouseEnter={() => setHoverStage(idx)}
                    onMouseLeave={() => setHoverStage(null)}
                    className="relative grid grid-cols-[1fr_72px_58px_76px] items-center gap-2 text-[13px]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ColorDot color={r.color} />
                      <span className="truncate text-[#374151] dark:text-slate-200">{r.label}</span>
                    </div>
                    <span className="text-right tabular-nums text-[#374151] dark:text-slate-200">
                      {num(r.count)}
                    </span>
                    <span className="text-right tabular-nums text-[#6b7280] dark:text-slate-400">
                      {r.pctText}
                    </span>
                    <span className="text-right text-xs tabular-nums text-[#9ca3af] dark:text-slate-500">
                      {r.meta}
                    </span>

                    {hoverStage === idx && (
                      <div className="pointer-events-none absolute -bottom-7 right-0 z-20 rounded bg-[#2f343d] px-2.5 py-1 text-[11px] text-white shadow">
                        {r.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Seamless Donut + Legend + Bottom Pill Switches */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="panel-title">Distribusi &amp; evaluasi</h3>
                  <span className="text-xs text-[#9ca3af]">{currentDonut.title}</span>
                </div>

                <div className="mt-4 grid items-center gap-4 sm:grid-cols-[180px_1fr]">
                  <div className="mx-auto h-44 w-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={currentDonut.slices}
                          dataKey="val"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={0}
                          stroke="none"
                        >
                          {currentDonut.slices.map((s) => (
                            <Cell key={s.name} fill={s.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          {...t.tooltip}
                          formatter={(v, n) => [`${num(v)} ulasan`, n]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3">
                    {currentDonut.slices.map((s) => (
                      <div
                        key={s.name}
                        className="grid grid-cols-[1fr_64px_48px] items-center gap-2 text-[13px]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <ColorDot color={s.color} />
                          <span className="truncate text-[#374151] dark:text-slate-200">{s.name}</span>
                        </div>
                        <span className="text-right tabular-nums text-[#374151] dark:text-slate-200">
                          {num(s.val)}
                        </span>
                        <span className="text-right tabular-nums text-[#9ca3af]">
                          {s.pct}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pill Switch Tabs at Bottom Right */}
              <div className="mt-6 flex flex-wrap justify-end gap-1.5">
                {[
                  ['test', 'Evaluasi Uji'],
                  ['label', 'Sentimen Korpus'],
                  ['rating', 'Validasi Rating'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setDonutMode(id)}
                    className={donutMode === id ? 'pill-tab-active' : 'pill-tab-idle'}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ROW 2: Smooth Spline Tracking Panel ("Leads tracking" style) */}
          <div className="panel panel-pad fade-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="panel-title">
                {chartMode === 'trend' ? 'Tren ulasan pemain' : 'Perbandingan metrik evaluasi model'}
              </h3>
              <div className="flex items-center gap-1.5">
                {[
                  ['trend', 'Tren Waktu Ulasan'],
                  ['metrics', 'Metrik NB vs KNN'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setChartMode(id)}
                    className={chartMode === id ? 'pill-tab-active' : 'pill-tab-idle'}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dual Big Light-Weight Numbers */}
            {chartMode === 'trend' ? (
              <div className="mt-3 flex flex-wrap items-baseline gap-8">
                <div className="flex items-baseline gap-2">
                  <span className="metric-lg">{num(P.labeling.positif)}</span>
                  <span className="text-xs text-[#6b7280] dark:text-slate-400">total positif (38,0%)</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="metric-lg">{num(P.labeling.negatif)}</span>
                  <span className="text-xs text-[#6b7280] dark:text-slate-400">total negatif (62,0%)</span>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-baseline gap-8">
                <div className="flex items-baseline gap-2">
                  <span className="metric-lg">{pct(ev.naive_bayes.accuracy)}</span>
                  <span className="text-xs text-[#6b7280] dark:text-slate-400">akurasi Naive Bayes</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="metric-lg">{pct(ev.knn.accuracy)}</span>
                  <span className="text-xs text-[#6b7280] dark:text-slate-400">akurasi KNN (selisih −5,77%)</span>
                </div>
              </div>
            )}

            {/* Chart Area */}
            <div className="mt-6 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'trend' ? (
                  <AreaChart
                    data={D.time_trend.series}
                    margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="washPos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.pos} stopOpacity={0.14} />
                        <stop offset="100%" stopColor={COLORS.pos} stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="washNeg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.crimson} stopOpacity={0.12} />
                        <stop offset="100%" stopColor={COLORS.crimson} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={t.grid} vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: t.axis, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      dy={8}
                      minTickGap={32}
                      tickFormatter={(d) =>
                        new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
                      }
                    />
                    <YAxis
                      tick={{ fill: t.axis, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      {...t.tooltip}
                      labelFormatter={(d) =>
                        new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                      }
                      formatter={(v, name) => [`${num(v)} ulasan`, name]}
                    />
                    <Area
                      type="monotone"
                      dataKey="positif"
                      name="Sentimen positif"
                      stroke={COLORS.pos}
                      strokeWidth={2}
                      fill="url(#washPos)"
                      dot={{ r: 3.2, fill: COLORS.pos, strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: COLORS.pos }}
                    />
                    <Area
                      type="monotone"
                      dataKey="negatif"
                      name="Sentimen negatif"
                      stroke={COLORS.crimson}
                      strokeWidth={2}
                      fill="url(#washNeg)"
                      dot={{ r: 3.2, fill: COLORS.crimson, strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: COLORS.crimson }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart
                    data={metricCompare}
                    barGap={10}
                    barCategoryGap="28%"
                    margin={{ top: 22, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid stroke={t.grid} vertical={false} />
                    <XAxis
                      dataKey="m"
                      tick={{ fill: t.axis, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      dy={6}
                    />
                    <YAxis
                      domain={[60, 90]}
                      tick={{ fill: t.axis, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                    <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.pos} radius={[3, 3, 0, 0]} maxBarSize={36}>
                      <LabelList
                        dataKey="NB"
                        position="top"
                        offset={6}
                        formatter={(v) => pct(v, 1)}
                        style={{ fill: t.label, fontSize: 11 }}
                      />
                    </Bar>
                    <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[3, 3, 0, 0]} maxBarSize={36}>
                      <LabelList
                        dataKey="KNN"
                        position="top"
                        offset={6}
                        formatter={(v) => pct(v, 1)}
                        style={{ fill: t.label, fontSize: 11 }}
                      />
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Bottom Left Minimalist Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-6 text-xs text-[#4b5563] dark:text-slate-400">
              {chartMode === 'trend' ? (
                <>
                  <span className="inline-flex items-center gap-2">
                    <ColorDot color={COLORS.pos} /> Sentimen positif
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ColorDot color={COLORS.crimson} /> Sentimen negatif
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2">
                    <ColorDot color={COLORS.pos} /> Multinomial Naive Bayes
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ColorDot color={COLORS.knn} /> K-Nearest Neighbors (KNN)
                  </span>
                </>
              )}
            </div>
          </div>

          {/* ROW 3: Unified 2-Column Panel ("Reasons of leads lost" | "Other data" style) */}
          <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            {/* Left: 2x2 Big Percentages */}
            <div className="p-6 sm:p-7">
              <h3 className="panel-title">Capaian model terbaik (Naive Bayes)</h3>
              <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-7">
                <div>
                  <p className="metric-md">{pct(ev.naive_bayes.accuracy)}</p>
                  <p className="mt-1.5 text-xs text-[#6b7280] dark:text-slate-400">
                    Akurasi data uji (+{num(ev.delta.accuracy, 2)}% di atas KNN)
                  </p>
                </div>
                <div>
                  <p className="metric-md">{pct(ev.naive_bayes.f1_macro)}</p>
                  <p className="mt-1.5 text-xs text-[#6b7280] dark:text-slate-400">
                    F1-Score Macro (+{num(ev.delta.f1_macro, 2)}% di atas KNN)
                  </p>
                </div>
                <div>
                  <p className="metric-md">{pct(ev.naive_bayes.precision_macro)}</p>
                  <p className="mt-1.5 text-xs text-[#6b7280] dark:text-slate-400">
                    Precision Macro (KNN: {pct(ev.knn.precision_macro)})
                  </p>
                </div>
                <div>
                  <p className="metric-md">{pct(ev.naive_bayes.recall_macro)}</p>
                  <p className="mt-1.5 text-xs text-[#6b7280] dark:text-slate-400">
                    Recall Macro (Positif 0,78 vs KNN 0,61)
                  </p>
                </div>
              </div>
            </div>

            {/* Right: 3 Clean Stat Columns + Research Attribution */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="panel-title">Data statistik lainnya</h3>
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div>
                    <p className="metric-md">&lt;0,001</p>
                    <p className="mt-1.5 text-xs leading-snug text-[#6b7280] dark:text-slate-400">
                      p-value uji McNemar (177 vs 85)
                    </p>
                  </div>
                  <div>
                    <p className="metric-md">0,528</p>
                    <p className="mt-1.5 text-xs leading-snug text-[#6b7280] dark:text-slate-400">
                      Cohen&apos;s Kappa label IndoRoBERTa
                    </p>
                  </div>
                  <div>
                    <p className="metric-md">195</p>
                    <p className="mt-1.5 inline-flex items-center gap-1 text-xs leading-snug text-[#6b7280] dark:text-slate-400">
                      <span>galat bersama</span>
                      <Info
                        size={12}
                        className="shrink-0 text-[#9ca3af]"
                        title="Ulasan uji yang salah diprediksi oleh Naive Bayes maupun KNN"
                      />
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[#eceef2] pt-4 text-xs dark:border-slate-800">
                <span className="text-[#6b7280] dark:text-slate-400">
                  Studi Komparasi Sentimen Genshin Impact · Universitas Teknokrat Indonesia
                </span>
                <button
                  onClick={() => setSubTab('paper')}
                  className="inline-flex items-center gap-1 font-medium text-[#2b50aa] hover:underline dark:text-blue-400"
                >
                  Baca ringkasan riset <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Sub-tab 2: Profil, Temuan, Keterbatasan & Saran Penelitian */
        <div className="space-y-5 fade-up">
          <div className="panel panel-pad">
            <p className="text-xs font-medium text-[#2b50aa] dark:text-blue-400">
              Identitas Penelitian Akademik
            </p>
            <h2 className="mt-1.5 max-w-4xl text-xl font-semibold leading-snug text-[#111827] dark:text-white sm:text-2xl">
              {P.meta.title}
            </h2>
            <p className="mt-3 text-[13px] text-[#374151] dark:text-slate-300">
              <b>Tim Penulis:</b> {P.meta.authors.join(' · ')}
            </p>
            <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
              {P.meta.institution}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => go('method')} className="pill-tab-active">
                Lihat 10 Tahap Metodologi
              </button>
              <button onClick={() => go('compare')} className="pill-tab-idle">
                Lihat Confusion Matrix &amp; McNemar
              </button>
              <button onClick={() => go('explorer')} className="pill-tab-idle">
                Telusuri 7.973 Ulasan
              </button>
            </div>
          </div>

          <div className="panel grid divide-y divide-[#eceef2] lg:grid-cols-3 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            <div className="p-6">
              <h3 className="panel-title">Temuan utama</h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#4b5563] dark:text-slate-300">
                <li>• Multinomial Naive Bayes (α = 0,5, n-gram (1,2), SMOTE) unggul konsisten di seluruh metrik evaluasi (akurasi 82,45%, F1-macro 81,46%).</li>
                <li>• Recall kelas Positif NB mencapai 0,78 berbanding 0,61 pada KNN yang cenderung bias ke kelas mayoritas negatif.</li>
                <li>• Uji McNemar Exact (177 vs 85, p &lt; 0,001) membuktikan keunggulan performa signifikan secara statistik.</li>
                <li>• Inferensi NB ~7,55× lebih cepat (0,0705 dtk vs 0,5324 dtk pada KNN).</li>
                <li>• Pelabelan IndoRoBERTa memiliki kesepakatan moderat terhadap rating (κ = 0,528 vs Lexicon InSet κ = 0,307).</li>
              </ul>
            </div>

            <div className="p-6">
              <h3 className="panel-title">Keterbatasan penelitian</h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#4b5563] dark:text-slate-300">
                <li>• Label dihasilkan otomatis oleh IndoRoBERTa (kesepakatan 75,87%), bukan anotasi manual manusia sehingga berpotensi menyisakan label noise.</li>
                <li>• Klasifikasi bersifat biner; sebanyak 290 komentar netral dialihkan ke kutub probabilitas terbesar.</li>
                <li>• Kata informal seperti <code>nya</code>, <code>aja</code>, dan <code>kalau</code> masih lolos dari daftar stopword baku Sastrawi.</li>
                <li>• Vektor TF-IDF belum menangkap sarkasme dan sentimen campuran (195 sampel gagal di kedua model).</li>
              </ul>
            </div>

            <div className="p-6">
              <h3 className="panel-title">Saran riset lanjutan</h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#4b5563] dark:text-slate-300">
                <li>• Penyusunan sampel uji beranotasi manual (gold standard) untuk validasi objektif.</li>
                <li>• Perluasan kamus slang dan stopword khusus komunitas pemain gim Indonesia.</li>
                <li>• Eksplorasi fine-tuning model Transformer (IndoBERT) secara end-to-end.</li>
                <li>• Penerapan Aspect-Based Sentiment Analysis (gacha, cerita/skip dialog, grafik, performa, memori).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
