import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
} from 'recharts'
import {
  CheckCircle2, Sparkles, ChevronLeft, ChevronRight, ShieldCheck, Sliders, Award,
  Compass, ArrowRight, Users, AlertCircle, Rocket, MapPin,
} from 'lucide-react'
import { SemanticKpi, AdvisoryBox, SectionCard, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

const SCENES = [
  {
    name: ' Evaluasi Himpunan Uji (n = 1.595)',
    stat: 'MNB 82,45% vs KNN 76,68%',
    bg: 'from-[#07192F] via-[#0B3B66] to-[#026AA7]',
  },
  {
    name: 'Pelabelan IndoRoBERTa (N = 7.973)',
    stat: 'Negatif 62,0% • Positif 38,0%',
    bg: 'from-[#0B1C30] via-[#0E4A67] to-[#087E8B]',
  },
  {
    name: 'Uji Signifikansi McNemar Exact',
    stat: '177 vs 85 • p < 0,001 (Signifikan)',
    bg: 'from-[#091E36] via-[#133C6E] to-[#0369A1]',
  },
  {
    name: 'Optimasi GridSearchCV 5-Fold',
    stat: 'TF-IDF N-gram (1,2) + SMOTE',
    bg: 'from-[#0B1C30] via-[#08385E] to-[#0284C7]',
  },
]

export default function Overview({ summary, go, onOpenAuthors }) {
  const P = summary.paper
  const ev = P.evaluation
  const t = useChartTheme()
  const [sceneIdx, setSceneIdx] = useState(0)
  const scene = SCENES[sceneIdx]

  const metrics = [
    { m: 'Accuracy', NB: ev.naive_bayes.accuracy, KNN: ev.knn.accuracy },
    { m: 'Precision', NB: ev.naive_bayes.precision_macro, KNN: ev.knn.precision_macro },
    { m: 'Recall', NB: ev.naive_bayes.recall_macro, KNN: ev.knn.recall_macro },
    { m: 'F1-Macro', NB: ev.naive_bayes.f1_macro, KNN: ev.knn.f1_macro },
  ]

  return (
    <div>
      {/* Full-Bleed Immersive Hero Section (Exact BeachFinder Architecture) */}
      <section
        className={`relative flex min-h-[500px] flex-col justify-between overflow-hidden bg-gradient-to-br ${scene.bg} pb-12 pt-7 text-white transition-all duration-500 lg:min-h-[560px]`}
      >
        {/* Scenic Atmospheric Horizon Backdrop SVG */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="sunGlow" cx="72%" cy="28%" r="45%">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#0284C7" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0B1C30" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1440" height="600" fill="url(#sunGlow)" />
          <path
            d="M0,410 C320,340 560,450 900,380 C1150,330 1320,390 1440,360 L1440,600 L0,600 Z"
            fill="#0284C7"
            fillOpacity="0.28"
          />
          <path
            d="M0,470 C280,430 620,510 980,445 C1210,405 1350,450 1440,435 L1440,600 L0,600 Z"
            fill="#0B1C30"
            fillOpacity="0.55"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B1C30]/55 via-[#0B1C30]/35 to-[#0B1C30]/80" />

        {/* Top Institutional & Scene Pill Bar */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left Dark Glass Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1C30]/55 px-3.5 py-1.5 text-xs backdrop-blur-md">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-rose-600 text-[9px] font-extrabold text-white">
              UTI
            </span>
            <CheckCircle2 size={14} className="text-cyan-300" />
            <b className="font-bold text-white">{num(summary.dataset.rows)} Ulasan Nusantara</b>
            <span className="hidden text-white/70 sm:inline">• Google Play Store (Sort.NEWEST)</span>
          </div>

          {/* Right Dark Glass Pill with Carousel & AI Center Teknokrat Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#0B1C30]/55 py-1 pl-3 pr-1.5 text-xs backdrop-blur-md">
            <button
              onClick={() => setSceneIdx((i) => (i - 1 + SCENES.length) % SCENES.length)}
              className="text-white/75 hover:text-white"
              aria-label="Sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            <div className="flex items-center gap-1">
              {SCENES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSceneIdx(idx)}
                  aria-label={`Sorotan ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === sceneIdx ? 'w-5 bg-cyan-300' : 'w-1.5 bg-white/40'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => setSceneIdx((i) => (i + 1) % SCENES.length)}
              className="text-white/75 hover:text-white"
              aria-label="Berikutnya"
            >
              <ChevronRight size={14} />
            </button>
            <span className="hidden items-center gap-1 text-[11px] font-semibold text-white/90 sm:inline-flex">
              <MapPin size={12} className="text-rose-400" /> FTIK Informatika
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-ocean-navy">
              <span className="text-blue-700">AI</span>
              <span className="h-2.5 w-0.5 bg-amber-500" />
              <span>Teknokrat</span>
            </span>
          </div>
        </div>

        {/* Center Hero Headline & Quick Chips */}
        <div className="relative z-10 mx-auto my-8 max-w-4xl px-4 text-center">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0B1C30]/55 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <Sparkles size={13} className="text-cyan-300" />
              Studi Komparasi Algoritma • S1 Informatika
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0B1C30]/55 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <span className="text-cyan-200">{scene.name}</span>
              <span>•</span>
              <span className="font-bold text-amber-300">{scene.stat}</span>
            </span>
          </div>

          <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-[54px]">
            <span className="block text-white">Analisis Komparasi</span>
            <span className="block text-white">Naive Bayes &amp; KNN pada</span>
            <span className="block text-cyan-300">Sentimen Pemain Game</span>
            <span className="block text-amber-200">Genshin Impact</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            Eksplorasi hasil penelitian terhadap 7.973 ulasan pemain Indonesia di Google Play Store menggunakan pelabelan IndoRoBERTa, optimasi GridSearchCV 5-Fold, dan uji signifikansi McNemar Exact.
          </p>

          {/* Quick Chips Row ("Destinasi Pilihan" Style) */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-amber-300">
              <Sparkles size={13} /> Sorotan Riset:
            </span>
            {[
              { label: 'Komparasi Metrik', badge: '★ 82,45%', target: 'compare' },
              { label: 'Uji McNemar Exact', badge: '★ p < 0,001', target: 'compare' },
              { label: 'Bedah 195 Galat', badge: '★ Uji', target: 'explorer' },
              { label: 'Uji Sentimen Pintar', badge: '★ Live', target: 'playground' },
            ].map((q) => (
              <button
                key={q.label}
                onClick={() => go(q.target)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1C30]/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-[#0B1C30]/80"
              >
                <span>{q.label}</span>
                <span className="font-bold text-amber-300">{q.badge}</span>
                <ArrowRight size={12} className="text-cyan-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom 4-Column Frosted Glass Feature Strip */}
        <div className="relative z-10 mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 px-4 md:grid-cols-4">
          {[
            { icon: ShieldCheck, title: 'Label IndoRoBERTa', sub: 'Kesepakatan κ = 0,528', color: 'text-cyan-300' },
            { icon: Sliders, title: 'TF-IDF & SMOTE', sub: 'N-gram (1,2) • 5-Fold CV', color: 'text-sky-300' },
            { icon: Award, title: 'Akurasi MNB 82,45%', sub: 'Unggul +5,77% dari KNN', color: 'text-emerald-300' },
            { icon: Compass, title: 'McNemar p < 0,001', sub: '177 vs 85 diskordan', color: 'text-amber-300' },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-white/25 bg-white/15 p-3 text-center shadow-md backdrop-blur-md transition hover:bg-white/20"
            >
              <p className={`flex items-center justify-center gap-1.5 text-xs font-extrabold ${f.color}`}>
                <f.icon size={14} className="shrink-0" />
                <span className="truncate">{f.title}</span>
              </p>
              <p className="mt-1 text-[11px] text-white/85">{f.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* 4 Semantic Bordered KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SemanticKpi
            tone="emerald"
            label="Akurasi Naive Bayes"
            value={pct(ev.naive_bayes.accuracy)}
            sub={`Unggul +${num(ev.delta.accuracy, 2)}% dari KNN (${pct(ev.knn.accuracy)})`}
          />
          <SemanticKpi
            tone="sky"
            label="F1-Score Macro MNB"
            value={pct(ev.naive_bayes.f1_macro)}
            sub={`Unggul +${num(ev.delta.f1_macro, 2)}% dari KNN (${pct(ev.knn.f1_macro)})`}
          />
          <SemanticKpi
            tone="amber"
            label="Total Ulasan Bersih"
            value={num(P.funnel[3].value)}
            sub={`Data Latih ${num(P.split.train)} • Data Uji ${num(P.split.test)}`}
          />
          <SemanticKpi
            tone="orange"
            label="Uji McNemar Exact"
            value="p < 0,001"
            sub={`177 NB Benar vs 85 KNN Benar (α = 0,05)`}
          />
        </div>

        {/* SOP-Style Research Findings Advisory Banner */}
        <AdvisoryBox
          title="Intisari Temuan Penelitian (Program Studi Informatika, FTIK, Universitas Teknokrat Indonesia):"
          items={[
            <>
              <b>Multinomial Naive Bayes (α = 0,5, n-gram (1,2), SMOTE)</b> unggul konsisten di seluruh metrik evaluasi, terutama pada <b>Recall kelas Positif (0,78 vs KNN 0,61)</b>.
            </>,
            <>
              <b>Uji McNemar Exact</b> menghasilkan nilai <b>p &lt; 0,001</b> pada 262 pasangan prediksi berbeda, membuktikan keunggulan performa signifikan secara statistik.
            </>,
            <>
              <b>Efisiensi inferensi Naive Bayes ~7,55× lebih cepat</b> ({num(ev.naive_bayes.predict_sec, 4)} detik vs {num(ev.knn.predict_sec, 4)} detik pada KNN yang menghitung jarak cosine ke 6.378 data latih).
            </>,
          ]}
        />

        {/* Performance Chart + Authors Card */}
        <div className="grid gap-6 lg:grid-cols-12">
          <SectionCard
            className="lg:col-span-7"
            title="Perbandingan Performa pada Data Uji (1.595 Ulasan)"
            subtitle="Evaluasi empat metrik utama macro-average dalam satuan persen (%)"
            right={
              <button onClick={() => go('compare')} className="btn-soft !py-1.5 !px-3 text-xs">
                Detail Statistik <ArrowRight size={13} />
              </button>
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics}
                  barGap={8}
                  barCategoryGap="24%"
                  margin={{ top: 24, right: 12, left: -8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} dy={6} />
                  <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                  <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12, fontWeight: 700 }} />
                  <Bar dataKey="NB" name="Multinomial Naive Bayes" fill={t.nb} radius={[8, 8, 0, 0]} maxBarSize={42}>
                    <LabelList dataKey="NB" position="top" offset={6} formatter={(v) => pct(v, 1)} style={{ fill: t.label, fontSize: 11, fontWeight: 800 }} />
                  </Bar>
                  <Bar dataKey="KNN" name="K-Nearest Neighbors" fill={t.knn} radius={[8, 8, 0, 0]} maxBarSize={42}>
                    <LabelList dataKey="KNN" position="top" offset={6} formatter={(v) => pct(v, 1)} style={{ fill: t.label, fontSize: 11, fontWeight: 800 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            title="Tim Peneliti & Afiliasi Akademik"
            subtitle="Fakultas Teknik dan Ilmu Komputer, Universitas Teknokrat Indonesia"
            right={
              <button onClick={onOpenAuthors} className="chip-nb cursor-pointer">
                Info Lengkap
              </button>
            }
          >
            <div className="space-y-2.5">
              {P.meta.authors.map((a, idx) => (
                <div
                  key={a}
                  className="flex items-center justify-between gap-3 rounded-xl border border-ocean-outline/30 bg-surface-low/80 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-xs font-extrabold text-white">
                      {a.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ocean-navy">{a}</p>
                      <p className="text-[11px] font-medium text-ocean-muted">Program Studi S1 Informatika</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-brand-deep border border-ocean-outline/30">
                    Penulis {idx + 1}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-low p-3.5 text-xs">
              <span className="flex items-center gap-2 font-bold text-ocean-navy">
                <Users size={15} className="text-brand" /> Uji Coba Model Sekarang
              </span>
              <button onClick={() => go('playground')} className="btn-brand !py-1.5 !px-3.5 text-xs">
                Buka Playground →
              </button>
            </div>
          </SectionCard>
        </div>

        {/* Limitations & Future Research */}
        <div className="grid gap-6 md:grid-cols-2">
          <SectionCard
            title="Keterbatasan Penelitian"
            subtitle="Ruang lingkup dan batasan metodologis studi saat ini"
            right={<AlertCircle size={18} className="text-amber-500" />}
          >
            <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ocean-muted">
              <li>• Pelabelan dilakukan otomatis oleh model IndoRoBERTa (kesepakatan rating 75,87%), bukan anotasi manual manusia sehingga berpotensi menyisakan <i>label noise</i>.</li>
              <li>• Kelas netral tidak dimodelkan terpisah; 290 ulasan netral dialihkan ke kutub probabilitas terbesar.</li>
              <li>• Masih terdapat kebocoran partikel informal (<code>nya</code>, <code>aja</code>, <code>kalau</code>) di luar kamus stopword baku Sastrawi.</li>
              <li>• Vektor TF-IDF belum menangkap sarkasme dan sentimen campuran (tercermin pada 195 ulasan yang salah diprediksi kedua model).</li>
            </ul>
          </SectionCard>

          <SectionCard
            title="Saran Riset Lanjutan"
            subtitle="Rekomendasi pengembangan penelitian berikutnya"
            right={<Rocket size={18} className="text-brand" />}
          >
            <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-ocean-muted">
              <li>• Penyusunan himpunan uji beranotasi manual (<i>gold standard</i>) untuk validasi objektif.</li>
              <li>• Perluasan kamus normalisasi slang dan stopword khusus komunitas gamer Indonesia.</li>
              <li>• Eksplorasi <i>fine-tuning</i> model berbasis Transformer (IndoBERT) secara <i>end-to-end</i>.</li>
              <li>• Analisis sentimen berbasis aspek (ABSA) mencakup sistem gacha, cerita/skip dialog, grafik, dan ukuran memori.</li>
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
