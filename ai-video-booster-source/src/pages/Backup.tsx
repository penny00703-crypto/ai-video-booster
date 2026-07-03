import { AlertTriangle, ArchiveRestore, CheckCircle2, DatabaseBackup, Download, FileJson, ShieldCheck, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import type { AppData } from '../types'
import { createBackup, mergeData, parseBackup, readRecoverySnapshot, saveRecoverySnapshot, type BackupPreview } from '../lib/backup'
import { download, formatDate } from '../lib/utils'

type RestoreMode = 'merge' | 'replace'

export function Backup({ data, setData }: { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>> }) {
  const input = useRef<HTMLInputElement>(null)
  const [preview,setPreview] = useState<BackupPreview|null>(null), [mode,setMode] = useState<RestoreMode>('merge')
  const [error,setError] = useState(''), [done,setDone] = useState('')
  const recovery = readRecoverySnapshot()
  const counts = [data.videos.length,data.topics.length,data.scripts.length,data.reviews.length]

  function exportBackup() {
    const date = new Date().toISOString().slice(0,10)
    download(`爆款雷达完整备份-${date}.json`, JSON.stringify(createBackup(data), null, 2))
  }
  async function choose(file?: File) {
    if (!file) return
    setError(''); setDone('')
    try { setPreview(parseBackup(await file.text())) }
    catch (e) { setPreview(null); setError(e instanceof Error ? e.message : '无法读取这个文件') }
    if (input.current) input.current.value = ''
  }
  function restore() {
    if (!preview) return
    saveRecoverySnapshot(data)
    setData(current => mode === 'merge' ? mergeData(current,preview.file.data) : preview.file.data)
    setDone(mode === 'merge' ? '恢复完成：备份内容已与当前数据合并。' : '恢复完成：当前工作区已替换为备份内容。')
    setPreview(null)
  }
  function undo() {
    const snapshot = readRecoverySnapshot()
    if (!snapshot) return
    const current = data
    setData(snapshot.file.data)
    saveRecoverySnapshot(current)
    setDone('已撤销上一次恢复，工作区回到恢复前状态。')
  }

  return <div className="page"><header className="page-header"><div><span className="eyebrow">DATA SAFETY</span><h1>数据备份与恢复</h1><p>给本地工作区留一把备用钥匙。备份文件只下载到你的设备，不会上传到任何服务器。</p></div></header>
    <div className="backup-status"><ShieldCheck size={22}/><div><strong>当前数据已在浏览器中自动保存</strong><span>但清除浏览器数据、换设备或浏览器损坏时，本地数据仍可能丢失。</span></div><div className="backup-counts"><span><b>{counts[0]}</b>爆款</span><span><b>{counts[1]}</b>选题</span><span><b>{counts[2]}</b>剧本</span><span><b>{counts[3]}</b>复盘</span></div></div>
    <div className="backup-grid">
      <section className="backup-section"><div className="backup-icon"><DatabaseBackup/></div><span className="step-index">STEP 01</span><h2>下载完整备份</h2><p>生成一个 JSON 文件，包含爆款记录、保存选题、剧本和作品复盘。建议每周下载一次。</p><button className="btn btn-primary full" onClick={exportBackup}><Download size={16}/> 下载完整备份</button><small><FileJson size={13}/> 文件可跨浏览器、跨电脑恢复</small></section>
      <section className="backup-section"><div className="backup-icon muted"><ArchiveRestore/></div><span className="step-index">STEP 02</span><h2>从备份恢复</h2><p>选择之前下载的 JSON 文件。读取后会先展示内容数量，不会立刻修改当前数据。</p><input ref={input} hidden type="file" accept="application/json,.json" onChange={e=>choose(e.target.files?.[0])}/><button className="btn btn-secondary full" onClick={()=>input.current?.click()}><Upload size={16}/> 选择备份文件</button><small><ShieldCheck size={13}/> 真正恢复前会自动保存当前状态</small></section>
    </div>
    {error&&<div className="backup-message error"><AlertTriangle size={18}/><div><strong>无法读取备份</strong><span>{error}</span></div></div>}
    {done&&<div className="backup-message success"><CheckCircle2 size={18}/><div><strong>操作成功</strong><span>{done}</span></div></div>}
    {preview&&<section className="restore-preview"><div className="section-head"><div><span className="eyebrow">RESTORE PREVIEW</span><h2>确认恢复内容</h2><p>备份时间：{formatDate(preview.file.exportedAt)}</p></div><button className="btn btn-ghost" onClick={()=>setPreview(null)}>取消</button></div><div className="preview-counts"><span><b>{preview.counts.videos}</b>爆款记录</span><span><b>{preview.counts.topics}</b>保存选题</span><span><b>{preview.counts.scripts}</b>剧本</span><span><b>{preview.counts.reviews}</b>作品复盘</span></div><div className="restore-modes"><label className={mode==='merge'?'selected':''}><input type="radio" name="mode" checked={mode==='merge'} onChange={()=>setMode('merge')}/><div><strong>合并到当前数据（推荐）</strong><span>保留当前内容；相同 ID 的记录以备份文件为准。</span></div></label><label className={mode==='replace'?'selected':''}><input type="radio" name="mode" checked={mode==='replace'} onChange={()=>setMode('replace')}/><div><strong>完全替换当前数据</strong><span>当前工作区会变成备份时的状态，适合完整迁移。</span></div></label></div>{mode==='replace'&&<div className="replace-warning"><AlertTriangle size={16}/>替换前会自动留一份恢复点，仍可撤销。</div>}<button className="btn btn-primary" onClick={restore}><ArchiveRestore size={16}/> 确认恢复</button></section>}
    <section className="recovery-row"><div><span className="eyebrow">SAFETY NET</span><h2>撤销最近一次恢复</h2><p>{recovery ? `发现恢复前留底：${formatDate(recovery.file.exportedAt)}。如果恢复结果不对，可以回到操作前。` : '完成一次恢复后，这里会自动出现恢复前的留底。'}</p></div><button className="btn btn-secondary" disabled={!recovery} onClick={undo}><ArchiveRestore size={16}/> 撤销最近恢复</button></section>
  </div>
}
