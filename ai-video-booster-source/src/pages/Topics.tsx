import { Clapperboard, Lightbulb, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { AppData, Video } from '../types'
import { PromptBox } from '../components/ui'
import { AiGenerate } from '../components/AiGenerate'
import type { Page } from '../components/Sidebar'
import { formatDate } from '../lib/utils'

function buildTopicPrompt(videos: Video[]) {
  const samples = videos.map((video,index) => `【爆款样本 ${index + 1}】
视频链接：${video.url || '未提供'}
平台：${video.platform || '未识别'}
赛道：${video.niche || '未识别'}
题材：${video.theme || '未识别'}
前3秒钩子：${video.hook || '未识别'}
核心冲突：${video.conflictType || '未识别'}
情绪驱动力：${video.emotionDriver || '未识别'}
第一次反转：${video.firstTwistTime || '未识别'}
结尾钩子：${video.endingHook || '未识别'}
为什么值得参考：${video.whyWorthStudying || '未识别'}`).join('\n\n')

  return `你是一名AI短剧选题策划。
请根据以下爆款样本，生成10个适合AI视频制作的新选题。

要求：
1. 不要照搬原视频。
2. 保留爆款结构：前3秒钩子、核心冲突、反转、结尾钩子。
3. 每个选题适合30-60秒短视频。
4. 场景不要过于复杂，适合AI生成。
5. 输出中文。
6. 每个选题包含：
   - 标题
   - 一句话故事
   - 前3秒钩子
   - 核心冲突
   - 第一次反转
   - 结尾钩子
   - 推荐时长
   - 制作难度1-5星
   - 爆款潜力1-5星

爆款样本：
${samples}`
}

function buildScriptPrompt(content:string) {
  return `你是一名AI短剧编剧。
请根据以下选题，生成一个30-60秒AI短视频剧本。

选题内容：
${content}

要求：
1. 适合AI视频生成。
2. 人物不超过2个。
3. 场景不超过2个。
4. 前3秒必须有强钩子。
5. 15-25秒出现第一次反转。
6. 结尾必须留钩子。
7. 不要大场面，不要复杂动作。
8. 输出中文。

输出格式：
- 标题
- 时长
- 人物
- 场景
- 旁白
- 对白
- 镜头节奏
- 情绪节奏
- 结尾钩子`
}

export function Topics({data,setData}:{data:AppData;setData:React.Dispatch<React.SetStateAction<AppData>>;go:(page:Page)=>void}) {
  const [selectedIds,setSelectedIds] = useState<string[]>([])
  const [prompt,setPrompt] = useState('')
  const [generatedTopics,setGeneratedTopics] = useState('')
  const [scriptPrompt,setScriptPrompt] = useState('')
  const [scriptTopicId,setScriptTopicId] = useState('')
  const selected = data.videos.filter(video => selectedIds.includes(video.id))

  function saveTopicContent(content:string) {
    const record={id:crypto.randomUUID(),createdAt:new Date().toISOString(),content:content.trim(),sourceVideoIds:[...selectedIds],title:'',story:'',hook:'',conflict:'',twist:'',endingHook:'',duration:'',platform:'',difficulty:1,appeal:''}
    setData(current=>({...current,topics:[record,...current.topics]}))
  }

  function saveScriptContent(content:string) {
    const now=new Date()
    setData(current=>({...current,scripts:[{id:crypto.randomUUID(),topicId:scriptTopicId||undefined,title:`AI生成剧本 · ${now.toLocaleDateString('zh-CN')}`,content:content.trim(),updatedAt:now.toISOString()},...current.scripts]}))
  }

  function toggle(id:string) {
    setSelectedIds(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : current.length < 5 ? [...current,id] : current
      setPrompt('')
      return next
    })
  }

  return <div className="page">
    <header className="page-header"><div><span className="eyebrow">IDEA LAB</span><h1>选题实验室</h1><p>从爆款数据库选择 1–5 条样本，建议选择 3–5 条结构相近的记录。</p></div></header>

    <section className="panel">
      <div className="section-head"><div><span className="eyebrow">STEP 01</span><h2>选择爆款样本</h2></div><span style={{color:'var(--muted)',fontSize:12}}>已选择 {selectedIds.length} / 5</span></div>
      {data.videos.length ? <div style={{display:'flex',flexDirection:'column',gap:8}}>{data.videos.map(video => {
        const checked = selectedIds.includes(video.id)
        const disabled = !checked && selectedIds.length >= 5
        return <label key={video.id} style={{display:'flex',alignItems:'flex-start',gap:12,padding:14,border:'1px solid var(--line)',borderRadius:10,background:checked?'rgba(184,245,95,.06)':'var(--surface-2)',opacity:disabled?.55:1,cursor:disabled?'not-allowed':'pointer'}}>
          <input type="checkbox" checked={checked} disabled={disabled} onChange={()=>toggle(video.id)} style={{marginTop:3}}/>
          <div style={{minWidth:0}}><strong style={{display:'block',fontSize:13}}>{video.title || 'AI分析记录'}</strong><span style={{display:'block',color:'var(--muted)',fontSize:11,marginTop:4}}>{video.platform || '未识别平台'} · {video.niche || '未识别赛道'} · {video.theme || '未识别题材'}</span><p style={{color:'var(--muted)',fontSize:11,margin:'7px 0 0',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{video.hook || video.whyWorthStudying || video.url || '暂无内容摘要'}</p></div>
        </label>
      })}</div> : <div className="preview-placeholder"><Lightbulb size={34}/><h3>爆款数据库还是空的</h3><p>请先在爆款数据库中导入并保存至少一条记录。</p></div>}
      <div className="form-actions"><button className="btn btn-primary" disabled={!selectedIds.length} onClick={()=>setPrompt(buildTopicPrompt(selected))}><Sparkles size={16}/> 生成选题提示词</button></div>
    </section>

    {prompt&&<><AiGenerate type="ideas" prompt={prompt} onResult={setGeneratedTopics} onSave={saveTopicContent} saveLabel="保存到选题库"/><PromptBox title="新选题生成提示词" prompt={prompt} note={`API 不可用时，可复制这段包含 ${selected.length} 条样本的提示词。`}/></>} 

    <section className="panel" style={{marginTop:18}}>
      <span className="eyebrow">STEP 02</span><h2 style={{margin:'5px 0 16px'}}>保存 AI 生成结果</h2>
      <div className="form"><label><span>粘贴AI生成的选题</span><textarea value={generatedTopics} onChange={e=>setGeneratedTopics(e.target.value)} placeholder="粘贴 ChatGPT 生成的10个选题全文" style={{minHeight:220}}/></label><div className="form-actions"><button className="btn btn-primary" disabled={!generatedTopics.trim()||!selectedIds.length} onClick={()=>{saveTopicContent(generatedTopics);setGeneratedTopics('')}}>保存到选题库</button></div></div>
    </section>

    <section className="saved-section">
      <div className="section-head"><div><span className="eyebrow">TOPIC LIBRARY</span><h2>选题库</h2></div><span style={{color:'var(--muted)',fontSize:12}}>{data.topics.length} 条记录</span></div>
      {data.topics.length?<div style={{display:'flex',flexDirection:'column',gap:12}}>{data.topics.map(topic=>{const content=topic.content||topic.story||'暂无选题内容';return <article className="panel" key={topic.id}><div style={{display:'flex',justifyContent:'space-between',gap:16,alignItems:'flex-start'}}><div style={{minWidth:0,flex:1}}><span style={{color:'var(--muted)',fontSize:10}}>{formatDate(topic.createdAt)} · 来源样本 {topic.sourceVideoIds?.length||0} 条</span><div style={{whiteSpace:'pre-wrap',lineHeight:1.75,fontSize:12,marginTop:12}}>{content}</div></div><div style={{display:'flex',gap:8,alignItems:'center'}}><button className="btn btn-secondary" onClick={()=>{setScriptPrompt(buildScriptPrompt(content));setScriptTopicId(topic.id)}}><Clapperboard size={15}/> 生成剧本提示词</button><button className="icon-btn danger" aria-label="删除选题" onClick={()=>setData(current=>({...current,topics:current.topics.filter(item=>item.id!==topic.id)}))}><Trash2 size={16}/></button></div></div></article>})}</div>:<div className="empty-inline">还没有保存选题。把 ChatGPT 的生成结果粘贴到上方即可。</div>}
    </section>
    {scriptPrompt&&<><AiGenerate type="script" prompt={scriptPrompt} onSave={saveScriptContent} saveLabel="保存到剧本库"/><PromptBox title="AI短剧剧本提示词" prompt={scriptPrompt} note="API 不可用时，仍可复制提示词到 ChatGPT。"/></>}
  </div>
}
