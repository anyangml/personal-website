import { PUBLICATIONS } from './profileData'

export const research = [
  {
    name: 'DPA-3',
    description: 'We built a graph neural network that learns how atoms interact across a wide range of molecules and materials.',
    descriptionZh: '我们用图神经网络学习原子间的相互作用，让同一个模型可以研究多种分子和材料。',
    paper: '2506.01686',
  },
  {
    name: 'LAMBench',
    description: 'How well do models perform on unfamiliar systems? We built an automated benchmark to compare large atomistic models on the same tasks.',
    descriptionZh: '遇到训练时没见过的体系，模型表现如何？我们搭建了自动化评测平台，用同一组任务比较不同原子大模型的表现。',
    paper: '2504.19578',
  },
  {
    name: 'OpenLAM',
    description: 'Our Crystal Philately competition collected nearly 20 million crystal structures, including about 350,000 on the OpenLAM convex hull.',
    descriptionZh: '我们通过晶体结构收集竞赛汇集了近 2,000 万个晶体结构，其中约 35 万个位于 OpenLAM 的能量凸包上。',
    paper: '2632-2153/add3bf',
  },
  {
    name: 'DeePMD-kit',
    description: 'I helped develop an open-source toolkit for training machine learning potentials. Version 3 lets researchers work across multiple deep learning frameworks.',
    descriptionZh: '我参与开发了这个用于训练机器学习势函数的开源工具包。第三版支持多种深度学习框架，研究者可以按需选择。',
    paper: 'acs.jctc.5c00340',
  },
].map(item => ({
  ...item,
  publication: PUBLICATIONS.find(pub => pub.link.endsWith(item.paper))!,
}))
