import type { FormEvent } from 'react'
import { useState } from 'react'
import type { Video } from '../types'

const platforms = ['抖音','快手','视频号','小红书','B站','YouTube','TikTok','其他']
const field = (label: string, key: keyof Video, placeholder = '', type = 'text') => ({ label, key, placeholder, type })

export function VideoForm({ initial, onSave, onCancel }: { initial: Video; onSave: (v: Video) => void; onCancel: () => void }) {
  const [v, setV] = useState(initial)
  const set = (key: keyof Video, value: string | number | boolean) => setV(old => ({ ...old, [key]: value }))
  const basic = [field('账号名称','account','例如：某某观察局'), field('视频链接','url','https://...','url'), field('发布时间','publishDate','','date'), field('赛道','niche','如：情感、萌宠、职场'), field('题材','theme','如：身份反转'), field('标题','title','视频标题'), field('时长','duration','如：45秒')]
  const stats = [field('播放量','views','','number'), field('点赞数','likes','','number'), field('评论数','comments','','number'), field('收藏数','favorites','','number'), field('分享数','shares','','number')]
  const structure = [field('前3秒钩子','hook','开头发生了什么？'), field('冲突类型','conflictType','如：身份、利益、认知冲突'), field('第一次反转时间','firstTwistTime','如：第12秒'), field('反转方式','twistMethod','隐藏信息如何揭示？'), field('结局类型','endingType','如：开放式、爽点闭环'), field('评论区高频关键词','commentKeywords','用逗号分隔')]
  function render(f: ReturnType<typeof field>) { return <label key={f.key}><span>{f.label}</span><input required={f.key === 'title'} type={f.type} value={String(v[f.key] ?? '')} placeholder={f.placeholder} onChange={e => set(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)}/></label> }
  function submit(e: FormEvent) { e.preventDefault(); onSave(v) }
  return <form className="form" onSubmit={submit}>
    <div className="form-section"><h3>基础信息</h3><div className="form-grid"><label><span>平台</span><select value={v.platform} onChange={e => set('platform',e.target.value)}><option value="">请选择</option>{platforms.map(p => <option key={p}>{p}</option>)}</select></label>{basic.map(render)}</div></div>
    <div className="form-section"><h3>数据表现</h3><div className="form-grid stats-grid">{stats.map(render)}</div></div>
    <div className="form-section"><h3>内容拆解</h3><div className="form-grid">{structure.map(render)}<label><span>模仿价值</span><select value={v.rating} onChange={e => set('rating',Number(e.target.value))}>{[1,2,3,4,5].map(n => <option value={n} key={n}>{n} 星</option>)}</select></label><label className="check"><input type="checkbox" checked={v.isSeries} onChange={e => set('isSeries',e.target.checked)}/><span>这是系列内容</span></label></div></div>
    <div className="form-section"><h3>我的判断</h3><div className="form-grid one">{([['summary','一句话总结','一句话说清它为什么有效'],['learnings','可借鉴点','可迁移的结构、节奏、情绪'],['improvements','可改进点','如果重做，你会调整什么']] as const).map(([k,l,p]) => <label key={k}><span>{l}</span><textarea value={v[k]} placeholder={p} onChange={e => set(k,e.target.value)}/></label>)}</div></div>
    <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={onCancel}>取消</button><button className="btn btn-primary">保存记录</button></div>
  </form>
}
