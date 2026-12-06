// AUTO-GENERATED: paragraf Artikel JDMSI (dengan halaman & bab) untuk retrieval offline Paimon.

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
