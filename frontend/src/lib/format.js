// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

export const COLORS = {
  nb: '#4f46e5',
  nbLight: '#818cf8',
  knn: '#f59e0b',
  knnLight: '#fbbf24',
  pos: '#10b981',
  neg: '#f43f5e',
  slate: '#64748b',
}

export const fmtDate = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
