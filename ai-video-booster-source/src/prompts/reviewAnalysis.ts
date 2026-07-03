import type { Review, Video } from '../types'

export const reviewAnalysisPrompt = (r: Review, ref?: Video) => `你是一位短视频复盘顾问。请对自有作品做“数据—内容假设—下一步实验”的客观复盘，不用空泛鼓励。

【我的作品】${r.title}｜发布时间:${r.publishDate}｜7天播放:${r.views7d}｜点赞:${r.likes7d}｜评论:${r.comments7d}｜收藏:${r.favorites7d}｜分享:${r.shares7d}｜完播率:${r.completionRate}%
初步结论：${r.conclusion || '无'}
${ref ? `【参考爆款】${ref.title}｜播放:${ref.views}｜赞:${ref.likes}｜评论:${ref.comments}｜收藏:${ref.favorites}｜分享:${ref.shares}｜钩子:${ref.hook}｜冲突:${ref.conflictType}｜反转:${ref.twistMethod}` : '【参考爆款】未选择，请只做自身指标复盘。'}

请输出：
1. 指标漏斗诊断（曝光吸引、观看留存、互动、传播）
2. 与参考样本的结构差距（注意绝对量级不可直接等同）
3. 可能成立的3个原因假设
4. 下一条只改变一个变量的3个A/B测试方案
5. 是否继续系列：继续/调整后继续/暂停，并说明判断门槛
6. 50字复盘结论。`
