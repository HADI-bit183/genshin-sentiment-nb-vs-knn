"""Replikasi pipeline preprocessing asli dari notebook penelitian."""
import re

from Sastrawi.StopWordRemover.StopWordRemoverFactory import StopWordRemoverFactory
from Sastrawi.Stemmer.StemmerFactory import StemmerFactory

NEGASI = {'tidak', 'bukan', 'belum', 'jangan', 'tanpa', 'kurang', 'tak'}

SLANG = {
    'ga': 'tidak', 'gak': 'tidak', 'nggak': 'tidak', 'ngga': 'tidak', 'gk': 'tidak', 'tdk': 'tidak', 'tak': 'tidak',
    'gabakal': 'tidak akan', 'gasuka': 'tidak suka', 'gabisa': 'tidak bisa', 'gaje': 'tidak jelas',
    'jgn': 'jangan', 'blm': 'belum', 'kagak': 'tidak', 'enggak': 'tidak',
    'klo': 'kalau', 'kalo': 'kalau', 'kl': 'kalau', 'yg': 'yang', 'dgn': 'dengan', 'utk': 'untuk', 'untk': 'untuk',
    'krn': 'karena', 'karna': 'karena', 'tp': 'tapi', 'cmn': 'cuma', 'cuman': 'cuma', 'bs': 'bisa',
    'udah': 'sudah', 'udh': 'sudah', 'dah': 'sudah', 'sdh': 'sudah', 'lg': 'lagi', 'lgi': 'lagi', 'emg': 'memang',
    'bgt': 'banget', 'bngt': 'banget', 'bgtt': 'banget', 'bgd': 'banget', 'sy': 'saya', 'gw': 'saya', 'gue': 'saya',
    'gua': 'saya', 'aku': 'saya', 'pake': 'pakai', 'pk': 'pakai', 'jg': 'juga', 'jga': 'juga', 'sm': 'sama', 'dr': 'dari',
    'trs': 'terus', 'trus': 'terus', 'bkn': 'bukan', 'org': 'orang', 'skrg': 'sekarang', 'sekrg': 'sekarang',
    'bnyk': 'banyak', 'sdkt': 'sedikit', 'mnding': 'mending', 'pdhl': 'padahal', 'spy': 'supaya', 'biar': 'supaya',
    'bgs': 'bagus', 'jlk': 'jelek', 'mantul': 'mantap', 'mantab': 'mantap', 'kerenn': 'keren', 'thx': 'terima kasih',
    'makasih': 'terima kasih', 'tks': 'terima kasih', 'plis': 'tolong', 'pls': 'tolong', 'please': 'tolong',
    'lemot': 'lambat', 'ngelag': 'lag', 'ngelek': 'lag', 'lagging': 'lag', 'nge-lag': 'lag', 'uninstal': 'uninstall',
    'donwolod': 'download', 'donlod': 'download', 'rungkad': 'rugi',
}

STOPWORDS = set(StopWordRemoverFactory().get_stop_words()) - NEGASI  # kata negasi dipertahankan
_stemmer = StemmerFactory().create_stemmer()
_stem_cache = {}


def stem_kata(w):
    if w in NEGASI:
        return w
    if w not in _stem_cache:
        _stem_cache[w] = _stemmer.stem(w)
    return _stem_cache[w]


def gabung_negasi(tokens):
    """'tidak bagus' -> 'neg_bagus'"""
    out, i = [], 0
    while i < len(tokens):
        if tokens[i] in NEGASI and i + 1 < len(tokens) and tokens[i + 1] not in NEGASI:
            out.append('neg_' + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out


def preprocess_steps(text):
    """Jalankan pipeline bertahap dan kembalikan output setiap tahap."""
    case_folding = str(text).lower()
    t = re.sub(r'http\S+|www\S+', ' ', case_folding)
    t = re.sub(r'[^a-z\s]', ' ', t)
    t = re.sub(r'(.)\1{2,}', r'\1', t)
    cleaned = ' '.join(t.split())
    tokens = t.split()
    norm = []
    for w in tokens:
        norm.extend(SLANG.get(w, w).split())
    normalized = ' '.join(norm)
    no_stop = [w for w in norm if w not in STOPWORDS and len(w) > 1]
    stemmed_tokens = [stem_kata(w) for w in no_stop]
    model_tokens = gabung_negasi(stemmed_tokens)
    return {
        'case_folding': case_folding,
        'cleaned': cleaned,
        'tokens': tokens,
        'normalized': normalized,
        'stopword_removed': ' '.join(no_stop),
        'stemmed': ' '.join(stemmed_tokens),
        'teks_model_negasi': ' '.join(model_tokens),
    }


def preprocess(text):
    return preprocess_steps(text)['teks_model_negasi']
