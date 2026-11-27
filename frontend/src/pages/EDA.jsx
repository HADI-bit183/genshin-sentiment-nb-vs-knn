import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, LabelList,
} from 'recharts'
import { PieChart as PieIcon, Ruler, CalendarClock, ShieldCheck, Type, Info, AlertTriangle } from 'lucide-react'
import { Card, PageHeader, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function Crosstab({ m }) {
  const ct = m.crosstab
  const rows = [
    {
      label: 'Rating Negatif (★ 1–2)',
      cells: [
        { val: ct.rating_negatif.negatif, agree: true },
        { val: ct.rating_negatif.positif, agree: false },
      ],
    },
    {
      label: 'Rating Positif (★ 4–5)',
      cells: [
        { val: ct.rating_positif.negatif, agree: false },
        { val: ct.rating_positif.positif, agree: true },
      ],
    },
  ]

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="bg-slate-50 dark:bg-slate-800/60">
          <tr className="border-b border-slate-200 dark:border-slate-800">
            <th className="th">Kelompok Rating</th>
            <th className="th text-center">Label Negatif</th>
            <th className="th text-center">Label Positif</th>
            <th className="th text-right">Total Baris</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {rows.map((r) => {
            const sum = r.cells[0].val + r.cells[1].val
            return (
              <tr key={r.label}>
                <td className="td font-semibold text-slate-700 dark:text-slate-200">{r.label}</td>
                {r.cells.map((c, idx) => (
                  <td key={idx} className="p-2">
                    <div
                      className={`rounded-xl border px-3 py-2.5 text-center tabular-nums transition ${
                        c.agree
                          ? 'border-emerald-300/80 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                          : 'border-rose-200/80 bg-rose-50/70 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                        {c.agree ? 'Sepakat' : 'Selisih'}
                      </div>
                      <div className="mt-0.5 text-lg font-extrabold">{num(c.val)}</div>
                      <div className="text-[11px] font-medium opacity-80">
                        {pct((c.val / sum) * 100, 1)} baris
                      </div>
                    </div>
                  </td>
                ))}
                <td className="td text-right font-bold text-slate-700 dark:text-slate-200">{num(sum)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function WordBars({ data, color, title, t }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-800/20">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold" style={{ color }}>
          {title}
        </p>
        <span className="text-[11px] font-medium text-slate-400">Frekuensi kemunculan</span>
      </div>
      <div className="h-[460px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 56, left: 4, bottom: 4 }}
            barCategoryGap="18%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: t.axis, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="w"
              width={82}
              interval={0}
              tick={{ fill: t.label, fontSize: 12, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              {...t.tooltip}
              formatter={(v, _n, p) => [
                `${num(v)} kemunculan`,
                p.payload.leak ? 'Stopword informal (bocor)' : 'Kata kunci sentimen',
              ]}
            />
            <Bar dataKey="c" radius={[0, 6, 6, 0]} barSize={18}>
              {data.map((d) => (
                <Cell key={d.w} fill={d.leak ? '#94a3b8' : color} />
              ))}
              <LabelList
                dataKey="c"
                position="right"
                offset={6}
                formatter={(v) => num(v)}
                style={{ fill: t.axis, fontSize: 11, fontWeight: 600 }}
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
  const [activeSlice, setActiveSlice] = useState(null)
  const L = P.labeling

  const pie = [
    { name: 'Negatif', value: L.negatif, pct: L.pct_negatif, color: COLORS.neg },
    { name: 'Positif', value: L.positif, pct: L.pct_positif, color: COLORS.pos },
  ]
  const words = P.top_words.positif.map(([w, c], i) => ({
    rank: i + 1,
    pw: w,
    pc: c,
    nw: P.top_words.negatif[i][0],
    nc: P.top_words.negatif[i][1],
  }))
  const posData = P.top_words.positif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
  const negData = P.top_words.negatif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
  const V = P.validation.methods

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="03 · Eksplorasi Data"
        title="Eksplorasi Data (EDA) & Validasi Pelabelan"
        desc={`Analisis karakteristik ${num(D.rows)} ulasan bersih: proporsi kelas sentimen, distribusi panjang kata, tren waktu ulasan, validasi kesepakatan rating, serta kosakata dominan.`}
      />

      {/* Row 1: Sentiment Distribution + Word Length Histogram */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-5"
          title="Distribusi Kelas Sentimen"
          subtitle={`Model pelabelan: ${L.model.split('/')[1]}`}
          icon={PieIcon}
        >
          <div className="relative h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pie}
                  dataKey="value"
                  innerRadius={68}
                  outerRadius={96}
                  paddingAngle={3}
                  stroke="none"
                  onMouseEnter={(_, idx) => setActiveSlice(pie[idx])}
                  onMouseLeave={() => setActiveSlice(null)}
                >
                  {pie.map((p) => (
                    <Cell key={p.name} fill={p.color} className="cursor-pointer outline-none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              {activeSlice ? (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: activeSlice.color }}>
                    {activeSlice.name}
                  </p>
                  <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {num(activeSlice.value)}
                  </p>
                  <p className="text-xs font-semibold text-slate-500">{num(activeSlice.pct, 1)}%</p>
                </div>
              ) : (
                <div>
                  <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {num(L.negatif + L.positif)}
                  </p>
                  <p className="text-xs font-medium text-slate-500">total ulasan</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-rose-200/70 bg-rose-50/70 p-3 dark:border-rose-500/25 dark:bg-rose-500/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-300">Negatif</span>
                <span className="text-xs font-bold tabular-nums text-rose-600 dark:text-rose-300">
                  {num(L.pct_negatif, 1)}%
                </span>
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-rose-800 dark:text-rose-200">
                {num(L.negatif)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3 dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">Positif</span>
                <span className="text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-300">
                  {num(L.pct_positif, 1)}%
                </span>
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-800 dark:text-emerald-200">
                {num(L.positif)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
            <Info size={15} className="mt-0.5 shrink-0 text-indigo-500" />
            <span>
              <b>Catatan metodologis:</b> {L.neutral_redirected} komentar berprobabilitas netral tertinggi dialihkan ke kelas dengan probabilitas lebih besar (<code>{L.rule}</code>).
            </span>
          </div>
        </Card>

        <Card
          className="xl:col-span-7"
          title="Distribusi Panjang Kata Ulasan"
          subtitle={`Rata-rata ${num(D.word_length.mean, 1)} kata · median ${num(D.word_length.median)} · rentang ${num(D.word_length.min)}–${num(D.word_length.max)} kata`}
          icon={Ruler}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={D.word_length.distribution}
                margin={{ top: 12, right: 16, left: 4, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="range"
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={44}
                  tick={{ fill: t.axis, fontSize: 11, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={46}
                  tick={{ fill: t.axis, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  {...t.tooltip}
                  labelFormatter={(l) => `Rentang ${l} kata`}
                  formatter={(v) => [`${num(v)} ulasan`]}
                />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="negatif" name="Negatif" stackId="a" fill={COLORS.neg} maxBarSize={42} />
                <Bar dataKey="positif" name="Positif" stackId="a" fill={COLORS.pos} radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="sub mt-2 text-xs">
            Dihitung langsung dari kolom <code>content</code> pada berkas <code>{D.file}</code>. Seluruh ulasan memenuhi syarat minimal &gt; 10 kata.
          </p>
        </Card>
      </div>

      {/* Row 2: Time Series Trend */}
      <Card
        title="Tren Jumlah Ulasan dari Waktu ke Waktu"
        subtitle={`Agregasi ${D.time_trend.granularity} berdasarkan kolom "at" (${new Date(D.time_trend.start).toLocaleDateString('id-ID')} s.d. ${new Date(D.time_trend.end).toLocaleDateString('id-ID')})`}
        icon={CalendarClock}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={D.time_trend.series}
              margin={{ top: 10, right: 20, left: 4, bottom: 8 }}
            >
              <defs>
                <linearGradient id="gNeg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.neg} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={COLORS.neg} stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id="gPos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.pos} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={COLORS.pos} stopOpacity={0.04} />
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
                tickFormatter={(d) =>
                  new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
                }
              />
              <YAxis
                width={46}
                tick={{ fill: t.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                {...t.tooltip}
                labelFormatter={(d) =>
                  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                }
                formatter={(v) => `${num(v)} ulasan`}
              />
              <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Area
                type="monotone"
                dataKey="negatif"
                name="Negatif"
                stackId="1"
                stroke={COLORS.neg}
                fill="url(#gNeg)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="positif"
                name="Positif"
                stackId="1"
                stroke={COLORS.pos}
                fill="url(#gPos)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Row 3: Validation Panel */}
      <Card
        title="Validasi Pelabelan terhadap Rating Bintang"
        subtitle={`Sampel ${num(P.validation.n)} ulasan · ${P.validation.rule}`}
        icon={ShieldCheck}
      >
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-3.5 xl:col-span-5">
            {V.map((m, i) => {
              const selected = method === i
              return (
                <button
                  key={m.name}
                  onClick={() => setMethod(i)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">{m.name}</span>
                      {i === 0 && <span className="chip-pos !px-2 !py-0.5 text-[11px]">Label Utama</span>}
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {m.lexicon_size ? `${num(m.lexicon_size)} kata kamus` : 'Pretrained Transformer'}
                    </span>
                  </div>

                  {[
                    ['Kesepakatan Rating', m.agreement, 100, `${num(m.agreement, 3)}%`],
                    ["Cohen's Kappa (κ)", m.kappa, 1, num(m.kappa, 3)],
                  ].map(([lab, v, mx, txt]) => (
                    <div key={lab} className="mt-3">
                      <div className="flex justify-between text-xs tabular-nums">
                        <span className="font-medium text-slate-600 dark:text-slate-300">{lab}</span>
                        <b className="text-slate-900 dark:text-white">{txt}</b>
                      </div>
                      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            i === 0 ? 'bg-indigo-600' : 'bg-slate-500'
                          }`}
                          style={{ width: `${(v / mx) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </button>
              )
            })}
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              IndoRoBERTa menghasilkan tingkat kesepakatan <b>moderat</b> (κ = 0,528) terhadap rating pemain, melampaui Lexicon InSet yang berada pada kategori <b>fair</b> (κ = 0,307).
            </p>
          </div>

          <div className="min-w-0 xl:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Tabel Crosstab: Rating Bintang × Label {V[method].name}
              </p>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Sepakat
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Selisih
                </span>
              </div>
            </div>

            <Crosstab m={V[method]} />

            <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <b>Observasi anomali rating:</b> Ketidaksesuaian terbesar terjadi pada ulasan ber-rating tinggi (★ 4–5) yang dilabeli{' '}
              <b>negatif</b> ({num(V[method].crosstab.rating_positif.negatif)} ulasan) — fenomena umum pemain gim yang memberi bintang apresiasi namun menuliskan keluhan spesifik di kolom komentar.
            </div>
          </div>
        </div>
      </Card>

      {/* Row 4: Top 15 Words */}
      <Card
        title="Top 15 Kata Paling Sering Muncul"
        subtitle="Perbandingan frekuensi kata tertinggi pada kelas Positif vs Negatif"
        icon={Type}
        action={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="chip-pos">Kata Positif</span>
            <span className="chip-neg">Kata Negatif</span>
            <span className="chip bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Stopword Informal Bocor
            </span>
          </div>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <WordBars data={posData} color={COLORS.pos} title="15 Kata Dominan — Ulasan Positif" t={t} />
          <WordBars data={negData} color={COLORS.neg} title="15 Kata Dominan — Ulasan Negatif" t={t} />
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <b>Analisis Kebocoran Stopword Informal:</b> Kata berbatang abu-abu seperti <code>nya</code>, <code>aja</code>,{' '}
            <code>kalau</code>, <code>buat</code>, dan <code>jadi</code> tidak tercantum dalam kamus stopword baku Sastrawi sehingga tetap mendominasi kedua kelas. Di luar kata tersebut, polaritas tampak kontras: kelas negatif didominasi oleh{' '}
            <code>tidak</code> ({num(3484)}), <code>skip</code> ({num(1100)}), <code>lama</code> ({num(911)}), dan <code>quest</code> ({num(734)}), sedangkan kelas positif dicirikan oleh <code>bagus</code> ({num(1693)}), <code>seru</code> ({num(630)}), <code>suka</code> ({num(528)}), dan <code>grafik</code> ({num(480)}).
          </div>
        </div>

        <details className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
          <summary className="cursor-pointer select-none text-sm font-bold text-indigo-600 dark:text-indigo-400">
            Lihat Tabel Lengkap Peringkat 1–15
          </summary>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="th w-12">#</th>
                  <th className="th text-emerald-600 dark:text-emerald-400">Kata Positif</th>
                  <th className="th text-right">Frekuensi</th>
                  <th className="th border-l border-slate-200 text-rose-600 dark:border-slate-800 dark:text-rose-400">
                    Kata Negatif
                  </th>
                  <th className="th text-right">Frekuensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {words.map((w) => (
                  <tr key={w.rank}>
                    <td className="td font-bold text-slate-400">{w.rank}</td>
                    <td className="td font-semibold text-slate-800 dark:text-slate-200">{w.pw}</td>
                    <td className="td text-right font-medium">{num(w.pc)}</td>
                    <td className="td border-l border-slate-100 font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
                      {w.nw}
                    </td>
                    <td className="td text-right font-medium">{num(w.nc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>
    </div>
  )
}
