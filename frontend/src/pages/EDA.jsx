import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, Legend, LabelList,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import { GradientBanner, SemanticKpi, AdvisoryBox, SectionCard, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function WordBars({ data, color, title, t }) {
  return (
    <div className="rounded-2xl border border-ocean-outline/30 bg-surface-low/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-extrabold text-ocean-navy">{title}</p>
        <span className="text-[11px] font-bold text-ocean-muted">Frekuensi Kemunculan</span>
      </div>
      <div className="h-[430px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 54, left: 4, bottom: 4 }}
            barCategoryGap="18%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
            <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="w"
              width={80}
              interval={0}
              tick={{ fill: t.label, fontSize: 12, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              {...t.tooltip}
              formatter={(v, _n, p) => [
                `${num(v)} kemunculan`,
                p.payload.leak ? 'Stopword informal bocor' : 'Kata kunci sentimen',
              ]}
            />
            <Bar dataKey="c" radius={[0, 6, 6, 0]} barSize={16}>
              {data.map((d) => (
                <Cell key={d.w} fill={d.leak ? '#94A3B8' : color} />
              ))}
              <LabelList
                dataKey="c"
                position="right"
                offset={6}
                formatter={(v) => num(v)}
                style={{ fill: t.axis, fontSize: 11, fontWeight: 700 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function EDA({ summary }) {
  const P = summary.paper
  const D = summary.dataset
  const t = useChartTheme()
  const [method, setMethod] = useState(0)

  const L = P.labeling
  const V = P.validation.methods
  const curVal = V[method]
  const ct = curVal.crosstab

  const pie = [
    { name: 'Sentimen Negatif', value: L.negatif, pct: L.pct_negatif, color: COLORS.neg },
    { name: 'Sentimen Positif', value: L.positif, pct: L.pct_positif, color: COLORS.pos },
  ]
  const posData = P.top_words.positif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
  const negData = P.top_words.negatif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))

  return (
    <div>
      <GradientBanner
        badgeIcon={BarChart3}
        badgeText="Eksplorasi Data & Validasi Pelabelan (N = 7.973 Ulasan)"
        title="Karakteristik Korpus & Kualitas Label Sentimen"
        desc="Analisis proporsi kelas sentimen IndoRoBERTa, distribusi panjang kata, dinamika waktu ulasan, validasi silang terhadap rating bintang, dan top 15 kata terpopuler."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SemanticKpi
          tone="rose"
          label="Sentimen Negatif"
          value={num(L.negatif)}
          sub={`${num(L.pct_negatif, 1)}% dari korpus bersih`}
        />
        <SemanticKpi
          tone="emerald"
          label="Sentimen Positif"
          value={num(L.positif)}
          sub={`${num(L.pct_positif, 1)}% dari korpus bersih`}
        />
        <SemanticKpi
          tone="sky"
          label="Kesepakatan IndoRoBERTa"
          value={`${num(V[0].agreement, 2)}%`}
          sub={`Cohen's Kappa κ = ${num(V[0].kappa, 3)} (Moderat)`}
        />
        <SemanticKpi
          tone="amber"
          label="Panjang Kata Rata-Rata"
          value={`${num(D.word_length.mean, 1)} Kata`}
          sub={`Median ${num(D.word_length.median)} kata • Maks ${num(D.word_length.max)} kata`}
        />
      </div>

      <AdvisoryBox
        title="Catatan Metodologis Pelabelan & Karakteristik Leksikal:"
        items={[
          <>
            Sebanyak <b>{L.neutral_redirected} komentar berprobabilitas netral tertinggi</b> dialihkan ke kelas dengan probabilitas lebih besar (<code>{L.rule}</code>).
          </>,
          <>
            Validasi terhadap <b>{num(P.validation.n)} ulasan ber-rating ekstrem</b> (rating 1–2 negatif, 4–5 positif; rating 3 dikecualikan) menunjukkan IndoRoBERTa (κ = 0,528) jauh lebih selaras dibanding Lexicon InSet (κ = 0,307).
          </>,
          <>
            Kata berbatang abu-abu seperti <code>nya</code>, <code>aja</code>, dan <code>kalau</code> merupakan partikel percakapan informal yang tidak tercakup dalam daftar stopword baku Sastrawi.
          </>,
        ]}
      />

      <div className="space-y-8">
        {/* Row 1: Donut + Word Length */}
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            className="lg:col-span-5"
            title="Distribusi Sentimen Korpus"
            subtitle={`Model: ${L.model.split('/')[1]}`}
          >
            <div className="relative h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pie}
                    dataKey="value"
                    innerRadius={64}
                    outerRadius={92}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pie.map((p) => (
                      <Cell key={p.name} fill={p.color} />
                    ))}
                  </Pie>
                  <Tooltip {...t.tooltip} formatter={(v) => `${num(v)} ulasan`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-2xl font-extrabold text-ocean-navy">{num(L.negatif + L.positif)}</p>
                  <p className="text-[11px] font-bold text-ocean-muted">Total Ulasan</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-center">
                <p className="text-xs font-extrabold text-rose-700">Negatif (62,0%)</p>
                <p className="mt-0.5 text-lg font-extrabold text-ocean-navy">{num(L.negatif)}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center">
                <p className="text-xs font-extrabold text-emerald-700">Positif (38,0%)</p>
                <p className="mt-0.5 text-lg font-extrabold text-ocean-navy">{num(L.positif)}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            className="lg:col-span-7"
            title="Histogram Distribusi Panjang Kata"
            subtitle="Seluruh ulasan memenuhi syarat seleksi > 10 kata"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={D.word_length.distribution}
                  margin={{ top: 10, right: 12, left: -8, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis
                    dataKey="range"
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={42}
                    tick={{ fill: t.axis, fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} labelFormatter={(l) => `${l} kata`} formatter={(v) => `${num(v)} ulasan`} />
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="negatif" name="Negatif" stackId="a" fill={COLORS.neg} maxBarSize={36} />
                  <Bar dataKey="positif" name="Positif" stackId="a" fill={COLORS.pos} radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>

        {/* Row 2: Time Trend */}
        <SectionCard
          title="Tren Jumlah Ulasan dari Waktu ke Waktu"
          subtitle={`Agregasi ${D.time_trend.granularity} dari kolom waktu unggah (${new Date(D.time_trend.start).toLocaleDateString('id-ID')} – ${new Date(D.time_trend.end).toLocaleDateString('id-ID')})`}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={D.time_trend.series} margin={{ top: 10, right: 16, left: -8, bottom: 8 }}>
                <defs>
                  <linearGradient id="coastalNeg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.neg} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={COLORS.neg} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="coastalPos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS.pos} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={COLORS.pos} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: t.axis, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                  minTickGap={28}
                  tickFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })}
                />
                <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  {...t.tooltip}
                  labelFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  formatter={(v) => `${num(v)} ulasan`}
                />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                <Area type="monotone" dataKey="negatif" name="Negatif" stackId="1" stroke={COLORS.neg} fill="url(#coastalNeg)" strokeWidth={2} />
                <Area type="monotone" dataKey="positif" name="Positif" stackId="1" stroke={COLORS.pos} fill="url(#coastalPos)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Row 3: Validation Crosstab */}
        <SectionCard
          title="Panel Validasi Pelabelan terhadap Skor Rating (7.324 Ulasan)"
          subtitle={P.validation.rule}
          right={
            <div className="flex flex-wrap gap-2">
              {V.map((m, idx) => (
                <button
                  key={m.name}
                  onClick={() => setMethod(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    method === idx
                      ? 'bg-brand text-white'
                      : 'border border-ocean-outline/30 bg-surface-low text-ocean-navy hover:bg-surface-container'
                  }`}
                >
                  {m.name} {idx === 0 ? '★' : ''}
                </button>
              ))}
            </div>
          }
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {V.map((m, idx) => (
                <div
                  key={m.name}
                  onClick={() => setMethod(idx)}
                  className={`cursor-pointer rounded-2xl p-4 transition-all ${
                    method === idx
                      ? 'border-2 border-brand bg-white shadow-coastal'
                      : 'border border-ocean-outline/30 bg-surface-low'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-ocean-navy">{m.name}</span>
                    <span className={idx === 0 ? 'chip-pos' : 'chip-knn'}>
                      κ = {num(m.kappa, 3)}
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-ocean-navy">
                    {pct(m.agreement, 3)}
                  </p>
                  <p className="text-xs text-ocean-muted">
                    Tingkat kesepakatan dengan rating bintang {m.lexicon_size ? `(${num(m.lexicon_size)} kata kamus)` : '(Transformer)'}
                  </p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-ocean-outline/30">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px]">
                    <thead>
                      <tr>
                        <th className="th-coastal">Kelompok Rating</th>
                        <th className="th-coastal text-right">Label Negatif</th>
                        <th className="th-coastal text-right">Label Positif</th>
                        <th className="th-coastal text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ocean-outline/20">
                      <tr>
                        <td className="td-coastal font-bold">Rating Negatif (★ 1–2)</td>
                        <td className="td-coastal text-right font-mono font-extrabold text-emerald-700">
                          {num(ct.rating_negatif.negatif)}
                        </td>
                        <td className="td-coastal text-right font-mono text-rose-600">
                          {num(ct.rating_negatif.positif)}
                        </td>
                        <td className="td-coastal text-right font-mono font-bold">
                          {num(ct.rating_negatif.negatif + ct.rating_negatif.positif)}
                        </td>
                      </tr>
                      <tr>
                        <td className="td-coastal font-bold">Rating Positif (★ 4–5)</td>
                        <td className="td-coastal text-right font-mono text-rose-600">
                          {num(ct.rating_positif.negatif)}
                        </td>
                        <td className="td-coastal text-right font-mono font-extrabold text-emerald-700">
                          {num(ct.rating_positif.positif)}
                        </td>
                        <td className="td-coastal text-right font-mono font-bold">
                          {num(ct.rating_positif.negatif + ct.rating_positif.positif)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ocean-muted">
                Sebanyak <b>{num(ct.rating_positif.negatif)} ulasan ber-rating 4–5</b> dilabeli negatif karena banyak pemain tetap memberi bintang tinggi sambil menyampaikan keluhan fitur skip dialog atau gacha.
              </p>
            </div>
          </div>
        </SectionCard>

        {/* Row 4: Top 15 Words */}
        <SectionCard
          title="Perbandingan Top 15 Kata Paling Sering Muncul"
          subtitle="Abu-abu menandakan partikel informal yang lolos dari stopword Sastrawi"
          right={
            <div className="flex flex-wrap gap-2">
              <span className="chip-pos">Positif</span>
              <span className="chip-neg">Negatif</span>
            </div>
          }
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <WordBars data={posData} color={COLORS.pos} title="Top 15 Kata — Ulasan Positif" t={t} />
            <WordBars data={negData} color={COLORS.neg} title="Top 15 Kata — Ulasan Negatif" t={t} />
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
