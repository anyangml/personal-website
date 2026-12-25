// The product lens is independent from the classification tree. A facility can be
// used in many chains. A two-digit code deliberately stops at the division level.
const productNames={milk:'鲜奶',phone:'手机',car:'电动汽车',shirt:'运动衫',rice:'大米',book:'图书',home:'住宅',power:'电力',cross:'芯片交集',trade:'海运'}
const staples=Object.keys(productNames).slice(0,8)
const facilities={}
for(const [id,[name,sub,notes,...citations]] of Object.entries(nodes)){
  facilities[id]={name,sub,notes,citations,model:id==='mobileShop'?'market':id,code:gbPaths[id][2].split(' ')[0]}
}
function facility(id,name,model,code,notes){
  facilities[id]={name,model,code,notes,citations:[]}
}
function representative(id,name,code,notes){
  facility(id,name,code,divisionCases[code][0],notes||divisionCases[code][5])
}
representative('milker','挤奶设备厂','35')
facility('packing','奶盒厂','packing','2231','乳品厂买的是能在指定灌装线上成型、封口的食品包装。每装一盒奶就要消耗一个包装。')
facility('bakery','烘焙坊','bakery','1411','假如乳厂做低脂奶，分离出的部分乳脂可以制成奶油，再卖给烘焙坊。它与主线上的牛奶有同一个源头。')
facility('customer','消费者','residence','','购买者为成品付款。这条路线到家庭为止，家庭消费单独列出，不分配生产行业代码。')
facility('battery','电池厂','battery','3841','电芯组合成电池包，还要配上保护和管理部件。手机电池和车用电池包的容量、形状与设计要求不同。')
facility('brand','手机品牌','design','65','在这笔假设交易中，品牌方负责设计，并分别购买代工、零部件和装配服务。代码只指向芯片设计这项活动。')
representative('tires','轮胎厂','29')
representative('auto','整车厂','36')
representative('motor','电机厂','38','把铜线、铁芯等做成电机。装在车上时，驱动电机把电能转成车轮的机械运动。')
representative('copper','铜冶炼厂','32')
facility('dealer','汽车门店','dealer','5261','门店在厂家和车主之间安排试驾、交车和售后。这里采用经销商买断再销售的例子，品牌也可能直营。')
facility('knit','针织厂','17','1761','针织机把纱线弯成一个个相互套接的线圈。经过染整，面料才能按颜色、手感等要求交给制衣厂。')
representative('oil','油田','07')
facility('resin','石化厂','25','26','从原油出发，经过炼制、化工转化和聚合才能得到纺丝用的聚酯。这里将多家工厂合画为一站，省略不同原料路线。')
representative('fiber','化纤厂','28')
representative('sewing','制衣厂','18')
facility('apparel','服装店','apparel','5232','衣服按颜色和尺码分开备货，卖不动的尺码打折时，热门尺码可能已经断货。')
facility('paddy','水稻田','paddy','0111','收割下来的稻谷还带着稻壳。把谷物干燥到适合储藏和加工的状态后，才送到米厂。')
representative('mill','碾米厂','13')
facility('grain','粮食批发','51','5121','从米厂整批购入，按不同商店的订货量分送。这里用的是城市里经过批发商的销售路线。')
facility('kitchen','家庭餐桌','kitchen','','家庭从超市买回大米煮成米饭。一袋成品的价格也覆盖了之前的加工、包装和分销。')
facility('fodder','饲料厂','feedMill','1329','碾米分出的米糠可以进入饲料配方。米糠和大米走向不同的市场。')
representative('harvest','农机服务站','05')
facility('timber','木材加工','20','2011','锯木厂的边角料能加工成制浆木片。纸浆也可以来自其他植物纤维和回收纸。')
facility('paper','造纸厂','paperMill','2221','木片经过制浆，再由纸机抄造成纸。这里把制浆和造纸合并在一站。')
representative('press','印刷厂','23','把出版社的定稿印到纸上，再折页、装订成册。较大的印量可以分摊准备成本，也可能带来滞销。')
representative('publisher','出版社','86')
facility('bookshop','书店','bookshop','5243','书店向出版或发行方订书，安排展示和销售。这里假设书店买入再卖给读者。')
representative('stone','石灰石矿','10')
representative('cement','水泥厂','30')
representative('windows','门窗厂','33')
representative('build','施工现场','47')
facility('developer','开发商','K','7010','这里以开发企业委托施工、向买家交房为例。图上表示工程交接关系，实际付款可能早于交付。')
facility('resident','住户','residence','','住户验收、接收住宅。购房付款可以分期，箭头只说明合同双方，不代表付款的时间。')
representative('bank','银行','66','假设开发企业通过贷款获得周转资金，要按合同偿还本金并支付利息。借到的资金和售房收入要分开看。')
representative('coal','煤矿','06')
facility('thermal','燃煤电厂','thermalPlant','4411','用燃煤产生热量，经蒸汽和汽轮机带动发电机。图中只追踪一种火电方式，电网还会接入其他电源。')
representative('wind','风电场','44')
facilities.wind.model='windFarm'
facility('grid','输配电网','grid','4420','发电和用电经过电网相连。线路、变电站和调度共同维持供电。图上不能据此认定某户实际用的是哪家电厂的电。')
representative('server','数据中心','64')
facility('transformer','变压器厂','38','3821','变压器帮助电网改变电压等级。它可以使用多年，设备采购和每月买电是两笔不同的交易。')

// Each side entry is [facility, index on spine, side (-1 or 1), delivery,
// payment, lateral offset, role]. "out" supplies a second destination.
// Optional settlement graphs encode who pays whom, before arrows are reversed.
const products={
  milk:{
    title:'一盒冷藏鲜奶',question:'乳品厂除了收奶，还得向谁下单？',
    main:['feed','pasture','dairy','truck','market'],
    goods:['牧草','生乳','盒装奶','冷链到店'],
    sides:[
      ['milker',1,-1,'挤奶机','设备款',-.48,'asset'],
      ['packing',2,-1,'奶盒','包材款',-.26],
      ['grid',4,-1,'冷柜用电','电费',-.43,'service'],
      ['ctrl',2,1,'控制器','设备款',-.68,'asset'],
      ['bakery',2,1,'奶油','奶油款',.92,'out']
    ],
    settlement:{
      main:['feed','pasture','dairy','market','customer'],fees:['饲草款','生乳款','进货款','零售价'],
      sides:[['milker',1,-1,'挤奶机','设备款',-.45],['packing',2,-1,'奶盒','包材款',-.28],['grid',3,-1,'电力','电费',.48],['truck',2,1,'冷链配送','运费',-.65],['bakery',2,1,'奶油','奶油款',.88,'out']]
    },
    contract:'假设乳厂负责送货。超市把货款付给乳厂，乳厂另付运费给车队。',
    citations:['milk','dairy','cold','plc'],cut:'packing'
  },
  phone:{
    title:'一部智能手机',question:'屏幕、电池和芯片在哪里汇合？',
    main:['design','fab','assembly','mobileShop','customer'],
    goods:['设计图','处理器','整机','手机'],
    sides:[['display',2,-1,'屏幕','屏幕款',-.61],['battery',2,1,'电池','电池款',-.58],['74',2,-1,'检测报告','检测费',.94,'service']],
    settlement:{main:['fab','brand','mobileShop','customer'],fees:['代工费','进货款','零售价'],sides:[['display',1,-1,'屏幕','屏幕款',-.54],['assembly',1,-1,'装配','装配费',.68],['battery',1,1,'电池','电池款',.46]]},
    contract:'假设品牌自行设计芯片、采购部件，再分别委托芯片生产和整机装配。',
    citations:['eto','phone','wipo'],cut:'display'
  },
  car:{
    title:'一辆电动汽车',question:'少了一个零件，整车能交付吗？',
    main:['copper','motor','auto','dealer','customer'],
    goods:['铜材','驱动电机','新车','交车'],fees:['铜材款','电机款','提车款','购车款'],
    sides:[['battery',2,-1,'电池包','电池款',-.46],['tires',2,1,'轮胎','轮胎款',-.57],['fab',2,-1,'车用芯片','芯片款',.94]],
    contract:'假设整车厂直接采购主要部件，汽车门店先从厂家进车再销售。',cut:'battery'
  },
  shirt:{
    title:'一件涤纶运动衫',question:'运动衫为什么能追溯到油田？',
    main:['resin','fiber','knit','sewing','apparel'],
    goods:['聚酯','涤纶丝','针织布','成衣'],fees:['原料款','纱线款','布料款','进货款'],
    sides:[['oil',0,-1,'原油','原油款',.48],['grid',2,-1,'用电','电费',-.36,'service'],['customer',4,1,'运动衫','零售价',-.39,'out']],
    contract:'假设各工厂分别采购原料，服装店直接采购成衣。',cut:'knit'
  },
  rice:{
    title:'一碗米饭',question:'同一粒稻谷，为什么有两条出路？',
    main:['paddy','mill','grain','market','kitchen'],
    goods:['稻谷','袋装米','分销','大米'],fees:['稻谷款','购米款','进货款','零售价'],
    sides:[['harvest',0,-1,'机收服务','作业费',.5,'service'],['fodder',1,1,'米糠','米糠款',.55,'out'],['grid',3,-1,'用电','电费',-.42,'service']],
    contract:'假设米厂买下稻谷，分别卖出大米和米糠。农户按作业量付收割费。',cut:'mill'
  },
  book:{
    title:'一本纸质书',question:'纸和文字怎样在印刷厂相遇？',
    main:['timber','paper','press','bookshop','customer'],
    goods:['木片','印刷纸','成书','图书'],
    sides:[['publisher',2,-1,'定稿','印制费',-.5,'service'],['grid',2,1,'用电','电费',.56,'service']],
    settlement:{main:['paper','press','publisher','bookshop','customer'],fees:['纸款','印制费','进货款','书款'],sides:[['timber',0,-1,'木片','原料款',.48],['grid',1,1,'用电','电费',.42]]},
    contract:'假设印厂自购纸张，出版社委托印制并安排送书，书店向出版社结算。',cut:'paper'
  },
  home:{
    title:'一套住宅',question:'盖房子的人和收房款的人是谁？',
    main:['stone','cement','build','developer','resident'],
    goods:['石灰石','水泥','竣工移交','交房'],fees:['原料款','材料款','工程款','购房款'],
    sides:[['windows',2,-1,'门窗','门窗款',-.48],['bank',3,1,'贷款','还本付息',-.4,'finance']],
    contract:'图中合并混凝土搅拌环节。施工方采购建材，开发商付工程款、收房款，再向银行还本付息。',cut:'windows'
  },
  power:{
    title:'一度电',question:'几种电源如何一起支撑用电？',
    main:['coal','thermal','grid','resident'],
    goods:['燃煤','上网电量','供电'],fees:['燃料款','购电结算','电费'],
    sides:[['wind',2,-1,'风电','购电结算',-.52,'parallel'],['server',2,1,'供电','电费',.55,'out'],['transformer',2,1,'变压器','设备款',-.8,'asset']],
    contract:'以电网代购、结算的简化情况为例，省略交易机构、售电公司及各种附加项目。',cut:'thermal'
  },
  cross:{
    title:'芯片的两种去向',question:'芯片也参与生产鲜奶吗？',
    main:['design','fab','ctrl','dairy'],goods:['设计','芯片','控制器'],
    sides:[['assembly',1,-1,'手机芯片','',.53,'out'],['market',3,1,'鲜奶','',-.48,'out']],
    citations:['ti','plc','eto'],cut:'fab'
  },
  trade:{
    title:'一段海运旅程',question:'假设一批手机要走海运，谁来接力？',
    main:['assembly','harbor','ship','destination','mobileShop'],goods:['整机','装船','卸货','陆运到店'],
    sides:[['truckAgent',1,-1,'订舱','',.49,'service']],cut:'ship'
  }
}
representative('74','检测实验室','74')
facility('destination','目的港','harbor','5532','在目的港完成卸船、提货，再由陆路承运人送往门店。这是一条假设运输方案。')
facility('truckAgent','货运代理','58','5821','接受委托安排订舱、单证与运输衔接，实际承运人负责运送货物。')
function graphFor(product,cash=false){
  const data=products[product],g=cash&&data.settlement||data
  const main=g.main
  const points=main.map((id,i)=>({id,i,lane:0,offset:0}))
  const edges=[]
  function add(a,b,label,role){
    if(cash)[a,b]=[b,a]
    edges.push({a,b,label,role})
  }
  main.slice(1).forEach((id,i)=>add(main[i],id,cash?g.fees[i]:g.goods[i],'main'))
  for(const [id,i,lane,label,fee,offset,role='input'] of g.sides){
    points.push({id,i,lane,offset})
    const out=role==='out'
    add(out?main[i]:id,out?id:main[i],cash?fee:label,role)
  }
  return {main,points,edges}
}
function productMatches(code){
  return staples.filter(r=>graphFor(r).points.some(p=>facilities[p.id].code.startsWith(code)))
}

Object.assign(sources,{
  polyester:['桐昆 · 从炼化到纺织','https://www.zjtkgf.com/layout'],
  textile:['Materials · 运动用针织面料','https://www.mdpi.com/1996-1944/15/9/3306'],
  ev:['美国能源部 · 电动汽车部件','https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work.html'],
  line:['丰田 · 整车装配','https://global.toyota/en/company/plant-tours/assembly/'],
  publishing:['企鹅出版社 · 出版流程','https://www.penguin.co.uk/about/company-articles/what-does-a-publisher-do'],
  milling:['湖北省农业农村厅 · 稻谷加工','https://nyt.hubei.gov.cn/bmdt/yw/mtksn/202402/t20240202_5073072.shtml'],
  bran:['鸡西市政府 · 米糠用途','https://www.jixi.gov.cn/jixi/c100033/202409/c06_307832.shtml'],
  cement:['美国水泥协会 · 水泥生产','https://www.cement.org/cement-concrete/how-cement-is-made/'],
  housing:['北京市住建委 · 住宅交付','https://www.beijing.gov.cn/zhengce/gfxwj/202108/t20210819_2471622.html'],
  generate:['美国能源信息署 · 发电','https://www.eia.gov/energyexplained/electricity/electricity-in-the-us.php'],
  delivery:['美国能源信息署 · 输配电','https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php']
})
for(const [id,refs] of Object.entries({shirt:['polyester','textile'],car:['ev','line'],book:['publishing'],rice:['milling','bran'],home:['cement','housing'],power:['generate','delivery']}))products[id].citations=refs

// The same business can serve different products. Keep annotations local to the order.
const productDescriptions={
  rice:{market:'超市向粮食批发商进货，按袋卖给家庭。包装规格会影响货架占用和补货频率。'},
  car:{fab:'图里省略了封装、测试和零部件集成。控制电机等功能会用到芯片，具体型号因车型和系统而异。'},
  power:{resident:'家庭按用电量等条件缴费。电网汇集多种电源，不能根据这张图判断某一度电来自哪座电厂。'},
  book:{customer:'读者向书店付款，出版社和印刷厂往往按另一套合同结算。'},
  trade:{assembly:'这里假设装配完成后选择海运。手机也可经航空或陆运送达。'},
  milk:{grid:'超市冷柜需要用电。这里仅画出一处用电点，牧场冷却、乳厂加工等环节也需要能源。'},
  shirt:{grid:'这里以针织厂为例说明动力需求，实际上纺丝、制衣等环节也都需要能源。'}
}
