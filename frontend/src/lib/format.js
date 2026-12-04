// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

// Palet Mint-Aurora + Ink + Warm Amber + Coral Rose
export const COLORS = {
  nb: '#111111',
  nbMint: '#10B981',
  knn: '#F59E0B',
  pos: '#10B981',
  neg: '#EF4444',
  slate: '#9CA3AF',
}

export const fmtDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
