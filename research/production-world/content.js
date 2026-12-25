// Each example keeps its own geography, time period and unit.
const sources = {
  apple:['苹果 · 2025 财年 10-K','https://www.sec.gov/Archives/edgar/data/320193/000032019325000079/aapl-20250927.htm'],
  mengniu:['蒙牛 · 2025 年报','https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0427/2026042703200.pdf#page=57'],
  feed:['奶牛日粮与牧草 · 宾州州立大学','https://extension.psu.edu/total-mixed-rations-for-dairy-cows'],
  milk:['原奶收运 · 利乐手册','https://dairyprocessinghandbook.tetrapak.com/chapter/collection-and-reception-milk'],
  dairy:['巴氏奶生产线 · 图 9.1','https://dairyprocessinghandbook.tetrapak.com/chapter/pasteurized-and-esl-dairy-products'],
  cold:['农业农村部 · 冷链环节','https://scs.moa.gov.cn/ccll/jszn/202306/t20230621_6430715.htm'],
  plc:['西门子 · 蒙牛工厂案例','https://blogs.sw.siemens.com/opcenter/dairy-industry-4-0-manufacturing-transformation-for-the-china-mengniu-dairy-company/'],
  ti:['德州仪器 · 控制器设计','https://www.ti.com/solution/cpu-plc-controller?subsystemid=15777&variantid=14289'],
  fab:['ASML · 芯片制造','https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made'],
  eto:['乔治城大学 · 芯片供应链','https://chipexplorer.eto.tech/'],
  phone:['iFixit · iPhone 7 拆机','https://www.ifixit.com/Teardown/iPhone+7+Teardown/67382'],
  wipo:['WIPO · 图 4.4 中文版','https://www.wipo.int/edocs/pubdocs/zh/wipo_pub_944_2017.pdf#page=103'],
  parts:['WIPO · 拆解估算表 A-1','https://www.wipo.int/edocs/pubdocs/en/wipo_pub_econstat_wp_41.pdf#page=48'],
  pa:['宾州乳业委员会 · 附件 5、6','https://www.pa.gov/content/dam/copapwp-pagov/en/pmb/documents/ogos/area-1/ogo%20a-993%20%28cro%2010%29%20cost%20replacement%20area%201.pdf#page=11'],
  us:['美国农业部 · 液态奶销量','https://mymarketnews.ams.usda.gov/filerepo/sites/default/files/3358/2026-08-01/1358105/ams_3358_00088.pdf#page=3'],
  cn:['国家统计局 · 2025 年农业生产','https://www.stats.gov.cn/xxgk/jd/sjjd2020/202601/t20260119_1962332.html'],
  price:['美国农业部 · 全脂奶价差','https://ers.usda.gov/data-products/charts-of-note/112769'],
  cornell:['康奈尔大学 · 牧场样本表 1','https://cals.cornell.edu/sites/default/files/2025-08/comparison-of-farms-by-profitability-july2025-v2-final.pdf#page=4'],
  omdia:['Omdia · 2025 出货量','https://omdia.tech.informa.com/pr/2026/jan/global-smartphone-market-grew-2percent-in-2025-while-memory-headwinds-set-the-stage-for-a-challenging-2026'],
  gics:['MSCI · GICS 方法文件','https://www.msci.com/indexes/documents/methodology/1_MSCI_Global_Industry_Classification_Standard_GICS_Methodology_20250220.pdf'],
  gb:['国家统计局 · 国民经济行业分类','https://www.stats.gov.cn/sj/tjbz/gjtjbz/202302/t20230213_1902779.html']
}
const nodes={
  feed:['饲草种植','给奶牛提供饲料','牧草可以与谷物等配成日粮。牧场可以自己种草，也可以向外采购。同样一批草，可能在企业内部流转，也可能成为一笔交易。','feed'],
  pasture:['奶牛牧场','挤奶、冷却，交给收奶车','牧场卖的是生乳。挤奶后就要开始冷却，按时收运。即使乳品厂今天停收，奶牛也不会跟着停产。','milk'],
  dairy:['乳品厂','验收、杀菌、冷却和灌装','乳品厂可以先把奶油分出来，按产品需要调回一部分。做低脂奶时多出来的奶油，还能供给另一条生产线。一批原料就有了几种收入来源。','dairy'],
  truck:['冷链配送','把冷藏巴氏奶送到门店','从工厂到冷柜，承运商既要按时交货，也要维持合适的温度。若配送延迟，留给门店销售的时间就变短。常温奶另有一套工艺。','cold','dairy'],
  market:['超市零售','冷柜陈列，卖给消费者','门店提供便利、陈列和冷藏。进货太多可能卖不完，进货太少又可能缺货。售价减进价之后，还要支付人力、电费和损耗等成本。','price','pa'],
  mobileShop:['手机零售','门店销售，提供售后服务','零售商也可能负责库存和推广。消费者付给门店的钱，还要分给供货商。','wipo'],
  design:['芯片设计','把手机功能变成芯片设计','芯片设计团队把计算需求落实成电路和版图，再交给制造端。以 iPhone 7 为例，苹果设计应用处理器，台积电负责代工。','parts','eto'],
  fab:['晶圆制造','在硅片上制作集成电路','光刻、沉积、刻蚀等工序反复进行，把电路做在晶圆上。经过切割、封装和测试，合格芯片才进入设备。图中合并了这些后续步骤。','fab','eto'],
  display:['显示器件','供应屏幕与触控部件','屏幕和处理器由不同的专业厂商提供，在装配环节汇合。部件价格越高，供应商留下的毛利就越多吗？去「售价」看一组拆机估算。','phone','parts'],
  assembly:['手机装配','把芯片、屏幕等装成整机','装配厂还要集成电池、摄像头、主板和外壳，并完成测试。品牌商可以委托装配厂生产，整机零售价与代工收入相差很大。','phone','wipo'],
  harbor:['货运港口','集货、装卸与转运','货物可通过集装箱衔接陆路和海路。这里演示一种运输选择，实际手机或零部件也可能走空运，图中没有指向特定品牌的航线。'],
  ship:['沿海货运','在不同港口之间运货','船公司出售运输服务。货物要配合港口装卸与船期，装配厂安排库存时，需要考虑从发货到收货的时间。这里是一条假设的海运路线。'],
  ctrl:['工业控制器','把芯片装进产线设备','控制器读取传感器信号，按程序操作阀门或电机。处理器是控制器的部件，控制器则会在生产线上反复工作。','ti','plc']
}
const routes={
  milk:{title:'一盒冷藏鲜奶',color:'#116a50',q:'牛奶从哪一步开始冷藏？',intro:'从牧场刚挤出的生乳开始。顺着路线看，谁在帮它争取时间。',steps:['feed','pasture','dairy','truck','market'],edges:['feed pasture','pasture dairy','dairy truck','truck market']},
  phone:{title:'一部智能手机',color:'#245ab2',q:'谁设计，谁制造，谁卖给你？',intro:'芯片与屏幕从两条路来到装配线。编号方便找位置，两条支线可以同时生产。',steps:['design','fab','display','assembly','mobileShop'],edges:['design fab','fab assembly','display assembly','assembly mobileShop']},
  cross:{title:'芯片的两种去向',color:'#7e4299',q:'鲜奶的上游为什么有芯片厂？',intro:'一条路去手机装配厂，另一条经工业控制器到乳品厂。它们依赖同一个行业，使用的芯片型号和供应商可能完全不同。',steps:['fab','assembly','ctrl','dairy'],edges:['fab assembly','fab ctrl','ctrl dairy']},
  trade:{title:'一段海运旅程',color:'#a74b24',q:'一批货怎样漂洋过海？',intro:'假设一批成品选择沿海货运。不同的承运商和装卸公司接力，最后还要靠陆运送到销售点。',steps:['assembly','harbor','ship','mobileShop'],edges:['assembly harbor','harbor ship','ship mobileShop']}
}
const specials={
  phone:{mobileShop:['手机零售','以专卖店为例，销售整机','渠道把手机送到消费者手里，可能还承担库存、促销、退换货和售后服务。渠道得到的价差还要覆盖这些支出。','wipo']},
  trade:{mobileShop:['手机零售','由目的港经陆运送达','这条示例省略了目的港和末端的运输环节。供应链中的每一次交接，都可能产生时间成本。']},
  cross:{assembly:['手机装配','每部手机都要装入芯片','手机出售时，应用处理器随手机一起交给用户。多生产一部手机，就多需要一套相应的部件。','phone'],dairy:['乳品厂','同一台控制器服务多批鲜奶','西门子在 2017 年披露，蒙牛的生产线用工业控制器调节预处理温度和压力。案例未公开芯片供应商。','plc']}
}
const breakdowns={
  milk:{title:'每加仑 5.03 美元，怎么定的？',label:'美国宾州第一区 · 2025 年 10 月全脂奶定价示例',foot:'这是监管定价表的拟定价格。表内预留的两笔利润不代表企业实际赚到的钱。各项合计 5.0326 美元，标价取到美分。',source:'pa',items:[
    ['原料奶',2.1517,'牧场交付生乳。牧场还要负担饲料、人工和牛舍等成本。','pasture'],
    ['加工、配送与调整',1.5036,'合并加工、能源等调整项及配送差额，并已扣减门店折扣。它是多个项目的净额。','dairy'],
    ['门店运营成本',.8535,'定价表给门店留出处理和销售牛奶的费用。','market'],
    ['包装容器',.2503,'每多卖一加仑装牛奶，就要再消耗一个容器。','dairy'],
    ['批发环节预留利润',.1477,'来自批发定价模型的利润项，实际成本变化会改变最终收益。','dairy'],
    ['门店预留利润',.1258,'约占拟定零售价的 2.5%，实际卖出多少、损耗多少，都会影响门店最终盈利。','market']
  ]},
  phone:{title:'每 100 元零售价，谁拿到多少？',label:'2016 款 iPhone 7 · WIPO 历史估算，按比例折算',foot:'这是历史价值分配估算。毛利还要覆盖研发、销售和管理等费用。各项不能当成今天一部手机的净利润。',source:'wipo',items:[
    ['苹果毛利估算',42,'品牌、设计和软件都影响售价。这里的 42 元还要支持研发、运营等支出。','design'],
    ['材料成本',27,'合并研究里可识别材料的 22 元和未识别材料的 5 元。','assembly'],
    ['分销与零售',15,'渠道需要处理库存、销售及服务，15 元还包含这些成本。','mobileShop'],
    ['供应商毛利与直接人工',11,'合并其他供应商的估算毛利以及直接人工。供应商毛利和工人工资是两种收入。','fab'],
    ['知识产权许可',5,'手机使用了其他权利人的技术，例如移动通信专利。许可费是使用技术所付的对价。','design']
  ]}
}
const shocks={
  chip:['芯片缺货','fab','装配厂和设备厂先查库存','假设所需芯片都买不到，手机厂用完库存后，缺一颗就可能少装一部。乳品厂的控制器若仍完好，现有产线可以继续运转。','若控制器损坏，又没有备件，维修可能拖延。设备存量改变了冲击到达的时间。'],
  box:['包装断供','dairy','最先受限的可能是灌装','假设工厂只有这一种匹配的包装。旧库存用完之后，即使还有原奶，生产线也无法按原规格交货。','备用包材必须适配灌装设备。门店还有多少存货，决定了消费者何时看到空货架。'],
  power:['乳厂停电','dairy','供电一断，生产设备就受影响','假设没有备用供电，乳品厂的泵和制冷设备可能立即停转。厂内仍有可用的包装和完好的控制器，也替代不了电力。','储冷、备用发电机和异地调配会改变结果。设备停机也不代表门店立刻断货。'],
  screen:['屏幕断供','display','手机组装可能先卡住','假设已有的合格屏幕用完，芯片和机壳仍能送到，整机却无法按原设计交付。','第二家供应商只有通过适配和质量验证，才能真正缩短等待时间。']
}
