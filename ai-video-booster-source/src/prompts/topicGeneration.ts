import type { Video } from '../types'

export const topicGenerationPrompt = (videos: Video[], basis: string) => `你是一位短视频选题策划，擅长把爆款机制迁移为原创内容。请基于“${basis}”和下方参考样本，生成10个彼此差异明显、可用AI视频低成本制作的新选题。

参考样本：
${videos.map((v,i) => `${i+1}. ${v.title}｜赛道:${v.niche}｜题材:${v.theme}｜钩子:${v.hook}｜冲突:${v.conflictType}｜反转:${v.twistMethod}｜结局:${v.endingType}｜可借鉴:${v.learnings}`).join('\n') || '暂无样本，请基于常见短视频叙事规律生成，并明确这是冷启动假设。'}

约束：原创，不替换名词式洗稿；角色不超过3人；场景不超过2个；避免大规模人群、复杂打斗和难生成动作；每个选题必须有清晰因果和至少一次信息反转。

请用编号分块输出10个选题，每个严格包含：
标题｜一句话故事｜前3秒钩子｜核心冲突｜第一次反转｜结尾钩子｜推荐时长（30-60秒）｜适合平台｜制作难度（1-5星）｜预估吸引点。
最后选出最值得先测试的3个，并说明理由。`
