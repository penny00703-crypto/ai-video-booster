import { BarChart3, Clapperboard, DatabaseBackup, Film, Lightbulb, Menu, Radar, Repeat2, Video, X } from 'lucide-react'

export type Page = 'dashboard'|'videos'|'topics'|'scripts'|'storyboard'|'reviews'|'backup'
const nav: {id: Page; label: string; icon: typeof Radar}[] = [
  {id:'dashboard',label:'今日看板',icon:BarChart3},{id:'videos',label:'爆款数据库',icon:Radar},
  {id:'topics',label:'选题实验室',icon:Lightbulb},{id:'scripts',label:'短剧本生成',icon:Clapperboard},
  {id:'storyboard',label:'分镜与提示词',icon:Film},{id:'reviews',label:'作品复盘',icon:Repeat2},
  {id:'backup',label:'数据备份',icon:DatabaseBackup},
]
export function Sidebar({ page, onChange, open, setOpen }: { page: Page; onChange: (p: Page) => void; open: boolean; setOpen: (v: boolean) => void }) {
  return <><button className="mobile-menu" onClick={() => setOpen(true)}><Menu size={20}/></button><aside className={open ? 'sidebar open' : 'sidebar'}>
    <div className="brand"><div className="brand-mark"><Video size={19}/></div><div><strong>爆款雷达</strong><span>AI VIDEO LAB</span></div><button className="sidebar-close" onClick={() => setOpen(false)}><X size={20}/></button></div>
    <nav>{nav.map(n => <button key={n.id} className={page===n.id?'active':''} onClick={() => {onChange(n.id);setOpen(false)}}><n.icon size={18}/><span>{n.label}</span></button>)}</nav>
    <div className="sidebar-foot"><span className="status-dot"/>本地数据已自动保存<small>无需登录 · 隐私留在浏览器</small></div>
  </aside>{open && <div className="nav-scrim" onClick={() => setOpen(false)}/>}</>
}
