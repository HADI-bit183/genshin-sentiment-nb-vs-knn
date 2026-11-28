const BASE = import.meta.env?.BASE_URL || '/'

let _summary = null
let _reviews = null
let _errors = null
let _models = null

async function fetchJson(name) {
  const res = await fetch(`${BASE}data/${name}`)
  if (!res.ok) throw new Error(`Gagal memuat data statis (${name})`)
  return res.json()
}

function b64ToTyped(b64, TypedArr) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new TypedArr(bytes.buffer)
}

export async function staticGetSummary() {
  if (!_summary) _summary = await fetchJson('summary.json')
  return { ..._summary, _mode: 'static' }
}

export async function staticGetReviews({ page = 1, limit = 15, search = '', label = '', score = '' } = {}) {
  if (!_reviews) {
    const raw = await fetchJson('reviews.json')
    _reviews = raw.map(([reviewId, userName, at, content, sc, teks_bersih, teks_model, lab]) => ({
      reviewId,
      userName,
      at,
      content,
      score: sc,
      teks_bersih,
      teks_model,
      label: lab,
      _s: `${content} ${userName} ${teks_bersih}`.toLowerCase(),
    }))
  }

  const q = String(search || '').trim().toLowerCase()
  const lab = String(label || '').trim().toLowerCase()
  const sc = score !== undefined && score !== null && score !== '' && score !== 'all' ? Number(score) : null

  const filtered = _reviews.filter((r) => {
    if (q && !r._s.includes(q)) return false
    if ((lab === 'positif' || lab === 'negatif') && r.label !== lab) return false
    if (sc !== null && !Number.isNaN(sc) && r.score !== sc) return false
    return true
  })

  const total = filtered.length
  const p = Math.max(1, Number(page) || 1)
  const lim = Math.max(1, Number(limit) || 15)
  const start = (p - 1) * lim
  const items = filtered.slice(start, start + lim).map(({ _s, ...rest }) => rest)

  return {
    items,
    total,
    page: p,
    limit: lim,
    total_pages: Math.max(1, Math.ceil(total / lim)),
  }
}

export async function staticGetErrors({ page = 1, limit = 10, search = '' } = {}) {
  if (!_errors) {
    const raw = await fetchJson('errors.json')
    _errors = {
      ...raw,
      items: raw.items.map((r) => ({
        ...r,
        _s: `${r.content} ${r.userName}`.toLowerCase(),
      })),
    }
  }

  const q = String(search || '').trim().toLowerCase()
  const sub = q ? _errors.items.filter((r) => r._s.includes(q)) : _errors.items
  const total = sub.length
  const p = Math.max(1, Number(page) || 1)
  const lim = Math.max(1, Number(limit) || 10)
  const start = (p - 1) * lim
  const items = sub.slice(start, start + lim).map(({ _s, ...rest }) => rest)

  return {
    items,
    total,
    total_all: _errors.total_all,
    page: p,
    limit: lim,
    total_pages: Math.max(1, Math.ceil(total / lim)),
    actual_label_counts: _errors.actual_label_counts,
    pattern_counts: _errors.pattern_counts,
  }
}

async function ensureModels() {
  if (_models) return _models
  const raw = await fetchJson('models.json')
  const vocabMap = new Map()
  const knownRoots = new Set()
  raw.vocab.forEach((term, idx) => {
    vocabMap.set(term, idx)
    if (!term.includes(' ') && !term.startsWith('neg_')) knownRoots.add(term)
  })
  Object.values(raw.stems).forEach((s) => knownRoots.add(s))

  _models = {
    vocabMap,
    knownRoots,
    idf: b64ToTyped(raw.idf_b64, Float32Array),
    nbPrior: raw.nb_prior,
    nbNeg: b64ToTyped(raw.nb_neg_b64, Float32Array),
    nbPos: b64ToTyped(raw.nb_pos_b64, Float32Array),
    knnN: raw.knn_n,
    knnK: raw.knn_k,
    zeroRows: new Set(raw.knn_zero_rows || []),
    knnY: b64ToTyped(raw.knn_y_b64, Uint8Array),
    colPtr: b64ToTyped(raw.knn_col_ptr_b64, Uint32Array),
    rowIdx: b64ToTyped(raw.knn_row_idx_b64, Uint16Array),
    valU16: b64ToTyped(raw.knn_val_u16_b64, Uint16Array),
    slang: raw.slang,
    stopSet: new Set(raw.stopwords),
    negSet: new Set(raw.negasi),
    stems: raw.stems,
  }
  return _models
}

function stemWord(w, M) {
  if (M.negSet.has(w)) return w
  if (M.stems[w]) return M.stems[w]
  for (const suf of ['nya', 'kan', 'lah', 'kah', 'ku', 'mu', 'an']) {
    if (w.endsWith(suf) && w.length - suf.length >= 3) {
      const cand = w.slice(0, -suf.length)
      if (M.knownRoots.has(cand)) return cand
    }
  }
  return w
}

function gabungNegasi(tokens, negSet) {
  const out = []
  let i = 0
  while (i < tokens.length) {
    if (negSet.has(tokens[i]) && i + 1 < tokens.length && !negSet.has(tokens[i + 1])) {
      out.push(`neg_${tokens[i + 1]}`)
      i += 2
    } else {
      out.push(tokens[i])
      i += 1
    }
  }
  return out
}

function preprocessSteps(text, M) {
  const case_folding = String(text).toLowerCase()
  const t = case_folding
    .replace(/http\S+|www\S+/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/(.)\1{2,}/g, '$1')
  const cleaned = t.trim().split(/\s+/).filter(Boolean).join(' ')
  const tokens = cleaned ? cleaned.split(' ') : []
  const norm = []
  for (const w of tokens) {
    const mapped = M.slang[w] || w
    norm.push(...mapped.split(/\s+/).filter(Boolean))
  }
  const normalized = norm.join(' ')
  const noStop = norm.filter((w) => !M.stopSet.has(w) && w.length > 1)
  const stemmedTokens = noStop.map((w) => stemWord(w, M))
  const modelTokens = gabungNegasi(stemmedTokens, M.negSet)
  return {
    case_folding,
    cleaned,
    tokens,
    normalized,
    stopword_removed: noStop.join(' '),
    stemmed: stemmedTokens.join(' '),
    teks_model_negasi: modelTokens.join(' '),
  }
}

export async function staticPredict(rawText) {
  const text = String(rawText || '').trim()
  if (!text) throw new Error('Teks tidak boleh kosong')
  const M = await ensureModels()
  const steps = preprocessSteps(text, M)
  const modelText = steps.teks_model_negasi
  if (!modelText) {
    throw new Error('Teks kosong setelah preprocessing (hanya berisi stopword/simbol).')
  }

  // Build TF-IDF L2-normalized vector (unigram + bigram)
  const words = modelText.split(/\s+/).filter((w) => w.length >= 2)
  const counts = new Map()
  for (let i = 0; i < words.length; i++) {
    const u = M.vocabMap.get(words[i])
    if (u !== undefined) counts.set(u, (counts.get(u) || 0) + 1)
    if (i + 1 < words.length) {
      const b = M.vocabMap.get(`${words[i]} ${words[i + 1]}`)
      if (b !== undefined) counts.set(b, (counts.get(b) || 0) + 1)
    }
  }

  const vec = []
  let normSq = 0
  for (const [idx, cnt] of counts.entries()) {
    const val = cnt * M.idf[idx]
    vec.push([idx, val])
    normSq += val * val
  }
  const norm = Math.sqrt(normSq)
  if (norm > 0) {
    for (let i = 0; i < vec.length; i++) vec[i][1] /= norm
  }

  // 1. Multinomial Naive Bayes inference
  const tNb0 = performance.now()
  let jllNeg = M.nbPrior[0]
  let jllPos = M.nbPrior[1]
  for (let i = 0; i < vec.length; i++) {
    const [idx, val] = vec[i]
    jllNeg += val * M.nbNeg[idx]
    jllPos += val * M.nbPos[idx]
  }
  const maxJll = Math.max(jllNeg, jllPos)
  const eNeg = Math.exp(jllNeg - maxJll)
  const ePos = Math.exp(jllPos - maxJll)
  const nbProbPos = ePos / (eNeg + ePos)
  const nbProbNeg = eNeg / (eNeg + ePos)
  const nbMs = Math.max(0.05, performance.now() - tNb0)

  // 2. Cosine Distance KNN (K = 9, weights = distance)
  const tKnn0 = performance.now()
  const dots = new Float64Array(M.knnN)
  if (vec.length > 0) {
    for (let i = 0; i < vec.length; i++) {
      const [col, qVal] = vec[i]
      const start = M.colPtr[col]
      const end = M.colPtr[col + 1]
      for (let p = start; p < end; p++) {
        dots[M.rowIdx[p]] += qVal * (M.valU16[p] / 65535.0)
      }
    }
  }

  // Maintain top-K smallest cosine distances
  const K = M.knnK
  const topD = new Float64Array(K).fill(Infinity)
  const topY = new Uint8Array(K)

  for (let r = 0; r < M.knnN; r++) {
    const d = vec.length === 0 || M.zeroRows.has(r) ? 1.0 : Math.max(0.0, 1.0 - dots[r])
    if (d < topD[K - 1]) {
      let pos = K - 1
      while (pos > 0 && d < topD[pos - 1]) {
        topD[pos] = topD[pos - 1]
        topY[pos] = topY[pos - 1]
        pos--
      }
      topD[pos] = d
      topY[pos] = M.knnY[r]
    }
  }

  let zeroCount = 0
  for (let k = 0; k < K; k++) {
    if (topD[k] <= 1e-12) zeroCount++
  }

  let wPos = 0
  let wNeg = 0
  if (zeroCount > 0) {
    for (let k = 0; k < K; k++) {
      if (topD[k] <= 1e-12) {
        if (topY[k] === 1) wPos += 1
        else wNeg += 1
      }
    }
  } else {
    for (let k = 0; k < K; k++) {
      const w = 1.0 / topD[k]
      if (topY[k] === 1) wPos += w
      else wNeg += w
    }
  }
  const knnProbPos = wPos / (wPos + wNeg)
  const knnProbNeg = wNeg / (wPos + wNeg)
  const knnMs = Math.max(0.1, performance.now() - tKnn0)

  const nbRes = {
    label: nbProbPos >= nbProbNeg ? 'positif' : 'negatif',
    prob_positif: Number(nbProbPos.toFixed(4)),
    prob_negatif: Number(nbProbNeg.toFixed(4)),
    inference_ms: Number(nbMs.toFixed(3)),
  }
  const knnRes = {
    label: knnProbPos >= knnProbNeg ? 'positif' : 'negatif',
    prob_positif: Number(knnProbPos.toFixed(4)),
    prob_negatif: Number(knnProbNeg.toFixed(4)),
    inference_ms: Number(knnMs.toFixed(3)),
  }

  return {
    input: text,
    preprocessing: steps,
    naive_bayes: nbRes,
    knn: knnRes,
    agree: nbRes.label === knnRes.label,
  }
}
