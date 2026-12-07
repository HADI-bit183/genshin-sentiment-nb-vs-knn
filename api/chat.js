import { SYSTEM_PROMPT } from './_prompt.js'

// Paimon AI serverless endpoint (Vercel Function, Node.js runtime).
// 1) Uses Google Gemini if GEMINI_API_KEY is configured.
// 2) Otherwise streams directly from OVHcloud's OpenAI-compatible 70B/72B/120B/397B LLM pool (zero API key required!).

const OVH_ENDPOINT = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions'
const OVH_MODELS = [
  'Meta-Llama-3_3-70B-Instruct',
  'Qwen2.5-VL-72B-Instruct',
  'Mistral-Small-3.2-24B-Instruct-2506',
  'gpt-oss-120b',
  'Qwen3.5-397B-A17B',
  'gpt-oss-20b',
  'Olala-v1.0-mini-7A1B',
]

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
  return json(200, { ok: true, mode: process.env.GEMINI_API_KEY ? 'gemini' : 'ovh-llm-pool' }, request.headers.get('origin'))
}

function sanitizeMessages(raw) {
  if (!Array.isArray(raw)) return null
  const msgs = raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }))
    .filter((m) => m.content.trim())
    .slice(-10)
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
      },
    }),
  })
}

async function callOvhModel(model, messages) {
  return fetch(OVH_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.2,
      max_tokens: 1800,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT.slice(0, 28000) },
        ...messages,
      ],
    }),
  })
}

export async function POST(request) {
  const origin = request.headers.get('origin')
  let body
  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'invalid_json' }, origin)
  }
  const messages = sanitizeMessages(body?.messages)
  if (!messages) return json(400, { error: 'invalid_messages' }, origin)

  const encoder = new TextEncoder()
  const decoder = new TextDecoder()

  // A) Prefer Gemini if GEMINI_API_KEY is set
  const geminiKey = process.env.GEMINI_API_KEY
  if (geminiKey) {
    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))
    for (const model of ['gemini-2.5-flash', 'gemini-2.5-flash-lite']) {
      try {
        const res = await callGemini(model, geminiKey, contents)
        if (res.ok && res.body) {
          const stream = new ReadableStream({
            async start(controller) {
              const reader = res.body.getReader()
              let buf = ''
              try {
                while (true) {
                  const { done, value } = await reader.read()
                  if (done) break
                  buf += decoder.decode(value, { stream: true })
                  let idx
                  while ((idx = buf.indexOf('\n')) >= 0) {
                    const line = buf.slice(0, idx).trim()
                    buf = buf.slice(idx + 1)
                    if (!line.startsWith('data:')) continue
                    const payload = line.slice(5).trim()
                    if (!payload || payload === '[DONE]') continue
                    try {
                      const evt = JSON.parse(payload)
                      for (const p of evt?.candidates?.[0]?.content?.parts || []) {
                        if (!p.thought && typeof p.text === 'string' && p.text) {
                          controller.enqueue(encoder.encode(p.text))
                        }
                      }
                    } catch {}
                  }
                }
              } finally {
                controller.close()
              }
            },
          })
          return new Response(stream, {
            status: 200,
            headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders(origin) },
          })
        }
      } catch {}
    }
  }

  // B) Zero-Key Multi-Model OpenAI-SSE Pool (OVHcloud AI Endpoints)
  const offset = Math.floor(Math.random() * OVH_MODELS.length)
  for (let i = 0; i < OVH_MODELS.length; i++) {
    const model = OVH_MODELS[(offset + i) % OVH_MODELS.length]
    try {
      const res = await callOvhModel(model, messages)
      if (!res.ok || !res.body) continue
      const stream = new ReadableStream({
        async start(controller) {
          const reader = res.body.getReader()
          let buf = ''
          try {
            while (true) {
              const { done, value } = await reader.read()
              if (done) break
              buf += decoder.decode(value, { stream: true })
              let idx
              while ((idx = buf.indexOf('\n')) >= 0) {
                const line = buf.slice(0, idx).trim()
                buf = buf.slice(idx + 1)
                if (!line.startsWith('data:')) continue
                const payload = line.slice(5).trim()
                if (!payload || payload === '[DONE]') continue
                try {
                  const evt = JSON.parse(payload)
                  const txt = evt?.choices?.[0]?.delta?.content
                  if (typeof txt === 'string' && txt) controller.enqueue(encoder.encode(txt))
                } catch {}
              }
            }
          } finally {
            controller.close()
          }
        },
      })
      return new Response(stream, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders(origin) },
      })
    } catch {}
  }

  return json(502, { error: 'all_models_busy' }, origin)
}
