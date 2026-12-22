import type { Education, Experience } from './profileData'
import type { Update } from './updates'

export const experienceZh: Record<number, Omit<Experience, 'id' | 'logo'>> = {
  1: {
    company: '北京科学智能研究院（AISI）',
    role: '机器学习研究科学家',
    period: '2024 年 1 月至今',
    description: '中国北京',
    achievements: [
      '开发和维护用于原子间势能建模的开源深度学习框架，支持多种计算后端。',
      '搭建大规模训练与评测的自动化流程，提高 GPU 集群的利用率和吞吐量。',
      '用超过 2 亿条材料、分子和蛋白质数据训练基础模型，在基准测试中超过微软和 DeepMind 的模型。',
      '带领团队搭建数据处理流程，通过竞赛收集超过 2,000 万个晶体结构，用于新材料探索。',
    ],
  },
  2: {
    company: 'Validere',
    role: '数据科学家',
    period: '2022 年 11 月至 2023 年 10 月',
    description: '加拿大多伦多',
    achievements: [
      '主导生成式模型和计算机视觉算法的设计、开发与维护，从非结构化资料中提取结构化数据。',
      '开发工具简化排放量计算服务的开发流程，缩短产品发布周期。',
      '将概率模型与排放数据整合到生产流程中，提高碳核算的准确性。',
      '为石油行业客户交付并调优概率模型，帮助客户优化原油调和方案。',
    ],
  },
  3: {
    company: '美国西北大学',
    role: '研究助理',
    period: '2020 年 2 月至 2022 年 11 月',
    description: '美国伊利诺伊州埃文斯顿',
    achievements: [
      '使用自旋极化 DFT+U 方法开展第一性原理模拟，计算二氧化碳在不同金属氧化物固溶体上的吸附能。',
      '建立并验证回归模型，研究金属氧化物碱性与其他化学性质之间的关系。',
      '在同行评议期刊上发表研究成果。',
    ],
  },
}

export const educationZh: Record<string, Omit<Education, 'year' | 'logo'>> = {
  'Northwestern University': {
    degree: '化学工程博士',
    school: '美国西北大学',
    details: '美国伊利诺伊州埃文斯顿',
  },
  'Purdue University - West Lafayette': {
    degree: '化学理学学士（荣誉课程，最高荣誉）',
    school: '普渡大学西拉法叶校区',
    details: '美国印第安纳州西拉法叶',
  },
}

export const updatesZh: Record<number, Pick<Update, 'title' | 'description'>> = {
  1: {
    title: '获得 ZCZ 奖',
    description: '我们获得了<a href="http://www.zcz-award.org.cn/index/shows?catid=6&id=39" target="_blank" rel="noopener noreferrer">ZCZ 奖</a>，该奖项表彰在人工智能基础研究、前沿技术和应用创新方面取得重要突破的团队及个人。',
  },
  2: {
    title: '发布 DPA-3',
    description: 'DPA-3 是一个采用消息传递架构的原子间势模型，能在跨学科的数据集上联合训练，覆盖多种化学和材料体系。发布时，DPA-3 在 <a href="https://matbench-discovery.materialsproject.org/" target="_blank" rel="noopener noreferrer">Matbench Discovery 挑战赛</a>中排名第二，仅次于 Meta 的一个规模大得多的模型。详见<a href="https://doi.org/10.1038/s41524-026-02146-2" target="_blank" rel="noopener noreferrer">正式发表的论文</a>。',
  },
  3: {
    title: '发布 LAMBench',
    description: '我们发布了 LAMBench，一个面向原子大模型的模块化自动评测平台。详见<a href="https://doi.org/10.1038/s41524-025-01929-3" target="_blank" rel="noopener noreferrer">正式发表的论文</a>。',
  },
  4: {
    title: 'OpenLAM 挑战赛收官',
    description: '通过 <a href="https://bohrium.dp.tech/competitions/8821838186?tab=introduce" target="_blank" rel="noopener noreferrer">OpenLAM 晶体结构收集竞赛</a>，我们收集了近 2,000 万个晶体结构，其中约 35 万个位于 OpenLAM 的能量凸包上，为生成式建模和材料科学研究提供了数据。',
  },
  5: {
    title: '加入 AISI',
    description: '我加入了<a href="https://www.aisi.ac.cn/#/" target="_blank" rel="noopener noreferrer">北京科学智能研究院（AISI）</a>，担任机器学习研究科学家。',
  },
}
