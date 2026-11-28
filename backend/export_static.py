"""Ekspor data & parameter model ke frontend/public/data/ untuk mode statis (GitHub Pages)."""
import base64
import json
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from data_loader import load_dataset
from main import _compute_extra, _fmt_at, _tag_error
from paper_metrics import PAPER
from preprocessing import NEGASI, SLANG, STOPWORDS, stem_kata

ROOT = Path(__file__).resolve().parent.parent
ART = Path(__file__).resolve().parent / 'artifacts'
OUT = ROOT / 'frontend' / 'public' / 'data'


def _b64(arr: np.ndarray) -> str:
    return base64.b64encode(np.ascontiguousarray(arr).tobytes()).decode('ascii')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    df, path = load_dataset()
    df['n_kata'] = df['content'].str.split().str.len()

    # 1. summary.json
    live_path = ART / 'eval_live.json'
    live = json.loads(live_path.read_text()) if live_path.exists() else None
    summary_payload = {
        'paper': PAPER,
        'dataset': {
            'file': path.name,
            'rows': len(df),
            **_compute_extra(df),
        },
        'live_retrain_check': live,
    }
    (OUT / 'summary.json').write_text(json.dumps(summary_payload, ensure_ascii=False, separators=(',', ':')))

    # 2. errors.json (195 rows + pattern tags)
    err = pd.DataFrame(json.loads((ART / 'errors.json').read_text()))
    err['patterns'] = [_tag_error(r) for r in err.itertuples()]
    cols = ['reviewId', 'userName', 'at', 'content', 'score', 'teks_model', 'actual_label', 'pred_nb', 'pred_knn', 'patterns']
    err_payload = {
        'items': err[cols].to_dict(orient='records'),
        'total_all': len(err),
        'actual_label_counts': err['actual_label'].value_counts().to_dict(),
        'pattern_counts': pd.Series([p for ps in err['patterns'] for p in ps]).value_counts().to_dict(),
    }
    (OUT / 'errors.json').write_text(json.dumps(err_payload, ensure_ascii=False, separators=(',', ':')))

    # 3. reviews.json (compact rows for client-side pagination/filter)
    reviews_compact = [
        [r.reviewId, r.userName, _fmt_at(r.at), r.content, int(r.score), r.teks_bersih, r.teks_model, r.label]
        for r in df.itertuples()
    ]
    (OUT / 'reviews.json').write_text(json.dumps(reviews_compact, ensure_ascii=False, separators=(',', ':')))

    # 4. models.json (exact TF-IDF + MultinomialNB + CSC KNN + Sastrawi stem dictionary)
    nb = joblib.load(ART / 'model_nb.joblib')
    knn = joblib.load(ART / 'model_knn.joblib')
    vec = nb.named_steps['tfidf']
    clf_nb = nb.named_steps['clf']
    clf_knn = knn.named_steps['clf']

    vocab_size = len(vec.vocabulary_)
    vocab_list = [''] * vocab_size
    for term, idx in vec.vocabulary_.items():
        vocab_list[idx] = term

    X_csc = clf_knn._fit_X.tocsc()
    row_norms = np.asarray( np.sqrt(clf_knn._fit_X.multiply(clf_knn._fit_X).sum(axis=1)) ).ravel()
    zero_rows = np.where(row_norms == 0)[0].tolist()

    # Build stem dictionary from all unique words in raw content + slang targets
    unique_words = set()
    for text in df['content'].astype(str):
        t = re.sub(r'http\S+|www\S+', ' ', text.lower())
        t = re.sub(r'[^a-z\s]', ' ', t)
        t = re.sub(r'(.)\1{2,}', r'\1', t)
        for w in t.split():
            for nw in SLANG.get(w, w).split():
                if nw not in STOPWORDS and len(nw) > 1 and nw not in NEGASI:
                    unique_words.add(nw)

    stems = {}
    for w in sorted(unique_words):
        s = stem_kata(w)
        if s != w:
            stems[w] = s

    models_payload = {
        'vocab': vocab_list,
        'idf_b64': _b64(vec.idf_.astype(np.float32)),
        'nb_prior': [float(x) for x in clf_nb.class_log_prior_],
        'nb_neg_b64': _b64(clf_nb.feature_log_prob_[0].astype(np.float32)),
        'nb_pos_b64': _b64(clf_nb.feature_log_prob_[1].astype(np.float32)),
        'knn_n': int(X_csc.shape[0]),
        'knn_k': int(clf_knn.n_neighbors),
        'knn_zero_rows': zero_rows,
        'knn_y_b64': _b64(clf_knn._y.astype(np.uint8)),
        'knn_col_ptr_b64': _b64(X_csc.indptr.astype(np.uint32)),
        'knn_row_idx_b64': _b64(X_csc.indices.astype(np.uint16)),
        'knn_val_u16_b64': _b64(np.round(np.clip(X_csc.data, 0.0, 1.0) * 65535.0).astype(np.uint16)),
        'slang': SLANG,
        'stopwords': sorted(STOPWORDS),
        'negasi': sorted(NEGASI),
        'stems': stems,
    }
    (OUT / 'models.json').write_text(json.dumps(models_payload, ensure_ascii=False, separators=(',', ':')))

    for p in sorted(OUT.glob('*.json')):
        print(f'{p.name:15s} -> {p.stat().st_size / 1024:8.1f} KB')


if __name__ == '__main__':
    main()
