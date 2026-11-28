import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList,
} from 'recharts'
import { ArrowRight } from 'lucide-react'
import { Card, useChartTheme } from '../components/ui'
import { num, pct } from '../lib/format'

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
      {/* Lembar Judul & Abstrak Jurnal Ilmiah */}
      <article className="card fade-up border-t-4 border-t-slate-900 p-6 sm:p-8 dark:border-t-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs dark:border-slate-800">
          <span className="font-mono font-semibold uppercase tracking-wider text-[#1e4d8c] dark:text-blue-400">
            Artikel Penelitian · Klasifikasi Sentimen &amp; Penambangan Teks
          </span>
          <span className="font-mono text-slate-500 dark:text-slate-400">
            Korpus: Google Play Store ({P.meta.app_id})
          </span>
        </div>

        <h1 className="mt-5 font-serif text-2xl font-bold leading-snug tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl lg:text-[32px]">
          {P.meta.title}
        </h1>

        {/* Baris Penulis & Afiliasi */}
        <div className="mt-4 space-y-1 text-sm">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            {P.meta.authors.map((a, idx) => (
              <span key={a}>
                {a}<sup className="ml-0.5 font-mono text-[10px] text-[#1e4d8c] dark:text-blue-400">1</sup>
                {idx < P.meta.authors.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
          <p className="text-xs sm:text-[13px] italic text-slate-600 dark:text-slate-400">
            <sup className="mr-1 font-mono not-italic">1</sup>
            {P.meta.institution}
          </p>
        </div>

        {/* Abstrak Terstruktur */}
        <div className="mt-6 rounded border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/50">
          <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">
            Abstrak
          </p>
          <p className="text-[13px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 text-justify">
            <b>Tujuan:</b> Penelitian ini bertujuan membandingkan kinerja algoritma klasifikasi probabilistik{' '}
            <i>Multinomial Naive Bayes</i> (MNB) dan klasifikasi berbasis jarak <i>K-Nearest Neighbors</i> (KNN) dalam menganalisis sentimen ulasan berbahasa Indonesia dari pemain gim <i>Genshin Impact</i>.{' '}
            <b>Metode:</b> Dari 20.000 ulasan terbaru di Google Play Store, diperoleh <b>{num(summary.dataset.rows)}</b> ulasan bersih berpanjang &gt;10 kata setelah tahap pembersihan teks, normalisasi kamus kata tidak baku, penghapusan <i>stopword</i> Sastrawi dengan retensi kata negasi, <i>stemming</i>, dan penggabungan token negasi (<code>neg_</code>). Pelabelan dilakukan menggunakan model <i>IndoRoBERTa</i> (kesepakatan terhadap skor rating 75,874%; κ = 0,528) dengan pembagian data 80:20 berstrata (6.378 latih; 1.595 uji) serta optimasi <i>GridSearchCV</i> 5-<i>fold</i> pada representasi TF-IDF <i>n-gram</i> (1,2).{' '}
            <b>Hasil:</b> MNB (α = 0,5 dengan SMOTE) mencapai akurasi <b>82,45%</b> dan <i>F1-macro</i> <b>81,46%</b>, mengungguli KNN (<i>K</i> = 9, <i>cosine distance</i>, <i>distance weighting</i>) yang memperoleh akurasi <b>76,68%</b> dan <i>F1-macro</i> <b>74,34%</b>. Uji <i>McNemar Exact</i> menunjukkan perbedaan yang signifikan secara statistik (<i>b</i> = 177 vs. <i>c</i> = 85; <i>p</i> &lt; 0,001).
          </p>
          <p className="mt-3 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
            <b>Kata Kunci:</b> Analisis Sentimen; Genshin Impact; Multinomial Naive Bayes; K-Nearest Neighbors; IndoRoBERTa; TF-IDF; Uji McNemar.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button onClick={() => go('compare')} className="btn-primary">
            Tinjau Hasil &amp; Uji Statistik (§ 4) <ArrowRight size={14} />
          </button>
          <button onClick={() => go('playground')} className="btn-ghost">
            Buka Simulasi Inferensi Model (§ 6)
          </button>
          <button onClick={() => go('explorer')} className="btn-ghost">
            Telusuri Korpus &amp; 195 Galat (§ 5)
          </button>
        </div>
      </article>

      {/* Strip Indikator Statistik Utama */}
      <section className="card overflow-hidden">
        <div className="grid divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4 dark:divide-slate-800">
          {[
            {
              label: 'Ukuran Korpus Akhir (N)',
              val: num(P.funnel[3].value),
              meta: `Latih n = ${num(P.split.train)} · Uji n = ${num(P.split.test)}`,
              sub: 'Seleksi dari 20.000 ulasan mentah',
            },
            {
              label: 'Akurasi Uji — MNB',
              val: pct(ev.naive_bayes.accuracy),
              meta: `Δ = +${num(ev.delta.accuracy, 2)} poin persentase`,
              sub: `Pembanding KNN: ${pct(ev.knn.accuracy)}`,
              highlight: true,
            },
            {
              label: 'F1-Score Macro — MNB',
              val: pct(ev.naive_bayes.f1_macro),
              meta: `Δ = +${num(ev.delta.f1_macro, 2)} poin persentase`,
              sub: `Pembanding KNN: ${pct(ev.knn.f1_macro)}`,
              highlight: true,
            },
            {
              label: 'Uji Signifikansi McNemar',
              val: 'p < 0,001',
              meta: `b = ${P.mcnemar.nb_right_knn_wrong}, c = ${P.mcnemar.nb_wrong_knn_right} (α = 0,05)`,
              sub: 'Keputusan: Tolak H₀ (Signifikan)',
            },
          ].map((it) => (
            <div key={it.label} className="p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {it.label}
              </p>
              <p className={`mt-1.5 font-mono text-2xl font-bold tracking-tight ${it.highlight ? 'text-[#1e4d8c] dark:text-blue-400' : 'text-slate-900 dark:text-white'}`}>
                {it.val}
              </p>
              <p className="mt-1.5 font-mono text-xs font-medium text-teal-700 dark:text-teal-400">
                {it.meta}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{it.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gambar 1.1 & Ringkasan Temuan Empiris */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-7"
          code="Gambar 1.1"
          title="Perbandingan Metrik Evaluasi pada Himpunan Uji"
          subtitle={`Pengukuran macro-average pada n = ${num(ev.n_test)} sampel uji (%)`}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics}
                barGap={8}
                barCategoryGap="26%"
                margin={{ top: 24, right: 16, left: 0, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="2 2" stroke={t.grid} vertical={false} />
                <XAxis
                  dataKey="m"
                  tick={{ fill: t.axis, fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                  dy={5}
                />
                <YAxis
                  domain={[60, 90]}
                  width={44}
                  tick={{ fill: t.axis, fontSize: 11, fontFamily: '"JetBrains Mono", monospace' }}
                  axisLine={{ stroke: t.grid }}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip {...t.tooltip} formatter={(v) => pct(v)} />
                <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar dataKey="NB" name="Multinomial Naive Bayes" fill={t.nb} radius={[2, 2, 0, 0]} maxBarSize={40}>
                  <LabelList
                    dataKey="NB"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 600, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
                <Bar dataKey="KNN" name="K-Nearest Neighbors" fill={t.knn} radius={[2, 2, 0, 0]} maxBarSize={40}>
                  <LabelList
                    dataKey="KNN"
                    position="top"
                    offset={6}
                    formatter={(v) => num(v, 2)}
                    style={{ fill: t.label, fontSize: 11, fontWeight: 600, fontFamily: '"JetBrains Mono", monospace' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="fig-caption">
            <b>Gambar 1.1.</b> Komparasi skor <i>Accuracy</i>, <i>Precision</i>, <i>Recall</i>, dan <i>F1-Score</i> (<i>macro-average</i>) antara MNB dan KNN pada data uji (<i>n</i> = 1.595). Sumbu vertikal ditampilkan pada rentang 60%–90% untuk memperjelas disparitas performa antarkedua model.
          </p>
        </Card>

        <Card
          className="xl:col-span-5"
          code="Intisari"
          title="Temuan Empiris Utama"
          subtitle="Sintesis hasil pengujian kuantitatif dan observasi korpus"
        >
          <ol className="space-y-3 text-[13px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {[
              <>
                <b>Superioritas Konsisten MNB:</b> Konfigurasi MNB (α = 0,5; <i>n-gram</i> (1,2); SMOTE) melampaui KNN di keempat metrik evaluasi dengan margin akurasi +5,77 pp dan <i>F1-macro</i> +7,12 pp.
              </>,
              <>
                <b>Sensitivitas terhadap Kelas Minoritas:</b> Disparitas terbesar tercatat pada <i>Recall</i> kelas Positif (MNB 0,78 vs. KNN 0,61); tanpa SMOTE, KNN terdampak ketimpangan distribusi kelas (62% negatif : 38% positif).
              </>,
              <>
                <b>Validitas Statistik:</b> Pada 262 sampel uji yang menghasilkan keputusan berbeda (<i>discordant pairs</i>), MNB mengklasifikasikan 177 sampel secara tepat berbanding 85 pada KNN (<i>p</i> &lt; 0,001).
              </>,
              <>
                <b>Efisiensi Waktu Inferensi:</b> Waktu prediksi MNB tercatat 0,0705 detik, sekitar 7,55 kali lebih cepat dibandingkan KNN (0,5324 detik) yang bersifat <i>lazy learner</i>.
              </>,
              <>
                <b>Reliabilitas Pelabelan:</b> Model <i>IndoRoBERTa</i> menunjukkan koefisien kesepakatan <i>Cohen&apos;s Kappa</i> moderat (κ = 0,528) terhadap rating pengguna, mengungguli <i>Lexicon InSet</i> (κ = 0,307).
              </>,
            ].map((item, i) => (
              <li key={i} className="flex items-baseline gap-2.5 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0 dark:border-slate-800/70">
                <span className="shrink-0 font-mono text-xs font-bold text-[#1e4d8c] dark:text-blue-400">
                  [{i + 1}]
                </span>
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* Keterbatasan & Saran Riset Lanjutan */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card code="Diskusi A" title="Keterbatasan Penelitian" subtitle="Batasan metodologis yang perlu diperhatikan dalam interpretasi hasil">
          <ol className="list-decimal space-y-2 pl-4 text-[13px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <li>
              <i>Ground truth</i> sentimen diturunkan secara otomatis melalui <i>IndoRoBERTa</i> (tingkat kesesuaian rating 75,874%), belum melalui proses anotasi manual multi-anotator sehingga masih berpotensi mengandung <i>label noise</i>.
            </li>
            <li>
              Ruang kelas dibatasi menjadi klasifikasi biner; sebanyak 290 komentar berprobabilitas netral tertinggi direlokasi ke kelas dengan probabilitas <i>positif</i>/<i>negatif</i> dominan.
            </li>
            <li>
              Kamus <i>stopword</i> baku Sastrawi belum mencakup partikel percakapan daring seperti <code>nya</code>, <code>aja</code>, dan <code>kalau</code>, sehingga kata tersebut tetap muncul dalam distribusi frekuensi teratas.
            </li>
            <li>
              Representasi <i>bag-of-ngrams</i> TF-IDF memiliki keterbatasan dalam memodelkan ironi, sarkasme, dan klausa bersentimen kontradiktif (teridentifikasi pada 195 sampel yang gagal diprediksi kedua model).
            </li>
          </ol>
        </Card>

        <Card code="Diskusi B" title="Rekomendasi Penelitian Lanjutan" subtitle="Agenda pengembangan untuk penelitian berikutnya">
          <ol className="list-decimal space-y-2 pl-4 text-[13px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <li>
              Menyusun himpunan uji beranotasi manusia (<i>human-annotated gold standard</i>) dengan pengukuran kesepakatan antar-anotator untuk evaluasi yang lebih ketat.
            </li>
            <li>
              Memperluas leksikon normalisasi kata tidak baku serta daftar <i>stopword</i> spesifik domain komunitas gim daring berbahasa Indonesia.
            </li>
            <li>
              Membandingkan metode klasik dengan <i>fine-tuning</i> model <i>pretrained transformer</i> (seperti IndoBERT) secara <i>end-to-end</i>.
            </li>
            <li>
              Mengembangkan <i>Aspect-Based Sentiment Analysis</i> (ABSA) guna mengurai opini per dimensi permainan (mekanisme <i>gacha</i>, narasi/fitur <i>skip</i> dialog, kualitas visual, dan optimasi ukuran penyimpanan).
            </li>
          </ol>
        </Card>
      </div>
    </div>
  )
}
