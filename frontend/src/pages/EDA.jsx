import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, LabelList,
} from 'recharts'
import { Card, PageHeader, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function Crosstab({ m }) {
  const ct = m.crosstab
  const rows = [
    {
      label: 'Rating Negatif (Skor 1–2)',
      cells: [
        { val: ct.rating_negatif.negatif, agree: true },
        { val: ct.rating_negatif.positif, agree: false },
      ],
    },
    {
      label: 'Rating Positif (Skor 4–5)',
      cells: [
        { val: ct.rating_positif.negatif, agree: false },
        { val: ct.rating_positif.positif, agree: true },
      ],
    },
  ]

  return (
    <div className="overflow-x-auto">
      <table className="table-academic min-w-[420px]">
        <thead>
          <tr>
            <th className="th">Kategori Skor Rating</th>
            <th className="th text-right">Pred. Negatif</th>
            <th className="th text-right">Pred. Positif</th>
            <th className="th text-right">Total Baris</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {rows.map((r) => {
            const sum = r.cells[0].val + r.cells[1].val
            return (
              <tr key={r.label}>
                <td className="td font-medium text-slate-800 dark:text-slate-200">{r.label}</td>
                {r.cells.map((c, idx) => (
                  <td
                    key={idx}
                    className={`td text-right font-mono ${
                      c.agree
                        ? 'bg-teal-50/70 font-bold text-teal-900 dark:bg-teal-950/35 dark:text-teal-200'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div>{num(c.val)}</div>
                    <div className="text-[11px] font-normal opacity-80">({pct((c.val / sum) * 100, 1)})</div>
                  </td>
                ))}
                <td className="td text-right font-mono font-semibold">{num(sum)}</td>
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
    <div className="rounded border border-slate-200 p-4 dark:border-slate-800">
      <div className="mb-2 flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
        <p className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100">{title}</p>
        <span className="font-mono text-[11px] text-slate-500">Frekuensi (f)</span>
      </div>
      <div className="h-[440px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 54, left: 4, bottom: 4 }}
            barCategoryGap="20%"
          >
            <CartesianGrid strokeDasharray="2 2" stroke={t.grid} horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: t.axis, fontSize: 10, fontFamily: '"JetBrains Mono", monospace' }}
              axisLine={{ stroke: t.grid }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="w"
              width={80}
              interval={0}
              tick={{ fill: t.label, fontSize: 12, fontFamily: '"JetBrains Mono", monospace' }}
              axisLine={{ stroke: t.grid }}
              tickLine={false}
            />
            <Tooltip
              {...t.tooltip}
              formatter={(v, _n, p) => [
                `f = ${num(v)}`,
                p.payload.leak ? 'Partikel informal (non-stopword)' : 'Leksikon domain/sentimen',
              ]}
            />
            <Bar dataKey="c" radius={[0, 2, 2, 0]} barSize={16}>
              {data.map((d) => (
                <Cell key={d.w} fill={d.leak ? '#64748b' : color} />
              ))}
              <LabelList
                dataKey="c"
                position="right"
                offset={6}
                formatter={(v) => num(v)}
                style={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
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
    { name: 'Negatif', value: L.negatif, pct: L.pct_negatif, color: t.neg },
    { name: 'Positif', value: L.positif, pct: L.pct_positif, color: t.pos },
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
        section="Bagian § 3 · Analisis Eksploratif & Validasi"
        title="Karakteristik Korpus & Evaluasi Validitas Label"
        desc={`Statistik deskriptif atas N = ${num(D.rows)} ulasan bersih, meliputi proporsi kelas, distribusi panjang kata, dinamika temporal, validasi silang pelabelan terhadap skor rating, serta profil frekuensi leksikal.`}
      />

      {/* Baris 1: Gambar 3.1 & Gambar 3.2 */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-5"
          code="Gambar 3.1"
          title="Proporsi Kelas Sentimen"
          subtitle={`Pelabelan otomatis: ${L.model.split('/')[1]}`}
        >
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pie}
                  dataKey="value"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={2}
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
                  <p className="font-mono text-[11px] font-bold uppercase" style={{ color: activeSlice.color }}>
                    {activeSlice.name}
                  </p>
                  <p className="font-mono text-xl font-bold text-slate-900 dark:text-white">
                    {num(activeSlice.value)}
                  </p>
                  <p className="font-mono text-xs text-slate-500">{num(activeSlice.pct, 1)}%</p>
                </div>
              ) : (
                <div>
                  <p className="font-mono text-xl font-bold text-slate-900 dark:text-white">
                    N = {num(L.negatif + L.positif)}
                  </p>
                  <p className="text-[11px] text-slate-500">korpus final</p>
                </div>
              )}
            </div>
          </div>

          <table className="table-academic mt-2">
            <thead>
              <tr>
                <th className="th">Kelas</th>
                <th className="th text-right">Frekuensi (n)</th>
                <th className="th text-right">Persentase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="td"><span className="chip-neg">Negatif</span></td>
                <td className="td text-right font-mono font-semibold">{num(L.negatif)}</td>
                <td className="td text-right font-mono">{num(L.pct_negatif, 1)}%</td>
              </tr>
              <tr>
                <td className="td"><span className="chip-pos">Positif</span></td>
                <td className="td text-right font-mono font-semibold">{num(L.positif)}</td>
                <td className="td text-right font-mono">{num(L.pct_positif, 1)}%</td>
              </tr>
            </tbody>
          </table>

          <p className="fig-caption">
            <b>Catatan:</b> Sebanyak {L.neutral_redirected} ulasan berprobabilitas netral tertinggi dialokasikan ke kelas dengan probabilitas dominan (<code>{L.rule}</code>).
          </p>
        </Card>

        <Card
          className="xl:col-span-7"
          code="Gambar 3.2"
          title="Distribusi Panjang Kata Ulasan"
          subtitle={`Rerata = ${num(D.word_length.mean, 2)} kata · Median = ${num(D.word_length.median)} · Rentang = [${num(D.word_length.min)}, ${num(D.word_length.max)}]`}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={D.word_length.distribution}
                margin={{ top: 10, right: 16, left: 4, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="2 2" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="range"
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={44}
                  tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                />
                <YAxis
                  width={46}
                  tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                />
                <Tooltip
                  {...t.tooltip}
                  labelFormatter={(l) => `Interval ${l} kata`}
                  formatter={(v) => [`${num(v)} ulasan`]}
                />
                <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="negatif" name="Negatif" stackId="a" fill={t.neg} maxBarSize={38} />
                <Bar dataKey="positif" name="Positif" stackId="a" fill={t.pos} radius={[2, 2, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="fig-caption">
            <b>Gambar 3.2.</b> Histogram bertumpuk distribusi jumlah kata per dokumen sebelum <i>stopword removal</i> (seluruh dokumen memiliki panjang &gt;10 kata sesuai kriteria penyaringan awal).
          </p>
        </Card>
      </div>

      {/* Baris 2: Gambar 3.3 Tren Waktu */}
      <Card
        code="Gambar 3.3"
        title="Distribusi Temporal Ulasan Pemain"
        subtitle={`Agregasi ${D.time_trend.granularity} pada atribut waktu unggah (${new Date(D.time_trend.start).toLocaleDateString('id-ID')} – ${new Date(D.time_trend.end).toLocaleDateString('id-ID')})`}
      >
        <div className="h-68 w-full" style={{ height: 272 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={D.time_trend.series}
              margin={{ top: 10, right: 20, left: 4, bottom: 8 }}
            >
              <defs>
                <linearGradient id="gNegSci" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.neg} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={t.neg} stopOpacity={0.03} />
                </linearGradient>
                <linearGradient id="gPosSci" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.pos} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={t.pos} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 2" stroke={t.grid} vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                axisLine={{ stroke: t.grid }}
                tickLine={false}
                dy={6}
                minTickGap={30}
                tickFormatter={(d) =>
                  new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
                }
              />
              <YAxis
                width={46}
                tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                axisLine={{ stroke: t.grid }}
                tickLine={false}
              />
              <Tooltip
                {...t.tooltip}
                labelFormatter={(d) =>
                  new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                }
                formatter={(v) => `${num(v)} ulasan`}
              />
              <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Area
                type="monotone"
                dataKey="negatif"
                name="Negatif"
                stackId="1"
                stroke={t.neg}
                fill="url(#gNegSci)"
                strokeWidth={1.75}
              />
              <Area
                type="monotone"
                dataKey="positif"
                name="Positif"
                stackId="1"
                stroke={t.pos}
                fill="url(#gPosSci)"
                strokeWidth={1.75}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="fig-caption">
          <b>Gambar 3.3.</b> Fluktuasi volume ulasan positif dan negatif sepanjang periode pengamatan dalam korpus bersih.
        </p>
      </Card>

      {/* Baris 3: Tabel 3.1 Validasi Pelabelan */}
      <Card
        code="Tabel 3.1"
        title="Validasi Metode Pelabelan terhadap Skor Rating Bintang"
        subtitle={`Subsampel evaluasi n = ${num(P.validation.n)} (${P.validation.rule})`}
      >
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <p className="tab-caption">
              <b>Tabel 3.1a.</b> Perbandingan tingkat kesepakatan dan koefisien <i>Cohen&apos;s Kappa</i> (klik baris untuk menampilkan matriks kontingensi).
            </p>
            <table className="table-academic">
              <thead>
                <tr>
                  <th className="th">Metode Pelabelan</th>
                  <th className="th text-right">Kesepakatan</th>
                  <th className="th text-right">Kappa (κ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {V.map((m, i) => {
                  const sel = method === i
                  return (
                    <tr
                      key={m.name}
                      onClick={() => setMethod(i)}
                      className={`cursor-pointer transition-colors ${
                        sel
                          ? 'bg-[#1e4d8c]/[0.07] font-semibold dark:bg-blue-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="td">
                        <span className="font-sans">{m.name}</span>
                        {i === 0 && <span className="ml-2 font-mono text-[10px] text-[#1e4d8c] dark:text-blue-400">[Utama]</span>}
                      </td>
                      <td className="td text-right font-mono">{num(m.agreement, 3)}%</td>
                      <td className="td text-right font-mono font-bold">{num(m.kappa, 3)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Berdasarkan skala Landis &amp; Koch, <i>IndoRoBERTa</i> mencapai tingkat kesepakatan <b>moderat</b> (κ = 0,528), sedangkan leksikon <i>InSet</i> (6.544 kata) hanya berada pada kategori <b>cukup/fair</b> (κ = 0,307).
            </p>
          </div>

          <div className="min-w-0 xl:col-span-7">
            <p className="tab-caption">
              <b>Tabel 3.1b.</b> Matriks kontingensi silang antara kelompok rating bintang dan hasil label <b>{V[method].name}</b>.
            </p>
            <Crosstab m={V[method]} />
            <p className="fig-caption">
              <b>Catatan analisis:</b> Diskrepansi dominan ditemukan pada kategori <i>Rating Positif (4–5)</i> yang berlabel <i>Negatif</i> ({num(V[method].crosstab.rating_positif.negatif)} dokumen), mencerminkan perilaku pemain yang tetap memberikan skor bintang tinggi namun menyertakan kritik teknis atau mekanisme <i>gacha</i> di dalam teks ulasan.
            </p>
          </div>
        </div>
      </Card>

      {/* Baris 4: Gambar 3.4 Top 15 Kata */}
      <Card
        code="Gambar 3.4"
        title="Distribusi 15 Token Berfrekuensi Tertinggi per Kelas"
        subtitle="Analisis frekuensi leksikal pada korpus positif dan negatif"
        action={
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="chip-pos">Leksikon Positif</span>
            <span className="chip-neg">Leksikon Negatif</span>
            <span className="chip border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Partikel Informal (Abu-abu)
            </span>
          </div>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <WordBars data={posData} color={t.pos} title="(a) Kelas Sentimen Positif" t={t} />
          <WordBars data={negData} color={t.neg} title="(b) Kelas Sentimen Negatif" t={t} />
        </div>

        <p className="fig-caption">
          <b>Gambar 3.4.</b> Perbandingan 15 kata teratas pada masing-masing kelas. Batang berwarna abu-abu menunjukkan residu kata fungsi/partikel informal (<code>nya</code>, <code>aja</code>, <code>kalau</code>, <code>buat</code>, <code>jadi</code>) yang tidak tereliminasi oleh daftar <i>stopword</i> Sastrawi standar. Token <code>tidak</code> mendominasi kelas negatif (<i>f</i> = 3.484) diikuti keluhan spesifik permainan seperti <code>skip</code> (<i>f</i> = 1.100), <code>lama</code> (<i>f</i> = 911), dan <code>quest</code> (<i>f</i> = 734).
        </p>

        <details className="mt-3 rounded border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/40">
          <summary className="cursor-pointer select-none text-xs font-semibold text-[#1e4d8c] dark:text-blue-400">
            Tampilkan Tabel 3.2 — Daftar Peringkat Frekuensi Leksikal (1–15)
          </summary>
          <div className="mt-3 overflow-x-auto">
            <table className="table-academic min-w-[460px] bg-white dark:bg-[#131922]">
              <thead>
                <tr>
                  <th className="th w-12">Rank</th>
                  <th className="th">Token Positif</th>
                  <th className="th text-right">f (Positif)</th>
                  <th className="th border-l border-slate-300 dark:border-slate-700">Token Negatif</th>
                  <th className="th text-right">f (Negatif)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {words.map((w) => (
                  <tr key={w.rank}>
                    <td className="td font-mono text-slate-500">{w.rank}</td>
                    <td className="td font-mono font-medium">{w.pw}</td>
                    <td className="td text-right font-mono">{num(w.pc)}</td>
                    <td className="td border-l border-slate-200 font-mono font-medium dark:border-slate-800">
                      {w.nw}
                    </td>
                    <td className="td text-right font-mono">{num(w.nc)}</td>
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
