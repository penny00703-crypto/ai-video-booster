import { Check, Copy, LoaderCircle, Save, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { copyText } from '../lib/utils'

type GenerationType = 'analysis'|'ideas'|'script'

export function AiGenerate({type,prompt,onResult,onSave,saveLabel='保存结果'}:{type:GenerationType;prompt:string;onResult?:(result:string)=>void;onSave?:(result:string)=>void;saveLabel?:string}) {
  const [result,setResult] = useState(''), [error,setError] = useState('')
  const [loading,setLoading] = useState(false), [copied,setCopied] = useState(false), [saved,setSaved] = useState(false)
  async function generate() {
    setLoading(true);setError('');setSaved(false)
    try {
      const response = await fetch('/api/ai-generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,prompt})})
      const data = await response.json()
      if(!response.ok) throw new Error(data.error || '生成失败')
      setResult(data.result);onResult?.(data.result)
    } catch (e) { setError(e instanceof Error?e.message:'生成失败，请稍后重试') }
    finally { setLoading(false) }
  }
  async function copy(){await copyText(result);setCopied(true);setTimeout(()=>setCopied(false),1500)}
  return <section className="panel" style={{marginTop:18}}>
    <div className="section-head"><div><span className="eyebrow">OPENAI API</span><h2>页面内直接生成</h2></div><button className="btn btn-primary" disabled={loading||!prompt.trim()} onClick={generate}>{loading?<LoaderCircle className="spin" size={16}/>:<Sparkles size={16}/>} {loading?'生成中…':'直接生成'}</button></div>
    {error&&<div style={{color:'var(--danger)',fontSize:12,padding:'12px 14px',background:'rgba(255,107,107,.08)',borderRadius:8}}>{error}</div>}
    {result&&<><textarea value={result} onChange={e=>{setResult(e.target.value);setSaved(false);onResult?.(e.target.value)}} style={{width:'100%',minHeight:280,lineHeight:1.7}}/><div className="form-actions"><button className="btn btn-secondary" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?'已复制':'复制结果'}</button>{onSave&&<button className="btn btn-primary" disabled={!result.trim()||saved} onClick={()=>{onSave(result.trim());setSaved(true)}}>{saved?<Check size={16}/>:<Save size={16}/>} {saved?'已保存':saveLabel}</button>}</div></>}
  </section>
}
