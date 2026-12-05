import { useState, useRef, useEffect } from 'react'
import { X, Send, Sparkles, RotateCcw, ArrowRight } from 'lucide-react'
import { predict } from '../api'
import { num, pct } from '../lib/format'
import { assetUrl, LabelChip } from './ui'

const QUICK_PROMPTS = [
  'Model mana yang lebih baik?',
  'Jelaskan hasil Uji McNemar',
  'Berapa jumlah dataset & pembagiannya?',
  'Uji: Game nya bagus bgt tapi gacha nya pelit dan bikin kesal',
  'Apa penyebab 195 galat bersama?',
  'Siapa tim penelitinya?',
]

function hasWord(q, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9_])${escaped}([^a-z0-9_]|$)`, 'i').test(q)
}

function scoreIntent(q, phrases = [], words = []) {
  let score = 0
  for (const p of phrases) {
    if (q.includes(p)) score += 5
  }
  for (const w of words) {
    if (hasWord(q, w)) score += 2
  }
  return score
}

function buildReply(rawText, summary) {
  const q = rawText.toLowerCase().trim()
  const P = summary.paper
  const D = summary.dataset
  const ev = P.evaluation
  const NB = ev.naive_bayes
  const KNN = ev.knn
  const M = P.mcnemar
  const g = P.gridsearch

  if (/^(terima kasih|makasih|thanks|thank you|oke|ok|mantap|bagus|sip)\b/.test(q) && q.length < 30) {
    return {
      text: 'Sama-sama, Traveler! ✦ Kalau dosen atau kamu mau tanya detail lain (metodologi, McNemar, atau tes sentimen langsung), tinggal ketik di sini ya!',
    }
  }

  if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|paimon)\b/.test(q) && q.length < 30) {
    return {
      text: 'Halo Traveler! ✦ Aku Paimon, asisten riset analisis sentimen Genshin Impact. Kamu bisa tanya hasil akhir penelitian, perbandingan Naive Bayes vs KNN, Uji McNemar, dataset, atau ketik "uji: <ulasan>" untuk tes sentimen langsung!',
      action: { label: 'Buka Uji Sentimen Live', page: 'playground' },
    }
  }

  const intents = [
    {
      id: 'conclusion',
      score: scoreIntent(
        q,
        [
          'hasil akhir', 'hasil penelitian', 'hasilnya apa', 'model mana', 'algoritma mana',
          'lebih baik', 'lebih bagus', 'lebih unggul', 'siapa yang menang', 'mana yang menang',
          'naive bayes vs knn', 'nb vs knn', 'perbandingan model', 'performa model',
        ],
        [
          'hasil', 'hasilnya', 'akhir', 'akhirnya', 'kesimpulan', 'kesimpulannya', 'ringkasan',
          'unggul', 'menang', 'pemenang', 'terbaik', 'komparasi', 'perbandingan', 'bandingkan',
          'akurasi', 'accuracy', 'f1', 'precision', 'recall', 'performa',
        ]
      ),
      reply: () => ({
        text: `Hasil akhir penelitian ini menunjukkan Multinomial Naive Bayes unggul signifikan atas KNN pada 1.595 data uji:\n• Accuracy: NB ${pct(NB.accuracy)} vs KNN ${pct(KNN.accuracy)} (+5,77 pp)\n• F1-Macro: NB ${pct(NB.f1_macro)} vs KNN ${pct(KNN.f1_macro)} (+7,12 pp)\n• Recall Positif: NB 0,78 vs KNN 0,61 (SMOTE menekan FN dari 235 → 132)\n• Kecepatan Prediksi: NB ~7,55× lebih cepat (0,0705 dtk vs 0,5324 dtk)\n• Uji McNemar Exact: p < 0,001 (177 vs 85) → perbedaan signifikan secara statistik.`,
        action: { label: 'Buka Halaman Komparasi', page: 'compare' },
      }),
    },
    {
      id: 'purpose',
      score: scoreIntent(
        q,
        ['tujuan penelitian', 'latar belakang', 'tentang apa', 'bahas apa', 'judul penelitian', 'kenapa meneliti'],
        ['tujuan', 'judul', 'topik', 'fokus', 'masalah', 'rumusan']
      ),
      reply: () => ({
        text: `Judul: "${P.meta.title}".\n\nTujuan utamanya adalah membandingkan performa klasifikasi sentimen pemain Genshin Impact Indonesia (7.973 ulasan Google Play Store) antara Multinomial Naive Bayes dan K-Nearest Neighbors (KNN) menggunakan pelabelan IndoRoBERTa, TF-IDF (1,2), SMOTE, serta validasi statistik Uji McNemar Exact.`,
        action: { label: 'Lihat Alur Metodologi', page: 'method' },
      }),
    },
    {
      id: 'authors',
      score: scoreIntent(
        q,
        ['tim peneliti', 'siapa peneliti', 'siapa penulis', 'nama penulis', 'nama peneliti', 'dibuat oleh', 'dari kampus'],
        ['peneliti', 'penelitinya', 'penulis', 'penulisnya', 'author', 'siapa', 'kelompok', 'tim', 'anggota', 'kampus', 'universitas', 'teknokrat', 'afiliasi']
      ),
      reply: () => ({
        text: `Penelitian "${P.meta.title}" disusun oleh:\n• ${P.meta.authors.join('\n• ')}\n\nAfiliasi: ${P.meta.institution}.`,
      }),
    },
    {
      id: 'mcnemar',
      score: scoreIntent(
        q,
        ['uji mcnemar', 'uji signifikansi', 'p-value', 'tolak h0', 'signifikan secara statistik'],
        ['mcnemar', 'signifikan', 'signifikansi', 'hipotesis', 'pvalue', 'statistik', 'discordant', '177', '85']
      ),
      reply: () => ({
        text: `Hasil Uji McNemar Exact (α = 0,05) pada ${num(ev.n_test)} data uji:\n• NB Benar & KNN Salah (b): ${M.nb_right_knn_wrong} ulasan\n• NB Salah & KNN Benar (c): ${M.nb_wrong_knn_right} ulasan\n• p-value: ${M.p_value_text} (${M.p_value_rounded})\n\nKesimpulan: H₀ ditolak — keunggulan Multinomial Naive Bayes atas KNN terbukti signifikan secara statistik!`,
        action: { label: 'Lihat Grafik McNemar', page: 'compare' },
      }),
    },
    {
      id: 'confusion',
      score: scoreIntent(
        q,
        ['confusion matrix', 'matriks kebingungan', 'false negative', 'false positive', 'true positive', 'true negative'],
        ['confusion', 'matriks', 'matrix', 'tn', 'fp', 'fn', 'tp']
      ),
      reply: () => {
        const cnb = NB.confusion_matrix
        const cknn = KNN.confusion_matrix
        return {
          text: `Confusion Matrix (n = ${num(ev.n_test)}):\n• Naive Bayes: TN=${cnb.tn}, FP=${cnb.fp}, FN=${cnb.fn}, TP=${cnb.tp} (Benar: ${cnb.tn + cnb.tp})\n• KNN (K=9): TN=${cknn.tn}, FP=${cknn.fp}, FN=${cknn.fn}, TP=${cknn.tp} (Benar: ${cknn.tn + cknn.tp})\n\nNB + SMOTE berhasil menekan False Negative dari 235 (KNN) menjadi 132 sehingga Recall kelas positif naik dari 0,61 ke 0,78.`,
          action: { label: 'Buka Confusion Matrix', page: 'compare' },
        }
      },
    },
    {
      id: 'speed',
      score: scoreIntent(
        q,
        ['waktu komputasi', 'waktu prediksi', 'waktu training', 'lebih cepat', 'berapa detik'],
        ['waktu', 'cepat', 'kecepatan', 'durasi', 'detik', 'komputasi', 'inferensi', 'efisien', 'efisiensi']
      ),
      reply: () => ({
        text: `Perbandingan efisiensi komputasi:\n• Training: NB ${num(NB.train_sec, 4)} dtk vs KNN ${num(KNN.train_sec, 4)} dtk\n• Prediksi (1.595 uji): NB ${num(NB.predict_sec, 4)} dtk vs KNN ${num(KNN.predict_sec, 4)} dtk\n\nNaive Bayes ~7,55× lebih cepat saat prediksi karena hanya menghitung probabilitas posterior, sedangkan KNN menghitung jarak kosinus ke seluruh 6.378 vektor latih.`,
        action: { label: 'Lihat Efisiensi di Komparasi', page: 'compare' },
      }),
    },
    {
      id: 'errors',
      score: scoreIntent(
        q,
        ['error analysis', 'analisis galat', 'galat bersama', 'salah prediksi', '195 galat', 'sentimen campuran'],
        ['galat', 'error', 'salah', '195', 'sarkas', 'sarkasme', 'campuran', 'keterbatasan', 'kekurangan', 'kelemahan']
      ),
      reply: () => ({
        text: `Terdapat ${P.error_analysis.both_wrong} ulasan uji (12,2%) yang salah diprediksi oleh kedua model (NB & KNN). Penyebab utamanya:\n1. Sentimen campuran (memuji grafik/musik sekaligus mengeluhkan gacha/storage)\n2. Sarkasme & kontradiksi antara teks dengan skor bintang\n3. Cakupan negasi kompleks di luar bigram TF-IDF.`,
        action: { label: 'Inspeksi 195 Galat', page: 'explorer' },
      }),
    },
    {
      id: 'labeling',
      score: scoreIntent(
        q,
        ['pelabelan otomatis', 'validasi pelabelan', 'cohen kappa', 'lexicon inset', 'komentar netral'],
        ['roberta', 'indoroberta', 'label', 'pelabelan', 'kappa', 'validasi', 'lexicon', 'inset', 'netral', '290', 'anotasi']
      ),
      reply: () => {
        const v0 = P.validation.methods[0]
        const v1 = P.validation.methods[1]
        return {
          text: `Pelabelan otomatis menggunakan ${P.labeling.model} menghasilkan:\n• Negatif: ${num(P.labeling.negatif)} (62,0%)\n• Positif: ${num(P.labeling.positif)} (38,0%)\n• Netral dialihkan: ${P.labeling.neutral_redirected} ulasan (${P.labeling.rule})\n\nValidasi terhadap 7.324 ulasan rating ekstrem:\n• IndoRoBERTa: ${pct(v0.agreement, 3)} (κ = ${num(v0.kappa, 3)} — moderat)\n• Lexicon InSet: ${pct(v1.agreement, 3)} (κ = ${num(v1.kappa, 3)})`,
          action: { label: 'Buka Validasi di EDA', page: 'eda' },
        }
      },
    },
    {
      id: 'dataset',
      score: scoreIntent(
        q,
        ['jumlah dataset', 'jumlah data', 'berapa data', 'berapa ulasan', 'pembagian data', 'split data', 'play store'],
        ['dataset', 'data', 'jumlah', 'ulasan', 'scraping', 'split', 'latih', 'funnel', '7973', '7.973', '20000', '20.000', 'distribusi', 'proporsi']
      ),
      reply: () => ({
        text: `Alur penyusutan dataset ulasan Genshin Impact (Google Play Store):\n1. Scraping mentah: 20.000 ulasan\n2. Deduplikasi: 17.084 ulasan\n3. Filter > 10 kata: 7.976 ulasan\n4. Korpus bersih final: ${num(D.rows)} ulasan\n\nPembagian Stratified 80:20:\n• Data Latih: ${num(P.split.train)} ulasan\n• Data Uji: ${num(P.split.test)} ulasan (989 negatif, 606 positif).`,
        action: { label: 'Jelajahi Korpus 7.973 Ulasan', page: 'explorer' },
      }),
    },
    {
      id: 'preprocessing',
      score: scoreIntent(
        q,
        ['tahap preprocessing', 'penanganan negasi', 'stopword informal', 'kamus slang', '10 tahap'],
        ['preprocessing', 'preprocess', 'negasi', 'neg_', 'sastrawi', 'stemming', 'stopword', 'slang', 'token', 'regex', 'tahap', 'metodologi', 'pipeline', 'alur']
      ),
      reply: () => ({
        text: `Pipeline preprocessing terdiri dari 10 tahap riset, termasuk:\n• Case folding & regex cleaning\n• Normalisasi kamus slang gamer Indonesia (bgt → banget, ngelag → lag, rungkad → rugi)\n• Stopword removal Sastrawi dengan retensi kata negasi\n• Stemming Sastrawi & pengikatan negasi (tidak bagus → neg_bagus)\n\nCatatan EDA: kata informal seperti "nya", "aja", "kalau" masih lolos dari stopword baku Sastrawi.`,
        action: { label: 'Lihat 10 Tahap Metodologi', page: 'method' },
      }),
    },
    {
      id: 'hyperparameter',
      score: scoreIntent(
        q,
        ['hyperparameter terbaik', 'gridsearchcv', '5-fold', 'tf-idf', 'cosine distance'],
        ['hyperparameter', 'gridsearch', 'smote', 'alpha', 'cosine', 'tfidf', 'ngram', 'parameter', 'tuning']
      ),
      reply: () => ({
        text: `Hyperparameter terbaik hasil GridSearchCV 5-Fold (scoring F1-Macro):\n• Naive Bayes: TF-IDF ngram ${g.naive_bayes.ngram}, SMOTE=${g.naive_bayes.smote}, α=${num(g.naive_bayes.alpha, 1)} (CV F1=${num(g.naive_bayes.cv_f1, 4)})\n• KNN: TF-IDF ngram ${g.knn.ngram}, SMOTE=${g.knn.smote}, K=${g.knn.k}, weights=${g.knn.weights}, metric=${g.knn.metric} (CV F1=${num(g.knn.cv_f1, 4)}).`,
        action: { label: 'Lihat Tabel GridSearchCV', page: 'method' },
      }),
    },
    {
      id: 'top_words',
      score: scoreIntent(
        q,
        ['top 15', 'kata populer', 'sering muncul', 'skip dialog', 'keluhan pemain'],
        ['kata', 'populer', 'skip', 'gacha', 'keluhan', 'pujian', 'grafik', 'storage', 'lag']
      ),
      reply: () => ({
        text: `Temuan Top 15 kata di korpus ulasan:\n• Ulasan Positif didominasi pujian pada "bagus", "seru", "grafik", "cerita", dan "karakter".\n• Ulasan Negatif banyak menyoroti "skip" (fitur skip dialog), "gacha", "update", "lag", dan ukuran memori.\nKamu bisa menyembunyikan stopword informal secara interaktif di halaman EDA!`,
        action: { label: 'Buka Grafik Top 15 Kata', page: 'eda' },
      }),
    },
    {
      id: 'recommendations',
      score: scoreIntent(
        q,
        ['penelitian lanjutan', 'saran penelitian', 'pengembangan selanjutnya', 'ke depan'],
        ['saran', 'rekomendasi', 'lanjutan', 'pengembangan', 'absa', 'indobert']
      ),
      reply: () => ({
        text: `Saran pengembangan untuk penelitian lanjutan:\n1. Penyusunan sampel gold-standard beranotasi manual manusia\n2. Perluasan kamus slang & stopword informal komunitas gamer Indonesia\n3. Fine-tuning IndoBERT secara end-to-end\n4. Aspect-Based Sentiment Analysis (ABSA) untuk memisahkan aspek grafik, cerita, gacha, dan performa.`,
        action: { label: 'Lihat Catatan di Beranda', page: 'overview' },
      }),
    },
  ]

  intents.sort((a, b) => b.score - a.score)
  if (intents[0].score > 0) {
    return intents[0].reply()
  }

  return {
    text: 'Hmm, Paimon bisa menjawab pertanyaan tentang:\n• Hasil akhir & perbandingan Naive Bayes vs KNN\n• Uji McNemar, Confusion Matrix, & Efisiensi Waktu\n• Dataset (7.973 ulasan), IndoRoBERTa, & 195 Galat\n• Preprocessing, SMOTE, GridSearchCV, & Saran Riset\n\nAtau ketik "uji: <teks ulasan>" untuk langsung menganalisis sentimen ulasan secara live!',
    action: { label: 'Coba Uji Sentimen Live', page: 'playground' },
  }
}

const PAIMON_LINES = [
  'Halo Traveler! ✦',
  'Tanya hasil NB vs KNN?',
  'Mau uji ulasan live? ✨',
  'Ehe~ klik Paimon!',
  'Naive Bayes 82,45%! ★',
]

export default function PaimonBot({ summary, go, open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Halo Traveler! ✦ Aku Paimon, asisten chatbot riset sentimen Genshin Impact. Tanya hasil Naive Bayes vs KNN, atau ketik "uji: <ulasan>" untuk tes sentimen langsung di sini!',
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [lineIdx, setLineIdx] = useState(0)
  const listRef = useRef(null)

  useEffect(() => {
    if (open) return
    const timer = setInterval(() => {
      setLineIdx((i) => (i + 1) % PAIMON_LINES.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [open])

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, typing, open])

  const send = async (override) => {
    const text = (typeof override === 'string' ? override : input).trim()
    if (!text || typing) return
    setInput('')

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    setTyping(true)

    try {
      // Check if user wants live sentiment prediction inside chat
      const testMatch = text.match(/^(?:uji|tes|test|prediksi|analisis|cek)\s*[:\-]\s*(.+)$/i)
      if (testMatch && testMatch[1].trim()) {
        const sample = testMatch[1].trim()
        const res = await predict(sample)
        const negs = res.preprocessing.teks_model_negasi
          .split(/\s+/)
          .filter((w) => w.startsWith('neg_'))
        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            role: 'bot',
            text: `Hasil analisis live untuk ulasanmu:`,
            prediction: {
              sample,
              nb: res.naive_bayes,
              knn: res.knn,
              agree: res.agree,
              negs,
            },
            action: { label: 'Lihat Detail 7 Tahap di Playground', page: 'playground' },
          },
        ])
      } else {
        await new Promise((r) => setTimeout(r, 220))
        const reply = summary
          ? buildReply(text, summary)
          : { text: 'Data riset sedang dimuat, tunggu sebentar ya Traveler!' }
        setMessages((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, role: 'bot', ...reply },
        ])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: 'Ups, terjadi kendala saat memproses prediksi. Coba lagi sebentar ya Traveler!',
        },
      ])
    } finally {
      setTyping(false)
    }
  }

  const resetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'bot',
        text: 'Obrolan sudah di-reset! ✦ Mau tanya apa tentang riset Naive Bayes vs KNN, atau mau tes ulasan baru?',
      },
    ])
  }

  return (
    <>
      {/* Living Animated Chibi Paimon Cutout (Breathing, Figure-8 Float, Orbiting Stars & Rotating Dialogue) */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group fixed bottom-24 right-3 z-50 flex flex-col items-center focus:outline-none sm:bottom-28 sm:right-6"
          aria-label="Buka Chatbot Paimon"
          title="Klik Paimon untuk bertanya!"
        >
          {/* Dynamic Rotating Paimon Speech Bubble */}
          <span
            key={lineIdx}
            className="bubble-pop relative mb-1.5 rounded-full border-2 border-[#7C8CF8]/60 bg-[#FFFDF8]/95 px-3 py-1 font-genshin text-[11px] font-bold text-[#2D45B8] shadow-[0_6px_16px_rgba(91,80,230,0.16)] transition-transform group-hover:scale-105"
          >
            {PAIMON_LINES[lineIdx]}
            <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#7C8CF8]/60 bg-[#FFFDF8]" />
          </span>

          {/* Floating Paimon Sprite + Magic Aura + Orbiting Stardust */}
          <div className="relative flex items-center justify-center">
            {/* Soft breathing Miliastra sky-violet magic halo behind Paimon */}
            <span
              className="paimon-halo pointer-events-none absolute h-20 w-20 rounded-full blur-md"
              style={{
                background: 'radial-gradient(circle, rgba(134,215,255,0.55) 0%, rgba(167,139,250,0.35) 55%, transparent 75%)',
              }}
            />

            {/* Orbiting Stardust Particles */}
            <span className="paimon-orbit-1 pointer-events-none absolute text-sm text-[#E5A726]">✦</span>
            <span className="paimon-orbit-2 pointer-events-none absolute text-xs text-[#38BDF8]">✧</span>
            <span className="paimon-sparkle pointer-events-none absolute -left-2 top-2 text-xs text-[#7C6CE6]">✦</span>
            <span className="paimon-sparkle-delay pointer-events-none absolute -right-1 bottom-4 text-xs text-[#E5A726]">⋆</span>

            <img
              src={assetUrl('images/paimon-float.png')}
              alt="Paimon Melayang"
              className="paimon-float relative z-10 h-24 w-24 object-contain drop-shadow-[0_12px_16px_rgba(45,69,184,0.22)] sm:h-28 sm:w-28"
            />
          </div>

          {/* Soft Ground/Air Shadow Synced to Float */}
          <span className="paimon-shadow -mt-1 h-2.5 w-14 rounded-full bg-[#3B4BA8]/25 blur-[3px]" />
        </button>
      )}

      {/* HoYoFEST Sketchbook Chat Window */}
      {open && (
        <div className="fade-up fixed bottom-4 right-4 z-50 flex h-[540px] max-h-[82vh] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[28px] border-[3px] border-[#B58863] bg-[#FFFDF8] shadow-[0_12px_0_-4px_#E2C6A5,0_24px_50px_rgba(74,52,35,0.32)]">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-[#E6CEAE] bg-gradient-to-r from-[#E2F7FC] via-[#FFF6DC] to-[#E7FBE8] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src={assetUrl('images/paimon-float.png')}
                  alt="Paimon"
                  className="h-10 w-10 rounded-full border-2 border-[#D9A73E] bg-[#FFF8EB] object-contain p-0.5"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#26A68A]" />
              </div>
              <div>
                <p className="font-genshin flex items-center gap-1 text-sm font-bold text-[#C86D2D]">
                  Paimon AI Assistant <Sparkles size={13} className="text-[#E5A726]" />
                </p>
                <p className="text-[11px] font-medium text-[#7B614C]">
                  Statis &amp; Live ML · 100% di Browser
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={resetChat}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#DEC4A3] bg-white text-[#7B614C] hover:text-[#C86D2D]"
                title="Reset obrolan"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#DEC4A3] bg-white text-[#7B614C] hover:text-[#C86D2D]"
                title="Tutup"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FFFBF2] p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-br-md border-2 border-[#D9A73E] bg-[#FFF2BE] font-semibold text-[#5B381B]'
                      : 'rounded-bl-md border-2 border-[#E6CEAE] bg-white text-[#4A3423]'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>

                  {m.prediction && (
                    <div className="mt-2.5 space-y-2 rounded-xl border border-[#EAD6BB] bg-[#FFF8EB] p-2.5">
                      <p className="line-clamp-2 italic text-[11px] text-[#7B614C]">
                        &ldquo;{m.prediction.sample}&rdquo;
                      </p>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#117A63]">Naive Bayes:</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.nb.label} />
                          <span className="font-mono font-bold">
                            {num(Math.max(m.prediction.nb.prob_positif, m.prediction.nb.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#5B47C7]">KNN (K=9):</span>
                        <div className="flex items-center gap-1.5">
                          <LabelChip label={m.prediction.knn.label} />
                          <span className="font-mono font-bold">
                            {num(Math.max(m.prediction.knn.prob_positif, m.prediction.knn.prob_negatif) * 100, 1)}%
                          </span>
                        </div>
                      </div>
                      {m.prediction.negs.length > 0 && (
                        <p className="font-mono text-[10px] font-bold text-[#B93838]">
                          Token negasi: {m.prediction.negs.join(', ')}
                        </p>
                      )}
                    </div>
                  )}

                  {m.action && (
                    <button
                      onClick={() => {
                        go(m.action.page)
                        setOpen(false)
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-[#E3BE5B] bg-[#FFF4C8] px-3 py-1 text-[11px] font-bold text-[#7A4B1B] hover:bg-[#FCE489]"
                    >
                      {m.action.label} <ArrowRight size={11} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border-2 border-[#E6CEAE] bg-white px-3.5 py-2 text-xs text-[#8C6E54]">
                  Paimon sedang berpikir… ✦
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[#EFE0CA] bg-[#FFF8EB] px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="shrink-0 rounded-full border border-[#DEC4A3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6E533E] hover:border-[#C86D2D] hover:text-[#C86D2D]"
              >
                {q.length > 30 ? `${q.slice(0, 30)}…` : q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="flex items-center gap-2 border-t-2 border-[#E6CEAE] bg-[#FFFDF8] p-3"
          >
            <input
              className="input-soft !rounded-full !py-2 !text-xs"
              placeholder='Tanya riset atau ketik "uji: ulasan…"'
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="btn-ink !h-9 !w-9 shrink-0 !p-0"
              aria-label="Kirim pesan"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
