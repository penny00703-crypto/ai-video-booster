import type { Video } from '../types'
import { emptyVideo } from '../types'

const columns: [keyof Video, string][] = [
  ['platform','平台'],['account','账号名称'],['url','视频链接'],['publishDate','发布时间'],['niche','赛道'],
  ['theme','题材'],['title','标题'],['duration','时长'],['views','播放量'],['likes','点赞数'],['comments','评论数'],
  ['favorites','收藏数'],['shares','分享数'],['hook','前3秒钩子'],['conflictType','冲突类型'],
  ['firstTwistTime','第一次反转时间'],['twistMethod','反转方式'],['endingType','结局类型'],['isSeries','是否系列'],
  ['commentKeywords','评论区高频关键词'],['summary','我的一句话总结'],['rating','模仿星级'],
  ['learnings','可借鉴点'],['improvements','可改进点'],
]

const quote = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`

export function videosToCsv(videos: Video[]) {
  return '\uFEFF' + [columns.map(c => quote(c[1])).join(','), ...videos.map(v => columns.map(([k]) => quote(v[k])).join(','))].join('\n')
}

function parseRows(text: string) {
  const clean = text.replace(/^\uFEFF/, '')
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (quoted && ch === '"' && clean[i + 1] === '"') { cell += '"'; i++ }
    else if (ch === '"') quoted = !quoted
    else if (ch === ',' && !quoted) { row.push(cell); cell = '' }
    else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && clean[i + 1] === '\n') i++
      row.push(cell); if (row.some(Boolean)) rows.push(row); row = []; cell = ''
    } else cell += ch
  }
  row.push(cell); if (row.some(Boolean)) rows.push(row)
  return rows
}

export function csvToVideos(text: string): Video[] {
  const rows = parseRows(text); if (rows.length < 2) return []
  const headers = rows[0]
  return rows.slice(1).map(row => {
    const v = emptyVideo()
    columns.forEach(([key, label]) => {
      const raw = row[headers.indexOf(label)] ?? ''
      if (['views','likes','comments','favorites','shares','rating'].includes(key)) (v as unknown as Record<string, unknown>)[key] = Number(raw) || 0
      else if (key === 'isSeries') v.isSeries = ['true','是','1'].includes(raw.toLowerCase())
      else (v as unknown as Record<string, unknown>)[key] = raw
    })
    return v
  })
}
