import { useState } from 'react'
import {
  Download, Filter, Eraser, Tags, ShieldCheck, Split, Binary, SlidersHorizontal,
  ClipboardCheck, Sigma, Workflow, Settings2, ChevronRight, ChevronLeft, Layers,
} from 'lucide-react'
import { Card, PageHeader } from '../components/ui'
import { num, pct } from '../lib/format'

const STAGES = [
  {
    icon: Download,
    title: 'Scraping Data',
    short: 'Google Play Store',
    detail: 'Pengambilan ulasan aplikasi Genshin Impact berbahasa Indonesia menggunakan pustaka google-play-scraper.',
    config: [
      'App ID: com.miHoYo.GenshinImpact',
      'lang = "id", country = "id"',
      'sort = Sort.NEWEST, count = 200 / batch',
      'Target awal: 20.000 ulasan mentah',
    ],
  },
  {
    icon: Filter,
    title: 'Seleksi Data',
    short: 'Dedup & > 10 kata',
    detail: 'Menghapus baris ulasan kosong dan duplikat konten identik, lalu menyaring hanya ulasan informatif (> 10 kata).',
    config: [
      'dropna(subset=["content"])',
      'drop_duplicates(subset=["content"]) → 17.084 ulasan',
      'Filter panjang kata > 10 kata → 7.976 ulasan',
    ],
  },
  {
    icon: Eraser,
    title: 'Cleaning & Case Folding',
    short: 'Pembersihan Regex',
    detail: 'Menyeragamkan huruf menjadi huruf kecil, menghapus tautan URL, karakter non-alfabet, serta mereduksi huruf berulang.',
    config: [
      'Case folding: str.lower()',
      "Hapus URL: re.sub(r'http\\S+|www\\S+', ' ')",
      "Hapus simbol/angka: re.sub(r'[^a-z\\s]', ' ')",
      "Reduksi huruf berulang: re.sub(r'(.)\\1{2,}', r'\\1')",
      'Tokenizing berbasis spasi: str.split()',
    ],
  },
  {
    icon: Tags,
    title: 'Normalisasi Slang',
    short: 'Kamus kata baku',
    detail: 'Memetakan kata slang, singkatan, dan ejaan tidak baku khas ulasan pemain Indonesia ke padanan kata baku.',
    config: [
      'ga / gak / nggak / gk / tdk → tidak',
      'bgt / bngt / bgtt → banget',
      'ngelag / ngelek / lagging → lag',
      'gabisa → tidak bisa · gasuka → tidak suka',
      'rungkad → rugi · lemot → lambat',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Stopword, Stemming & Negasi',
    short: 'Sastrawi + neg_',
    detail: 'Menghapus stopword Sastrawi sambil mempertahankan kata negasi, melakukan stemming ber-cache, lalu mengikat kata negasi dengan kata setelahnya.',
    config: [
      'NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}',
      'STOPWORDS = Sastrawi − NEGASI',
      'Sastrawi Stemmer + dictionary cache',
      'Penanganan negasi: "tidak bagus" → "neg_bagus"',
      'Hapus 2 kosong + 1 duplikat pasca-normalisasi → 7.973 final',
    ],
  },
  {
    icon: Binary,
    title: 'Pelabelan Otomatis',
    short: 'IndoRoBERTa',
    detail: 'Pelabelan sentimen menggunakan model pretrained IndoRoBERTa yang divalidasi silang terhadap skor bintang dan Lexicon InSet.',
    config: [
      'Model: w11wo/indonesian-roberta-base-sentiment-classifier',
      'Aturan pengalihan 290 netral: p_pos ≥ p_neg → positif',
      'Distribusi: Negatif 4.945 (62,0%) · Positif 3.028 (38,0%)',
      "Validasi rating (7.324 ulasan): κ = 0,528 vs InSet κ = 0,307",
    ],
  },
  {
    icon: Split,
    title: 'Pembagian Data',
    short: '80:20 Stratified',
    detail: 'Membagi dataset bersih menjadi himpunan latih dan uji dengan menjaga proporsi kelas sentimen tetap seimbang.',
    config: [
      'train_test_split(test_size=0.20, random_state=42, stratify=y)',
      'Data Latih (80%): 6.378 ulasan',
      'Data Uji (20%): 1.595 ulasan (989 negatif, 606 positif)',
    ],
  },
  {
    icon: Settings2,
    title: 'TF-IDF & SMOTE',
    short: 'Vektorisasi fitur',
    detail: 'Pembobotan fitur kata menggunakan TF-IDF unigram-bigram serta pengujian oversampling SMOTE di dalam imblearn Pipeline.',
    config: [
      'TfidfVectorizer(min_df=2, ngram_range=(1, 2))',
      'Opsi penyeimbang: passthrough vs SMOTE(random_state=42)',
      'imblearn.pipeline.Pipeline mencegah data leakage antar fold',
    ],
  },
  {
    icon: SlidersHorizontal,
    title: 'Optimasi GridSearchCV',
    short: '5-Fold Stratified',
    detail: 'Pencarian kombinasi hyperparameter terbaik untuk kedua algoritma menggunakan validasi silang 5-fold dengan metrik F1-macro.',
    config: [
      'Naive Bayes: alpha ∈ {0.01, 0.1, 0.5, 1.0} → terbaik α = 0,5 + SMOTE',
      'KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance}',
      'KNN terbaik: k = 9, weights = distance, cosine, brute (tanpa SMOTE)',
      'Metrik seleksi: scoring = "f1_macro"',
    ],
  },
  {
    icon: ClipboardCheck,
    title: 'Evaluasi & Uji McNemar',
    short: 'Metrik & Signifikansi',
    detail: 'Pengukuran performa akhir pada 1.595 data uji, pengujian signifikansi statistik McNemar Exact, dan bedah 195 kesalahan bersama.',
    config: [
      'Accuracy, Precision, Recall, F1-Score Macro & Confusion Matrix',
      'Uji McNemar Exact: binomtest(min(b, c), b + c, 0.5)',
      'Hasil: b = 177, c = 85, p < 0,001 (α = 0,05 → Signifikan)',
      'Error Analysis: 195 ulasan salah diprediksi kedua model',
    ],
  },
]

export default function Methodology({ summary }) {
  const P = summary.paper
  const [active, setActive] = useState(0)
  const S = STAGES[active]
  const funnel = P.funnel
  const max = funnel[0].value
  const g = P.gridsearch

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="02 · Metodologi"
        title="Metodologi & Pipeline Penelitian"
        desc="Rangkaian 10 tahap eksperimen mulai dari akuisisi ulasan Google Play Store hingga pengujian signifikansi statistik. Klik salah satu tahap untuk meninjau spesifikasi teknisnya."
      />

      {/* 10-Stage Interactive Grid */}
      <Card
        title="Diagram Alur 10 Tahap Penelitian"
        subtitle="Klik kartu tahap untuk menampilkan detail konfigurasi di panel bawah"
        icon={Workflow}
        action={
          <span className="chip-nb">
            Tahap Aktif: {active + 1} / {STAGES.length}
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {STAGES.map((s, i) => {
            const on = i === active
            return (
              <button
                key={s.title}
                onClick={() => setActive(i)}
                className={`group relative flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition-all ${
                  on
                    ? 'border-indigo-500 bg-indigo-50/80 shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15'
                    : 'border-slate-200/90 bg-white hover:border-indigo-300 hover:bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                      on
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                        : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <s.icon size={17} />
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      on
                        ? 'bg-indigo-600/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-300'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{s.short}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected Stage Detail Drawer */}
        <div
          key={active}
          className="fade-up mt-5 grid gap-6 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-800/40 lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Tahap {String(active + 1).padStart(2, '0')} dari {STAGES.length}
              </span>
              <h4 className="mt-1.5 flex items-center gap-2.5 text-lg font-extrabold text-slate-900 dark:text-white">
                <S.icon size={20} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span>{S.title}</span>
              </h4>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {S.detail}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 pt-2">
              <button
                className="btn-ghost !px-3.5 !py-1.5 text-xs"
                disabled={active === 0}
                onClick={() => setActive(active - 1)}
              >
                <ChevronLeft size={15} /> Sebelumnya
              </button>
              <button
                className="btn-primary !px-3.5 !py-1.5 text-xs"
                disabled={active === STAGES.length - 1}
                onClick={() => setActive(active + 1)}
              >
                Berikutnya <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Parameter & Spesifikasi Teknis
            </p>
            <ul className="space-y-2">
              {S.config.map((c) => (
                <li
                  key={c}
                  className="break-words rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-700 [overflow-wrap:anywhere] dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Funnel & Hyperparameters */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Clean Stepped Funnel without text clipping */}
        <Card
          className="xl:col-span-7"
          title="Data Filtering Funnel"
          subtitle="Penyaringan bertahap dari 20.000 ulasan mentah menjadi 7.973 ulasan bersih"
          icon={Filter}
        >
          <div className="space-y-4">
            {funnel.map((f, i) => {
              const ratio = (f.value / max) * 100
              const prev = i > 0 ? funnel[i - 1].value : null
              const diff = prev ? prev - f.value : 0
              return (
                <div
                  key={f.stage}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-indigo-600/10 text-xs font-extrabold tabular-nums text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                        {i + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {f.stage}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 tabular-nums">
                      {diff > 0 && (
                        <span className="chip-neg !px-2 !py-0.5 text-[11px]">
                          −{num(diff)} tereliminasi
                        </span>
                      )}
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        {num(f.value)}
                      </span>
                      <span className="text-xs font-medium text-slate-400">
                        ({pct(ratio, 1)})
                      </span>
                    </div>
                  </div>

                  {/* Proportional Visual Bar */}
                  <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-500"
                      style={{ width: `${Math.max(8, ratio)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{f.note}</p>
                </div>
              )
            })}

            {/* Stratified 80:20 Split Visual */}
            <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/40 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  <Layers size={14} /> Pembagian Data Stratified (80 : 20 · random_state = 42)
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  Total: {num(P.split.train + P.split.test)} ulasan
                </span>
              </div>

              <div className="mb-3 flex h-3 w-full overflow-hidden rounded-full">
                <div className="bg-indigo-600" style={{ width: '80%' }} title="Data Latih 80%" />
                <div className="bg-amber-500" style={{ width: '20%' }} title="Data Uji 20%" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-indigo-200/80 bg-white p-3.5 dark:border-indigo-500/30 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">Data Latih (80%)</span>
                    <span className="chip-nb !px-2 !py-0.5 text-[10px]">Training + 5-Fold CV</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {num(P.split.train)} <span className="text-xs font-medium text-slate-500">ulasan</span>
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200/80 bg-white p-3.5 dark:border-amber-500/30 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-300">Data Uji (20%)</span>
                    <span className="chip-knn !px-2 !py-0.5 text-[10px]">Evaluasi Akhir</span>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {num(P.split.test)} <span className="text-xs font-medium text-slate-500">ulasan</span>
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-rose-600 dark:text-rose-400">{num(P.split.test_negatif)} negatif</span>
                    {' · '}
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{num(P.split.test_positif)} positif</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* GridSearchCV Hyperparameter Table */}
        <Card
          className="xl:col-span-5"
          title="Konfigurasi Terbaik GridSearchCV"
          subtitle={`Validasi silang ${g.cv} · optimasi ${g.scoring}`}
          icon={Sigma}
        >
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full min-w-[360px] text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="th">Hyperparameter</th>
                  <th className="th text-indigo-600 dark:text-indigo-400">Naive Bayes</th>
                  <th className="th text-amber-600 dark:text-amber-400">KNN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {[
                  ['N-gram TF-IDF', g.naive_bayes.ngram, g.knn.ngram],
                  ['Min. DF', '2', '2'],
                  ['SMOTE', g.naive_bayes.smote, g.knn.smote],
                  ['Alpha (α)', num(g.naive_bayes.alpha, 1), '—'],
                  ['Tetangga (K)', '—', g.knn.k],
                  ['Pembobotan', '—', g.knn.weights],
                  ['Metrik / Algoritma', '—', `${g.knn.metric} / ${g.knn.algorithm}`],
                  ['CV F1-Macro', num(g.naive_bayes.cv_f1, 4), num(g.knn.cv_f1, 4)],
                  ['Std. Deviasi CV', `±${num(g.naive_bayes.cv_std, 4)}`, `±${num(g.knn.cv_std, 4)}`],
                ].map(([k, a, b]) => {
                  const highlight = k === 'CV F1-Macro'
                  return (
                    <tr key={k} className={highlight ? 'bg-indigo-50/50 dark:bg-indigo-500/10' : ''}>
                      <td className="td font-medium text-slate-600 dark:text-slate-400">{k}</td>
                      <td className={`td font-bold ${highlight ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'}`}>
                        {a}
                      </td>
                      <td className={`td font-bold ${highlight ? 'text-amber-700 dark:text-amber-300' : 'text-slate-800 dark:text-slate-200'}`}>
                        {b}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <div>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Ruang Pencarian Naive Bayes (16 kandidat):</span>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                ngram_range [{g.naive_bayes.grid.ngram_range.join(', ')}] × SMOTE [off, on] × alpha [{g.naive_bayes.grid.alpha.join(', ')}]
              </p>
            </div>
            <div className="border-t border-slate-200/70 pt-2 dark:border-slate-700/70">
              <span className="font-bold text-amber-600 dark:text-amber-400">Ruang Pencarian KNN (32 kandidat):</span>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                ngram_range [{g.knn.grid.ngram_range.join(', ')}] × SMOTE [off, on] × k [{g.knn.grid.n_neighbors.join(', ')}] × weights [{g.knn.grid.weights.join(', ')}]
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
