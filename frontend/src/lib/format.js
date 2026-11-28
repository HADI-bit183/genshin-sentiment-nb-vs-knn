// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

// Palet publikasi ilmiah (Oxford Navy, Warm Ochre, Botanical Teal, Brick Crimson)
export const COLORS = {
  nb: '#1e4d8c',
  nbLight: '#3b82f6',
  knn: '#b45309',
  knnLight: '#d97706',
  pos: '#0f766e',
  neg: '#b91c1c',
  slate: '#64748b',
}

export const fmtDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
