import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const allowedTypes = new Set(['analysis','ideas','script'])
const instructions: Record<string,string> = {
  analysis: '你是专业的短视频爆款分析师。严格遵循用户提供的输出要求。',
  ideas: '你是专业的AI短剧选题策划。严格遵循用户提供的输出要求。',
  script: '你是专业的AI短剧编剧。严格遵循用户提供的输出要求。',
}

function aiApiPlugin(mode:string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  const handler = (req:any,res:any,next:any) => {
    if (req.url !== '/api/ai-generate' || req.method !== 'POST') return next()
    let raw = ''
    req.on('data',(chunk:Buffer) => {
      raw += chunk.toString()
      if (raw.length > 100_000) req.destroy()
    })
    req.on('end',async() => {
      res.setHeader('Content-Type','application/json; charset=utf-8')
      try {
        const {type,prompt} = JSON.parse(raw || '{}')
        if (!allowedTypes.has(type) || typeof prompt !== 'string' || !prompt.trim()) {
          res.statusCode = 400
          return res.end(JSON.stringify({error:'请求参数不正确'}))
        }
        if (!env.OPENAI_API_KEY) {
          res.statusCode = 503
          return res.end(JSON.stringify({error:'服务端尚未配置 OPENAI_API_KEY'}))
        }
        const response = await fetch('https://api.openai.com/v1/responses', {
          method:'POST',
          headers:{'Authorization':`Bearer ${env.OPENAI_API_KEY}`,'Content-Type':'application/json'},
          body:JSON.stringify({model:env.OPENAI_MODEL || 'gpt-5.4-mini',instructions:instructions[type],input:prompt,max_output_tokens:4000}),
        })
        const data:any = await response.json()
        if (!response.ok) {
          res.statusCode = response.status
          return res.end(JSON.stringify({error:data?.error?.message || 'OpenAI API 调用失败'}))
        }
        const result = data.output_text || (data.output || []).flatMap((item:any)=>item.content || []).filter((item:any)=>item.type === 'output_text').map((item:any)=>item.text).join('\n')
        if (!result) throw new Error('API 没有返回可显示的文本')
        res.statusCode = 200
        res.end(JSON.stringify({result}))
      } catch (error) {
        res.statusCode = 500
        res.end(JSON.stringify({error:error instanceof Error ? error.message : '生成失败'}))
      }
    })
  }
  return {name:'ai-api',configureServer(server){server.middlewares.use(handler)},configurePreviewServer(server){server.middlewares.use(handler)}}
}

export default defineConfig(({mode}) => ({ plugins: [react(),aiApiPlugin(mode)] }))
