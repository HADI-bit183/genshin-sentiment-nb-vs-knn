import { SYSTEM_PROMPT } from './_prompt.js'

// Paimon AI chat endpoint (Vercel Function, Node.js runtime, Web-standard handler).
// Streams plain-text tokens from Google Gemini, grounded on the full JDMSI article + notebook.
// Env: GEMINI_API_KEY (wajib), GEMINI_MODEL (opsional, default gemini-2.5-flash)

const ALLOWED_ORIGINS = [
  'https://genshin-sentiment-nb-vs-knn.vercel.app',
  'https://hadi-bit183.github.io',
]

function corsHeaders(origin) {
  const ok =
    origin &&
    (ALLOWED_ORIGINS.includes(origin) ||
      /^https:\/\/genshin-sentiment-nb-vs-knn[a-z0-9-]*\.vercel\.app$/.test(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
  return {
    'Access-Control-Allow-Origin': ok ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  }
}

function json(status, body, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  })
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) })
}

export function GET(request) {
  return json(200, { ok: true, ai: Boolean(process.env.GEMINI_API_KEY) }, request.headers.get('origin'))
}

function sanitizeMessages(raw) {
  if (!Array.isArray(raw)) return null
  const msgs = raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }))
    .filter((m) => m.content.trim())
    .slice(-14)
  while (msgs.length && msgs[0].role !== 'user') msgs.shift()
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return null
  return msgs
}

async function callGemini(model, apiKey, contents) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.25,
        topP: 0.9,
        maxOutputTokens: 2048,
        ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 1024 } } : {}),
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    }),
  })
}

export async function POST(request) {
  const origin = request.headers.get('origin')
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return json(503, { error: 'ai_not_configured' }, origin)

  let body
  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'invalid_json' }, origin)
  }
  const messages = sanitizeMessages(body?.messages)
  if (!messages) return json(400, { error: 'invalid_messages' }, origin)

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const primary = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const models = [...new Set([primary, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'])]

  let upstream = null
  let lastStatus = 0
  for (const model of models) {
    try {
      const res = await callGemini(model, apiKey, contents)
      if (res.ok && res.body) {
        upstream = res
        break
      }
      lastStatus = res.status
      // 400 = bad request (prompt problem) -> no point retrying other models except for unsupported config
      if (res.status === 401 || res.status === 403) break
    } catch {
      lastStatus = 502
    }
  }
  if (!upstream) return json(502, { error: 'upstream_failed', status: lastStatus }, origin)

  const encoder = new TextEncoder()
  const decoder = new TextDecoder()

  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body.getReader()
      let buffer = ''
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          let idx
          while ((idx = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, idx).trim()
            buffer = buffer.slice(idx + 1)
            if (!line.startsWith('data:')) continue
            const payload = line.slice(5).trim()
            if (!payload || payload === '[DONE]') continue
            try {
              const evt = JSON.parse(payload)
              const parts = evt?.candidates?.[0]?.content?.parts || []
              for (const p of parts) {
                if (p.thought) continue
                if (typeof p.text === 'string' && p.text) controller.enqueue(encoder.encode(p.text))
              }
            } catch {
              /* ignore partial json */
            }
          }
        }
      } catch {
        controller.enqueue(encoder.encode('\n\n_(Koneksi ke AI terputus di tengah jawaban. Coba kirim ulang.)_'))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
      ...corsHeaders(origin),
    },
  })
}
