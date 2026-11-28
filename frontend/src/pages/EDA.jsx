import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, LabelList,
} from 'recharts'
import { SubBar, ColorDot, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function WordBars({ data, color, title, t }) {
  return (
    <div className="p-6 sm:p-7">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="panel-title">{title}</h3>
        <span className="text-xs text-[#9ca3af]">Frekuensi kata</span>
      </div>
      <div className="h-[430px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 50, left: 4, bottom: 4 }}
            barCategoryGap="22%"
          >
            <CartesianGrid stroke={t.grid} horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: t.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="w"
              width={78}
              interval={0}
              tick={{ fill: t.label, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              {...t.tooltip}
              formatter={(v, _n, p) => [
                `${num(v)} kali`,
                p.payload.leak ? 'Stopword informal' : 'Kata kunci',
              ]}
            />
            <Bar dataKey="c" radius={[0, 3, 3, 0]} barSize={14}>
              {data.map((d) => (
                <Cell key={d.w} fill={d.leak ? '#cbd5e1' : color} />
              ))}
              <LabelList
                dataKey="c"
                position="right"
                offset={6}
                formatter={(v) => num(v)}
                style={{ fill: t.axis, fontSize: 11 }}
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
  const [view, setView] = useState('all')
  const [method, setMethod] = useState(0)

  const L = P.labeling
  const V = P.validation.methods
  const curVal = V[method]
  const ct = curVal.crosstab

  const pie = [
    { name: 'Sentimen negatif', value: L.negatif, pct: '62,0%', color: COLORS.neg },
    { name: 'Sentimen positif', value: L.positif, pct: '38,0%', color: COLORS.pos },
  ]

  const posData = P.top_words.positif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
  const negData = P.top_words.negatif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))

  return (
    <div className="space-y-5">
      <SubBar
        tabs={[
          ['all', 'Semua Visualisasi'],
          ['validation', 'Validasi Pelabelan'],
          ['words', 'Top 15 Kata'],
        ]}
        active={view}
        onChange={setView}
        right={`Model label: ${L.model.split('/')[1]}`}
      />

      {view === 'all' && (
        <>
          {/* Row 1: Sentiment Donut | Word Length Distribution */}
          <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="panel-title">Distribusi sentimen</h3>
                <div className="mt-5 grid items-center gap-4 sm:grid-cols-[180px_1fr]">
                  <div className="mx-auto h-44 w-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pie}
                          dataKey="value"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={0}
                          stroke="none"
                        >
                          {pie.map((p) => (
                            <Cell key={p.name} fill={p.color} />
                          ))}
                        </Pie>
                        <Tooltip {...t.tooltip} formatter={(v) => `${num(v)} ulasan`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-3.5">
                    {pie.map((p) => (
                      <div key={p.name} className="grid grid-cols-[1fr_64px_48px] items-center gap-2 text-[13px]">
                        <div className="flex items-center gap-2.5">
                          <ColorDot color={p.color} />
                          <span className="text-[#374151] dark:text-slate-200">{p.name}</span>
                        </div>
                        <span className="text-right tabular-nums font-medium text-[#111827] dark:text-white">
                          {num(p.value)}
                        </span>
                        <span className="text-right tabular-nums text-[#9ca3af]">{p.pct}</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-[1fr_64px_48px] items-center gap-2 border-t border-[#eceef2] pt-3 text-xs text-[#6b7280] dark:border-slate-800 dark:text-slate-400">
                      <span>Netral dialihkan</span>
                      <span className="text-right tabular-nums">{L.neutral_redirected}</span>
                      <span className="text-right tabular-nums">3,6%</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[#6b7280] dark:text-slate-400">
                Catatan: {L.neutral_redirected} ulasan berprobabilitas netral tertinggi dialihkan ke kelas probabilitas dominan ({L.rule}).
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <h3 className="panel-title">Distribusi panjang kata</h3>
              <div className="mt-3 flex flex-wrap items-baseline gap-7">
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{num(D.word_length.mean, 1)}</span>
                  <span className="text-xs text-[#6b7280]">rata-rata kata</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{num(D.word_length.median)}</span>
                  <span className="text-xs text-[#6b7280]">median (maks. {num(D.word_length.max)})</span>
                </div>
              </div>

              <div className="mt-5 h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={D.word_length.distribution}
                    margin={{ top: 8, right: 8, left: -16, bottom: 16 }}
                  >
                    <CartesianGrid stroke={t.grid} vertical={false} />
                    <XAxis
                      dataKey="range"
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={36}
                      tick={{ fill: t.axis, fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: t.axis, fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      {...t.tooltip}
                      labelFormatter={(l) => `${l} kata`}
                      formatter={(v) => `${num(v)} ulasan`}
                    />
                    <Bar dataKey="negatif" name="Negatif" stackId="a" fill={COLORS.neg} maxBarSize={28} />
                    <Bar dataKey="positif" name="Positif" stackId="a" fill={COLORS.pos} radius={[2, 2, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Smooth Spline Time Series */}
          <div className="panel panel-pad fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="panel-title">Tren jumlah ulasan dari waktu ke waktu</h3>
              <span className="text-xs text-[#9ca3af]">
                Agregasi {D.time_trend.granularity} · {new Date(D.time_trend.start).toLocaleDateString('id-ID')} – {new Date(D.time_trend.end).toLocaleDateString('id-ID')}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-8">
              <div className="flex items-baseline gap-2">
                <span className="metric-lg">{num(L.positif)}</span>
                <span className="text-xs text-[#6b7280]">ulasan positif</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="metric-lg">{num(L.negatif)}</span>
                <span className="text-xs text-[#6b7280]">ulasan negatif</span>
              </div>
            </div>

            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={D.time_trend.series}
                  margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="edaPos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.pos} stopOpacity={0.14} />
                      <stop offset="100%" stopColor={COLORS.pos} stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="edaNeg" x1="0" y1="0" x2="0" y2="1">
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
                  <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    {...t.tooltip}
                    labelFormatter={(d) =>
                      new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    }
                    formatter={(v, n) => [`${num(v)} ulasan`, n]}
                  />
                  <Area
                    type="monotone"
                    dataKey="positif"
                    name="Positif"
                    stroke={COLORS.pos}
                    strokeWidth={2}
                    fill="url(#edaPos)"
                    dot={{ r: 3.2, fill: COLORS.pos, strokeWidth: 0 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="negatif"
                    name="Negatif"
                    stroke={COLORS.crimson}
                    strokeWidth={2}
                    fill="url(#edaNeg)"
                    dot={{ r: 3.2, fill: COLORS.crimson, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex items-center gap-6 text-xs text-[#4b5563] dark:text-slate-400">
              <span className="inline-flex items-center gap-2"><ColorDot color={COLORS.pos} /> Positif</span>
              <span className="inline-flex items-center gap-2"><ColorDot color={COLORS.crimson} /> Negatif</span>
            </div>
          </div>
        </>
      )}

      {(view === 'all' || view === 'validation') && (
        <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="panel-title">Validasi pelabelan vs rating</h3>
                <span className="text-xs text-[#9ca3af]">{num(P.validation.n)} ulasan</span>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-8">
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{pct(curVal.agreement, 2)}</span>
                  <span className="text-xs text-[#6b7280]">kesepakatan</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="metric-lg">{num(curVal.kappa, 3)}</span>
                  <span className="text-xs text-[#6b7280]">Cohen&apos;s Kappa</span>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#6b7280] dark:text-slate-400">
                {P.validation.rule}. IndoRoBERTa memiliki kesepakatan moderat (κ = 0,528), jauh di atas Lexicon InSet (6.544 kata; κ = 0,307).
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {V.map((m, i) => (
                <button
                  key={m.name}
                  onClick={() => setMethod(i)}
                  className={method === i ? 'pill-tab-active' : 'pill-tab-idle'}
                >
                  {m.name} {i === 0 ? '(Dipilih)' : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="panel-title">Crosstab {curVal.name}</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[360px]">
                <thead>
                  <tr>
                    <th className="th">Skor Rating</th>
                    <th className="th text-right">Label Negatif</th>
                    <th className="th text-right">Label Positif</th>
                    <th className="th text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                  <tr>
                    <td className="td">Rating 1–2 (Negatif)</td>
                    <td className="td text-right font-semibold text-[#127488] dark:text-teal-300">{num(ct.rating_negatif.negatif)}</td>
                    <td className="td text-right text-[#9ca3af]">{num(ct.rating_negatif.positif)}</td>
                    <td className="td text-right">{num(ct.rating_negatif.negatif + ct.rating_negatif.positif)}</td>
                  </tr>
                  <tr>
                    <td className="td">Rating 4–5 (Positif)</td>
                    <td className="td text-right text-[#eb5e55]">{num(ct.rating_positif.negatif)}</td>
                    <td className="td text-right font-semibold text-[#127488] dark:text-teal-300">{num(ct.rating_positif.positif)}</td>
                    <td className="td text-right">{num(ct.rating_positif.negatif + ct.rating_positif.positif)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#6b7280] dark:text-slate-400">
              Sebanyak {num(ct.rating_positif.negatif)} ulasan ber-rating 4–5 terdeteksi bersentimen negatif karena pemain sering memberi bintang tinggi sambil menuliskan keluhan gacha atau fitur skip dialog.
            </p>
          </div>
        </div>
      )}

      {(view === 'all' || view === 'words') && (
        <div className="panel fade-up">
          <div className="grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            <WordBars data={posData} color={COLORS.pos} title="Top 15 kata — ulasan positif" t={t} />
            <WordBars data={negData} color={COLORS.neg} title="Top 15 kata — ulasan negatif" t={t} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eceef2] px-6 py-4 text-xs text-[#6b7280] dark:border-slate-800 dark:text-slate-400">
            <span>
              Batang abu-abu (<code>nya</code>, <code>aja</code>, <code>kalau</code>, <code>buat</code>, <code>jadi</code>) menandakan kebocoran partikel informal di luar stopword baku Sastrawi.
            </span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5"><ColorDot color={COLORS.pos} /> Positif</span>
              <span className="inline-flex items-center gap-1.5"><ColorDot color={COLORS.neg} /> Negatif</span>
              <span className="inline-flex items-center gap-1.5"><ColorDot color="#cbd5e1" /> Stopword bocor</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
