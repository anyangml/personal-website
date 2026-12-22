import { getResourcePath } from '../utils/pathUtils';

export interface Experience {
  id: number;
  role: string;
  company: string;
  logo: string;
  period: string;
  description: string;
  achievements: string[];
}

export interface Education {
  degree: string;
  school: string;
  logo: string;
  year: string;
  details: string;
}

export interface Publication {
  title: string;
  authors: string[];
  date: string;
  journal: string;
  project?: string;
  link: string;
}

export const EXPERIENCE: Experience[] = [
  {
    id: 1,
    role: 'Machine Learning Research Scientist',
    company: 'AI for Science Institute',
    logo: getResourcePath('/static/images/logos/aisi_logo.png'),
    period: 'Jan 2024 - Present',
    description: 'Beijing, China',
    achievements: [
      'Developed and maintained open-source deep learning frameworks for interatomic potentials with multi-backend support, broadening adoption and accessibility.',
      'Built automated MLOps pipelines for large-scale training and evaluation, maximizing GPU cluster utilization and throughput.',
      'Trained foundation models on 200M+ materials, molecules, and proteins, surpassing benchmarks from Microsoft and DeepMind.',
      'Led a team to build a data pipeline that collected 20M+ crystal structures through competitions, accelerating materials discovery.'
    ]
  },
  {
    id: 2,
    role: 'Data Scientist',
    company: 'Validere',
    logo: getResourcePath('/static/images/logos/validere_logo.png'),
    period: 'Nov 2022 - Oct 2023',
    description: 'Toronto, Canada',
    achievements: [
      'Spearheaded the design, implementation, and maintenance of generative ML models and computer vision algorithms to convert unstructured data into structured formats.',
      'Engineered software solutions that streamlined the development of emission calculator services, cutting product release timelines significantly.',
      'Developed and operationalized ML workflows combining probabilistic modeling with emissions data integration, driving higher accuracy in carbon accounting.',
      'Delivered and fine-tuned probabilistic models for oil industry clients, enabling data-driven optimization of blending operations.'
    ]
  },
  {
    id: 3,
    role: 'Research Associate',
    company: 'Northwestern University',
    logo: getResourcePath('/static/images/logos/northwestern_logo.svg'),
    period: 'Feb 2020 - Nov 2022',
    description: 'Evanston, IL, USA',
    achievements: [
      'Conducted first-principles simulations using spin-polarized DFT+U to quantify CO₂ adsorption energies across diverse metal oxide solid solutions.',
      'Designed and validated regression models to reveal relationships between metal oxide basicity and key chemical properties.',
      'Disseminated research outcomes through peer-reviewed publications in distinguished academic journals.'
    ]
  }
];

export const EDUCATION: Education[] = [
  {
    degree: 'Ph.D. in Chemical Engineering',
    school: 'Northwestern University',
    logo: getResourcePath('/static/images/logos/northwestern_logo.svg'),
    year: '2014 - 2019',
    details: 'Evanston, IL, USA'
  },
  {
    degree: 'B.Sc. in Chemistry (Honors | Highest Distinction)',
    school: 'Purdue University - West Lafayette',
    logo: getResourcePath('/static/images/logos/purdue_logo.svg'),
    year: '2012 - 2014',
    details: 'West Lafayette, IN, USA'
  }
];

export const PUBLICATIONS: Publication[] = [
  {
    title: "Learning Electron Density with Virtual Atoms for Transferable Atomistic Representations",
    authors: ["Yuzhi Liu", "Xinzijian Liu", "Chengqian Zhang", "Anyang Peng", "Duo Zhang", "Han Wang"],
    date: "Oct 2026",
    journal: "Preprint",
    link: "https://arxiv.org/abs/2610.14521",
  },
  {
    title: "A strategic roadmap for an atomistic machine-learning ecosystem",
    authors: ["Jörg Behler", "Michele Ceriotti", "Cecilia Clementi", "Gábor Csányi", "Alin-Marin Elena", "Aditi Krishnapriyan", "Joseph W. Abbott", "Fabio Affinito", "Albert P. Bartók", "Ilyes Batatia", "Filippo Bigi", "Florian N. Brünig", "Yannick Calvino Alonso", "Giuseppe Carleo", "Aurélie Champagne", "Stefan Chmiela", "Marc L. Descoteaux", "Ralf Drautz", "Alexandra Farcas", "Meng Gao", "Rohit Goswami", "Michael F. Herbst", "Christian Holm", "James R. Kermode", "Alexander L. M. Knoll", "Tobias Kreiman", "Marcel F. Langer", "Hoang-Thien Luu", "Yury Lysogorskiy", "Mihai-Cosmin Marinica", "Rocco Meli", "Klaus-Robert Müller", "Frank Noé", "Mohamadhosein Nosratjoo", "Simon Olsson", "Christoph Ortner", "Aldo S. Pasos-Trejo", "Anyang Peng", "Eric Qu", "Andrea Rizzi", "Mariana Rossi", "Bassem Sboui", "Gregor N. C. Simm", "Alexandre Tkatchenko", "Jacopo Venturin", "O. Anatole von Lilienfeld", "William C. Witt", "Brandon M. Wood", "Tigany Zarrouk", "Fabian Zills"],
    date: "Sep 2026",
    journal: "Preprint",
    link: "https://arxiv.org/abs/2609.39090",
  },
  {
    title: "Mixture of experts architectures for machine learning interatomic potentials",
    authors: ["Yuzhi Liu", "Duo Zhang", "Anyang Peng", "Weinan E", "Linfeng Zhang", "Han Wang"],
    date: "Aug 2026",
    journal: "npj Artificial Intelligence 2, 93 (2026)",
    link: "https://doi.org/10.1038/s44387-026-00144-9",
  },
  {
    title: "DPA4: Pushing the Accuracy-Cost Frontier of Interatomic Potentials with EMFA SO(2) Convolution",
    authors: ["Tiancheng Li", "Wentao Li", "Anyang Peng", "Jianming Xue", "Linfeng Zhang", "Duo Zhang", "Han Wang"],
    date: "Jun 2026",
    journal: "Preprint",
    link: "https://arxiv.org/abs/2606.02419",
  },
  {
    title: "A graph neural network for the era of large atomistic models",
    authors: ["Duo Zhang", "Anyang Peng", "Chun Cai", "Wentao Li", "Yuanchang Zhou", "Jinzhe Zeng", "Mingyu Guo", "Chengqian Zhang", "Bowen Li", "Hong Jiang", "Tong Zhu", "Weile Jia", "Linfeng Zhang", "Han Wang"],
    date: "May 2026",
    journal: "npj Computational Materials 12, 276 (2026)",
    link: "https://doi.org/10.1038/s41524-026-02146-2",
    project: "DPA-3",
  },
  {
    title: "Multi-Task Fine-Tuning Enables Robust Out-of-Distribution Generalization in Atomistic Models",
    authors: ["Chengqian Zhang", "Duo Zhang", "Anyang Peng", "Mingyu Guo", "Yuzhi Zhang", "Lei Wang", "Guolin Ke", "Linfeng Zhang", "Tiejun Li", "Han Wang"],
    date: "Jan 2026",
    journal: "Preprint",
    link: "https://arxiv.org/abs/2601.08486",
  },
  {
    title: "LAMBench: a benchmark for large atomistic models",
    authors: ["Anyang Peng", "Chun Cai", "Mingyu Guo", "Duo Zhang", "Chengqian Zhang", "Wanrun Jiang", "Yinan Wang", "Antoine Loew", "Chengkun Wu", "Weinan E", "Linfeng Zhang", "Han Wang"],
    date: "Jan 2026",
    journal: "npj Computational Materials 12, 62 (2026)",
    link: "https://doi.org/10.1038/s41524-025-01929-3",
    project: "LAMBench",
  },
  {
    title: "dpdata: A Scalable Python Toolkit for Atomistic Machine Learning Data Sets",
    authors: ["Jinzhe Zeng", "Xingliang Peng", "Yong-Bin Zhuang", "Haidi Wang", "Fengbo Yuan", "Duo Zhang", "Renxi Liu", "Yingze Wang", "Ping Tuo", "Yuzhi Zhang", "Yixiao Chen", "Yifan Li", "Cao Thang Nguyen", "Jiameng Huang", "Anyang Peng", "Marián Rynik", "Wei-Hong Xu", "Zezhong Zhang", "Xu-Yuan Zhou", "Tao Chen", "Jiahao Fan", "Wanrun Jiang", "Bowen Li", "Denan Li", "Haoxi Li", "Wenshuo Liang", "Ruihao Liao", "Liping Liu", "Chenxing Luo", "Logan Ward", "Kaiwei Wan", "Junjie Wang", "Pan Xiang", "Chengqian Zhang", "Jinchao Zhang", "Rui Zhou", "Jia-Xin Zhu", "Linfeng Zhang", "Han Wang"],
    date: "Nov 2025",
    journal: "J. Chem. Inf. Model. 2025, 65 (21), 11497–11504",
    link: "https://doi.org/10.1021/acs.jcim.5c01767",
  },
  {
    project: 'OpenLAM',
    title: 'The OpenLAM Challenges: LAM Crystal Philately competition',
    authors: ['Anyang Peng', 'Xinzijian Liu', 'Ming-Yu Guo', 'Linfeng Zhang', 'Han Wang'],
    date: 'Jun 2025',
    journal: 'Mach. Learn.: Sci. Technol. 6 020701',
    link: 'https://iopscience.iop.org/article/10.1088/2632-2153/add3bf'
  },
  {
    project: 'DeePMD-kit',
    title: 'DeePMD-kit v3: A Multiple-Backend Framework for Machine Learning Potentials',
    authors: ['Jinzhe Zeng', 'Duo Zhang', 'Anyang Peng', 'Xiangyu Zhang', 'Sensen He', 'Yan Wang', 'Xinzijian Liu', 'Hangrui Bi', 'Yifan Li', 'Chun Cai', 'Chengqian Zhang', 'Yiming Du', 'Jia-Xin Zhu', 'Pinghui Mo', 'Zhengtao Huang', 'Qiyu Zeng', 'Shaochen Shi', 'Xuejian Qin', 'Zhaoxi Yu', 'Chenxing Luo', 'Ye Ding', 'Yun-Pei Liu', 'Ruosong Shi', 'Zhenyu Wang', 'Sigbjørn Løland Bore', 'Junhan Chang', 'Zhe Deng', 'Zhaohan Ding', 'Siyuan Han', 'Wanrun Jiang', 'Guolin Ke', 'Zhaoqing Liu', 'Denghui Lu', 'Koki Muraoka', 'Hananeh Oliaei', 'Anurag Kumar Singh', 'Haohui Que', 'Weihong Xu', 'Zhangmancang Xu', 'Yong-Bin Zhuang', 'Jiayu Dai', 'Timothy J Giese', 'Weile Jia', 'Ben Xu', 'Darrin M York', 'Linfeng Zhang', 'Han Wang'],
    date: 'May 2025',
    journal: 'J. Chem. Theory Comput. 2025, 21, 9, 4375–4385',
    link: 'https://pubs.acs.org/doi/abs/10.1021/acs.jctc.5c00340',
  },
  {
    title: 'DPA-2: a large atomic model as a multi-task learner',
    authors: ['Duo Zhang', 'Xinzijian Liu', 'Xiangyu Zhang', 'Chengqian Zhang', 'Chun Cai', 'Hangrui Bi', 'Yiming Du', 'Xuejian Qin', 'Anyang Peng', 'Jiameng Huang', 'Bowen Li', 'Yifan Shan', 'Jinzhe Zeng', 'Yuzhi Zhang', 'Siyuan Liu', 'Yifan Li', 'Junhan Chang', 'Xinyan Wang', 'Shuo Zhou', 'Jianchuan Liu', 'Xiaoshan Luo', 'Zhenyu Wang', 'Wanrun Jiang', 'Jing Wu', 'Yudi Yang', 'Jiyuan Yang', 'Manyi Yang', 'Fu-Qiang Gong', 'Linshuang Zhang', 'Mengchao Shi', 'Fu-Zhi Dai', 'Darrin M York', 'Shi Liu', 'Tong Zhu', 'Zhicheng Zhong', 'Jian Lv', 'Jun Cheng', 'Weile Jia', 'Mohan Chen', 'Guolin Ke', 'Weinan E', 'Linfeng Zhang', 'Han Wang'],
    date: 'Dec 2024',
    journal: 'npj Comput Mater 10, 293 (2024)',
    link: 'https://www.nature.com/articles/s41524-024-01493-2',
  },
  {
    title: 'Computational Chemistry and Machine Learning-Assisted Screening of Supported Amorphous Metal Oxide Nanoclusters for Methane Activation',
    authors: ['Xijun Wang', 'Kaihang Shi', 'Anyang Peng', 'Randall Q Snurr'],
    date: 'Dec 2024',
    journal: 'ACS Catal. 2024, 14, 24, 18708–18721',
    link: 'https://pubs.acs.org/doi/abs/10.1021/acscatal.4c04021',
  },
  {
    title: 'Molecular Tuning of Reactivity of Zeolite Protons in HZSM-5',
    authors: ['Yaxin Chen', 'Xinyou Ma', 'John H Hack', 'Shuhao Zhang', 'Anyang Peng', 'James P Dombrowski', 'Gregory A Voth', 'Andrei Tokmakoff', 'Mayfair C Kung', 'Harold H Kung'],
    date: 'Apr 2024',
    journal: 'J. Am. Chem. Soc. 2024, 146, 15, 10342–10356',
    link: 'https://pubs.acs.org/doi/abs/10.1021/jacs.3c12680',
  },
  {
    title: 'Probing the structure–property relationships of supported copper oxide nanoclusters for methane activation',
    authors: ['Xijun Wang', 'Kaihang Shi', 'Anyang Peng', 'Randall Q Snurr'],
    date: 'Feb 2024',
    journal: 'EES Catal., 2024, 2, 351-364',
    link: 'https://pubs.rsc.org/en/content/articlehtml/2024/ey/d3ey00234a',
  },
  {
    title: 'Effect of Composition and Local Environment on CO2 Adsorption on Nickel and Magnesium Oxide Solid Solutions',
    authors: ['Anyang Peng', 'Andrew S Rosen', 'Randall Q Snurr', 'Harold H Kung'],
    date: 'Nov 2022',
    journal: 'J. Phys. Chem. C 2022, 126, 46, 19705–19714',
    link: 'https://pubs.acs.org/doi/abs/10.1021/acs.jpcc.2c05799',
  },
  {
    title: 'The role of Co-ZSM-5 catalysts in aerobic oxidation of ethylbenzene',
    authors: ['Anyang Peng', 'Mayfair C Kung', 'Matthew O Ross', 'Brian M Hoffman', 'Harold H Kung'],
    date: 'Jul 2020',
    journal: 'Top Catal 63, 1708–1716 (2020)',
    link: 'https://link.springer.com/article/10.1007/s11244-020-01305-z',
  },
  {
    title: 'Noncontact catalysis: Initiation of selective ethylbenzene oxidation by Au cluster-facilitated cyclooctene epoxidation',
    authors: ['Anyang Peng', 'Mayfair C Kung', 'Robert RO Brydon', 'Matthew O Ross', 'Linping Qian', 'Linda J Broadbelt', 'Harold H Kung'],
    date: 'Jan 2020',
    journal: 'Sci. Adv. 6 (5), eaax6637 (2020)',
    link: 'https://www.science.org/doi/full/10.1126/sciadv.aax6637',
  },
  {
    title: 'In situ formed Co clusters in selective oxidation of α-CH bond: Stabilizing effect from reactants',
    authors: ['Zhijie Wang', 'Anxiang Guan', 'Mayfair C Kung', 'Anyang Peng', 'Harold H Kung', 'Ximeng Lv', 'Gengfeng Zheng', 'Linping Qian'],
    date: 'Jun 2019',
    journal: 'Molecular Catalysis 2019, 470, 1–7',
    link: 'https://www.sciencedirect.com/science/article/abs/pii/S2468823119301348',
  },
  {
    title: 'Microkinetic modeling of homogeneous and gold nanoparticle-catalyzed oxidation of cyclooctene',
    authors: ['Robert RO Brydon', 'Anyang Peng', 'Linping Qian', 'Harold H Kung', 'Linda J Broadbelt'],
    date: 'March 2018',
    journal: 'Ind. Eng. Chem. Res. 2018, 57, 14, 4832–4840',
    link: 'https://pubs.acs.org/doi/abs/10.1021/acs.iecr.8b00315',
  }
];
