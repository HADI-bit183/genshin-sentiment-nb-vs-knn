import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHero, Card } from '../components/ui'
import { num, pct } from '../lib/format'

const STAGES = [
  {
    title: 'Scraping Play Store',
    short: '20.000 ulasan',
    detail: 'Pengumpulan ulasan aplikasi Genshin Impact berbahasa Indonesia menggunakan pustaka google-play-scraper.',
    config: ['App ID: com.miHoYo.GenshinImpact', 'lang = id, country = id', 'sort = Sort.NEWEST (200 / batch)', 'Total awal: 20.000 ulasan mentah'],
  },
  {
    title: 'Seleksi & Deduplikasi',
    short: 'Filter > 10 kata',
    detail: 'Menghapus ulasan kosong dan duplikat konten identik, lalu menyaring hanya ulasan informatif > 10 kata.',
    config: ['dropna(subset=["content"])', 'drop_duplicates(content) → 17.084', 'Filter > 10 kata → 7.976 ulasan'],
  },
  {
    title: 'Regex Cleaning',
    short: 'Case folding',
    detail: 'Penyeragaman huruf kecil, penghapusan tautan URL, angka/simbol, dan reduksi pengulangan karakter.',
    config: ['str.lower()', "re.sub(r'http\\S+|www\\S+', ' ')", "re.sub(r'[^a-z\\s]', ' ')", "re.sub(r'(.)\\1{2,}', r'\\1')"],
  },
  {
    title: 'Normalisasi Slang',
    short: 'Kamus baku',
    detail: 'Memetakan singkatan dan bahasa pergaulan pemain Indonesia ke kata bahasa Indonesia baku.',
    config: ['ga / gak / nggak / gk / tdk → tidak', 'bgt / bngt / bgtt → banget', 'ngelag / lagging → lag', 'gabisa → tidak bisa · rungkad → rugi'],
  },
  {
    title: 'Stemming & Negasi',
    short: 'Sastrawi + neg_',
    detail: 'Stopword removal Sastrawi dengan retensi kata negasi, stemming ber-cache, dan pengikatan neg_<kata>.',
    config: ['NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}', 'STOPWORDS = Sastrawi − NEGASI', 'tidak bagus → neg_bagus', 'Korpus bersih final: 7.973 ulasan'],
  },
  {
    title: 'Pelabelan IndoRoBERTa',
    short: 'κ = 0,528',
    detail: 'Pelabelan otomatis dengan IndoRoBERTa yang divalidasi terhadap skor bintang dan Lexicon InSet.',
    config: ['w11wo/indonesian-roberta-base-sentiment-classifier', '290 komentar netral dialihkan (p_pos ≥ p_neg)', 'Negatif: 4.945 (62%) · Positif: 3.028 (38%)', 'Kesepakatan rating: 75,874% (κ = 0,528)'],
  },
  {
    title: 'Split Data 80:20',
    short: 'Stratified',
    detail: 'Pembagian korpus menjadi data latih dan data uji secara berstrata agar rasio kelas terjaga.',
    config: ['train_test_split(test_size=0.2, random_state=42, stratify=y)', 'Data Latih (80%): 6.378 ulasan', 'Data Uji (20%): 1.595 ulasan (989 neg, 606 pos)'],
  },
  {
    title: 'TF-IDF & SMOTE',
    short: 'N-gram (1,2)',
    detail: 'Vektorisasi TF-IDF unigram-bigram dan pengujian SMOTE di dalam imblearn Pipeline.',
    config: ['TfidfVectorizer(min_df=2, ngram_range=(1, 2))', 'SMOTE(random_state=42) hanya pada fold latih', 'imblearn.pipeline.Pipeline mencegah kebocoran data'],
  },
  {
    title: 'GridSearchCV 5-Fold',
    short: 'Optimasi F1',
    detail: 'Pencarian kombinasi hyperparameter terbaik untuk kedua model berbasis skor F1-macro.',
    config: ['NB: alpha ∈ {0.01, 0.1, 0.5, 1.0} → α = 0,5 + SMOTE', 'KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance}', 'KNN terbaik: k = 9, distance, cosine, brute'],
  },
  {
    title: 'Evaluasi & McNemar',
    short: 'p < 0,001',
    detail: 'Pengukuran performa pada 1.595 data uji, uji signifikansi McNemar Exact, dan analisis 195 galat.',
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
    <div className="space-y-8">
      <PageHero
        badge="Adventurer's Handbook · Metodologi Riset"
        title="10 Tahap Pipeline & Optimasi Model"
        desc="Klik setiap tahap penelitian untuk melihat detail preprocessing, penyusutan korpus data, dan hasil pencarian hyperparameter GridSearchCV 5-Fold."
        character={{
          img: 'images/char-guide.jpg',
          name: 'Celestial Guide',
          element: 'CELESTIA · PIPELINE',
          role: 'Pemandu 10 Tahap Riset',
        }}
      />

      <Card
        title="Diagram Alur 10 Tahap Penelitian"
        subtitle="Pilih tahapan di bawah untuk melihat spesifikasi teknis"
        right={<span className="chip-ink">Tahap {active + 1} / 10</span>}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STAGES.map((s, i) => {
            const on = i === active
            return (
              <button
                key={s.title}
                onClick={() => setActive(i)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  on
                    ? 'mint-card-glow border-[#D3BC8E]'
                    : 'border-[#D3BC8E]/15 bg-[#182136]/80 hover:border-[#D3BC8E]/45'
                }`}
              >
                <span className="font-mono text-[11px] font-bold text-[#D3BC8E]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="mt-1.5 text-xs font-bold text-[#F5EFE6]">{s.title}</p>
                <p className="mt-0.5 text-[11px] text-[#9AA6C0]">{s.short}</p>
              </button>
            )
          })}
        </div>

        <div className="mt-6 grid gap-6 rounded-3xl border border-[#D3BC8E]/20 bg-[#0F1627] p-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="chip-pos">Tahap {active + 1} dari 10</span>
              <h4 className="font-genshin mt-3 text-lg font-bold text-[#F5EFE6]">{S.title}</h4>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#B6C0D6]">{S.detail}</p>
            </div>
            <div className="mt-5 flex gap-2">
              <button className="btn-white !py-2 !px-3.5 text-xs" disabled={active === 0} onClick={() => setActive(active - 1)}>
                <ChevronLeft size={14} /> Sebelumnya
              </button>
              <button className="btn-ink !py-2 !px-4 text-xs" disabled={active === STAGES.length - 1} onClick={() => setActive(active + 1)}>
                Berikutnya <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#D3BC8E]">
              Parameter &amp; Konfigurasi Teknis
            </p>
            <div className="space-y-2">
              {S.config.map((c) => (
                <div
                  key={c}
                  className="break-words rounded-2xl border border-[#D3BC8E]/15 bg-[#182136] px-4 py-3 font-mono text-xs text-[#F5EFE6] [overflow-wrap:anywhere]"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6" title="Data Filtering Funnel" subtitle="Penyusutan dari 20.000 ulasan mentah ke 7.973 ulasan bersih">
          <div className="space-y-4">
            {P.funnel.map((f, i) => {
              const ratio = (f.value / maxVal) * 100
              const prev = i > 0 ? P.funnel[i - 1].value : null
              return (
                <div key={f.stage} className="rounded-2xl border border-[#D3BC8E]/15 bg-[#0F1627] p-4">
                  <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-bold text-[#F5EFE6]">{i + 1}. {f.stage}</span>
                    <div className="flex items-center gap-2 font-mono">
                      {prev && <span className="chip-neg">−{num(prev - f.value)}</span>}
                      <b className="text-[#F0DCAC]">{num(f.value)}</b>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1B243B]">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#4CC9B0] to-[#D3BC8E]" style={{ width: `${Math.max(8, ratio)}%` }} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#9AA6C0]">{f.note} ({pct(ratio, 1)})</p>
                </div>
              )
            })}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="mint-card-glow rounded-2xl p-4">
                <p className="text-xs font-semibold text-[#7AE6D0]">Data Latih (80%)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F5EFE6]">{num(P.split.train)}</p>
              </div>
              <div className="rounded-2xl border border-[#D3BC8E]/20 bg-[#0F1627] p-4">
                <p className="text-xs font-semibold text-[#D3BC8E]">Data Uji (20%)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F5EFE6]">{num(P.split.test)}</p>
                <p className="text-[11px] text-[#9AA6C0]">989 neg · 606 pos</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6" title="Hyperparameter Terbaik GridSearchCV" subtitle={`${g.cv} · scoring ${g.scoring}`}>
          <div className="overflow-hidden rounded-2xl border border-[#D3BC8E]/20">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[360px]">
                <thead>
                  <tr>
                    <th className="th-clean">Parameter</th>
                    <th className="th-clean">Naive Bayes</th>
                    <th className="th-clean">KNN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D3BC8E]/10">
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
                    <tr key={k} className="hover:bg-[#1B243B]/60">
                      <td className="td-clean text-[#9AA6C0]">{k}</td>
                      <td className={`td-clean font-mono font-semibold ${k === 'CV F1-Macro' ? 'text-[#7AE6D0]' : 'text-[#F5EFE6]'}`}>{a}</td>
                      <td className={`td-clean font-mono font-semibold ${k === 'CV F1-Macro' ? 'text-[#DDD6FE]' : 'text-[#F5EFE6]'}`}>{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
