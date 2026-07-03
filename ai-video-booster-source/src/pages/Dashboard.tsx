import { ArrowRight, Flame, Radar, Sparkles, TrendingUp } from 'lucide-react'
import type { AppData } from '../types'
import { formatDate, topValues } from '../lib/utils'
import { Metric, Stars } from '../components/ui'
import type { Page } from '../components/Sidebar'

export function Dashboard({ data, go }: { data: AppData; go: (p: Page) => void }) {
  const week = Date.now() - 7 * 86400000
  const high = data.videos.filter(v => v.rating >= 4)
  const recent = data.videos.filter(v => new Date(v.createdAt).getTime() >= week)
  const niches = topValues(data.videos.map(v => v.niche))
  const conflicts = topValues(data.videos.map(v => v.conflictType))
  const direction = high.length ? topValues(high.map(v => v.niche),1)[0]?.[0] || '继续积累样本' : '先积累 5 条高质量样本'
  return <div className="page">
    <header className="page-header"><div><span className="eyebrow">DAILY SIGNAL</span><h1>早上好，今天追什么热点？</h1><p>把灵感变成可验证的内容假设，而不是收藏夹里的灰。</p></div><button className="btn btn-primary" onClick={() => go('videos')}><Radar size={17}/> 新增爆款</button></header>
    <section className="metrics-grid"><Metric label="参考样本" value={data.videos.length} hint="累计记录"/><Metric label="高价值样本" value={high.length} hint="4星及以上"/><Metric label="近7天新增" value={recent.length} hint="保持雷达灵敏"/><Metric label="待复盘作品" value={data.reviews.length} hint="自有作品"/></section>
    <section className="signal-banner"><div className="signal-icon"><Sparkles/></div><div><span>当前最值得继续的方向</span><h2>{direction}</h2><p>{high.length ? `来自 ${high.length} 条高星样本的共同信号。建议下一条只测试一个新变量。` : '记录时重点补齐钩子、冲突和反转，3条后就能看到初步模式。'}</p></div><button onClick={() => go('topics')}>去生成选题 <ArrowRight size={16}/></button></section>
    <div className="dashboard-grid">
      <section className="panel"><div className="section-head"><div><span className="eyebrow">CONTENT MAP</span><h2>赛道热度</h2></div><TrendingUp size={20}/></div>{niches.length ? <div className="rank-list">{niches.map(([name,count],i) => <div key={name}><b>0{i+1}</b><span>{name}</span><div className="bar"><i style={{width:`${Math.max(12,count/(niches[0][1])*100)}%`}}/></div><em>{count}</em></div>)}</div> : <Blank text="记录后自动形成你的赛道分布"/>}</section>
      <section className="panel"><div className="section-head"><div><span className="eyebrow">STORY ENGINE</span><h2>冲突结构</h2></div><Flame size={20}/></div>{conflicts.length ? <div className="tag-cloud">{conflicts.map(([name,count]) => <span key={name}>{name}<b>{count}</b></span>)}</div> : <Blank text="冲突不是吵架，是目标与阻力的碰撞"/>}</section>
      <section className="panel recent-panel"><div className="section-head"><div><span className="eyebrow">RECENT CAPTURES</span><h2>最近捕获</h2></div><button className="text-btn" onClick={() => go('videos')}>查看全部 <ArrowRight size={15}/></button></div>{data.videos.length ? <div className="recent-list">{data.videos.slice(0,4).map(v => <div key={v.id}><span className="platform-badge">{v.platform || '未分类'}</span><div><strong>{v.title}</strong><small>{v.niche || '未设赛道'} · {formatDate(v.createdAt)}</small></div><Stars value={v.rating}/></div>)}</div> : <Blank text="第一条样本，会让整个工作台开始转动"/>}</section>
    </div>
  </div>
}
function Blank({text}:{text:string}) { return <div className="mini-blank"><Radar size={25}/><p>{text}</p></div> }
