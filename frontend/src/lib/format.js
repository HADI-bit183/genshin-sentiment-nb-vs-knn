// Format angka gaya Indonesia (titik ribuan, koma desimal)
export const num = (v, d = 0) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v, d = 2) => `${num(v, d)}%`

// Palet orisinal: Deep Teal (Naive Bayes / Positif), Burnt Terracotta (KNN), Crimson (Negatif)
export const COLORS = {
  nb: '#0F766E',
  knn: '#C2410C',
  pos: '#0F766E',
  neg: '#BE123C',
  slate: '#71717A',
}

export const fmtDate = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
