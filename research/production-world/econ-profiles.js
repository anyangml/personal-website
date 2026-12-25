// Reading prompts, not measurements of concentration, legal advice or firm rankings.
// Key by GB division, refining particular chains where their economics differ.
const econProfiles=(()=>{
  const rows=[
  ['01 02','产地','Origin','种苗、肥料和用工','Seed, nutrients and labour','同样一块地，比较适种性、单产和分级后能卖出的比例。','Compare suitability, yield and the share meeting buyer grades.'],
  ['03','饲养','Herds','饲料、圈舍和防疫','Feed, housing and herd care','饲料涨价时，谁能用更少的饲料维持产量？','Who can maintain output with less feed when feed prices rise?'],
  ['04','水域','Water','苗种、养护和运输','Stock, care and transport','水域条件和到市场的距离如何影响成活率？','How do local waters and travel time affect survival?'],
  ['05 71','利用率','Usage','设备折旧、调度和维修','Depreciation, dispatch and repairs','能不能把相邻地区的订单排在一起，减少机器空闲？','Can nearby orders keep machines busy between jobs?'],
  ['06 07 08 09 10 12','资源','Access','开采、处理和运输','Extraction, processing and freight','换一个矿区或井场，开采难度和到买家的运距会怎样变？','How would a different site change extraction difficulty and freight distance?'],
  ['11 48 49','交付','Delivery','专用设备、施工和人工','Equipment, crews and installation','客户会让缺少同类工程记录的新团队承接关键工序吗？','Would a buyer entrust a critical stage to a crew without a track record?'],
  ['13 20 22 29','得率','Yield','原料、加工能耗和损耗','Materials, energy and waste','同量原料能加工出多少合格成品？副产品还能卖给谁？','How much saleable output comes from the same input? Who takes by-products?'],
  ['14 15 26 41','渠道','Reach','配方原料、包装和铺货','Ingredients, packaging and distribution','新品牌能否进店上架？试用后有多少顾客会复购？','Can a new brand win shelf space and earn repeat purchases?'],
  ['16','准入','Entry','烟叶分级、加工和库存','Grading, processing and inventory','先看哪些主体能参与收购和加工，再看成本差异。','Check who can buy and process leaf before comparing costs.'],
  ['17 18 19 21 24','周转','Turnover','材料、人工和库存','Materials, labour and stock','需求突然变化时，谁能小批补单，少积压成品？','Who can restock small batches with less inventory risk?'],
  ['23 33','交期','Lead time','材料、调机和设备折旧','Materials, changeovers and depreciation','换规格要停机多久？小批订单能否按时交付？','How long does a changeover take? Can small orders ship on time?'],
  ['25 28 31 32','规模','Scale','原料、能源和产线折旧','Feedstock, energy and depreciation','售价下跌时，原料采购价能否同步下调？产线能否保持满负荷？','Can input prices fall as fast as selling prices? Can the plant stay busy?'],
  ['27 40 74','验证','Testing','检测、质控和人员','Testing, assurance and staff','买家更换供应商前，需要重做哪些测试？','Which tests must a buyer repeat to switch suppliers?'],
  ['30','半径','Distance','燃料、窑炉和运输','Fuel, kilns and freight','货物笨重或易碎，运多远会把出厂价优势吃掉？','How far can a heavy or fragile load travel before freight erases the price advantage?'],
  ['34 35 43 81','服务','Service','零部件、技术人员和售后','Parts, technicians and support','机器停一天会损失多少？附近有没有备件和维修人员？','What does a day of downtime cost? Are parts and technicians nearby?'],
  ['36 37','量产','Scale-up','零部件、工装和质保','Components, tooling and warranties','研发和模具费用要靠多少订单分摊？客户如何判断可靠性？','How many orders cover engineering and tooling? How do buyers judge reliability?'],
  ['38 39','良率','Yield','核心器件、折旧和测试','Components, depreciation and tests','同一批投入有多少件通过测试？换供应商是否要重新验证？','How many units pass testing? Would switching require requalification?'],
  ['42','回收网','Collection','回收、分拣和运输','Collection, sorting and haulage','谁能持续收到足够纯净的废料，让下游愿意长期采购？','Who can source scrap pure enough to secure repeat orders?'],
  ['44 45 46 57','管网','Grid','网络建设、维护和损耗','Networks, maintenance and losses','同一片区域再建一套管网或电网，需要多少用户才能摊薄成本？','How many customers would justify duplicating the local network?'],
  ['47 50','履约','Execution','材料、施工和垫资','Materials, crews and working capital','工程款按节点支付，谁能承担前期垫资和返工？','Who can carry upfront costs and rework until milestone payments arrive?'],
  ['51 52','采购','Sourcing','进货、库存和履约','Stock, inventory and fulfilment','大批采购省下的钱，能否覆盖库存、损耗和退货？','Can bulk discounts cover storage, spoilage and returns?'],
  ['53 54 55 56 58 59 60','密度','Density','运力、人工和场站','Capacity, labour and hubs','回程能否带货或载客？订单越密，每单分摊的固定成本越低。','Can the return trip carry freight or people? More orders share the same fixed costs.'],
  ['61 62 80 82 89 90','选址','Location','租金、人员和耗材','Rent, staffing and supplies','每个时段有多少付费顾客？高峰期之外能否覆盖租金？','How many customers pay each hour? Can quieter periods cover rent?'],
  ['63','覆盖','Coverage','网络建设、维护和带宽','Rollout, upkeep and bandwidth','新增一个用户要不要再建基站？偏远地区覆盖要花多少？','Does another subscriber require a new cell site? What does rural coverage cost?'],
  ['64','网络','Network','系统、获客和运维','Systems, acquisition and operations','用户和商户会怎样互相吸引？同时使用多个平台是否容易？','How do users and sellers attract each other? Is it easy to use several platforms?'],
  ['65','迁移','Switching','研发、部署和维护','Development, deployment and maintenance','切换软件时，哪些数据、接口和人员培训要重做？','Which data, integrations and training must be redone to switch?'],
  ['66 67 68 69','信任','Trust','系统、人员和风险控制','Systems, staff and risk controls','把交易交给新机构前，客户会怎样核对资质和风险保障？','How would customers check a new provider’s credentials and safeguards?'],
  ['70','区位','Location','物业维护、场地和人工','Property upkeep, premises and labour','服务区域能否连成片？换位置后还能服务同一批客户吗？','Can service areas be clustered? Would a move lose existing customers?'],
  ['72','组织','Coordination','人员、采购和履约','Staff, sourcing and fulfilment','订单临时变动时，谁有能力协调多家供应商？','Who can coordinate multiple suppliers when orders change?'],
  ['73 75 79','知识','Expertise','仪器、数据和专业人员','Instruments, data and specialists','新人可以购买仪器，能否获得长期积累的数据和经验？','Can a newcomer buy accumulated data and know-how along with instruments?'],
  ['76 77 78 83 88 91 92 93 94 95 96 97','公共协作','Public role','经费、人力和设施运维','Funding, staff and facility upkeep','先分清谁出资、谁执行、谁受益。公共服务可比较覆盖和质量，未必适合按市占率排名。','Separate funder, operator and beneficiary. Coverage and quality may matter more than market share.'],
  ['84 85','专业人员','Staffing','专业人员、设施和耗材','Specialists, facilities and consumables','增加床位或诊室以后，能否招到足够的专业人员？','Can qualified staff be recruited as beds or clinics expand?'],
  ['86 87','版权','Rights','版权、制作和发行','Rights, production and distribution','谁有权继续发行？新增一位观众或读者要多花多少钱？','Who controls future distribution? How much does one more reader or viewer cost?'],
  ['milk gb1441 gb1493 gb0311 gb1432 gb5432 gb5930','冷链','Cold chain','原料、冷藏和临期损耗','Inputs, refrigeration and spoilage','保质期内能覆盖多远？沿途有多少门店能分摊一辆冷藏车的费用？','How far can stock travel before expiry? How many stores share each refrigerated route?'],
  ['gb3973 gb3973-2 cross gb3985 gb3562 gb3974','良率','Yield','精密设备、材料和测试','Precision tools, materials and tests','同样开一条线，良率越低，分摊到每件合格品的设备成本就越高。','Lower yields spread the same equipment costs over fewer good units.'],
  ['gb6520','设计','Design','研发人员、设计工具和试产','Engineers, design tools and trial runs','设计错误要不要重新流片？哪些模块可以在下一代复用？','Would an error need a new tape-out? What can the next design reuse?'],
  ['phone gb3961 gb3911','生态','Ecosystem','元器件、组装和渠道','Components, assembly and channels','换品牌时，应用、配件和数据能否一起迁移？','Can buyers take their apps, accessories and data with them?'],
  ['gb4413 gb4415 gb4416','并网','Grid access','建设、设备折旧和运维','Construction, depreciation and upkeep','能发出多少电？其中多少能送进电网并获得结算？','How much generation can reach the grid and earn payment?'],
  ['gb6450','利用率','Usage','服务器、机房和电力','Servers, data centres and power','空闲服务器也会折旧。不同客户的高峰能否错开？','Idle servers still depreciate. Can customers share capacity at different peak times?'],
  ['gb5292 gb6432','网络','Network','系统、流量和履约','Systems, traffic and fulfilment','买家和卖家会互相吸引。新平台要先补贴哪一边？','Buyers and sellers attract one another. Which side might a new platform subsidise first?']
  ]
  const byKey=new Map()
  for(const [keys,...value] of rows)for(const key of keys.split(' '))byKey.set(key,value)
  return (code,id)=>byKey.get(id)||byKey.get(code)
})()
