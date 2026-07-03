import type { Video } from '../types'

export const patternSummaryPrompt = (videos: Video[]) => `你是一位短视频增长分析师。请对以下${videos.length}条样本做跨案例归纳，识别真正重复出现的结构规律，不要被单个高播放样本误导。

${videos.map((v,i) => `${i+1}. [${v.platform}/${v.niche}/${v.theme}] ${v.title}｜钩子:${v.hook}｜冲突:${v.conflictType}｜反转:${v.twistMethod}｜结局:${v.endingType}｜数据:${v.views}播放/${v.likes}赞｜星级:${v.rating}`).join('\n')}

请输出：
1. 样本质量与数据局限
2. 高频钩子模式Top5
3. 高频冲突与情绪组合Top5
4. 反转发生位置与方式规律
5. 高星样本共同点
6. 适合低成本AI视频生产的结构
7. 未来7天建议测试的3个内容假设（每个写明变量与观察指标）
8. 一段100字以内的策略结论。`
