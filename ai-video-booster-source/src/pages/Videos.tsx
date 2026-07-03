import { ArrowLeft, Download, ExternalLink, FileJson, Import, Plus, Search, Sparkles, Trash2, Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { AppData, Video } from '../types'
import { emptyVideo } from '../types'
import { Modal, PromptBox, Stars } from '../components/ui'
import { AiGenerate } from '../components/AiGenerate'
import { VideoForm } from '../components/VideoForm'
import { formatDate, formatNumber, download } from '../lib/utils'
import { csvToVideos, videosToCsv } from '../lib/csv'
import { patternSummaryPrompt, topicGenerationPrompt, videoAnalysisPrompt } from '../prompts'

export function Videos({ data, setData }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>> }) {
  const [editing,setEditing] = useState<Video|null>(null), [selected,setSelected] = useState<Video|null>(null)
  const [importOpen,setImportOpen] = useState(false)
  const [search,setSearch] = useState(''), [platform,setPlatform] = useState(''), [niche,setNiche] = useState(''), [theme,setTheme] = useState(''), [rating,setRating] = useState('')
  const [showBatch,setShowBatch] = useState(false); const inputRef = useRef<HTMLInputElement>(null)
  const unique = (key: keyof Video) => [...new Set(data.videos.map(v => String(v[key])).filter(Boolean))]
  const filtered = useMemo(() => data.videos.filter(v => {
    const q = search.toLowerCase(); return (!q || [v.title,v.hook,v.commentKeywords].some(x => x.toLowerCase().includes(q))) && (!platform||v.platform===platform) && (!niche||v.niche===niche) && (!theme||v.theme===theme) && (!rating||v.rating===Number(rating))
  }),[data.videos,search,platform,niche,theme,rating])
  function save(v: Video) { setData(d => ({...d,videos:d.videos.some(x=>x.id===v.id)?d.videos.map(x=>x.id===v.id?v:x):[v,...d.videos]})); setEditing(null); if(selected?.id===v.id)setSelected(v) }
  function remove(id:string) { if(confirm('确定删除这条爆款记录？')) { setData(d=>({...d,videos:d.videos.filter(v=>v.id!==id)})); setSelected(null) } }
  async function importCsv(file?: File) { if(!file)return; const rows=csvToVideos(await file.text()); setData(d=>({...d,videos:[...rows,...d.videos]})); alert(`已导入 ${rows.length} 条记录`) }
  if(selected) return <VideoDetail video={selected} onBack={()=>setSelected(null)} onEdit={()=>setEditing(selected)} onDelete={()=>remove(selected.id)} onSimilar={()=>{setShowBatch(true)}} extra={<>{editing&&<Modal title="编辑爆款" wide onClose={()=>setEditing(null)}><VideoForm initial={editing} onSave={save} onCancel={()=>setEditing(null)}/></Modal>}{showBatch&&<Modal title="生成相似选题 Prompt" wide onClose={()=>setShowBatch(false)}><PromptBox title="相似选题生成" prompt={topicGenerationPrompt([selected],`围绕样本《${selected.title}》迁移爆款机制`)}/></Modal>}</>}/>
  return <div className="page"><header className="page-header"><div><span className="eyebrow">VIRAL LIBRARY</span><h1>爆款数据库</h1><p>{data.videos.length} 条样本 · 把“感觉不错”拆成可复用结构</p></div><div className="header-actions"><button className="btn btn-secondary" onClick={()=>setShowBatch(true)}><Sparkles size={16}/> 批量规律</button><button className="btn btn-primary" onClick={()=>setImportOpen(true)}><Plus size={17}/> 链接导入</button></div></header>
    <section className="toolbar"><div className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜索标题、钩子、评论关键词"/></div><select value={platform} onChange={e=>setPlatform(e.target.value)}><option value="">全部平台</option>{unique('platform').map(x=><option key={x}>{x}</option>)}</select><select value={niche} onChange={e=>setNiche(e.target.value)}><option value="">全部赛道</option>{unique('niche').map(x=><option key={x}>{x}</option>)}</select><select value={theme} onChange={e=>setTheme(e.target.value)}><option value="">全部题材</option>{unique('theme').map(x=><option key={x}>{x}</option>)}</select><select value={rating} onChange={e=>setRating(e.target.value)}><option value="">全部星级</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} 星</option>)}</select></section>
    <div className="data-actions"><span>找到 {filtered.length} 条记录</span><div><input ref={inputRef} hidden type="file" accept=".csv" onChange={e=>importCsv(e.target.files?.[0])}/><button onClick={()=>inputRef.current?.click()}><Upload size={15}/> 导入 CSV</button><button onClick={()=>download('爆款视频.csv',videosToCsv(data.videos),'text/csv')}><Download size={15}/> CSV</button><button onClick={()=>download('爆款雷达数据.json',JSON.stringify(data,null,2))}><FileJson size={15}/> JSON</button></div></div>
    {filtered.length ? <div className="video-list">{filtered.map(v=><button className="video-row" key={v.id} onClick={()=>setSelected(v)}><div className="video-main"><span className="platform-badge">{v.platform||'未分类'}</span><div><h3>{v.title||'AI分析记录'}</h3><p>{v.summary||v.hook||'还没有填写一句话总结'}</p></div></div><div className="video-meta"><span><b>{formatNumber(v.views)}</b>播放</span><span><b>{v.niche||'—'}</b>赛道</span><span><Stars value={v.rating}/></span><small>{formatDate(v.createdAt)}</small></div></button>)}</div> : <div className="empty-page"><Import size={32}/><h2>{data.videos.length?'没有匹配的记录':'开始捕获第一条爆款'}</h2><p>{data.videos.length?'换个筛选条件，雷达也需要一点余地。':'不用追求完整，先记下标题、钩子和你为什么停下来看。'}</p>{!data.videos.length&&<button className="btn btn-primary" onClick={()=>setImportOpen(true)}><Plus size={16}/> 链接导入</button>}</div>}
    {editing&&<Modal title="编辑爆款" wide onClose={()=>setEditing(null)}><VideoForm initial={editing} onSave={save} onCancel={()=>setEditing(null)}/></Modal>}
    {importOpen&&<LinkImport onClose={()=>setImportOpen(false)} onSave={(url,fields)=>{const video=emptyVideo();Object.assign(video,{url,platform:fields.platform,niche:fields.track,theme:fields.topic,hook:fields.first3SecHook,conflictType:fields.coreConflict,emotionDriver:fields.emotionDriver,firstTwistTime:fields.firstTwist,endingHook:fields.endingHook,whyWorthStudying:fields.whyWorthStudying,newIdea1:fields.newIdea1,newIdea2:fields.newIdea2,newIdea3:fields.newIdea3});setData(d=>({...d,videos:[video,...d.videos]}));setImportOpen(false)}} onSaveFull={(url,result)=>{const video=emptyVideo();video.url=url;video.summary=result;setData(d=>({...d,videos:[video,...d.videos]}));setImportOpen(false)}}/>} 
    {showBatch&&<Modal title="批量规律总结" wide onClose={()=>setShowBatch(false)}><PromptBox title="批量爆款规律 Prompt" prompt={patternSummaryPrompt(filtered)} note={`已纳入当前筛选的 ${filtered.length} 条样本`}/></Modal>}
  </div>
}

type ParsedAnalysis = {
  platform: string; track: string; topic: string; first3SecHook: string;
  coreConflict: string; emotionDriver: string; firstTwist: string; endingHook: string;
  whyWorthStudying: string; newIdea1: string; newIdea2: string; newIdea3: string;
}

const blankAnalysis = (): ParsedAnalysis => ({ platform:'',track:'',topic:'',first3SecHook:'',coreConflict:'',emotionDriver:'',firstTwist:'',endingHook:'',whyWorthStudying:'',newIdea1:'',newIdea2:'',newIdea3:'' })

const aliases: Record<keyof ParsedAnalysis,string[]> = {
  platform:['platform','平台'], track:['track','niche','赛道'], topic:['topic','theme','题材'],
  first3SecHook:['first3SecHook','hook','前3秒钩子','前 3 秒钩子'], coreConflict:['coreConflict','核心冲突'],
  emotionDriver:['emotionDriver','情绪驱动力'], firstTwist:['firstTwist','第一次反转'], endingHook:['endingHook','结尾钩子'],
  whyWorthStudying:['whyWorthStudying','为什么值得参考'], newIdea1:['newIdea1','可延展选题1','延展选题1'],
  newIdea2:['newIdea2','可延展选题2','延展选题2'], newIdea3:['newIdea3','可延展选题3','延展选题3'],
}

function parseAnalysisText(raw: string): ParsedAnalysis {
  const result = blankAnalysis()
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
  try {
    const start=cleaned.indexOf('{'), end=cleaned.lastIndexOf('}')
    if(start>=0&&end>start){
      const json=JSON.parse(cleaned.slice(start,end+1)) as Record<string,unknown>
      ;(Object.keys(aliases) as (keyof ParsedAnalysis)[]).forEach(key=>{
        const value=aliases[key].map(alias=>json[alias]).find(v=>v!==undefined)
        if(value!==undefined) result[key]=Array.isArray(value)?value.join('；'):String(value)
      })
      const ideas=json.newIdeas||json['可以延展的3个新选题']
      if(Array.isArray(ideas)){result.newIdea1||=String(ideas[0]||'');result.newIdea2||=String(ideas[1]||'');result.newIdea3||=String(ideas[2]||'')}
      return result
    }
  } catch { /* JSON 不完整时继续按普通文本提取 */ }
  const text=cleaned.replace(/\*\*/g,'')
  ;(Object.keys(aliases) as (keyof ParsedAnalysis)[]).forEach(key=>{
    for(const alias of aliases[key]){
      if(/^[a-z]/i.test(alias)) continue
      const escaped=alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
      const match=text.match(new RegExp(`(?:^|\\n)\\s*(?:\\d+[.、)]\\s*)?(?:[-*]\\s*)?${escaped}\\s*[：:]\\s*([^\\n]+)`,'i'))
      if(match?.[1]){result[key]=match[1].trim();break}
    }
  })
  if(!result.newIdea1||!result.newIdea2||!result.newIdea3){
    const block=text.match(/(?:可以延展的?3个新选题|可延展选题)\s*[：:]?\s*\n([\s\S]*)/i)?.[1]||''
    const ideas=block.split('\n').map(line=>line.replace(/^\s*(?:[-*]|\d+[.、)]|选题\s*\d+[：:])\s*/,'').trim()).filter(Boolean).slice(0,3)
    result.newIdea1||=ideas[0]||'';result.newIdea2||=ideas[1]||'';result.newIdea3||=ideas[2]||''
  }
  return result
}

function LinkImport({ onClose,onSave,onSaveFull }: { onClose: () => void; onSave: (url:string,fields:ParsedAnalysis) => void; onSaveFull:(url:string,result:string)=>void }) {
  const [videoUrl,setVideoUrl] = useState('')
  const [prompt,setPrompt] = useState('')
  const [analysis,setAnalysis] = useState('')
  const [parsed,setParsed] = useState<ParsedAnalysis|null>(null)
  function generate() {
    if (!videoUrl.trim()) return
    setPrompt(`请你作为短视频爆款分析师，分析下面这个视频链接：
${videoUrl.trim()}

请输出：
1. 平台
2. 赛道
3. 题材
4. 前3秒钩子
5. 核心冲突
6. 情绪驱动力
7. 第一次反转
8. 结尾钩子
9. 为什么值得参考
10. 可以延展的3个新选题`)
  }
  return <Modal title="链接导入" wide onClose={onClose}>
    <div className="form">
      <label><span>视频链接</span><input value={videoUrl} onChange={e=>{setVideoUrl(e.target.value);setPrompt('')}} placeholder="粘贴视频链接" /></label>
      <div className="form-actions"><button className="btn btn-primary" disabled={!videoUrl.trim()} onClick={generate}><Sparkles size={16}/> 生成分析提示词</button></div>
    </div>
    {prompt&&<><AiGenerate type="analysis" prompt={prompt} onResult={result=>{setAnalysis(result);setParsed(null)}} onSave={result=>onSaveFull(videoUrl.trim(),result)} saveLabel="保存到爆款数据库"/><PromptBox title="短视频爆款分析提示词" prompt={prompt} note="API 不可用时，仍可复制提示词到 ChatGPT。"/></>} 
    <div className="form" style={{marginTop:18}}>
      <label><span>粘贴AI分析结果</span><textarea value={analysis} onChange={e=>{setAnalysis(e.target.value);setParsed(null)}} placeholder="粘贴 ChatGPT 返回的完整分析结果" style={{minHeight:180}} /></label>
      <div className="form-actions"><button className="btn btn-primary" disabled={!analysis.trim()} onClick={()=>setParsed(parseAnalysisText(analysis))}>解析为字段</button></div>
    </div>
    {parsed&&<AnalysisPreview value={parsed} onChange={setParsed} onSave={()=>onSave(videoUrl.trim(),parsed)}/>} 
  </Modal>
}

function AnalysisPreview({value,onChange,onSave}:{value:ParsedAnalysis;onChange:(value:ParsedAnalysis)=>void;onSave:()=>void}) {
  const fields: [keyof ParsedAnalysis,string,boolean][] = [
    ['platform','平台',false],['track','赛道',false],['topic','题材',false],['first3SecHook','前3秒钩子',true],
    ['coreConflict','核心冲突',true],['emotionDriver','情绪驱动力',true],['firstTwist','第一次反转',true],
    ['endingHook','结尾钩子',true],['whyWorthStudying','为什么值得参考',true],['newIdea1','可延展选题1',true],
    ['newIdea2','可延展选题2',true],['newIdea3','可延展选题3',true],
  ]
  return <section className="panel" style={{marginTop:18}}><span className="eyebrow">FIELD PREVIEW</span><h2 style={{margin:'5px 0 18px'}}>字段预览区</h2><div className="form-grid">{fields.map(([key,label,long])=><label className={long?'wide':''} key={key}><span>{label}</span>{long?<textarea value={value[key]} onChange={e=>onChange({...value,[key]:e.target.value})}/>:<input value={value[key]} onChange={e=>onChange({...value,[key]:e.target.value})}/>}</label>)}</div><div className="form-actions"><button className="btn btn-primary" onClick={onSave}>保存到爆款数据库</button></div></section>
}

function VideoDetail({video,onBack,onEdit,onDelete,onSimilar,extra}:{video:Video;onBack:()=>void;onEdit:()=>void;onDelete:()=>void;onSimilar:()=>void;extra:React.ReactNode}) {
  const stats=[['播放',video.views],['点赞',video.likes],['评论',video.comments],['收藏',video.favorites],['分享',video.shares]] as const
  return <div className="page"><button className="back" onClick={onBack}><ArrowLeft size={17}/> 返回数据库</button><header className="detail-hero"><div><div className="detail-tags"><span className="platform-badge">{video.platform||'未分类'}</span><span>{video.niche||'未设赛道'}</span><span>{video.theme||'未设题材'}</span></div><h1>{video.title||'AI分析记录'}</h1><p>{video.account||'未知账号'} · {formatDate(video.createdAt)} · {video.duration||'时长未记录'}</p></div><div className="header-actions">{video.url&&<a className="btn btn-secondary" href={video.url} target="_blank">原视频 <ExternalLink size={15}/></a>}<button className="btn btn-secondary" onClick={onEdit}>编辑</button><button className="icon-btn danger" onClick={onDelete}><Trash2 size={18}/></button></div></header>
    <div className="detail-stats">{stats.map(([l,n])=><div key={l}><span>{l}</span><strong>{formatNumber(n)}</strong></div>)}<div><span>模仿价值</span><Stars value={video.rating}/></div></div>
    <div className="detail-grid"><section className="panel"><span className="eyebrow">STORY BREAKDOWN</span><h2>内容结构</h2><dl className="info-list"><div><dt>前 3 秒钩子</dt><dd>{video.hook||'—'}</dd></div><div><dt>核心冲突</dt><dd>{video.conflictType||'—'}</dd></div><div><dt>情绪驱动力</dt><dd>{video.emotionDriver||'—'}</dd></div><div><dt>第一次反转</dt><dd>{video.firstTwistTime||'—'}</dd></div><div><dt>结尾钩子</dt><dd>{video.endingHook||'—'}</dd></div></dl></section><section className="panel"><span className="eyebrow">MY NOTES</span><h2>爆款判断与延展</h2><dl className="info-list"><div><dt>为什么值得参考</dt><dd>{video.whyWorthStudying||'—'}</dd></div><div><dt>可延展选题 1</dt><dd>{video.newIdea1||'—'}</dd></div><div><dt>可延展选题 2</dt><dd>{video.newIdea2||'—'}</dd></div><div><dt>可延展选题 3</dt><dd>{video.newIdea3||'—'}</dd></div></dl><button className="btn btn-primary full" onClick={onSimilar}><Sparkles size={16}/> 生成相似选题</button></section></div>
    <PromptBox title="单条视频深度分析" prompt={videoAnalysisPrompt(video)} note="没有 API Key 也没关系，复制后粘贴到 ChatGPT 即可。"/>{extra}</div>
}
