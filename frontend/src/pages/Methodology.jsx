import { useState } from 'react'
import {
  Download, Filter, Eraser, Tags, ShieldCheck, Binary, Split,
  Settings2, SlidersHorizontal, ClipboardCheck, ChevronLeft, ChevronRight, GitBranch,
} from 'lucide-react'
import { CenteredHeader, SectionCard } from '../components/ui'
import { num, pct } from '../lib/format'

const STAGES = [
  {
    icon: Download,
    title: 'Scraping Play Store',
    badge: '20.000 Ulasan',
    detail: 'Pengambilan ulasan aplikasi Genshin Impact berbahasa Indonesia menggunakan pustaka google-play-scraper.',
    config: ['App ID: com.miHoYo.GenshinImpact', 'lang = id, country = id', 'sort = Sort.NEWEST (200 / batch)', 'Total mentah: 20.000 ulasan'],
  },
  {
    icon: Filter,
    title: 'Seleksi & Dedup',
    badge: '> 10 Kata',
    detail: 'Menghapus ulasan kosong dan duplikat konten identik, lalu menyaring hanya ulasan informatif dengan panjang > 10 kata.',
    config: ['dropna(subset=["content"])', 'drop_duplicates(content) → 17.084 ulasan', 'Filter panjang > 10 kata → 7.976 ulasan'],
  },
  {
    icon: Eraser,
    title: 'Regex Cleaning',
    badge: 'Case Folding',
    detail: 'Menyeragamkan huruf kecil, menghapus URL, simbol/angka, serta mereduksi pengulangan karakter berlebih.',
    config: ['Case folding: str.lower()', "Hapus URL: re.sub(r'http\\S+|www\\S+', ' ')", "Hapus non-huruf: re.sub(r'[^a-z\\s]', ' ')", "Reduksi karakter berulang: (.)\\1{2,} → \\1"],
  },
  {
    icon: Tags,
    title: 'Normalisasi Slang',
    badge: 'Kamus Baku',
    detail: 'Memetakan singkatan dan kata slang khas komunitas pemain Indonesia menjadi kata bahasa Indonesia baku.',
    config: ['ga / gak / nggak / gk / tdk → tidak', 'bgt / bngt / bgtt → banget', 'ngelag / lagging → lag', 'gabisa → tidak bisa • rungkad → rugi'],
  },
  {
    icon: ShieldCheck,
    title: 'Stemming & Negasi',
    badge: 'Sastrawi + neg_',
    detail: 'Stopword removal Sastrawi dengan mempertahankan kata negasi, stemming ber-cache, lalu penggabungan negasi menjadi neg_<kata>.',
    config: ['NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}', 'STOPWORDS = Sastrawi − NEGASI', 'Penanganan negasi: tidak bagus → neg_bagus', 'Korpus bersih akhir: 7.973 ulasan'],
  },
  {
    icon: Binary,
    title: 'Label IndoRoBERTa',
    badge: 'κ = 0,528',
    detail: 'Pelabelan otomatis menggunakan model pretrained IndoRoBERTa dan validasi silang terhadap rating bintang serta Lexicon InSet.',
    config: ['Model: w11wo/indonesian-roberta-base-sentiment-classifier', '290 komentar netral dialihkan (p_pos ≥ p_neg)', 'Negatif: 4.945 (62,0%) • Positif: 3.028 (38,0%)', 'Kesepakatan rating: 75,874% (κ = 0,528)'],
  },
  {
    icon: Split,
    title: 'Split Data 80:20',
    badge: 'Stratified',
    detail: 'Pembagian korpus menjadi data latih dan data uji secara berstrata agar rasio kelas terjaga konsisten.',
    config: ['train_test_split(test_size=0.2, random_state=42, stratify=y)', 'Data Latih (80%): 6.378 ulasan', 'Data Uji (20%): 1.595 ulasan (989 neg, 606 pos)'],
  },
  {
    icon: Settings2,
    title: 'TF-IDF & SMOTE',
    badge: 'N-gram (1,2)',
    detail: 'Pembobotan fitur kata TF-IDF unigram-bigram serta pengujian oversampling SMOTE di dalam imblearn Pipeline.',
    config: ['TfidfVectorizer(min_df=2, ngram_range=(1, 2))', 'Opsi SMOTE(random_state=42) hanya pada fold latih', 'imblearn.pipeline.Pipeline mencegah data leakage'],
  },
  {
    icon: SlidersHorizontal,
    title: 'GridSearchCV',
    badge: '5-Fold CV',
    detail: 'Optimasi hyperparameter kedua algoritma menggunakan Stratified 5-Fold Cross Validation dengan skor F1-macro.',
    config: ['MNB: alpha ∈ {0.01, 0.1, 0.5, 1.0} → α = 0,5 + SMOTE', 'KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance}', 'KNN terbaik: k = 9, distance, cosine, brute (tanpa SMOTE)'],
  },
  {
    icon: ClipboardCheck,
    title: 'Evaluasi & McNemar',
    badge: 'p < 0,001',
    detail: 'Evaluasi akhir pada 1.595 data uji, uji signifikansi McNemar Exact, dan analisis 195 kesalahan bersama.',
    config: ['Accuracy, Precision, Recall, F1 Macro & Confusion Matrix', 'McNemar Exact: b = 177 vs c = 85 → p < 0,001', 'Error Analysis: 195 ulasan salah di kedua model'],
  },
]

export default function Methodology({ summary }) {
  const P = summary.paper
  const [active, setActive] = useState(0)
  const S = STAGES[active]
  const g = P.gridsearch
  const maxFunnel = P.funnel[0].value

  return (
    <div className="space-y-8">
      <CenteredHeader
        pillIcon={GitBranch}
        pillText="Protokol Eksperimen & Replikasi Pipeline (Tahap 1–10)"
        title="Metodologi & Pipeline Penelitian"
        desc="Alur sistematis pengolahan 20.000 ulasan Google Play Store hingga pengujian signifikansi statistik antara Multinomial Naive Bayes dan K-Nearest Neighbors."
      />

      {/* Interactive 10-Stage Selector Card (BeachFinder Persona Card Style) */}
      <div className="fade-up rounded-3xl border border-ocean-outline/30 bg-white p-6 shadow-xs sm:p-8">
        <p className="mb-4 text-xs font-extrabold uppercase tracking-wider text-ocean-navy">
          1. PILIH TAHAPAN EKSPERIMEN UNTUK MELIHAT KONFIGURASI TEKNIS:
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {STAGES.map((s, idx) => {
            const selected = idx === active
            return (
              <button
                key={s.title}
                onClick={() => setActive(idx)}
                className={`flex flex-col justify-between rounded-2xl p-4 text-left transition-all ${
                  selected
                    ? 'border-2 border-brand bg-white shadow-coastal'
                    : 'border border-ocean-outline/30 bg-surface-low hover:border-brand/40 hover:bg-surface-container'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        selected ? 'bg-brand text-white' : 'bg-white text-ocean-navy shadow-xs'
                      }`}
                    >
                      <s.icon size={18} />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        selected ? 'bg-brand text-white' : 'bg-white/80 text-ocean-muted'
                      }`}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-extrabold text-ocean-navy">
                    {idx + 1}. {s.title}
                  </p>
                </div>

                <div className="mt-3 border-t border-ocean-outline/25 pt-2 text-[11px] font-bold">
                  {selected ? (
                    <span className="text-brand">✓ Tahap Terpilih</span>
                  ) : (
                    <span className="text-brand-deep">Lihat Parameter</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Selected Stage Detail Panel */}
        <div className="mt-7 grid gap-6 border-t border-ocean-outline/30 pt-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="eyebrow-pill">
                Tahap {active + 1} dari {STAGES.length} • {S.badge}
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-ocean-navy">{S.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ocean-muted">{S.detail}</p>
            </div>
            <div className="mt-5 flex items-center gap-2.5">
              <button
                className="btn-soft !py-2 !px-3.5 text-xs"
                disabled={active === 0}
                onClick={() => setActive(active - 1)}
              >
                <ChevronLeft size={15} /> Sebelumnya
              </button>
              <button
                className="btn-brand !py-2 !px-4 text-xs"
                disabled={active === STAGES.length - 1}
                onClick={() => setActive(active + 1)}
              >
                Tahap Berikutnya <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-ocean-muted">
              Spesifikasi Parameter &amp; Aturan Pemrosesan:
            </p>
            <div className="space-y-2">
              {S.config.map((c) => (
                <div
                  key={c}
                  className="break-words rounded-xl border border-ocean-outline/30 bg-surface-low px-4 py-2.5 font-mono text-xs font-semibold text-ocean-navy [overflow-wrap:anywhere]"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Funnel & GridSearchCV */}
      <div className="grid gap-6 lg:grid-cols-12">
        <SectionCard
          className="lg:col-span-6"
          title="Data Filtering Funnel (20.000 → 7.973)"
          subtitle="Penyaringan bertahap ulasan pemain Genshin Impact"
        >
          <div className="space-y-4">
            {P.funnel.map((f, i) => {
              const ratio = (f.value / maxFunnel) * 100
              const prev = i > 0 ? P.funnel[i - 1].value : null
              return (
                <div key={f.stage} className="rounded-xl border border-ocean-outline/30 bg-surface-low/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ocean-navy">
                      {i + 1}. {f.stage}
                    </span>
                    <div className="flex items-center gap-2">
                      {prev && (
                        <span className="chip-neg">−{num(prev - f.value)}</span>
                      )}
                      <span className="font-mono text-sm font-extrabold text-brand-deep">
                        {num(f.value)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-brand transition-all duration-500"
                      style={{ width: `${Math.max(10, ratio)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-ocean-muted">{f.note} ({pct(ratio, 1)} dari data awal)</p>
                </div>
              )
            })}

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-sky-300 bg-white p-4">
                <span className="text-xs font-extrabold text-brand-deep">Data Latih (80% Stratified)</span>
                <p className="mt-1 text-2xl font-extrabold text-ocean-navy">{num(P.split.train)}</p>
                <p className="text-xs text-ocean-muted">Pelatihan &amp; 5-Fold Cross Validation</p>
              </div>
              <div className="rounded-2xl border-2 border-amber-300 bg-white p-4">
                <span className="text-xs font-extrabold text-amber-700">Data Uji (20% Stratified)</span>
                <p className="mt-1 text-2xl font-extrabold text-ocean-navy">{num(P.split.test)}</p>
                <p className="text-xs text-ocean-muted">989 negatif • 606 positif (seed 42)</p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          className="lg:col-span-6"
          title="Konfigurasi Optimal GridSearchCV"
          subtitle={`Validasi silang ${g.cv} • Skor objektif ${g.scoring}`}
        >
          <div className="overflow-hidden rounded-2xl border border-ocean-outline/30">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[400px]">
                <thead>
                  <tr>
                    <th className="th-coastal">Hyperparameter</th>
                    <th className="th-coastal">Naive Bayes</th>
                    <th className="th-coastal">KNN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-outline/20">
                  {[
                    ['N-gram TF-IDF', g.naive_bayes.ngram, g.knn.ngram],
                    ['Minimum DF', '2', '2'],
                    ['Penyeimbang SMOTE', g.naive_bayes.smote, g.knn.smote],
                    ['Smoothing Alpha (α)', num(g.naive_bayes.alpha, 1), '—'],
                    ['Jumlah Tetangga (K)', '—', String(g.knn.k)],
                    ['Fungsi Bobot', '—', g.knn.weights],
                    ['Metrik / Algoritma', '—', `${g.knn.metric} (${g.knn.algorithm})`],
                    ['Skor CV F1-Macro', num(g.naive_bayes.cv_f1, 4), num(g.knn.cv_f1, 4)],
                    ['Simpangan Baku CV', `±${num(g.naive_bayes.cv_std, 4)}`, `±${num(g.knn.cv_std, 4)}`],
                  ].map(([k, a, b]) => {
                    const hl = k === 'Skor CV F1-Macro'
                    return (
                      <tr key={k} className="hover:bg-surface-low/60">
                        <td className="td-coastal font-semibold text-ocean-muted">{k}</td>
                        <td className={`td-coastal font-mono font-bold ${hl ? 'text-brand-deep' : ''}`}>{a}</td>
                        <td className={`td-coastal font-mono font-bold ${hl ? 'text-amber-700' : ''}`}>{b}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
