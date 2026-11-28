import axios from 'axios'
import {
  staticGetSummary,
  staticGetReviews,
  staticGetErrors,
  staticPredict,
} from './lib/staticEngine'

const customApiUrl = import.meta.env?.VITE_API_URL || ''
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

// Gunakan FastAPI saat di localhost atau VITE_API_URL disetel; gunakan mode statis langsung di GitHub Pages
const preferBackend = Boolean(customApiUrl) || isLocalHost

export const api = axios.create({
  baseURL: customApiUrl,
  timeout: 15000,
})

export const getSummary = async () => {
  if (!preferBackend) return staticGetSummary()
  try {
    const r = await api.get('/api/summary')
    return { ...r.data, _mode: 'fastapi' }
  } catch {
    return staticGetSummary()
  }
}

export const getReviews = async (params) => {
  if (!preferBackend) return staticGetReviews(params)
  try {
    const r = await api.get('/api/reviews', { params })
    return r.data
  } catch {
    return staticGetReviews(params)
  }
}

export const getErrors = async (params) => {
  if (!preferBackend) return staticGetErrors(params)
  try {
    const r = await api.get('/api/errors', { params })
    return r.data
  } catch {
    return staticGetErrors(params)
  }
}

export const predict = async (text) => {
  if (!preferBackend) return staticPredict(text)
  try {
    const r = await api.post('/api/predict', { text })
    return r.data
  } catch (e) {
    if (e?.response?.status === 400 || e?.response?.status === 422) throw e
    return staticPredict(text)
  }
}

export const errMsg = (e) =>
  e?.response?.data?.detail || e?.message || 'Terjadi kesalahan saat memproses permintaan.'
