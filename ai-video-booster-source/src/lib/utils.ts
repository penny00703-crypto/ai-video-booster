export const formatNumber = (n: number) => n >= 100000000 ? `${(n / 100000000).toFixed(1)}亿` : n >= 10000 ? `${(n / 10000).toFixed(1)}万` : n.toLocaleString('zh-CN')
export const formatDate = (s: string) => s ? new Date(s).toLocaleDateString('zh-CN') : '—'
export const uid = () => crypto.randomUUID()

export async function copyText(text: string) {
  await navigator.clipboard.writeText(text)
}

export function download(name: string, content: string, type = 'application/json') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

export function topValues(values: string[], count = 5) {
  const map = new Map<string, number>()
  values.filter(Boolean).forEach(v => map.set(v, (map.get(v) || 0) + 1))
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, count)
}
