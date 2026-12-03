// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

// Coastal Discovery Design System Palette
export const COLORS = {
  nb: '#0284C7',
  nbDeep: '#006194',
  knn: '#F59E0B',
  knnDeep: '#D97706',
  pos: '#10B981',
  posDeep: '#047857',
  neg: '#F43F5E',
  negDeep: '#BE123C',
  navy: '#0B1C30',
  slate: '#94A3B8',
}

export const fmtDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
