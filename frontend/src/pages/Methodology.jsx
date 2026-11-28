import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'
import { num, pct } from '../lib/format'

const STAGES = [
  {
    roman: 'I',
    title: 'Akuisisi Data (Scraping)',
    short: 'Google Play Store',
    detail: 'Pengumpulan data ulasan pengguna gim Genshin Impact berbahasa Indonesia menggunakan pustaka google-play-scraper dengan pengurutan ulasan terbaru.',
    config: [
      'Target aplikasi: com.miHoYo.GenshinImpact',
      'Parameter lokalisasi: lang = "id", country = "id"',
      'Metode pengurutan: Sort.NEWEST (200 ulasan per batch)',
      'Volume korpus mentah awal: N₀ = 20.000 ulasan',
    ],
  },
  {
    roman: 'II',
    title: 'Penyaringan Awal & Deduplikasi',
    short: 'Dedup & panjang > 10 kata',
    detail: 'Eliminasi entri kosong dan ulasan dengan teks identik, diikuti seleksi panjang minimum untuk mempertahankan ulasan yang memuat konteks opini memadai.',
    config: [
      'Penghapusan nilai kosong: dropna(subset=["content"])',
      'Deduplikasi eksak: drop_duplicates(subset=["content"]) → 17.084 ulasan',
      'Kriteria panjang minimum: jumlah kata > 10 → 7.976 ulasan',
    ],
  },
  {
    roman: 'III',
    title: 'Pembersihan Teks & Case Folding',
    short: 'Normalisasi ortografis',
    detail: 'Penyeragaman huruf kecil, penghapusan URL, angka, tanda baca, karakter non-alfabet, serta penyederhanaan pengulangan huruf ekspresif.',
    config: [
      'Case folding: transformasi ke huruf kecil (lowercase)',
      "Pembersihan tautan: re.sub(r'http\\S+|www\\S+', ' ')",
      "Penyaringan alfabet: re.sub(r'[^a-z\\s]', ' ')",
      "Reduksi karakter berulang ≥3: re.sub(r'(.)\\1{2,}', r'\\1')",
      'Tokenisasi leksikal berbasis spasi',
    ],
  },
  {
    roman: 'IV',
    title: 'Normalisasi Kata Tidak Baku',
    short: 'Kamus leksikal slang',
    detail: 'Pemetaan singkatan, bahasa pergaulan daring, dan istilah komunitas pemain ke bentuk bahasa Indonesia baku sebelum pemrosesan morfologis.',
    config: [
      'ga / gak / nggak / gk / tdk / kagak → tidak',
      'bgt / bngt / bgtt / bgd → banget',
      'ngelag / ngelek / lagging / nge-lag → lag',
      'gabisa → tidak bisa ; gasuka → tidak suka',
      'rungkad → rugi ; lemot → lambat',
    ],
  },
  {
    roman: 'V',
    title: 'Stopword, Stemming & Penanganan Negasi',
    short: 'Sastrawi + pengikatan neg_',
    detail: 'Penghapusan kata henti Sastrawi dengan pengecualian eksplisit terhadap kata negasi, dilanjutkan stemming ber-cache dan penggabungan token negasi dengan kata setelahnya.',
    config: [
      'Himpunan retensi: NEGASI = {tidak, bukan, belum, jangan, tanpa, kurang, tak}',
      'Daftar kata henti: STOPWORDS = Sastrawi − NEGASI',
      'Morfologi: Sastrawi Stemmer dengan kamus cache',
      'Konstruksi fitur negasi: "tidak" + "bagus" → "neg_bagus"',
      'Eliminasi pasca-normalisasi (2 kosong, 1 duplikat) → N = 7.973',
    ],
  },
  {
    roman: 'VI',
    title: 'Pelabelan Sentimen Otomatis',
    short: 'Model IndoRoBERTa',
    detail: 'Penentuan polaritas sentimen menggunakan model bahasa terlatih IndoRoBERTa serta evaluasi validitas konvergen terhadap skor rating bintang dan kamus InSet.',
    config: [
      'Arsitektur: w11wo/indonesian-roberta-base-sentiment-classifier',
      'Relokasi 290 prediksi netral: p_pos ≥ p_neg → positif, selainnya negatif',
      'Proporsi kelas: Negatif = 4.945 (62,0%) ; Positif = 3.028 (38,0%)',
      "Validasi terhadap rating (n = 7.324): κ = 0,528 (vs. InSet κ = 0,307)",
    ],
  },
  {
    roman: 'VII',
    title: 'Partisi Himpunan Latih & Uji',
    short: '80 : 20 berstrata',
    detail: 'Pembagian korpus berlabel menjadi data latih dan data uji menggunakan pencuplikan berstrata guna mempertahankan rasio distribusi kelas secara presisi.',
    config: [
      'Prosedur: train_test_split(test_size=0.20, stratify=y, random_state=42)',
      'Himpunan latih (80%): n_train = 6.378 ulasan',
      'Himpunan uji (20%): n_test = 1.595 ulasan (989 negatif, 606 positif)',
    ],
  },
  {
    roman: 'VIII',
    title: 'Pembobotan TF-IDF & Penyeimbangan SMOTE',
    short: 'Ekstraksi fitur n-gram',
    detail: 'Transformasi dokumen ke ruang vektor TF-IDF dan pengujian teknik oversampling sintetis SMOTE di dalam pipeline guna mencegah kebocoran data validasi.',
    config: [
      'Vektorisasi: TfidfVectorizer(min_df=2, ngram_range∈{(1,1),(1,2)})',
      'Skenario penyeimbangan kelas: {passthrough, SMOTE(random_state=42)}',
      'Enkapsulasi: imblearn.pipeline.Pipeline (SMOTE hanya pada fold latih)',
    ],
  },
  {
    roman: 'IX',
    title: 'Pencarian Hyperparameter (GridSearchCV)',
    short: '5-Fold Stratified CV',
    detail: 'Seleksi kombinasi parameter optimal menggunakan validasi silang berstrata 5 lipatan berdasarkan rata-rata skor F1-macro.',
    config: [
      'Ruang parameter MNB: alpha ∈ {0,01; 0,1; 0,5; 1,0} (16 kombinasi)',
      'Ruang parameter KNN: k ∈ {3, 5, 7, 9}, weights ∈ {uniform, distance} (32 kombinasi)',
      'Konfigurasi tetap KNN: metric = "cosine", algorithm = "brute"',
      'Kriteria seleksi objektif: scoring = "f1_macro"',
    ],
  },
  {
    roman: 'X',
    title: 'Evaluasi Akhir & Uji Signifikansi McNemar',
    short: 'Pengujian hipotesis',
    detail: 'Pengukuran performa klasifikasi pada himpunan uji independen, pengujian signifikansi perbedaan dua proporsi berpasangan, serta analisis kualitatif galat.',
    config: [
      'Metrik evaluasi: Accuracy, Precision, Recall, F1-Score (per kelas & macro)',
      'Uji hipotesis: McNemar Exact Binomial Test (α = 0,05)',
      'Statistik uji: b = 177, c = 85 → p < 0,001 (signifikan)',
      'Analisis galat bersama: 195 sampel uji gagal pada kedua model',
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
        section="Bagian § 2 · Metodologi Penelitian"
        title="Desain Eksperimen & Tahapan Pemrosesan Data"
        desc="Rincian protokol pengumpulan korpus, pra-pemrosesan morfologis bahasa Indonesia, skema pelabelan, ekstraksi fitur TF-IDF, hingga pengujian hipotesis statistik."
      />

      {/* Gambar 2.1: Diagram Alur 10 Tahap */}
      <Card
        code="Gambar 2.1"
        title="Arsitektur Alur Penelitian (Tahap I–X)"
        subtitle="Pilih tahapan pada matriks di bawah untuk melihat rincian prosedur dan parameter eksperimen"
        action={
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            Tahap terpilih: <b>{S.roman}</b> ({active + 1}/10)
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {STAGES.map((s, i) => {
            const on = i === active
            return (
              <button
                key={s.title}
                onClick={() => setActive(i)}
                className={`flex flex-col justify-between gap-2 rounded border p-3 text-left transition-colors ${
                  on
                    ? 'border-[#1e4d8c] bg-[#1e4d8c]/[0.06] dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex w-full items-center justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800">
                  <span
                    className={`font-mono text-xs font-bold ${
                      on ? 'text-[#1e4d8c] dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Tahap {s.roman}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div>
                  <p className="text-[13px] font-bold leading-snug text-slate-900 dark:text-slate-100">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{s.short}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Panel Spesifikasi Tahap */}
        <div
          key={active}
          className="fade-up mt-4 grid gap-6 rounded border border-slate-300/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50 lg:grid-cols-12"
        >
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1e4d8c] dark:text-blue-400">
                Spesifikasi Tahap {S.roman}
              </p>
              <h4 className="mt-1 font-serif text-lg font-bold text-slate-900 dark:text-white">
                {S.title}
              </h4>
              <p className="mt-2 text-[13px] sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {S.detail}
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 pt-2">
              <button
                className="btn-ghost !px-3 !py-1.5 text-xs"
                disabled={active === 0}
                onClick={() => setActive(active - 1)}
              >
                <ChevronLeft size={14} /> Tahap Sebelumnya
              </button>
              <button
                className="btn-primary !px-3 !py-1.5 text-xs"
                disabled={active === STAGES.length - 1}
                onClick={() => setActive(active + 1)}
              >
                Tahap Berikutnya <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Konfigurasi Teknis &amp; Aturan Formal
            </p>
            <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#131922]">
              {S.config.map((c) => (
                <li
                  key={c}
                  className="break-words px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800 [overflow-wrap:anywhere] dark:text-slate-200"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Tabel 2.1 (Funnel Seleksi Data) & Tabel 2.2 (GridSearchCV) */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card
          className="xl:col-span-7"
          code="Tabel 2.1"
          title="Reduksi Korpus pada Tahap Seleksi & Pra-pemrosesan"
          subtitle="Perubahan ukuran sampel dari hasil penambangan awal hingga himpunan pemodelan"
        >
          <p className="tab-caption">
            <b>Tabel 2.1.</b> Rekapitulasi penyaringan bertahap korpus ulasan aplikasi Genshin Impact.
          </p>
          <div className="overflow-x-auto">
            <table className="table-academic min-w-[520px]">
              <thead>
                <tr>
                  <th className="th">Tahapan Seleksi</th>
                  <th className="th text-right">Jumlah (N)</th>
                  <th className="th text-right">Reduksi</th>
                  <th className="th w-36">Proporsi Retensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {funnel.map((f, i) => {
                  const ratio = (f.value / max) * 100
                  const prev = i > 0 ? funnel[i - 1].value : null
                  const diff = prev ? prev - f.value : 0
                  return (
                    <tr key={f.stage}>
                      <td className="td">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{f.stage}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{f.note}</p>
                      </td>
                      <td className="td text-right font-mono font-bold">{num(f.value)}</td>
                      <td className="td text-right font-mono text-xs text-red-700 dark:text-red-400">
                        {diff > 0 ? `−${num(diff)}` : '—'}
                      </td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-sm bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full bg-[#1e4d8c] dark:bg-blue-500"
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                          <span className="w-11 text-right font-mono text-xs">{num(ratio, 1)}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Partisi Data 80:20 */}
          <div className="mt-5 rounded border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Partisi Korpus Akhir (Stratified Split 80 : 20 · random_state = 42)
              </span>
              <span className="font-mono text-slate-500">N = {num(P.split.train + P.split.test)}</span>
            </div>
            <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-sm border border-slate-300 dark:border-slate-700">
              <div className="bg-[#1e4d8c] dark:bg-blue-500" style={{ width: '80%' }} />
              <div className="bg-amber-700 dark:bg-amber-500" style={{ width: '20%' }} />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#131922]">
                <p className="text-xs font-semibold text-slate-500">Himpunan Latih (80%)</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  n = {num(P.split.train)}
                </p>
                <p className="text-[11px] text-slate-500">Digunakan untuk pelatihan &amp; validasi silang 5-fold</p>
              </div>
              <div className="rounded border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#131922]">
                <p className="text-xs font-semibold text-slate-500">Himpunan Uji Independen (20%)</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  n = {num(P.split.test)}
                </p>
                <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  Negatif: {num(P.split.test_negatif)} (62,0%) · Positif: {num(P.split.test_positif)} (38,0%)
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card
          className="xl:col-span-5"
          code="Tabel 2.2"
          title="Hasil Optimasi Hyperparameter"
          subtitle={`Skema seleksi: ${g.cv} (${g.scoring})`}
        >
          <p className="tab-caption">
            <b>Tabel 2.2.</b> Konfigurasi terbaik hasil pencarian <i>GridSearchCV</i> pada data latih.
          </p>
          <div className="overflow-x-auto">
            <table className="table-academic min-w-[340px]">
              <thead>
                <tr>
                  <th className="th">Parameter</th>
                  <th className="th">MNB</th>
                  <th className="th">KNN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {[
                  ['Rentang N-gram', g.naive_bayes.ngram, g.knn.ngram],
                  ['Minimum DF', '2', '2'],
                  ['Oversampling SMOTE', g.naive_bayes.smote, g.knn.smote],
                  ['Laplace/Lidstone (α)', num(g.naive_bayes.alpha, 1), '—'],
                  ['Jumlah Tetangga (K)', '—', String(g.knn.k)],
                  ['Fungsi Bobot', '—', g.knn.weights],
                  ['Metrik & Algoritma', '—', `${g.knn.metric} (${g.knn.algorithm})`],
                  ['Rerata CV F1-Macro', num(g.naive_bayes.cv_f1, 4), num(g.knn.cv_f1, 4)],
                  ['Simpangan Baku CV', `±${num(g.naive_bayes.cv_std, 4)}`, `±${num(g.knn.cv_std, 4)}`],
                ].map(([k, a, b]) => {
                  const bold = k === 'Rerata CV F1-Macro'
                  return (
                    <tr key={k} className={bold ? 'bg-slate-50 font-semibold dark:bg-slate-800/50' : ''}>
                      <td className="td font-sans text-slate-700 dark:text-slate-300">{k}</td>
                      <td className={`td font-mono ${bold ? 'font-bold text-[#1e4d8c] dark:text-blue-400' : ''}`}>
                        {a}
                      </td>
                      <td className={`td font-mono ${bold ? 'font-bold text-amber-800 dark:text-amber-400' : ''}`}>
                        {b}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="fig-caption">
            <b>Keterangan:</b> Ruang pencarian MNB menguji 16 kombinasi parameter (<code>ngram_range</code> × <code>SMOTE</code> × <code>alpha</code>), sedangkan KNN menguji 32 kombinasi (<code>ngram_range</code> × <code>SMOTE</code> × <code>n_neighbors</code> × <code>weights</code>).
          </p>
        </Card>
      </div>
    </div>
  )
}
