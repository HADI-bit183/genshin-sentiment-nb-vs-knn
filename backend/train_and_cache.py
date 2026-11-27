"""Latih ulang & cache dua pipeline terbaik penelitian (NB + SMOTE dan KNN cosine).

Jalankan sekali:  python train_and_cache.py
Output -> backend/artifacts/{model_nb.joblib, model_knn.joblib, errors.json, eval_live.json}
"""
import json
import time
from pathlib import Path

import numpy as np
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline
from scipy.stats import binomtest
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (accuracy_score, confusion_matrix,
                             precision_recall_fscore_support)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.neighbors import KNeighborsClassifier
import joblib

from data_loader import load_dataset

RANDOM_STATE = 42
ART = Path(__file__).resolve().parent / 'artifacts'


def build_nb():
    return Pipeline([('tfidf', TfidfVectorizer(min_df=2, ngram_range=(1, 2))),
                     ('smote', SMOTE(random_state=RANDOM_STATE)),
                     ('clf', MultinomialNB(alpha=0.5))])


def build_knn():
    return Pipeline([('tfidf', TfidfVectorizer(min_df=2, ngram_range=(1, 2))),
                     ('clf', KNeighborsClassifier(n_neighbors=9, weights='distance',
                                                  metric='cosine', algorithm='brute'))])


def evaluate(name, model, X_train, y_train, X_test, y_test):
    t0 = time.perf_counter(); model.fit(X_train, y_train); t_train = time.perf_counter() - t0
    t0 = time.perf_counter(); pred = model.predict(X_test); t_pred = time.perf_counter() - t0
    p, r, f, _ = precision_recall_fscore_support(y_test, pred, average='macro', zero_division=0)
    cm = confusion_matrix(y_test, pred, labels=['negatif', 'positif'])
    res = {'model': name, 'accuracy': accuracy_score(y_test, pred), 'precision_macro': p,
           'recall_macro': r, 'f1_macro': f, 'train_sec': t_train, 'predict_sec': t_pred,
           'confusion_matrix': cm.tolist()}
    print(f"{name:12s} acc={res['accuracy']:.4f} f1={f:.4f} cm={cm.tolist()} "
          f"train={t_train:.3f}s pred={t_pred:.3f}s")
    return np.asarray(pred), res


def main():
    ART.mkdir(exist_ok=True)
    df, path = load_dataset()
    print(f'Dataset: {path.name} | {len(df)} baris')
    df = df[df['teks_model'].str.strip() != ''].reset_index(drop=True)

    X, y = df['teks_model'], df['label']
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y)
    print(f'Train: {len(X_train)} | Test: {len(X_test)} | '
          f'Test dist: {y_test.value_counts().to_dict()}')

    nb, knn = build_nb(), build_knn()
    pred_nb, res_nb = evaluate('Naive Bayes', nb, X_train, y_train, X_test, y_test)
    pred_knn, res_knn = evaluate('KNN', knn, X_train, y_train, X_test, y_test)

    yt = np.asarray(y_test)
    ok_nb, ok_knn = pred_nb == yt, pred_knn == yt
    b, c = int((ok_nb & ~ok_knn).sum()), int((~ok_nb & ok_knn).sum())
    p_val = binomtest(min(b, c), b + c, 0.5).pvalue if b + c else 1.0
    print(f'McNemar: b={b} c={c} p={p_val:.6f}')

    both_wrong = ~ok_nb & ~ok_knn
    idx = X_test.index[both_wrong]
    errors = []
    for i, pn, pk in zip(idx, pred_nb[both_wrong], pred_knn[both_wrong]):
        row = df.loc[i]
        errors.append({'reviewId': row['reviewId'], 'userName': row['userName'],
                       'at': row['at'].isoformat() if not isinstance(row['at'], float) and row['at'] is not None and str(row['at']) != 'NaT' else None,
                       'content': row['content'], 'score': int(row['score']),
                       'teks_model': row['teks_model'], 'actual_label': row['label'],
                       'pred_nb': str(pn), 'pred_knn': str(pk)})
    print(f'Salah di kedua model: {len(errors)}')

    joblib.dump(nb, ART / 'model_nb.joblib')
    joblib.dump(knn, ART / 'model_knn.joblib')
    (ART / 'errors.json').write_text(json.dumps(errors, ensure_ascii=False, indent=1))
    (ART / 'eval_live.json').write_text(json.dumps({
        'dataset_file': path.name, 'n_total': len(df), 'n_train': len(X_train), 'n_test': len(X_test),
        'naive_bayes': res_nb, 'knn': res_knn,
        'mcnemar': {'nb_right_knn_wrong': b, 'nb_wrong_knn_right': c, 'p_value': p_val},
        'n_both_wrong': len(errors)}, indent=1))
    print('Artefak tersimpan di', ART)


if __name__ == '__main__':
    main()
