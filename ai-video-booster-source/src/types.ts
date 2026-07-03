export type Video = {
  id: string; createdAt: string; platform: string; account: string; url: string;
  publishDate: string; niche: string; theme: string; title: string; duration: string;
  views: number; likes: number; comments: number; favorites: number; shares: number;
  hook: string; conflictType: string; firstTwistTime: string; twistMethod: string;
  endingType: string; isSeries: boolean; commentKeywords: string; summary: string;
  rating: number; learnings: string; improvements: string;
  emotionDriver: string; endingHook: string; whyWorthStudying: string;
  newIdea1: string; newIdea2: string; newIdea3: string;
}

export type Topic = {
  id: string; createdAt: string; title: string; story: string; hook: string;
  conflict: string; twist: string; endingHook: string; duration: string;
  platform: string; difficulty: number; appeal: string;
  content?: string; sourceVideoIds?: string[];
}

export type ScriptDraft = {
  id: string; topicId?: string; title: string; content: string; updatedAt: string;
}

export type Review = {
  id: string; createdAt: string; url: string; publishDate: string; title: string;
  referenceVideoId: string; views7d: number; likes7d: number; comments7d: number;
  favorites7d: number; shares7d: number; completionRate: number;
  conclusion: string; continueSeries: boolean;
}

export type AppData = { videos: Video[]; topics: Topic[]; scripts: ScriptDraft[]; reviews: Review[] }

export const emptyVideo = (): Video => ({
  id: crypto.randomUUID(), createdAt: new Date().toISOString(), platform: '', account: '', url: '',
  publishDate: '', niche: '', theme: '', title: '', duration: '', views: 0, likes: 0,
  comments: 0, favorites: 0, shares: 0, hook: '', conflictType: '', firstTwistTime: '',
  twistMethod: '', endingType: '', isSeries: false, commentKeywords: '', summary: '',
  rating: 3, learnings: '', improvements: '', emotionDriver: '', endingHook: '',
  whyWorthStudying: '', newIdea1: '', newIdea2: '', newIdea3: '',
})

export const emptyReview = (): Review => ({
  id: crypto.randomUUID(), createdAt: new Date().toISOString(), url: '', publishDate: '', title: '',
  referenceVideoId: '', views7d: 0, likes7d: 0, comments7d: 0, favorites7d: 0,
  shares7d: 0, completionRate: 0, conclusion: '', continueSeries: false,
})
