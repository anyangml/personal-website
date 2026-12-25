// Classify the handoff, not just the supplier. A motor fitted to the buyer's
// product differs from a lathe used for years in that same factory.
const transferRules=(()=>{
  const words=s=>new Set(s.trim().split(/\s+/))
  const equipment=words(`
    跑步机 旋转木马 集装箱 理发剪 提水泵 取水泵 磨床 成套电梯 加工中心 车床 焊接机器人
    水轮机 循环水泵 岸桥 输油泵 抽水泵 放映机 焊接机械臂 搬运机械臂 齿轮机床 数控车床
    冷藏车 垃圾清运车 电动公交车 高速动车组 集装箱船 沿海货船 公共自行车 货运机车 高铁列车
    地铁列车 货机 变压器 配电变压器 厂区变压器 风力发电机 发电机 太阳能板 示范电机 场地照明灯
    客房电视 基站设备 服务器 工作站 开发电脑 机架服务器 通用服务器 测试服务器 智能水表 望远镜
    观测仪器 电能表 水位计 测量仪器 测试仪表
  `)
  const service=words(`
    机收服务 打捆服务 机械收割 灌溉服务 采棉服务 粪污处理 水稻收割 小麦收割 果实脱皮 机械收获
    钻井服务 布料印染 印刷服务 设计软件 电站施工 楼内配电 楼内布线 设备接线 门店装修 车辆充电 车辆补电
  `)
  const goods=words(`
    冷链到店 装船 卸货 陆运到店 原水 城市污水 交房 课本 出版图书 成批图书
    现制拿铁 鲜奶茶 打包餐食 日常餐食 现制套餐
  `)
  return {equipment,service,goods}
})()

function transferType(e){
  const {label:l,role}=e
  if(e.bridge)return e.bridge.service?'service':'goods'
  if(role==='payment'||role==='finance'||/款$|费$|^(¥|零售价|还本付息|购电结算)$/.test(l))return 'payment'
  const from=facilities[e.a]?.code||'', to=facilities[e.b]?.code||''
  const sector=Number(from.slice(0,2))
  if(transferRules.goods.has(l))return 'goods'
  // Contracted carriage, rental, repair and information all travel supplier → user.
  if(role==='service'||transferRules.service.has(l)||sector===43||sector===44||sector>=53)return 'service'
  if(l==='控制器')return e.b==='dairy'||to==='1441'?'equipment':'goods'
  if(l==='压缩机')return to.startsWith('07')?'equipment':'goods'
  if(l==='洗衣机')return to==='7040'?'equipment':'goods'
  if(sector===35)return from==='3587'?'goods':'equipment'
  if(transferRules.equipment.has(l))return 'equipment'
  // Some catalog edges have automatic role=asset because their names contain 机.
  if(/电机$|^(车载冷机|船用主机)$/.test(l))return 'goods'
  return role==='asset'?'equipment':'goods'
}

const transferExplanations={
  盒装奶:'乳品厂把盒装奶交给受托车队运送，货款由超市付给乳品厂。',
  冷链到店:'车队把鲜奶交给超市，负责送货的乳品厂另付运费。',
  鲜奶配送:'乳品厂委托车队送奶。箭头指向委托方，实物从乳品厂出发。',
  冷藏到店:'超市接受到店配送服务。运费由谁承担，取决于送货约定。',
  冷藏运输:'车队向货主提供冷藏运输，货物可从货主处运往别处。',
  低温配送:'车队提供控温配送，箭头指向使用这项服务的一方。',
  运费:'这笔交易由乳品厂委托车队送货，乳品厂承担运费。',
  奶盒:'奶盒随每盒成品一起售出，生产下一批奶还要继续采购。',
  奶油:'乳品厂可以把分离出的部分乳脂制成奶油，另供烘焙坊。',
  设计图:'设计方交付芯片制造所需的设计文件，晶圆厂据此生产芯片。',
  设计:'设计方把芯片设计文件交给晶圆厂。',
  芯片设计:'设计公司交付能用于芯片生产的设计文件。',
  芯片版图:'晶圆厂收到描述电路布局的文件，再安排制造。',
  检测报告:'实验室把检测结果交给委托方。送检样品沿相反方向送来。',
  定稿:'出版社把确认好的书稿交给印厂，并向印厂支付印制费。',
  定稿文件:'出版社交付可供印刷的文件，印厂据此印制书页。',
  成书:'印厂按出版社的安排把书送到书店，书店向出版社结算。',
  分销:'批发商把买下的大米分批送往超市，箭头跟着米走。',
  分批供货:'批发商按买家的需求拆分批次，陆续交付饲料。',
  装船:'货物由港口装上货船，箭头跟着这批手机走。',
  卸货:'这批手机从货船卸下，进入目的港。',
  陆运到店:'手机从目的港经陆路运到门店，这一段合并了提货和送货。',
  订舱:'货代受托安排舱位和单证。图中把相关手续合并在起运港。',
  竣工移交:'施工方交付建成的房屋，开发商再按购房合同交房。',
  交房:'开发商向住户交房，购房款可以在交房前分期支付。',
  贷款:'银行把借款拨给开发商，开发商以后需要还本付息。',
  还本付息:'开发商归还借款并支付利息，两项合画为一条资金流。',
  上网电量:'发电厂将电能送入电网，电网计量接收的电量。',
  风电:'风电和其他电源共同向电网供电。',
  供电:'电网汇集多种电源后送电，无法由这条线指定某户用哪家电厂的电。',
  洁净床品:'洗衣厂把送洗的床品洗净送回，酒店采购的是洗涤服务。',
  洁净毛巾:'场馆送出旧毛巾，洗衣厂洗净后送回。',
  设备使用权:'工地按租期使用设备，租赁站保留设备所有权。',
  挖掘机租用:'施工方按需租用挖掘机，租期结束后归还。',
  摄影设备:'器材租赁行按租期提供摄影设备，拍摄结束后收回。',
  设备接线:'安装队完成设备接线，充电站采购的是安装服务。',
  仪器校准:'计量机构校准已有仪器，并把校准结果交给实验室。',
  水泵检修:'维修方检修水厂原有的水泵，完工后交回使用。',
  到账记录:'银行向收款方反馈到账信息，这条线传递的是记录。',
  付款回单:'银行把支付凭证交还付款方，货款另行进入收款方账户。',
  支付记录:'支付机构把交易记录交给商家核对。',
  收款对账:'支付机构帮助商家核对收款明细。',
  结算服务:'银行为支付机构办理结算，箭头表示服务关系。',
  支付服务:'银行为经办机构提供支付服务，实际款项另有收款人。',
  委托回报:'营业部把委托处理结果反馈给客户。',
  运输单据:'货代交付运输记录，供保险公司核对货运信息。',
}

function transferNote(e){
  const {a,b,label:l}=e
  if(Object.hasOwn(transferExplanations,l))return transferExplanations[l]
  const from=facilities[a]?.name,to=facilities[b]?.name
  if(!from||!to)return ''
  const kind=transferType(e)
  if(kind==='payment'){
    if(a==='market'&&b==='dairy')return '超市直接向乳品厂支付货款，车队另收运费。'
    if(a==='brand'&&b==='fab')return '品牌方委托晶圆厂制造芯片，并支付代工费。'
    return ''
  }
  if(kind==='equipment')return to+'可以反复使用'+from+'提供的'+l+'。'
  if(kind==='goods'){
    if(/电机$|车载冷机|船用主机|压缩机|^控制器$/.test(l))return to+'把'+l+'装进产品，随成品一起交付。'
    if(l==='整机'&&b==='mobileShop')return '装配厂按品牌方安排发货，门店向品牌方结算。'
    return ''
  }
  if(/用电$|^电力$/.test(l))return from+'为'+to+'持续供电，这里的电费按用电约定结算。'
  if(/外运|空运|运输|运力|输送|长输|联运|寄递/.test(l))return from+'向'+to+'提供运输服务，箭头指向服务的使用方。'
  if(/收割|采棉|收获|打捆|机收/.test(l))return from+'带着农机到田里作业，种植户按约定支付作业费。'
  if(/检修|维修|保养/.test(l))return to+'委托'+from+'维护现有设备。'
  if(/记录|资料|反馈|信息|数据|需求|意见|订单|安排|建议|库存|计划/.test(l))return from+'把“'+l+'”这项信息传给'+to+'。'
  if(/保管/.test(l))return from+'替'+to+'保管货物，货物本身送进仓库。'
  return ''
}

// Inline fragments share a 20-unit coordinate system with cargoArt. No symbol IDs
// or external resources, so the same item can move along several links at once.
function transferGlyph(e){
  const l=e.label,kind=transferType(e)
  if(kind==='payment')return cargoArt('¥')
  const exact=cargoArt(l)
  if(exact&&l!=='机收服务')return exact
  const p=(c,d)=>'<path fill="#'+c+'" d="'+d+'"/>'
  const o=(c,x,y,r)=>'<circle fill="#'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
  const dark='24425c',blue='246cc1',sky='73d8f6',sea='008d86',green='6bb134',red='ed5240',orange='f68628',gold='ffb824',sun='ffe09b',paper='fff8df',brown='985130',violet='7456bc'
  const part=(a,b,c)=>p(a,'M-9-4 0-9 9-4V5L0 9-9 5Z')+p(b,'M-9-4 0-9 9-4 0 0Z')+p(c,'M0 0 9-4V5L0 9Z')
  const speaker=()=>o(dark,0,0,8)+o(sky,0,0,5)+o(dark,0,0,3)
  const cog=()=>p(dark,'M-2-9H2L3-6 6-7 8-4 6-2 9-1V2L6 3 7 6 4 8 2 6 1 9H-2L-3 6-6 7-8 4-6 2-9 1V-2L-6-3-7-6-4-8-2-6Z')+o(gold,0,0,5)+o(dark,0,0,2.4)
  const bottle=c=>p(dark,'M-3-9H3V-6H-3Z')+p(c,'M-2-6H2V-4Q6-2 6 0V7L4 9H-4L-6 7V0Q-6-2-2-4Z')+p(paper,'M-5 1H5V5H-5Z')
  const check=()=>p(sea,'M-9-7H9V5H-2L-7 9V5H-9Z')+p(paper,'M-6-1-4-3-1 0 4-5 6-3-1 4Z')
  if(/用电$|充电$|补电$/.test(l))return cargoArt('供电')
  if(/低温配送|冷藏运输|冷藏到店|鲜奶配送|冷藏车/.test(l))return cargoArt('冷链到店')
  if(/出行|起降|座位|货机|地面保障|空运/.test(l)&&/^(56|3741)/.test(facilities[e.a]?.code))return p(blue,'M-1-8H1L2-2 9 3V5L1 2 1 6 4 8H-4L-1 6-1 2-9 5V3L-2-2Z')
  if(/公交车|通勤|乘车|编组|机车|动车组|列车|铁路运力|跨城出行/.test(l))return p(dark,'M-7-7H7V6H5L7 9H4L2 6H-2L-4 9H-7L-5 6H-7Z')+p(sky,'M-5-5H5V0H-5Z')+o(gold,-4,3,1.4)+o(gold,4,3,1.4)
  if(/海货船|集装箱船|靠泊|货船舱位|港口/.test(l))return cargoArt('装船')
  if(/短途运输|运力|寄递|联运|送餐到家|外运|包裹|清运|包车/.test(l))return cargoArt('分销')
  if(/保管/.test(l))return part(blue,sky,sea)+p(paper,'M-6-4-3-6 5-2 3-1Z')
  if(/服务器|计算|算力|测试环境|基站设备/.test(l))return p(dark,'M-8-8H8V-1H-8ZM-8 1H8V8H-8Z')+o(sky,-4,-4.5,1.7)+o(gold,-4,4.5,1.7)+p(paper,'M0-5H6V-3H0ZM0 3H6V5H0Z')
  if(/电视|电脑|工作站/.test(l))return p(dark,'M-8-7H8V5H-8ZM-9 6H9V8H-9Z')+p(sky,'M-6-5H6V3H-6Z')+p(blue,'M-6 3 6-4V3Z')
  if(/设备检修|检修|车辆维修|保养|仪器校准|换屏|维护|施工|装修|接线|布线|楼内配电/.test(l))return p(blue,'M-8 5-1-2Q-3-9 5-9L2-5 5-2 9-6Q10 2 2 1L-5 9Z')+o(sky,-4,5,1.5)
  if(/机收|打捆|收割|采棉|收获/.test(l))return p(green,'M-8-7H0V-2H6V4H-8Z')+p(sky,'M-6-5H-2V-2H-6Z')+o(dark,-5,4,4)+o(gold,-5,4,2)+o(dark,5,5,3)
  if(/供暖|燃气|天然气|供热/.test(l))return p(red,'M-2-9Q7-4 4-1L7-3Q10 9 0 9Q-10 8-5-5L-3-2Z')+p(gold,'M0-2Q8 6 0 8Q-6 7 0-2Z')
  if(/灌溉|^原水|自来水|用水|污水/.test(l)&&l!=='客房用水')return cargoArt('生乳')
  if(/资料|设计|影像|订单|分析|记录|文件|信息|计划|菜单|单据|统计|数据|回单|协议|合同|书稿|剧本|意见|需求|版图|预报|授权|报告/.test(l))return cargoArt('定稿')
  if(/门诊|诊疗|医疗|器械|纱布|照护/.test(l))return o(sea,0,0,9)+p(paper,'M-2-6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z')
  if(/网络|上网|联网|传输/.test(l))return p(blue,'M-9-4Q0-12 9-4L7-1Q0-8-7-1ZM-6 1Q0-5 6 1L4 4Q0 0-4 4Z')+o(sea,0,6,2.6)
  if(/保管|保障|公估|保险/.test(l))return p(sea,'M0-9 8-6V-1Q8 6 0 9Q-8 6-8-1V-6Z')+p(paper,'M-5-1-3-3-1 0 4-5 6-3-1 4Z')
  if(/住宿|客房|寝具/.test(l)&&kind==='service')return p(violet,'M-9-6H-6V1H-2V-3H7L9-1V7H6V4H-6V7H-9Z')+o(sky,-4,-2,2)
  if(/租用|使用权|摄影设备|场地/.test(l))return o(gold,-4,-3,5)+o(dark,-4,-3,2)+p(gold,'M-2 0 1-3 9 5 6 8 5 6 3 8 1 6 3 5Z')
  if(/课堂|课程|借阅|图书|课本|本册|笔记本$/.test(l))return cargoArt('图书')
  if(/节能|清洁|养护|洗涤|洁净|环境|绿地/.test(l))return p(green,'M-6 6Q-10-6 8-8Q9 9-5 7L4-4Z')+p(sea,'M-8 7 5-4-6 9Z')
  if(/成片|观影|片源|游园|观展|参观|游乐/.test(l))return p(violet,'M-8-7H8V7H-8Z')+p(paper,'M-3-4 5 0-3 4Z')
  if(/自行车/.test(l))return o(dark,-5,3,4.5)+o(paper,-5,3,2.8)+o(dark,5,3,4.5)+o(paper,5,3,2.8)+p(sea,'M-7 3-4-5H5L7 3H5L3-3H-3L-5 3ZM-4-7H0V-5H-4Z')
  if(/灯具|照明灯|灯珠|光伏组件|太阳能板/.test(l))return cargoArt('供电')
  if(/设备|模具|仪器|机床|机械|机器人|电梯|电机|压缩机|泵|轴承|减速器|主轴|发动机|主机|配件|车载冷机|转向架|密封件/.test(l)||kind==='equipment')return cog()
  if(/软件|系统|终端|点单|点餐/.test(l)&&kind==='service')return p(blue,'M-8-8H8V8H-8Z')+p(sky,'M-5-5H5V-3H-5Z')+p(paper,'M-6 2-2-2 0 0-2 2 0 4-2 6ZM1-2 3-2 7 2 3 6 1 4 4 2Z')
  if(kind==='service')return check()
  if(/车身|货车底盘|座椅总成/.test(l))return cargoArt('新车')
  if(/(?:家用)?冰箱|分体空调|^洗衣机$|电饭煲|配电箱|数控系统|工控系统/.test(l))return cargoArt('控制器')
  if(/水管|软管|管线|保鲜膜|卷纸|包装膜|大棚膜/.test(l))return p(blue,'M-8-4 4-8V5L-8 8Z')+o(sky,4,-1,5)+o(dark,4,-1,2.5)
  if(/冰淇淋/.test(l))return p(orange,'M-6-1H6L0 9Z')+o('fc7ea1',0,-3,6)+o(red,3,-7,2)
  if(/智能手表/.test(l))return p(dark,'M-4-9H4V9H-4Z')+o(blue,0,0,7)+o(sky,0,0,5)+p(dark,'M-1-4H1V0H4V2H-1Z')
  if(/带壳鲜蛋|籽棉|皮棉|鸭绒/.test(l))return o(gold,0,-4,4.5)+o(sun,-4,3,5)+o('dc9843',4,3,5)
  if(/生猪|肉牛|肉鸡/.test(l))return o(brown,-6,-4,3)+o(brown,6,-4,3)+o(sun,0,0,8)+o(dark,-3,-1,1.5)+o(dark,3,-1,1.5)+o(red,0,4,2)
  if(/拉杆箱|旅行箱/.test(l))return p(dark,'M-3-9H3V-4H-3ZM-5 6H5V9H-5Z')+p(gold,'M-7-6H7V7H-7Z')+p(brown,'M-4-5H-2V6H-4ZM2-5H4V6H2Z')
  if(/签字笔|笔芯|笔杆|牙刷|刷柄/.test(l))return p(blue,'M-8 4 4-8 8-4-4 8-9 9Z')+p(gold,'M-8 4-4 8-9 9ZM1-5 4-8 8-4 5-1Z')
  if(/榨汁苹果|榨汁橙/.test(l))return o(gold,0,1,7)+p(green,'M0-5Q0-9 7-9Q7-4 0-5Z')
  if(/奶茶|拿铁|咖啡杯|马克杯|酸奶|杯装面|纸面杯/.test(l))return p(orange,'M-7-5H7L5 8H-5Z')+p(dark,'M-8-7H8V-4H-8Z')+p(paper,'M-5-2H5V3H-5Z')
  if(/乳$|牛奶|鲜奶/.test(l))return cargoArt('鲜奶')
  if(/奶酪|奶油/.test(l))return cargoArt('奶油')
  if(/鸡肉|猪肉|牛肉|鸡腿|鸡翅/.test(l))return o(red,-2,1,7)+o('ff8c71',3,-2,6)+o(paper,-2,1,3)
  if(/生蚝|牡蛎|草鱼/.test(l))return p(blue,'M9 0Q3-9-5-3L-9-6V6L-5 3Q3 9 9 0Z')+o(paper,4,-1,1.4)
  if(/苹果|鲜果|鲜橙|番茄|榨汁橙|香蕉|葡萄/.test(l)&&!l.includes('汁'))return o(l.includes('橙')?gold:red,0,1,7)+p(green,'M0-5Q0-9 7-9Q7-4 0-5Z')
  if(/麦$|麦麸|谷|豆$|玉米|高粱|种$|种子|分批供货/.test(l))return cargoArt('稻谷')
  if(/烟叶|茶叶|毛茶|树苗|苗$|饲草|干草|蔬菜|鲜菜|甘蔗|菜品/.test(l))return cargoArt('牧草')
  if(/柴油|汽油|煤油/.test(l))return cargoArt('原油')
  if(/水泥|混凝土/.test(l))return cargoArt('水泥')
  if(/煤$/.test(l))return cargoArt('燃煤')
  if(/矿|陶土|陶瓷土|石英砂|原盐|铝土/.test(l)&&!l.includes('水'))return cargoArt('石灰石')
  if(/食盐|尿裤|饲料|乳粉|奶粉|面粉|豆粕|小麦粉|面包用粉|饺子粉|白砂糖|粮$|猫砂/.test(l))return cargoArt('袋装米')
  if(/饭|套餐|餐食|水饺|挂面|馒头/.test(l))return cargoArt('大米')
  if(/油$|酒$|汽水|果汁|酱油|矿泉水|洗衣液|洗发水|瓶$|客房用水|洗涤剂|清洁剂/.test(l))return bottle(/油|果汁|酒/.test(l)?gold:blue)
  if(/窗户|玻璃|显示屏|屏幕|电视面板/.test(l))return cargoArt('屏幕')
  if(/牙膏|涂料|香精|药剂|颜料|油墨|墨水/.test(l))return bottle(sea)
  if(/轮胎|车胎/.test(l))return cargoArt('轮胎')
  if(/芯片|处理器|内存|闪存|硅片|颗粒/.test(l))return cargoArt('芯片')
  if(/电路板|基板|电脑主板|硬盘|控制器|传感器|探头|电阻/.test(l))return cargoArt('控制器')
  if(/扬声器|制动盘/.test(l))return speaker()
  if(/电池/.test(l)&&!l.includes('铝箔'))return cargoArt('电池')
  if(/聚|树脂|橡胶/.test(l))return cargoArt('聚酯')
  if(/插头|光纤|铜线|电线|电缆|光缆|信号线|绕组线|纱|丝$|绳/.test(l))return cargoArt('涤纶丝')
  if(/布|毛巾|床单|皮革|面料/.test(l))return cargoArt('针织布')
  if(/衣|衬衫|羽绒服|裤|袜/.test(l))return cargoArt('成衣')
  if(/原纸|书页|书写纸|箱板纸/.test(l))return cargoArt('印刷纸')
  if(/木|板|钢|铝|铜|毛坯|型材|铁件|地砖|墙砖|轨道|高铁线路|货运专线|城市道路/.test(l))return cargoArt('木片')
  if(/太阳镜|墨镜/.test(l))return p(dark,'M-9-5H9V1H-9Z')+o(dark,-5,0,4.4)+o(dark,5,0,4.4)+o(blue,-5,0,2.8)+o(blue,5,0,2.8)
  if(/仓库建筑|体育馆/.test(l))return cargoArt('交房')
  if(/篮球|训练用球$/.test(l))return o(orange,0,0,8.5)+p(dark,'M-1-8H1V8H-1ZM-8-1H8V1H-8Z')
  if(/吐司|豆腐|巧克力|饼干/.test(l))return part(l.includes('巧克力')?brown:gold,sun,brown)
  return part('d8812b','ffca69','a75425')+p(paper,'M-5-6-2-8 6-3 3-1Z')
}
