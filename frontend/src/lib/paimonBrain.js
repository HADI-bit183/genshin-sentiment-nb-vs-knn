// Paimon Smart Hybrid Brain (v2):
// - Understands Indonesian chat slang, typos, and conversational follow-ups ("kalau knn?", "kodenya?", "kenapa begitu?")
// - Exact & structured answers from Artikel JDMSI (Hal. 1–13, Tabel 1–7, Gambar 1–4) & Sentimen_Genshin_NB_vs_KNN.ipynb (Cell 0–34)
// - Built-in Data Science / ML / Programming / Genshin encyclopedia with clean Markdown tables & lists
// - Relevance-verified, cleanly formatted Wikipedia Indonesia + English search for open-world topics

import { preciseResearchAnswer, passageAnswer, CODE_SNIPPETS } from './paimonFacts.js'

const PAGE_LABELS = {
  overview: 'Buka Beranda',
  method: 'Buka Halaman Metodologi',
  eda: 'Buka Halaman EDA',
  compare: 'Buka Halaman Komparasi',
  explorer: 'Buka Korpus Ulasan',
  playground: 'Buka Uji Sentimen',
}

const QUERY_SLANG = {
  yg: 'yang',
  dgn: 'dengan',
  dg: 'dengan',
  utk: 'untuk',
  krn: 'karena',
  karna: 'karena',
  ga: 'tidak',
  gak: 'tidak',
  gk: 'tidak',
  nggak: 'tidak',
  ngga: 'tidak',
  tdk: 'tidak',
  pake: 'pakai',
  pk: 'pakai',
  gimana: 'bagaimana',
  gmn: 'bagaimana',
  knp: 'mengapa',
  kenapa: 'mengapa',
  kok: 'mengapa',
  brp: 'berapa',
  bgt: 'banget',
  jelasin: 'jelaskan',
  tolongin: 'tolong',
  tunjukin: 'tunjukkan',
  liatin: 'tunjukkan',
  bedanya: 'perbedaan',
  perbedaannya: 'perbedaan',
  kalo: 'kalau',
  kl: 'kalau',
  dlm: 'dalam',
  pd: 'pada',
  dr: 'dari',
  tp: 'tapi',
  sm: 'sama',
  aja: 'saja',
}

function normalizeQuery(raw) {
  const base = String(raw || '')
    .toLowerCase()
    .replace(/[""'']/g, "'")
    .replace(/[^a-z0-9_+\-*/^().%:\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return base
    .split(' ')
    .map((w) => QUERY_SLANG[w] || w)
    .join(' ')
}

// ============================================================================
// 1. BUILT-IN STRUCTURED ENCYCLOPEDIA (ML, NLP, CODING, GENERAL)
// ============================================================================
const GENERAL_ENCYCLOPEDIA = [
  {
    re: /(kelebihan|kekurangan|keunggulan|kelemahan).{0,30}(naive bayes|knn)|perbedaan.{0,25}(naive bayes|nb).{0,20}knn/,
    not: /tabel|cell|1595|7973/,
    source: 'Pengetahuan Umum · Komparasi Algoritma ML',
    text:
      `**Perbandingan Karakteristik Multinomial Naive Bayes vs KNN:**\n\n` +
      `| Aspek | Multinomial Naive Bayes | K-Nearest Neighbor (KNN) |\n|---|---|---|\n` +
      `| **Prinsip kerja** | Probabilitas kata per kelas (Teorema Bayes) | Mayoritas/bobot jarak ke *K* tetangga terdekat |\n` +
      `| **Kecepatan prediksi** | **Sangat cepat** — hanya operasi perkalian/penjumlahan bobot kata | **Lambat pada data besar** — harus menghitung jarak ke seluruh data latih |\n` +
      `| **Dimensi tinggi (TF-IDF)** | **Tangguh** pada ribuan fitur teks yang jarang (*sparse*) | Rentan *curse of dimensionality* pada ruang berdimensi ribuan |\n` +
      `| **Kelemahan utama** | Mengasumsikan antar-kata saling bebas (*independen*) | Sensitif terhadap nilai *K*, *noise*, dan ketimpangan kelas |`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja|rumus|teorema|pengertian).{0,20}(naive bayes|teorema bayes|multinomial nb)/,
    source: 'Pengetahuan Umum · Machine Learning',
    text:
      `**Multinomial Naive Bayes** adalah algoritma klasifikasi probabilistik berbasis **Teorema Bayes** yang sangat populer untuk analisis teks:\n` +
      `- **Prinsip:** Menghitung peluang suatu dokumen masuk ke suatu kelas berdasarkan frekuensi/bobot kata di dalamnya: \`P(Kelas | Teks) ∝ P(Kelas) × ∏ P(kata_i | Kelas)\`.\n` +
      `- **Mengapa disebut "Naive"?** Karena mengasumsikan kemunculan setiap kata bersifat saling bebas (*independen*) terhadap kata lainnya.\n` +
      `- **Smoothing (\`alpha\`):** Menambahkan konstanta kecil pada pembilang agar kata yang belum pernah muncul di suatu kelas tidak membuat peluang menjadi nol.`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja|rumus|pengertian).{0,20}(\bknn\b|k-nearest|nearest neighbor|cosine similarity|cosine distance)/,
    source: 'Pengetahuan Umum · Machine Learning',
    text:
      `**K-Nearest Neighbor (KNN)** adalah algoritma klasifikasi berbasis instans (*lazy learning*):\n` +
      `- **Cara kerja:** KNN tidak membangun rumus model saat pelatihan, melainkan menyimpan seluruh vektor data latih. Saat data baru masuk, KNN mencari **K data latih terdekat** lalu menentukan kelas lewat suara terbanyak (*uniform*) atau bobot jarak (*distance*).\n` +
      `- **Cosine Distance pada Teks:** Mengukur sudut kemiripan antar vektor TF-IDF (\`1 - cos(θ)\`), sehingga lebih adil untuk ulasan yang panjangnya berbeda-beda dibanding jarak garis lurus (*Euclidean*).`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja|rumus|pengertian).{0,20}(tf-idf|tfidf|unigram|bigram|n-gram)/,
    source: 'Pengetahuan Umum · Natural Language Processing',
    text:
      `**TF-IDF (*Term Frequency–Inverse Document Frequency*)** mengubah teks menjadi vektor angka berdasarkan seberapa penting suatu kata:\n` +
      `- **TF (*Term Frequency*):** Seberapa sering kata muncul dalam satu ulasan.\n` +
      `- **IDF (*Inverse Document Frequency*):** Menekan bobot kata yang muncul di hampir semua dokumen, dan mengangkat bobot kata penciri sentimen (seperti \`bagus\`, \`seru\`, \`pelit\`, \`lag\`).\n` +
      `- **N-Gram \`(1,2)\`:** Menggabungkan kata tunggal (*unigram*, mis. \`bagus\`) dan pasangan 2 kata berurutan (*bigram*, mis. \`tidak bagus\` / \`sangat seru\`) agar konteks frasa tertangkap.`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja|pengertian).{0,20}(smote|oversampling|imbalanced)/,
    source: 'Pengetahuan Umum · Data Science',
    text:
      `**SMOTE (*Synthetic Minority Over-sampling Technique*)** adalah metode penyeimbangan dataset timpang (*imbalanced class*):\n` +
      `- Berbeda dari *random oversampling* yang hanya menyalin ulang data lama, SMOTE membuat **sampel sintetis baru** dengan menarik titik interpolasi di antara data kelas minoritas dan tetangga terdekatnya.\n` +
      `- **Aturan emas:** SMOTE wajib dijalankan **hanya pada data latih** agar data uji tetap mencerminkan distribusi dunia nyata (*bebas data leakage*).`,
  },
  {
    re: /(apa itu|perbedaan|jelaskan).{0,25}(overfitting|underfitting)/,
    source: 'Pengetahuan Umum · Machine Learning',
    text:
      `**Perbedaan Overfitting dan Underfitting:**\n` +
      `- **Overfitting:** Model terlalu "menghafal" data latih (termasuk *noise*-nya), sehingga akurasi di data latih sangat tinggi tetapi **anjlok saat diuji pada data baru**.\n` +
      `- **Underfitting:** Model terlalu sederhana sehingga gagal menangkap pola dasar, menyebabkan skor di data latih maupun data uji sama-sama rendah.\n` +
      `- **Solusi:** Gunakan *Cross-Validation* (mis. 5-Fold), regularisasi/smoothing (\`alpha\` pada NB, nilai \`K\` optimal pada KNN), dan pemisahan data uji murni.`,
  },
  {
    re: /(apa itu|perbedaan|jelaskan|arti).{0,25}(precision|presisi|recall|f1-score|f1 score|confusion matrix)/,
    not: /genshin|7973|1595|82,45|76,68/,
    source: 'Pengetahuan Umum · Evaluasi Model Klasifikasi',
    text:
      `**Arti Metrik Evaluasi Klasifikasi:**\n` +
      `- **Accuracy:** Persentase seluruh tebakan yang benar dari total data (\`(TP + TN) / Total\`).\n` +
      `- **Precision:** Dari semua yang ditebak positif oleh model, berapa persen yang **benar-benar positif** (\`TP / (TP + FP)\`).\n` +
      `- **Recall (Sensitivitas):** Dari semua data yang aslinya positif, berapa persen yang **berhasil ditemukan model** (\`TP / (TP + FN)\`).\n` +
      `- **F1-Score:** Rata-rata harmonik Precision dan Recall (\`2 × P × R / (P + R)\`) — metrik paling adil saat jumlah kelas tidak seimbang.`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja|pengertian).{0,20}(cross validation|k-fold|stratifiedkfold|gridsearchcv|gridsearch)/,
    not: /tabel 5|0,8263/,
    source: 'Pengetahuan Umum · Validasi Model ML',
    text:
      `**Stratified K-Fold Cross-Validation & GridSearchCV:**\n` +
      `- **Stratified K-Fold (mis. 5-Fold):** Membagi data latih menjadi 5 bagian dengan proporsi kelas positif:negatif yang sama persis, lalu bergantian memakai 4 bagian untuk melatih dan 1 bagian untuk menguji.\n` +
      `- **GridSearchCV:** Menguji seluruh kombinasi *hyperparameter* secara sistematis menggunakan K-Fold tersebut untuk memilih parameter dengan rata-rata skor terbaik tanpa mengintip data uji.`,
  },
  {
    re: /(apa itu|jelaskan|perbedaan|cara kerja).{0,25}(\bsvm\b|support vector machine)/,
    source: 'Pengetahuan Umum · Algoritma Machine Learning',
    text:
      `**Support Vector Machine (SVM)** adalah algoritma klasifikasi yang mencari bidang pemisah (*hyperplane*) dengan **jarak margin paling lebar** di antara titik terluar kedua kelas (*support vectors*):\n` +
      `- **Dibandingkan Naive Bayes:** Naive Bayes bekerja secara *generatif/probabilistik* (menghitung peluang tiap kata per kelas, pelatihan & prediksi sangat cepat), sedangkan SVM bekerja secara *diskriminatif/geometris* (mengoptimasi batas margin pemisah; umumnya sedikit lebih lambat dilatih tetapi sangat presisi pada vektor TF-IDF).\n` +
      `- Dalam Bab 4 Artikel, **SVM** menjadi salah satu algoritma utama yang disarankan untuk dibandingkan pada penelitian selanjutnya.`,
  },
  {
    re: /(apa itu|jelaskan|cara kerja).{0,25}(random forest|decision tree|pohon keputusan)/,
    source: 'Pengetahuan Umum · Algoritma Machine Learning',
    text:
      `**Random Forest** adalah algoritma *ensemble learning* yang menggabungkan ratusan **Decision Tree (Pohon Keputusan)** yang dilatih pada sampel acak data dan fitur (*bagging*).\n` +
      `- Setiap pohon memberikan satu suara, dan prediksi akhir diambil dari suara mayoritas sehingga jauh lebih tahan terhadap *overfitting* dibanding satu pohon keputusan tunggal.`,
  },
  {
    re: /(apa itu|jelaskan|perbedaan).{0,25}(deep learning|neural network|transformer|\bbert\b|indobert|roberta|\bllm\b|chatgpt)/,
    not: /75,874|0,528/,
    source: 'Pengetahuan Umum · Deep Learning & NLP',
    text:
      `**Deep Learning & Model Bahasa Transformer (BERT / RoBERTa / LLM):**\n` +
      `- **Deep Learning:** Cabang *Machine Learning* menggunakan jaringan saraf tiruan berlapis banyak (*deep neural networks*).\n` +
      `- **BERT & RoBERTa:** Arsitektur *Transformer* dengan mekanisme **Self-Attention dua arah** yang membaca seluruh konteks kalimat kiri-ke-kanan sekaligus, sehingga paham nuansa negasi dan kata bersayap.\n` +
      `- **IndoRoBERTa:** Versi RoBERTa yang dilatih khusus pada korpus Bahasa Indonesia berskala besar.`,
  },
  {
    re: /(apa itu|jelaskan|perbedaan).{0,25}(machine learning|supervised|unsupervised|artificial intelligence|\bai\b)/,
    source: 'Pengetahuan Umum · Kecerdasan Buatan',
    text:
      `**Machine Learning (Pembelajaran Mesin)** adalah cabang *Artificial Intelligence (AI)* yang membuat komputer belajar mengenali pola dari data tanpa diprogram aturannya satu per satu:\n` +
      `- **Supervised Learning:** Belajar dari data berlabel (contoh: klasifikasi sentimen dengan Naive Bayes, KNN, SVM).\n` +
      `- **Unsupervised Learning:** Mencari pola/kelompok pada data tanpa label (contoh: *clustering* K-Means).\n` +
      `- **Reinforcement Learning:** Belajar lewat mekanisme *reward* dan *penalty* dari lingkungan.`,
  },
  {
    re: /(apa itu|siapa penemu|jelaskan).{0,20}\bpython\b/,
    source: 'Pengetahuan Umum · Pemrograman',
    text:
      `**Python** adalah bahasa pemrograman tingkat tinggi yang dirancang oleh **Guido van Rossum** dan dirilis pertama kali pada tahun **1991**.\n` +
      `- Terkenal karena sintaksnya yang bersih dan mudah dibaca.\n` +
      `- Menjadi standar utama di bidang **Data Science, Machine Learning, dan AI** berkat ekosistem pustaka seperti \`NumPy\`, \`pandas\`, \`scikit-learn\`, \`PyTorch\`, dan \`Hugging Face Transformers\`.`,
  },
  {
    re: /(apa itu|ceritakan|jelaskan).{0,20}(genshin impact|teyvat|archon|hoyoverse|primogem|gacha)/,
    not: /7973|akurasi|naive|knn|sentimen/,
    source: 'Pengetahuan Umum · Dunia Genshin Impact',
    text:
      `**Genshin Impact** adalah game *open-world action RPG* rilisan **HoYoverse** (2020) yang berlatar di benua **Teyvat** dengan 7 bangsa dan 7 elemen:\n` +
      `- **Mondstadt** (Anemo – Venti), **Liyue** (Geo – Zhongli), **Inazuma** (Electro – Raiden Shogun), **Sumeru** (Dendro – Nahida), **Fontaine** (Hydro – Furina), **Natlan** (Pyro – Mavuika), dan **Snezhnaya** (Cryo – Tsaritsa).\n` +
      `- Pemain menjelajah sebagai *Traveler* bersama **Paimon**, mengombinasikan reaksi 7 elemen, dan memperoleh karakter/senjata lewat sistem *Wish (Gacha)* menggunakan **Primogem**.`,
  },
]

// ============================================================================
// 2. SAFE ARITHMETIC / PERCENTAGE / STATS CALCULATOR
// ============================================================================
function tryMath(rawText) {
  const cleaned = rawText
    .toLowerCase()
    .replace(/berapa(kah)?|hitung(lah)?|hasil dari|nilai dari|\?/g, '')
    .replace(/kali|\bx\b|×/g, '*')
    .replace(/bagi|÷/g, '/')
    .replace(/tambah/g, '+')
    .replace(/kurang/g, '-')
    .replace(/pangkat|\^/g, '**')
    .replace(/,/g, '.')
    .trim()

  const sqrtMatch = cleaned.match(/^akar(?:\s+kuadrat)?(?:\s+dari)?\s+(\d+(?:\.\d+)?)$/)
  if (sqrtMatch) {
    const n = Number(sqrtMatch[1])
    return {
      text: `Hasil perhitungan: \`√${n}\` = **${Number(Math.sqrt(n).toFixed(6)).toLocaleString('id-ID')}**`,
      source: 'Kalkulator Matematika Paimon',
    }
  }

  if (/^[0-9+\-*/().%\s]+$/.test(cleaned) && /[+\-*/%]/.test(cleaned) && /\d/.test(cleaned)) {
    try {
      const val = Function(`"use strict"; return (${cleaned});`)()
      if (typeof val === 'number' && Number.isFinite(val)) {
        const formatted = Number(val.toFixed(6)).toLocaleString('id-ID')
        return {
          text: `Hasil perhitungan \`${cleaned.replace(/\s+/g, ' ')}\` = **${formatted}**`,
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
// 3. CLEAN, RELEVANCE-VERIFIED WIKIPEDIA SEARCH (ANTI ASAL-ASALAN)
// ============================================================================
const QUESTION_PREFIX_RE =
  /^(?:halo\s+|hai\s+|paimon\s+|tolong\s+|coba\s+|bisa\s+|mohon\s+)*(?:jelaskan\s+secara\s+singkat\s+tentang|jelaskan\s+tentang|jelaskan\s+apa\s+itu|jelaskan\s+mengenai|jelaskan|ceritakan\s+tentang|ceritakan|sebutkan|apa\s+yang\s+dimaksud\s+dengan|apa\s+arti\s+dari|apa\s+itu|apakah\s+itu|siapa\s+itu|siapakah\s+nama|siapakah|siapa|pengertian\s+dari|pengertian|definisi\s+dari|definisi|dimana\s+letak|di\s+mana\s+letak|dimana|di\s+mana|kapan\s+terjadinya|bagaimana\s+cara\s+kerja|bagaimana\s+proses|info\s+tentang|tentang)\s+/i

const TRAILING_FILLER_RE = /\s+(?:itu\s+apa|adalah\s+apa|artinya\s+apa|ya|dong|sih|kah)\s*$/i

function extractCleanTopic(rawText) {
  let t = String(rawText || '')
    .trim()
    .replace(/^(?:di\s+luar\s+(?:riset|penelitian)\s*[:\-]?\s*)/i, '')
    .replace(/[?!.]+$/g, '')
    .replace(QUESTION_PREFIX_RE, '')
    .replace(TRAILING_FILLER_RE, '')
    .trim()

  // Normalize common Indonesian compound queries
  t = t.replace(/^ibukota\b/i, 'ibu kota')
  return t
}

function cleanWikiExtract(extract) {
  // Remove messy empty/phonetic parentheses e.g. (; /.../) or ()
  let s = String(extract || '')
    .replace(/\(\s*[;,]\s*[^)]*\)/g, '')
    .replace(/\([^)]*\/[^)]*\/[^)]*\)/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()

  // Split into clean sentences (max 4 concise sentences so it's never a messy wall of text)
  const sentences = s.match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()) || [s]
  if (sentences.length <= 2) return sentences.join(' ')
  const lead = sentences[0]
  const bullets = sentences
    .slice(1, 4)
    .map((line) => `- ${line}`)
    .join('\n')
  return `${lead}\n\n${bullets}`
}

function isRelevantWikiResult(queryTopic, title, extract) {
  const qWords = queryTopic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['dari', 'pada', 'yang', 'untuk', 'dalam', 'negara', 'kota', 'benua'].includes(w))

  if (!qWords.length) return true
  const hay = `${title} ${extract}`.toLowerCase()
  return qWords.some((w) => hay.includes(w))
}

async function fetchWikiSummary(lang, queryTopic) {
  const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    queryTopic
  )}&srlimit=3&utf8=1&format=json&origin=*`
  const res = await fetch(searchUrl)
  if (!res.ok) return null
  const json = await res.json()
  const candidates = json?.query?.search || []

  for (const item of candidates) {
    if (!item?.title) continue
    const sumRes = await fetch(
      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(item.title)}`
    )
    if (!sumRes.ok) continue
    const sum = await sumRes.json()
    if (!sum?.extract || sum.type === 'disambiguation') continue
    if (!isRelevantWikiResult(queryTopic, sum.title, sum.extract)) continue

    return {
      title: sum.title,
      formatted: cleanWikiExtract(sum.extract),
      lang,
    }
  }
  return null
}

async function askVerifiedWikipedia(rawText) {
  const topic = extractCleanTopic(rawText)
  if (!topic || topic.length < 2 || topic.split(/\s+/).length > 8) return null

  try {
    const idHit = await fetchWikiSummary('id', topic)
    if (idHit) {
      return {
        text: `**${idHit.title}**\n\n${idHit.formatted}`,
        source: `Pengetahuan Umum · Ensiklopedia (${idHit.title})`,
      }
    }
    const enHit = await fetchWikiSummary('en', topic)
    if (enHit) {
      return {
        text: `**${enHit.title}** *(Ensiklopedia Internasional)*\n\n${enHit.formatted}`,
        source: `General Knowledge · Wikipedia (${enHit.title})`,
      }
    }
  } catch {
    return null
  }
  return null
}

// ============================================================================
// 4. CONVERSATIONAL FOLLOW-UP RESOLVER
// ============================================================================
function resolveFollowUp(q, context = {}) {
  const words = q.split(' ')
  if (words.length > 8) return null

  // 1. "tunjukkan kodenya" / "kode pythonnya gimana?" / "cell berapa?" (only when no specific new topic is named)
  const namesSpecificCodeTopic =
    /\b(gabung_negasi|negasi|preprocess|slang|scraping|inset|lexicon|indoroberta|roberta|eda|gridsearch|smote|tfidf|mcnemar|confusion|cell\s*\d+)\b/.test(q)
  if (
    context.lastTopic &&
    !namesSpecificCodeTopic &&
    words.length <= 5 &&
    /\b(kode|kodenya|script|sintaks|cell berapa)\b/.test(q)
  ) {
    const snip = CODE_SNIPPETS[context.lastTopic]
    if (snip) {
      return {
        directAnswer: {
          text:
            `**${snip.title}** (${snip.cells}):\n` +
            `${snip.desc}\n\n` +
            `\`\`\`python\n${snip.code}\n\`\`\`\n\n` +
            `_Rujukan: Notebook Sentimen_Genshin_NB_vs_KNN.ipynb (${snip.cells})._`,
          source: `Artikel JDMSI & Notebook (${snip.cells})`,
          topic: context.lastTopic,
          isFollowUp: true,
          action: snip.page ? { label: PAGE_LABELS[snip.page], page: snip.page } : undefined,
        },
      }
    }
  }

  // 2. "kalau knn?" / "kalau naive bayes?" after a metric question
  if (
    context.lastQuestion &&
    words.length <= 4 &&
    /^(kalau|bagaimana dengan|terus kalau|untuk)\s+(knn|naive bayes|nb)\b/.test(q)
  ) {
    const targetModel = /knn/.test(q) ? 'knn' : 'naive bayes'
    const prevNorm = normalizeQuery(context.lastQuestion)
      .replace(/\b(naive bayes|multinomial|nb|mnb|knn)\b/g, '')
      .trim()
    if (prevNorm) {
      return { rewrittenQuery: `${prevNorm} ${targetModel}`, keepPrevQuestion: true }
    }
  }

  // 3. Bare "kenapa bisa begitu?" / "kok bisa?" / "alasannya apa?" (strictly subjectless, <= 4 words)
  if (
    context.lastTopic === 'comparison' &&
    words.length <= 4 &&
    /^(mengapa|mengapa begitu|mengapa bisa|mengapa demikian|kok bisa|apa alasannya|alasannya apa|alasannya)$/.test(q)
  ) {
    return { rewrittenQuery: 'mengapa naive bayes lebih unggul dari knn', keepPrevQuestion: true }
  }

  return null
}

// ============================================================================
// 5. MAIN ENTRYPOINT
// ============================================================================
const RESEARCH_HINTS =
  /\b(penelitian|riset|skripsi|jurnal|artikel|jdmsi|ipynb|notebook|colab|dataset|ulasan|korpus|play store|scraping|preprocessing|sastrawi|slang|stopword|negasi|neg_|teks_bersih|teks_model|indoroberta|inset|lexicon|leksikon|kappa|gridsearch|gridsearchcv|mcnemar|binomtest|galat|195|7973|1595|6378|7324|177|tabel|gambar|cell|penulis|peneliti|hadi|zaurdhan|ukhvi|noni|teknokrat)\b/

export async function askPaimonBrain(rawText, _summary, context = {}) {
  let q = normalizeQuery(rawText)

  // A. Conversational follow-ups
  const follow = resolveFollowUp(q, context)
  if (follow?.directAnswer) return follow.directAnswer
  if (follow?.rewrittenQuery) q = follow.rewrittenQuery

  // B. Greetings, identity, time, thanks
  if (/^(halo|hai|hi|hello|assalamualaikum|selamat pagi|selamat siang|selamat sore|selamat malam|paimon|tes|ping)$/.test(q)) {
    return {
      text:
        'Halo! Aku **Paimon AI**, siap membantu menjawab pertanyaanmu secara jelas dan terstruktur:\n' +
        '- **Riset Ini:** Tanya isi Bab, Tabel 1–7, Gambar 1–4, metrik evaluasi, alasan metodologi, hingga potongan kode `Cell 0–34` dari file `.ipynb`.\n' +
        '- **Pengetahuan Umum:** Tanya teori *Machine Learning*, algoritma lain (SVM, Random Forest, BERT), pemrograman, matematika, atau topik umum lainnya.\n' +
        '- **Uji Sentimen:** Ketik `uji: <kalimat ulasan>` untuk mengetes model secara langsung.',
      source: 'Paimon AI · Asisten Riset & Umum',
    }
  }

  if (/\b(siapa kamu|kamu siapa|apa fungsi kamu|kamu bisa apa)\b/.test(q)) {
    return {
      text:
        'Aku **Paimon AI**, asisten interaktif website penelitian ini dengan tiga kemampuan utama:\n' +
        '1. **Menjelaskan isi Artikel JDMSI & Notebook `.ipynb`** secara presisi lengkap dengan tabel dan rujukan halaman/cell.\n' +
        '2. **Menjalankan prediksi sentimen live** untuk kalimat baru (ketik `uji: <kalimat>`).\n' +
        '3. **Menjawab pertanyaan di luar penelitian** seperti teori AI/Data Science, koding, hitungan matematika, maupun ensiklopedia umum.',
      source: 'Paimon AI · Profil Asisten',
    }
  }

  if (/\b(jam berapa|tanggal berapa|hari apa sekarang|sekarang hari apa)\b/.test(q)) {
    const now = new Date()
    return {
      text: `Sekarang **${now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })}**, pukul **${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}**.`,
      source: 'Waktu Lokal Perangkat',
    }
  }

  if (/^(terima kasih|makasih|thanks|thank you|mantap|keren|oke|ok|sip|good|bagus)$/.test(q)) {
    return {
      text: 'Sama-sama! Kalau masih ada bagian dari artikel, kode `.ipynb`, atau topik lain yang ingin dibahas lebih dalam, langsung tanyakan saja ya.',
      source: 'Paimon AI',
    }
  }

  // C. Math / Percentage / Calculator
  const mathAns = tryMath(rawText)
  if (mathAns) return mathAns

  // D. Explicit "Outside Research" prefix or pure general theory check
  const explicitlyOutside = /^(di luar (riset|penelitian)|umum|secara umum|teori)\b/.test(q)
  if (!explicitlyOutside) {
    const precise = preciseResearchAnswer(q)
    if (precise) {
      return {
        text: precise.text,
        source: 'Artikel JDMSI & Notebook Sentimen_Genshin_NB_vs_KNN.ipynb',
        topic: precise.topic,
        isFollowUp: Boolean(follow?.keepPrevQuestion),
        action: precise.page ? { label: PAGE_LABELS[precise.page], page: precise.page } : undefined,
      }
    }
  }

  // E. Built-in Structured Encyclopedia (ML, NLP, Algorithms, Coding, Genshin Lore)
  for (const entry of GENERAL_ENCYCLOPEDIA) {
    if (entry.re.test(q) && !(entry.not && entry.not.test(q))) {
      return {
        text: entry.text,
        source: entry.source,
      }
    }
  }

  // F. Direct Article Passage Retrieval (BM25) when question relates to the study
  if (!explicitlyOutside && RESEARCH_HINTS.test(q)) {
    const psg = passageAnswer(q)
    if (psg) return psg
  }

  // G. Relevance-Verified Open-World Wikipedia Search (Indonesia -> English)
  const wikiAns = await askVerifiedWikipedia(rawText)
  if (wikiAns) return wikiAns

  // H. Honest, Clear, Non-Random Guidance when question is ambiguous (NEVER guess randomly!)
  return {
    text:
      `Maaf, Paimon belum menangkap maksud spesifik dari **"${rawText.trim()}"** dan tidak ingin menjawab asal-asalan.\n\n` +
      `Coba tulis subjek yang ingin ditanyakan dengan sedikit lebih jelas, misalnya:\n` +
      `- **Seputar Artikel & .ipynb:** *"Jelaskan alur penelitian ini"*, *"Apa isi Tabel 5 dan Tabel 6?"*, *"Kenapa Naive Bayes lebih unggul dari KNN?"*, *"Tunjukkan kode Cell 9"*\n` +
      `- **Uji Kalimat Sendiri:** \`uji: Ceritanya seru tapi ukuran game terlalu besar\`\n` +
      `- **Topik Umum di Luar Penelitian:** *"Apa perbedaan overfitting dan underfitting?"*, *"Apa itu algoritma SVM?"*, *"Apa itu fotosintesis?"*`,
    source: 'Paimon AI · Klarifikasi Pertanyaan',
  }
}
