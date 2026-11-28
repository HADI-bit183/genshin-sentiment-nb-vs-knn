// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

// Palet warna persis mengikuti referensi UI minimalis (Coral, Amber, Petrol Teal, Sage Mint, Deep Indigo)
export const COLORS = {
  nb: '#127488',
  nbLight: '#3898ac',
  knn: '#f5b841',
  knnLight: '#f7c96e',
  pos: '#127488',
  mint: '#7ac2ab',
  neg: '#eb5e55',
  crimson: '#b81d2c',
  navy: '#2e294e',
  plum: '#8b3d88',
  blue: '#2b50aa',
  slate: '#94a3b8',
}

export const fmtDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
