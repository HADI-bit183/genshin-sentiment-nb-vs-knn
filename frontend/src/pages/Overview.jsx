import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts'
import { ArrowRight, Zap, Globe, MousePointerClick, ChevronDown } from 'lucide-react'
import { useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

const FINDINGS = [
  {
    title: 'Sensitivitas Tinggi pada Kelas Minoritas (Recall Positif 0,78 vs 0,61)',
    body: 'Penerapan SMOTE di dalam pipeline Multinomial Naive Bayes berhasil menekan False Negative dari 235 (KNN) menjadi 132 ulasan sehingga kelas positif dikenali jauh lebih akurat.',
  },
  {
    title: 'Waktu Inferensi ~7,55× Lebih Cepat (0,0705 dtk vs 0,5324 dtk)',
    body: 'Naive Bayes hanya menghitung probabilitas posterior dari bobot fitur terlatih, sedangkan KNN harus menghitung jarak kosinus terhadap seluruh 6.378 vektor latih setiap kali memprediksi.',
  },
  {
    title: 'Validitas Pelabelan IndoRoBERTa Lebih Unggul (κ = 0,528 vs 0,307)',
    body: 'Pada validasi 7.324 ulasan ber-rating ekstrem, IndoRoBERTa mencapai kesepakatan 75,874% (kategori moderat), melampaui pendekatan kamus Lexicon InSet yang hanya 64,678%.',
  },
]

const FAQ_NOTES = [
  {
    no: '01.',
    q: 'Apakah pelabelan sentimen menggunakan anotasi manual manusia?',
    a: 'Label dihasilkan secara otomatis oleh model transformer IndoRoBERTa (kesepakatan 75,874% terhadap rating bintang). Sebanyak 290 ulasan berprobabilitas netral tertinggi dialihkan ke kelas probabilitas dominan.',
  },
  {
    no: '02.',
    q: 'Mengapa kata seperti "nya", "aja", dan "kalau" masih muncul di Top 15 kata?',
    a: 'Kata-kata tersebut merupakan partikel percakapan daring informal yang belum tercantum dalam kamus stopword baku Sastrawi, sehingga menjadi salah satu temuan evaluasi preprocessing.',
  },
  {
    no: '03.',
    q: 'Apa penyebab 195 ulasan gagal diprediksi oleh kedua algoritma?',
    a: 'Representasi bag-of-ngrams TF-IDF memiliki keterbatasan menangkap sentimen campuran (memuji sekaligus mengeluh), sarkasme, kontradiksi rating, serta cakupan negasi kompleks.',
  },
  {
    no: '04.',
    q: 'Apakah perbedaan performa Naive Bayes dan KNN signifikan secara statistik?',
    a: 'Ya. Uji McNemar Exact pada α = 0,05 mencatat 177 kasus NB benar & KNN salah berbanding 85 kasus sebaliknya (p < 0,001), sehingga H₀ ditolak.',
  },
  {
    no: '05.',
    q: 'Apa rekomendasi untuk pengembangan penelitian lanjutan?',
    a: 'Penyusunan sampel gold-standard beranotasi manusia, perluasan kamus slang komunitas gamer Indonesia, fine-tuning IndoBERT end-to-end, serta Aspect-Based Sentiment Analysis (ABSA).',
  },
]

export default function Overview({ summary, go, onOpenAuthors }) {
  const P = summary.paper
  const D = summary.dataset
  const ev = P.evaluation
  const t = useChartTheme()
  const [openAcc, setOpenAcc] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)

  const metrics = [
    { m: 'Accuracy', NB: ev.naive_bayes.accuracy, KNN: ev.knn.accuracy },
    { m: 'Precision', NB: ev.naive_bayes.precision_macro, KNN: ev.knn.precision_macro },
    { m: 'Recall', NB: ev.naive_bayes.recall_macro, KNN: ev.knn.recall_macro },
    { m: 'F1-Macro', NB: ev.naive_bayes.f1_macro, KNN: ev.knn.f1_macro },
  ]

  const pieData = [
    { name: 'Negatif', value: P.labeling.negatif, pct: '62,0%', color: '#111111' },
    { name: 'Positif', value: P.labeling.positif, pct: '38,0%', color: '#10B981' },
    { name: 'Netral Dialihkan', value: P.labeling.neutral_redirected, pct: '3,6%', color: '#F59E0B' },
  ]

  return (
    <div className="space-y-16 pb-6">
      {/* 1. HERO SECTION (Mint-Aurora Split + Interactive Device Preview Card) */}
      <section className="hero-aurora fade-up overflow-hidden rounded-[36px] border border-emerald-100/80 px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-xs ring-1 ring-emerald-200/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Penelitian S1 Informatika · Universitas Teknokrat Indonesia
            </span>

            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-[#111111] sm:text-5xl">
              Analisis Sentimen,
              <br />
              Naive Bayes &amp; KNN.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-gray-600 sm:text-[15px]">
              Komparasi performa klasifikasi sentimen pemain <b>Genshin Impact</b> pada{' '}
              <b>{num(D.rows)}</b> ulasan Google Play Store menggunakan IndoRoBERTa, TF-IDF (1,2), SMOTE, dan Uji McNemar Exact.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button onClick={() => go('playground')} className="btn-ink">
                Uji Sentimen Live
              </button>
              <button onClick={() => go('compare')} className="btn-white">
                Lihat Komparasi <ArrowRight size={14} />
              </button>
            </div>

            {/* Overlapping Author Avatars + Big Stat (Matching "50k Downloads") */}
            <div className="mt-9 flex items-center gap-4">
              <button onClick={onOpenAuthors} className="flex -space-x-2.5" title="Lihat Tim Peneliti">
                {P.meta.authors.map((a, idx) => (
                  <span
                    key={a}
                    className={`grid h-9 w-9 place-items-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-xs ${
                      idx % 2 === 0 ? 'bg-[#111111]' : 'bg-emerald-600'
                    }`}
                  >
                    {a.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                ))}
              </button>
              <div>
                <p className="text-xl font-bold tracking-tight tabular-nums text-[#111111]">
                  {num(D.rows)} Ulasan
                </p>
                <p className="text-xs text-gray-500">
                  Hadi Priono, M. Ba&apos;asith Z., Ukhvi K. Salma, Noni F. Wardani
                </p>
              </div>
            </div>
          </div>

          {/* Right Live Mockup Preview Card with Floating Callouts */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6">
            <div className="rounded-[32px] border-[6px] border-[#111111] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(17,17,17,0.2)]">
              <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-gray-200" />
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500">Akurasi Model Terbaik</p>
                  <p className="text-sm font-bold text-[#111111]">Multinomial Naive Bayes</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl font-bold text-[#111111]">{pct(ev.naive_bayes.accuracy)}</p>
                  <p className="font-mono text-[11px] font-semibold text-emerald-600">
                    +{num(ev.delta.accuracy, 2)}% vs KNN
                  </p>
                </div>
              </div>

              <div className="mt-4 h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={D.time_trend.series.slice(-12)} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="miniMint" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="total" stroke="#10B981" strokeWidth={2.2} fill="url(#miniMint)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-gray-100 pt-4 text-xs">
                <p className="font-bold text-[#111111]">Ringkasan Evaluasi Uji (n = 1.595)</p>
                <div className="flex items-center justify-between rounded-2xl bg-[#F7F8F9] px-3.5 py-2.5">
                  <span className="font-semibold text-[#111111]">Recall Kelas Positif (NB)</span>
                  <span className="font-mono font-bold text-emerald-600">0,78 (KNN: 0,61)</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-[#F7F8F9] px-3.5 py-2.5">
                  <span className="font-semibold text-[#111111]">Waktu Prediksi NB</span>
                  <span className="font-mono font-bold text-[#111111]">0,0705 dtk</span>
                </div>
              </div>
            </div>

            {/* Floating White Callout Pills */}
            <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-0 sm:block">
              <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg sm:absolute sm:-left-6 sm:bottom-24">
                <p className="text-[10px] font-semibold uppercase text-gray-400">F1-Score Macro</p>
                <p className="font-mono text-lg font-bold text-[#111111]">{pct(ev.naive_bayes.f1_macro)}</p>
                <p className="text-[11px] font-semibold text-emerald-600">+7,12 pp vs KNN</p>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg sm:absolute sm:-right-4 sm:top-28">
                <p className="text-[10px] font-semibold uppercase text-gray-400">Uji McNemar</p>
                <p className="font-mono text-lg font-bold text-[#111111]">p &lt; 0,001</p>
                <p className="text-[11px] text-gray-500">177 vs 85 signifikan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MONOCHROME METHOD STRIP (Matching Partner Logo Strip) */}
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-y border-gray-100 py-5 text-sm font-bold tracking-tight text-gray-400">
        <span>IndoRoBERTa</span>
        <span>TF-IDF (1,2)</span>
        <span>SMOTE</span>
        <span>MultinomialNB</span>
        <span>Cosine KNN</span>
        <span>McNemar Exact</span>
      </div>

      {/* 3. THREE FEATURE CARDS WITH CENTER MINT GLOW */}
      <section>
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Tiga Pilar Metodologi &amp; Evaluasi Riset
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Seluruh angka dan pipeline disinkronkan 100% dengan eksperimen naskah penelitian.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div onClick={() => go('method')} className="soft-card cursor-pointer hover:shadow-md">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-emerald-600 shadow-xs">
              <Zap size={18} />
            </div>
            <h3 className="mt-12 text-lg font-bold text-[#111111]">Pipeline 10 Tahap</h3>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              Pembersihan regex, normalisasi kamus slang Indonesia, Sastrawi stemming ber-cache, dan penggabungan negasi <code>neg_&lt;kata&gt;</code>.
            </p>
          </div>

          <div onClick={() => go('compare')} className="mint-card-glow cursor-pointer rounded-3xl p-6 sm:p-7 transition-all hover:shadow-md">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-emerald-700 shadow-xs">
              <Globe size={18} />
            </div>
            <h3 className="mt-12 text-lg font-bold text-[#111111]">Keunggulan Naive Bayes</h3>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              Mencapai akurasi <b>82,45%</b> dan F1-macro <b>81,46%</b> dengan waktu prediksi 7,55× lebih cepat dibanding KNN (76,68%).
            </p>
          </div>

          <div onClick={() => go('playground')} className="soft-card cursor-pointer hover:shadow-md">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-[#111111] shadow-xs">
              <MousePointerClick size={18} />
            </div>
            <h3 className="mt-12 text-lg font-bold text-[#111111]">Uji Sentimen Real-Time</h3>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              Coba langsung model MultinomialNB dan Cosine KNN terhadap ulasan pemain Genshin Impact lengkap dengan jejak preprocessing.
            </p>
          </div>
        </div>
      </section>

      {/* 4. SPLIT ACCORDION + LIVE CHART PREVIEW ("Check our Business Model" Style) */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-2xl font-bold leading-snug tracking-tight text-[#111111] sm:text-3xl">
            Mengapa Naive Bayes Unggul atas KNN?
          </h2>

          <div className="mt-6 divide-y divide-gray-200">
            {FINDINGS.map((f, idx) => {
              const open = openAcc === idx
              return (
                <div key={f.title} className="py-4">
                  <button
                    onClick={() => setOpenAcc(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-sm font-bold text-[#111111]">{f.title}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180 text-[#111111]' : ''}`}
                    />
                  </button>
                  {open && (
                    <p className="mt-2.5 text-xs leading-relaxed text-gray-500">{f.body}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="soft-card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#111111]">Perbandingan 4 Metrik Evaluasi (%)</p>
                <p className="text-xs text-gray-500">Data uji stratified n = 1.595 ulasan</p>
              </div>
              <button onClick={() => go('compare')} className="btn-white !py-1.5 !px-3 text-xs">
                Detail →
              </button>
            </div>
            <div className="h-64 w-full rounded-2xl bg-white p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} barGap={8} barCategoryGap="24%" margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  <Bar dataKey="NB" name="Naive Bayes" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="NB" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#111111', fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="KNN" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="KNN" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#6B7280', fontSize: 11, fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BIG STACKED NUMBERS + DONUT CARD ("500 / 14M / 15K" Style) */}
      <section className="rounded-[36px] bg-[#F7F8F9] p-7 sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-gray-500">Korpus Ulasan Bersih</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#111111]">
                {num(D.rows)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Disaring dari 20.000 ulasan mentah Google Play Store (6.378 latih, 1.595 uji).
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Akurasi Multinomial Naive Bayes</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#111111]">
                {pct(ev.naive_bayes.accuracy)}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Unggul +5,77 poin persentase dari KNN dengan signifikansi p &lt; 0,001.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Kasus Error Analysis Bersama</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#111111]">
                {P.error_analysis.both_wrong}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Ulasan uji yang salah diprediksi kedua model akibat sarkasme &amp; opini campuran.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-[#111111]">Proporsi Label Sentimen (IndoRoBERTa)</p>
                  <p className="text-xs text-gray-500">Kesepakatan rating 75,874% · κ = 0,528</p>
                </div>
                <button onClick={() => go('eda')} className="btn-white !py-1.5 !px-3 text-xs">
                  Buka EDA →
                </button>
              </div>
              <div className="mt-6 grid items-center gap-6 sm:grid-cols-[190px_1fr]">
                <div className="mx-auto h-44 w-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" innerRadius={54} outerRadius={82} paddingAngle={2} stroke="none">
                        {pieData.map((d) => <Cell key={d.name} fill={d.color} />)}
                      </Pie>
                      <Tooltip {...t.tooltip} formatter={(v) => `${num(v)} ulasan`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3.5 text-sm">
                  {pieData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between border-b border-gray-100 pb-2.5 last:border-b-0">
                      <span className="inline-flex items-center gap-2.5 text-gray-700">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-mono font-bold text-[#111111]">
                        {num(d.value)} <span className="font-normal text-gray-400">({d.pct})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. NUMBERED ACCORDION 01–05 ("Control all your bills / FAQ" Style) */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-2xl font-bold leading-snug tracking-tight text-[#111111] sm:text-3xl">
            Catatan Metodologis, Keterbatasan &amp; Saran Riset
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Ringkasan pertanyaan kunci mengenai validitas data, kebocoran stopword informal, serta arah penelitian lanjutan.
          </p>
          <button onClick={() => go('explorer')} className="btn-ink mt-6">
            Telusuri 7.973 Ulasan <ArrowRight size={14} />
          </button>
        </div>

        <div className="divide-y divide-gray-200 lg:col-span-7">
          {FAQ_NOTES.map((item, idx) => {
            const open = openFaq === idx
            return (
              <div key={item.no} className="py-4">
                <button
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span className="font-mono text-xs font-bold text-gray-400">{item.no}</span>
                  <span className={`flex-1 text-sm font-semibold ${open ? 'text-[#111111]' : 'text-gray-600'}`}>
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`mt-0.5 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180 text-[#111111]' : ''}`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 pl-9 text-xs leading-relaxed text-gray-500">{item.a}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
