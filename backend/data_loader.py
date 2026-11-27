"""Pencarian & pembacaan dataset bersih dengan fallback nama file."""
from pathlib import Path

import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent
CANDIDATES = ['data_bersih_genshin (1).xlsx', 'data_bersih_genshin.xlsx', 'data_bersih_genshin.csv']
COLUMNS = ['reviewId', 'userName', 'at', 'content', 'score', 'teks_bersih', 'teks_model', 'label']


def find_dataset():
    for base in (ROOT_DIR, BACKEND_DIR):
        for name in CANDIDATES:
            p = base / name
            if p.exists():
                return p
    raise FileNotFoundError(
        f"Dataset tidak ditemukan. Letakkan salah satu dari {CANDIDATES} di {ROOT_DIR}")


def load_dataset():
    path = find_dataset()
    if path.suffix.lower() == '.csv':
        df = pd.read_csv(path)
    else:
        df = pd.read_excel(path, engine='openpyxl')
    missing = [c for c in COLUMNS if c not in df.columns]
    if missing:
        raise ValueError(f'Kolom hilang pada dataset: {missing}')
    df = df[COLUMNS].copy()
    for c in ['userName', 'content', 'teks_bersih', 'teks_model', 'label', 'reviewId']:
        df[c] = df[c].fillna('').astype(str)
    df['score'] = pd.to_numeric(df['score'], errors='coerce').fillna(0).astype(int)
    df['at'] = pd.to_datetime(df['at'], errors='coerce')
    return df, path
