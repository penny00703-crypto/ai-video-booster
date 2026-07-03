import type { ReactNode } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { useState } from 'react'
import { copyText } from '../lib/utils'

export function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className={`modal ${wide ? 'modal-wide' : ''}`}>
      <div className="modal-head"><div><span className="eyebrow">编辑工作区</span><h2>{title}</h2></div><button className="icon-btn" onClick={onClose} aria-label="关闭"><X size={20}/></button></div>
      <div className="modal-body">{children}</div>
    </div>
  </div>
}

export function PromptBox({ title, prompt, note }: { title: string; prompt: string; note?: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() { await copyText(prompt); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  return <section className="prompt-box">
    <div className="prompt-head"><div><span className="eyebrow">AI READY</span><h3>{title}</h3>{note && <p>{note}</p>}</div><button className="btn btn-secondary" onClick={copy}>{copied ? <Check size={16}/> : <Copy size={16}/>} {copied ? '已复制' : '复制 Prompt'}</button></div>
    <textarea value={prompt} readOnly aria-label={title}/>
  </section>
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return <div className="empty"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{text}</p>{action}</div>
}

export function Stars({ value }: { value: number }) { return <span className="stars" aria-label={`${value}星`}>{'★'.repeat(value)}<i>{'★'.repeat(5-value)}</i></span> }

export function Metric({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</div>
}
