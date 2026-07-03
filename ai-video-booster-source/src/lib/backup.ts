import type { AppData } from '../types'

export const RECOVERY_KEY = 'viral-radar-recovery-v1'

export type BackupFile = {
  app: 'viral-video-radar'
  version: 1
  exportedAt: string
  data: AppData
}

export type BackupPreview = {
  file: BackupFile
  counts: { videos: number; topics: number; scripts: number; reviews: number }
}

const emptyData = (): AppData => ({ videos: [], topics: [], scripts: [], reviews: [] })
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export function createBackup(data: AppData): BackupFile {
  return { app: 'viral-video-radar', version: 1, exportedAt: new Date().toISOString(), data }
}

export function parseBackup(text: string): BackupPreview {
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch { throw new Error('这不是有效的 JSON 文件') }
  if (!isObject(parsed)) throw new Error('备份文件结构不正确')

  // 同时兼容第一版直接导出的 AppData，以及新版带元信息的备份文件。
  const candidate = parsed.app === 'viral-video-radar' && isObject(parsed.data) ? parsed.data : parsed
  if (!isObject(candidate)) throw new Error('备份文件中没有找到工作区数据')

  const keys: (keyof AppData)[] = ['videos', 'topics', 'scripts', 'reviews']
  for (const key of keys) {
    if (candidate[key] !== undefined && !Array.isArray(candidate[key])) throw new Error(`“${key}”数据格式不正确`)
  }

  const data: AppData = { ...emptyData(), ...Object.fromEntries(keys.map(key => [key, candidate[key] || []])) } as AppData
  for (const key of keys) {
    if (data[key].some(item => !isObject(item) || typeof item.id !== 'string')) throw new Error(`“${key}”中存在无法识别的记录`)
  }

  const file: BackupFile = {
    app: 'viral-video-radar', version: 1,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    data,
  }
  return { file, counts: { videos: data.videos.length, topics: data.topics.length, scripts: data.scripts.length, reviews: data.reviews.length } }
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  const map = new Map(current.map(item => [item.id, item]))
  incoming.forEach(item => map.set(item.id, item))
  return [...map.values()]
}

export function mergeData(current: AppData, incoming: AppData): AppData {
  return {
    videos: mergeById(current.videos, incoming.videos), topics: mergeById(current.topics, incoming.topics),
    scripts: mergeById(current.scripts, incoming.scripts), reviews: mergeById(current.reviews, incoming.reviews),
  }
}

export function saveRecoverySnapshot(data: AppData) {
  localStorage.setItem(RECOVERY_KEY, JSON.stringify(createBackup(data)))
}

export function readRecoverySnapshot(): BackupPreview | null {
  const raw = localStorage.getItem(RECOVERY_KEY)
  if (!raw) return null
  try { return parseBackup(raw) } catch { return null }
}
