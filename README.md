# Dashboard Riset — Naive Bayes vs KNN pada Sentimen Pemain Genshin Impact

Web dashboard interaktif full-stack untuk mempresentasikan penelitian
**"Analisis Komparasi Algoritma Naive Bayes dan KNN pada Sentimen Pemain Game Genshin Impact"**
— Hadi Priono, Muhammad Ba'asith Zaurdhan, Ukhvi Khilwa Salma, Noni Fifit Wardani
(Program Studi Informatika, FTIK, Universitas Teknokrat Indonesia).

```
.
├── data_bersih_genshin (1).xlsx   # dataset bersih (fallback: data_bersih_genshin.xlsx / .csv)
├── backend/                       # FastAPI + scikit-learn + imbalanced-learn + Sastrawi
│   ├── preprocessing.py           # replikasi pipeline preprocessing asli (slang, stopword, stemming, negasi)
│   ├── paper_metrics.py           # angka baku penelitian (sinkron dengan naskah jurnal)
│   ├── train_and_cache.py         # latih & simpan model NB/KNN + 195 error analysis → artifacts/
│   └── main.py                    # REST API (CORS aktif)
└── frontend/                      # React + Vite + Tailwind CSS + Recharts + lucide-react
```

## Prasyarat
- Python 3.9+ dan Node.js 18+

## 1. Backend (port 8000)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python train_and_cache.py          # sekali saja → artifacts/model_nb.joblib, model_knn.joblib, errors.json
uvicorn main:app --port 8000 --reload
```
Jika `artifacts/` belum ada, server akan menjalankan training otomatis saat startup.
Dokumentasi API interaktif: http://localhost:8000/docs

| Endpoint | Keterangan |
|---|---|
| `GET /api/summary` | Metrik baku penelitian + distribusi panjang kata & tren waktu dari dataset |
| `GET /api/reviews?page=1&limit=15&search=&label=&score=` | Paginasi, pencarian & filter dataset bersih |
| `GET /api/errors?page=1&limit=10&search=` | 195 ulasan data uji yang salah diprediksi kedua model |
| `POST /api/predict` `{"text": "..."}` | Output tiap tahap preprocessing + prediksi & probabilitas NB dan KNN |

## 2. Frontend (port 5173)
```bash
cd frontend
npm install
npm run dev
```
Buka http://localhost:5173. Vite mem-proxy `/api` ke `http://127.0.0.1:8000`
(atur `VITE_API_URL` bila backend berada di alamat lain). Build produksi: `npm run build`.

## Catatan reproduksi
`train_and_cache.py` mereplikasi split `train_test_split(test_size=0.2, random_state=42, stratify=y)`
(6.378 latih / 1.595 uji) dan dua pipeline terbaik hasil GridSearchCV. Hasil latih ulang identik
dengan naskah: NB akurasi 82,45% (CM 841/148/132/474), KNN 76,68% (CM 852/137/235/371),
McNemar 177 vs 85, dan 195 ulasan salah di kedua model. Waktu training/prediksi bergantung pada perangkat,
sehingga dashboard menampilkan angka waktu dari naskah.
