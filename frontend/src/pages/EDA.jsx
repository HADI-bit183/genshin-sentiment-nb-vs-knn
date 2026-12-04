import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, Legend, LabelList,
} from 'recharts'
import { PageHead, Panel, KpiTile, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function WordBars({ data, color, title, t }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">{title}</p>
        <span className="font-mono text-[11px] text-zinc-400">Frekuensi</span>
      </div>
      <div className="h-[430px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 50, left: 4, bottom: 4 }} barCategoryGap="18%">
            <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
            <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="w" width={78} interval={0} tick={{ fill: t.label, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...t.tooltip} formatter={(v, _n, p) => [`${num(v)} kali`, p.payload.leak ? 'Stopword informal' : 'Kata kunci']} />
            <Bar dataKey="c" radius={[0, 4, 4, 0]} barSize={16}>
              {data.map((d) => <Cell key={d.w} fill={d.leak ? '#A1A1AA' : color} />)}
              <LabelList dataKey="c" position="right" offset={6} formatter={(v) => num(v)} style={{ fill: t.axis, fontSize: 11 }} />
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
    { name: 'Negatif', value: L.negatif, color: t.neg },
    { name: 'Positif', value: L.positif, color: t.pos },
  ]
  const posData = P.top_words.positif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
  const negData = P.top_words.negatif.map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))

  return (
    <div className="space-y-6">
      <PageHead
        tag="Eksplorasi Data & Validasi"
        title="Karakteristik Korpus & Evaluasi Kualitas Label"
        desc={`Analisis statistik deskriptif atas ${num(D.rows)} ulasan bersih beserta perbandingan validasi rating IndoRoBERTa dan Lexicon InSet.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Sentimen Negatif" value={num(L.negatif)} sub={`${num(L.pct_negatif, 1)}% dari korpus`} />
        <KpiTile label="Sentimen Positif" value={num(L.positif)} sub={`${num(L.pct_positif, 1)}% dari korpus`} />
        <KpiTile label="Validasi IndoRoBERTa" value={pct(V[0].agreement, 2)} sub={`Cohen's Kappa κ = ${num(V[0].kappa, 3)}`} />
        <KpiTile label="Rata-Rata Panjang" value={`${num(D.word_length.mean, 1)} kata`} sub={`Median ${num(D.word_length.median)} · Maks ${num(D.word_length.max)}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Panel className="xl:col-span-5" title="Distribusi Kelas Sentimen" subtitle={`Model: ${L.model.split('/')[1]}`}>
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={60} outerRadius={88} paddingAngle={2} stroke="none">
                  {pie.map((p) => <Cell key={p.name} fill={p.color} />)}
                </Pie>
                <Tooltip {...t.tooltip} formatter={(v) => `${num(v)} ulasan`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-mono text-xl font-bold text-zinc-900 dark:text-white">{num(L.negatif + L.positif)}</p>
                <p className="text-[11px] text-zinc-500">ulasan</p>
              </div>
            </div>
          </div>
          <p className="mt-3 rounded-lg bg-[#FAFAFA] p-3 text-xs leading-relaxed text-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-400">
            <b>Catatan:</b> {L.neutral_redirected} komentar netral dialihkan ke kelas probabilitas dominan (<code>{L.rule}</code>).
          </p>
        </Panel>

        <Panel className="xl:col-span-7" title="Distribusi Panjang Kata Ulasan" subtitle="Seluruh ulasan memenuhi syarat seleksi > 10 kata">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={D.word_length.distribution} margin={{ top: 10, right: 12, left: -8, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis dataKey="range" interval={0} angle={-25} textAnchor="end" height={42} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...t.tooltip} labelFormatter={(l) => `${l} kata`} formatter={(v) => `${num(v)} ulasan`} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="negatif" name="Negatif" stackId="a" fill={t.neg} maxBarSize={36} />
                <Bar dataKey="positif" name="Positif" stackId="a" fill={t.pos} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel
        title="Tren Jumlah Ulasan dari Waktu ke Waktu"
        subtitle={`Agregasi ${D.time_trend.granularity} (${new Date(D.time_trend.start).toLocaleDateString('id-ID')} – ${new Date(D.time_trend.end).toLocaleDateString('id-ID')})`}
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={D.time_trend.series} margin={{ top: 10, right: 16, left: -8, bottom: 6 }}>
              <defs>
                <linearGradient id="areaN" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.neg} stopOpacity={0.28} /><stop offset="100%" stopColor={t.neg} stopOpacity={0.02} /></linearGradient>
                <linearGradient id="areaP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.pos} stopOpacity={0.28} /><stop offset="100%" stopColor={t.pos} stopOpacity={0.02} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
              <XAxis dataKey="date" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} dy={6} minTickGap={28} tickFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })} />
              <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...t.tooltip} labelFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} formatter={(v) => `${num(v)} ulasan`} />
              <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="negatif" name="Negatif" stackId="1" stroke={t.neg} fill="url(#areaN)" strokeWidth={1.8} />
              <Area type="monotone" dataKey="positif" name="Positif" stackId="1" stroke={t.pos} fill="url(#areaP)" strokeWidth={1.8} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel
        title="Validasi Pelabelan terhadap Skor Rating (7.324 Ulasan)"
        subtitle={P.validation.rule}
        right={
          <div className="flex gap-1.5">
            {V.map((m, idx) => (
              <button
                key={m.name}
                onClick={() => setMethod(idx)}
                className={method === idx ? 'btn-primary !py-1.5 !px-3' : 'btn-outline !py-1.5 !px-3'}
              >
                {m.name}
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
                className={`cursor-pointer rounded-lg border p-4 transition-colors ${
                  method === idx
                    ? 'border-teal-700 bg-teal-50/50 dark:border-teal-400 dark:bg-teal-500/10'
                    : 'border-zinc-200 bg-[#FAFAFA] dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">{m.name}</span>
                  <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400">κ = {num(m.kappa, 3)}</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-zinc-900 dark:text-white">{pct(m.agreement, 3)}</p>
                <p className="text-[11px] text-zinc-500">{m.lexicon_size ? `${num(m.lexicon_size)} kata kamus` : 'Pretrained Transformer'}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="w-full min-w-[400px]">
                <thead>
                  <tr>
                    <th className="th">Kelompok Rating</th>
                    <th className="th text-right">Label Negatif</th>
                    <th className="th text-right">Label Positif</th>
                    <th className="th text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  <tr>
                    <td className="td font-medium">Rating 1–2 (Negatif)</td>
                    <td className="td text-right font-mono font-bold text-teal-700 dark:text-teal-400">{num(ct.rating_negatif.negatif)}</td>
                    <td className="td text-right font-mono text-rose-600">{num(ct.rating_negatif.positif)}</td>
                    <td className="td text-right font-mono">{num(ct.rating_negatif.negatif + ct.rating_negatif.positif)}</td>
                  </tr>
                  <tr>
                    <td className="td font-medium">Rating 4–5 (Positif)</td>
                    <td className="td text-right font-mono text-rose-600">{num(ct.rating_positif.negatif)}</td>
                    <td className="td text-right font-mono font-bold text-teal-700 dark:text-teal-400">{num(ct.rating_positif.positif)}</td>
                    <td className="td text-right font-mono">{num(ct.rating_positif.negatif + ct.rating_positif.positif)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Sebanyak <b>{num(ct.rating_positif.negatif)} ulasan</b> ber-rating 4–5 berlabel negatif karena pemain sering memberi bintang tinggi sambil menuliskan keluhan skip dialog atau gacha.
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Top 15 Kata Paling Sering Muncul"
        subtitle="Batang abu-abu menandakan kebocoran partikel informal (nya, aja, kalau, buat, jadi)"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <WordBars data={posData} color={t.pos} title="Ulasan Positif" t={t} />
          <WordBars data={negData} color={t.neg} title="Ulasan Negatif" t={t} />
        </div>
      </Panel>
    </div>
  )
}
