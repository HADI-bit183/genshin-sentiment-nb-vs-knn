// Full-Article + Infobox Wikipedia QA Engine (Indonesia + English, CORS-native, 0 API key, unlimited RPM).
// Unlike /page/summary (which only returns the first intro paragraph and misses rectors, capitals, founders, dates),
// this module parses Wikipedia's structured Infobox fields (|rektor = ..., |ibu_kota = ..., |presiden = ...)
// AND scores all paragraphs in the full plaintext article against the user's specific question words!

const QUESTION_WORDS = new Set([
  'apa', 'apakah', 'siapa', 'siapakah', 'dimana', 'di', 'mana', 'kemana', 'darimana',
  'kapan', 'kapankah', 'mengapa', 'kenapa', 'bagaimana', 'gimana', 'berapa', 'berapakah',
  'yang', 'dan', 'atau', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'ini', 'itu', 'adalah',
  'ialah', 'merupakan', 'dalam', 'oleh', 'tentang', 'soal', 'mengenai', 'tolong', 'coba',
  'jelaskan', 'ceritakan', 'sebutkan', 'kasih', 'tahu', 'tau', 'dong', 'ya', 'sih', 'kah',
  'aja', 'saja', 'nya', 'saat', 'sekarang', 'terbaru', 'nama', 'arti', 'pengertian', 'definisi',
])

const ATTR_WORDS = new Set([
  'rektor', 'presiden', 'gubernur', 'bupati', 'walikota', 'pendiri', 'penemu', 'pencipta',
  'ibukota', 'ibu', 'kota', 'mata', 'uang', 'alamat', 'lokasi', 'sejarah', 'motto',
])

const LABEL_ID_MAP = {
  rector: 'Rektor',
  chancellor: 'Pimpinan',
  president: 'Presiden',
  governor: 'Gubernur',
  mayor: 'Wali Kota',
  capital: 'Ibu Kota',
  city: 'Kota',
  location: 'Lokasi',
  currency: 'Mata Uang',
  founder: 'Pendiri',
  founders: 'Pendiri',
  established: 'Didirikan',
  founded: 'Didirikan',
}
const ATTR_SYNONYMS = [
  { trigger: /\b(rektor|pimpinan)\b/, keys: ['rektor', 'rector', 'ketua', 'pimpinan', 'chancellor', 'president'] },
  { trigger: /\b(pendiri|pencipta|pembuat|penemu)\b/, keys: ['pendiri', 'founder', 'founders', 'pencipta', 'penemu', 'author', 'developer', 'designed_by'] },
  { trigger: /\b(presiden|kepala negara)\b/, keys: ['presiden', 'leader_name1', 'kepala_negara', 'president'] },
  { trigger: /\b(perdana menteri)\b/, keys: ['perdana_menteri', 'leader_name2', 'prime_minister'] },
  { trigger: /\b(gubernur)\b/, keys: ['gubernur', 'leader_name', 'leader_name1', 'governor'] },
  { trigger: /\b(wali\s*kota|bupati)\b/, keys: ['wali_kota', 'walikota', 'bupati', 'leader_name', 'mayor'] },
  { trigger: /\b(ibu\s*kota|ibukota)\b/, keys: ['ibu_kota', 'ibukota', 'capital', 'pusat_pemerintahan'] },
  { trigger: /\b(mata uang)\b/, keys: ['mata_uang', 'currency'] },
  { trigger: /\b(berdiri|didirikan|tanggal berdiri|tahun berdiri|rilis|dirilis)\b/, keys: ['berdiri', 'established', 'founded', 'dibentuk', 'released', 'tanggal_rilis', 'didirikan'] },
  { trigger: /\b(lokasi|alamat|letak)\b/, keys: ['lokasi', 'alamat', 'kota', 'location', 'city', 'provinsi', 'negara'] },
  { trigger: /\b(motto|semboyan|slogan)\b/, keys: ['motto', 'moto', 'semboyan', 'slogan'] },
  { trigger: /\b(ceo|direktur)\b/, keys: ['ceo', 'key_people', 'direktur', 'direktur_utama'] },
]

function cleanWikiMarkup(raw) {
  return String(raw || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^/>]*\/>/gi, '')
    .replace(/<br\s*\/?>/gi, ', ')
    .replace(/<[^>]+>/g, '')
    // Unwrap [[Target|Label]] -> Label, [[Target]] -> Target
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, '$1')
    // Clean simple templates like {{nowrap|...}}, {{URL|...}}, {{start date|1986|02|19}}
    .replace(/\{\{(?:nowrap|small|big|lang-[a-z]+)\|([^{}]+)\}\}/gi, '$1')
    .replace(/\{\{(?:start date and age|start date|birth date and age|birth date)(?:\|[a-z]+=\w+)*\|(\d{4})(?:\|(\d{1,2}))?(?:\|(\d{1,2}))?[^}]*\}\}/gi, (_, y, m, d) =>
      [d, m, y].filter(Boolean).join('-')
    )
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/'''?/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s*,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function splitSentencesID(text) {
  return String(text || '')
    .split(/(?<=[a-z0-9)"'])\.\s+(?=[A-Z0-9"'(])/g)
    .map((x) => x.trim())
    .filter(Boolean)
}

function parseInfobox(wikitext) {
  const fields = []
  const lines = String(wikitext || '').split('\n').slice(0, 480)
  for (const line of lines) {
    const m = line.match(/^\s*\|\s*([a-zA-Z0-9_ -]{2,32})\s*=\s*(.+)$/)
    if (!m) continue
    const rawKey = m[1].trim().toLowerCase().replace(/\s+/g, '_')
    if (/^(image|gambar|logo|map|peta|caption|ukuran|size|width|alt|pushpin|coor|website|situs)/i.test(rawKey)) {
      continue
    }
    const val = cleanWikiMarkup(m[2])
    if (val && val.length >= 2 && val.length <= 220 && !/^[|{}]/.test(val)) {
      fields.push({ key: rawKey, label: m[1].trim().replace(/_/g, ' '), value: val })
    }
  }
  return fields
}

function cleanPlainExtract(text) {
  return String(text || '')
    .replace(/\(\s*[;,]\s*[^)]*\)/g, '')
    .replace(/\([^)]*\/[^)]*\/[^)]*\)/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function extractCoreTokens(rawText) {
  return String(rawText || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !QUESTION_WORDS.has(w))
}

function extractEntitySearchQuery(rawText) {
  let s = String(rawText || '')
    .trim()
    .replace(/^(?:di\s+luar\s+(?:riset|penelitian)\s*[:\-]?\s*)/i, '')
    .replace(/[?!.]+$/g, '')
    .replace(
      /^(?:halo\s+|hai\s+|paimon\s+|tolong\s+|coba\s+)*(?:jelaskan\s+tentang|jelaskan|ceritakan\s+tentang|ceritakan|sebutkan|apa\s+yang\s+dimaksud\s+dengan|apa\s+itu|apakah\s+itu|apakah|apa|siapa\s+nama|siapakah\s+nama|siapakah|siapa\s+itu|siapa|dimana\s+letak|di\s+mana\s+letak|dimanakah|dimana|di\s+mana|kapankah|kapan|berapakah|berapa|pengertian\s+dari|pengertian|definisi)\s+/i,
      ''
    )
    .replace(/\s+(?:saat\s+ini|sekarang|terbaru|ya|dong|sih|kah)\s*$/i, '')
    .trim()

  // Also build an entity-only query with role/attribute words stripped so "rektor universitas X" finds "Universitas X"
  const entityOnly = s
    .replace(
      /^(?:rektor|wakil\s+rektor|presiden|wakil\s+presiden|gubernur|wali\s*kota|bupati|pendiri|penemu|pencipta|ceo|ibu\s*kota|ibukota|mata\s+uang|tanggal\s+berdiri|tahun\s+berdiri|sejarah|lokasi|alamat|motto)\s+(?:dari\s+|pada\s+)?/i,
      ''
    )
    .trim()

  return { fullQuery: s, entityQuery: entityOnly || s }
}

async function fetchWikiPageFull(lang, searchQuery, signal) {
  const sUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    searchQuery
  )}&srlimit=3&utf8=1&format=json&origin=*`
  const sRes = await fetch(sUrl, { signal })
  if (!sRes.ok) return null
  const sJson = await sRes.json()
  const candidates = sJson?.query?.search || []
  if (!candidates.length) return null

  for (const cand of candidates.slice(0, 2)) {
    if (!cand?.title) continue
    const pUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&prop=extracts|revisions|pageprops&explaintext=1&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(
      cand.title
    )}&format=json&origin=*`
    const pRes = await fetch(pUrl, { signal })
    if (!pRes.ok) continue
    const pJson = await pRes.json()
    const pages = pJson?.query?.pages || {}
    const page = Object.values(pages)[0]
    if (!page || page.missing !== undefined || page.pageprops?.disambiguation !== undefined) continue

    const extract = cleanPlainExtract(page.extract || '')
    if (!extract || extract.length < 60) continue
    const wikitext = page.revisions?.[0]?.slots?.main?.['*'] || ''
    const infobox = parseInfobox(wikitext)
    return { title: page.title, extract, infobox, lang }
  }
  return null
}

/**
 * Fetches structured Wikipedia context (Infobox + best matching paragraphs) for BOTH LLM RAG and direct QA.
 */
export async function queryWikipediaSmart(rawQuestion, signal) {
  const qLower = String(rawQuestion || '').toLowerCase()
  const coreTokens = extractCoreTokens(rawQuestion)
  if (!coreTokens.length) return null

  const { fullQuery, entityQuery } = extractEntitySearchQuery(rawQuestion)
  if (!entityQuery || entityQuery.length < 2) return null

  // Try entityQuery first (e.g. "Universitas Teknokrat Indonesia"), fallback to fullQuery
  const queriesToTry = entityQuery !== fullQuery ? [entityQuery, fullQuery] : [fullQuery]

  let page = null
  for (const lang of ['id', 'en']) {
    for (const qTry of queriesToTry) {
      try {
        const hit = await fetchWikiPageFull(lang, qTry, signal)
        if (!hit) continue
        // Verify relevance: distinctive entity tokens must appear in title or lead text
        const entityTokens = extractCoreTokens(entityQuery).filter((t) => !ATTR_WORDS.has(t))
        const checkTokens = entityTokens.length ? entityTokens : coreTokens
        const hay = `${hit.title} ${hit.extract.slice(0, 600)}`.toLowerCase()
        const matchCount = checkTokens.filter((t) => hay.includes(t)).length
        if (matchCount >= Math.max(1, Math.ceil(checkTokens.length * 0.7))) {
          page = hit
          break
        }
      } catch {
        /* ignore network/abort */
      }
    }
    if (page) break
  }

  if (!page) return null

  // 1. Check if question asks for a specific Infobox attribute (e.g., rektor, ibu kota, pendiri, presiden, gubernur)
  let matchedField = null
  for (const rule of ATTR_SYNONYMS) {
    if (rule.trigger.test(qLower)) {
      matchedField = page.infobox.find((f) =>
        rule.keys.some((k) => f.key === k || f.key.includes(k))
      )
      if (matchedField) break
    }
  }
  // Also check direct token match against infobox keys
  if (!matchedField) {
    matchedField = page.infobox.find((f) =>
      coreTokens.some((t) => t.length >= 4 && f.key.includes(t) && !page.title.toLowerCase().includes(t))
    )
  }

  // 2. Score paragraphs/sentences in the full article to find the most relevant explanation
  const paragraphs = page.extract
    .replace(/={2,}[^=]+={2,}/g, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 45)

  const introParagraph = paragraphs[0] || ''
  const scoredParas = paragraphs.slice(1).map((p) => {
    const pl = p.toLowerCase()
    let s = 0
    for (const t of coreTokens) {
      if (pl.includes(t)) s += page.title.toLowerCase().includes(t) ? 0.5 : 3
    }
    return { p, s }
  }).sort((a, b) => b.s - a.s)

  const bestExtraPara = scoredParas[0]?.s >= 2.5 ? scoredParas[0].p : ''

  // Build compact LLM context block
  const infoSummary = page.infobox
    .slice(0, 12)
    .map((f) => `${f.label}: ${f.value}`)
    .join(' | ')

  const llmContext = [
    `[Wikipedia ${page.lang.toUpperCase()}: ${page.title}]`,
    infoSummary ? `Data Ringkas (Infobox): ${infoSummary}` : '',
    `Ringkasan: ${introParagraph.slice(0, 650)}`,
    bestExtraPara ? `Kutipan Terkait: ${bestExtraPara.slice(0, 550)}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  // Build crisp, human-friendly formatted answer for direct fallback mode
  const introSentences = splitSentencesID(introParagraph)
  let formattedAnswer = ''

  if (matchedField) {
    const cleanLabel =
      LABEL_ID_MAP[matchedField.key] ||
      matchedField.label.charAt(0).toUpperCase() + matchedField.label.slice(1)
    formattedAnswer =
      `Berdasarkan data profil **${page.title}**, **${cleanLabel}** tercatat adalah **${matchedField.value}**.\n\n` +
      `- **Profil Singkat:** ${introSentences.slice(0, 2).join(' ')}`
  } else if (bestExtraPara) {
    const extraSents = splitSentencesID(bestExtraPara).slice(0, 2)
    formattedAnswer =
      `**${page.title}**\n\n` +
      `${introSentences.slice(0, 2).join(' ')}\n\n` +
      `- ${extraSents.join('\n- ')}`
  } else {
    const lead = introSentences[0] || introParagraph
    const rest = introSentences.slice(1, 4)
    formattedAnswer =
      `**${page.title}**\n\n` +
      lead +
      (rest.length ? `\n\n${rest.map((r) => `- ${r}`).join('\n')}` : '')
  }

  return {
    title: page.title,
    lang: page.lang,
    llmContext,
    formattedAnswer,
    source: `Pengetahuan Umum · Wikipedia (${page.title})`,
  }
}
