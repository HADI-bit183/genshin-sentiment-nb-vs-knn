"""FastAPI server untuk Dashboard Komparasi Naive Bayes vs KNN — Sentimen Genshin Impact."""
import json
import re
import time
import warnings

warnings.filterwarnings('ignore', category=FutureWarning)
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from data_loader import load_dataset
from paper_metrics import PAPER
from preprocessing import SLANG, preprocess_steps

ART = Path(__file__).resolve().parent / 'artifacts'

app = FastAPI(title='Genshin Sentiment NB vs KNN API', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=False,
                   allow_methods=['*'], allow_headers=['*'])

STATE = {}


def _ensure_artifacts():
    needed = ['model_nb.joblib', 'model_knn.joblib', 'errors.json']
    if not all((ART / n).exists() for n in needed):
        print('[startup] Artefak model belum ada -> menjalankan train_and_cache.py ...')
        import train_and_cache
        train_and_cache.main()


@app.on_event('startup')
def startup():
    _ensure_artifacts()
    df, path = load_dataset()
    df['n_kata'] = df['content'].str.split().str.len()
    df['_search'] = (df['content'] + ' ' + df['userName'] + ' ' + df['teks_bersih']).str.lower()
    STATE['df'] = df
    STATE['path'] = path
    STATE['nb'] = joblib.load(ART / 'model_nb.joblib')
    STATE['knn'] = joblib.load(ART / 'model_knn.joblib')
    err = pd.DataFrame(json.loads((ART / 'errors.json').read_text()))
    err['_search'] = (err['content'] + ' ' + err['userName']).str.lower()
    err['patterns'] = [_tag_error(r) for r in err.itertuples()]
    STATE['errors'] = err
    live = ART / 'eval_live.json'
    STATE['live'] = json.loads(live.read_text()) if live.exists() else None
    STATE['summary_extra'] = _compute_extra(df)
    # warm up
    STATE['nb'].predict(['game bagus']); STATE['knn'].predict(['game bagus'])
    print(f'[startup] Dataset {path.name}: {len(df)} baris | error rows: {len(err)}')


_RE_MIXED = re.compile(r'\b(tapi|tetapi|namun|cuma|cuman|sayang(nya)?|walaupun|meskipun|walau|padahal|sih|but|kecuali|selain itu)\b')
_RE_SARC = re.compile(r'(wkwk|haha|hehe|xixi|\bmantap\b.*\b(lag|rusak|bug|crash)|\bhebat\b|\bterima ?kasih\b.*\b(gacha|rate|pity)|🙂|🤡|😅|🗿)')
_INFORMAL = set(SLANG) | {'aja', 'nya', 'sih', 'dong', 'deh', 'kok', 'kak', 'min', 'bang', 'gacha', 'pity',
                          'rate', 'hoyo', 'mihoyo', 'wkwk', 'anjir', 'njir', 'bjir', 'gws', 'pls', 'kntl', 'mc'}


def _tag_error(r):
    """Tag heuristik pola kesalahan (bukan anotasi manual)."""
    c = str(r.content).lower()
    toks = re.findall(r'[a-z]+', c)
    tags = []
    if _RE_MIXED.search(c):
        tags.append('Sentimen campuran')
    if 'neg_' in str(r.teks_model) or re.search(r'\b(tidak|gak|ga|nggak|bukan|belum|jangan|kurang)\b', c):
        tags.append('Negasi')
    if sum(t in _INFORMAL for t in toks) >= 2:
        tags.append('Slang/singkatan')
    if _RE_SARC.search(c) or (r.score >= 4 and r.actual_label == 'negatif') or (r.score <= 2 and r.actual_label == 'positif'):
        tags.append('Sarkasme/rating kontradiktif')
    return tags or ['Lainnya']


def _compute_extra(df):
    n = df['n_kata']
    bins = [11, 15, 20, 25, 30, 40, 50, 75, 100, 150, 10_000]
    labels = ['11-14', '15-19', '20-24', '25-29', '30-39', '40-49', '50-74', '75-99', '100-149', '150+']
    cut = pd.cut(n, bins=bins, labels=labels, right=False)
    length_dist = []
    for lab in labels:
        m = cut == lab
        length_dist.append({'range': lab, 'total': int(m.sum()),
                            'positif': int((m & (df['label'] == 'positif')).sum()),
                            'negatif': int((m & (df['label'] == 'negatif')).sum())})

    at = df.dropna(subset=['at'])
    span_days = (at['at'].max() - at['at'].min()).days if len(at) else 0
    freq = 'D' if span_days <= 62 else ('W' if span_days <= 365 else 'M')
    key = at['at'].dt.to_period(freq).dt.start_time
    g = at.groupby([key, 'label']).size().unstack(fill_value=0).sort_index()
    trend = [{'date': idx.strftime('%Y-%m-%d'), 'positif': int(r.get('positif', 0)),
              'negatif': int(r.get('negatif', 0)),
              'total': int(r.get('positif', 0) + r.get('negatif', 0))} for idx, r in g.iterrows()]

    score_dist = [{'score': s, 'positif': int(((df['score'] == s) & (df['label'] == 'positif')).sum()),
                   'negatif': int(((df['score'] == s) & (df['label'] == 'negatif')).sum())}
                  for s in range(1, 6)]
    return {
        'word_length': {'distribution': length_dist, 'mean': round(float(n.mean()), 2),
                        'median': float(n.median()), 'min': int(n.min()), 'max': int(n.max())},
        'time_trend': {'granularity': {'D': 'harian', 'W': 'mingguan', 'M': 'bulanan'}[freq],
                       'start': at['at'].min().isoformat() if len(at) else None,
                       'end': at['at'].max().isoformat() if len(at) else None,
                       'series': trend},
        'score_distribution': score_dist,
        'dataset_label_counts': df['label'].value_counts().to_dict(),
    }


def _fmt_at(v):
    return None if pd.isna(v) else pd.Timestamp(v).isoformat()


@app.get('/api/health')
def health():
    return {'status': 'ok', 'dataset': STATE['path'].name, 'rows': len(STATE['df'])}


@app.get('/api/summary')
def summary():
    return {'paper': PAPER, 'dataset': {'file': STATE['path'].name, 'rows': len(STATE['df']),
                                        **STATE['summary_extra']},
            'live_retrain_check': STATE['live']}


@app.get('/api/reviews')
def reviews(page: int = Query(1, ge=1), limit: int = Query(15, ge=1, le=100),
            search: str = '', label: str = '', score: Optional[str] = None):
    df = STATE['df']
    m = np.ones(len(df), dtype=bool)
    if search.strip():
        m &= df['_search'].str.contains(search.strip().lower(), regex=False).values
    if label.strip().lower() in ('positif', 'negatif'):
        m &= (df['label'] == label.strip().lower()).values
    if score not in (None, '', 'all'):
        try:
            m &= (df['score'] == int(score)).values
        except ValueError:
            raise HTTPException(400, 'score harus 1-5')
    sub = df[m]
    total = len(sub)
    start = (page - 1) * limit
    rows = sub.iloc[start:start + limit]
    items = [{'reviewId': r.reviewId, 'userName': r.userName, 'at': _fmt_at(r.at), 'content': r.content,
              'score': int(r.score), 'teks_bersih': r.teks_bersih, 'teks_model': r.teks_model,
              'label': r.label} for r in rows.itertuples()]
    return {'items': items, 'total': total, 'page': page, 'limit': limit,
            'total_pages': max(1, -(-total // limit))}


@app.get('/api/errors')
def errors(page: int = Query(1, ge=1), limit: int = Query(10, ge=1, le=100), search: str = ''):
    err = STATE['errors']
    sub = err[err['_search'].str.contains(search.strip().lower(), regex=False)] if search.strip() else err
    total = len(sub)
    start = (page - 1) * limit
    cols = ['reviewId', 'userName', 'at', 'content', 'score', 'teks_model', 'actual_label', 'pred_nb', 'pred_knn', 'patterns']
    items = sub.iloc[start:start + limit][cols].to_dict(orient='records')
    by_label = err['actual_label'].value_counts().to_dict()
    pattern_counts = pd.Series([p for ps in err['patterns'] for p in ps]).value_counts().to_dict()
    return {'items': items, 'total': total, 'total_all': len(err), 'page': page, 'limit': limit,
            'total_pages': max(1, -(-total // limit)), 'actual_label_counts': by_label,
            'pattern_counts': pattern_counts}


class PredictIn(BaseModel):
    text: str


def _predict(model, text):
    t0 = time.perf_counter()
    proba = model.predict_proba([text])[0]
    ms = (time.perf_counter() - t0) * 1000
    classes = list(model.classes_)
    pp = float(proba[classes.index('positif')])
    pn = float(proba[classes.index('negatif')])
    return {'label': 'positif' if pp >= pn else 'negatif', 'prob_positif': round(pp, 4),
            'prob_negatif': round(pn, 4), 'inference_ms': round(ms, 3)}


@app.post('/api/predict')
def predict(body: PredictIn):
    text = body.text.strip()
    if not text:
        raise HTTPException(400, 'Teks tidak boleh kosong')
    steps = preprocess_steps(text)
    model_text = steps['teks_model_negasi']
    if not model_text:
        raise HTTPException(422, 'Teks kosong setelah preprocessing (hanya berisi stopword/simbol).')
    nb = _predict(STATE['nb'], model_text)
    knn = _predict(STATE['knn'], model_text)
    return {'input': text, 'preprocessing': steps, 'naive_bayes': nb, 'knn': knn,
            'agree': nb['label'] == knn['label']}
