import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Sparkles, RotateCcw, ArrowRight } from 'lucide-react'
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

function buildReply(rawText, summary) {
  const q = rawText.toLowerCase().trim()
  const P = summary.paper
  const D = summary.dataset
  const ev = P.evaluation
  const NB = ev.naive_bayes
  const KNN = ev.knn
  const M = P.mcnemar
  const g = P.gridsearch

  // 1. Greeting
  if (/^(halo|hai|hi|hello|pagi|siang|sore|malam|permisi|paimon)\b/.test(q) && q.length < 30) {
    return {
      text: 'Halo Traveler! ✦ Aku Paimon, asisten riset analisis sentimen Genshin Impact. Kamu bisa tanya apa saja tentang hasil Naive Bayes vs KNN, Uji McNemar, dataset, preprocessing, atau ketik "uji: <ulasan>" untuk langsung tes sentimen!',
      action: { label: 'Buka Uji Sentimen Live', page: 'playground' },
    }
  }

  // 2. Peneliti / Authors
  if (/(peneliti|penulis|author|siapa|kelompok|tim|kampus|universitas|teknokrat|afiliasi)/.test(q)) {
    return {
      text: `Penelitian "${P.meta.title}" disusun oleh:\n• ${P.meta.authors.join('\n• ')}\n\nAfiliasi: ${P.meta.institution}.`,
    }
  }

  // 3. Uji McNemar / Signifikansi
  if (/(mcnemar|signifikan|hipotesis|p-value|pvalue|statistik)/.test(q)) {
    return {
      text: `Hasil Uji McNemar Exact (α = 0,05) pada ${num(ev.n_test)} data uji:\n• NB Benar & KNN Salah (b): ${M.nb_right_knn_wrong} ulasan\n• NB Salah & KNN Benar (c): ${M.nb_wrong_knn_right} ulasan\n• p-value: ${M.p_value_text} (${M.p_value_rounded})\n\nKesimpulan: H₀ ditolak — keunggulan Multinomial Naive Bayes atas KNN terbukti signifikan secara statistik!`,
      action: { label: 'Lihat Grafik McNemar', page: 'compare' },
    }
  }

  // 4. Confusion Matrix
  if (/(confusion|matriks|matrix|tn|fp|fn|tp|false negative|false positive)/.test(q)) {
    const cnb = NB.confusion_matrix
    const cknn = KNN.confusion_matrix
    return {
      text: `Confusion Matrix (n = ${num(ev.n_test)}):\n• Naive Bayes: TN=${cnb.tn}, FP=${cnb.fp}, FN=${cnb.fn}, TP=${cnb.tp} (Benar: ${cnb.tn + cnb.tp})\n• KNN (K=9): TN=${cknn.tn}, FP=${cknn.fp}, FN=${cknn.fn}, TP=${cknn.tp} (Benar: ${cknn.tn + cknn.tp})\n\nNB + SMOTE berhasil menekan False Negative dari 235 (KNN) menjadi 132 sehingga Recall kelas positif naik dari 0,61 ke 0,78.`,
      action: { label: 'Buka Confusion Matrix', page: 'compare' },
    }
  }

  // 5. Waktu / Kecepatan / Efisiensi
  if (/(waktu|cepat|kecepatan|durasi|detik|komputasi|inferensi|efisien)/.test(q)) {
    return {
      text: `Perbandingan efisiensi komputasi:\n• Training: NB ${num(NB.train_sec, 4)} dtk vs KNN ${num(KNN.train_sec, 4)} dtk\n• Prediksi (1.595 uji): NB ${num(NB.predict_sec, 4)} dtk vs KNN ${num(KNN.predict_sec, 4)} dtk\n\nNaive Bayes ~7,55× lebih cepat saat prediksi karena hanya menghitung probabilitas posterior, sedangkan KNN menghitung jarak kosinus ke seluruh 6.378 vektor latih.`,
      action: { label: 'Lihat Efisiensi di Komparasi', page: 'compare' },
    }
  }

  // 6. Error Analysis / 195 galat
  if (/(galat|error|salah|195|sarkas|campuran)/.test(q)) {
    return {
      text: `Terdapat ${P.error_analysis.both_wrong} ulasan uji (12,2%) yang salah diprediksi oleh kedua model (NB & KNN). Penyebab utamanya:\n1. Sentimen campuran (memuji grafik/musik sekaligus mengeluhkan gacha/storage)\n2. Sarkasme & kontradiksi antara teks dengan skor bintang\n3. Cakupan negasi kompleks di luar bigram TF-IDF.`,
      action: { label: 'Inspeksi 195 Galat', page: 'explorer' },
    }
  }

  // 7. IndoRoBERTa / Pelabelan / Validasi / Kappa / Lexicon
  if (/(roberta|indoroberta|label|pelabelan|kappa|validasi|lexicon|inset|netral|290)/.test(q)) {
    const v0 = P.validation.methods[0]
    const v1 = P.validation.methods[1]
    return {
      text: `Pelabelan otomatis menggunakan ${P.labeling.model} menghasilkan:\n• Negatif: ${num(P.labeling.negatif)} (62,0%)\n• Positif: ${num(P.labeling.positif)} (38,0%)\n• Netral dialihkan: ${P.labeling.neutral_redirected} ulasan (${P.labeling.rule})\n\nValidasi terhadap 7.324 ulasan rating ekstrem:\n• IndoRoBERTa: ${pct(v0.agreement, 3)} (κ = ${num(v0.kappa, 3)} — moderat)\n• Lexicon InSet: ${pct(v1.agreement, 3)} (κ = ${num(v1.kappa, 3)})`,
      action: { label: 'Buka Validasi di EDA', page: 'eda' },
    }
  }

  // 8. Dataset / Jumlah data / Split / Scraping
  if (/(dataset|data|jumlah|ulasan|scrap|split|latih|uji|funnel|7973|7\.973|20000|20\.000)/.test(q)) {
    return {
      text: `Alur penyusutan dataset ulasan Genshin Impact (Google Play Store):\n1. Scraping mentah: 20.000 ulasan\n2. Deduplikasi: 17.084 ulasan\n3. Filter > 10 kata: 7.976 ulasan\n4. Korpus bersih final: ${num(D.rows)} ulasan\n\nPembagian Stratified 80:20:\n• Data Latih: ${num(P.split.train)} ulasan\n• Data Uji: ${num(P.split.test)} ulasan (989 negatif, 606 positif).`,
      action: { label: 'Jelajahi Korpus 7.973 Ulasan', page: 'explorer' },
    }
  }

  // 9. Preprocessing / Negasi / Stopword / Sastrawi / Slang
  if (/(preprocess|negasi|neg_|sastrawi|stem|stopword|slang|token|nya|aja|kalau)/.test(q)) {
    return {
      text: `Pipeline preprocessing terdiri dari 10 tahap riset, termasuk:\n• Case folding & regex cleaning\n• Normalisasi kamus slang gamer Indonesia (bgt → banget, ngelag → lag, rungkad → rugi)\n• Stopword removal Sastrawi dengan retensi kata negasi\n• Stemming Sastrawi & pengikatan negasi (tidak bagus → neg_bagus)\n\nCatatan EDA: kata informal seperti "nya", "aja", "kalau" masih lolos dari stopword baku Sastrawi.`,
      action: { label: 'Lihat 10 Tahap Metodologi', page: 'method' },
    }
  }

  // 10. Hyperparameter / GridSearch / SMOTE / TF-IDF
  if (/(hyperparameter|gridsearch|smote|alpha|k=9|k = 9|cosine|tfidf|tf-idf|ngram|n-gram|parameter)/.test(q)) {
    return {
      text: `Hyperparameter terbaik hasil GridSearchCV 5-Fold (scoring F1-Macro):\n• Naive Bayes: TF-IDF ngram ${g.naive_bayes.ngram}, SMOTE=${g.naive_bayes.smote}, α=${num(g.naive_bayes.alpha, 1)} (CV F1=${num(g.naive_bayes.cv_f1, 4)})\n• KNN: TF-IDF ngram ${g.knn.ngram}, SMOTE=${g.knn.smote}, K=${g.knn.k}, weights=${g.knn.weights}, metric=${g.knn.metric} (CV F1=${num(g.knn.cv_f1, 4)}).`,
      action: { label: 'Lihat Tabel GridSearchCV', page: 'method' },
    }
  }

  // 11. Model mana yang lebih baik / Komparasi / Akurasi / F1
  if (/(baik|unggul|menang|banding|komparasi|akurasi|accuracy|f1|recall|precision|naive bayes|knn|hasil|kesimpulan)/.test(q)) {
    return {
      text: `Multinomial Naive Bayes unggul signifikan atas KNN pada seluruh metrik utama (n = ${num(ev.n_test)}):\n• Accuracy: NB ${pct(NB.accuracy)} vs KNN ${pct(KNN.accuracy)} (+5,77 pp)\n• F1-Macro: NB ${pct(NB.f1_macro)} vs KNN ${pct(KNN.f1_macro)} (+7,12 pp)\n• Recall Positif: NB 0,78 vs KNN 0,61\n• Prediksi ~7,55× lebih cepat & signifikan (McNemar p < 0,001).`,
      action: { label: 'Buka Halaman Komparasi', page: 'compare' },
    }
  }

  // 12. Top words / Kata sering muncul / Skip dialog / Gacha
  if (/(kata|word|populer|sering|skip|gacha|keluhan|top 15)/.test(q)) {
    return {
      text: `Temuan Top 15 kata di korpus ulasan:\n• Ulasan Positif didominasi pujian pada "bagus", "seru", "grafik", "cerita", dan "karakter".\n• Ulasan Negatif banyak menyoroti "skip" (fitur skip dialog), "gacha", "update", "lag", dan ukuran memori.\nKamu bisa menyembunyikan stopword informal secara interaktif di halaman EDA!`,
      action: { label: 'Buka Grafik Top 15 Kata', page: 'eda' },
    }
  }

  // Fallback
  return {
    text: 'Hmm, Paimon bisa menjawab pertanyaan tentang:\n• Perbandingan Naive Bayes vs KNN & Akurasi\n• Uji McNemar, Confusion Matrix, & Efisiensi Waktu\n• Dataset (7.973 ulasan), IndoRoBERTa, & 195 Galat\n• Preprocessing, SMOTE, & GridSearchCV\n\nAtau ketik "uji: <teks ulasan>" untuk langsung menganalisis sentimen ulasan secara live!',
    action: { label: 'Coba Uji Sentimen Live', page: 'playground' },
  }
}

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
  const listRef = useRef(null)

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
      {/* Floating Chibi Paimon Launcher Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border-[3px] border-[#B58863] bg-gradient-to-b from-[#FCE489] to-[#ECC44E] p-1.5 pr-4 text-[#5B381B] shadow-[0_6px_0_#C99635,0_14px_28px_rgba(107,68,38,0.28)] transition-all hover:-translate-y-0.5 hover:brightness-105"
          aria-label="Buka Chatbot Paimon"
        >
          <img
            src={assetUrl('images/char-guide.jpg')}
            alt="Paimon Chatbot"
            className="h-11 w-11 rounded-full border-2 border-white object-cover"
          />
          <div className="text-left leading-tight">
            <p className="font-genshin text-xs font-bold">Tanya Paimon</p>
            <p className="text-[10px] font-semibold text-[#7A4B1B]">Chatbot AI Riset ✦</p>
          </div>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[#C86D2D] text-white">
            <MessageCircle size={13} />
          </span>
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
                  src={assetUrl('images/char-guide.jpg')}
                  alt="Paimon"
                  className="h-10 w-10 rounded-full border-2 border-[#D9A73E] bg-white object-cover"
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
