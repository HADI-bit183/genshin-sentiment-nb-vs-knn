import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SubBar, ColorDot } from '../components/ui'
import { num, COLORS } from '../lib/format'

const STAGES = [
  {
    title: 'Scraping Google Play',
    short: 'Akuisisi data',
    detail: 'Pengambilan ulasan aplikasi Genshin Impact berbahasa Indonesia menggunakan google-play-scraper.',
    config: ['App ID: com.miHoYo.GenshinImpact', 'lang = id, country = id', 'sort = Sort.NEWEST (200/batch)', 'Target awal: 20.000 ulasan mentah'],
  },
  {
    title: 'Seleksi & Deduplikasi',
    short: 'Filter > 10 kata',
    detail: 'Menghapus ulasan kosong dan duplikat konten identik, lalu menyaring ulasan dengan panjang lebih dari 10 kata.',
    config: ['dropna(subset=["content"])', 'drop_duplicates(content) → 17.084', 'Filter panjang > 10 kata → 7.976'],
  },
  {
    title: 'Cleaning & Case Folding',
    short: 'Pembersihan regex',
    detail: 'Mengubah seluruh huruf menjadi huruf kecil, menghapus tautan URL, simbol/angka, serta mereduksi huruf berulang.',
    config: ['Case folding: str.lower()', "Hapus URL: http\\S+|www\\S+", "Hapus non-huruf: [^a-z\\s]", "Reduksi huruf berulang: (.)\\1{2,} → \\1"],
  },
  {
    title: 'Normalisasi Slang',
    short: 'Kamus kata baku',
    detail: 'Mengonversi singkatan dan bahasa pergaulan pemain Indonesia ke bentuk baku sebelum proses stemming.',
    config: ['ga/gak/nggak/gk/tdk → tidak', 'bgt/bngt/bgtt → banget', 'ngelag/lagging → lag', 'gabisa → tidak bisa · rungkad → rugi'],
  },
  {
    title: 'Stopword, Stemming & Negasi',
    short: 'Sastrawi + neg_',
    detail: 'Menghapus stopword Sastrawi sambil mempertahankan kata negasi, stemming ber-cache, lalu menggabungkan negasi dengan kata berikutnya.',
    config: ['NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}', 'STOPWORDS = Sastrawi − NEGASI', 'Penanganan negasi: tidak bagus → neg_bagus', 'Hasil akhir bersih: 7.973 ulasan'],
  },
  {
    title: 'Pelabelan IndoRoBERTa',
    short: 'Label sentimen',
    detail: 'Pelabelan otomatis menggunakan IndoRoBERTa yang divalidasi terhadap skor rating bintang dan dibandingkan dengan Lexicon InSet.',
    config: ['w11wo/indonesian-roberta-base-sentiment-classifier', '290 komentar netral dialihkan (p_pos ≥ p_neg)', 'Negatif: 4.945 (62%) · Positif: 3.028 (38%)', "Validasi rating: κ = 0,528 (vs InSet 0,307)"],
  },
  {
    title: 'Split Data Stratified',
    short: 'Rasio 80 : 20',
    detail: 'Pembagian korpus menjadi data latih dan data uji secara berstrata untuk menjaga proporsi kelas.',
    config: ['train_test_split(test_size=0.2, random_state=42, stratify=y)', 'Data latih: 6.378 ulasan', 'Data uji: 1.595 ulasan (989 neg, 606 pos)'],
  },
  {
    title: 'TF-IDF & SMOTE',
    short: 'Vektorisasi fitur',
    detail: 'Representasi teks unigram-bigram dengan TF-IDF serta pengujian oversampling SMOTE di dalam pipeline.',
    config: ['TfidfVectorizer(min_df=2, ngram_range=(1, 2))', 'Opsi SMOTE(random_state=42) hanya pada fold latih', 'imblearn.pipeline.Pipeline mencegah data leakage'],
  },
  {
    title: 'Tuning GridSearchCV',
    short: '5-Fold Stratified',
    detail: 'Pencarian kombinasi hyperparameter terbaik untuk Naive Bayes dan KNN menggunakan metrik F1-macro.',
    config: ['NB: alpha ∈ {0.01, 0.1, 0.5, 1.0} → α = 0,5 + SMOTE', 'KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance}', 'KNN terbaik: k = 9, distance, cosine, brute'],
  },
  {
    title: 'Evaluasi & Uji McNemar',
    short: 'Signifikansi statistik',
    detail: 'Pengukuran performa pada 1.595 data uji, uji signifikansi McNemar Exact, dan analisis 195 kesalahan bersama.',
    config: ['Accuracy, Precision, Recall, F1 Macro & Confusion Matrix', 'McNemar Exact: b = 177 vs c = 85 (p < 0,001)', 'Error analysis: 195 ulasan gagal di kedua model'],
  },
]

export default function Methodology({ summary }) {
  const P = summary.paper
  const [tab, setTab] = useState('pipeline')
  const [active, setActive] = useState(0)
  const S = STAGES[active]
  const g = P.gridsearch

  const funnelColors = [COLORS.neg, COLORS.knn, COLORS.navy, COLORS.pos]

  return (
    <div className="space-y-5">
      <SubBar
        tabs={[
          ['pipeline', 'Alur 10 Tahap'],
          ['funnel', 'Funnel & Hyperparameter'],
        ]}
        active={tab}
        onChange={setTab}
        right="Stratified 80:20 · 5-Fold Cross Validation"
      />

      {tab === 'pipeline' && (
        <div className="panel panel-pad fade-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="panel-title">Alur tahapan penelitian</h3>
            <span className="text-xs text-[#9ca3af]">Klik tahap 1–10 untuk melihat parameter</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {STAGES.map((s, i) => {
              const on = i === active
              return (
                <button
                  key={s.title}
                  onClick={() => setActive(i)}
                  className={`rounded-md border p-3 text-left transition-colors ${
                    on
                      ? 'border-[#2b50aa] bg-[#f4f7fe] dark:border-blue-400 dark:bg-blue-500/10'
                      : 'border-[#eceef2] bg-white hover:bg-[#fafbfc] dark:border-slate-800 dark:bg-transparent dark:hover:bg-slate-800/40'
                  }`}
                >
                  <span className={`text-[11px] font-medium tabular-nums ${on ? 'text-[#2b50aa] dark:text-blue-400' : 'text-[#9ca3af]'}`}>
                    Tahap {i + 1}
                  </span>
                  <p className="mt-1 text-xs font-semibold leading-snug text-[#111827] dark:text-white">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6b7280] dark:text-slate-400">{s.short}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-6 grid gap-6 border-t border-[#eceef2] pt-6 lg:grid-cols-2 dark:border-slate-800">
            <div className="flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#2b50aa] dark:text-blue-400">
                  Tahap {active + 1} dari {STAGES.length}
                </p>
                <h4 className="mt-1 text-lg font-semibold text-[#111827] dark:text-white">
                  {S.title}
                </h4>
                <p className="mt-2 text-[13px] leading-relaxed text-[#4b5563] dark:text-slate-300">
                  {S.detail}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2">
                <button className="btn-ghost !py-1.5" disabled={active === 0} onClick={() => setActive(active - 1)}>
                  <ChevronLeft size={14} /> Sebelumnya
                </button>
                <button className="btn-primary !py-1.5" disabled={active === STAGES.length - 1} onClick={() => setActive(active + 1)}>
                  Berikutnya <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-xs font-medium text-[#6b7280] dark:text-slate-400">
                Spesifikasi &amp; konfigurasi teknis
              </p>
              <div className="divide-y divide-[#eceef2] rounded-md border border-[#eceef2] dark:divide-slate-800 dark:border-slate-800">
                {S.config.map((c) => (
                  <div
                    key={c}
                    className="break-words px-3.5 py-2.5 font-mono text-xs text-[#374151] [overflow-wrap:anywhere] dark:text-slate-300"
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Funnel & GridSearchCV Unified 2-Column Panel */}
      <div className="panel fade-up grid divide-y divide-[#eceef2] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
        {/* Left: Data Filtering Funnel */}
        <div className="p-6 sm:p-7">
          <h3 className="panel-title">Funnel penyaringan data</h3>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="metric-lg">{num(P.funnel[3].value)}</span>
            <span className="text-xs text-[#6b7280] dark:text-slate-400">dari 20.000 ulasan mentah (39,9%)</span>
          </div>

          <div className="mt-4 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div style={{ width: '40%', backgroundColor: COLORS.neg }} />
            <div style={{ width: '28%', backgroundColor: COLORS.knn }} />
            <div style={{ width: '16%', backgroundColor: COLORS.navy }} />
            <div style={{ width: '16%', backgroundColor: COLORS.pos }} />
          </div>

          <div className="mt-5 space-y-3.5">
            {P.funnel.map((f, i) => {
              const prev = i > 0 ? P.funnel[i - 1].value : null
              return (
                <div key={f.stage} className="space-y-0.5">
                  <div className="grid grid-cols-[1fr_72px_72px] items-center gap-2 text-[13px]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ColorDot color={funnelColors[i]} />
                      <span className="truncate text-[#374151] dark:text-slate-200">{f.stage}</span>
                    </div>
                    <span className="text-right tabular-nums font-medium text-[#111827] dark:text-white">
                      {num(f.value)}
                    </span>
                    <span className="text-right text-xs tabular-nums text-[#9ca3af]">
                      {prev ? `−${num(prev - f.value)}` : '100%'}
                    </span>
                  </div>
                  <p className="pl-5 text-[11px] text-[#9ca3af]">{f.note}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 border-t border-[#eceef2] pt-5 dark:border-slate-800">
            <div>
              <p className="metric-md">{num(P.split.train)}</p>
              <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">Data latih (80% stratified)</p>
            </div>
            <div>
              <p className="metric-md">{num(P.split.test)}</p>
              <p className="mt-1 text-xs text-[#6b7280] dark:text-slate-400">
                Data uji (989 neg · 606 pos)
              </p>
            </div>
          </div>
        </div>

        {/* Right: GridSearchCV Hyperparameters */}
        <div className="p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="panel-title">Optimasi GridSearchCV</h3>
            <span className="text-xs text-[#9ca3af]">{g.cv} · {g.scoring}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-7">
            <div className="flex items-baseline gap-1.5">
              <span className="metric-lg">{num(g.naive_bayes.cv_f1, 4)}</span>
              <span className="text-xs text-[#6b7280]">CV F1 Naive Bayes</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="metric-lg">{num(g.knn.cv_f1, 4)}</span>
              <span className="text-xs text-[#6b7280]">CV F1 KNN</span>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[320px]">
              <thead>
                <tr>
                  <th className="th">Parameter</th>
                  <th className="th">Naive Bayes</th>
                  <th className="th">KNN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef2] dark:divide-slate-800">
                {[
                  ['N-gram TF-IDF', g.naive_bayes.ngram, g.knn.ngram],
                  ['SMOTE', g.naive_bayes.smote, g.knn.smote],
                  ['Alpha (α)', num(g.naive_bayes.alpha, 1), '—'],
                  ['Tetangga (K)', '—', String(g.knn.k)],
                  ['Weights', '—', g.knn.weights],
                  ['Metric / Algoritma', '—', `${g.knn.metric} / ${g.knn.algorithm}`],
                  ['Std. deviasi CV', `±${num(g.naive_bayes.cv_std, 4)}`, `±${num(g.knn.cv_std, 4)}`],
                ].map(([k, a, b]) => (
                  <tr key={k}>
                    <td className="td text-[#6b7280] dark:text-slate-400">{k}</td>
                    <td className="td font-medium text-[#111827] dark:text-white">{a}</td>
                    <td className="td font-medium text-[#111827] dark:text-white">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
