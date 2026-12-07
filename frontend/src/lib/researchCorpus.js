// AUTO-GENERATED: paragraf Artikel JDMSI + 35 cell Sentimen_Genshin_NB_vs_KNN.ipynb untuk RAG Paimon AI.

export const ARTICLE_PASSAGES = [
 {
  "page": 1,
  "section": "Header & Identitas Naskah",
  "text": "Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact Hadi Priono1), Muhammad Ba'asith Zaurdhan2), Ukhvi Khilwa Salma3), Noni Fifit Wardani4) 1,2,3,4Program Studi Informatika, Fakultas Teknik dan Ilmu Komputer, Universitas Teknokrat Indonesia 1,2,3,4Jalan Zainal Abidin Pagar Alam No. 9–11, Kecamatan Labuhan Ratu, Kota Bandar Lampung, Provinsi Lampung Email: 1hadi_priono@teknokrat.ac.id, 2muhammad_ba'asith_zaurdhan@teknokrat.ac.id, 3ukhvi_khilwa_salma@teknokrat.ac.id, 4noni_fifit_wardani@teknokrat.ac.id"
 },
 {
  "page": 1,
  "section": "Abstract",
  "text": "Online games encourage players to share opinions and experiences through digital platforms, including Google Play Store. This study analyzes sentiment in Genshin Impact player reviews and compares Multinomial Naive Bayes and K-Nearest Neighbor (KNN). A total of 7,973 Indonesian-language reviews were obtained through scraping and text preprocessing. Sentiment labels were generated using the w11wo/indonesian- roberta-base-sentiment-classifier model, while user ratings and the InSet lexicon were used as validation references. Text was represented using TF-IDF with unigram and bigram features. The data were split into training and testing sets at a ratio of 80:20, and model parameters were optimized using five-fold GridSearchCV. On the 1,595- review test set, Naive Bayes achieved 82.45% accuracy and an 81.46% macro F1- score, whereas KNN achieved 76.68% accuracy and a 74.34% macro F1-score. The exact McNemar test indicated a statistically significant difference between the models (p < 0.001). These results show that Naive Bayes performed better than KNN for the sentiment classification task in this dataset."
 },
 {
  "page": 1,
  "section": "Abstract",
  "text": "Keyword: sentiment analysis, Genshin Impact, Naive Bayes, KNN, TF-IDF"
 },
 {
  "page": 2,
  "section": "Abstrak",
  "text": "Perkembangan game online mendorong pemain menyampaikan pendapat dan pengalaman melalui platform digital, salah satunya Google Play Store. Penelitian ini menganalisis sentimen pemain game Genshin Impact serta membandingkan algoritma Multinomial Naive Bayes dan K-Nearest Neighbor (KNN). Data penelitian terdiri atas 7.973 ulasan berbahasa Indonesia yang diperoleh melalui scraping dan preprocessing teks. Pelabelan sentimen dilakukan menggunakan model w11wo/indonesian-roberta- base-sentiment-classifier, sedangkan rating pengguna dan lexicon InSet digunakan sebagai pembanding validasi. Teks direpresentasikan menggunakan TF-IDF dengan fitur unigram dan bigram. Data dibagi menjadi data latih dan data uji dengan rasio 80:20, sedangkan optimasi parameter dilakukan menggunakan GridSearchCV dengan validasi silang lima fold. Pada 1.595 data uji, Naive Bayes memperoleh akurasi 82,45% dan F1-score macro 81,46%, sedangkan KNN memperoleh akurasi 76,68% dan F1- score macro 74,34%. Uji McNemar exact menunjukkan perbedaan yang signifikan secara statistik antara kedua model (p < 0,001). Hasil tersebut menunjukkan bahwa Naive Bayes memiliki performa lebih baik dibandingkan KNN pada tugas klasifikasi sentimen dalam dataset ini."
 },
 {
  "page": 2,
  "section": "Abstrak",
  "text": "Kata Kunci: analisis sentimen, Genshin Impact, Naive Bayes, KNN, TF-IDF"
 },
 {
  "page": 2,
  "section": "1. PENDAHULUAN",
  "text": "Perkembangan teknologi informasi dan komunikasi memberikan pengaruh besar terhadap industri permainan digital atau game online. Game tidak hanya digunakan sebagai sarana hiburan, tetapi juga menjadi bagian dari aktivitas sosial masyarakat. Salah satu game online yang memiliki komunitas pemain aktif adalah Genshin Impact, permainan bergenre action role-playing game (RPG) yang dikembangkan oleh HoYoverse. Para pemain menyampaikan tanggapan melalui ulasan pada Google Play Store, yang memuat pendapat mengenai kualitas grafik, karakter, gameplay, cerita, sistem gacha, pembaruan, performa permainan, dan permasalahan teknis [1], [2]."
 },
 {
  "page": 2,
  "section": "1. PENDAHULUAN",
  "text": "Banyaknya ulasan tersebut dapat dimanfaatkan untuk mengetahui kecenderungan tanggapan pemain. Namun, jumlah ulasan yang besar membuat analisis secara manual membutuhkan waktu dan tenaga. Analisis sentimen dapat digunakan untuk mengelompokkan opini berbentuk teks ke dalam kategori tertentu. Pada penelitian ini, kategori yang digunakan dibatasi menjadi sentimen positif dan negatif. Klasifikasi dilakukan menggunakan algoritma Naive Bayes dan K-Nearest Neighbor (KNN). Naive Bayes menentukan kelas berdasarkan probabilitas fitur dengan prinsip Teorema Bayes, sedangkan KNN menentukan kelas berdasarkan kedekatan data terhadap sejumlah tetangga terdekat. Sebelum klasifikasi, teks diubah menjadi representasi numerik menggunakan Term Frequency-Inverse Document Frequency (TF- IDF) [3], [4]. Untuk teks berbahasa Indonesia, tahap persiapan juga mencakup normalisasi kata tidak baku, stopword removal, stemming, dan penanganan negasi [5], [6]."
 },
 {
  "page": 2,
  "section": "1. PENDAHULUAN",
  "text": "Beberapa penelitian terdahulu telah mengkaji analisis sentimen ulasan aplikasi dan game pada Google Play Store maupun media sosial menggunakan algoritma machine learning seperti Naive Bayes dan KNN [7]–[16], serta model bahasa berbasis Transformer seperti BERT, IndoBERT, dan IndoRoBERTa [17]–[19]. Sebagian besar studi tersebut masih menggunakan rating bintang atau pendekatan leksikon sederhana sebagai target sentimen yang rentan terhadap ketidaksesuaian antara skor dan isi ulasan."
 },
 {
  "page": 3,
  "section": "1. PENDAHULUAN",
  "text": "Selain itu, integrasi pelabelan berbasis IndoRoBERTa yang divalidasi dengan Cohen’s Kappa, penyeimbangan kelas SMOTE di dalam pipeline validasi silang, serta pengujian signifikansi statistik seperti uji McNemar pada ulasan game berbahasa Indonesia masih terbatas. Oleh karena itu, penelitian ini menggunakan model IndoRoBERTa sebagai sumber label utama yang divalidasi terhadap rating dan leksikon InSet, serta membandingkan kinerja Naive Bayes dan KNN secara terukur melalui GridSearchCV dan uji McNemar."
 },
 {
  "page": 3,
  "section": "1. PENDAHULUAN",
  "text": "Permasalahan penelitian berfokus pada bagaimana ulasan pemain Genshin Impact diproses dan diberi label, bagaimana penerapan Naive Bayes dan KNN pada klasifikasi sentimen, serta bagaimana perbandingan performa kedua algoritma berdasarkan accuracy, precision, recall, dan F1-score. Penelitian ini bertujuan mengolah ulasan pemain, menerapkan kedua algoritma, dan menentukan model dengan performa lebih baik berdasarkan pengujian pada data uji yang sama."
 },
 {
  "page": 3,
  "section": "2. METODE PENELITIAN",
  "text": "Penelitian ini merupakan penelitian kuantitatif dengan pendekatan komparatif. Alur penelitian disusun berdasarkan tahapan yang diterapkan dalam notebook Python, mulai dari akuisisi data, pembersihan, preprocessing, pelabelan, eksplorasi data, pembagian dataset, pembobotan TF-IDF, optimasi parameter, klasifikasi, hingga evaluasi dan pengujian signifikansi."
 },
 {
  "page": 3,
  "section": "2. METODE PENELITIAN",
  "text": "Gambar 1. Alur penelitian analisis sentimen pemain Genshin Impact"
 },
 {
  "page": 3,
  "section": "2.1 Akuisisi Data",
  "text": "Data penelitian diperoleh dari ulasan aplikasi Genshin Impact pada Google Play Store (https://play.google.com/store/apps/details?id=com.miHoYo.GenshinImpact) menggunakan pustaka google-play-scraper dengan lingkungan komputasi Python/Jupyter Notebook. Identitas aplikasi yang digunakan adalah com.miHoYo.GenshinImpact. Pengambilan data diatur menggunakan bahasa Indonesia (id), negara Indonesia (id), dan pengurutan ulasan berdasarkan waktu terbaru. Program menargetkan 15.000 ulasan yang memenuhi filter dengan batas maksimal pengambilan 20.000 ulasan mentah. Atribut data yang dikumpulkan disajikan pada Tabel 1."
 },
 {
  "page": 4,
  "section": "2.1 Akuisisi Data",
  "text": "Tabel 1. Atribut data ulasan Google Play Store"
 },
 {
  "page": 4,
  "section": "2.1 Akuisisi Data",
  "text": "Atribut Keterangan reviewId Identitas ulasan userName Nama tampilan pengguna at Waktu ulasan diberikan content Isi ulasan pemain score Rating yang diberikan pemain"
 },
 {
  "page": 4,
  "section": "2.2 Pembersihan dan Preprocessing Teks",
  "text": "Data mentah terlebih dahulu dibersihkan dengan menghapus data tanpa isi dan duplikat berdasarkan konten ulasan. Preprocessing dilakukan untuk menyeragamkan teks sebelum digunakan sebagai masukan model. Tahapan yang diterapkan meliputi: a. Case folding, yaitu mengubah seluruh huruf menjadi huruf kecil. b. Cleaning, yaitu menghapus URL, angka, simbol, dan karakter yang tidak diperlukan serta mengurangi karakter berulang."
 },
 {
  "page": 4,
  "section": "2.2 Pembersihan dan Preprocessing Teks",
  "text": "c. Tokenizing, yaitu memisahkan teks menjadi token atau kata. d. Normalisasi kata tidak baku menggunakan kamus penggantian kata, misalnya “gak” menjadi “tidak” dan “bgt” menjadi “banget”. e. Stopword removal menggunakan daftar stopword Sastrawi dengan mengecualikan kata negasi agar tidak menghilangkan makna kalimat. f. Stemming menggunakan pustaka Sastrawi (https://github.com/har07/PySastrawi) untuk mengubah kata berimbuhan menjadi kata dasar."
 },
 {
  "page": 4,
  "section": "2.2 Pembersihan dan Preprocessing Teks",
  "text": "g. Penanganan negasi dengan menggabungkan kata negasi dan kata sesudahnya, misalnya “tidak bagus” menjadi “neg_bagus”. Setelah preprocessing, dua ulasan dihapus karena tidak memiliki token yang tersisa dan satu ulasan dihapus karena menjadi duplikat setelah normalisasi. Dengan demikian, dataset akhir berjumlah 7.973 ulasan."
 },
 {
  "page": 4,
  "section": "2.3 Pelabelan dan Validasi Sentimen",
  "text": "Pelabelan utama dilakukan menggunakan model w11wo/indonesian-roberta-base- sentiment-classifier yang diakses melalui Hugging Face (https://huggingface.co/w11wo/indonesian-roberta-base-sentiment-classifier) [6], [20]. Model menghasilkan probabilitas untuk tiga kategori awal, yaitu positif, negatif, dan netral. Untuk memperoleh klasifikasi biner, probabilitas positif dibandingkan dengan probabilitas negatif. Ulasan diberi label positif apabila probabilitas positif lebih besar atau sama dengan probabilitas negatif; selain itu, ulasan diberi label negatif. Dengan mekanisme ini, kecenderungan netral dialihkan ke kelas dengan probabilitas positif atau negatif yang lebih tinggi sehingga seluruh data tetap memiliki salah satu dari dua label."
 },
 {
  "page": 4,
  "section": "2.3 Pelabelan dan Validasi Sentimen",
  "text": "Validasi label dilakukan dengan membandingkan label IndoRoBERTa dan label InSet Indonesian Sentiment Lexicon (https://github.com/fajri91/InSet) [21] terhadap rating pengguna. Rating 4–5 diperlakukan sebagai positif, rating 1–2 sebagai negatif, sedangkan rating 3 dikeluarkan dari proses perbandingan validasi. Kesepakatan dihitung menggunakan persentase kesamaan label dan Cohen’s Kappa. Rating tidak digunakan sebagai target klasifikasi."
 },
 {
  "page": 5,
  "section": "2.4 Representasi Fitur dan Pembagian Data",
  "text": "Data berlabel dibagi menggunakan train_test_split dengan rasio 80:20, random_state 42, dan stratifikasi berdasarkan label. Pembagian menghasilkan 6.378 data latih dan 1.595 data uji. Representasi teks dilakukan menggunakan TF-IDF dengan min_df = 2 [3], [4]. Dua konfigurasi n-gram diuji, yaitu unigram (1,1) dan kombinasi unigram- bigram (1,2). TF-IDF ditempatkan di dalam pipeline agar pembentukan fitur hanya dipelajari dari data latih pada setiap fold validasi silang."
 },
 {
  "page": 5,
  "section": "2.5 Pemodelan dan Optimasi Parameter",
  "text": "Dua algoritma yang dibandingkan adalah Multinomial Naive Bayes dan K-Nearest Neighbor. Optimasi parameter menggunakan GridSearchCV dengan Stratified K-Fold sebanyak lima fold dan F1-score macro sebagai metrik pencarian. Pada Naive Bayes, parameter yang diuji meliputi alpha 0,01; 0,1; 0,5; dan 1,0, konfigurasi n-gram, serta penggunaan SMOTE atau tanpa SMOTE. Pada KNN, parameter yang diuji meliputi jumlah tetangga K = 3, 5, 7, dan 9; bobot uniform atau distance; konfigurasi n-gram; serta penggunaan SMOTE atau tanpa SMOTE. Pada KNN, pengukuran kemiripan menggunakan cosine distance dengan algoritma brute force, sesuai konfigurasi pipeline pada notebook. SMOTE merupakan teknik oversampling untuk menangani ketidakseimbangan kelas dengan membentuk sampel sintetis pada kelas minoritas [16], [22]."
 },
 {
  "page": 5,
  "section": "2.6 Evaluasi Model",
  "text": "Model terbaik dari proses optimasi dievaluasi pada data uji yang sama menggunakan accuracy, precision macro, recall macro, dan F1-score macro. Confusion matrix digunakan untuk melihat jumlah prediksi benar dan salah pada setiap kelas. Perbedaan kinerja model selanjutnya diuji menggunakan McNemar exact test berbasis pasangan prediksi benar dan salah pada data uji yang sama. Tingkat signifikansi yang digunakan adalah 0,05."
 },
 {
  "page": 5,
  "section": "3.1 Hasil Akuisisi Data dan Preprocessing",
  "text": "Scraping menghasilkan 20.000 ulasan mentah yang kemudian disaring. Setelah penghapusan ulasan kosong dan duplikat berdasarkan isi, tersisa 17.084 ulasan. Filter jumlah kata lebih dari 10 menghasilkan 7.976 ulasan. Pada preprocessing, dua data dihapus karena tidak memiliki token tersisa dan satu data dihapus karena duplikat setelah normalisasi, sehingga diperoleh 7.973 ulasan akhir. Ringkasan tahapan seleksi data disajikan pada Tabel 2."
 },
 {
  "page": 5,
  "section": "3.1 Hasil Akuisisi Data dan Preprocessing",
  "text": "Tabel 2. Jumlah data pada setiap tahapan pengolahan"
 },
 {
  "page": 5,
  "section": "3.1 Hasil Akuisisi Data dan Preprocessing",
  "text": "Tahapan Jumlah data Ulasan mentah setelah penghapusan duplikat 17.084 Ulasan setelah filter lebih dari 10 kata 7.976 Data setelah preprocessing 7.973 Hasil preprocessing menunjukkan bahwa kata tidak baku dinormalisasi, kata umum yang tidak informatif dihilangkan, dan kata negasi tetap dipertahankan. Hasil teks kemudian disusun ke dalam dua bentuk, yaitu teks bersih dan teks model yang telah menerapkan penggabungan negasi. Penghapusan duplikat setelah preprocessing dilakukan untuk mengurangi kemungkinan teks hasil normalisasi yang identik tersebar pada data latih dan data uji."
 },
 {
  "page": 6,
  "section": "3.2 Distribusi dan Validasi Label Sentimen",
  "text": "Pelabelan IndoRoBERTa pada 7.973 ulasan menghasilkan 4.945 ulasan negatif (62%) dan 3.028 ulasan positif (38%). Distribusi tersebut menunjukkan bahwa ulasan negatif lebih banyak dalam dataset yang dianalisis. Temuan ini merupakan distribusi label pada data penelitian, bukan pengukuran langsung tingkat kepuasan seluruh pemain Genshin Impact."
 },
 {
  "page": 6,
  "section": "3.2 Distribusi dan Validasi Label Sentimen",
  "text": "Gambar 2. Distribusi label sentimen dan panjang ulasan pada dataset"
 },
 {
  "page": 6,
  "section": "3.2 Distribusi dan Validasi Label Sentimen",
  "text": "Validasi dilakukan terhadap 7.324 ulasan yang memiliki rating 1–2 atau 4–5; rating 3 tidak disertakan. IndoRoBERTa mencapai kesepakatan 75,874% dengan rating dan Cohen’s Kappa sebesar 0,528, sedangkan lexicon InSet [21] memperoleh kesepakatan 64,678% dan Cohen’s Kappa 0,307. Berdasarkan hasil tersebut, IndoRoBERTa digunakan sebagai sumber label utama. Hasil perbandingan disajikan pada Tabel 3."
 },
 {
  "page": 6,
  "section": "3.2 Distribusi dan Validasi Label Sentimen",
  "text": "Tabel 3. Hasil validasi label terhadap rating pengguna"
 },
 {
  "page": 6,
  "section": "3.2 Distribusi dan Validasi Label Sentimen",
  "text": "Metode pelabelan Data validasi Kesepakatan dengan rating Cohen’s Kappa Lexicon InSet 7.324 64,678% 0,307 IndoRoBERTa 7.324 75,874% 0,528"
 },
 {
  "page": 7,
  "section": "3.3 Hasil Exploratory Data Analysis",
  "text": "Analisis frekuensi kata dilakukan untuk melihat istilah yang sering muncul pada setiap kategori sentimen. Pada ulasan positif, kata yang paling sering muncul antara lain “game”, “nya”, “bagus”, “tidak”, dan “main”. Pada ulasan negatif, kata yang sering muncul antara lain “tidak”, “game”, “nya”, “main”, dan “skip”. Sepuluh kata dengan frekuensi tertinggi pada masing-masing kelas disajikan pada Tabel 4. Kemunculan kata informal seperti “nya”, “aja”, dan “kalau” pada sepuluh besar frekuensi kata menunjukkan bahwa sebagian variasi bahasa tidak baku khas ulasan game masih lolos dari daftar stopword standar Sastrawi, sehingga dapat menjadi bahan pertimbangan pengembangan daftar custom stopword pada penelitian selanjutnya."
 },
 {
  "page": 7,
  "section": "3.3 Hasil Exploratory Data Analysis",
  "text": "Tabel 4. Sepuluh kata dengan frekuensi tertinggi pada setiap label"
 },
 {
  "page": 7,
  "section": "3.3 Hasil Exploratory Data Analysis",
  "text": "No. Sentimen positif Frekuensi Sentimen negatif Frekuensi game 2.516 tidak 3.484 nya 1.997 game 2.679 bagus 1.693 nya 2.256 tidak 1.121 main 1.427 main 1.022 skip 1.100 banget 850 kalau 999 karakter 660 buat 988 seru 630 banget 940 buat 602 aja 916 sangat 600 lama 911"
 },
 {
  "page": 7,
  "section": "3.4 Hasil Optimasi Hyperparameter",
  "text": "Proses GridSearchCV menggunakan lima fold menghasilkan konfigurasi terbaik yang berbeda pada kedua algoritma. Naive Bayes menggunakan n-gram (1,2), SMOTE, dan alpha 0,5, dengan nilai CV F1-score macro 0,8263 (simpangan baku 0,0055). KNN menggunakan n-gram (1,2), tanpa SMOTE, jumlah tetangga 9, dan bobot distance, dengan nilai CV F1-score macro 0,7707 (simpangan baku 0,0092). Hasil tersebut ditampilkan pada Tabel 5."
 },
 {
  "page": 8,
  "section": "3.4 Hasil Optimasi Hyperparameter",
  "text": "Tabel 5. Parameter terbaik hasil GridSearchCV"
 },
 {
  "page": 8,
  "section": "3.4 Hasil Optimasi Hyperparameter",
  "text": "Parameter Naive Bayes KNN N-gram (1,2) (1,2) SMOTE Digunakan Tidak digunakan Alpha 0,5 - Jumlah tetangga (K) - Bobot - Distance CV F1-score macro (mean) 0,8263 0,7707 CV F1-score macro (std) 0,0055 0,0092"
 },
 {
  "page": 8,
  "section": "3.5 Hasil Evaluasi pada Data Uji",
  "text": "Pengujian dilakukan pada 1.595 ulasan yang tidak digunakan dalam pelatihan. Naive Bayes memperoleh accuracy 82,45%, precision macro 81,32%, recall macro 81,63%, dan F1-score macro 81,46%. KNN memperoleh accuracy 76,68%, precision macro 75,71%, recall macro 73,68%, dan F1-score macro 74,34%. Rangkuman hasil evaluasi ditampilkan pada Tabel 6 dan visualisasi perbandingan ditampilkan pada Gambar 3."
 },
 {
  "page": 8,
  "section": "3.5 Hasil Evaluasi pada Data Uji",
  "text": "Tabel 6. Perbandingan hasil evaluasi Naive Bayes dan KNN"
 },
 {
  "page": 8,
  "section": "3.5 Hasil Evaluasi pada Data Uji",
  "text": "Metrik evaluasi Naive Bayes KNN Accuracy 82,45% 76,68% Precision macro 81,32% 75,71% Recall macro 81,63% 73,68% F1-score macro 81,46% 74,34%"
 },
 {
  "page": 8,
  "section": "3.5 Hasil Evaluasi pada Data Uji",
  "text": "Gambar 3. Perbandingan metrik evaluasi Naive Bayes dan KNN pada data uji"
 },
 {
  "page": 9,
  "section": "3.5 Hasil Evaluasi pada Data Uji",
  "text": "Naive Bayes unggul pada seluruh metrik utama. Selisih accuracy kedua model sebesar 5,77 poin persentase, sedangkan selisih F1-score macro sebesar 7,12 poin persentase. Naive Bayes juga memiliki waktu prediksi lebih singkat, yaitu 0,0705 detik dibandingkan 0,5324 detik pada KNN. Sebaliknya, waktu training Naive Bayes pada eksperimen ini lebih tinggi daripada KNN, yaitu 0,7172 detik dibandingkan 0,3791 detik."
 },
 {
  "page": 9,
  "section": "3.6 Confusion Matrix",
  "text": "Confusion matrix memperlihatkan jumlah prediksi pada masing-masing kelas aktual dan kelas hasil prediksi. Berdasarkan keluaran visual notebook, Naive Bayes menghasilkan 841 prediksi negatif yang benar, 148 ulasan negatif yang diprediksi positif, 132 ulasan positif yang diprediksi negatif, dan 474 prediksi positif yang benar. KNN menghasilkan 852 prediksi negatif yang benar, 137 ulasan negatif yang diprediksi positif, 235 ulasan positif yang diprediksi negatif, dan 371 prediksi positif yang benar."
 },
 {
  "page": 9,
  "section": "3.6 Confusion Matrix",
  "text": "Visualisasi kedua confusion matrix ditampilkan pada Gambar 4."
 },
 {
  "page": 9,
  "section": "3.6 Confusion Matrix",
  "text": "Gambar 4. Confusion matrix Naive Bayes dan KNN (aktual pada sumbu vertikal, prediksi pada"
 },
 {
  "page": 9,
  "section": "3.6 Confusion Matrix",
  "text": "sumbu horizontal) KNN memiliki jumlah prediksi benar lebih tinggi pada kelas negatif, sedangkan Naive Bayes lebih baik dalam mengenali kelas positif. Nilai recall kelas positif Naive Bayes sebesar 0,78 lebih tinggi dibandingkan KNN sebesar 0,61. Hasil tersebut menunjukkan bahwa Naive Bayes lebih mampu menjaga keseimbangan pengenalan kedua kategori sentimen pada dataset ini."
 },
 {
  "page": 9,
  "section": "3.7 Uji McNemar dan Analisis Kesalahan",
  "text": "Uji McNemar exact membandingkan pasangan hasil prediksi kedua model pada data uji yang sama. Hasil notebook menunjukkan 177 ulasan diprediksi benar oleh Naive Bayes tetapi salah oleh KNN, sedangkan 85 ulasan diprediksi salah oleh Naive Bayes tetapi benar oleh KNN. Nilai p-value ditampilkan sebagai 0,0000 setelah pembulatan empat desimal pada notebook; karena itu, pelaporan yang lebih tepat adalah p < 0,001. Nilai tersebut lebih kecil daripada tingkat signifikansi 0,05 sehingga terdapat perbedaan kinerja yang signifikan secara statistik antara kedua algoritma."
 },
 {
  "page": 10,
  "section": "3.7 Uji McNemar dan Analisis Kesalahan",
  "text": "Tabel 7. Ringkasan uji McNemar exact"
 },
 {
  "page": 10,
  "section": "3.7 Uji McNemar dan Analisis Kesalahan",
  "text": "Keterangan Jumlah Naive Bayes benar, KNN salah 177 Naive Bayes salah, KNN benar p-value (pembulatan 4 desimal) 0,0000 Tingkat signifikansi (α) 0,05 Analisis kesalahan juga menemukan 195 ulasan yang salah diklasifikasikan oleh kedua model. Kesalahan dapat berkaitan dengan bahasa tidak baku, singkatan yang maknanya bergantung pada konteks, kalimat yang mengandung sentimen positif dan negatif sekaligus, penggunaan negasi, serta sarkasme. Sebagai contoh, ulasan yang memuji grafik tetapi mengeluhkan performa permainan dapat memiliki sentimen campuran sehingga sulit ditentukan hanya berdasarkan frekuensi kata. Temuan ini menunjukkan bahwa konteks bahasa sehari-hari masih menjadi tantangan dalam klasifikasi sentimen ulasan game."
 },
 {
  "page": 10,
  "section": "4. KESIMPULAN",
  "text": "Penelitian ini mengolah 7.973 ulasan berbahasa Indonesia dari Google Play Store untuk menganalisis sentimen pemain game Genshin Impact serta membandingkan kinerja algoritma Multinomial Naive Bayes dan K-Nearest Neighbor (KNN). Data diperoleh melalui proses scraping sebanyak 20.000 ulasan mentah, kemudian disaring melalui penghapusan ulasan kosong dan duplikat menjadi 17.084 data, seleksi ulasan dengan panjang lebih dari 10 kata menjadi 7.976 data, serta tahap preprocessing yang meliputi case folding, cleaning, tokenizing, normalisasi kata tidak baku, stopword removal dengan mempertahankan kata negasi, stemming menggunakan Sastrawi, dan penggabungan kata negasi hingga menghasilkan 7.973 ulasan akhir. Pelabelan sentimen utama dilakukan menggunakan model IndoRoBERTa yang menghasilkan 4.945 ulasan negatif (62%) dan 3.028 ulasan positif (38%). Distribusi tersebut mencerminkan komposisi label pada dataset penelitian, bukan pengukuran langsung tingkat kepuasan seluruh pemain. Validasi terhadap 7.324 ulasan dengan rating 1–2 dan 4–5 menunjukkan kesepakatan IndoRoBERTa sebesar 75,874% dengan nilai Cohen’s Kappa 0,528, lebih tinggi dibandingkan pendekatan leksikon InSet yang memperoleh kesepakatan 64,678% dan nilai Kappa 0,307, sehingga penggunaan IndoRoBERTa sebagai sumber label utama lebih konsisten dibandingkan leksikon sederhana."
 },
 {
  "page": 11,
  "section": "4. KESIMPULAN",
  "text": "Pada pengujian terhadap 1.595 data uji menggunakan representasi TF-IDF kombinasi unigram-bigram dan optimasi parameter GridSearchCV lima fold, Multinomial Naive Bayes dengan konfigurasi alpha 0,5 dan penyeimbangan data SMOTE memperoleh accuracy 82,45%, precision macro 81,32%, recall macro 81,63%, dan F1-score macro 81,46%. Sementara itu, KNN dengan konfigurasi K = 9, bobot distance, dan tanpa SMOTE memperoleh accuracy 76,68%, precision macro 75,71%, recall macro 73,68%, dan F1-score macro 74,34%. Naive Bayes unggul sebesar 5,77 poin persentase pada accuracy dan 7,12 poin persentase pada F1-score macro, serta memiliki waktu prediksi lebih singkat, yaitu 0,0705 detik dibandingkan 0,5324 detik pada KNN, meskipun waktu training Naive Bayes lebih lama (0,7172 detik dibandingkan 0,3791 detik). Hasil confusion matrix memperlihatkan bahwa KNN sedikit lebih baik dalam mengenali kelas negatif (852 berbanding 841), sedangkan Naive Bayes jauh lebih unggul dalam mengenali kelas positif dengan recall sebesar 0,78 dibandingkan 0,61 pada KNN. Uji signifikansi McNemar exact menghasilkan 177 ulasan benar pada Naive Bayes tetapi salah pada KNN, serta 85 ulasan sebaliknya dengan nilai p < 0,001, yang membuktikan bahwa keunggulan kinerja Naive Bayes signifikan secara statistik pada dataset dan konfigurasi eksperimen ini."
 },
 {
  "page": 11,
  "section": "4. KESIMPULAN",
  "text": "Penelitian ini memiliki keterbatasan pada cakupan data yang hanya berasal dari ulasan berbahasa Indonesia di Google Play Store, pelabelan sentimen secara otomatis, dan klasifikasi dua kelas, sehingga keunggulan model tidak serta-merta dapat digeneralisasi ke seluruh domain. Selain itu, ditemukan 195 ulasan yang salah diprediksi oleh kedua model akibat penggunaan bahasa tidak baku, sarkasme, negasi, serta sentimen campuran. Penelitian berikutnya disarankan memperluas rentang waktu dan sumber platform ulasan, melibatkan anotator manusia untuk memverifikasi sampel label, menyusun daftar custom stopword untuk menyaring kata informal seperti “nya”, “aja”, dan “kalau”, serta memperluas perbandingan dengan algoritma lain seperti Support Vector Machine, Random Forest, atau arsitektur deep learning."
 },
 {
  "page": 11,
  "section": "UCAPAN TERIMA KASIH",
  "text": "Penulis menyampaikan terima kasih kepada pihak-pihak yang telah memberikan arahan, dukungan, dan fasilitas selama pelaksanaan penelitian ini."
 },
 {
  "page": 11,
  "section": "REFERENCES",
  "text": "[1] M. Wankhade, A. C. S. Rao, and C. Kulkarni, “A survey on sentiment analysis methods, applications, and challenges,” Artificial Intelligence Review, vol. 55, no. 7, pp. 5731–5780, Oct. 2022, doi: 10.1007/s10462-022-10144-1. [2] K. L. Tan, C. P. Lee, and K. M. Lim, “A Survey of Sentiment Analysis: Approaches, Datasets, and Future Research,” Applied Sciences, vol. 13, no. 7, p. 4550, Apr. 2023, doi: 10.3390/app13074550."
 },
 {
  "page": 11,
  "section": "REFERENCES",
  "text": "[3] D. E. Cahyani and I. Patasik, “Performance comparison of TF-IDF and Word2Vec models for emotion text classification,” Bulletin of Electrical Engineering and Informatics, vol. 10, no. 5, pp. 2780–2788, Oct. 2021, doi: 10.11591/eei.v10i5.3157. [4] F. Rifaldy, Y. Sibaroni, and S. S. Prasetiyowati, “Effectiveness of Word2Vec and TF-IDF in Sentiment Classification on Online Investment Platforms Using Support Vector Machine,” JIPI (Jurnal Ilmiah Penelitian dan Pembelajaran Informatika), vol. 10, no. 2, pp. 863–874, 2025, doi: 10.29100/jipi.v10i2.6055."
 },
 {
  "page": 11,
  "section": "REFERENCES",
  "text": "[5] I. N. O. Darmayasa, N. A. Sanjaya ER, I. G. A. G. A. Kadyanan, and A. A. I. N. E. Karyawati, “Pengaruh Teknik Penanganan Negasi dalam Analisis Sentimen,” Jurnal Teknologi Informasi dan Ilmu Komputer (JTIIK), vol. 12, no. 2, pp. 275–282, Apr. 2025, doi: 10.25126/jtiik.2025129079. [6] B. Wilie et al., “IndoNLU: Benchmark and resources for evaluating Indonesian natural language understanding,” in Proceedings of the 1st Conference of the Asia-Pacific Chapter of the Association for Computational Linguistics and the 10th International Joint Conference on Natural Language Processing, pp. 843–857, 2020, doi: 10.18653/v1/2020.aacl-main.85."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[7] P. Arsi, P. Subarkah, and B. A. Kusuma, “Analisis Sentimen Game Genshin Impact pada Play Store Menggunakan Naïve Bayes Clasifier,” Jurnal Ilmiah Teknik Mesin, Elektro dan Komputer (JURITEK), vol. 4, no. 2, pp. 9–18, Jul. 2024, doi: 10.51903/juritek.v3i1.1962. [8] I. H. Kusuma and N. Cahyono, “Analisis Sentimen Masyarakat Terhadap Penggunaan E- Commerce Menggunakan Algoritma K-Nearest Neighbor,” Jurnal Informatika: Jurnal Pengembangan IT (JPIT), vol. 8, no. 3, pp. 302–307, 2023, doi: 10.30591/jpit.v8i3.5734."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[9] B. Z. Ramadhan, I. Riza, and I. Maulana, “Analisis Sentimen Ulasan Pada Aplikasi E-Commerce Dengan Menggunakan Algoritma Naïve Bayes,” Journal of Applied Informatics and Computing (JAIC), vol. 6, no. 2, pp. 220–225, 2022, doi: 10.30871/jaic.v6i2.4725. [10] M. Xanderina et al., “Analisis Sentimen Ulasan E-Commerce Shopee Pada Google Play Store Menggunakan Machine Learning,” J-ENSISTEC (Journal of Engineering and Sustainable Technology), vol. 10, no. 2, pp. 990–998, 2024, doi: 10.31949/jensitec.v10i02.9071."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[11] R. S. Nuraini, “Analisis Sentimen Pengguna Aplikasi Agoda Di Google Play Store Menggunakan Algoritma Naiva Bayes,” Journal of Information System Management (JOISM), vol. 7, no. 1, pp. 24–29, 2025, doi: 10.24076/joism.2025v7i1.2066. [12] M. A. Akbar and F. Ariany, “Analisis Sentimen Aplikasi Dana Pada Google Play Store Menggunakan Algoritma Naive Bayes Dan K-Nearest Neighbor,” Building of Informatics, Technology and Science (BITS), vol. 7, no. 4, pp. 2335–2348, Mar. 2026, doi: 10.47065/bits.v7i4.9285."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[13] S. D. Prasetyo, S. S. Hilabi, and F. Nurapriani, “Analisis Sentimen Relokasi Ibukota Nusantara Menggunakan Algoritma Naïve Bayes dan KNN,” Jurnal KomtekInfo, vol. 10, no. 1, pp. 1–7, 2023, doi: 10.35134/komtekinfo.v10i1.330. [14] S. A. S. Mola, D. L. B. Baun, I. O. Nunes, and M. M. A. R. Sani, “Analisis Sentimen Aplikasi Halo BCA di Google Play Store Menggunakan Metode Naive Bayes, Support Vector Machine dan Random Forest,” HOAQ (High Education of Organization Archive Quality): Jurnal Teknologi Informasi, vol. 15, no. 2, pp. 69–79, Dec. 2024, doi: 10.52972/hoaq.vol15no2.p69-79."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[15] K. Miranda and R. R. Suryono, “Analisis Sentimen Pinjaman Online: Studi Komparatif Algoritma Naïve Bayes, Decision Tree, dan KNN,” Edumatic: Jurnal Pendidikan Informatika, vol. 9, no. 2, pp. 372–381, 2025, doi: 10.29408/edumatic.v9i2.30142. [16] L. R. Handoko, A. Faza, M. A. Barata, and A. E. Pajri, “Comparison of the Performance of K- Nearest Neighbor and Naive Bayes Algorithms for Sentiment Analysis of PinjamYuk Application User Reviews Using SMOTE and TF-IDF,” Journal of Applied Informatics and Computing (JAIC), vol. 10, no. 4, pp. 3991–4000, Aug. 2026, doi: 10.30871/jaic.v10i4.13398."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[17] R. Kusnadi, Y. Yusuf, A. Andriantony, R. A. Yaputra, and M. Caintan, “Analisis Sentimen Terhadap Game Genshin Impact Menggunakan Bert,” Rabit: Jurnal Teknologi dan Sistem Informasi Univrab, vol. 6, no. 2, pp. 122–129, 2021, doi: 10.36341/rabit.v6i2.1765. [18] A. R. Aisy and G. Karyono, “Analisis Sentimen Terhadap Ulasan Google Play Store Aplikasi Lazada, Shopee, dan Tokopedia Menggunakan Algoritma IndoBERT,” Building of Informatics, Technology and Science (BITS), vol. 7, no. 3, pp. 2127–2135, Dec. 2025, doi: 10.47065/bits.v7i3.8745."
 },
 {
  "page": 12,
  "section": "REFERENCES",
  "text": "[19] F. M. Apriansyah, T. I. Ramadhan, C. R. Hidayat, and A. K. Wijaya, “Perbandingan IndoBERT dan IndoRoBERTa Untuk Analisis Sentimen Pada Film Dokumenter Dirty Vote,” Jurnal Informatika: Jurnal Pengembangan IT (JPIT), vol. 10, no. 3, pp. 593–605, Jul. 2025, doi: 10.30591/jpit.v10i3.8607. [20] Y. Liu et al., “RoBERTa: A robustly optimized BERT pretraining approach,” arXiv:1907.11692, 2019. [21] F. Koto and G. Y. Rahmaningtyas, “InSet Lexicon: Evaluation of a Word List for Indonesian Sentiment Analysis in Microblogs,” in 2017 International Conference on Asian Language Processing (IALP), pp. 391–394, Dec. 2017, doi: 10.1109/IALP.2017.8300625."
 },
 {
  "page": 13,
  "section": "REFERENCES",
  "text": "[22] R. Rahmanda and E. B. Setiawan, “Word2Vec on Sentiment Analysis with Synthetic Minority Oversampling Technique and Boosting Algorithm,” Jurnal RESTI (Rekayasa Sistem dan Teknologi Informasi), vol. 6, no. 4, pp. 599–605, 2022, doi: 10.29207/resti.v6i4.4186."
 }
]

export const NOTEBOOK_CELLS = [
 {
  "cell": 0,
  "type": "markdown",
  "source": "# Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact\n\n**Alur:** Scraping Google Play → Preprocessing → Pelabelan (IndoRoBERTa) → EDA → TF-IDF + (SMOTE) → Tuning GridSearchCV → Evaluasi & Perbandingan Naive Bayes vs KNN",
  "output": ""
 },
 {
  "cell": 1,
  "type": "markdown",
  "source": "## 1. Instalasi & Konfigurasi",
  "output": ""
 },
 {
  "cell": 2,
  "type": "code",
  "source": "!pip install -q google-play-scraper Sastrawi imbalanced-learn transformers",
  "output": ""
 },
 {
  "cell": 3,
  "type": "code",
  "source": "import os, re, time, warnings\nfrom collections import Counter\nimport numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\nimport seaborn as sns\nfrom scipy.stats import binomtest\n\nfrom Sastrawi.StopWordRemover.StopWordRemoverFactory import StopWordRemoverFactory\nfrom Sastrawi.Stemmer.StemmerFactory import StemmerFactory\n\nfrom sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.naive_bayes import MultinomialNB\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.metrics import (accuracy_score, precision_recall_fscore_support,\n                             classification_report, confusion_matrix, cohen_kappa_score)\nfrom imblearn.pipeline import Pipeline\nfrom imblearn.over_sampling import SMOTE\n\nwarnings.filterwarnings('ignore')\nRANDOM_STATE = 42\nBASE = '/content' if os.path.exists('/content') else '.'\nKOLOM_SCRAPING = ['reviewId', 'userName', 'at', 'content', 'score']",
  "output": ""
 },
 {
  "cell": 4,
  "type": "markdown",
  "source": "## 2. Scraping Data (Google Play Store)\nKolom yang diambil: `reviewId`, `userName` (nama tampilan pengguna di Google Play), `at` (waktu), `content` (ulasan), `score` (rating, hanya sebagai pembanding validasi).",
  "output": ""
 },
 {
  "cell": 5,
  "type": "code",
  "source": "_path = f'{BASE}/dataset_genshin_impact.csv'\nTARGET_DATA = 15000\nMIN_KATA = 10\nMAX_MENTAH = 20000\n\n# scraping otomatis jika file belum ada / belum punya semua kolom yang dibutuhkan\nRUN_SCRAPING = True\nif os.path.exists(_path):\n    _lama = pd.read_csv(_path)\n    RUN_SCRAPING = (not set(KOLOM_SCRAPING).issubset(_lama.columns)) or (len(_lama) < TARGET_DATA)\n\nif RUN_SCRAPING:\n    from google_play_scraper import reviews, Sort\n\n    semua, token, gagal, valid = [], None, 0, 0\n    target_aman = int(TARGET_DATA * 1.15)   # cadangan untuk data yang gugur saat dedup\n    while valid < target_aman and len(semua) < MAX_MENTAH:\n        try:\n            batch, token = reviews('com.miHoYo.GenshinImpact', lang='id', country='id',\n                                   sort=Sort.NEWEST, count=200, continuation_token=token)\n            gagal = 0\n        except Exception as e:\n            gagal += 1\n            print(f'Error ({gagal}/5): {e}')\n            if gagal >= 5: break\n            time.sleep(10); continue\n        if not batch:\n            print('Ulasan habis.'); break\n        semua.extend(batch)\n        valid += sum(len(str(r['content']).split()) > MIN_KATA for r in batch)\n        if len(semua) % 2000 < 200:\n            print(f'Mentah: {len(semua)} | lolos filter: {valid}')\n            pd.DataFrame(semua)[KOLOM_SCRAPING].to_csv(f'{BASE}/dataset_mentah_backup.csv', index=False)\n        time.sleep(0.5)\n        if token is None: break\n\n    d = pd.DataFrame(semua)[KOLOM_SCRAPING]\n    d = d.dropna(subset=['content']).drop_duplicates(subset=['content'])\n    print('Mentah (tanpa duplikat):', len(d))\n    d = d[d['content'].apply(lambda x: len(str(x).split()) > MIN_KATA)]\n    print(f'Setelah filter > {MIN_KATA} kata:', len(d))\n    d.to_csv(_path, index=False)\nelse:\n    print('Dataset sudah ada, scraping dilewati.')",
  "output": "Mentah: 2000 | lolos filter: 935\nMentah: 4000 | lolos filter: 1836\nMentah: 6000 | lolos filter: 2680\nMentah: 8000 | lolos filter: 3477\nMentah: 10000 | lolos filter: 4253\nMentah: 12000 | lolos filter: 5126\nMentah: 14000 | lolos filter: 5831\nMentah: 16000 | lolos filter: 6585\nMentah: 18000 | lolos filter: 7309\nMentah: 20000 | lolos filter: 7976\nMentah (tanpa duplikat): 17084\nSetelah filter > 10 kata: 7976"
 },
 {
  "cell": 6,
  "type": "markdown",
  "source": "## 3. Load Data",
  "output": ""
 },
 {
  "cell": 7,
  "type": "code",
  "source": "df = pd.read_csv(_path)\ndf = df.dropna(subset=['content']).drop_duplicates(subset=['content']).reset_index(drop=True)\nprint('Jumlah data mentah:', len(df))\ndf.head()",
  "output": "Jumlah data mentah: 7976\n                               reviewId           userName  \\\n0  0dfb96d0-2618-47ff-ad8c-96d3eea78663   Yusvian Game2026   \n1  9a161b44-cb0d-49d5-9c53-19c3ae40f660  Nugraha Abi Satya   \n2  686c5b3b-3eaa-495b-9d98-bdf0be6d7fd0            RAFKA 7   \n3  629c9431-46c5-4910-a432-d6e494f33068            Agus 49   \n4  2d824f0a-5f83-46a1-9921-cf0e4571ec6d  Sasameisa maharrr   \n                    at                                            content  \\\n0  2026-11-18 20:01:41  Game Adventure keren dengan peta yang sangat b...   \n1  2026-11-18 17:19:34  game pelit reward buat f2p, udahmah habisin wa...   \n2  2026-11-18 15:04:12  grafik nya bagus bgt tapi kok harus pakai wakt...   \n3  2026-11-18 13:47:43  bug mitya nya kacau sekali, menyesal bela-bela...   \n4  2026-11-18 11:21:59  plz lah hoyo, ini aku mau masukin security ver...   \n   score  \n0      5  \n1      1  \n2      4  \n3      1  \n4      2  "
 },
 {
  "cell": 8,
  "type": "markdown",
  "source": "## 4. Preprocessing Teks",
  "output": ""
 },
 {
  "cell": 9,
  "type": "code",
  "source": "NEGASI = {'tidak', 'bukan', 'belum', 'jangan', 'tanpa', 'kurang', 'tak'}\n\nSLANG = {\n    'ga':'tidak','gak':'tidak','nggak':'tidak','ngga':'tidak','gk':'tidak','tdk':'tidak','tak':'tidak',\n    'gabakal':'tidak akan','gasuka':'tidak suka','gabisa':'tidak bisa','gaje':'tidak jelas',\n    'jgn':'jangan','blm':'belum','kagak':'tidak','enggak':'tidak',\n    'klo':'kalau','kalo':'kalau','kl':'kalau','yg':'yang','dgn':'dengan','utk':'untuk','untk':'untuk',\n    'krn':'karena','karna':'karena','tp':'tapi','cmn':'cuma','cuman':'cuma','bs':'bisa',\n    'udah':'sudah','udh':'sudah','dah':'sudah','sdh':'sudah','lg':'lagi','lgi':'lagi','emg':'memang',\n    'bgt':'banget','bngt':'banget','bgtt':'banget','bgd':'banget','sy':'saya','gw':'saya','gue':'saya',\n    'gua':'saya','aku':'saya','pake':'pakai','pk':'pakai','jg':'juga','jga':'juga','sm':'sama','dr':'dari',\n    'trs':'terus','trus':'terus','bkn':'bukan','org':'orang','skrg':'sekarang','sekrg':'sekarang',\n    'bnyk':'banyak','sdkt':'sedikit','mnding':'mending','pdhl':'padahal','spy':'supaya','biar':'supaya',\n    'bgs':'bagus','jlk':'jelek','mantul':'mantap','mantab':'mantap','kerenn':'keren','thx':'terima kasih',\n    'makasih':'terima kasih','tks':'terima kasih','plis':'tolong','pls':'tolong','please':'tolong',\n    'lemot':'lambat','ngelag':'lag','ngelek':'lag','lagging':'lag','nge-lag':'lag','uninstal':'uninstall',\n    'donwolod':'download','donlod':'download','rungkad':'rugi',\n}\n\nSTOPWORDS = set(StopWordRemoverFactory().get_stop_words()) - NEGASI   # kata negasi dipertahankan\nstemmer = StemmerFactory().create_stemmer()\n_stem_cache = {}\n\ndef stem_kata(w):\n    if w in NEGASI:\n        return w\n    if w not in _stem_cache:\n        _stem_cache[w] = stemmer.stem(w)\n    return _stem_cache[w]\n\ndef preprocess(text):\n    t = str(text).lower()                                          # case folding\n    t = re.sub(r'http\\S+|www\\S+', ' ', t)                          # hapus URL\n    t = re.sub(r'[^a-z\\s]', ' ', t)                                # hapus angka & simbol\n    t = re.sub(r'(.)\\1{2,}', r'\\1', t)                             # bagusss -> bagus\n    tokens = t.split()                                             # tokenizing\n    norm = []\n    for w in tokens:                                               # normalisasi slang\n        norm.extend(SLANG.get(w, w).split())\n    norm = [w for w in norm if w not in STOPWORDS and len(w) > 1]  # stopword removal\n    return [stem_kata(w) for w in norm]                            # stemming\n\ndef gabung_negasi(tokens):\n    # \"tidak bagus\" -> \"neg_bagus\"\n    out, i = [], 0\n    while i < len(tokens):\n        if tokens[i] in NEGASI and i + 1 < len(tokens) and tokens[i+1] not in NEGASI:\n            out.append('neg_' + tokens[i+1]); i += 2\n        else:\n            out.append(tokens[i]); i += 1\n    return out",
  "output": ""
 },
 {
  "cell": 10,
  "type": "code",
  "source": "df['tokens'] = df['content'].apply(preprocess)\ndf['n_token'] = df['tokens'].apply(len)\n\nn0 = len(df)\ndf = df[df['n_token'] >= 1].reset_index(drop=True)\nprint(f'Dibuang karena kosong setelah cleaning: {n0 - len(df)}')\n\ndf['teks_bersih'] = df['tokens'].apply(lambda t: ' '.join(t))\ndf['teks_model']  = df['tokens'].apply(lambda t: ' '.join(gabung_negasi(t)))\n\n# hapus duplikat SETELAH preprocessing (mencegah teks identik ada di train & test)\nn1 = len(df)\ndf = df.drop_duplicates(subset=['teks_model']).reset_index(drop=True)\nprint(f'Dibuang karena duplikat setelah preprocessing: {n1 - len(df)}')\ndf = df.head(TARGET_DATA).reset_index(drop=True)   # ambil tepat TARGET_DATA (ulasan terbaru)\nprint('Total data siap diproses:', len(df))\ndf[['userName', 'content', 'teks_bersih', 'teks_model']].head()",
  "output": "Dibuang karena kosong setelah cleaning: 2\nDibuang karena duplikat setelah preprocessing: 1\nTotal data siap diproses: 7973\n            userName                                            content  \\\n0   Yusvian Game2026  Game Adventure keren dengan peta yang sangat b...   \n1  Nugraha Abi Satya  game pelit reward buat f2p, udahmah habisin wa...   \n2            RAFKA 7  grafik nya bagus bgt tapi kok harus pakai wakt...   \n3            Agus 49  bug mitya nya kacau sekali, menyesal bela-bela...   \n4  Sasameisa maharrr  plz lah hoyo, ini aku mau masukin security ver...   \n                                         teks_bersih  \\\n0  game adventure keren peta sangat besar jalan c...   \n1  game pelit reward buat udahmah habisin waktu j...   \n2  grafik nya bagus banget kok pakai waktu buat main   \n3  bug mitya nya kacau sekali sesal bela bain gac...   \n4  plz lah hoyo mau masukin security verification...   \n                                          teks_model  \n0  game adventure keren peta sangat besar jalan c...  \n1  game pelit reward buat udahmah habisin waktu j...  \n2  grafik nya bagus banget kok pakai waktu buat main  \n3  bug mitya nya kacau sekali sesal bela bain gac...  \n4  plz lah hoyo mau masukin security verification...  "
 },
 {
  "cell": 11,
  "type": "markdown",
  "source": "## 5. Pelabelan Sentimen\n### 5.1 Lexicon InSet (sebagai pembanding)\nLabel utama berasal dari IndoRoBERTa (5.2). Lexicon dipakai sebagai label pembanding dan validasi.",
  "output": ""
 },
 {
  "cell": 12,
  "type": "code",
  "source": "URL_POS = 'https://raw.githubusercontent.com/fajri91/InSet/master/positive.tsv'\nURL_NEG = 'https://raw.githubusercontent.com/fajri91/InSet/master/negative.tsv'\ninset = pd.concat([pd.read_csv(URL_POS, sep='\\t'), pd.read_csv(URL_NEG, sep='\\t')], ignore_index=True)\ninset['weight'] = pd.to_numeric(inset['weight'], errors='coerce')\ninset = inset.dropna()\ninset['stem'] = inset['word'].astype(str).apply(stem_kata)\nLEX = inset.groupby('stem')['weight'].mean().to_dict()\n\n# kata topik (bukan opini) dikeluarkan dari lexicon\nTOPIK = ['gacha','grafik','story','cerita','storage','memori','penuh','waifu','karakter','game','main',\n         'update','versi','server','banner','event','akun','level','dunia','abyss','spiral','boss','item',\n         'mode','data','download','unduh','install','hp','handphone','layar','fps','gambar','suara','musik']\nfor k in TOPIK:\n    LEX.pop(stem_kata(k), None)\n\n# kata opini khas ulasan game\nDOMAIN = {\n    'lag':-3,'bug':-3,'nerf':-3,'sampah':-4,'ampas':-4,'kecewa':-4,'jelek':-3,'buruk':-3,'lambat':-2,\n    'panas':-2,'crash':-3,'error':-3,'rugi':-3,'pelit':-3,'toxic':-3,'bosan':-3,'bosen':-3,'mahal':-3,\n    'susah':-2,'uninstall':-3,'hapus':-2,'tolol':-4,'anjing':-4,'benci':-4,'parah':-3,'rusak':-3,\n    'patah':-3,'macet':-3,'keluar':-1,'ribet':-2,'curang':-3,'tipu':-4,'scam':-4,\n    'bagus':3,'keren':3,'seru':3,'mantap':3,'asyik':3,'nyaman':3,'terbaik':4,'love':3,'suka':3,'puas':3,\n    'indah':3,'recommended':3,'rekomendasi':3,'lancar':3,'stabil':3,'adil':2,'murah':2,'hebat':3,'cinta':3,\n}\nfor k, v in DOMAIN.items():\n    LEX[stem_kata(k)] = v\nprint('Total kata lexicon:', len(LEX))\n\ndef skor_sentimen(tokens):\n    s = 0\n    for i, t in enumerate(tokens):\n        w = LEX.get(t, 0)\n        if w == 0:\n            continue\n        if any(x in NEGASI for x in tokens[max(0, i-2):i]):   # negasi membalik polaritas\n            w = -w\n        s += w\n    return s\n\ndf['skor_lex'] = df['tokens'].apply(skor_sentimen)\ndf['label_lexicon'] = np.where(df['skor_lex'] > 0, 'positif', np.where(df['skor_lex'] < 0, 'negatif', 'netral'))\nprint(df['label_lexicon'].value_counts())",
  "output": "Total kata lexicon: 6544\nlabel_lexicon\nnegatif    4603\npositif    3151\nnetral      219\nName: count, dtype: int64"
 },
 {
  "cell": 13,
  "type": "markdown",
  "source": "### 5.2 IndoRoBERTa (label utama)\nModel: `w11wo/indonesian-roberta-base-sentiment-classifier`. Komentar netral dialihkan ke sisi yang lebih condong (positif/negatif) agar tidak ada data yang dibuang.",
  "output": ""
 },
 {
  "cell": 14,
  "type": "code",
  "source": "import torch\nfrom transformers import pipeline\nfrom tqdm.auto import tqdm\n\nMODEL_ID = 'w11wo/indonesian-roberta-base-sentiment-classifier'\nCACHE_BERT = f'{BASE}/cache_label_indoroberta.csv'\n\ndef kunci_label(l):\n    l = str(l).lower()\n    if l.startswith('pos') or l == 'label_0': return 'pos'\n    if l.startswith('neg') or l == 'label_2': return 'neg'\n    return 'net'\n\nteks = df['content'].astype(str).str.replace(r'\\s+', ' ', regex=True).str.strip().tolist()\n\npakai_cache = False\nif os.path.exists(CACHE_BERT):\n    cache = pd.read_csv(CACHE_BERT)\n    if len(cache) == len(df) and cache['teks'].tolist() == teks:\n        df['p_pos'], df['p_neg'], df['p_net'] = cache['p_pos'].values, cache['p_neg'].values, cache['p_net'].values\n        pakai_cache = True\n        print('Memakai cache hasil IndoRoBERTa.')\n\nif not pakai_cache:\n    device = 0 if torch.cuda.is_available() else -1\n    print('Device:', 'GPU' if device == 0 else 'CPU (lebih lambat, aktifkan GPU: Runtime > Change runtime type)')\n    clf = pipeline('text-classification', model=MODEL_ID, tokenizer=MODEL_ID,\n                   device=device, truncation=True, max_length=128, top_k=None)\n    print('Label model:', clf.model.config.id2label)\n    p_pos, p_neg, p_net = [], [], []\n    for i in tqdm(range(0, len(teks), 256)):\n        for skor_kelas in clf(teks[i:i+256], batch_size=32):\n            d = {kunci_label(s['label']): s['score'] for s in skor_kelas}\n            p_pos.append(d.get('pos', 0.0)); p_neg.append(d.get('neg', 0.0)); p_net.append(d.get('net', 0.0))\n    df['p_pos'], df['p_neg'], df['p_net'] = p_pos, p_neg, p_net\n    df[['p_pos', 'p_neg', 'p_net']].assign(teks=teks).to_csv(CACHE_BERT, index=False)\n\ndf['label_bert'] = np.where(df['p_pos'] >= df['p_neg'], 'positif', 'negatif')\nkelas_teratas = df[['p_pos', 'p_neg', 'p_net']].idxmax(axis=1)\nprint('Komentar netral yang dialihkan ke sisi terdekat:', int((kelas_teratas == 'p_net').sum()))\nprint('\\nLabel IndoRoBERTa:\\n', df['label_bert'].value_counts())",
  "output": "Device: CPU (lebih lambat, aktifkan GPU: Runtime > Change runtime type)\nLabel model: {0: 'positive', 1: 'neutral', 2: 'negative'}\nKomentar netral yang dialihkan ke sisi terdekat: 290\nLabel IndoRoBERTa:\n label_bert\nnegatif    4945\npositif    3028\nName: count, dtype: int64"
 },
 {
  "cell": 15,
  "type": "markdown",
  "source": "### 5.3 Validasi terhadap Rating\nRating bukan dipakai sebagai label, hanya pembanding (rating 4-5 = positif, 1-2 = negatif, 3 dikeluarkan dari perbandingan saja).",
  "output": ""
 },
 {
  "cell": 16,
  "type": "code",
  "source": "df['label_lexicon_biner'] = np.where(df['skor_lex'] > 0, 'positif',\n                             np.where(df['skor_lex'] < 0, 'negatif', df['label_bert']))\n\ndf['label_rating'] = df['score'].apply(lambda r: 'positif' if r >= 4 else ('negatif' if r <= 2 else 'netral'))\ncek = df[df['label_rating'] != 'netral']\nvalidasi = []\nfor nama, kol in [('Lexicon', 'label_lexicon_biner'), ('IndoRoBERTa', 'label_bert')]:\n    validasi.append({'Sumber label': nama, 'Data dibandingkan': len(cek),\n                     'Kesepakatan dgn rating (%)': (cek[kol] == cek['label_rating']).mean() * 100,\n                     \"Cohen's Kappa\": cohen_kappa_score(cek['label_rating'], cek[kol])})\n    print(pd.crosstab(cek['label_rating'], cek[kol], rownames=['Rating'], colnames=[nama]), '\\n')\npd.DataFrame(validasi).round(3)",
  "output": "Lexicon  negatif  positif\nRating                   \nnegatif     2504      763\npositif     1824     2233 \nIndoRoBERTa  negatif  positif\nRating                       \nnegatif         2961      306\npositif         1461     2596 \n  Sumber label  Data dibandingkan  Kesepakatan dgn rating (%)  Cohen's Kappa\n0      Lexicon               7324                      64.678          0.307\n1  IndoRoBERTa               7324                      75.874          0.528"
 },
 {
  "cell": 17,
  "type": "markdown",
  "source": "### 5.4 Label Akhir",
  "output": ""
 },
 {
  "cell": 18,
  "type": "code",
  "source": "LABEL_MODE = 'indoroberta'   # 'indoroberta' (disarankan) atau 'lexicon'\n\ndata = df.copy()\ndata['label'] = data['label_bert'] if LABEL_MODE == 'indoroberta' else data['label_lexicon_biner']\ndata = data.reset_index(drop=True)\n\nprint(f'Mode label : {LABEL_MODE} | Total data: {len(data)}')\npd.concat([data['label'].value_counts().rename('jumlah'),\n           data['label'].value_counts(normalize=True).round(3).rename('proporsi')], axis=1)",
  "output": "Mode label : indoroberta | Total data: 7973\n         jumlah  proporsi\nlabel                    \nnegatif    4945      0.62\npositif    3028      0.38"
 },
 {
  "cell": 19,
  "type": "markdown",
  "source": "## 6. Eksplorasi Data (EDA)",
  "output": ""
 },
 {
  "cell": 20,
  "type": "code",
  "source": "fig, ax = plt.subplots(1, 2, figsize=(11, 4))\nsns.countplot(data=data, x='label', order=['negatif', 'positif'], palette=['#e74c3c', '#3498db'], ax=ax[0])\nax[0].set_title('Distribusi Label'); ax[0].set_xlabel(''); ax[0].set_ylabel('Jumlah')\nfor c in ax[0].containers: ax[0].bar_label(c)\n\ndata['panjang_kata'] = data['content'].astype(str).str.split().str.len()\nsns.histplot(data['panjang_kata'].clip(upper=100), bins=30, ax=ax[1], color='#7f8c8d')\nax[1].set_title('Distribusi Panjang Ulasan (kata, dipotong 100)'); ax[1].set_xlabel('Jumlah kata')\nplt.tight_layout(); plt.show()\n\n# 15 kata paling sering per kelas\ntop = {}\nfor lb in ['positif', 'negatif']:\n    cnt = Counter(' '.join(data.loc[data['label'] == lb, 'teks_bersih']).split())\n    top[lb] = cnt.most_common(15)\npd.DataFrame({lb: [f'{w} ({n})' for w, n in top[lb]] for lb in top})",
  "output": "<Figure size 1100x400 with 2 Axes>\n           positif         negatif\n0      game (2516)    tidak (3484)\n1       nya (1997)     game (2679)\n2     bagus (1693)      nya (2256)\n3     tidak (1121)     main (1427)\n4      main (1022)     skip (1100)\n5     banget (850)     kalau (999)\n6   karakter (660)      buat (988)\n7       seru (630)    banget (940)\n8       buat (602)       aja (916)\n9     sangat (600)      lama (911)\n10    banyak (585)     bagus (880)\n11   genshin (553)  karakter (847)\n12      suka (528)    banyak (808)\n13     kalau (499)      jadi (735)\n14    grafik (480)     quest (734)"
 },
 {
  "cell": 21,
  "type": "markdown",
  "source": "## 7. Simpan Dataset",
  "output": ""
 },
 {
  "cell": 22,
  "type": "code",
  "source": "mentah = pd.read_csv(_path)\nkolom_bersih = ['reviewId', 'userName', 'at', 'content', 'score', 'teks_bersih', 'teks_model', 'label']\nbersih = data[[k for k in kolom_bersih if k in data.columns]]\n\nmentah.to_csv(f'{BASE}/data_mentah_genshin.csv', index=False, encoding='utf-8-sig')\nbersih.to_csv(f'{BASE}/data_bersih_genshin.csv', index=False, encoding='utf-8-sig')\nprint('Data mentah :', mentah.shape, '-> data_mentah_genshin.csv')\nprint('Data bersih :', bersih.shape, '-> data_bersih_genshin.csv')\n\ntry:\n    from google.colab import files\n    files.download(f'{BASE}/data_mentah_genshin.csv')\n    files.download(f'{BASE}/data_bersih_genshin.csv')\nexcept ImportError:\n    print('Bukan Colab: file tersimpan di folder kerja.')",
  "output": "Data mentah : (7976, 5) -> data_mentah_genshin.csv\nData bersih : (7973, 8) -> data_bersih_genshin.csv"
 },
 {
  "cell": 23,
  "type": "markdown",
  "source": "## 8. Split Data & Pipeline\nTF-IDF dan SMOTE berada di dalam pipeline, sehingga hanya di-fit pada data latih tiap fold (tanpa kebocoran data).",
  "output": ""
 },
 {
  "cell": 24,
  "type": "code",
  "source": "X, y = data['teks_model'], data['label']\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y)\nprint('Train:', len(X_train), '| Test:', len(X_test))\n\ncv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)\nSMOTE_OPSI = ['passthrough', SMOTE(random_state=RANDOM_STATE)]\nTFIDF_NGRAM = [(1, 1), (1, 2)]\n\npipe_nb = Pipeline([('tfidf', TfidfVectorizer(min_df=2)),\n                    ('smote', 'passthrough'),\n                    ('clf', MultinomialNB())])\ngrid_nb = {'tfidf__ngram_range': TFIDF_NGRAM,\n           'smote': SMOTE_OPSI,\n           'clf__alpha': [0.01, 0.1, 0.5, 1.0]}\n\npipe_knn = Pipeline([('tfidf', TfidfVectorizer(min_df=2)),\n                     ('smote', 'passthrough'),\n                     ('clf', KNeighborsClassifier(metric='cosine', algorithm='brute'))])\ngrid_knn = {'tfidf__ngram_range': TFIDF_NGRAM,\n            'smote': SMOTE_OPSI,\n            'clf__n_neighbors': [3, 5, 7, 9],\n            'clf__weights': ['uniform', 'distance']}",
  "output": "Train: 6378 | Test: 1595"
 },
 {
  "cell": 25,
  "type": "markdown",
  "source": "## 9. Tuning Hyperparameter (GridSearchCV 5-fold, skor F1 macro)",
  "output": ""
 },
 {
  "cell": 26,
  "type": "code",
  "source": "gs_nb  = GridSearchCV(pipe_nb,  grid_nb,  scoring='f1_macro', cv=cv, n_jobs=-1, refit=True)\ngs_knn = GridSearchCV(pipe_knn, grid_knn, scoring='f1_macro', cv=cv, n_jobs=-1, refit=True)\n\nprint('Tuning Naive Bayes...'); gs_nb.fit(X_train, y_train)\nprint('Tuning KNN...');         gs_knn.fit(X_train, y_train)\n\ndef ringkas(p):\n    p = dict(p); p['smote'] = 'SMOTE' if p['smote'] != 'passthrough' else 'tanpa SMOTE'\n    return p\n\nprint('Naive Bayes:', ringkas(gs_nb.best_params_), '| CV F1 macro =', round(gs_nb.best_score_, 4))\nprint('KNN        :', ringkas(gs_knn.best_params_), '| CV F1 macro =', round(gs_knn.best_score_, 4))",
  "output": "Tuning Naive Bayes...\nTuning KNN...\nNaive Bayes: {'clf__alpha': 0.5, 'smote': 'SMOTE', 'tfidf__ngram_range': (1, 2)} | CV F1 macro = 0.8263\nKNN        : {'clf__n_neighbors': 9, 'clf__weights': 'distance', 'smote': 'tanpa SMOTE', 'tfidf__ngram_range': (1, 2)} | CV F1 macro = 0.7707"
 },
 {
  "cell": 27,
  "type": "code",
  "source": "def cv_row(gs, nama):\n    i = gs.best_index_; r = gs.cv_results_\n    return {'Model': nama, 'CV F1 macro (mean)': r['mean_test_score'][i], 'CV F1 macro (std)': r['std_test_score'][i]}\n\npd.DataFrame([cv_row(gs_nb, 'Naive Bayes'), cv_row(gs_knn, 'KNN')]).round(4)",
  "output": "         Model  CV F1 macro (mean)  CV F1 macro (std)\n0  Naive Bayes              0.8263             0.0055\n1          KNN              0.7707             0.0092"
 },
 {
  "cell": 28,
  "type": "markdown",
  "source": "## 10. Evaluasi pada Data Uji",
  "output": ""
 },
 {
  "cell": 29,
  "type": "code",
  "source": "hasil, preds = [], {}\nfor nama, gs in [('Naive Bayes', gs_nb), ('KNN', gs_knn)]:\n    t0 = time.perf_counter()\n    p = gs.best_estimator_.predict(X_test)\n    t_pred = time.perf_counter() - t0\n    preds[nama] = np.asarray(p)\n    pr, rc, f1, _ = precision_recall_fscore_support(y_test, p, average='macro', zero_division=0)\n    hasil.append({'Model': nama, 'Akurasi': accuracy_score(y_test, p),\n                  'Precision (macro)': pr, 'Recall (macro)': rc, 'F1 (macro)': f1,\n                  'Waktu training (detik)': gs.refit_time_, 'Waktu prediksi (detik)': t_pred})\n    print(f'===== {nama} =====')\n    print(classification_report(y_test, p, zero_division=0))\n\ndf_hasil = pd.DataFrame(hasil).set_index('Model').round(4)\ndf_hasil",
  "output": "===== Naive Bayes =====\n              precision    recall  f1-score   support\n     negatif       0.86      0.85      0.86       989\n     positif       0.76      0.78      0.77       606\n    accuracy                           0.82      1595\n   macro avg       0.81      0.82      0.81      1595\nweighted avg       0.83      0.82      0.82      1595\n===== KNN =====\n              precision    recall  f1-score   support\n     negatif       0.78      0.86      0.82       989\n     positif       0.73      0.61      0.67       606\n    accuracy                           0.77      1595\n   macro avg       0.76      0.74      0.74      1595\nweighted avg       0.76      0.77      0.76      1595\n             Akurasi  Precision (macro)  Recall (macro)  F1 (macro)  \\\nModel                                                                 \nNaive Bayes   0.8245             0.8132          0.8163      0.8146   \nKNN           0.7668             0.7571          0.7368      0.7434   \n             Waktu training (detik)  Waktu prediksi (detik)  \nModel                                                        \nNaive Bayes                  0.7172                  0.0705  \nKNN                          0.3791                  0.5324  "
 },
 {
  "cell": 30,
  "type": "code",
  "source": "labels = ['negatif', 'positif']\nfig, ax = plt.subplots(1, 2, figsize=(11, 4.5))\nfor a, nama in zip(ax, ['Naive Bayes', 'KNN']):\n    cm = confusion_matrix(y_test, preds[nama], labels=labels)\n    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=labels, yticklabels=labels, ax=a, cbar=False)\n    a.set_title(f'Confusion Matrix - {nama}'); a.set_xlabel('Prediksi'); a.set_ylabel('Aktual')\nplt.tight_layout(); plt.show()",
  "output": "<Figure size 1100x450 with 2 Axes>"
 },
 {
  "cell": 31,
  "type": "code",
  "source": "metrik = ['Akurasi', 'Precision (macro)', 'Recall (macro)', 'F1 (macro)']\nax = (df_hasil[metrik] * 100).T.plot(kind='bar', figsize=(9, 5), color=['#3498db', '#e74c3c'], rot=0)\nax.set_ylabel('Nilai (%)'); ax.set_ylim(0, 100)\nax.set_title('Perbandingan Naive Bayes vs KNN (Data Uji)')\nfor c in ax.containers:\n    ax.bar_label(c, fmt='%.1f', padding=2)\nplt.tight_layout(); plt.show()\n\nprint('Model terbaik (F1 macro):', df_hasil['F1 (macro)'].idxmax())",
  "output": "<Figure size 900x500 with 1 Axes>\nModel terbaik (F1 macro): Naive Bayes"
 },
 {
  "cell": 32,
  "type": "markdown",
  "source": "## 11. Uji Signifikansi (McNemar) & Analisis Kesalahan",
  "output": ""
 },
 {
  "cell": 33,
  "type": "code",
  "source": "yt = np.asarray(y_test)\nbenar_nb  = preds['Naive Bayes'] == yt\nbenar_knn = preds['KNN'] == yt\nb = int((benar_nb & ~benar_knn).sum())    # NB benar, KNN salah\nc = int((~benar_nb & benar_knn).sum())    # NB salah, KNN benar\np_val = binomtest(min(b, c), b + c, 0.5).pvalue if (b + c) > 0 else 1.0\n\nprint(f'NB benar & KNN salah : {b}')\nprint(f'NB salah & KNN benar : {c}')\nprint(f'p-value (McNemar exact) = {p_val:.4f} ->',\n      'perbedaan signifikan (alpha 0,05)' if p_val < 0.05 else 'perbedaan TIDAK signifikan (alpha 0,05)')",
  "output": "NB benar & KNN salah : 177\nNB salah & KNN benar : 85\np-value (McNemar exact) = 0.0000 -> perbedaan signifikan (alpha 0,05)"
 },
 {
  "cell": 34,
  "type": "code",
  "source": "# contoh ulasan yang salah diprediksi oleh kedua model\nsalah = pd.DataFrame({'userName': data.loc[X_test.index, 'userName'].values if 'userName' in data.columns else '',\n                      'ulasan': data.loc[X_test.index, 'content'].values,\n                      'label': yt, 'prediksi_NB': preds['Naive Bayes'], 'prediksi_KNN': preds['KNN']})\nsalah_dua = salah[(salah['label'] != salah['prediksi_NB']) & (salah['label'] != salah['prediksi_KNN'])]\nprint('Jumlah ulasan salah di kedua model:', len(salah_dua))\nsalah_dua.head(10)",
  "output": "Jumlah ulasan salah di kedua model: 195\n                  userName                                             ulasan  \\\n9              Faris Hakim  tolong lebih dengarkan feedback dari para fans...   \n23     1Million Subscriber  udahlah ni gem emg ga salah kalo d bilang yg t...   \n24             Muti Asiffa  kasih multi player sama bisa on mic biar seru ...   \n30              Banyu Biru  ok lah untuk gameplay nya masih bagus tapi ada...   \n39  Raden Eddy Martadinata  saya memainkan game ini sudah lama dan melihat...   \n44            Ario Saputro  harusnya di aksi custom tombol skill, basic at...   \n53        Andypratama Andy  Bagos banget coy wajib di download ya GG parah...   \n67            Callum Jones  aku main ini ngak pernah dapet karakter baru d...   \n70             Sasmita Aan  sudah bagus gamenya aku maen di hp vivo y03 ra...   \n71                Hendra S  good story and lore, please don't focus on gra...   \n      label prediksi_NB prediksi_KNN  \n9   positif     negatif      negatif  \n23  positif     negatif      negatif  \n24  negatif     positif      positif  \n30  negatif     positif      positif  \n39  negatif     positif      positif  \n44  positif     negatif      negatif  \n53  negatif     positif      positif  \n67  positif     negatif      negatif  \n70  positif     negatif      negatif  \n71  negatif     positif      positif  "
 }
]
