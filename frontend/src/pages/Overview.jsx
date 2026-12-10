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
    name: 'Venti · Mondstadt',
    alias: 'Multinomial Naive Bayes',
    element: 'ANEMO · MODEL TERBAIK',
    rarity: '★★★★★',
    accent: 'text-[#117A63]',
    bg: 'bg-[#E5FAF3]',
    img: 'images/char-anemo.jpg',
    statLabel: 'Akurasi Uji',
    statValue: '82,45%',
    subStat: 'F1-Macro 81,46% · 7,55× lebih cepat',
    quote: 'Ringan dan presisi bagai angin Mondstadt! Unggul signifikan (p < 0,001) dengan Recall Positif 0,78.',
    page: 'compare',
    cta: 'Buka Komparasi',
  },
  {
    id: 'knn',
    name: 'Fischl · Mondstadt',
    alias: 'K-Nearest Neighbors (K = 9)',
    element: 'ELECTRO · PEMBANDING',
    rarity: '★★★★',
    accent: 'text-[#5B47C7]',
    bg: 'bg-[#EFEAFF]',
    img: 'images/char-electro.jpg',
    statLabel: 'Akurasi Uji',
    statValue: '76,68%',
    subStat: 'Cosine Distance · Weights Distance',
    quote: 'Mengukur kedekatan 9 tetangga terdekat pada 6.378 vektor latih TF-IDF dengan presisi negatif 0,78.',
    page: 'compare',
    cta: 'Lihat Confusion Matrix',
  },
  {
    id: 'eda',
    name: 'Klee · Mondstadt',
    alias: 'Korpus & Validasi IndoRoBERTa',
    element: 'PYRO · ARSIP ULASAN',
    rarity: '★★★★★',
    accent: 'text-[#C86D2D]',
    bg: 'bg-[#FFF0E0]',
    img: 'images/char-pyro.jpg',
    statLabel: 'Korpus Bersih',
    statValue: '7.973',
    subStat: 'Disaring dari 20.000 ulasan Play Store',
    quote: 'Menjelajahi suara Traveler Indonesia — dari pujian grafik & musik hingga kritik gacha & skip dialog!',
    page: 'eda',
    cta: 'Jelajahi EDA',
  },
  {
    id: 'guide',
    name: 'Barbara · Mondstadt',
    alias: 'Uji Sentimen Real-Time',
    element: 'HYDRO · PEMANDU LIVE',
    rarity: '★★★★',
    accent: 'text-[#0E7490]',
    bg: 'bg-[#E2F7FC]',
    img: 'images/char-guide.jpg',
    statLabel: 'Pipeline',
    statValue: '10 Tahap',
    subStat: 'Sastrawi + Negasi neg_ + TF-IDF',
    quote: 'Yuk uji langsung komentar Genshin Impact milikmu! Berjalan 100% statis & instan di browser.',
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
    { name: 'Negatif', value: P.labeling.negatif, pct: '62,0%', color: '#E05D5D' },
    { name: 'Positif', value: P.labeling.positif, pct: '38,0%', color: '#26A68A' },
    { name: 'Netral Dialihkan', value: P.labeling.neutral_redirected, pct: '3,6%', color: '#E3B642' },
  ]

  return (
    <div className="space-y-14 pb-6">
      {/* 1. SUNNY HOYOFEST HERO BANNER WITH CHIBI CHARACTERS */}
      <section className="fade-up relative overflow-hidden rounded-[36px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-[0_14px_0_-4px_#E2C6A5,0_24px_45px_-20px_rgba(107,68,38,0.28)]">
        {/* Sunny Sky & Meadow Backdrop */}
        <img
          src={assetUrl('images/hero-teyvat.jpg')}
          alt="HoYoFEST Sunny Teyvat Backdrop"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(255,253,248,0.92) 0%, rgba(255,251,240,0.82) 52%, rgba(235,250,255,0.68) 100%)',
          }}
        />

        <div className="relative grid items-center gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-12 lg:px-14">
          {/* Left Copy & CTAs */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#E3BE5B] bg-[#FFF4C8] px-3.5 py-1 text-xs font-bold text-[#7A4B1B]">
              <VisionStar className="h-3 w-3 text-[#D68B22]" />
              HoYoFEST Edition · Universitas Teknokrat Indonesia
            </span>

            <h1 className="font-genshin text-wonderland mt-4 text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl">
              Analisis Sentimen
              <br />
              Genshin Impact
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#39456E] sm:text-[15px]">
              Komparasi performa <b className="text-[#117A63]">Multinomial Naive Bayes</b> dan{' '}
              <b className="text-[#5B47C7]">K-Nearest Neighbors (KNN)</b> pada{' '}
              <b className="text-[#2450C8]">{num(D.rows)}</b> ulasan pemain game Genshin Impact berbahasa Indonesia yang diperoleh melalui scraping Google Play Store (google-play-scraper) dan preprocessing, menggunakan pelabelan IndoRoBERTa, pembobotan TF-IDF (1,2), SMOTE, serta uji McNemar exact.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button onClick={() => go('playground')} className="btn-ink">
                ✦ Uji Sentimen Live
              </button>
              <button onClick={() => go('compare')} className="btn-white">
                Lihat Komparasi <ArrowRight size={14} />
              </button>
            </div>

            {/* Overlapping Chibi Avatars + Authors */}
            <div className="mt-8 flex items-center gap-4">
              <button onClick={onOpenAuthors} className="flex -space-x-2.5" title="Lihat Tim Peneliti">
                {CHARACTERS.map((c) => (
                  <img
                    key={c.id}
                    src={assetUrl(c.img)}
                    alt={c.name}
                    className="h-11 w-11 rounded-full border-2 border-[#B58863] bg-white object-cover shadow-sm"
                  />
                ))}
              </button>
              <div>
                <p className="font-mono text-lg font-bold tracking-tight tabular-nums text-[#C86D2D]">
                  {num(D.rows)} Ulasan Pemain
                </p>
                <p className="text-xs font-medium text-[#6E533E]">
                  Hadi Priono, M. Ba&apos;asith Z., Ukhvi K. Salma, Noni F. Wardani
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive Chibi Character Sketchbook Card */}
          <div className="lg:col-span-6">
            <div className="fest-paper-board rounded-[30px] p-5">
              <div className="grid items-center gap-5 sm:grid-cols-12">
                <div className="relative sm:col-span-5">
                  <img
                    src={assetUrl(activeChar.img)}
                    alt={activeChar.name}
                    className="aspect-square w-full rounded-2xl border-2 border-[#D4B08A] bg-white object-cover shadow-sm"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full border border-[#E3BE5B] bg-[#FFF4C8]/95 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#B97817]">
                    {activeChar.rarity}
                  </span>
                </div>

                <div className="sm:col-span-7">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${activeChar.bg} ${activeChar.accent}`}>
                    {activeChar.element}
                  </span>
                  <h2 className="font-genshin mt-1.5 text-xl font-bold text-[#4A3423]">
                    {activeChar.name}
                  </h2>
                  <p className="text-xs font-bold text-[#C86D2D]">{activeChar.alias}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#6E533E]">
                    &ldquo;{activeChar.quote}&rdquo;
                  </p>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-[#E8D2B5] bg-white px-4 py-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C6E54]">{activeChar.statLabel}</p>
                      <p className="font-mono text-2xl font-bold text-[#4A3423]">{activeChar.statValue}</p>
                    </div>
                    <button
                      onClick={() => go(activeChar.page)}
                      className="btn-ink !px-3.5 !py-2 text-[11px]"
                    >
                      {activeChar.cta} →
                    </button>
                  </div>
                  <p className="mt-2 font-mono text-[11px] font-medium text-[#7B614C]">{activeChar.subStat}</p>
                </div>
              </div>

              {/* Chibi Character Switcher Strip */}
              <div className="mt-5 grid grid-cols-4 gap-2 border-t-2 border-dashed border-[#E6CEAE] pt-4">
                {CHARACTERS.map((c, idx) => {
                  const selected = idx === charIdx
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCharIdx(idx)}
                      className={`flex items-center gap-2 rounded-2xl border-2 p-1.5 text-left transition-all ${
                        selected
                          ? 'border-[#D9A73E] bg-[#FFF4C8] shadow-xs'
                          : 'border-[#E8D2B5] bg-white hover:border-[#C79F79]'
                      }`}
                    >
                      <img
                        src={assetUrl(c.img)}
                        alt={c.name}
                        className="h-9 w-9 shrink-0 rounded-xl object-cover"
                      />
                      <div className="hidden min-w-0 sm:block">
                        <p className="truncate text-[11px] font-bold text-[#4A3423]">{c.name.split(' ')[0]}</p>
                        <p className="truncate font-mono text-[10px] font-bold text-[#C86D2D]">{c.statValue}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BRIGHT METHOD RIBBON */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {['IndoRoBERTa', 'TF-IDF (1,2)', 'SMOTE', 'MultinomialNB', 'Cosine KNN', 'McNemar Exact'].map((m) => (
          <span
            key={m}
            className="rounded-full border-2 border-[#E4C9A8] bg-[#FFFDF8] px-4 py-1.5 text-xs font-bold text-[#8C562B] shadow-xs"
          >
            ✦ {m}
          </span>
        ))}
      </div>

      {/* 3. FOUR HOYOFEST CHIBI CHARACTER CARDS */}
      <section>
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border-2 border-[#E3BE5B] bg-[#FFF4C8] px-4 py-1 text-xs font-bold text-[#7A4B1B]">
            ✦ Karakter &amp; Modul Riset ✦
          </span>
          <h2 className="font-genshin text-wonderland mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Empat Pilar Petualangan Analisis Data
          </h2>
          <p className="mt-1.5 text-sm text-[#5B678A]">
            Klik kartu karakter Chibi di bawah untuk menjelajahi masing-masing modul analisis dan evaluasi model.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CHARACTERS.map((c) => (
            <div
              key={c.id}
              onClick={() => go(c.page)}
              className="group cursor-pointer overflow-hidden rounded-3xl border-[2.5px] border-[#C79F79] bg-[#FFFDF8] shadow-[0_8px_0_-3px_#E6CEAE] transition-all hover:-translate-y-1 hover:border-[#C86D2D]"
            >
              <div className="relative h-52 overflow-hidden bg-[#FFF5E0]">
                <img
                  src={assetUrl(c.img)}
                  alt={c.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 rounded-full border border-[#E3BE5B] bg-[#FFF4C8]/95 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#B97817]">
                  {c.rarity}
                </span>
              </div>
              <div className="p-4">
                <span className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${c.bg} ${c.accent}`}>
                  {c.element}
                </span>
                <h3 className="font-genshin mt-2 text-base font-bold text-[#4A3423]">{c.name}</h3>
                <p className="text-xs font-bold text-[#C86D2D]">{c.alias}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#7B614C]">
                  {c.quote}
                </p>
                <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-[#EDE0CC] pt-3 text-xs">
                  <span className="font-mono font-bold text-[#4A3423]">{c.statValue}</span>
                  <span className="font-bold text-[#C86D2D] group-hover:translate-x-0.5 transition-transform">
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
          <span className="chip-pos">✦ Naive Bayes vs KNN</span>
          <h2 className="font-genshin text-wonderland mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
            Mengapa Naive Bayes Unggul atas KNN?
          </h2>

          <div className="mt-5 space-y-3">
            {FINDINGS.map((f, idx) => {
              const open = openAcc === idx
              return (
                <div key={f.title} className="rounded-2xl border-2 border-[#E5CEB0] bg-[#FFFDF8] p-4">
                  <button
                    onClick={() => setOpenAcc(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left"
                  >
                    <span className="text-sm font-bold text-[#4A3423]">{f.title}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-[#C86D2D] transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[#7B614C]">{f.body}</p>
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
                <p className="font-genshin text-base font-bold text-[#C86D2D]">Perbandingan 4 Metrik Evaluasi (%)</p>
                <p className="text-xs text-[#7B614C]">Data uji stratified n = 1.595 ulasan</p>
              </div>
              <button onClick={() => go('compare')} className="btn-white !py-1.5 !px-3 text-xs">
                Detail →
              </button>
            </div>
            <div className="h-64 w-full rounded-2xl border-2 border-[#EFE0CA] bg-white p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} barGap={8} barCategoryGap="24%" margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  <Bar dataKey="NB" name="Naive Bayes" fill="#26A68A" radius={[8, 8, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="NB" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#117A63', fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="KNN" fill="#7C6CE6" radius={[8, 8, 0, 0]} maxBarSize={36}>
                    <LabelList dataKey="KNN" position="top" offset={5} formatter={(v) => num(v, 1)} style={{ fill: '#5B47C7', fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BIG STACKED NUMBERS + DONUT BOARD */}
      <section className="fest-paper-board rounded-[36px] p-7 sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C86D2D]">Korpus Ulasan Bersih</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#4A3423]">
                {num(D.rows)}
              </p>
              <p className="mt-1 text-xs text-[#7B614C]">
                Disaring dari 20.000 ulasan mentah Google Play Store (6.378 latih, 1.595 uji).
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#117A63]">Akurasi Multinomial Naive Bayes</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#4A3423]">
                {pct(ev.naive_bayes.accuracy)}
              </p>
              <p className="mt-1 text-xs text-[#7B614C]">
                Unggul +5,77 poin persentase dari KNN dengan signifikansi p &lt; 0,001.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#B93838]">Kasus Error Analysis Bersama</p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-tight text-[#4A3423]">
                {P.error_analysis.both_wrong}
              </p>
              <p className="mt-1 text-xs text-[#7B614C]">
                Ulasan uji yang salah diprediksi kedua model akibat sarkasme &amp; opini campuran.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border-2 border-[#E5CEB0] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-genshin text-base font-bold text-[#C86D2D]">Proporsi Label Sentimen (IndoRoBERTa)</p>
                  <p className="text-xs text-[#7B614C]">Kesepakatan rating 75,874% · κ = 0,528</p>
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
                    <div key={d.name} className="flex items-center justify-between border-b border-[#EFE0CA] pb-2.5 last:border-b-0">
                      <span className="inline-flex items-center gap-2.5 font-medium text-[#5A402C]">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-mono font-bold text-[#4A3423]">
                        {num(d.value)} <span className="font-normal text-[#8C6E54]">({d.pct})</span>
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
          <span className="chip-ink">✦ Catatan Akademik</span>
          <h2 className="font-genshin text-wonderland mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
            Catatan Metodologis, Keterbatasan &amp; Saran Riset
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5B678A]">
            Ringkasan pertanyaan kunci mengenai validitas data, kebocoran stopword informal, serta arah penelitian lanjutan.
          </p>
          <button onClick={() => go('explorer')} className="btn-ink mt-6">
            Telusuri 7.973 Ulasan <ArrowRight size={14} />
          </button>
        </div>

        <div className="space-y-3 lg:col-span-7">
          {FAQ_NOTES.map((item, idx) => {
            const open = openFaq === idx
            return (
              <div key={item.no} className="rounded-2xl border-2 border-[#E5CEB0] bg-[#FFFDF8] p-4">
                <button
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-start gap-4 text-left"
                >
                  <span className="font-mono text-xs font-bold text-[#C86D2D]">{item.no}</span>
                  <span className={`flex-1 text-sm font-bold ${open ? 'text-[#4A3423]' : 'text-[#6E533E]'}`}>
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`mt-0.5 shrink-0 text-[#C86D2D] transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 pl-9 text-xs leading-relaxed text-[#7B614C]">{item.a}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
