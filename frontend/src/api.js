import axios from 'axios'

// Default: proxy Vite (/api -> http://127.0.0.1:8000). Override via VITE_API_URL.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
})

export const getSummary = () => api.get('/api/summary').then((r) => r.data)
export const getReviews = (params) => api.get('/api/reviews', { params }).then((r) => r.data)
export const getErrors = (params) => api.get('/api/errors', { params }).then((r) => r.data)
export const predict = (text) => api.post('/api/predict', { text }).then((r) => r.data)

export const errMsg = (e) =>
  e?.response?.data?.detail || e?.message || 'Gagal menghubungi server backend (port 8000).'
