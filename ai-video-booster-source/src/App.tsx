import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Sidebar, type Page } from './components/Sidebar'
import { useLocalData } from './hooks/useLocalData'
import { Dashboard } from './pages/Dashboard'
import { Videos } from './pages/Videos'
import { Topics } from './pages/Topics'
import { Scripts } from './pages/Scripts'
import { Storyboard } from './pages/Storyboard'
import { Reviews } from './pages/Reviews'
import { Backup } from './pages/Backup'

export default function App() {
  const { data, setData } = useLocalData()
  const [page,setPage]=useState<Page>('dashboard'),[navOpen,setNavOpen]=useState(false)
  const [dark,setDark]=useState(()=>localStorage.getItem('radar-theme')!=='light')
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('radar-theme',dark?'dark':'light')},[dark])
  return <div className="app-shell"><Sidebar page={page} onChange={setPage} open={navOpen} setOpen={setNavOpen}/><main className="app-main"><button className="theme-toggle" onClick={()=>setDark(!dark)} aria-label="切换主题">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>{page==='dashboard'&&<Dashboard data={data} go={setPage}/>} {page==='videos'&&<Videos data={data} setData={setData}/>} {page==='topics'&&<Topics data={data} setData={setData} go={setPage}/>} {page==='scripts'&&<Scripts data={data} setData={setData} go={setPage}/>} {page==='storyboard'&&<Storyboard data={data}/>} {page==='reviews'&&<Reviews data={data} setData={setData}/>} {page==='backup'&&<Backup data={data} setData={setData}/>}</main></div>
}
