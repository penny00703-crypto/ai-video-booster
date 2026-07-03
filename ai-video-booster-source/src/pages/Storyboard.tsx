import { Film, Layers3, Sparkles } from 'lucide-react'
import { useState } from 'react'
import type { AppData } from '../types'
import { PromptBox } from '../components/ui'
import { storyboardPrompt, videoPrompt } from '../prompts'

export function Storyboard({data}:{data:AppData}) {
  const [scriptId,setScriptId]=useState(data.scripts[0]?.id||''),[tab,setTab]=useState<'board'|'video'>('board')
  const script=data.scripts.find(s=>s.id===scriptId)
  return <div className="page"><header className="page-header"><div><span className="eyebrow">SHOT DESIGN</span><h1>分镜与视频提示词</h1><p>把剧本转换成镜头级、可保持一致性的生成指令。</p></div></header>
    <div className="storyboard-top"><label><span>选择已保存剧本</span><select value={scriptId} onChange={e=>setScriptId(e.target.value)}><option value="">请选择</option>{data.scripts.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label><div className="segmented"><button className={tab==='board'?'active':''} onClick={()=>setTab('board')}><Layers3 size={16}/> 分镜表</button><button className={tab==='video'?'active':''} onClick={()=>setTab('video')}><Film size={16}/> 视频提示词</button></div></div>
    {script?<><div className="script-context"><Sparkles size={17}/><div><span>当前剧本</span><strong>{script.title}</strong></div><p>{script.content.slice(0,140)}{script.content.length>140?'…':''}</p></div>{tab==='board'?<PromptBox title="分镜生成 Prompt" prompt={storyboardPrompt(script.content)} note="将输出逐镜时间、画面、动作、镜头语言与声音建议。"/>:<PromptBox title="AI 视频提示词 Prompt" prompt={videoPrompt(script.content)} note="包含中英提示词、人物/场景一致性和负面提示词。"/>}</>:<div className="empty-page"><Film size={34}/><h2>先保存一个剧本</h2><p>在短剧本生成器中保存内容，这里就能继续拆镜。</p></div>}
  </div>
}
