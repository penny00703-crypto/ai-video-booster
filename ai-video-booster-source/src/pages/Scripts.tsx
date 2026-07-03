import { Clapperboard, Copy, Save, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { AppData, Topic } from '../types'
import { PromptBox } from '../components/ui'
import { scriptGenerationPrompt } from '../prompts'
import { uid } from '../lib/utils'
import type { Page } from '../components/Sidebar'

export function Scripts({data,setData,go}:{data:AppData;setData:React.Dispatch<React.SetStateAction<AppData>>;go:(p:Page)=>void}) {
  const firstId=localStorage.getItem('radar-active-topic')||data.topics[0]?.id||''
  const [topicId,setTopicId]=useState(firstId),[manual,setManual]=useState(''),[showPrompt,setShowPrompt]=useState(false),[content,setContent]=useState('')
  const topic=useMemo(()=>data.topics.find(t=>t.id===topicId),[data.topics,topicId]); const input:Partial<Topic>&{title:string}=topic||{title:manual}
  useEffect(()=>{const saved=data.scripts.find(s=>s.topicId===topicId);setContent(saved?.content||'')},[topicId])
  function save(){if(!content.trim())return;setData(d=>({...d,scripts:[{id:d.scripts.find(s=>s.topicId===topicId)?.id||uid(),topicId:topicId||undefined,title:topic?.title||manual||'未命名剧本',content,updatedAt:new Date().toISOString()},...d.scripts.filter(s=>s.topicId!==topicId)]}));}
  return <div className="page"><header className="page-header"><div><span className="eyebrow">SCRIPT STUDIO</span><h1>短剧本生成器</h1><p>把一个想法压缩成 30–60 秒可拍、可生成的叙事。</p></div></header>
    <div className="workspace-grid"><aside className="workspace-side"><span className="step-index">01</span><h2>选择选题</h2><label><span>已保存选题</span><select value={topicId} onChange={e=>setTopicId(e.target.value)}><option value="">手动输入</option>{data.topics.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>{!topicId&&<label><span>临时选题标题</span><input value={manual} onChange={e=>setManual(e.target.value)} placeholder="输入一个选题标题"/></label>}{topic&&<div className="topic-brief"><span>{topic.platform} · {topic.duration}</span><h3>{topic.title}</h3><p>{topic.story}</p><dl><div><dt>钩子</dt><dd>{topic.hook}</dd></div><div><dt>反转</dt><dd>{topic.twist}</dd></div></dl></div>}<button className="btn btn-primary full" disabled={!input.title} onClick={()=>setShowPrompt(true)}><Sparkles size={16}/> 生成剧本 Prompt</button></aside>
      <main className="editor-area"><div className="editor-head"><div><span className="step-index">02</span><div><h2>剧本编辑器</h2><p>把 AI 结果粘贴到这里继续打磨，内容会随保存进入分镜。</p></div></div><button className="btn btn-secondary" onClick={save}><Save size={16}/> 保存剧本</button></div><textarea className="script-editor" value={content} onChange={e=>setContent(e.target.value)} placeholder={'【标题】\n【总时长】45秒\n【人物】\n\n00:00–00:03 ...'}/><div className="editor-foot"><span>{content.length} 字</span><button className="btn btn-primary" disabled={!content.trim()} onClick={()=>{save();go('storyboard')}}>进入分镜 <Clapperboard size={16}/></button></div></main></div>
    {showPrompt&&<div className="prompt-overlay"><PromptBox title="30–60 秒短剧本 Prompt" prompt={scriptGenerationPrompt(input)} note="复制给 AI，生成后粘贴回剧本编辑器。"/><button className="btn btn-ghost" onClick={()=>setShowPrompt(false)}>收起 Prompt</button></div>}
  </div>
}
