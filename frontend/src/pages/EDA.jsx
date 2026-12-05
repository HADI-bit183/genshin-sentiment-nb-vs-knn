import { useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, Legend, LabelList,
} from 'recharts'
import { PageHero, Card, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

const LEAK = new Set(['nya', 'aja', 'kalau', 'buat', 'jadi'])

function WordBars({ data, color, title, t }) {
  return (
    <div className="rounded-3xl border-2 border-[#E5CEB0] bg-[#FFF8EB] p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-genshin text-base font-bold text-[#4A3423]">{title}</p>
        <span className="text-[11px] font-bold text-[#C86D2D]">Frekuensi</span>
      </div>
      <div className="h-[430px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 50, left: 4, bottom: 4 }} barCategoryGap="18%">
            <CartesianGrid strokeDasharray="3 3" stroke={t.grid} horizontal={false} />
            <XAxis type="number" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="w" width={78} interval={0} tick={{ fill: t.label, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
            <Tooltip {...t.tooltip} formatter={(v, _n, p) => [`${num(v)} kali`, p.payload.leak ? 'Stopword informal' : 'Kata kunci']} />
            <Bar dataKey="c" radius={[0, 6, 6, 0]} barSize={15}>
              {data.map((d) => <Cell key={d.w} fill={d.leak ? '#CBD5E1' : color} />)}
              <LabelList dataKey="c" position="right" offset={6} formatter={(v) => num(v)} style={{ fill: t.axis, fontSize: 11, fontWeight: 700 }} />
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
  const [hideLeak, setHideLeak] = useState(false)
  const [distTab, setDistTab] = useState('length')

  const L = P.labeling
  const V = P.validation.methods
  const curVal = V[method]
  const ct = curVal.crosstab

  const pie = [
    { name: 'Negatif', value: L.negatif, color: '#E05D5D' },
    { name: 'Positif', value: L.positif, color: '#26A68A' },
  ]
  const posData = P.top_words.positif
    .map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
    .filter((d) => !hideLeak || !d.leak)
  const negData = P.top_words.negatif
    .map(([w, c]) => ({ w, c, leak: LEAK.has(w) }))
    .filter((d) => !hideLeak || !d.leak)
  const scoreDist = (D.score_distribution || []).map((r) => ({
    label: `★ ${r.score}`,
    negatif: r.negatif,
    positif: r.positif,
  }))

  return (
    <div className="space-y-8">
      <PageHero
        badge={`Arsip Korpus · N = ${num(D.rows)}`}
        title="Analisis Data & Validasi Pelabelan"
        desc="Distribusi kelas sentimen IndoRoBERTa, histogram panjang kata, skor bintang 1–5, tren waktu ulasan, validasi silang, serta Top 15 kata terpopuler."
        character={{
          img: 'images/char-pyro.jpg',
          name: 'Klee · Mondstadt',
          element: 'PYRO · KORPUS EDA',
          role: 'Penjelajah 7.973 Ulasan',
        }}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="soft-card !p-5">
          <p className="text-xs font-bold text-[#B93838]">Sentimen Negatif</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{num(L.negatif)}</p>
          <p className="mt-1 text-xs text-[#7B614C]">62,0% korpus bersih</p>
        </div>
        <div className="mint-card-glow rounded-3xl p-5">
          <p className="text-xs font-bold text-[#117A63]">Sentimen Positif</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{num(L.positif)}</p>
          <p className="mt-1 text-xs text-[#117A63]">38,0% korpus bersih</p>
        </div>
        <div className="soft-card !p-5">
          <p className="text-xs font-bold text-[#C86D2D]">Validasi IndoRoBERTa</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{pct(V[0].agreement, 2)}</p>
          <p className="mt-1 text-xs text-[#7B614C]">Cohen&apos;s Kappa κ = 0,528</p>
        </div>
        <div className="soft-card !p-5">
          <p className="text-xs font-bold text-[#5B47C7]">Rata-Rata Panjang</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#4A3423]">{num(D.word_length.mean, 1)}</p>
          <p className="mt-1 text-xs text-[#7B614C]">kata (median {num(D.word_length.median)})</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5" title="Distribusi Sentimen" subtitle={`Model: ${L.model.split('/')[1]}`}>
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
                <p className="font-mono text-2xl font-bold text-[#4A3423]">{num(L.negatif + L.positif)}</p>
                <p className="text-[11px] text-[#7B614C]">ulasan</p>
              </div>
            </div>
          </div>
          <p className="mt-3 rounded-2xl border-2 border-[#EAD6BB] bg-[#FFF8EB] p-3.5 text-xs leading-relaxed text-[#6E533E]">
            <b className="text-[#C86D2D]">Catatan:</b> {L.neutral_redirected} komentar netral dialihkan ke kelas probabilitas terbesar (<code>{L.rule}</code>).
          </p>
        </Card>

        <Card
          className="lg:col-span-7"
          title={distTab === 'length' ? 'Histogram Panjang Kata Ulasan' : 'Distribusi Skor Bintang (1–5) × Sentimen'}
          subtitle={
            distTab === 'length'
              ? 'Seluruh ulasan memenuhi kriteria seleksi > 10 kata'
              : 'Hubungan rating bintang pemain terhadap label IndoRoBERTa'
          }
          right={
            <div className="flex gap-1.5">
              <button
                onClick={() => setDistTab('length')}
                className={distTab === 'length' ? 'btn-ink !py-1 !px-3 text-xs' : 'btn-white !py-1 !px-3 text-xs'}
              >
                Panjang Kata
              </button>
              <button
                onClick={() => setDistTab('score')}
                className={distTab === 'score' ? 'btn-ink !py-1 !px-3 text-xs' : 'btn-white !py-1 !px-3 text-xs'}
              >
                Skor Bintang
              </button>
            </div>
          }
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {distTab === 'length' ? (
                <BarChart data={D.word_length.distribution} margin={{ top: 10, right: 12, left: -8, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="range" interval={0} angle={-25} textAnchor="end" height={42} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} labelFormatter={(l) => `${l} kata`} formatter={(v) => `${num(v)} ulasan`} />
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="negatif" name="Negatif" stackId="a" fill="#E05D5D" maxBarSize={36} />
                  <Bar dataKey="positif" name="Positif" stackId="a" fill="#26A68A" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              ) : (
                <BarChart data={scoreDist} margin={{ top: 10, right: 12, left: -8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: t.axis, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => `${num(v)} ulasan`} />
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="negatif" name="Negatif" stackId="a" fill="#E05D5D" maxBarSize={48} />
                  <Bar dataKey="positif" name="Positif" stackId="a" fill="#26A68A" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title="Tren Jumlah Ulasan dari Waktu ke Waktu"
        subtitle={`Agregasi ${D.time_trend.granularity} (${new Date(D.time_trend.start).toLocaleDateString('id-ID')} – ${new Date(D.time_trend.end).toLocaleDateString('id-ID')})`}
      >
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={D.time_trend.series} margin={{ top: 10, right: 16, left: -8, bottom: 6 }}>
              <defs>
                <linearGradient id="mPos" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#26A68A" stopOpacity={0.35} /><stop offset="100%" stopColor="#26A68A" stopOpacity={0.03} /></linearGradient>
                <linearGradient id="mNeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E05D5D" stopOpacity={0.3} /><stop offset="100%" stopColor="#E05D5D" stopOpacity={0.03} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
              <XAxis dataKey="date" tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} dy={6} minTickGap={28} tickFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })} />
              <YAxis tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...t.tooltip} labelFormatter={(d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} formatter={(v) => `${num(v)} ulasan`} />
              <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="negatif" name="Negatif" stackId="1" stroke="#E05D5D" fill="url(#mNeg)" strokeWidth={2} />
              <Area type="monotone" dataKey="positif" name="Positif" stackId="1" stroke="#26A68A" fill="url(#mPos)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="Validasi Pelabelan terhadap Skor Rating (7.324 Ulasan)"
        subtitle={P.validation.rule}
        right={
          <div className="flex gap-2">
            {V.map((m, idx) => (
              <button
                key={m.name}
                onClick={() => setMethod(idx)}
                className={method === idx ? 'btn-ink !py-1.5 !px-3.5 text-xs' : 'btn-white !py-1.5 !px-3.5 text-xs'}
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
                className={`cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                  method === idx
                    ? 'mint-card-glow border-[#26A68A]'
                    : 'border-[#E8D2B5] bg-[#FFF8EB] hover:border-[#C79F79]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#4A3423]">{m.name}</span>
                  <span className="chip-pos">κ = {num(m.kappa, 3)}</span>
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-[#4A3423]">{pct(m.agreement, 3)}</p>
                <p className="text-[11px] text-[#7B614C]">{m.lexicon_size ? `${num(m.lexicon_size)} kata kamus` : 'Transformer'}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border-2 border-[#E5CEB0]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[400px]">
                  <thead>
                    <tr>
                      <th className="th-clean">Kelompok Rating</th>
                      <th className="th-clean text-right">Label Negatif</th>
                      <th className="th-clean text-right">Label Positif</th>
                      <th className="th-clean text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE0CA] bg-white">
                    <tr>
                      <td className="td-clean font-bold text-[#4A3423]">Rating 1–2 (Negatif)</td>
                      <td className="td-clean text-right font-mono font-bold text-[#117A63]">{num(ct.rating_negatif.negatif)}</td>
                      <td className="td-clean text-right font-mono text-[#B93838]">{num(ct.rating_negatif.positif)}</td>
                      <td className="td-clean text-right font-mono">{num(ct.rating_negatif.negatif + ct.rating_negatif.positif)}</td>
                    </tr>
                    <tr>
                      <td className="td-clean font-bold text-[#4A3423]">Rating 4–5 (Positif)</td>
                      <td className="td-clean text-right font-mono text-[#B93838]">{num(ct.rating_positif.negatif)}</td>
                      <td className="td-clean text-right font-mono font-bold text-[#117A63]">{num(ct.rating_positif.positif)}</td>
                      <td className="td-clean text-right font-mono">{num(ct.rating_positif.negatif + ct.rating_positif.positif)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#7B614C]">
              Sebanyak <b className="text-[#C86D2D]">{num(ct.rating_positif.negatif)} ulasan</b> ber-rating 4–5 dilabeli negatif karena pemain kerap memberi bintang tinggi namun mengeluhkan skip dialog atau gacha.
            </p>
          </div>
        </div>
      </Card>

      <Card
        title="Top 15 Kata Paling Sering Muncul"
        subtitle="Abu-abu menandakan kebocoran stopword informal (nya, aja, kalau, buat, jadi)"
        right={
          <button
            onClick={() => setHideLeak((v) => !v)}
            className={hideLeak ? 'btn-ink !py-1.5 !px-3.5 text-xs' : 'btn-white !py-1.5 !px-3.5 text-xs'}
          >
            {hideLeak ? '✓ Stopword Informal Disembunyikan' : 'Sembunyikan Stopword Informal'}
          </button>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <WordBars data={posData} color="#26A68A" title="Ulasan Positif" t={t} />
          <WordBars data={negData} color="#E05D5D" title="Ulasan Negatif" t={t} />
        </div>
      </Card>
    </div>
  )
}
