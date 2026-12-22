import companies from './companies.json'
export { companies }
export type Company = typeof companies[number]
export const lookup = new Map(companies.map(company => [company.id, company]))

// The seven roles and the order of examples follow the December 2026 research snapshot.
export const groups = [
  {
    title: 'Industrial users', offer: 'Set specifications and test materials in use',
    examples: [74, 79, 75, 76, 80, 72, 73, 77, 78],
    focus: 'Who sets the specifications?',
    description: 'Industrial teams can develop a material in-house, buy software, commission research or buy a finished product.',
    question: 'Who controls the production line, signs off on performance and approves the purchase?',
  },
  {
    title: 'Simulation & prediction', icon: 1, offer: 'Simulators and property models',
    examples: [1, 4, 9, 10],
    focus: 'The buyer runs the calculations',
    description: 'Vendors charge for software licenses or cloud computing. Customers choose which candidates to test in the lab.',
    question: 'How much time and money does a simulation save at the same level of accuracy?',
  },
  {
    title: 'R&D software', icon: 5, offer: 'Formulation and lab data systems',
    examples: [16, 15, 19, 20],
    focus: 'The buyer runs the research workflow',
    description: 'These systems connect experimental records, data management and formulation design. Vendors charge subscriptions, license fees and implementation fees.',
    question: 'Can the next customer use the same system with less implementation work?',
  },
  {
    title: 'Labs & testing', icon: 2, offer: 'Lab automation and test reports',
    examples: [39, 42, 52, 46],
    focus: 'The buyer pays for experiments',
    description: 'Customers may buy equipment, pay for systems integration or commission tests. Each model depends on generating usable, reproducible data.',
    question: 'How much does each usable result cost, and how often can another lab reproduce it?',
  },
  {
    title: 'Contract R&D', icon: 0, offer: 'Custom formulations and samples',
    examples: [31, 32, 36, 35],
    focus: 'The buyer commissions a specific result',
    description: 'Payments can follow milestones or a share of eventual proceeds. The customer sets targets for performance, cost and manufacturing.',
    question: 'Who signs off on each milestone, pays for failed experiments and owns the resulting IP?',
  },
  {
    title: 'Materials & licensing', icon: 4, offer: 'Materials, components and licenses',
    examples: [53, 54, 58, 59],
    focus: 'The buyer acquires a product or a license',
    description: 'Suppliers can sell materials or parts, or license a process. Each route has different qualification and production requirements.',
    question: 'What evidence exists for sample testing, qualification, repeat orders at scale or licensing income?',
  },
  {
    title: 'Technology providers', offer: 'Supply compute, models and development platforms',
    examples: [70, 65, 69, 67, 68, 63, 64, 66, 71],
    focus: 'Which capabilities transfer across projects?',
    description: 'General models, computing resources and development platforms serve specialist suppliers as well as industrial teams doing their own research.',
    question: 'What can outside developers reuse, and what value comes from the model, the computing resources or the software?',
  },
]
export const sectors: Record<number, string> = {
  74: 'Batteries', 79: 'Chemicals', 75: 'Solar', 76: 'Steel', 80: 'Water treatment',
  72: 'Light alloys', 73: 'Solar', 77: 'Chemicals', 78: 'Automotive',
  70: 'Compute', 65: 'Cloud', 69: 'Atomic models', 67: 'Discovery', 68: 'R&D platforms',
  63: 'AI agents', 64: 'Force fields', 66: 'Industrial models', 71: 'Molecular models',
}

interface CaseStudy {
  title: string
  roles: [string, string, number?][]
  takeaway: string
  sources: [string, string][]
}

export const studies: Record<number, CaseStudy> = {
  1: {
    title: 'One supplier, three budgets',
    roles: [
      ['Beihang University', 'Awarded a cloud services contract worth RMB 99,000.'],
      ['Eastern Institute of Technology, Ningbo', 'Awarded an automated transfer system contract worth RMB 440,000.'],
      ['Yibin Libode', 'Put a materials characterization and testing platform into service.'],
    ],
    takeaway: 'DP Technology sells computing, equipment and research services. For cloud services, check renewals. For equipment, check acceptance and utilization. For research services, check delivery and use on site. An award or an operating installation leaves payment collection unconfirmed.',
    sources: [
      ['Beihang procurement notice', 'https://zbcg.buaa.edu.cn/info/1049/45947.htm'],
      ['Ningbo procurement notice', 'https://procurement.eitech.edu.cn/hwcj/1579.chtml'],
      ['Reporting from Yibin', 'https://cbgc.scol.com.cn/news/8243507'],
    ],
  },
  58: {
    title: 'License an alloy or manufacture parts?',
    roles: [
      ['Alloyed', 'Designs alloys with computational methods.'],
      ['Licensing', 'Licensed cast nickel alloy technology to Hitachi Metals.'],
      ['Manufacturing', 'Made and tested representative parts using its own alloys.'],
    ],
    takeaway: 'A license hinges on territory, duration, exclusivity and fees. Manufacturing depends on customer qualification, yield and capacity utilization. Public figures do not break out revenue by route.',
    sources: [['Alloyed profile', 'https://alloyed.com/about'], ['Oxford interview', 'https://www.ox.ac.uk/alumni/articles/were-building-a-big-company']],
  },
  79: {
    title: 'Three roles in DuPont’s November collaboration',
    roles: [
      ['DuPont', 'Defines the formulation problem.'],
      ['Microsoft', 'Coordinates research through Discovery.', 68],
      ['NobleAI', 'Uses VIP to predict performance and screen formulations.', 29],
    ],
    takeaway: 'Who owns the customer relationship? Look at who connects the existing data and schedules the next experiment, then ask how much of the workflow would change if a supplier left. DuPont announced a separate data collaboration with Uncountable in April. The November announcement disclosed neither contract value nor measured productivity gains.',
    sources: [['DuPont announcement', 'https://www.dupont.com/news/dupont-announces-collaboration-with-microsoft-and-nobleai-to-accelerate-rd-innovation-with-ai.html']],
  },
  80: {
    title: 'A new material and an existing product',
    roles: [
      ['Kemira', 'Defines the water treatment problem.'],
      ['CuspAI and A*STAR', 'Design and validate new materials, respectively.', 36],
      ['Puraffinity', 'Works with Kemira separately to market the G400+ adsorbent.'],
    ],
    takeaway: 'For a new material, check service life and cost in real water. For G400+, look for paid deployments. Marketing the existing product leaves procurement of the new material an open question.',
    sources: [
      ['Kemira research update', 'https://www.kemira.com/news-and-stories/newsroom/releases/new-ai-designed-materials-show-promising-potential-to-remove-forever-chemicals-from-drinking-water-in-industry-first-breakthrough/'],
      ['CuspAI on experimental roles', 'https://cusp.ai/blog/the-ai-materials-foundry-gets-to-work/'],
      ['Kemira and Puraffinity', 'https://www.kemira.com/news-and-stories/newsroom/releases/kemira-expands-pfas-removal-capabilities-through-partnership-with-puraffinity/'],
    ],
  },
}
