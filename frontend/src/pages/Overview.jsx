import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
} from 'recharts'
import { ArrowRight, Users } from 'lucide-react'
import { Panel, KpiTile, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

export default function Overview({ summary, go, onOpenAuthors }) {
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
      {/* Header Riset Orisinal (Bersih, Minimalis, Berkarakter) */}
      <section className="box fade-in p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-nb">Penelitian Analisis Sentimen</span>
            <span className="badge-pos">Model Terbaik: Multinomial Naive Bayes (p &lt; 0,001)</span>
          </div>
          <span className="font-mono text-[11px] text-zinc-400">
            com.miHoYo.GenshinImpact
          </span>
        </div>

        <h1 className="mt-4 max-w-4xl text-2xl font-bold leading-snug tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
          {P.meta.title}
        </h1>

        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Studi komparasi performa <b>Multinomial Naive Bayes</b> dan <b>K-Nearest Neighbors (KNN)</b> pada{' '}
          <b>{num(summary.dataset.rows)}</b> ulasan pemain Genshin Impact berbahasa Indonesia di Google Play Store, menggunakan pelabelan IndoRoBERTa, optimasi GridSearchCV 5-Fold, dan uji signifikansi McNemar Exact.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {P.meta.authors.join(' · ')}
            </p>
            <p className="mt-0.5">{P.meta.institution}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => go('playground')} className="btn-primary">
              Uji Sentimen Live <ArrowRight size={14} />
            </button>
            <button onClick={() => go('compare')} className="btn-outline">
              Komparasi &amp; McNemar
            </button>
            <button onClick={onOpenAuthors} className="btn-outline">
              <Users size={14} /> Tim Peneliti
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Utama */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile
          label="Total Ulasan Bersih"
          value={num(P.funnel[3].value)}
          sub={`Latih ${num(P.split.train)} · Uji ${num(P.split.test)} (80:20)`}
        />
        <KpiTile
          label="Akurasi Naive Bayes"
          value={pct(ev.naive_bayes.accuracy)}
          delta={`+${num(ev.delta.accuracy, 2)}%`}
          sub={`Pembanding KNN: ${pct(ev.knn.accuracy)}`}
        />
        <KpiTile
          label="F1-Macro Naive Bayes"
          value={pct(ev.naive_bayes.f1_macro)}
          delta={`+${num(ev.delta.f1_macro, 2)}%`}
          sub={`Pembanding KNN: ${pct(ev.knn.f1_macro)}`}
        />
        <KpiTile
          label="Uji McNemar Exact"
          value="p < 0,001"
          sub={`b = ${P.mcnemar.nb_right_knn_wrong} vs c = ${P.mcnemar.nb_wrong_knn_right} (α = 0,05)`}
        />
      </div>

      {/* Grafik Komparasi & Temuan Utama */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Perbandingan Performa pada Data Uji"
          subtitle={`Evaluasi ${num(ev.n_test)} sampel uji · metrik macro-average (%)`}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics} barGap={8} barCategoryGap="24%" margin={{ top: 24, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
                <XAxis dataKey="m" tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={6} />
                <YAxis domain={[60, 90]} tick={{ fill: t.axis, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="Naive Bayes" fill={t.nb} radius={[4, 4, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="NB" position="top" offset={6} formatter={(v) => num(v, 1)} style={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                </Bar>
                <Bar dataKey="KNN" name="KNN" fill={t.knn} radius={[4, 4, 0, 0]} maxBarSize={40}>
                  <LabelList dataKey="KNN" position="top" offset={6} formatter={(v) => num(v, 1)} style={{ fill: t.label, fontSize: 11, fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-5"
          title="Temuan Utama Penelitian"
          subtitle="Ringkasan hasil pengujian kuantitatif"
        >
          <ol className="space-y-3 text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            {[
              <><b>Naive Bayes</b> (α = 0,5, n-gram (1,2), SMOTE) unggul di seluruh metrik dengan akurasi <b>82,45%</b> dan F1-macro <b>81,46%</b>.</>,
              <>Selisih terbesar pada <b>Recall Positif</b>: NB <b>0,78</b> vs KNN <b>0,61</b> karena KNN bias terhadap kelas mayoritas negatif.</>,
              <><b>Uji McNemar Exact</b> mencatat 177 vs 85 prediksi diskordan (<b>p &lt; 0,001</b>) → keunggulan signifikan secara statistik.</>,
              <>Inferensi NB <b>~7,55× lebih cepat</b> ({num(ev.naive_bayes.predict_sec, 4)} dtk vs {num(ev.knn.predict_sec, 4)} dtk).</>,
              <>Pelabelan <b>IndoRoBERTa</b> mencapai κ = 0,528 terhadap rating, melampaui Lexicon InSet (κ = 0,307).</>,
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      {/* Keterbatasan & Saran */}
      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Keterbatasan Penelitian" subtitle="Ruang lingkup & kendala metodologis">
          <ul className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            <li>• Label sentimen berasal dari IndoRoBERTa (kesepakatan rating 75,87%), bukan anotasi manual manusia sehingga berpotensi menyisakan <i>label noise</i>.</li>
            <li>• Klasifikasi dibatasi biner; 290 komentar netral dialihkan ke kelas probabilitas terbesar.</li>
            <li>• Masih terdapat kebocoran partikel informal (<code>nya</code>, <code>aja</code>, <code>kalau</code>) di luar stopword baku Sastrawi.</li>
            <li>• Representasi TF-IDF belum menangkap sarkasme dan sentimen campuran (195 sampel gagal di kedua model).</li>
          </ul>
        </Panel>

        <Panel title="Saran Riset Lanjutan" subtitle="Rekomendasi pengembangan selanjutnya">
          <ul className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            <li>• Penyusunan sampel uji beranotasi manual (<i>gold standard</i>) untuk validasi label objektif.</li>
            <li>• Perluasan kamus slang dan stopword khusus komunitas pemain gim Indonesia.</li>
            <li>• Eksplorasi <i>fine-tuning</i> model Transformer (IndoBERT) secara <i>end-to-end</i>.</li>
            <li>• Analisis sentimen berbasis aspek (ABSA) mencakup gacha, cerita/skip dialog, grafik, dan memori.</li>
          </ul>
        </Panel>
      </div>
    </div>
  )
}
