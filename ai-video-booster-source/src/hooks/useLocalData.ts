import { useEffect, useState } from 'react'
import type { AppData } from '../types'

const KEY = 'viral-radar-data-v1'
const initial: AppData = { videos: [], topics: [], scripts: [], reviews: [] }

export function useLocalData() {
  const [data, setData] = useState<AppData>(() => {
    try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || '{}') } }
    catch { return initial }
  })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)) }, [data])
  return { data, setData }
}
