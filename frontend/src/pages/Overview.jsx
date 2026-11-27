import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
} from 'recharts'
import {
  Award, Database, Target, Sigma, FlaskConical, Users, Building2, Lightbulb, AlertCircle, Rocket, ArrowRight, TrendingUp, CheckCircle2,
} from 'lucide-react'
import { Card, useChartTheme } from '../components/ui'
import { num, pct, COLORS } from '../lib/format'

function Kpi({ icon: Icon, label, value, delta, hint, tone = 'indigo' }) {
  const tones = {
    indigo: {
      bar: 'bg-indigo-600',
      icon: 'from-indigo-600 to-blue-500 shadow-indigo-500/25',
    },
    emerald: {
      bar: 'bg-emerald-500',
      icon: 'from-emerald-500 to-teal-500 shadow-emerald-500/25',
    },
    violet: {
      bar: 'bg-violet-600',
      icon: 'from-violet-600 to-purple-500 shadow-violet-500/25',
    },
    slate: {
      bar: 'bg-slate-600',
      icon: 'from-slate-700 to-slate-500 shadow-slate-500/25',
    },
  }
  const st = tones[tone]
  return (
    <div className="card fade-up relative flex flex-col justify-between overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-1 ${st.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-[26px]">
            {value}
          </p>
        </div>
        <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${st.icon}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-800/80">
        {delta && (
          <span className="chip-pos !px-2 !py-0.5 text-[11px]">
            <TrendingUp size={11} /> {delta}
          </span>
        )}
        <span className="font-medium text-slate-500 dark:text-slate-400">{hint}</span>
      </div>
    </div>
  )
}

export default function Overview({ summary, go }) {
  const P = summary.paper
  const ev = P.evaluation
  const t = useChartTheme()
  const metrics = [
    { m: 'Accuracy', NB: ev.naive_bayes.accuracy, KNN: ev.knn.accuracy },
    { m: 'Precision', NB: ev.naive_bayes.precision_macro, KNN: ev.knn.precision_macro },
    { m: 'Recall', NB: ev.naive_bayes.recall_macro, KNN: ev.knn.recall_macro },
    { m: 'F1-Macro', NB: ev.naive_bayes.f1_macro, KNN: ev.knn.f1_macro },
  ]

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-700 to-blue-700 p-6 text-white shadow-xl shadow-indigo-900/15 sm:p-8 lg:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative space-y-6">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-inset ring-white/25">
              <FlaskConical size={13} className="shrink-0" /> Artikel Penelitian · Analisis Sentimen
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-50 ring-1 ring-inset ring-emerald-300/40">
              <Award size={13} className="shrink-0" />
              <span>Model Terbaik: Multinomial Naive Bayes (Signifikan p &lt; 0,001)</span>
            </span>
          </div>

          {/* Title & Abstract */}
          <div className="max-w-4xl space-y-3">
            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              {P.meta.title}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-indigo-100/95 sm:text-base">
              Studi komparasi algoritma <b>Multinomial Naive Bayes</b> dan <b>K-Nearest Neighbors (KNN)</b> pada{' '}
              <b>{num(summary.dataset.rows)}</b> ulasan pemain Genshin Impact berbahasa Indonesia di Google Play Store,
              menggunakan pelabelan otomatis IndoRoBERTa, optimasi GridSearchCV 5-Fold Stratified, serta pengujian signifikansi McNemar Exact.
            </p>
          </div>

          {/* Authors & CTAs */}
          <div className="grid gap-4 pt-1 xl:grid-cols-[1fr_auto] xl:items-center">
            <div className="rounded-2xl bg-slate-950/25 p-4 ring-1 ring-inset ring-white/15 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-indigo-200">
                <Users size={14} /> Tim Peneliti
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {P.meta.authors.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-2 rounded-full bg-white/12 py-1 pl-1.5 pr-3 text-xs font-semibold text-white ring-1 ring-inset ring-white/15 sm:text-sm"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[10px] font-extrabold text-indigo-700">
                      {a.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </span>
                    <span>{a}</span>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex items-start gap-2 border-t border-white/10 pt-2.5 text-xs text-indigo-100 sm:text-sm">
                <Building2 size={15} className="mt-0.5 shrink-0 text-indigo-200" />
                <span>{P.meta.institution}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 xl:flex-col xl:justify-center">
              <button
                onClick={() => go('playground')}
                className="btn flex-1 bg-white text-indigo-800 shadow-lg shadow-slate-950/20 hover:bg-indigo-50 xl:flex-none"
              >
                Uji Coba Model Live <ArrowRight size={16} />
              </button>
              <button
                onClick={() => go('compare')}
                className="btn flex-1 bg-white/10 text-white ring-1 ring-inset ring-white/30 hover:bg-white/20 xl:flex-none"
              >
                Detail Komparasi Statistik
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={Database}
          label="Total Ulasan Bersih"
          value={num(P.funnel[3].value)}
          hint={`Latih ${num(P.split.train)} · Uji ${num(P.split.test)}`}
          tone="slate"
        />
        <Kpi
          icon={Target}
          label="Akurasi Naive Bayes"
          value={pct(ev.naive_bayes.accuracy)}
          delta={`+${num(ev.delta.accuracy, 2)}%`}
          hint={`vs KNN ${pct(ev.knn.accuracy)}`}
          tone="indigo"
        />
        <Kpi
          icon={Award}
          label="F1-Macro Naive Bayes"
          value={pct(ev.naive_bayes.f1_macro)}
          delta={`+${num(ev.delta.f1_macro, 2)}%`}
          hint={`vs KNN ${pct(ev.knn.f1_macro)}`}
          tone="emerald"
        />
        <Kpi
          icon={Sigma}
          label="Uji McNemar Exact"
          value="p < 0,001"
          hint={`b=${P.mcnemar.nb_right_knn_wrong} vs c=${P.mcnemar.nb_wrong_knn_right} (α=0,05)`}
          tone="violet"
        />
      </div>

      {/* Main Chart & Key Findings */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-7"
          title="Perbandingan Performa pada Data Uji"
          subtitle={`Evaluasi ${num(ev.n_test)} ulasan uji · metrik macro-average (%)`}
          icon={TrendingUp}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics}
                barGap={8}
                barCategoryGap="24%"
                margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="m"
                  tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  domain={[60, 90]}
                  width={42}
                  tick={{ fill: t.axis, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={COLORS.nb} radius={[6, 6, 0, 0]} maxBarSize={44}>
                  <LabelList
                    dataKey="NB"
                    position="top"
                    offset={6}
                    formatter={(v) => `${num(v, 1)}%`}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={COLORS.knn} radius={[6, 6, 0, 0]} maxBarSize={44}>
                  <LabelList
                    dataKey="KNN"
                    position="top"
                    offset={6}
                    formatter={(v) => `${num(v, 1)}%`}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 700 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="xl:col-span-5" title="Temuan Utama Penelitian" subtitle="Intisari hasil eksperimen & evaluasi" icon={Lightbulb}>
          <ul className="space-y-3 text-sm leading-relaxed">
            {[
              <>
                <b>Naive Bayes</b> (α = 0,5, n-gram (1,2), SMOTE) unggul konsisten di seluruh metrik dengan akurasi{' '}
                <b>{pct(ev.naive_bayes.accuracy)}</b> dan F1-macro <b>{pct(ev.naive_bayes.f1_macro)}</b>.
              </>,
              <>
                Selisih paling mencolok terlihat pada <b>Recall Positif</b>: NB mencapai <b>0,78</b> sedangkan KNN hanya{' '}
                <b>0,61</b> akibat bias ke kelas mayoritas (negatif).
              </>,
              <>
                <b>Uji McNemar Exact</b> mencatat 177 vs 85 prediksi diskordan (<b>p &lt; 0,001</b>), membuktikan keunggulan NB signifikan secara statistik.
              </>,
              <>
                Waktu inferensi NB <b>~7,5× lebih cepat</b> ({num(ev.naive_bayes.predict_sec, 4)} dtk vs {num(ev.knn.predict_sec, 4)} dtk) karena KNN harus menghitung jarak cosine ke 6.378 vektor latih.
              </>,
              <>
                Pelabelan <b>IndoRoBERTa</b> selaras lebih baik dengan rating bintang (κ = 0,528) dibandingkan Lexicon InSet (κ = 0,307).
              </>,
            ].map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl bg-slate-50/80 p-3 dark:bg-slate-800/40"
              >
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">
                  {i + 1}
                </span>
                <span className="min-w-0 text-slate-700 dark:text-slate-300">{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Limitations & Future Work */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Keterbatasan Penelitian" subtitle="Ruang lingkup & kendala metodologis" icon={AlertCircle}>
          <ul className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {[
              <>Label sentimen dihasilkan otomatis oleh model IndoRoBERTa (kesepakatan rating 75,87%), bukan anotasi manual manusia sehingga berpotensi menyisakan <i>label noise</i>.</>,
              <>Skema klasifikasi dibatasi biner; sebanyak 290 ulasan berprobabilitas netral tertinggi dialihkan ke kutub positif/negatif terdekat.</>,
              <>Masih ditemukan kebocoran kata tidak baku/informal (seperti <code>nya</code>, <code>aja</code>, <code>kalau</code>) yang lolos dari daftar stopword Sastrawi standar.</>,
              <>Representasi TF-IDF belum mampu menangkap sarkasme, ironi, dan sentimen campuran (tercermin pada 195 ulasan yang gagal diprediksi kedua model).</>,
              <>Cakupan dataset terbatas pada ulasan berbahasa Indonesia di Google Play Store dalam rentang ulasan terbaru.</>,
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Saran Riset Lanjutan" subtitle="Arah pengembangan studi berikutnya" icon={Rocket}>
          <ul className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {[
              <>Melibatkan anotator manusia pada sampel uji sebagai <i>gold standard</i> untuk memvalidasi kualitas pelabelan secara objektif.</>,
              <>Memperluas kamus normalisasi slang dan stopword khusus istilah komunitas pemain gim (seperti istilah gacha, pity, dan singkatan lokal).</>,
              <>Mengeksplorasi <i>fine-tuning</i> arsitektur Transformer (IndoBERT / IndoRoBERTa end-to-end) maupun representasi <i>contextual embedding</i>.</>,
              <>Menerapkan <i>Aspect-Based Sentiment Analysis</i> (ABSA) untuk memisahkan sentimen per aspek: sistem gacha, alur cerita/skip dialog, grafik, performa, dan ukuran memori.</>,
              <>Memodelkan klasifikasi tiga kelas (Positif, Netral, Negatif) serta menggabungkan sumber data lintas platform (App Store, forum komunitas).</>,
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
