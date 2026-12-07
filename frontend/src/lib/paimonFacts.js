// Exact, structured research Q&A + Table/Figure/Cell lookup + BM25 passage retrieval.
// Every single number and code snippet is verified 1:1 against Artikel JDMSI & Sentimen_Genshin_NB_vs_KNN.ipynb.
import { ARTICLE_PASSAGES } from './researchCorpus.js'

const M = {
  nb: {
    name: 'Multinomial Naive Bayes',
    short: 'Naive Bayes',
    acc: '82,45%',
    prec: '81,32%',
    rec: '81,63%',
    f1: '81,46%',
    tpred: '0,0705 detik',
    ttrain: '0,7172 detik',
    cv: '0,8263 (std 0,0055)',
    params: 'TF-IDF n-gram (1,2), dengan SMOTE, alpha = 0,5',
    cls: {
      positif: { p: '0,76', r: '0,78', f1: '0,77', sup: '606' },
      negatif: { p: '0,86', r: '0,85', f1: '0,86', sup: '989' },
    },
    cm: 'TN = 841, FP = 148, FN = 132, TP = 474',
  },
  knn: {
    name: 'K-Nearest Neighbor (K=9)',
    short: 'KNN (K=9)',
    acc: '76,68%',
    prec: '75,71%',
    rec: '73,68%',
    f1: '74,34%',
    tpred: '0,5324 detik',
    ttrain: '0,3791 detik',
    cv: '0,7707 (std 0,0092)',
    params: 'TF-IDF n-gram (1,2), tanpa SMOTE, K = 9, bobot distance, metrik cosine (brute)',
    cls: {
      positif: { p: '0,73', r: '0,61', f1: '0,67', sup: '606' },
      negatif: { p: '0,78', r: '0,86', f1: '0,82', sup: '989' },
    },
    cm: 'TN = 852, FP = 137, FN = 235, TP = 371',
  },
}

const METRICS = [
  { key: 'acc', label: 'Accuracy', re: /\b(akurasi|accuracy|akurat)\b/ },
  { key: 'prec', label: 'Precision macro', re: /\b(presisi|precision|precisi)\b/ },
  { key: 'rec', label: 'Recall macro', re: /\b(recall|sensitivitas|recal)\b/ },
  { key: 'f1', label: 'F1-score macro', re: /\b(f1|f-1|f1score|f-score)\b|f score|f measure/ },
  { key: 'tpred', label: 'Waktu prediksi', re: /waktu (prediksi|inferensi|uji)|prediksi(nya)? berapa detik|kecepatan prediksi/ },
  { key: 'ttrain', label: 'Waktu training', re: /waktu (training|latih|pelatihan)|lama training|refit_time/ },
  { key: 'cv', label: 'CV F1-macro (5-Fold)', re: /\bcv\b|cross.?valid|validasi silang|skor gridsearch|best_score/ },
  { key: 'cm', label: 'Confusion matrix', re: /confusion matrix|matriks kebingungan|\btn\b|\btp\b|\bfp\b|\bfn\b/ },
]

const REF_METRIC = {
  acc: 'Artikel Bab 3.5 (Tabel 6); Notebook Cell 29',
  prec: 'Artikel Bab 3.5 (Tabel 6); Notebook Cell 29',
  rec: 'Artikel Bab 3.5 (Tabel 6); Notebook Cell 29',
  f1: 'Artikel Bab 3.5 (Tabel 6); Notebook Cell 29',
  tpred: 'Artikel Bab 3.5 (Hal. 9); Notebook Cell 29',
  ttrain: 'Artikel Bab 3.5 (Hal. 9); Notebook Cell 29',
  cv: 'Artikel Bab 3.4 (Tabel 5); Notebook Cell 26–27',
  cm: 'Artikel Bab 3.6 (Gambar 4); Notebook Cell 30',
}

const cite = (r) => `\n\n_Rujukan: ${r}._`

// ---------------------------------------------------------------------------
// 1. EXACT TABLES & FIGURES FROM THE JDMSI ARTICLE (Tabel 1–7, Gambar 1–4)
// ---------------------------------------------------------------------------
const TABLES_AND_FIGURES = {
  tabel1: {
    page: 'method',
    topic: 'scraping',
    text:
      `**Tabel 1 — Atribut Data Ulasan Google Play Store** (diambil dari \`com.miHoYo.GenshinImpact\`):\n\n` +
      `| Atribut | Keterangan |\n|---|---|\n` +
      `| \`reviewId\` | Identitas unik ulasan |\n` +
      `| \`userName\` | Nama tampilan pengguna di Google Play |\n` +
      `| \`at\` | Waktu ulasan diberikan |\n` +
      `| \`content\` | Isi teks ulasan pemain |\n` +
      `| \`score\` | Rating bintang (1–5) sebagai pembanding validasi |` +
      cite('Artikel Bab 2.1, Tabel 1 (Hal. 4); Notebook Cell 3–4'),
  },
  tabel2: {
    page: 'method',
    topic: 'scraping',
    text:
      `**Tabel 2 — Jumlah Data pada Setiap Tahapan Pengolahan** (berangkat dari 20.000 ulasan mentah hasil scraping):\n\n` +
      `| Tahapan Seleksi | Jumlah Data |\n|---|---|\n` +
      `| Hasil scraping awal (mentah) | 20.000 |\n` +
      `| Setelah hapus kosong & duplikat konten | **17.084** |\n` +
      `| Setelah filter panjang > 10 kata | **7.976** |\n` +
      `| Data akhir setelah preprocessing (2 kosong + 1 duplikat normalisasi dihapus) | **7.973** |` +
      cite('Artikel Bab 3.1, Tabel 2 (Hal. 5); Notebook Cell 5 & Cell 10'),
  },
  tabel3: {
    page: 'eda',
    topic: 'labeling',
    text:
      `**Tabel 3 — Hasil Validasi Label terhadap Rating Pengguna** (pada **7.324 ulasan**; rating 1–2 = negatif, 4–5 = positif, rating 3 dikeluarkan karena ambigu):\n\n` +
      `| Metode Pelabelan | Data Validasi | Kesepakatan dgn Rating | Cohen's Kappa |\n|---|---|---|---|\n` +
      `| **IndoRoBERTa** (utama) | 7.324 | **75,874%** | **0,528** |\n` +
      `| Lexicon InSet (pembanding) | 7.324 | 64,678% | 0,307 |\n\n` +
      `IndoRoBERTa dipilih sebagai label utama karena tingkat kesepakatan dan nilai Kappa-nya jauh lebih konsisten.` +
      cite('Artikel Bab 3.2, Tabel 3 (Hal. 6); Notebook Cell 16'),
  },
  tabel4: {
    page: 'eda',
    topic: 'eda',
    text:
      `**Tabel 4 — 10 Kata dengan Frekuensi Tertinggi pada Setiap Label Sentimen**:\n\n` +
      `| No | Sentimen Positif | Frek. | Sentimen Negatif | Frek. |\n|---|---|---|---|---|\n` +
      `| 1 | game | 2.516 | **tidak** | **3.484** |\n` +
      `| 2 | nya | 1.997 | game | 2.679 |\n` +
      `| 3 | **bagus** | **1.693** | nya | 2.256 |\n` +
      `| 4 | tidak | 1.121 | main | 1.427 |\n` +
      `| 5 | main | 1.022 | **skip** | **1.100** |\n` +
      `| 6 | banget | 850 | kalau | 999 |\n` +
      `| 7 | karakter | 660 | buat | 988 |\n` +
      `| 8 | seru | 630 | banget | 940 |\n` +
      `| 9 | buat | 602 | aja | 916 |\n` +
      `| 10 | sangat | 600 | **lama** | **911** |\n\n` +
      `Kata \`skip\` dan \`lama\` pada kelas negatif menyoroti keluhan ketiadaan tombol *skip dialog*, sedangkan lolosnya \`nya\`, \`aja\`, dan \`kalau\` menjadi dasar saran *custom stopword*.` +
      cite('Artikel Bab 3.3, Tabel 4 (Hal. 7); Notebook Cell 20'),
  },
  tabel5: {
    page: 'method',
    topic: 'gridsearch',
    text:
      `**Tabel 5 — Parameter Terbaik Hasil GridSearchCV (5-Fold Stratified, metrik F1-macro)**:\n\n` +
      `| Parameter | Naive Bayes | KNN |\n|---|---|---|\n` +
      `| N-gram TF-IDF | **(1, 2)** | **(1, 2)** |\n` +
      `| SMOTE | **Digunakan** | **Tidak digunakan** |\n` +
      `| Alpha | **0,5** | — |\n` +
      `| Jumlah tetangga (K) | — | **9** |\n` +
      `| Bobot tetangga | — | **Distance** |\n` +
      `| CV F1-macro (mean) | **0,8263** | 0,7707 |\n` +
      `| CV F1-macro (std) | 0,0055 | 0,0092 |` +
      cite('Artikel Bab 3.4, Tabel 5 (Hal. 8); Notebook Cell 26–27'),
  },
  tabel6: {
    page: 'compare',
    topic: 'comparison',
    text:
      `**Tabel 6 — Perbandingan Hasil Evaluasi Naive Bayes dan KNN pada 1.595 Data Uji**:\n\n` +
      `| Metrik Evaluasi | Naive Bayes | KNN (K=9) | Selisih |\n|---|---|---|---|\n` +
      `| **Accuracy** | **82,45%** | 76,68% | **+5,77 poin** |\n` +
      `| **Precision macro** | **81,32%** | 75,71% | +5,61 poin |\n` +
      `| **Recall macro** | **81,63%** | 73,68% | +7,95 poin |\n` +
      `| **F1-score macro** | **81,46%** | 74,34% | **+7,12 poin** |\n` +
      `| Waktu prediksi | **0,0705 s** | 0,5324 s | 7,55× lebih cepat |\n` +
      `| Waktu training | 0,7172 s | **0,3791 s** | NB pakai SMOTE |` +
      cite('Artikel Bab 3.5, Tabel 6 (Hal. 8–9); Notebook Cell 29'),
  },
  tabel7: {
    page: 'compare',
    topic: 'mcnemar',
    text:
      `**Tabel 7 — Ringkasan Uji Signifikansi McNemar Exact** (pada 1.595 data uji yang sama):\n\n` +
      `| Keterangan | Nilai |\n|---|---|\n` +
      `| Naive Bayes benar, KNN salah (\`b\`) | **177 ulasan** |\n` +
      `| Naive Bayes salah, KNN benar (\`c\`) | **85 ulasan** |\n` +
      `| p-value (pembulatan 4 desimal di notebook) | 0,0000 (**p < 0,001**) |\n` +
      `| Tingkat signifikansi (\`α\`) | 0,05 |\n\n` +
      `Karena **p < 0,001 < 0,05**, keunggulan performa Naive Bayes terhadap KNN terbukti **signifikan secara statistik**.` +
      cite('Artikel Bab 3.7, Tabel 7 (Hal. 10); Notebook Cell 33'),
  },
  gambar1: {
    page: 'method',
    text:
      `**Gambar 1 (Hal. 3)** menampilkan diagram **Alur Penelitian** secara berurutan:\n` +
      `1. Akuisisi data ulasan Google Play Store (\`google-play-scraper\`)\n` +
      `2. Pembersihan & preprocessing 7 tahap (termasuk kamus slang & \`gabung_negasi\`)\n` +
      `3. Pelabelan IndoRoBERTa & validasi Cohen's Kappa terhadap rating/InSet\n` +
      `4. Exploratory Data Analysis (EDA)\n` +
      `5. Split data 80:20 stratified, pipeline TF-IDF + opsi SMOTE, & tuning GridSearchCV 5-fold\n` +
      `6. Evaluasi metrik data uji, Confusion Matrix, & Uji McNemar Exact.` +
      cite('Artikel Bab 2, Gambar 1 (Hal. 3)'),
  },
  gambar2: {
    page: 'eda',
    text:
      `**Gambar 2 (Hal. 6)** memvisualisasikan dua grafik EDA:\n` +
      `- **Kiri:** Distribusi label sentimen pada 7.973 ulasan — **Negatif 4.945 (62%)** vs **Positif 3.028 (38%)**.\n` +
      `- **Kanan:** Histogram distribusi panjang kata per ulasan (dipotong pada batas atas 100 kata).` +
      cite('Artikel Bab 3.2, Gambar 2 (Hal. 6); Notebook Cell 20'),
  },
  gambar3: {
    page: 'compare',
    text:
      `**Gambar 3 (Hal. 8)** adalah diagram batang perbandingan 4 metrik utama pada 1.595 data uji yang memperlihatkan **Naive Bayes mengungguli KNN** di seluruh metrik (Accuracy 82,45% vs 76,68%; F1-macro 81,46% vs 74,34%).` +
      cite('Artikel Bab 3.5, Gambar 3 (Hal. 8); Notebook Cell 31'),
  },
  gambar4: {
    page: 'compare',
    text:
      `**Gambar 4 (Hal. 9)** menampilkan *heatmap* **Confusion Matrix** kedua model pada 1.595 data uji:\n\n` +
      `| Sel Matriks | Naive Bayes | KNN (K=9) |\n|---|---|---|\n` +
      `| **True Negative (TN)** — aktual negatif, tebak negatif | 841 | **852** |\n` +
      `| **False Positive (FP)** — aktual negatif, tebak positif | 148 | 137 |\n` +
      `| **False Negative (FN)** — aktual positif, tebak negatif | **132** | 235 |\n` +
      `| **True Positive (TP)** — aktual positif, tebak positif | **474** | 371 |\n\n` +
      `Naive Bayes jauh lebih sedikit melewatkan ulasan positif (FN 132 vs 235 → Recall positif **0,78 vs 0,61**).` +
      cite('Artikel Bab 3.6, Gambar 4 (Hal. 9); Notebook Cell 30'),
  },
}

// ---------------------------------------------------------------------------
// 2. NOTEBOOK CODE CELLS & NAMED CODE TOPICS (.ipynb Cell 0–34)
// ---------------------------------------------------------------------------
export const CODE_SNIPPETS = {
  scraping: {
    cells: 'Cell 5',
    title: 'Scraping Google Play Store & Filter > 10 Kata',
    desc: 'Mengambil ulasan Bahasa Indonesia (`com.miHoYo.GenshinImpact`) per batch 200 hingga 20.000 mentah, menghapus duplikat konten (17.084), dan menyaring > 10 kata (7.976 ulasan).',
    code:
      `# Cell 5 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `TARGET_DATA = 15000; MIN_KATA = 10; MAX_MENTAH = 20000\n` +
      `while valid < int(TARGET_DATA * 1.15) and len(semua) < MAX_MENTAH:\n` +
      `    batch, token = reviews('com.miHoYo.GenshinImpact', lang='id', country='id',\n` +
      `                           sort=Sort.NEWEST, count=200, continuation_token=token)\n` +
      `    semua.extend(batch)\n` +
      `    valid += sum(len(str(r['content']).split()) > MIN_KATA for r in batch)\n\n` +
      `d = pd.DataFrame(semua)[['reviewId', 'userName', 'at', 'content', 'score']]\n` +
      `d = d.dropna(subset=['content']).drop_duplicates(subset=['content'])  # -> 17.084\n` +
      `d = d[d['content'].apply(lambda x: len(str(x).split()) > MIN_KATA)]   # -> 7.976`,
    page: 'method',
  },
  preprocessing: {
    cells: 'Cell 9–10',
    title: 'Preprocessing 7 Tahap, Kamus Slang (82 Kata) & gabung_negasi',
    desc: 'Melakukan case folding, regex cleaning, normalisasi slang, stopword Sastrawi minus 7 kata negasi, stemming ber-cache, dan penggabungan token `neg_`.',
    code:
      `# Cell 9 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `NEGASI = {'tidak', 'bukan', 'belum', 'jangan', 'tanpa', 'kurang', 'tak'}\n` +
      `STOPWORDS = set(StopWordRemoverFactory().get_stop_words()) - NEGASI\n\n` +
      `def preprocess(text):\n` +
      `    t = str(text).lower()\n` +
      `    t = re.sub(r'http\\S+|www\\S+', ' ', t)\n` +
      `    t = re.sub(r'[^a-z\\s]', ' ', t)\n` +
      `    t = re.sub(r'(.)\\1{2,}', r'\\1', t)  # bagusss -> bagus\n` +
      `    norm = []\n` +
      `    for w in t.split():\n` +
      `        norm.extend(SLANG.get(w, w).split())\n` +
      `    norm = [w for w in norm if w not in STOPWORDS and len(w) > 1]\n` +
      `    return [stem_kata(w) for w in norm]\n\n` +
      `def gabung_negasi(tokens):\n` +
      `    out, i = [], 0\n` +
      `    while i < len(tokens):\n` +
      `        if tokens[i] in NEGASI and i + 1 < len(tokens) and tokens[i+1] not in NEGASI:\n` +
      `            out.append('neg_' + tokens[i+1]); i += 2\n` +
      `        else:\n` +
      `            out.append(tokens[i]); i += 1\n` +
      `    return out`,
    page: 'method',
  },
  lexicon: {
    cells: 'Cell 12',
    title: 'Pelabelan Pembanding Lexicon InSet + Filter Kata Topik & Domain Game',
    desc: 'Menghapus 35 kata topik netral game (`gacha`, `grafik`, `karakter`, dll.) dari InSet dan menambahkan 52 kata opini gamer (`lag:-3`, `pelit:-3`, `bagus:3`, dll.) hingga total 6.544 kata.',
    code:
      `# Cell 12 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `for k in TOPIK:          # 35 kata topik dikeluarkan\n` +
      `    LEX.pop(stem_kata(k), None)\n` +
      `for k, v in DOMAIN.items():  # 52 kata opini game dimasukkan\n` +
      `    LEX[stem_kata(k)] = v\n\n` +
      `def skor_sentimen(tokens):\n` +
      `    s = 0\n` +
      `    for i, t in enumerate(tokens):\n` +
      `        w = LEX.get(t, 0)\n` +
      `        if w and any(x in NEGASI for x in tokens[max(0, i-2):i]):\n` +
      `            w = -w\n` +
      `        s += w\n` +
      `    return s`,
    page: 'eda',
  },
  labeling: {
    cells: 'Cell 14 & Cell 16',
    title: 'Pelabelan Utama IndoRoBERTa & Validasi Cohen\'s Kappa',
    desc: 'Menjalankan `w11wo/indonesian-roberta-base-sentiment-classifier` pada teks asli (`max_length=128`), mengalihkan komentar netral via `p_pos >= p_neg`, lalu menghitung Cohen\'s Kappa terhadap rating.',
    code:
      `# Cell 14 & 16 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `MODEL_ID = 'w11wo/indonesian-roberta-base-sentiment-classifier'\n` +
      `clf = pipeline('text-classification', model=MODEL_ID, tokenizer=MODEL_ID,\n` +
      `               device=device, truncation=True, max_length=128, top_k=None)\n\n` +
      `df['label_bert'] = np.where(df['p_pos'] >= df['p_neg'], 'positif', 'negatif')\n` +
      `# Validasi terhadap 7.324 ulasan (rating 1-2 negatif, 4-5 positif, rating 3 diabaikan):\n` +
      `kappa = cohen_kappa_score(cek['label_rating'], cek['label_bert'])  # -> 0.528`,
    page: 'eda',
  },
  eda: {
    cells: 'Cell 20',
    title: 'Exploratory Data Analysis & Top 15 Kata per Kelas',
    desc: 'Menghitung distribusi label, panjang kata ulasan, dan 15 kata paling sering muncul pada kolom `teks_bersih`.',
    code:
      `# Cell 20 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `top = {}\n` +
      `for lb in ['positif', 'negatif']:\n` +
      `    cnt = Counter(' '.join(data.loc[data['label'] == lb, 'teks_bersih']).split())\n` +
      `    top[lb] = cnt.most_common(15)`,
    page: 'eda',
  },
  gridsearch: {
    cells: 'Cell 24 & Cell 26',
    title: 'Split 80:20, Pipeline Anti-Leakage & GridSearchCV 5-Fold',
    desc: 'Membungkus `TfidfVectorizer(min_df=2)` dan `SMOTE` di dalam `imblearn.pipeline.Pipeline` agar hanya di-fit pada fold latih.',
    code:
      `# Cell 24 & 26 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `X_train, X_test, y_train, y_test = train_test_split(\n` +
      `    data['teks_model'], data['label'], test_size=0.2, random_state=42, stratify=data['label'])\n\n` +
      `pipe_nb = Pipeline([('tfidf', TfidfVectorizer(min_df=2)), ('smote', 'passthrough'), ('clf', MultinomialNB())])\n` +
      `pipe_knn = Pipeline([('tfidf', TfidfVectorizer(min_df=2)), ('smote', 'passthrough'),\n` +
      `                     ('clf', KNeighborsClassifier(metric='cosine', algorithm='brute'))])\n\n` +
      `gs_nb  = GridSearchCV(pipe_nb, grid_nb, scoring='f1_macro', cv=cv, n_jobs=-1, refit=True)\n` +
      `gs_knn = GridSearchCV(pipe_knn, grid_knn, scoring='f1_macro', cv=cv, n_jobs=-1, refit=True)`,
    page: 'method',
  },
  comparison: {
    cells: 'Cell 29–30',
    title: 'Evaluasi Data Uji & Confusion Matrix',
    desc: 'Mengukur akurasi, precision/recall/F1 macro, waktu training (`refit_time_`), waktu prediksi, serta menggambar Confusion Matrix.',
    code:
      `# Cell 29–30 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `t0 = time.perf_counter()\n` +
      `p = gs.best_estimator_.predict(X_test)\n` +
      `t_pred = time.perf_counter() - t0\n` +
      `pr, rc, f1, _ = precision_recall_fscore_support(y_test, p, average='macro', zero_division=0)\n` +
      `cm = confusion_matrix(y_test, p, labels=['negatif', 'positif'])`,
    page: 'compare',
  },
  mcnemar: {
    cells: 'Cell 33–34',
    title: 'Uji Signifikansi McNemar Exact & Ekstraksi 195 Galat',
    desc: 'Menghitung pasangan diskordan `b = 177` dan `c = 85` menggunakan `scipy.stats.binomtest` serta menyaring ulasan yang salah di kedua model.',
    code:
      `# Cell 33–34 — Sentimen_Genshin_NB_vs_KNN.ipynb\n` +
      `benar_nb  = preds['Naive Bayes'] == yt\n` +
      `benar_knn = preds['KNN'] == yt\n` +
      `b = int((benar_nb & ~benar_knn).sum())  # 177\n` +
      `c = int((~benar_nb & benar_knn).sum())  # 85\n` +
      `p_val = binomtest(min(b, c), b + c, 0.5).pvalue  # 0.0000 -> p < 0.001\n\n` +
      `salah_dua = salah[(salah['label'] != salah['prediksi_NB']) & (salah['label'] != salah['prediksi_KNN'])]\n` +
      `print('Jumlah ulasan salah di kedua model:', len(salah_dua))  # 195`,
    page: 'explorer',
  },
}

const CELL_NUMBER_MAP = [
  { range: [0, 3], key: 'scraping', note: 'Cell 0–3 berisi judul, instalasi library (`google-play-scraper`, `Sastrawi`, `imbalanced-learn`, `transformers`), dan import konfigurasi awal (`RANDOM_STATE = 42`).' },
  { range: [4, 7], key: 'scraping' },
  { range: [8, 10], key: 'preprocessing' },
  { range: [11, 12], key: 'lexicon' },
  { range: [13, 18], key: 'labeling' },
  { range: [19, 22], key: 'eda' },
  { range: [23, 27], key: 'gridsearch' },
  { range: [28, 31], key: 'comparison' },
  { range: [32, 34], key: 'mcnemar' },
]

export function lookupCodeOrTable(q) {
  // Exact Tabel 1..7 or Gambar 1..4
  const tblMatches = [...q.matchAll(/\btabel\s*([1-7])\b/g)].map((m) => `tabel${m[1]}`)
  const figMatches = [...q.matchAll(/\bgambar\s*([1-4])\b/g)].map((m) => `gambar${m[1]}`)
  const keys = [...new Set([...tblMatches, ...figMatches])]
  if (keys.length) {
    const combined = keys.map((k) => TABLES_AND_FIGURES[k]?.text).filter(Boolean).join('\n\n')
    const first = TABLES_AND_FIGURES[keys[0]]
    return {
      text: combined,
      topic: first?.topic || 'comparison',
      page: first?.page,
    }
  }

  // Exact Cell number lookup ("cell 9", "isi cell 33")
  const cellMatch = q.match(/\bcell\s*(\d{1,2})\b/)
  if (cellMatch) {
    const num = Number(cellMatch[1])
    if (num >= 0 && num <= 34) {
      const hit = CELL_NUMBER_MAP.find((c) => num >= c.range[0] && num <= c.range[1])
      const snip = CODE_SNIPPETS[hit.key]
      return {
        text:
          `**${snip.cells} — ${snip.title}**\n` +
          `${hit.note || snip.desc}\n\n` +
          `\`\`\`python\n${snip.code}\n\`\`\`` +
          cite(`Notebook Sentimen_Genshin_NB_vs_KNN.ipynb (${snip.cells})`),
        topic: hit.key,
        page: snip.page,
      }
    }
    return {
      text: `Notebook \`Sentimen_Genshin_NB_vs_KNN.ipynb\` hanya memiliki **35 cell (Cell 0 sampai Cell 34)**.`,
    }
  }

  // Code request by topic ("tunjukkan kode gabung_negasi", "kode mcnemar", "script gridsearch")
  const asksCode = /\b(kode|kodenya|script|sintaks|syntax|potongan kode|implementasi)\b/.test(q)
  if (asksCode) {
    let key = null
    if (/gabung_negasi|negasi|preprocess|slang|sastrawi|stem/.test(q)) key = 'preprocessing'
    else if (/scraping|play store|reviews/.test(q)) key = 'scraping'
    else if (/inset|lexicon|leksikon|skor_sentimen/.test(q)) key = 'lexicon'
    else if (/indoroberta|roberta|bert|kappa|pelabelan/.test(q)) key = 'labeling'
    else if (/eda|top|counter|frekuensi/.test(q)) key = 'eda'
    else if (/gridsearch|pipeline|smote|tfidf|split/.test(q)) key = 'gridsearch'
    else if (/mcnemar|binomtest|195|salah_dua|galat/.test(q)) key = 'mcnemar'
    else if (/confusion|evaluasi|akurasi|classification_report/.test(q)) key = 'comparison'

    if (key) {
      const snip = CODE_SNIPPETS[key]
      return {
        text:
          `**${snip.title}** (${snip.cells}):\n` +
          `${snip.desc}\n\n` +
          `\`\`\`python\n${snip.code}\n\`\`\`` +
          cite(`Notebook Sentimen_Genshin_NB_vs_KNN.ipynb (${snip.cells})`),
        topic: key,
        page: snip.page,
      }
    }
  }

  return null
}

// ---------------------------------------------------------------------------
// 3. METRIC & PER-CLASS PRECISION/RECALL/F1 ANSWERS
// ---------------------------------------------------------------------------
function detectModels(q) {
  const nb = /\b(naive|bayes|nb|mnb|multinomial)\b/.test(q)
  const knn = /\b(knn|nearest|neighbor|neighbour)\b|k-nn|tetangga terdekat/.test(q)
  if (nb && !knn) return ['nb']
  if (knn && !nb) return ['knn']
  return ['nb', 'knn']
}

export function metricAnswer(q) {
  // Don't hijack "why" questions with bare metric numbers!
  if (/\b(mengapa|kenapa|alasan|penyebab|kok bisa)\b/.test(q)) return null
  // Don't hijack pure theoretical definitions ("apa itu precision dan recall?")
  if (/^(apa itu|pengertian|definisi|jelaskan pengertian)\b/.test(q) && !/genshin|nb|naive|knn|uji|penelitian|model/.test(q)) {
    return null
  }

  const found = METRICS.filter((m) => m.re.test(q))
  if (!found.length) return null

  const models = detectModels(q)
  const cls = /kelas positif|\bpositif\b/.test(q) ? 'positif' : /kelas negatif|\bnegatif\b/.test(q) ? 'negatif' : null
  const perClassable = found.filter((m) => ['prec', 'rec', 'f1'].includes(m.key))

  if (cls && perClassable.length) {
    const keyMap = { prec: 'p', rec: 'r', f1: 'f1' }
    if (models.length === 1) {
      const mdl = M[models[0]]
      const parts = perClassable.map(
        (m) => `**${m.label.replace(' macro', '')} kelas ${cls}: ${mdl.cls[cls][keyMap[m.key]]}**`
      )
      return {
        text: `Pada 1.595 data uji (support kelas ${cls} = ${mdl.cls[cls].sup}), **${mdl.name}** memperoleh ${parts.join(', ')}.` + cite('Notebook Cell 29; Artikel Bab 3.6'),
        topic: 'comparison',
        metricKeys: found.map((f) => f.key),
        modelKeys: models,
        page: 'compare',
      }
    }
    const rows = perClassable
      .map((m) => `| ${m.label.replace(' macro', '')} (${cls}) | **${M.nb.cls[cls][keyMap[m.key]]}** | ${M.knn.cls[cls][keyMap[m.key]]} |`)
      .join('\n')
    return {
      text:
        `Perbandingan metrik **kelas ${cls}** (support = ${M.nb.cls[cls].sup} ulasan uji):\n\n` +
        `| Metrik | Naive Bayes | KNN (K=9) |\n|---|---|---|\n${rows}` +
        cite('Notebook Cell 29; Artikel Bab 3.6'),
      topic: 'comparison',
      metricKeys: found.map((f) => f.key),
      modelKeys: models,
      page: 'compare',
    }
  }

  // Ask difference ("berapa selisih akurasi")
  if (/\bselisih\b/.test(q)) {
    return {
      text:
        `Selisih performa **Naive Bayes di atas KNN** pada 1.595 data uji:\n` +
        `- **Accuracy:** unggul **+5,77 poin persentase** (82,45% vs 76,68%)\n` +
        `- **F1-score macro:** unggul **+7,12 poin persentase** (81,46% vs 74,34%)\n` +
        `- **Recall macro:** unggul **+7,95 poin persentase** (81,63% vs 73,68%)\n` +
        `- **Precision macro:** unggul **+5,61 poin persentase** (81,32% vs 75,71%)` +
        cite('Artikel Bab 3.5 (Hal. 8–9)'),
      topic: 'comparison',
      page: 'compare',
    }
  }

  const metrics = found.slice(0, 4)
  if (models.length === 1 && metrics.length === 1) {
    const m = metrics[0]
    const mdl = M[models[0]]
    const other = M[models[0] === 'nb' ? 'knn' : 'nb']
    return {
      text:
        `**${m.label}** model **${mdl.name}** pada 1.595 data uji adalah **${mdl[m.key]}** ` +
        `(sebagai pembanding, ${other.short} memperoleh **${other[m.key]}**).` +
        cite(REF_METRIC[m.key]),
      topic: 'comparison',
      metricKeys: [m.key],
      modelKeys: models,
      page: 'compare',
    }
  }

  const header =
    models.length === 2
      ? '| Metrik | Naive Bayes | KNN (K=9) |\n|---|---|---|'
      : `| Metrik | ${M[models[0]].short} |\n|---|---|`
  const rows = metrics
    .map((m) =>
      models.length === 2
        ? `| ${m.label} | **${M.nb[m.key]}** | ${M.knn[m.key]} |`
        : `| ${m.label} | **${M[models[0]][m.key]}** |`
    )
    .join('\n')

  let note = ''
  if (models.length === 2 && metrics.some((m) => ['acc', 'f1', 'prec', 'rec'].includes(m.key))) {
    note = '\n\nNaive Bayes unggul signifikan secara statistik (**McNemar exact p < 0,001**).'
  }
  return {
    text:
      `Hasil evaluasi pada **1.595 data uji**:\n\n${header}\n${rows}${note}` +
      cite([...new Set(metrics.map((m) => REF_METRIC[m.key]))].join('; ')),
    topic: 'comparison',
    metricKeys: metrics.map((m) => m.key),
    modelKeys: models,
    page: 'compare',
  }
}

// ---------------------------------------------------------------------------
// 4. DEEP EXPLANATORY & FACTUAL RESEARCH INTENTS
// ---------------------------------------------------------------------------
const FACTS = [
  {
    topic: 'preprocessing',
    page: 'method',
    re: /teks_bersih.{0,25}teks_model|teks_model.{0,25}teks_bersih|perbedaan.{0,20}(teks bersih|teks_bersih)/,
    text:
      `Perbedaan kolom **\`teks_bersih\`** dan **\`teks_model\`** di notebook:\n` +
      `- **\`teks_bersih\`:** Hasil preprocessing hingga stemming **sebelum** penggabungan negasi (contoh: \`"tidak bagus"\`). Dipakai untuk **analisis frekuensi kata (EDA)** agar kata tetap terbaca alami.\n` +
      `- **\`teks_model\`:** Hasil setelah fungsi \`gabung_negasi()\` (contoh: \`"neg_bagus"\`). Dipakai untuk **deduplikasi akhir, pembobotan TF-IDF, dan pelatihan model NB & KNN** agar polaritas negasi tidak hilang.`,
    ref: 'Artikel Bab 3.1 (Hal. 6); Notebook Cell 9–10 & Cell 20',
  },
  {
    topic: 'labeling',
    page: 'eda',
    re: /(mengapa|kenapa).{0,35}(indoroberta|roberta|tidak pakai rating|bukan rating|lexicon|inset)|indoroberta.{0,25}(rating|inset)/,
    text:
      `Alasan penelitian memakai **IndoRoBERTa** sebagai label utama (bukan rating bintang atau Lexicon InSet):\n` +
      `1. **Rating bintang sering kontradiktif dengan isi teks** — misalnya pemain memberi bintang 5 tetapi isi ulasannya mengeluhkan bug/gacha, atau sebaliknya (terlihat pada Cell 16: ada 1.461 ulasan rating 4–5 yang isi teksnya negatif).\n` +
      `2. **Lebih akurat memahami konteks kalimat dibandingkan Lexicon:** Saat divalidasi pada 7.324 ulasan, IndoRoBERTa mencapai kesepakatan **75,874% (Cohen's Kappa 0,528)**, jauh mengungguli Lexicon InSet yang hanya **64,678% (Kappa 0,307)**.`,
    ref: 'Artikel Bab 1 (Hal. 2–3), Bab 2.3 & Bab 3.2 (Tabel 3); Notebook Cell 16',
  },
  {
    topic: 'labeling',
    page: 'eda',
    re: /rating 3|bintang 3/,
    text:
      `**Rating 3 dikeluarkan hanya pada tahap validasi perbandingan label** (sehingga dari 7.973 data, yang dibandingkan ke rating berjumlah **7.324 ulasan**, artinya ada 649 ulasan bintang 3). Alasannya karena bintang 3 bersifat **ambigu/tengah-tengah**, tidak tegas mewakili positif (4–5) maupun negatif (1–2). Namun seluruh 649 ulasan bintang 3 tersebut **tetap dipakai dalam pelatihan & pengujian model** menggunakan label IndoRoBERTa.`,
    ref: 'Artikel Bab 2.3 & Bab 3.2; Notebook Cell 16',
  },
  {
    topic: 'gridsearch',
    page: 'method',
    re: /(mengapa|kenapa).{0,30}knn.{0,25}(tanpa smote|tidak pakai smote)|smote.{0,25}knn/,
    text:
      `Pada **GridSearchCV 5-fold**, opsi memakai SMOTE vs tanpa SMOTE diuji secara objektif pada kedua algoritma:\n` +
      `- **Naive Bayes meningkat dengan SMOTE** (CV F1-macro **0,8263**) karena penyeimbangan frekuensi kelas membantu menormalkan *prior* dan bobot log-probabilitas kelas positif.\n` +
      `- **KNN justru lebih optimal tanpa SMOTE** (CV F1-macro **0,7707**) karena titik sintetis hasil interpolasi SMOTE di ruang TF-IDF berdimensi tinggi dapat merapatkan batas antar-kelas dan mengganggu tetangga terdekat (*K=9, bobot distance*).`,
    ref: 'Artikel Bab 3.4 (Tabel 5); Notebook Cell 24–26 (penjelasan mekanisme = teori ML)',
  },
  {
    topic: 'gridsearch',
    page: 'method',
    re: /data leakage|kebocoran data/,
    text:
      `Pencegahan **data leakage (kebocoran data)** dilakukan dengan dua langkah ketat di notebook:\n` +
      `1. **Deduplikasi setelah normalisasi (\`teks_model\`):** Menghapus ulasan yang menjadi identik setelah preprocessing agar kalimat yang sama tidak bocor ke *train* dan *test* sekaligus.\n` +
      `2. **Membungkus TF-IDF & SMOTE di dalam \`imblearn.pipeline.Pipeline\`:** Saat GridSearchCV 5-fold berjalan, kosakata IDF dan sampel sintetis SMOTE **hanya dipelajari dari fold latih**, tidak pernah menyentuh fold validasi maupun 1.595 data uji.`,
    ref: 'Artikel Bab 2.4 & Bab 3.1; Notebook Cell 10 & Cell 23–24',
  },
  {
    topic: 'comparison',
    page: 'compare',
    re: /(mengapa|kenapa).{0,35}(training|latih).{0,30}(lama|lambat)|waktu.{0,25}(training|komputasi|prediksi)/,
    text:
      `Perbandingan waktu komputasi kedua model memiliki pola berkebalikan yang sangat logis:\n\n` +
      `| Tahap Waktu | Naive Bayes | KNN (K=9) | Penjelasan |\n|---|---|---|---|\n` +
      `| **Training (\`refit_time_\`)** | 0,7172 s | **0,3791 s** | Pipeline terbaik NB menjalankan **SMOTE** lebih dulu, sedangkan KNN (*lazy learner*, tanpa SMOTE) hanya menyimpan matriks TF-IDF. |\n` +
      `| **Prediksi (1.595 uji)** | **0,0705 s** | 0,5324 s | NB cukup menjumlahkan bobot log-probabilitas kata (**7,55× lebih cepat**), sedangkan KNN *brute-force* menghitung *cosine distance* ke seluruh 6.378 data latih. |`,
    ref: 'Artikel Bab 3.5 (Hal. 9); Notebook Cell 29',
  },
  {
    topic: 'comparison',
    page: 'compare',
    re: /(mengapa|kenapa).{0,35}(naive|bayes|nb).{0,30}(unggul|menang|lebih baik|lebih bagus|akurat)|(mengapa|kenapa).{0,25}knn.{0,25}(kalah|lebih rendah|kurang)/,
    text:
      `Mengapa **Multinomial Naive Bayes unggul signifikan** atas KNN (82,45% vs 76,68%, p < 0,001)?\n` +
      `1. **Jauh lebih peka terhadap kelas minoritas (Positif):** Dengan bantuan SMOTE, Naive Bayes meraih **Recall positif 0,78** (hanya salah 132 dari 606), sedangkan KNN hanya **0,61** (gagal mengenali 235 ulasan positif).\n` +
      `2. **Karakteristik matriks TF-IDF yang sangat jarang (*sparse*) & berdimensi ribuan:** Naive Bayes mengakumulasi bukti probabilitas tiap kata/bigram secara langsung, sedangkan kemiripan sudut (*cosine*) pada KNN mudah terdistraksi oleh kata-kata umum (\`game\`, \`main\`, \`karakter\`) yang muncul di kedua sentimen.`,
    ref: 'Artikel Bab 3.5–3.7; poin ke-2 merupakan analisis sifat algoritma pada fitur TF-IDF',
  },
  {
    topic: 'mcnemar',
    page: 'explorer',
    re: /contoh.{0,25}(salah|galat|error|195)|ulasan.{0,20}salah.{0,20}kedua|banyu biru|faris hakim|cell 34/,
    text:
      `Dari **1.595 data uji**, terdapat **195 ulasan yang salah diklasifikasikan oleh kedua model sekaligus** (\`salah_dua\` pada Cell 34). Contoh nyatanya:\n` +
      `- **Sentimen Campuran (*Banyu Biru*, label aktual negatif → ditebak positif):** *"ok lah untuk gameplay nya masih bagus tapi ada masalah..."* — kata positif \`bagus\` mendominasi bobot kata meski inti ulasan mengeluh.\n` +
      `- **Kritik konstruktif (*Faris Hakim* & *Ario Saputro*, aktual positif → ditebak negatif):** memberi saran fitur/feedback panjang sehingga kosakatanya menyerupai keluhan.\n` +
      `- **Slang ekstrem / sarkasme (*Andypratama Andy*, *1Million Subscriber*):** singkatan yang belum terpetakan atau pujian bernada sindiran.`,
    ref: 'Artikel Bab 3.7 (Hal. 10); Notebook Cell 34',
  },
  {
    topic: 'mcnemar',
    page: 'compare',
    re: /\bmcnemar\b|binomtest|signifikansi statistik|pasangan diskordan|\b177\b/,
    text:
      `**Uji McNemar Exact** menguji apakah perbedaan akurasi kedua model pada 1.595 data uji yang sama terjadi secara kebetulan atau signifikan:\n` +
      `- **\`b = 177\` ulasan:** Naive Bayes **BENAR**, tetapi KNN **SALAH**.\n` +
      `- **\`c = 85\` ulasan:** Naive Bayes **SALAH**, tetapi KNN **BENAR**.\n` +
      `- Dihitung dengan \`binomtest(min(177, 85), 177 + 85, 0.5)\` menghasilkan **p < 0,001** (tampil \`0,0000\` pada 4 desimal) < α = 0,05 → keunggulan Naive Bayes **terbukti signifikan secara statistik**.`,
    ref: 'Artikel Bab 2.6 & Bab 3.7 (Tabel 7); Notebook Cell 33',
  },
  {
    topic: 'overview',
    page: 'method',
    re: /alur penelitian|tahapan penelitian|metodologi penelitian|langkah.{0,15}penelitian|proses penelitian/,
    text:
      `**Alur Metodologi Penelitian** secara berurutan (Bab 2 Artikel & Cell 0–34 Notebook):\n` +
      `1. **Akuisisi Data:** Scraping Google Play Store (\`com.miHoYo.GenshinImpact\`) → 20.000 mentah → 17.084 unik → 7.976 (> 10 kata).\n` +
      `2. **Preprocessing 7 Tahap:** Case folding, regex cleaning, tokenizing, normalisasi 82 kata slang, stopword Sastrawi (kecuali 7 negasi), stemming Sastrawi, dan \`gabung_negasi\` (\`neg_\`) → **7.973 ulasan bersih**.\n` +
      `3. **Pelabelan & Validasi:** Pelabelan biner **IndoRoBERTa** (62% negatif, 38% positif) yang divalidasi terhadap rating & Lexicon InSet via *Cohen's Kappa* (0,528 vs 0,307).\n` +
      `4. **Pembagian & Pipeline:** Split 80:20 stratified (6.378 latih : 1.595 uji) dengan \`imblearn.Pipeline\` (\`TfidfVectorizer(min_df=2)\` + opsi \`SMOTE\`).\n` +
      `5. **Optimasi GridSearchCV 5-Fold:** Pencarian parameter berbasis *F1-macro* (16 kombinasi NB, 32 kombinasi Cosine KNN).\n` +
      `6. **Evaluasi & Uji Signifikansi:** Pengujian metrik uji, Confusion Matrix, Uji McNemar Exact (\`p < 0,001\`), dan analisis 195 galat.`,
    ref: 'Artikel Bab 2 (Gambar 1, Hal. 3–5); Notebook Cell 0–34',
  },
  {
    topic: 'overview',
    page: 'overview',
    re: /tentang apa penelitian|ringkasan penelitian|abstrak|jelaskan penelitian ini|isi jurnal|isi artikel/,
    text:
      `Penelitian ini berjudul **"Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact"** (Prodi Informatika, Universitas Teknokrat Indonesia).\n\n` +
      `- **Objek & Data:** **7.973 ulasan** berbahasa Indonesia di Google Play Store yang dilabeli dengan **IndoRoBERTa** (4.945 negatif / 62% dan 3.028 positif / 38%; Cohen's Kappa 0,528).\n` +
      `- **Metode:** Pembobotan **TF-IDF unigram-bigram (1,2)**, pembagian 80:20 (6.378 latih : 1.595 uji), dan optimasi **GridSearchCV 5-fold**.\n` +
      `- **Hasil Utama:** **Multinomial Naive Bayes** (alpha 0,5 + SMOTE) mengungguli **Cosine KNN** (K=9, distance, tanpa SMOTE) dengan akurasi **82,45% vs 76,68%**, F1-macro **81,46% vs 74,34%**, prediksi **7,55× lebih cepat**, dan signifikan pada **Uji McNemar Exact (p < 0,001)**.`,
    ref: 'Artikel JDMSI Abstrak (Hal. 1–2) & Bab 4 (Hal. 10–11)',
  },
  {
    topic: 'overview',
    page: 'compare',
    re: /kesimpulan|hasil akhir|siapa (yang )?menang|mana (yang )?(lebih )?(baik|bagus|unggul|akurat)|model terbaik|algoritma terbaik|perbandingan nb dan knn|naive bayes vs knn|nb vs knn/,
    text:
      `**Multinomial Naive Bayes unggul signifikan atas KNN** pada seluruh metrik evaluasi utama (1.595 data uji):\n\n` +
      `| Metrik | Naive Bayes | KNN (K=9) |\n|---|---|---|\n` +
      `| Accuracy | **82,45%** | 76,68% |\n` +
      `| Precision macro | **81,32%** | 75,71% |\n` +
      `| Recall macro | **81,63%** | 73,68% |\n` +
      `| F1-score macro | **81,46%** | 74,34% |\n` +
      `| Recall kelas positif | **0,78** | 0,61 |\n` +
      `| Waktu prediksi | **0,0705 s** | 0,5324 s |\n\n` +
      `Uji **McNemar Exact** menghasilkan \`b = 177\` vs \`c = 85\` (**p < 0,001**), membuktikan keunggulan Naive Bayes bukan kebetulan.`,
    ref: 'Artikel Bab 3.5–3.7 (Tabel 6–7) & Bab 4; Notebook Cell 29–33',
  },
  {
    topic: 'scraping',
    page: 'method',
    re: /(data|sampel) (latih|training|train|uji|test|testing)|train.?test|pembagian data|split data|80.?20/,
    text:
      `Dataset 7.973 ulasan dibagi dengan rasio **80:20 secara *stratified*** (\`random_state=42\`):\n` +
      `- **Data latih (*train*):** **6.378 ulasan** (dipakai untuk 5-fold GridSearchCV; saat NB memakai SMOTE, jumlah tiap kelas latih diseimbangkan menjadi 3.956 : 3.956).\n` +
      `- **Data uji (*test*):** **1.595 ulasan** (terdiri dari **989 negatif** dan **606 positif**).`,
    ref: 'Artikel Bab 2.4 (Hal. 5); Notebook Cell 24 & Cell 29',
  },
  {
    topic: 'scraping',
    page: 'method',
    re: /(berapa|jumlah|total|banyak).{0,25}(data|ulasan|review|dataset|korpus)/,
    not: /latih|uji|train|test|positif|negatif|label|salah|galat|195/,
    text:
      `Jumlah data akhir penelitian ini adalah **7.973 ulasan bersih** (\`data_bersih_genshin.csv\`, 8 kolom), yang disaring dari:\n` +
      `- **20.000** ulasan mentah hasil scraping Google Play Store\n` +
      `- **17.084** ulasan setelah hapus baris kosong & duplikat konten\n` +
      `- **7.976** ulasan setelah filter panjang **> 10 kata**\n` +
      `- **7.973** ulasan setelah 2 ulasan kosong & 1 duplikat pasca-normalisasi dibuang.`,
    ref: 'Artikel Bab 3.1 (Tabel 2); Notebook Cell 5 & Cell 10',
  },
  {
    topic: 'labeling',
    page: 'eda',
    re: /(distribusi|sebaran|komposisi|proporsi|jumlah|berapa).{0,25}(label|kelas|positif|negatif)/,
    not: /recall|precision|presisi|f1|akurasi|confusion|salah/,
    text:
      `Distribusi label sentimen hasil **IndoRoBERTa** pada 7.973 ulasan:\n` +
      `- **Sentimen Negatif:** **4.945 ulasan (62%)**\n` +
      `- **Sentimen Positif:** **3.028 ulasan (38%)**\n\n` +
      `Sebagai pembanding di Cell 12, pelabelan Lexicon InSet menghasilkan 4.603 negatif, 3.151 positif, dan 219 netral.`,
    ref: 'Artikel Bab 3.2 (Hal. 6); Notebook Cell 12, 14 & 18',
  },
  {
    topic: 'preprocessing',
    page: 'method',
    re: /tahap.{0,15}preprocessing|apa saja preprocessing|cara preprocessing|kamus slang|penanganan negasi|gabung_negasi|stopword|stemming/,
    text:
      `**7 Tahap Preprocessing Teks** pada Artikel Bab 2.2 & Cell 9 Notebook:\n` +
      `1. **Case folding:** Mengubah seluruh huruf menjadi huruf kecil.\n` +
      `2. **Cleaning regex:** Menghapus URL, angka, simbol, dan mereduksi huruf berulang ≥ 3 (\`bagusss\` → \`bagus\`).\n` +
      `3. **Tokenizing:** Memecah kalimat menjadi daftar kata.\n` +
      `4. **Normalisasi Slang (82 entri kamus \`SLANG\`):** Misal \`gak/ga/gk → tidak\`, \`gabisa → tidak bisa\`, \`bgt → banget\`, \`ngelag → lag\`, \`rungkad → rugi\`.\n` +
      `5. **Stopword removal Sastrawi (kecuali 7 kata negasi):** Kata \`tidak, bukan, belum, jangan, tanpa, kurang, tak\` dipertahankan.\n` +
      `6. **Stemming Sastrawi:** Mengubah kata berimbuhan ke kata dasar (kata negasi tidak di-stem).\n` +
      `7. **Penggabungan Negasi (\`gabung_negasi\`):** Mengikat kata negasi ke kata sesudahnya, misal \`"tidak bagus"\` → \`"neg_bagus"\`.`,
    ref: 'Artikel Bab 2.2 (Hal. 4); Notebook Cell 9–10',
  },
  {
    topic: 'eda',
    page: 'eda',
    re: /kata (paling )?sering|frekuensi kata|top (10|15) kata|hasil eda|custom stopword|skip dialog/,
    text:
      `Temuan utama **Exploratory Data Analysis (EDA)**:\n` +
      `- **5 Kata Teratas Positif:** \`game\` (2.516), \`nya\` (1.997), \`bagus\` (1.693), \`tidak\` (1.121), \`main\` (1.022).\n` +
      `- **5 Kata Teratas Negatif:** \`tidak\` (3.484), \`game\` (2.679), \`nya\` (2.256), \`main\` (1.427), \`skip\` (1.100).\n` +
      `- **Makna Domain:** Tingginya kata \`skip\` (1.100), \`lama\` (911), dan \`quest\` (734) di kelas negatif menunjukkan banyak pemain mengeluhkan dialog cerita yang panjang tanpa tombol *skip*. Munculnya \`nya\`, \`aja\`, dan \`kalau\` menunjukkan perlunya *custom stopword* pada studi lanjutan.`,
    ref: 'Artikel Bab 3.3 (Tabel 4, Hal. 7); Notebook Cell 20',
  },
  {
    topic: 'gridsearch',
    page: 'method',
    re: /parameter terbaik|hyperparameter|hasil gridsearch|konfigurasi terbaik|\balpha\b|nilai k\b|n_neighbors/,
    text:
      `Konfigurasi **hyperparameter terbaik** hasil GridSearchCV 5-fold (skor pencarian *F1-macro*):\n` +
      `- **Multinomial Naive Bayes (dari 16 kombinasi):** \`ngram_range=(1,2)\`, **dengan SMOTE**, \`alpha = 0,5\` → CV F1-macro **0,8263** (std 0,0055).\n` +
      `- **Cosine KNN (dari 32 kombinasi):** \`ngram_range=(1,2)\`, **tanpa SMOTE**, \`K = 9\`, \`weights='distance'\`, \`metric='cosine'\` → CV F1-macro **0,7707** (std 0,0092).`,
    ref: 'Artikel Bab 2.5 & Bab 3.4 (Tabel 5); Notebook Cell 24–27',
  },
  {
    topic: 'campus',
    source: 'Pengetahuan Umum · Profil Universitas Teknokrat Indonesia',
    re: /\b(rektor|wakil rektor|warek)\b.{0,35}\bteknokrat\b|\bteknokrat\b.{0,35}\b(rektor|wakil rektor|warek)\b/,
    text:
      `Rektor **Universitas Teknokrat Indonesia** saat ini adalah **Prof. Dr. H. M. Nasrullah Yusuf, S.E., M.B.A.**, didampingi Wakil Rektor **Dr. H. Mahathir Muhammad, S.E., M.M.** Kampus ini berlokasi di Jl. Zainal Abidin Pagar Alam No. 9–11, Labuhan Ratu, Kota Bandar Lampung.`,
    ref: 'Profil Resmi Universitas Teknokrat Indonesia',
  },
  {
    topic: 'authors',
    re: /\b(penulis|peneliti|pembuat|author|tim riset)\b|siapa yang (meneliti|menulis|membuat)|email penulis|afiliasi penulis/,
    not: /\b(rektor|dekan|kaprodi|dosen pembimbing)\b/,
    text:
      `**Identitas Peneliti & Afiliasi Artikel (Jurnal JDMSI):**\n` +
      `1. **Hadi Priono** (\`hadi_priono@teknokrat.ac.id\`)\n` +
      `2. **Muhammad Ba'asith Zaurdhan** (\`muhammad_ba'asith_zaurdhan@teknokrat.ac.id\`)\n` +
      `3. **Ukhvi Khilwa Salma** (\`ukhvi_khilwa_salma@teknokrat.ac.id\`)\n` +
      `4. **Noni Fifit Wardani** (\`noni_fifit_wardani@teknokrat.ac.id\`)\n\n` +
      `**Institusi:** Program Studi Informatika, Fakultas Teknik dan Ilmu Komputer, **Universitas Teknokrat Indonesia**, Bandar Lampung.`,
    ref: 'Artikel JDMSI Hal. 1',
  },
  {
    topic: 'overview',
    re: /keterbatasan|kelemahan penelitian|limitasi|saran penelitian|penelitian (selanjutnya|berikutnya|lanjutan)|future work/,
    text:
      `**Keterbatasan Penelitian & Saran Pengembangan (Bab 4 Artikel):**\n` +
      `- **Keterbatasan:** Hanya mencakup ulasan berbahasa Indonesia di Google Play Store, pelabelan dilakukan otomatis tanpa verifikasi anotator manusia, dan klasifikasi dibatasi dua kelas (positif & negatif).\n` +
      `- **Saran Penelitian Selanjutnya:**\n` +
      `  1. Memperluas rentang waktu & platform sumber data (App Store, media sosial, forum komunitas).\n` +
      `  2. Melibatkan **anotator manusia** untuk memvalidasi sampel label *gold-standard*.\n` +
      `  3. Menyusun **custom stopword** untuk menyaring partikel informal (\`nya\`, \`aja\`, \`kalau\`).\n` +
      `  4. Membandingkan dengan algoritma **SVM, Random Forest, atau arsitektur Deep Learning**.`,
    ref: 'Artikel Bab 4 (Hal. 11)',
  },
  {
    topic: 'overview',
    re: /kebaruan|novelty|kontribusi|gap penelitian|latar belakang|rumusan masalah|tujuan penelitian/,
    text:
      `**Latar Belakang, Kebaruan (*Novelty*), & Tujuan Penelitian (Bab 1 Artikel):**\n` +
      `- **Masalah & Gap Studi Terdahulu:** Studi sebelumnya umumnya menjadikan *rating bintang* atau leksikon sederhana sebagai label target, padahal skor bintang sering bertentangan dengan isi ulasan. Selain itu, jarang ada studi ulasan game Indonesia yang menggabungkan validasi **Cohen's Kappa**, **SMOTE bebas kebocoran di dalam CV pipeline**, dan **uji signifikansi McNemar**.\n` +
      `- **Tujuan:** Mengolah ulasan pemain Genshin Impact, menerapkan Multinomial NB & Cosine KNN berbasis TF-IDF, dan membuktikan secara statistik model mana yang lebih unggul pada data uji yang sama.`,
    ref: 'Artikel Bab 1 (Hal. 2–3)',
    page: 'overview',
  },
  {
    topic: 'overview',
    re: /daftar pustaka|referensi|sitasi|jurnal acuan|studi terdahulu/,
    text:
      `Artikel ini merujuk pada **22 pustaka ilmiah (\`[1]\`–\`[22]\`)**, di antaranya:\n` +
      `- **Survei & TF-IDF:** Wankhade dkk. \`[1]\` (2022), Tan dkk. \`[2]\` (2023), Cahyani & Patasik \`[3]\` (2021), Rifaldy dkk. \`[4]\` (2025).\n` +
      `- **Negasi & NLP Indonesia:** Darmayasa dkk. \`[5]\` (JTIIK 2025), Wilie dkk. \`[6]\` (*IndoNLU*, 2020), Koto & Rahmaningtyas \`[21]\` (*InSet Lexicon*, 2017).\n` +
      `- **Riset Genshin & Komparasi NB/KNN/SMOTE:** Arsi dkk. \`[7]\` (NB Genshin, 2024), Kusnadi dkk. \`[17]\` (BERT Genshin, 2021), Akbar & Ariany \`[12]\` (2026), Handoko dkk. \`[16]\` (2026), Liu dkk. \`[20]\` (*RoBERTa*), Rahmanda & Setiawan \`[22]\` (*SMOTE*).`,
    ref: 'Artikel Daftar Pustaka [1]–[22] (Hal. 11–13)',
  },
  {
    topic: 'overview',
    re: /\b(library|pustaka python|dipakai di colab|isi notebook|struktur notebook|berapa cell)\b/,
    text:
      `Notebook **\`Sentimen_Genshin_NB_vs_KNN.ipynb\`** terdiri atas **35 cell (12 Markdown & 23 Kode Python)** menggunakan pustaka utama:\n` +
      `- \`google-play-scraper\` — pengambilan ulasan Google Play Store\n` +
      `- \`PySastrawi\` — *stopword removal* & *stemming* Bahasa Indonesia\n` +
      `- \`transformers\` & \`torch\` — inferensi model \`w11wo/indonesian-roberta-base-sentiment-classifier\`\n` +
      `- \`scikit-learn\` — \`TfidfVectorizer\`, \`MultinomialNB\`, \`KNeighborsClassifier\`, \`GridSearchCV\`, metrik & \`cohen_kappa_score\`\n` +
      `- \`imbalanced-learn\` — \`Pipeline\` & \`SMOTE\`\n` +
      `- \`scipy.stats.binomtest\` — Uji McNemar Exact.`,
    ref: 'Notebook Cell 2–3',
    page: 'method',
  },
  {
    topic: 'defense',
    re: /pertanyaan (sidang|dosen|penguji)|simulasi sidang|tips sidang|presentasi/,
    text:
      `**3 Pertanyaan Favorit Dosen Penguji untuk Riset Ini & Jawaban Tepatnya:**\n` +
      `1. *"Mengapa tidak memakai rating bintang langsung sebagai label?"*\n` +
      `   → Karena rating sering tidak sesuai isi teks (ada 1.461 ulasan bintang 4–5 yang isinya mengeluh). Karena itu dipakai **IndoRoBERTa** yang terbukti lebih konsisten dibanding Lexicon InSet (Kappa **0,528 vs 0,307**).\n` +
      `2. *"Bagaimana memastikan SMOTE tidak menyebabkan data leakage?"*\n` +
      `   → \`TfidfVectorizer\` dan \`SMOTE\` dimasukkan ke dalam \`imblearn.pipeline.Pipeline\` sehingga hanya di-*fit* pada fold latih tiap iterasi 5-fold CV, sementara 1.595 data uji tetap murni.\n` +
      `3. *"Buktikan bahwa selisih akurasi 82,45% vs 76,68% bukan kebetulan!"*\n` +
      `   → Dibuktikan lewat **Uji McNemar Exact** pada pasangan prediksi data uji (\`b = 177\` vs \`c = 85\`) yang menghasilkan **p < 0,001 < α 0,05**.`,
    ref: 'Rangkuman Pertahanan Sidang dari Artikel Bab 2–3 & Notebook',
  },
]

export function factAnswer(q) {
  for (const f of FACTS) {
    if (f.re.test(q) && !(f.not && f.not.test(q))) {
      return { text: f.text + cite(f.ref), topic: f.topic, page: f.page, source: f.source }
    }
  }
  return null
}

// ---------------------------------------------------------------------------
// 5. BM25 PASSAGE RETRIEVAL OVER ALL 64 ARTICLE PARAGRAPHS
// ---------------------------------------------------------------------------
const STOP = new Set(
  ('apa apakah siapa dimana kapan mengapa kenapa bagaimana gimana berapa yang dan atau di ke dari pada untuk dengan ini itu ' +
    'adalah ialah merupakan yaitu dalam oleh sebagai tentang soal mengenai tolong coba jelaskan ceritakan sebutkan kasih tahu ' +
    'tau dong ya sih kah pun aja saja nya bisa ada buat jadi kalau kalo penelitian artikel jurnal paimon maksud arti fungsi')
    .split(' ')
)

const tokenize = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/(nya|lah|kah)$/, ''))
    .filter((w) => w.length > 2 && !STOP.has(w))

const DOCS = ARTICLE_PASSAGES.map((p) => ({ ...p, toks: tokenize(p.text) }))
const AVGDL = DOCS.reduce((a, d) => a + d.toks.length, 0) / Math.max(1, DOCS.length)
const DF = new Map()
DOCS.forEach((d) => new Set(d.toks).forEach((t) => DF.set(t, (DF.get(t) || 0) + 1)))

export function passageAnswer(query) {
  const qt = [...new Set(tokenize(query))]
  if (!qt.length) return null
  const N = DOCS.length
  const scored = DOCS.map((d) => {
    let s = 0
    let hits = 0
    for (const t of qt) {
      const tf = d.toks.filter((x) => x === t).length
      if (!tf) continue
      hits++
      const idf = Math.log(1 + (N - DF.get(t) + 0.5) / (DF.get(t) + 0.5))
      s += (idf * tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * (d.toks.length / AVGDL)))
    }
    return { d, s, hits }
  })
    .filter((x) => x.hits >= Math.min(2, qt.length) && !/^REFERENCES/.test(x.d.section) && x.d.text.length > 60)
    .sort((a, b) => b.s - a.s)

  const top = scored.slice(0, 2).filter((x) => x.s >= 3.2)
  if (!top.length) return null

  const quotes = top
    .map((h) => {
      const sec = h.d.section.trim()
      const cleanTxt = h.d.text.length > 480 ? h.d.text.slice(0, 480).replace(/\s\S*$/, '') + '…' : h.d.text
      return `> ${cleanTxt}\n\n_Rujukan: Artikel JDMSI Hal. ${h.d.page} (${sec})._`
    })
    .join('\n\n')

  return {
    text: `Berdasarkan bagian terkait pada **Artikel JDMSI**:\n\n${quotes}`,
    source: 'Kutipan Terverifikasi Artikel JDMSI',
  }
}

export function preciseResearchAnswer(q) {
  const exact = lookupCodeOrTable(q)
  if (exact) return exact
  // Prioritize explanatory "why/how" facts before bare metric tables
  if (/\b(mengapa|kenapa|alasan|penyebab|perbedaan|bedanya|alur|tahapan)\b/.test(q)) {
    return factAnswer(q) || metricAnswer(q)
  }
  return metricAnswer(q) || factAnswer(q)
}
