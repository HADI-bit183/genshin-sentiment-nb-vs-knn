import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHead, Panel } from '../components/ui'
import { num, pct } from '../lib/format'

const STAGES = [
  {
    title: 'Scraping Play Store',
    short: '20.000 ulasan',
    detail: 'Pengumpulan ulasan aplikasi Genshin Impact berbahasa Indonesia menggunakan google-play-scraper.',
    config: ['App ID: com.miHoYo.GenshinImpact', 'lang = id, country = id', 'sort = Sort.NEWEST (200 / batch)', 'Total awal: 20.000 ulasan mentah'],
  },
  {
    title: 'Seleksi & Deduplikasi',
    short: 'Filter > 10 kata',
    detail: 'Menghapus ulasan kosong dan duplikat konten, lalu menyaring hanya ulasan informatif dengan panjang > 10 kata.',
    config: ['dropna(subset=["content"])', 'drop_duplicates(content) → 17.084', 'Filter > 10 kata → 7.976 ulasan'],
  },
  {
    title: 'Regex Cleaning',
    short: 'Case folding',
    detail: 'Mengubah huruf ke kecil, menghapus tautan URL, simbol/angka, dan mereduksi huruf berulang.',
    config: ['str.lower()', "re.sub(r'http\\S+|www\\S+', ' ')", "re.sub(r'[^a-z\\s]', ' ')", "re.sub(r'(.)\\1{2,}', r'\\1')"],
  },
  {
    title: 'Normalisasi Slang',
    short: 'Kamus kata baku',
    detail: 'Mengganti singkatan dan kata slang khas pemain Indonesia menjadi bahasa Indonesia baku.',
    config: ['ga / gak / nggak / gk / tdk → tidak', 'bgt / bngt / bgtt → banget', 'ngelag / lagging → lag', 'gabisa → tidak bisa · rungkad → rugi'],
  },
  {
    title: 'Stemming & Negasi',
    short: 'Sastrawi + neg_',
    detail: 'Stopword removal Sastrawi dengan mempertahankan kata negasi, stemming ber-cache, lalu menggabungkan negasi menjadi neg_<kata>.',
    config: ['NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}', 'STOPWORDS = Sastrawi − NEGASI', 'tidak bagus → neg_bagus', 'Korpus final: 7.973 ulasan'],
  },
  {
    title: 'Pelabelan IndoRoBERTa',
    short: 'κ = 0,528',
    detail: 'Pelabelan sentimen otomatis dengan IndoRoBERTa yang divalidasi terhadap skor bintang dan Lexicon InSet.',
    config: ['w11wo/indonesian-roberta-base-sentiment-classifier', '290 komentar netral dialihkan (p_pos ≥ p_neg)', 'Negatif: 4.945 (62%) · Positif: 3.028 (38%)', 'Kesepakatan rating: 75,874% (κ = 0,528)'],
  },
  {
    title: 'Split Data 80:20',
    short: 'Stratified',
    detail: 'Pembagian korpus menjadi data latih dan data uji secara berstrata untuk menjaga proporsi kelas.',
    config: ['train_test_split(test_size=0.2, random_state=42, stratify=y)', 'Data Latih (80%): 6.378 ulasan', 'Data Uji (20%): 1.595 ulasan (989 neg, 606 pos)'],
  },
  {
    title: 'TF-IDF & SMOTE',
    short: 'N-gram (1,2)',
    detail: 'Representasi teks unigram-bigram dengan TF-IDF serta pengujian oversampling SMOTE dalam pipeline.',
    config: ['TfidfVectorizer(min_df=2, ngram_range=(1, 2))', 'SMOTE(random_state=42) hanya pada fold latih', 'imblearn.pipeline.Pipeline mencegah data leakage'],
  },
  {
    title: 'GridSearchCV 5-Fold',
    short: 'Optimasi F1',
    detail: 'Pencarian kombinasi hyperparameter terbaik untuk Naive Bayes dan KNN berbasis skor F1-macro.',
    config: ['NB: alpha ∈ {0.01, 0.1, 0.5, 1.0} → α = 0,5 + SMOTE', 'KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance}', 'KNN terbaik: k = 9, distance, cosine, brute'],
  },
  {
    title: 'Evaluasi & McNemar',
    short: 'p < 0,001',
    detail: 'Evaluasi akhir pada 1.595 data uji, uji signifikansi McNemar Exact, dan analisis 195 kesalahan bersama.',
    config: ['Accuracy, Precision, Recall, F1 Macro & Confusion Matrix', 'McNemar Exact: b = 177 vs c = 85 → p < 0,001', 'Error Analysis: 195 ulasan gagal di kedua model'],
  },
]

export default function Methodology({ summary }) {
  const P = summary.paper
  const [active, setActive] = useState(0)
  const S = STAGES[active]
  const g = P.gridsearch
  const maxVal = P.funnel[0].value

  return (
    <div className="space-y-6">
      <PageHead
        tag="Metodologi & Replikasi"
        title="Alur 10 Tahap Penelitian & Konfigurasi Model"
        desc="Klik setiap tahap untuk meninjau aturan pemrosesan teks, penyaringan korpus, dan hasil optimasi hyperparameter GridSearchCV."
      />

      <Panel
        title="Pipeline 10 Tahap Eksperimen"
        subtitle="Interaktif — pilih tahap untuk melihat detail teknik"
        right={<span className="font-mono text-xs text-zinc-500">Tahap {active + 1} / 10</span>}
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {STAGES.map((s, i) => {
            const on = i === active
            return (
              <button
                key={s.title}
                onClick={() => setActive(i)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  on
                    ? 'border-teal-700 bg-teal-50/60 dark:border-teal-400 dark:bg-teal-500/15'
                    : 'border-zinc-200 bg-[#FAFAFA] hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <span className={`font-mono text-[11px] font-bold ${on ? 'text-teal-700 dark:text-teal-300' : 'text-zinc-400'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-1 text-xs font-semibold text-zinc-900 dark:text-white">{s.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500">{s.short}</p>
              </button>
            )
          })}
        </div>

        <div className="mt-5 grid gap-5 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-4 sm:p-5 lg:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase text-teal-700 dark:text-teal-400">
                Tahap {active + 1} dari 10
              </p>
              <h4 className="mt-1 text-base font-bold text-zinc-900 dark:text-white">{S.title}</h4>
              <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">{S.detail}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <button className="btn-outline !py-1.5" disabled={active === 0} onClick={() => setActive(active - 1)}>
                <ChevronLeft size={14} /> Sebelumnya
              </button>
              <button className="btn-primary !py-1.5" disabled={active === STAGES.length - 1} onClick={() => setActive(active + 1)}>
                Berikutnya <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Parameter &amp; Konfigurasi
            </p>
            <div className="space-y-1.5">
              {S.config.map((c) => (
                <div
                  key={c}
                  className="break-words rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-800 [overflow-wrap:anywhere] dark:border-zinc-800 dark:bg-[#15181E] dark:text-zinc-200"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-12">
        <Panel className="lg:col-span-6" title="Data Filtering Funnel" subtitle="Reduksi dari 20.000 ulasan mentah ke 7.973 ulasan bersih">
          <div className="space-y-3.5">
            {P.funnel.map((f, i) => {
              const ratio = (f.value / maxVal) * 100
              const prev = i > 0 ? P.funnel[i - 1].value : null
              return (
                <div key={f.stage}>
                  <div className="flex items-baseline justify-between gap-2 text-xs sm:text-[13px]">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{i + 1}. {f.stage}</span>
                    <div className="flex items-center gap-2 font-mono">
                      {prev && <span className="text-[11px] text-rose-600">−{num(prev - f.value)}</span>}
                      <b className="text-zinc-900 dark:text-white">{num(f.value)}</b>
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div className="h-full rounded-full bg-teal-700 dark:bg-teal-500" style={{ width: `${Math.max(8, ratio)}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500">{f.note} ({pct(ratio, 1)})</p>
                </div>
              )
            })}

            <div className="grid grid-cols-2 gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-[11px] text-zinc-500">Data Latih (80%)</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-white">{num(P.split.train)}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-[11px] text-zinc-500">Data Uji (20%)</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-white">{num(P.split.test)}</p>
                <p className="text-[10px] text-zinc-500">989 neg · 606 pos</p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-6" title="Hyperparameter Terbaik GridSearchCV" subtitle={`${g.cv} · scoring ${g.scoring}`}>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[360px]">
              <thead>
                <tr>
                  <th className="th">Parameter</th>
                  <th className="th">Naive Bayes</th>
                  <th className="th">KNN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {[
                  ['N-gram TF-IDF', g.naive_bayes.ngram, g.knn.ngram],
                  ['SMOTE', g.naive_bayes.smote, g.knn.smote],
                  ['Alpha (α)', num(g.naive_bayes.alpha, 1), '—'],
                  ['Tetangga (K)', '—', String(g.knn.k)],
                  ['Weights', '—', g.knn.weights],
                  ['Metric / Algoritma', '—', `${g.knn.metric} / ${g.knn.algorithm}`],
                  ['CV F1-Macro', num(g.naive_bayes.cv_f1, 4), num(g.knn.cv_f1, 4)],
                  ['Std. Deviasi CV', `±${num(g.naive_bayes.cv_std, 4)}`, `±${num(g.knn.cv_std, 4)}`],
                ].map(([k, a, b]) => (
                  <tr key={k}>
                    <td className="td text-zinc-500">{k}</td>
                    <td className={`td font-mono ${k === 'CV F1-Macro' ? 'font-bold text-teal-700 dark:text-teal-400' : ''}`}>{a}</td>
                    <td className={`td font-mono ${k === 'CV F1-Macro' ? 'font-bold text-orange-700 dark:text-orange-400' : ''}`}>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  )
}
