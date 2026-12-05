// Paimon Intelligent Hybrid Brain:
// 1) Grounded Research RAG from Artikel JDMSI (Hal. 1-13, Tabel 1-7, Ref [1]-[22]) & Sentimen_Genshin_NB_vs_KNN.ipynb (Cell 0-34)
// 2) Conversational Context Memory (handles follow-ups like "tunjukkan kodenya", "kenapa begitu?")
// 3) Built-in Math/Stats Calculator, Data Science/ML Encyclopedia, Genshin Lore & Daily Chat
// 4) Live Open-World Wikipedia Indonesia + English Search API (CORS-native in browser, zero API key!)

const ID_STOPWORDS = new Set([
  'apa', 'apakah', 'siapa', 'siapakah', 'dimana', 'kapan', 'mengapa', 'kenapa', 'bagaimana',
  'gimana', 'berapa', 'yang', 'dan', 'atau', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan',
  'ini', 'itu', 'adalah', 'ialah', 'merupakan', 'yaitu', 'yakni', 'dalam', 'oleh', 'sebagai',
  'tentang', 'soal', 'mengenai', 'tolong', 'coba', 'jelaskan', 'ceritakan', 'sebutkan', 'kasih',
  'tahu', 'tau', 'dong', 'ya', 'yah', 'sih', 'kah', 'pun', 'aja', 'saja', 'nya', 'lebih',
  'paling', 'bisa', 'ada', 'tidak', 'gak', 'ga', 'enggak', 'buat', 'jadi', 'kalau', 'kalo',
])

function normText(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[""'']/g, "'")
    .replace(/[^a-z0-9_+\-*/^().%\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasWord(q, word) {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9_])${esc}([^a-z0-9_]|$)`, 'i').test(q)
}

// ============================================================================
// 1. COMPLETE GROUNDED KNOWLEDGE BASE (ARTIKEL JDMSI + NOTEBOOK .IPYNB)
// ============================================================================
const RESEARCH_CHUNKS = [
  {
    id: 'conclusion',
    source: 'Artikel JDMSI Abstrak, Bab 3.5 (Tabel 6) & Bab 4; Notebook Cell 29–33',
    page: 'compare',
    actionLabel: 'Buka Halaman Komparasi',
    phrases: [
      'hasil akhir', 'hasil penelitian', 'kesimpulan penelitian', 'model terbaik', 'algoritma terbaik',
      'lebih baik', 'lebih bagus', 'lebih unggul', 'mana yang menang', 'siapa yang menang',
      'naive bayes vs knn', 'nb vs knn', 'perbandingan performa', 'ringkasan hasil', 'tabel 6',
    ],
    keywords: [
      'hasil', 'akhir', 'kesimpulan', 'unggul', 'menang', 'terbaik', 'komparasi', 'perbandingan',
      'akurasi', 'accuracy', 'f1', 'precision', 'recall', 'performa', 'evaluasi',
    ],
    answer:
      `Berdasarkan pengujian pada 1.595 data uji (Tabel 6 Artikel & Cell 29 .ipynb), **Multinomial Naive Bayes unggul signifikan atas KNN pada seluruh metrik utama**:\n` +
      `• **Accuracy:** Naive Bayes **82,45%** vs KNN **76,68%** (selisih +5,77 poin persentase)\n` +
      `• **Precision Macro:** Naive Bayes **81,32%** vs KNN **75,71%**\n` +
      `• **Recall Macro:** Naive Bayes **81,63%** vs KNN **73,68%**\n` +
      `• **F1-Score Macro:** Naive Bayes **81,46%** vs KNN **74,34%** (+7,12 poin persentase)\n` +
      `• **Recall Kelas Positif:** NB **0,78** vs KNN **0,61** (jauh lebih seimbang mengenali kelas minoritas)\n` +
      `• **Waktu Prediksi:** NB **0,0705 detik** vs KNN **0,5324 detik** (~7,55× lebih cepat)\n` +
      `• **Uji McNemar Exact:** b = 177 vs c = 85 (**p < 0,001** < α 0,05) → keunggulan NB signifikan secara statistik.`,
    code:
      `# Cell 29 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `pr, rc, f1, _ = precision_recall_fscore_support(y_test, p, average='macro', zero_division=0)\n` +
      `# Naive Bayes -> Akurasi: 0.8245, P: 0.8132, R: 0.8163, F1: 0.8146\n` +
      `# KNN (K=9)   -> Akurasi: 0.7668, P: 0.7571, R: 0.7368, F1: 0.7434`,
  },
  {
    id: 'authors_meta',
    source: 'Artikel JDMSI Hal. 1 (Header, Afiliasi & Email Penulis)',
    phrases: [
      'siapa peneliti', 'siapa penulis', 'tim peneliti', 'nama penulis', 'email penulis',
      'alamat kampus', 'universitas teknokrat', 'jurnal apa', 'jdmsi', 'identitas peneliti',
    ],
    keywords: [
      'peneliti', 'penelitinya', 'penulis', 'penulisnya', 'author', 'kelompok', 'anggota',
      'email', 'afiliasi', 'teknokrat', 'jdmsi', 'lampung', 'hadi', 'zaurdhan', 'ukhvi', 'noni',
    ],
    answer:
      `Identitas naskah penelitian pada jurnal **JDMSI**:\n` +
      `• **Judul:** *Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact*\n` +
      `• **Penulis & Email:**\n` +
      `  1. Hadi Priono (hadi_priono@teknokrat.ac.id)\n` +
      `  2. Muhammad Ba'asith Zaurdhan (muhammad_ba'asith_zaurdhan@teknokrat.ac.id)\n` +
      `  3. Ukhvi Khilwa Salma (ukhvi_khilwa_salma@teknokrat.ac.id)\n` +
      `  4. Noni Fifit Wardani (noni_fifit_wardani@teknokrat.ac.id)\n` +
      `• **Afiliasi:** Program Studi Informatika, Fakultas Teknik dan Ilmu Komputer, Universitas Teknokrat Indonesia (Jl. Zainal Abidin Pagar Alam No. 9–11, Labuhan Ratu, Bandar Lampung).`,
  },
  {
    id: 'background_problem',
    source: 'Artikel JDMSI Bab 1 (Pendahuluan, Hal. 2–3)',
    page: 'overview',
    actionLabel: 'Lihat Ringkasan di Beranda',
    phrases: [
      'latar belakang', 'rumusan masalah', 'permasalahan penelitian', 'tujuan penelitian',
      'kenapa meneliti', 'gap penelitian', 'kebaruan', 'novelty', 'kenapa tidak pakai rating',
    ],
    keywords: ['pendahuluan', 'masalah', 'rumusan', 'tujuan', 'kebaruan', 'gap', 'alasan'],
    answer:
      `Berdasarkan **Bab 1 Pendahuluan (Hal. 2–3)**:\n` +
      `• **Latar Belakang:** Ulasan Genshin Impact di Google Play Store sangat banyak dan mencakup opini tentang grafik, karakter, gameplay, cerita, sistem gacha, update, hingga masalah teknis, sehingga analisis manual memakan waktu & tenaga.\n` +
      `• **Gap Penelitian Terdahulu:** Studi sebelumnya umumnya hanya memakai *rating bintang* atau leksikon sederhana sebagai target sentimen yang rentan kontradiksi antara skor bintang dan isi teks, serta jarang mengintegrasikan pelabelan **IndoRoBERTa (divalidasi Cohen's Kappa)** + **SMOTE di dalam pipeline CV** + **uji signifikansi McNemar**.\n` +
      `• **Tujuan Penelitian:** Mengolah ulasan bahasa Indonesia pemain Genshin Impact, menerapkan Multinomial Naive Bayes & KNN berbasis TF-IDF, dan menentukan model terbaik secara terukur pada data uji yang sama.`,
  },
  {
    id: 'scraping_funnel',
    source: 'Artikel JDMSI Bab 2.1 (Tabel 1) & Bab 3.1 (Tabel 2); Notebook Cell 5–10 & Cell 22',
    page: 'method',
    actionLabel: 'Lihat Funnel Data di Metodologi',
    phrases: [
      'akuisisi data', 'scraping data', 'cara ambil data', 'google play scraper', 'jumlah data',
      'berapa data', 'berapa ulasan', 'penyusutan data', 'tabel 1', 'tabel 2', 'atribut data',
      'data mentah', 'data bersih', 'com.mihoyo.genshinimpact',
    ],
    keywords: [
      'scraping', 'akuisisi', 'dataset', 'mentah', 'duplikat', '20000', '17084', '7976', '7973',
      '15000', 'reviewid', 'username', 'atribut', 'kolom',
    ],
    answer:
      `Detail akuisisi & seleksi data (Bab 2.1, Tabel 1–2 & Cell 5–10 .ipynb):\n` +
      `• **Sumber & Parameter:** Google Play Store (\`com.miHoYo.GenshinImpact\`) via \`google-play-scraper\`, \`lang='id'\`, \`country='id'\`, \`sort=Sort.NEWEST\`, batch 200 ulasan (\`TARGET_DATA=15000\`, \`MAX_MENTAH=20000\`, \`MIN_KATA=10\`).\n` +
      `• **5 Atribut Awal (Tabel 1):** \`reviewId\`, \`userName\`, \`at\` (waktu), \`content\` (isi ulasan), dan \`score\` (rating bintang).\n` +
      `• **Tahapan Seleksi Data (Tabel 2):**\n` +
      `  1. Ulasan mentah hasil scraping: **20.000** ulasan\n` +
      `  2. Setelah hapus kosong & duplikat konten: **17.084** ulasan\n` +
      `  3. Setelah filter panjang > 10 kata: **7.976** ulasan (\`data_mentah_genshin.csv\`)\n` +
      `  4. Setelah preprocessing (2 kosong + 1 duplikat normalisasi dihapus): **7.973** ulasan akhir (\`data_bersih_genshin.csv\`, 8 kolom).`,
    code:
      `# Cell 5 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `TARGET_DATA = 15000; MIN_KATA = 10; MAX_MENTAH = 20000\n` +
      `batch, token = reviews('com.miHoYo.GenshinImpact', lang='id', country='id',\n` +
      `                       sort=Sort.NEWEST, count=200, continuation_token=token)`,
  },
  {
    id: 'preprocessing_slang_negasi',
    source: 'Artikel JDMSI Bab 2.2 (Hal. 4) & Bab 3.1; Notebook Cell 9–10',
    page: 'method',
    actionLabel: 'Lihat Tahap Preprocessing',
    phrases: [
      'tahap preprocessing', 'preprocessing teks', 'kamus slang', 'kata tidak baku',
      'penanganan negasi', 'gabung negasi', 'gabung_negasi', 'teks_bersih', 'teks_model', 'stopword sastrawi',
      'stemming sastrawi', 'case folding', 'regex cleaning',
    ],
    keywords: [
      'preprocessing', 'preprocess', 'case', 'cleaning', 'tokenizing', 'slang', 'baku',
      'stopword', 'sastrawi', 'stemming', 'stemmer', 'negasi', 'neg_', 'rungkad', 'ngelag',
    ],
    answer:
      `Tahapan preprocessing di **Bab 2.2 Artikel & Cell 9–10 .ipynb** meliputi 7 langkah:\n` +
      `1. **Case folding:** \`str(text).lower()\`\n` +
      `2. **Cleaning regex:** hapus URL (\`http\\S+|www\\S+\`), hapus angka/simbol (\`[^a-z\\s]\`), dan reduksi huruf berulang ≥3 (\`bagusss\` → \`bagus\`).\n` +
      `3. **Tokenizing:** pemisahan kata dengan \`.split()\`.\n` +
      `4. **Normalisasi Slang (74 entri kamus \`SLANG\`):** mis. \`ga/gak/nggak/gk/tdk\` → \`tidak\`, \`gabisa\` → \`tidak bisa\`, \`bgt/bgtt/bgd\` → \`banget\`, \`ngelag/ngelek/lagging\` → \`lag\`, \`rungkad\` → \`rugi\`.\n` +
      `5. **Stopword removal:** daftar Sastrawi **dikurangi 7 kata negasi** (\`NEGASI = {'tidak','bukan','belum','jangan','tanpa','kurang','tak'}\`) agar kata negasi tidak terhapus, plus filter \`len(w) > 1\`.\n` +
      `6. **Stemming Sastrawi** ber-cache (\`_stem_cache\`), dengan kata di \`NEGASI\` tidak di-stem.\n` +
      `7. **Penanganan Negasi (\`gabung_negasi\`):** menggabungkan kata negasi dengan token berikutnya, mis. \`"tidak bagus"\` → \`"neg_bagus"\`.\n\n` +
      `Notebook menyimpan 2 kolom: \`teks_bersih\` (untuk EDA frekuensi kata) dan \`teks_model\` (dengan \`neg_\`, untuk TF-IDF & klasifikasi).`,
    code:
      `# Cell 9 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `NEGASI = {'tidak', 'bukan', 'belum', 'jangan', 'tanpa', 'kurang', 'tak'}\n` +
      `STOPWORDS = set(StopWordRemoverFactory().get_stop_words()) - NEGASI\n\n` +
      `def gabung_negasi(tokens):\n` +
      `    out, i = [], 0\n` +
      `    while i < len(tokens):\n` +
      `        if tokens[i] in NEGASI and i + 1 < len(tokens) and tokens[i+1] not in NEGASI:\n` +
      `            out.append('neg_' + tokens[i+1]); i += 2\n` +
      `        else:\n` +
      `            out.append(tokens[i]); i += 1\n` +
      `    return out`,
  },
  {
    id: 'labeling_validation',
    source: 'Artikel JDMSI Bab 2.3 & Bab 3.2 (Tabel 3); Notebook Cell 12–18',
    page: 'eda',
    actionLabel: 'Buka Validasi Label di EDA',
    phrases: [
      'pelabelan sentimen', 'validasi label', 'cohen kappa', 'cohens kappa', 'lexicon inset',
      'indoroberta', 'komentar netral', 'kenapa rating 3', 'rating 3', 'tabel 3', 'kata topik',
    ],
    keywords: [
      'pelabelan', 'label', 'roberta', 'indoroberta', 'inset', 'lexicon', 'leksikon',
      'kappa', 'validasi', 'netral', '290', '7324', '4945', '3028',
    ],
    answer:
      `Detail pelabelan & validasi di **Bab 2.3, Bab 3.2 (Tabel 3) & Cell 12–18 .ipynb**:\n` +
      `• **Model Utama:** Hugging Face \`w11wo/indonesian-roberta-base-sentiment-classifier\` (\`max_length=128\`, \`batch_size=32\`).\n` +
      `• **Aturan Biner Tanpa Buang Data:** \`p_pos >= p_neg\` → **positif**, selain itu → **negatif**. Sebanyak **290 ulasan** yang awalnya condong netral (\`idxmax == 'p_net'\`) dialihkan ke kelas dengan probabilitas lebih tinggi.\n` +
      `• **Distribusi Akhir (N = 7.973):** Negatif **4.945 (62%)** dan Positif **3.028 (38%)**.\n` +
      `• **Pembanding Lexicon InSet (Cell 12):** Kamus \`fajri91/InSet\` (6.544 kata dasar) disesuaikan dengan menghapus **35 kata topik game** (\`gacha, grafik, cerita, karakter, abyss, fps\`, dll.) dan menambah **51 kata opini domain gamer** (\`lag:-3, bug:-3, pelit:-3, bagus:3, seru:3\`, dll.).\n` +
      `• **Validasi terhadap Rating (Tabel 3, n = 7.324; rating 1–2 negatif, 4–5 positif, rating 3 dikeluarkan karena ambigu):**\n` +
      `  – **IndoRoBERTa:** Kesepakatan **75,874%** | Cohen's Kappa **0,528** (moderat)\n` +
      `  – **Lexicon InSet:** Kesepakatan **64,678%** | Cohen's Kappa **0,307**`,
    code:
      `# Cell 14 & 16 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `df['label_bert'] = np.where(df['p_pos'] >= df['p_neg'], 'positif', 'negatif')\n` +
      `# Crosstab IndoRoBERTa vs Rating (7.324 ulasan):\n` +
      `# Rating 1-2 -> 2.961 negatif, 306 positif\n` +
      `# Rating 4-5 -> 1.461 negatif, 2.596 positif`,
  },
  {
    id: 'eda_top_words',
    source: 'Artikel JDMSI Bab 3.3 (Tabel 4, Hal. 7); Notebook Cell 20',
    page: 'eda',
    actionLabel: 'Lihat Top Kata di EDA',
    phrases: [
      'tabel 4', 'kata paling sering', 'frekuensi kata', 'top 10 kata', 'top 15 kata',
      'stopword informal', 'custom stopword', 'skip dialog', 'hasil eda', 'exploratory data analysis',
    ],
    keywords: ['eda', 'frekuensi', 'populer', 'tabel4', 'skip', 'nya', 'aja', 'kalau', 'top'],
    answer:
      `Berdasarkan **Bab 3.3 (Tabel 4 Artikel) & Cell 20 .ipynb**:\n` +
      `• **Top 10 Kata Positif:** 1. \`game\` (2.516), 2. \`nya\` (1.997), 3. \`bagus\` (1.693), 4. \`tidak\` (1.121), 5. \`main\` (1.022), 6. \`banget\` (850), 7. \`karakter\` (660), 8. \`seru\` (630), 9. \`buat\` (602), 10. \`sangat\` (600).\n` +
      `• **Top 10 Kata Negatif:** 1. \`tidak\` (3.484), 2. \`game\` (2.679), 3. \`nya\` (2.256), 4. \`main\` (1.427), 5. \`skip\` (1.100), 6. \`kalau\` (999), 7. \`buat\` (988), 8. \`banget\` (940), 9. \`aja\` (916), 10. \`lama\` (911).\n` +
      `• **Temuan Penting:** Kata \`"skip"\` (1.100 kali) & \`"lama"\` (911 kali) mencerminkan keluhan pemain terhadap ketiadaan fitur *skip dialog* quest. Sementara lolosnya partikel informal \`"nya"\`, \`"aja"\`, dan \`"kalau"\` menunjukkan perlunya *custom stopword* pada riset lanjutan.`,
  },
  {
    id: 'split_tfidf_smote_grid',
    source: 'Artikel JDMSI Bab 2.4–2.5 & Bab 3.4 (Tabel 5); Notebook Cell 24–27',
    page: 'method',
    actionLabel: 'Lihat Tabel GridSearchCV',
    phrases: [
      'tabel 5', 'gridsearchcv', 'optimasi parameter', 'hyperparameter terbaik', 'kenapa knn tanpa smote',
      'kenapa smote', 'data leakage', 'kebocoran data', 'pembagian data', 'split 80:20', 'tf-idf',
    ],
    keywords: [
      'gridsearch', 'hyperparameter', 'parameter', 'tuning', 'smote', 'tfidf', 'ngram',
      'alpha', 'tetangga', 'cosine', 'brute', 'pipeline', 'stratifiedkfold', 'leakage', '6378', '1595',
    ],
    answer:
      `Konfigurasi pemodelan & hasil **GridSearchCV 5-Fold** (Bab 2.4–2.5, Tabel 5 & Cell 24–27 .ipynb):\n` +
      `• **Split Data (80:20 Stratified, \`random_state=42\`):** **6.378** data latih & **1.595** data uji (989 negatif, 606 positif).\n` +
      `• **Pencegahan Data Leakage:** \`TfidfVectorizer(min_df=2)\` dan \`SMOTE(random_state=42)\` dibungkus di dalam \`imblearn.pipeline.Pipeline\` sehingga hanya di-*fit* pada fold latih di tiap iterasi \`StratifiedKFold(n_splits=5)\`.\n` +
      `• **Parameter Terbaik Naive Bayes (dari 16 kombinasi):** \`ngram_range=(1,2)\`, **SMOTE digunakan**, \`alpha = 0,5\` → **CV F1-macro = 0,8263** (std \`0,0055\`).\n` +
      `• **Parameter Terbaik KNN (dari 32 kombinasi, \`metric='cosine'\`, \`algorithm='brute'\`):** \`ngram_range=(1,2)\`, **Tanpa SMOTE**, \`K = 9\`, \`weights = 'distance'\` → **CV F1-macro = 0,7707** (std \`0,0092\`).`,
    code:
      `# Cell 24 & 26 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `pipe_nb = Pipeline([('tfidf', TfidfVectorizer(min_df=2)), ('smote', 'passthrough'), ('clf', MultinomialNB())])\n` +
      `pipe_knn = Pipeline([('tfidf', TfidfVectorizer(min_df=2)), ('smote', 'passthrough'),\n` +
      `                     ('clf', KNeighborsClassifier(metric='cosine', algorithm='brute'))])\n` +
      `gs_nb = GridSearchCV(pipe_nb, grid_nb, scoring='f1_macro', cv=cv, n_jobs=-1, refit=True)`,
  },
  {
    id: 'confusion_matrix_perclass',
    source: 'Artikel JDMSI Bab 3.6 (Gambar 4, Hal. 9); Notebook Cell 29–30',
    page: 'compare',
    actionLabel: 'Lihat Confusion Matrix',
    phrases: [
      'confusion matrix', 'gambar 4', 'classification report', 'per kelas', 'recall positif',
      'recall negatif', 'false negative', 'false positive', 'true positive', 'true negative',
    ],
    keywords: ['confusion', 'matriks', 'matrix', 'tn', 'fp', 'fn', 'tp', '841', '852', '474', '371'],
    answer:
      `Rincian **Confusion Matrix & Performa per Kelas** pada 1.595 data uji (Bab 3.6 & Cell 29–30 .ipynb):\n` +
      `• **Multinomial Naive Bayes:**\n` +
      `  – **TN = 841** (negatif benar) | **FP = 148** (negatif diprediksi positif)\n` +
      `  – **FN = 132** (positif diprediksi negatif) | **TP = 474** (positif benar)\n` +
      `  – Kelas Negatif: P = 0,86, R = 0,85, F1 = 0,86 (support 989)\n` +
      `  – Kelas Positif: P = 0,76, **R = 0,78**, F1 = 0,77 (support 606)\n` +
      `• **KNN (K = 9, Cosine, Distance):**\n` +
      `  – **TN = 852** | **FP = 137** | **FN = 235** | **TP = 371**\n` +
      `  – Kelas Negatif: P = 0,78, R = 0,86, F1 = 0,82 | Kelas Positif: P = 0,73, **R = 0,61**, F1 = 0,67\n` +
      `• **Analisis:** KNN sedikit lebih tinggi di kelas mayoritas negatif (852 vs 841), namun gagal mengenali 235 ulasan positif. Naive Bayes + SMOTE jauh lebih seimbang dengan Recall positif **0,78 vs 0,61**.`,
  },
  {
    id: 'training_vs_prediction_time',
    source: 'Artikel JDMSI Bab 3.5 (Hal. 9) & Bab 4; Notebook Cell 29',
    page: 'compare',
    actionLabel: 'Lihat Grafik Waktu Komputasi',
    phrases: [
      'waktu training', 'waktu prediksi', 'kenapa training naive bayes lebih lama',
      'waktu komputasi', 'efisiensi waktu', 'berapa detik', 'lebih cepat',
    ],
    keywords: ['waktu', 'detik', 'cepat', 'kecepatan', 'durasi', 'training', 'inferensi', '0.7172', '0.0705'],
    answer:
      `Perbandingan waktu komputasi pada **Bab 3.5 (Hal. 9) & Cell 29 .ipynb**:\n` +
      `• **Waktu Prediksi (1.595 data uji):** Naive Bayes **0,0705 detik** vs KNN **0,5324 detik** → Naive Bayes **~7,55× lebih cepat** karena hanya mengalikan bobot log-probabilitas fitur, sedangkan KNN (*brute-force cosine*) harus menghitung jarak ke seluruh 6.378 vektor latih.\n` +
      `• **Waktu Training (\`gs.refit_time_\`):** Naive Bayes **0,7172 detik** vs KNN **0,3791 detik** → Training NB sedikit lebih lama karena pipeline terbaik NB menjalankan **SMOTE** (membuat sampel sintetis kelas minoritas), sementara KNN terbaik tanpa SMOTE (\`passthrough\`) hanya menyimpan matriks fitur (*lazy learner*).`,
  },
  {
    id: 'mcnemar_errors',
    source: 'Artikel JDMSI Bab 3.7 (Tabel 7, Hal. 9–10); Notebook Cell 33–34',
    page: 'explorer',
    actionLabel: 'Inspeksi 195 Galat di Korpus',
    phrases: [
      'uji mcnemar', 'tabel 7', 'analisis kesalahan', 'error analysis', '195 ulasan',
      'salah diklasifikasikan', 'kenapa salah prediksi', 'binomtest', 'kode mcnemar',
    ],
    keywords: ['mcnemar', 'signifikansi', 'signifikan', 'binomtest', '177', '85', '195', 'galat', 'sarkasme', 'campuran'],
    answer:
      `Hasil **Uji McNemar Exact & Analisis Kesalahan** (Bab 3.7 Tabel 7 & Cell 33–34 .ipynb):\n` +
      `• **Pasangan Diskordan Uji McNemar:**\n` +
      `  – \`b = 177\` ulasan: Naive Bayes **BENAR**, KNN **SALAH**\n` +
      `  – \`c = 85\` ulasan: Naive Bayes **SALAH**, KNN **BENAR**\n` +
      `  – Dihitung dengan \`scipy.stats.binomtest(min(b, c), b + c, 0.5)\` menghasilkan \`0,0000\` (dilaporkan **p < 0,001** < α = 0,05) → perbedaan kinerja signifikan secara statistik.\n` +
      `• **Analisis Kesalahan (195 ulasan salah di kedua model):**\n` +
      `  Disebabkan oleh bahasa tidak baku/singkatan kontekstual, **sentimen campuran** (mis. ulasan *Banyu Biru*: memuji gameplay bagus tetapi mengeluhkan kendala teknis), negasi kompleks, dan **sarkasme**.`,
    code:
      `# Cell 33 (Sentimen_Genshin_NB_vs_KNN.ipynb)\n` +
      `b = int((benar_nb & ~benar_knn).sum())  # 177\n` +
      `c = int((~benar_nb & benar_knn).sum())  # 85\n` +
      `p_val = binomtest(min(b, c), b + c, 0.5).pvalue  # p < 0.001`,
  },
  {
    id: 'limitations_future_refs',
    source: 'Artikel JDMSI Bab 4 (Hal. 11) & Daftar Pustaka [1]–[22] (Hal. 11–13)',
    phrases: [
      'keterbatasan penelitian', 'saran penelitian', 'penelitian selanjutnya', 'penelitian berikutnya',
      'daftar pustaka', 'referensi jurnal', 'studi terdahulu', 'sitasi',
    ],
    keywords: ['keterbatasan', 'limitasi', 'saran', 'rekomendasi', 'lanjutan', 'pustaka', 'referensi', 'svm', 'random'],
    answer:
      `Berdasarkan **Bab 4 Kesimpulan & Daftar Pustaka [1]–[22] (Hal. 11–13)**:\n` +
      `• **Keterbatasan Penelitian:** Data hanya mencakup ulasan bahasa Indonesia di Google Play Store, pelabelan bersifat otomatis (tanpa verifikasi anotator manusia), dan klasifikasi dibatasi biner (positif vs negatif).\n` +
      `• **Saran Penelitian Berikutnya:**\n` +
      `  1. Memperluas rentang waktu & platform sumber ulasan (App Store, media sosial, forum).\n` +
      `  2. Melibatkan **anotator manusia** untuk memverifikasi sampel label *gold-standard*.\n` +
      `  3. Menyusun **custom stopword** untuk menyaring kata informal seperti *"nya"*, *"aja"*, dan *"kalau"*.\n` +
      `  4. Membandingkan dengan algoritma lain seperti **Support Vector Machine (SVM)**, **Random Forest**, atau **deep learning**.\n` +
      `• **Referensi Utama Naskah (22 Pustaka):** Wankhade dkk. [1], Tan dkk. [2], Cahyani & Patasik [3], Darmayasa dkk. [5] (negasi), Wilie dkk. [6] (IndoNLU), Arsi dkk. [7] (NB Genshin Impact 2024), Kusnadi dkk. [17] (BERT Genshin Impact 2021), Liu dkk. [20] (RoBERTa), Koto & Rahmaningtyas [21] (InSet Lexicon), Rahmanda & Setiawan [22] (SMOTE).`,
  },
  {
    id: 'notebook_structure',
    source: 'Notebook Sentimen_Genshin_NB_vs_KNN.ipynb (35 Sel: 12 Markdown & 23 Kode Python)',
    page: 'method',
    actionLabel: 'Buka Alur 10 Tahap',
    phrases: [
      'isi file ipynb', 'isi notebook', 'struktur notebook', 'file colab', 'kode python',
      'library apa saja', 'pustaka python', 'berapa cell',
    ],
    keywords: ['notebook', 'colab', 'cell', 'library', 'pustaka', 'import'],
    answer:
      `Struktur lengkap file **\`Sentimen_Genshin_NB_vs_KNN.ipynb\` (total 35 cell)**:\n` +
      `• **Bagian 1 (Cell 1–3):** Instalasi & import (\`google-play-scraper\`, \`Sastrawi\`, \`imbalanced-learn\`, \`transformers\`, \`scikit-learn\`, \`scipy.stats.binomtest\`, \`RANDOM_STATE = 42\`).\n` +
      `• **Bagian 2–3 (Cell 4–7):** Scraping Google Play Store hingga 20.000 mentah → deduplikasi 17.084 → filter >10 kata (7.976 ulasan).\n` +
      `• **Bagian 4 (Cell 8–10):** Kamus \`NEGASI\`, 74 kata \`SLANG\`, fungsi \`preprocess()\` & \`gabung_negasi()\` → menghasilkan 7.973 data bersih.\n` +
      `• **Bagian 5 (Cell 11–18):** Pelabelan pembanding Lexicon InSet (\`TOPIK\` & \`DOMAIN\`), pelabelan utama IndoRoBERTa, dan validasi Cohen's Kappa terhadap rating.\n` +
      `• **Bagian 6–7 (Cell 19–22):** Visualisasi EDA, Top 15 kata, dan ekspor \`data_mentah_genshin.csv\` & \`data_bersih_genshin.csv\`.\n` +
      `• **Bagian 8–9 (Cell 23–27):** Split 80:20 stratified, \`imblearn.Pipeline\`, & \`GridSearchCV\` 5-fold.\n` +
      `• **Bagian 10–11 (Cell 28–34):** Evaluasi data uji, Confusion Matrix, Uji McNemar Exact, dan inspeksi 195 ulasan gagal (\`salah_dua\`).`,
  },
]

// ============================================================================
// 2. GENERAL / OUTSIDE-RESEARCH KNOWLEDGE (ML THEORY, GENSHIN LORE, DAILY CHAT)
// ============================================================================
const GENERAL_TOPICS = [
  {
    keywords: ['teorema bayes', 'rumus naive bayes', 'cara kerja naive bayes', 'apa itu naive bayes'],
    answer:
      `Secara teori *Machine Learning*, **Multinomial Naive Bayes** bekerja berdasarkan **Teorema Bayes**:\n` +
      `• Rumus: \`P(Kelas | Teks) ∝ P(Kelas) × ∏ P(kata_i | Kelas)\`\n` +
      `• Disebut *"Naive"* karena mengasumsikan kemunculan setiap kata bersifat saling bebas (*independen*) terhadap kata lainnya.\n` +
      `• Dengan *Laplace/Lidstone smoothing* (\`α\`), probabilitas kata dihitung sebagai \`(jumlah_kata + α) / (total_kata_kelas + α × |V|)\` agar kata yang jarang muncul tidak membuat peluang menjadi nol.`,
    source: 'Pengetahuan Umum · Machine Learning',
  },
  {
    keywords: ['cara kerja knn', 'apa itu knn', 'rumus cosine', 'cosine similarity', 'cosine distance', 'k-nearest'],
    answer:
      `Secara teori *Machine Learning*, **K-Nearest Neighbors (KNN)** adalah algoritma *instance-based / lazy learning*:\n` +
      `• KNN tidak membangun persamaan model saat pelatihan, melainkan menyimpan seluruh vektor data latih.\n` +
      `• Saat memprediksi teks baru, KNN menghitung jarak ke semua vektor latih, mengambil **K tetangga terdekat**, lalu melakukan pemungutan suara (*voting*).\n` +
      `• **Cosine Distance** (\`1 - (A · B) / (||A|| × ||B||)\`) mengukur sudut antar vektor TF-IDF sehingga lebih tahan terhadap perbedaan panjang kalimat dibandingkan jarak Euclidean.`,
    source: 'Pengetahuan Umum · Machine Learning',
  },
  {
    keywords: ['rumus tf-idf', 'apa itu tf-idf', 'cara kerja tf-idf'],
    answer:
      `**TF-IDF (*Term Frequency–Inverse Document Frequency*)** mengubah teks menjadi bobot numerik:\n` +
      `• **TF(t, d):** seberapa sering kata \`t\` muncul dalam ulasan \`d\`.\n` +
      `• **IDF(t):** \`log((1 + N) / (1 + df(t))) + 1\` — memberi bobot tinggi pada kata spesifik/informatif (seperti *"bagus"*, *"rungkad"*, *"neg_lancar"*) dan menekan kata yang muncul di hampir semua dokumen.`,
    source: 'Pengetahuan Umum · Natural Language Processing',
  },
  {
    keywords: ['apa itu smote', 'cara kerja smote', 'oversampling'],
    answer:
      `**SMOTE (*Synthetic Minority Over-sampling Technique*)** adalah teknik penyeimbangan kelas yang membuat sampel sintetis baru pada kelas minoritas dengan melakukan interpolasi garis di antara sebuah titik kelas minoritas dan tetangga terdekatnya — bukan sekadar menduplikasi data lama — sehingga mengurangi risiko *overfitting*.`,
    source: 'Pengetahuan Umum · Data Science',
  },
  {
    keywords: ['apa itu svm', 'support vector machine', 'random forest', 'deep learning', 'indobert', 'transformer'],
    answer:
      `Penjelasan singkat algoritma populer di luar NB & KNN:\n` +
      `• **SVM (*Support Vector Machine*):** Mencari *hyperplane* pemisah dengan margin terjauh antar kelas; sangat kuat untuk teks berdimensi tinggi seperti TF-IDF.\n` +
      `• **Random Forest:** Gabungan (*ensemble*) banyak *Decision Tree* yang dilatih secara *bagging*.\n` +
      `• **Transformer / IndoBERT / RoBERTa:** Arsitektur *deep learning* berbasis mekanisme *Self-Attention* dua arah yang memahami konteks urutan kata dalam kalimat utuh.`,
    source: 'Pengetahuan Umum · AI & Machine Learning',
  },
  {
    keywords: ['apa itu genshin', 'cerita genshin', 'teyvat', 'archon', 'mondstadt', 'liyue', 'inazuma', 'sumeru', 'fontaine', 'natlan', 'snezhnaya', 'hoyoverse', 'pity', 'primogem'],
    answer:
      `**Genshin Impact** adalah game *open-world action RPG* besutan **HoYoverse** yang berlatar di dunia fantasi **Teyvat** dengan 7 wilayah & 7 elemen:\n` +
      `• **Mondstadt** (Anemo – Venti/Barbatos), **Liyue** (Geo – Zhongli/Morax), **Inazuma** (Electro – Raiden Ei), **Sumeru** (Dendro – Nahida), **Fontaine** (Hydro – Furina), **Natlan** (Pyro – Mavuika), dan **Snezhnaya** (Cryo – Tsaritsa).\n` +
      `• Pemain berperan sebagai *Traveler* (Aether/Lumine) ditemani **Paimon** untuk mencari saudaranya sambil menggunakan sistem *Wish/Gacha* berbasis **Primogem** & *Pity*!`,
    source: 'Pengetahuan Umum · Lore Genshin Impact',
  },
  {
    keywords: ['tips sidang', 'presentasi dosen', 'pertanyaan dosen', 'deg-degan', 'semangat'],
    answer:
      `Tips jitu menghadapi presentasi/tanya-jawab dosen untuk web riset ini: ✦\n` +
      `1. **Tekankan pencegahan data leakage:** TF-IDF & SMOTE ditaruh di dalam \`imblearn.Pipeline\` sehingga hanya di-*fit* pada data latih tiap fold.\n` +
      `2. **Jelaskan alasan IndoRoBERTa:** Divalidasi objektif melawan Lexicon InSet menggunakan *Cohen's Kappa* (0,528 vs 0,307).\n` +
      `3. **Tunjukkan bukti statistik:** Keunggulan Naive Bayes (82,45% vs 76,68%) dibuktikan lewat Uji McNemar Exact (\`p < 0,001\`), bukan kebetulan!\n` +
      `Semangat ya Traveler, Paimon yakin presentasimu lancar! ✨`,
    source: 'Paimon · Tips Presentasi Akademik',
  },
]

// ============================================================================
// 3. SAFE ARITHMETIC / MATH EVALUATOR
// ============================================================================
function tryMath(rawText) {
  const cleaned = rawText
    .toLowerCase()
    .replace(/berapa(kah)?|hitung(lah)?|hasil dari|nilai dari|\?/g, '')
    .replace(/kali|\bx\b|×/g, '*')
    .replace(/bagi|÷/g, '/')
    .replace(/tambah/g, '+')
    .replace(/kurang/g, '-')
    .replace(/pangkat/g, '**')
    .replace(/,/g, '.')
    .trim()

  const sqrtMatch = cleaned.match(/^akar(?:\s+kuadrat)?(?:\s+dari)?\s+(\d+(?:\.\d+)?)$/)
  if (sqrtMatch) {
    const n = Number(sqrtMatch[1])
    return {
      text: `Hasil perhitungan: √${n} = **${Number(Math.sqrt(n).toFixed(6)).toLocaleString('id-ID')}**`,
      source: 'Kalkulator Matematika Paimon',
    }
  }

  // Only evaluate if expression is strictly numbers and math operators with at least one operator
  if (/^[0-9+\-*/().%\s*]+$/.test(cleaned) && /[+\-*/%]/.test(cleaned) && /\d/.test(cleaned)) {
    try {
      // Safe bounded evaluation on validated numeric characters only
      const val = Function(`"use strict"; return (${cleaned});`)()
      if (typeof val === 'number' && Number.isFinite(val)) {
        const formatted = Number(val.toFixed(6)).toLocaleString('id-ID')
        return {
          text: `Hasil perhitungan \`${cleaned}\` = **${formatted}** ✦`,
          source: 'Kalkulator Matematika Paimon',
        }
      }
    } catch {
      return null
    }
  }
  return null
}

// ============================================================================
// 4. LIVE WIKIPEDIA INDONESIA + ENGLISH OPEN-WORLD SEARCH (CORS-NATIVE)
// ============================================================================
function extractWikiQuery(rawText) {
  return rawText
    .replace(/^(tolong\s+|coba\s+|paimon\s+)?(jelaskan|ceritakan|sebutkan|apa\s+itu|apakah\s+itu|siapa\s+itu|siapakah|siapa|apa\s+yang\s+dimaksud\s+dengan|pengertian\s+dari|pengertian|definisi|dimana\s+letak|dimana|kapan|ibukota|ibu\s+kota)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim()
}

async function searchWikipediaSingle(lang, query) {
  const endpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&srlimit=1&utf8=1&format=json&origin=*`
  const res = await fetch(endpoint)
  if (!res.ok) return null
  const json = await res.json()
  const top = json?.query?.search?.[0]
  if (!top?.title) return null

  const sumRes = await fetch(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(top.title)}`
  )
  if (!sumRes.ok) return null
  const sum = await sumRes.json()
  if (!sum?.extract || sum.type === 'disambiguation') return null

  return {
    title: sum.title,
    extract: sum.extract,
    url: sum.content_urls?.desktop?.page,
    lang,
  }
}

async function askOpenWorldWikipedia(rawText) {
  const topic = extractWikiQuery(rawText)
  if (!topic || topic.length < 2) return null

  try {
    const idHit = await searchWikipediaSingle('id', topic)
    if (idHit) {
      return {
        text: `**${idHit.title}** — ${idHit.extract}`,
        source: 'Pengetahuan Umum · Wikipedia Bahasa Indonesia',
      }
    }
    const enHit = await searchWikipediaSingle('en', topic)
    if (enHit) {
      return {
        text: `Berdasarkan ensiklopedia umum mengenai **${enHit.title}**:\n${enHit.extract}`,
        source: 'General Knowledge · Wikipedia',
      }
    }
  } catch {
    return null
  }
  return null
}

// ============================================================================
// 5. MAIN HYBRID BRAIN ENTRYPOINT
// ============================================================================
const RESEARCH_ANCHORS = [
  'penelitian', 'riset', 'skripsi', 'jurnal', 'artikel', 'jdmsi', 'ipynb', 'notebook', 'colab',
  'dataset', 'ulasan', 'korpus', 'play store', 'scraping', 'preprocessing', 'sastrawi', 'slang',
  'stopword', 'negasi', 'neg_', 'indoroberta', 'roberta', 'inset', 'lexicon', 'leksikon', 'kappa',
  'smote', 'gridsearch', 'gridsearchcv', 'hyperparameter', 'confusion', 'matriks', 'mcnemar',
  'binomtest', 'akurasi', 'accuracy', 'precision', 'recall', 'f1', 'galat', '195', '7973', '1595',
  '6378', '177', '85', 'tabel', 'gambar', 'penulis', 'peneliti', 'hadi', 'zaurdhan', 'ukhvi', 'noni',
]

export async function askPaimonBrain(rawText, summary, context = {}) {
  const q = normText(rawText)

  // A. Conversational follow-up ("tunjukkan kodenya", "kode pythonnya gimana?")
  if (
    context.lastChunkId &&
    /(kode|kodenya|script|sintaks|syntax|potongan kode|cell berapa)/.test(q) &&
    q.split(' ').length <= 7
  ) {
    const prev = RESEARCH_CHUNKS.find((c) => c.id === context.lastChunkId)
    if (prev?.code) {
      return {
        text: `Berikut potongan kode asli dari file \`Sentimen_Genshin_NB_vs_KNN.ipynb\` untuk topik tersebut:\n\n\`\`\`python\n${prev.code}\n\`\`\``,
        source: prev.source,
        chunkId: prev.id,
        action: prev.page ? { label: prev.actionLabel, page: prev.page } : undefined,
      }
    }
  }

  // B. Polite greetings, identity, time/date, thanks
  if (/^(halo|hai|hi|hello|assalamualaikum|pagi|siang|sore|malam|paimon|tes|ping)\b/.test(q) && q.split(' ').length <= 5) {
    return {
      text:
        'Halo Traveler! ✦ Aku **Paimon AI**, asisten pintar yang terhubung penuh ke **Artikel JDMSI (Hal. 1–13)** & **Notebook `Sentimen_Genshin_NB_vs_KNN.ipynb`**, sekaligus bisa menjawab **pertanyaan umum di luar penelitian** (sains, algoritma lain, matematika, tokoh, sejarah, hingga lore Genshin Impact)! Mau tanya apa hari ini?',
      source: 'Paimon AI · Mode Riset & Umum Aktif',
    }
  }

  if (/(siapa kamu|kamu siapa|apa fungsi kamu|kamu bisa apa)/.test(q)) {
    return {
      text:
        'Aku **Paimon AI**! ✦ Aku punya 3 kemampuan utama:\n' +
        '1. **Ahli Riset Artikel & .ipynb:** Menjawab detail *Analisis Komparasi Naive Bayes & KNN pada Sentimen Genshin Impact* lengkap dengan rujukan Bab/Tabel/Cell kode.\n' +
        '2. **Klasifikasi Sentimen Live:** Ketik `uji: <kalimat ulasan>` untuk mengetes model MNB & KNN langsung di chat.\n' +
        '3. **Pengetahuan Umum di Luar Penelitian:** Tanya matematika, teori AI/coding, sejarah, geografi, sains, atau lore Teyvat — Paimon siap jawab!',
      source: 'Paimon AI · Asisten Hibrida',
    }
  }

  if (/(jam berapa|tanggal berapa|hari apa sekarang|sekarang hari apa)/.test(q)) {
    const now = new Date()
    return {
      text: `Sekarang hari **${now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })}**, pukul **${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}**! ✦`,
      source: 'Waktu Lokal Browser',
    }
  }

  if (/^(terima kasih|makasih|thanks|thank you|mantap|keren|oke|ok|sip)\b/.test(q) && q.split(' ').length <= 5) {
    return {
      text: 'Sama-sama, Traveler! ✦ Senang bisa membantu! Kalau ada pertanyaan lagi — baik soal artikel/.ipynb maupun topik bebas di luar penelitian — langsung tanya Paimon saja ya!',
    }
  }

  // C. Math / Arithmetic Evaluator
  const mathAns = tryMath(rawText)
  if (mathAns) return mathAns

  // D. Check whether query asks for theoretical formula/general topic vs specific research study
  const mentionsResearchContext = RESEARCH_ANCHORS.some((w) => q.includes(w))
  const asksPureTheory =
    /(rumus|teorema|secara umum|pengertian umum|cara kerja)/.test(q) &&
    !/penelitian|artikel|ipynb|notebook|jurnal|genshin|dataset|tabel/.test(q)

  if (asksPureTheory) {
    for (const gt of GENERAL_TOPICS) {
      if (gt.keywords.some((kw) => q.includes(kw))) {
        return { text: gt.answer, source: gt.source }
      }
    }
  }

  // E. Score against Grounded Research Knowledge Base (Artikel JDMSI + .ipynb)
  const scored = RESEARCH_CHUNKS.map((chunk) => {
    let score = 0
    for (const p of chunk.phrases) {
      if (q.includes(p)) score += 6
    }
    for (const kw of chunk.keywords) {
      if (hasWord(q, kw)) score += 2.5
    }
    return { chunk, score }
  }).sort((a, b) => b.score - a.score)

  const best = scored[0]
  if (best && (best.score >= 5 || (best.score >= 2.5 && mentionsResearchContext))) {
    const wantCode = /(kode|script|python|ipynb|cell|sintaks|implementasi)/.test(q) && best.chunk.code
    const fullText = wantCode
      ? `${best.chunk.answer}\n\nPotongan kode dari notebook \`.ipynb\`:\n\`\`\`python\n${best.chunk.code}\n\`\`\``
      : best.chunk.answer

    return {
      text: fullText,
      source: best.chunk.source,
      chunkId: best.chunk.id,
      action: best.chunk.page ? { label: best.chunk.actionLabel, page: best.chunk.page } : undefined,
    }
  }

  // F. Check General Built-In Knowledge (ML theory, Genshin lore, presentation tips)
  for (const gt of GENERAL_TOPICS) {
    if (gt.keywords.some((kw) => q.includes(kw))) {
      return { text: gt.answer, source: gt.source }
    }
  }

  // G. Live Open-World Wikipedia Search (Indonesia -> English) for ANY topic outside the research!
  const wikiAns = await askOpenWorldWikipedia(rawText)
  if (wikiAns) return wikiAns

  // H. Smart Helpful Fallback if offline or ultra-obscure prompt
  const meaningfulWords = q.split(' ').filter((w) => w && !ID_STOPWORDS.has(w))
  return {
    text:
      `Hmm, Paimon belum menemukan entri spesifik untuk **"${meaningfulWords.join(' ') || rawText}"**. ✦\n\n` +
      `Kamu bisa bertanya dengan lebih spesifik, misalnya:\n` +
      `• **Soal Penelitian (Artikel & .ipynb):** *"Apa isi Tabel 4?"*, *"Kenapa waktu training NB lebih lama?"*, *"Tunjukkan kode fungsi gabung_negasi di ipynb"*, *"Apa daftar pustaka penelitian ini?"*\n` +
      `• **Uji Sentimen Live:** *"uji: Grafiknya bagus tapi gacha pelit banget"*\n` +
      `• **Di Luar Penelitian:** *"Apa itu Support Vector Machine?"*, *"Siapa penemu Python?"*, *"Berapa 177 / 262 * 100?"*, *"Apa itu fotosintesis?"*`,
    source: 'Paimon AI · Panduan Pertanyaan',
  }
}
