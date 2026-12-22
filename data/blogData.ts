import { getResourcePath } from '../utils/pathUtils'

interface PostDetails {
  id: number
  title: string
  category: string
  cover: string
  summary: string
  titleZh: string
  summaryZh: string
  date: string
  dateZh: string
}

export type MarkdownPost = PostDetails & { markdownFile: string }
export type BlogPost = MarkdownPost | (PostDetails & { interactive: 'ai-in-materials-rd' })

export const blogData: BlogPost[] = [
  {
    id: 1,
    cover: getResourcePath('/static/images/essays/blends.webp'),
    title: 'Data-Driven vs. Physics-Based Modeling of Oil Blending: A Comparative Study',
    category: 'Data Science',
    summary: 'What can a refinery learn from a distillation curve? I tested two ways to predict how a blend of crude oils will behave.',
    titleZh: '用数据还是物理模型来预测原油调和？',
    summaryZh: '炼厂如何预估一桶混合原油的汽柴油产量？我用两种方法预测它的蒸馏曲线，比较各自的得失。',
    date: '2022',
    dateZh: '2022 年',
    markdownFile: getResourcePath('/static/markdown/blog/oil-blending.md'),
  },
  {
    id: 2,
    cover: getResourcePath('/static/images/essays/axioms.webp'),
    title: 'Two Axioms of AI',
    category: 'Artificial Intelligence',
    summary: 'As AI gets more capable, the harder question is what to ask it to do and how to judge success.',
    titleZh: 'AI 的两条公理',
    summaryZh: '当模型越来越强，难题就变成了我们该让它做什么，以及如何判断它做得好不好。',
    date: 'Sep 01, 2025',
    dateZh: '2025 年 9 月 1 日',
    markdownFile: getResourcePath('/static/markdown/blog/two-axioms-of-ai.md'),
  },
  {
    id: 3,
    cover: getResourcePath('/static/images/essays/llms.webp'),
    title: 'A Brief History of Modern LLMs',
    category: 'Artificial Intelligence',
    summary: 'From LLaMA to DeepSeek, I trace how changes in attention and expert routing reshaped the cost of running a language model.',
    titleZh: '现代大语言模型简史',
    summaryZh: '从 LLaMA 到 DeepSeek，我梳理了注意力机制和专家路由的演进，以及它们如何改变大模型的推理成本。',
    date: 'Nov 02, 2025',
    dateZh: '2025 年 11 月 2 日',
    markdownFile: getResourcePath('/static/markdown/blog/a-brief-history-of-modern-llms.md'),
  },
  {
    id: 4,
    interactive: 'ai-in-materials-rd',
    cover: getResourcePath('/static/images/essays/materials.webp'),
    title: 'AI in Materials R&D',
    category: 'Interactive map',
    summary: 'Who pays for a prediction, a lab test or a finished material? Explore 80 companies and research teams by what they deliver.',
    titleZh: 'AI 材料研发产业图谱',
    summaryZh: '从仿真预测到材料量产，客户为哪一步付费？在交互图谱里，探索 80 家企业和研究团队的分工与合作。',
    date: 'Dec 22, 2026',
    dateZh: '2026 年 12 月 22 日',
  },
]

export function articleHash(post: BlogPost) {
  return '#writing/' + ('interactive' in post ? post.interactive : post.markdownFile.split('/').pop()!.replace(/\.md$/, ''))
}
