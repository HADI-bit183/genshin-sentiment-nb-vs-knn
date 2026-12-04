import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList,
  PieChart, Pie, Cell,
} from 'recharts'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useChartTheme, VisionStar, assetUrl } from '../components/ui'
import { num, pct } from '../lib/format'

const CHARACTERS = [
  {
    id: 'nb',
    name: 'Anemo Strategist',
    alias: 'Multinomial Naive Bayes',
    element: 'ANEMO · MODEL TERBAIK',
    rarity: '★★★★★',
    accent: 'text-[#7AE6D0]',
    border: 'border-[#4CC9B0]/45',
    glow: 'mint-card-glow',
    img: 'images/char-anemo.jpg',
    statLabel: 'Akurasi Uji',
    statValue: '82,45%',
    subStat: 'F1-Macro 81,46% · 7,55× lebih cepat',
    quote: 'Ringan dan presisi seperti hembusan angin Mondstadt — menang signifikan (p < 0,001) dengan Recall Positif 0,78.',
    page: 'compare',
    cta: 'Buka Komparasi',
  },
  {
    id: 'knn',
    name: 'Electro Vanguard',
    alias: 'K-Nearest Neighbors (K = 9)',
    element: 'ELECTRO · PEMBANDING',
    rarity: '★★★★',
    accent: 'text-[#DDD6FE]',
    border: 'border-[#A78BFA]/45',
    glow: 'electro-card-glow',
    img: 'images/char-electro.jpg',
    statLabel: 'Akurasi Uji',
    statValue: '76,68%',
    subStat: 'Cosine Distance · Weights Distance',
    quote: 'Mengukur kedekatan 9 tetangga terdekat pada ruang TF-IDF 6.378 ulasan latih dengan presisi kelas negatif 0,78.',
    page: 'compare',
    cta: 'Lihat Confusion Matrix',
  },
  {
    id: 'eda',
    name: 'Pyro Archivist',
    alias: 'Korpus & Validasi IndoRoBERTa',
    element: 'PYRO · ARSIP ULASAN',
    rarity: '★★★★★',
    accent: 'text-[#FCA5A5]',
    border: 'border-[#F87171]/45',
    glow: 'soft-card',
    img: 'images/char-pyro.jpg',
    statLabel: 'Korpus Bersih',
    statValue: '7.973',
    subStat: 'Disaring dari 20.000 ulasan Play Store',
    quote: 'Merekam dinamika suara Traveler Indonesia — mulai dari pujian grafik & musik hingga keluhan gacha & skip dialog.',
    page: 'eda',
    cta: 'Jelajahi EDA',
  },
  {
    id: 'guide',
    name: 'Celestial Guide',
    alias: 'Uji Sentimen Real-Time',
    element: 'CELESTIA · PEMANDU AI',
    rarity: '★★★★★',
    accent: 'text-[#F0DCAC]',
    border: 'border-[#D3BC8E]/45',
    glow: 'soft-card',
    img: 'images/char-guide.jpg',
    statLabel: 'Pipeline',
    statValue: '10 Tahap',
    subStat: 'Sastrawi + Negasi neg_ + TF-IDF',
    quote: 'Pemandu petualangan Teyvat siap menguji ulasanmu secara langsung di browser tanpa server eksternal!',
    page: 'playground',
    cta: 'Coba Uji Live',
  },
]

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
  const [charIdx, setCharIdx] = useState(0)
  const [openAcc, setOpenAcc] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)

  const activeChar = CHARACTERS[charIdx]

  const metrics = [
    { m: 'Accuracy', NB: ev.naive_bayes.accuracy, KNN: ev.knn.accuracy },
    { m: 'Precision', NB: ev.naive_bayes.precision_macro, KNN: ev.knn.precision_macro },
    { m: 'Recall', NB: ev.naive_bayes.recall_macro, KNN: ev.knn.recall_macro },
    { m: 'F1-Macro', NB: ev.naive_bayes.f1_macro, KNN: ev.knn.f1_macro },
  ]

  const pieData = [
    { name: 'Negatif', value: P.labeling.negatif, pct: '62,0%', color: '#F87171' },
    { name: 'Positif', value: P.labeling.positif, pct: '38,0%', color: '#4CC9B0' },
    { name: 'Netral Dialihkan', value: P.labeling.neutral_redirected, pct: '3,6%', color: '#D3BC8E' },
  ]

  return (
    <div className="space-y-16 pb-6">
      {/* 1. GENSHIN IMPACT HERO BANNER WITH TEYVAT BACKDROP & INTERACTIVE CHARACTER SHOWCASE */}
      <section className="fade-up relative overflow-hidden rounded-[36px] border border-[#D3BC8E]/35 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.9)]">
        {/* Teyvat Background Image */}
        <img
          src={assetUrl('images/hero-teyvat.jpg')}
          alt="Teyvat Landscape"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(11,16,29,0.95) 0%, rgba(11,16,29,0.84) 48%, rgba(11,16,29,0.68) 100%)',
          }}
        />

        <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:px-14">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D3BC8E]/45 bg-[#0B101D]/80 px-3.5 py-1 text-xs font-semibold text-[#F0DCAC] backdrop-blur-md">
              <VisionStar className="h-3 w-3 text-[#D3BC8E]" />
              Teyvat Sentiment Chronicle · Universitas Teknokrat Indonesia
            </span>

            <h1 className="font-genshin mt-5 text-3xl font-bold leading-[1.15] tracking-wide text-[#F5EFE6] sm:text-5xl">
              Analisis Sentimen
              <br />
              <span className="bg-gradient-to-r from-[#F6E6BF] via-[#D3BC8E] to-[#7AE6D0] bg-clip-text text-transparent">
                Genshin Impact
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#CBD5E8] sm:text-[15px]">
              Komparasi performa <b className="text-[#7AE6D0]">Multinomial Naive Bayes</b> dan{' '}
              <b className="text-[#DDD6FE]">K-Nearest Neighbors (KNN)</b> pada{' '}
              <b className="text-[#F0DCAC]">{num(D.rows)}</b> ulasan pemain Google Play Store dengan IndoRoBERTa, TF-IDF (1,2), SMOTE, dan Uji McNemar Exact.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button onClick={() => go('playground')} className="btn-ink">
                ✦ Uji Sentimen Live
              </button>
              <button onClick={() => go('compare')} className="btn-white">
                Lihat Komparasi <ArrowRight size={14} />
              </button>
            </div>

            {/* Overlapping Genshin Character Party Avatars + Authors */}
            <div className="mt-9 flex items-center gap-4">
              <button onClick={onOpenAuthors} className="flex -space-x-2.5" title="Lihat Tim Peneliti">
                {CHARACTERS.map((c) => (
                  <img
                    key={c.id}
                    src={assetUrl(c.img)}
                    alt={c.name}
                    className="h-10 w-10 rounded-full border-2 border-[#D3BC8E] object-cover shadow-md"
                  />
                ))}
              </button>
              <div>
                <p className="font-mono text-lg font-bold tracking-tight tabular-nums text-[#F0DCAC]">
                  {num(D.rows)} Ulasan Traveler
                </p>
                <p className="text-xs text-[#B6C0D6]">
                  Hadi Priono, M. Ba&apos;asith Z., Ukhvi K. Salma, Noni F. Wardani
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive Genshin Character Card Selector */}
          <div className="lg:col-span-6">
            <div className="rounded-[30px] border border-[#D3BC8E]/40 bg-[#0E1526]/88 p-5 backdrop-blur-md shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)]">
              <div className="grid items-center gap-5 sm:grid-cols-12">
                <div className="relative sm:col-span-5">
                  <img
                    src={assetUrl(activeChar.img)}
                    alt={activeChar.name}
                    className="aspect-square w-full rounded-2xl border border-[#D3BC8E]/45 object-cover shadow-xl"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full border border-[#D3BC8E]/40 bg-[#0B101D]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#F0DCAC]">
                    {activeChar.rarity}
                  </span>
                </div>

                <div className="sm:col-span-7">
                  <p className={`font-mono text-[10px] font-bold uppercase tracking-widest ${activeChar.accent}`}>
                    {activeChar.element}
                  </p>
                  <h2 className="font-genshin mt-1 text-xl font-bold text-[#F5EFE6]">
                    {activeChar.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#D3BC8E]">{activeChar.alias}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#B6C0D6]">
                    &ldquo;{activeChar.quote}&rdquo;
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#D3BC8E]/20 bg-[#151E34] px-4 py-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#9AA6C0]">{activeChar.statLabel}</p>
                      <p className="font-mono text-2xl font-bold text-[#F5EFE6]">{activeChar.statValue}</p>
                    </div>
                    <button
                      onClick={() => go(activeChar.page)}
                      className="btn-ink !px-3.5 !py-2 text-[11px]"
                    >
                      {activeChar.cta} →
                    </button>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-[#9AA6C0]">{activeChar.subStat}</p>
                </div>
              </div>

              {/* Character Switcher Strip (Genshin Official Site Style) */}
              <div className="mt-5 grid grid-cols-4 gap-2 border-t border-[#D3BC8E]/20 pt-4">
                {CHARACTERS.map((c, idx) => {
                  const selected = idx === charIdx
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCharIdx(idx)}
                      className={`group flex items-center gap-2 rounded-2xl border p-2 text-left transition-all ${
                        selected
                          ? 'border-[#D3BC8E] bg-[#D3BC8E]/15 shadow-[0_0_16px_rgba(211,188,142,0.2)]'
                          : 'border-[#D3BC8E]/15 bg-[#141C30]/80 hover:border-[#D3BC8E]/45'
                      }`}
                    >
                      <img
                        src={assetUrl(c.img)}
                        alt={c.name}
                        className="h-9 w-9 shrink-0 rounded-xl object-cover"
                      />
                      <div className="hidden min-w-0 sm:block">
                        <p className="truncate text-[11px] font-bold text-[#F5EFE6]">{c.name.split(' ')[0]}</p>
                        <p className="truncate font-mono text-[10px] text-[#D3BC8E]">{c.statValue}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CELESTIAL METHOD STRIP */}
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-[#D3BC8E]/20 py-4 text-xs font-semibold tracking-widest uppercase text-[#D3BC8E]/80">
        <span>✦ IndoRoBERTa</span>
        <span>✦ TF-IDF (1,2)</span>
        <span>✦ SMOTE</span>
        <span>✦ MultinomialNB</span>
        <span>✦ Cosine KNN</span>
        <span>✦ McNemar Exact</span>
      </div>

      {/* 3. FOUR GENSHIN PARTY CHARACTER CARDS (INTERACTIVE NAVIGATION) */}
      <section>
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D3BC8E]">
            ✦ Party Riset Teyvat ✦
          </p>
          <h2 className="font-genshin mt-2 text-2xl font-bold tracking-wide text-[#F5EFE6] sm:text-3xl">
            Empat Pilar &amp; Karakter Penelitian
          </h2>
          <p className="mt-2 text-sm text-[#9AA6C0]">
            Klik kartu karakter di bawah untuk menjelajahi masing-masing modul analisis dan evaluasi model.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CHARACTERS.map((c) => (
            <div
              key={c.id}
              onClick={() => go(c.page)}
              className="group cursor-pointer overflow-hidden rounded-3xl border border-[#D3BC8E]/25 bg-[#141B2D]/90 transition-all hover:-translate-y-1 hover:border-[#D3BC8E]/70 hover:shadow-[0_18px_40px_-16px_rgba(211,188,142,0.28)]"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={assetUrl(c.img)}
                  alt={c.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, transparent 35%, rgba(20,27,45,0.96) 100%)',
                  }}
                />
                <span className="absolute right-3 top-3 rounded-full border border-[#D3BC8E]/40 bg-[#0B101D]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#F0DCAC]">
                  {c.rarity}
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <p className={`font-mono text-[10px] font-bold uppercase tracking-widest ${c.accent}`}>
                    {c.element}
                  </p>
                  <h3 className="font-genshin text-base font-bold text-[#F5EFE6]">{c.name}</h3>
                </div>
              </div>
              <div className="p-4 pt-3">
                <p className="text-xs font-semibold text-[#D3BC8E]">{c.alias}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9AA6C0]">
                  {c.quote}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#D3BC8E]/15 pt-3 text-xs">
                  <span className="font-mono font-bold text-[#F5EFE6]">{c.statValue}</span>
                  <span className="font-semibold text-[#D3BC8E] group-hover:translate-x-0.5 transition-transform">
                    {c.cta} →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SPLIT ACCORDION + LIVE CHART PREVIEW */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#4CC9B0]">
            ✦ Anemo vs Electro
          </p>
          <h2 className="font-genshin mt-2 text-2xl font-bold leading-snug tracking-wide text-[#F5EFE6] sm:text-3xl">
            Mengapa Naive Bayes Unggul atas KNN?
          </h2>

          <div className="mt-6 divide-y divide-[#D3BC8E]/20">
            {FINDINGS.map((f, idx) => {
              const open = openAcc === idx
              return (
                <div key={f.title} className="py-4">
                  <button
                    onClick={() => setOpenAcc(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-sm font-bold text-[#F5EFE6]">{f.title}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-[#D3BC8E] transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#B6C0D6]">{f.body}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="white-card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#F5EFE6]">Perbandingan 4 Metrik Evaluasi (%)</p>
                <p className="text-xs text-[#9AA6C0]">Data uji stratified n = 1.595 ulasan</p>
              </div>
              <button onClick={() => go('compare')} className="btn-white !py-1.5 !px-3 text-xs">
                Detail →
              </button>
            </div>
            <div className="h-64 w-full rounded-2xl border border-[#D3BC8E]/15 bg-[#0F1627] p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} barGap={8} barCategoryGap="24%" margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  <Bar dataKey="NB" name="Naive Bayes (Anemo)" fill="#4CC9B0" radius={[6, 6, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="NB" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#7AE6D0', fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="KNN (Electro)" fill="#A78BFA" radius={[6, 6, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="KNN" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#DDD6FE', fontSize: 11, fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BIG STACKED NUMBERS + DONUT CARD */}
      <section className="hero-aurora rounded-[36px] p-7 sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D3BC8E]">Korpus Ulasan Bersih</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#F5EFE6]">
                {num(D.rows)}
              </p>
              <p className="mt-1 text-xs text-[#9AA6C0]">
                Disaring dari 20.000 ulasan mentah Google Play Store (6.378 latih, 1.595 uji).
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4CC9B0]">Akurasi Multinomial Naive Bayes</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#F5EFE6]">
                {pct(ev.naive_bayes.accuracy)}
              </p>
              <p className="mt-1 text-xs text-[#9AA6C0]">
                Unggul +5,77 poin persentase dari KNN dengan signifikansi p &lt; 0,001.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA5A5]">Kasus Error Analysis Bersama</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#F5EFE6]">
                {P.error_analysis.both_wrong}
              </p>
              <p className="mt-1 text-xs text-[#9AA6C0]">
                Ulasan uji yang salah diprediksi kedua model akibat sarkasme &amp; opini campuran.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#D3BC8E]/25 bg-[#0E1526]/90 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#F5EFE6]">Proporsi Label Sentimen (IndoRoBERTa)</p>
                  <p className="text-xs text-[#9AA6C0]">Kesepakatan rating 75,874% · κ = 0,528</p>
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
                    <div key={d.name} className="flex items-center justify-between border-b border-[#D3BC8E]/15 pb-2.5 last:border-b-0">
                      <span className="inline-flex items-center gap-2.5 text-[#D8DFEE]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-mono font-bold text-[#F5EFE6]">
                        {num(d.value)} <span className="font-normal text-[#9AA6C0]">({d.pct})</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. NUMBERED ACCORDION 01–05 */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#D3BC8E]">
            ✦ Arsip Akademik
          </p>
          <h2 className="font-genshin mt-2 text-2xl font-bold leading-snug tracking-wide text-[#F5EFE6] sm:text-3xl">
            Catatan Metodologis, Keterbatasan &amp; Saran Riset
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9AA6C0]">
            Ringkasan pertanyaan kunci mengenai validitas data, kebocoran stopword informal, serta arah penelitian lanjutan.
          </p>
          <button onClick={() => go('explorer')} className="btn-ink mt-6">
            Telusuri 7.973 Ulasan <ArrowRight size={14} />
          </button>
        </div>

        <div className="divide-y divide-[#D3BC8E]/20 lg:col-span-7">
          {FAQ_NOTES.map((item, idx) => {
            const open = openFaq === idx
            return (
              <div key={item.no} className="py-4">
                <button
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span className="font-mono text-xs font-bold text-[#D3BC8E]">{item.no}</span>
                  <span className={`flex-1 text-sm font-semibold ${open ? 'text-[#F5EFE6]' : 'text-[#B6C0D6]'}`}>
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`mt-0.5 shrink-0 text-[#D3BC8E] transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 pl-9 text-xs leading-relaxed text-[#9AA6C0]">{item.a}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
