// Opportunities to extend a product journey. Every lookup is scoped to a route:
// the original stories reuse IDs such as "battery" for different kinds of products.
const journeyJoins=(()=>{
  const options=new Map(), routesByName=new Map(), centers=new Map()
  for(const item of libraryItems){
    const {id,diagram,level,code}=item
    routesByName.set(item.name,item)
    options.set(id,new Map(diagram.points.map(p=>[p.id,[]])))
    const node=level==='overview'?diagram.main[1]:diagram.points.find(p=>facilities[p.id].code===code).id
    centers.set(id,node)
  }
  function point(title,place){
    const item=routesByName.get(title)
    if(!item)throw Error('Unknown journey '+title)
    const key=place?item.diagram.points.find(p=>facilities[p.id].name===place)?.id:centers.get(item.id)
    if(!key)throw Error('Unknown site '+title+' / '+place)
    return [item.id,key]
  }
  function pair(a,b,kind,score,label,note,service){
    if(a[0]===b[0])return
    const one=([id,key],[route,node],reverse)=>{
      const list=options.get(id).get(key)
      const at=list.findIndex(v=>v.route===route && v.node===node)
      if(at>=0 && list[at].score>=score)return
      const value={route,node,kind,label,reverse,score}
      if(note)value.note=note
      if(service)value.service=true
      if(at>=0)list[at]=value
      else list.push(value)
    }
    one(a,b,false)
    one(b,a,kind==='bridge')
  }
  function same(a,b,score=100,note){
    const x=facilities[a[1]],y=facilities[b[1]]
    if(!x.code||x.code!==y.code)throw Error('Mismatched activities '+a+' / '+b)
    pair(a,b,'same',score,x.name,note)
  }
  // Always anchor automatic matches at the activity producing the featured item.
  // In particular, two customers, shops or power users do not make a supply chain.
  const specialized={
    '畜禽饲料':['淡水商品鱼'],'机械收割服务':['籽棉','饲用牧草','土豆'],
    '苹果汁':['橙子'],'木器涂料':['海运集装箱'],'汽车轮胎':['自行车'],
    '空调压缩机':['家用冰箱','天然气'],'注塑模具':['饮料塑料瓶','铝合金型材'],
    '工业电动机':['纯电动汽车','空调压缩机','乘客电梯','高铁动车组','洗衣机','工业机器人','电动自行车'],
    '电子级硅片':['光伏组件'],'温度传感器':['智能手表','自来水表','扫地机器人'],
    '移动通信基站':['印制电路板'],'手机扬声器':['电视机']
  }
  const restricted=new Set(['汽油','柴油','保鲜膜','超市零售','电力供应','应用软件开发','芯片的两种去向'])
  const outlets=new Set(['5212','5213','5232','5292','4420','6210'])
  for(const item of libraryItems)for(const {id} of item.diagram.points){
    const {code,name}=facilities[id]
    if(code.length!==4 || outlets.has(code) || centers.get(item.id)===id)continue
    const outputs=item.diagram.edges.filter(e=>e.a===id).map(e=>e.label)
    for(const target of examplesByCode(code)){
      if(item===target || restricted.has(target.name) || specialized[target.name]?.includes(item.name))continue
      const anchor=centers.get(target.id)
      const samePlace=name===facilities[anchor].name
      const vocabulary=new Set([target.name,...target.aliases.split(/\s+/)])
      const sameGoods=outputs.some(label=>vocabulary.has(label))
      if(!samePlace&&!sameGoods)continue
      same([target.id,anchor],[item.id,id],samePlace&&sameGoods?95:samePlace?86:78)
    }
  }

  // Reviewed synonyms. Only these particular sites share a facility. Other
  // branches with an identical GB code may make different products.
  function align(title,places,score=105){
    const anchor=point(title)
    for(const [journey,place] of places)same(anchor,point(journey,place),score)
  }
  align('冷藏鲜奶',[['生乳','乳品厂'],['冷链运输','乳品厂'],['现磨咖啡','乳品厂'],['现制奶茶','乳品厂'],['超市零售','乳品厂'],['冰淇淋','乳品厂'],['芯片的两种去向','乳品厂'],['节能技术推广','乳品厂']],130)
  align('生乳',[['冷藏鲜奶','奶牛牧场'],['饲用牧草','奶牛牧场']],140)
  align('饲用牧草',[['冷藏鲜奶','饲草种植'],['生乳','牧草田']],140)
  same(point('冷藏鲜奶','饲草种植'),point('生乳','牧草田'),125)
  same(point('冷藏鲜奶','挤奶设备厂'),point('生乳','畜牧机械厂'),120)
  same(point('冷藏鲜奶','奶牛牧场'),point('饲用牧草','奶牛牧场'),120)
  same(point('冷藏鲜奶','奶牛牧场'),point('挤奶设备','奶牛牧场'),120)
  align('挤奶设备',[['冷藏鲜奶','挤奶设备厂']])
  align('冷链运输',[['冷藏鲜奶','冷链配送'],['冷藏运输车','冷链车队'],['超市零售','冷藏车队']],135)
  align('冷藏运输车',[['冷链运输','改装车厂']])
  align('超市零售',[['冷藏鲜奶','超市零售'],['冷链运输','超市'],['芯片的两种去向','超市零售']])
  align('智能手机',[['处理器芯片','手机装配厂'],['手机电池','手机装配厂'],['显示面板','手机装配厂'],['存储芯片','手机装配厂'],['手机扬声器','手机装配厂'],['手机屏幕检测','手机厂'],['航空货运','手机厂'],['工业机器人','手机装配厂'],['芯片的两种去向','手机装配'],['沿海货运','手机装配']])
  align('手机电池',[['智能手机','电池厂']],140)
  align('显示面板',[['智能手机','显示器件']],140)
  align('手机屏幕检测',[['智能手机','检测实验室']],140)
  align('处理器芯片',[['智能手机','晶圆制造'],['芯片设计','晶圆厂'],['晶圆检测设备','晶圆厂'],['算力服务器','芯片厂']],140)
  align('芯片设计',[['智能手机','芯片设计'],['处理器芯片','芯片设计商'],['芯片的两种去向','芯片设计']],135)
  align('芯片的两种去向',[['智能手机','晶圆制造'],['可编程控制器','芯片厂']],129)
  align('可编程控制器',[['冷藏鲜奶','工业控制器'],['芯片的两种去向','工业控制器']],140)
  same(point('冷藏鲜奶','工业控制器'),point('芯片的两种去向','工业控制器'),138)
  same(point('沿海货运','手机零售'),point('智能手机','手机零售'))
  align('纯电动汽车',[['汽车座椅','新能源车厂'],['汽车车身','新能源车厂'],['动力锂电池','新能源车厂'],['汽车驱动电机','新能源车厂'],['汽车轮胎','新能源车厂']],136)
  align('动力锂电池',[['纯电动汽车','电池厂']],140)
  align('汽车驱动电机',[['纯电动汽车','电机厂']],140)
  align('汽车轮胎',[['纯电动汽车','轮胎厂']],140)
  align('汽车维修',[['汽车制动盘','汽车修理厂']])
  align('快餐',[['外卖送餐','快餐店'],['外卖平台','快餐店']],134)
  align('外卖送餐',[['外卖平台','送餐站'],['快餐','送餐站'],['手机通信','送餐站']],137)
  align('外卖平台',[['外卖送餐','外卖平台']],140)
  align('现磨咖啡',[['陶瓷杯','咖啡馆'],['应用软件开发','咖啡馆'],['扫码支付','咖啡馆'],['店铺装修','咖啡馆']])
  align('蔬菜批发',[['番茄','蔬菜批发商'],['土豆','蔬菜批发商'],['银行转账','蔬菜批发商']])
  align('猪肉',[['生猪','屠宰场'],['速冻水饺','屠宰场']])
  align('速冻水饺',[['猪肉','速冻水饺厂']])
  align('大米',[['畜禽饲料','碾米厂'],['快餐','碾米厂']])
  align('涤纶长丝',[['涤纶运动衫','化纤厂']])
  align('饮料塑料瓶',[['瓶装矿泉水','制瓶厂'],['苹果汁','制瓶厂']])
  align('瓶装矿泉水',[['饮料塑料瓶','饮用水厂']])
  align('木制书桌',[['木板和方材','家具厂'],['木器涂料','家具厂'],['小学教育','家具厂']])
  align('印刷书页',[['纸质图书','印刷厂']])
  align('图书出版',[['纸质图书','出版社'],['印刷书页','图书出版社']])
  align('原油',[['汽油','陆上油田']])
  align('汽油',[['原油','炼油厂']])
  align('柴油',[['铝土矿','炼油厂'],['石灰石','炼油厂']])
  align('电力供应',[['光伏发电','电网公司'],['水力发电','电网公司'],['风力发电','电网公司'],['配电变压器','供电公司'],['电动汽车充电','配电网'],['地铁通勤','配电网'],['低温仓储','配电网']],75)
  align('住宅楼施工',[['预制楼板','住宅工地'],['铝合金窗','住宅工地'],['建筑电气安装','住宅工地'],['工程机械租赁','住宅工地']])
  align('云计算服务',[['天气预报','数据中心'],['天文观测研究','数据中心'],['电力供应','数据中心'],['算力服务器','云服务商'],['操作系统','云服务商']])
  align('笔记本电脑',[['显示面板','电脑厂'],['处理器芯片','电脑厂'],['手机电池','电脑厂']])
  align('汽车车身',[['工业机器人','汽车车身厂']])
  align('高铁出行',[['高铁动车组','高铁运营方'],['铁路线路施工','高铁运营方']])
  align('铁路货运',[['铁路线路施工','铁路货运方']])
  align('铁路线路施工',[['工程机械租赁','铁路工地']])
  align('沿海货运',[['集装箱船','沿海船公司']])
  align('货运码头运营',[['沿海货运','货运港口']])
  align('快递寄件',[['网上购物','快递公司'],['航空货运','快递公司']])
  align('酒店住宿',[['瓶装矿泉水','酒店'],['纯棉毛巾','酒店'],['棉衬衫','酒店'],['电视机','酒店'],['集中供暖','酒店'],['牙膏','酒店']],80)
  align('体育场馆运营',[['体育馆建设','场馆运营方'],['酒店布草洗涤','体育场馆']])
  align('楼宇保洁',[['小区物业','保洁公司'],['体育场馆运营','保洁公司'],['清洁刷','保洁公司'],['酒店住宿','保洁公司']])
  align('小区物业',[['楼宇保洁','物业公司'],['社区居民议事','物业公司']])
  align('网上购物',[['羽绒服','服装网店'],['牛仔裤','服装网店']])
  align('电动汽车充电',[['公交出行','充电站']])

  // Two journeys may show consecutive steps either side of an intermediate
  // processor (e.g. seed cotton -> gin -> lint). Whitelist those sites only.
  function shared(place,...titles){
    const [first,...others]=titles.map(t=>point(t,place))
    for(const other of others)same(first,other,89)
  }
  shared('轧花厂','籽棉','棉纱')
  shared('炼铁厂','铁精矿','钢坯')
  shared('加油站','柴油','机械收割服务')
  shared('炼油厂','原油管道运输','汽油','柴油')
  shared('燃煤电厂','洗选煤','电力供应')
  shared('热电厂','洗选煤','集中供暖')
  shared('煤矿','洗选煤','铁路货运')
  shared('针织厂','涤纶运动衫','涤纶长丝','氨纶丝')
  shared('印染厂','棉衬衫','床单')
  shared('棉织厂','牛仔裤','床单')
  shared('造纸厂','印刷书页','纸质图书','纸质笔记本')
  same(point('纸质图书','木材加工'),point('木板和方材'))
  same(point('纸质图书','书店'),point('图书出版','书店'))
  same(point('纸质图书','印刷厂'),point('图书出版','图书印刷厂'))
  shared('造纸厂','卫生纸','抽纸')
  shared('文具店','纸质笔记本','可换芯签字笔')
  shared('图书批发商','图书出版','图书馆借阅')
  shared('体育用品店','羽毛球拍','篮球')
  shared('锦纶厂','羽毛球拍','牙刷')
  shared('铝材厂','羽毛球拍','自行车')
  shared('玻璃加工厂','平板玻璃','铝合金窗')
  shared('搅拌站','水泥','市政道路施工','预制楼板')
  shared('铜加工厂','精炼铜','家用空调','电力电缆')
  shared('电脑主板厂','印制电路板','笔记本电脑')
  shared('远洋船公司','海铁联运','海运集装箱','集装箱船','货运码头运营')
  shared('货运代理','沿海货运','货物运输保险')
  shared('跨境网店','货物运输保险','海铁联运')
  shared('机场','航空货运','客运航班')
  shared('绿化养护队','再生水','城市公园运营')
  shared('货车修理厂','垃圾清运','冷链运输')
  shared('购物中心','楼宇保洁','卫生纸')
  shared('酒类批发商','啤酒','白酒')
  shared('家电门店','洗衣机','家用空调','家用冰箱')
  shared('出租车队','电动汽车充电','汽车维修')
  same(point('大米','水稻田'),point('机械收割服务','种稻户'))
  same(point('大米','水稻田'),point('农田灌溉','种稻户'))
  same(point('影视节目制作','发行公司'),point('影院放映','电影发行公司'))

  // A bridge describes a *new* delivery. The note names any omitted intermediary.
  function bridge(from,to,label,note,service=false,score=96){
    pair(point(...from),point(...to),'bridge',score,label,note,service)
  }
  bridge(['咖啡豆'],['现磨咖啡','咖啡豆批发商'],'烘焙豆','咖啡园交付生豆，图中省略了烘焙厂。生豆经烘焙后交给熟豆批发商，再送到咖啡馆。',false,160)
  bridge(['精制茶叶'],['现制奶茶','茶叶批发商'],'精制茶叶','批发商从精制茶厂采购，再按门店用量分批供货。')
  bridge(['纯电动汽车','汽车门店'],['汽车维修'],'售后工单','例如，汽车经销商把售后保养预约转给合作的维修站。',true)
  bridge(['电动汽车充电'],['纯电动汽车','汽车门店'],'车辆补电','例如，门店在交车前委托附近充电站给新车补电。',true)
  bridge(['汽车制动盘'],['纯电动汽车'],'制动盘','整车厂按车型采购与车轮和制动系统适配的制动盘。')
  bridge(['芯片设计'],['纯电动汽车','晶圆制造'],'车用芯片设计','设计企业可为汽车项目单独设计芯片，不同用途的芯片不能随意互换。',true)
  bridge(['手机电池'],['手机维修'],'替换电池','手机维修店可以按机型采购适配的替换电池。')
  bridge(['智能手机','手机零售'],['手机维修'],'售后工单','例如，门店把顾客的维修需求转给合作的维修点。',true)
  bridge(['外卖送餐'],['现磨咖啡'],'咖啡配送','咖啡店可以把外送订单交给配送站，骑手在店里取餐。',true)
  bridge(['外卖平台'],['现制奶茶'],'在线订单','奶茶店接入平台后，可以在柜台和线上同时接单。',true)
  bridge(['生蚝'],['冷链运输'],'冷藏货物','例如，养殖户委托冷藏车队把生蚝运往外地。')
  bridge(['冷链运输'],['酸奶'],'冷藏配送','冷藏酸奶出厂后，运输企业可以按门店要求低温配送。',true)
  bridge(['快递寄件'],['旅行箱','箱包网店'],'箱包寄递','网店把装箱的旅行箱交给快递企业送到消费者手中。',true)
  bridge(['皮鞋'],['网上购物'],'成品皮鞋','例如，一家服饰网店在卖衣服之外也向鞋厂订货。')
  bridge(['啤酒'],['酒店住宿'],'瓶装啤酒','例如，酒店为宴会和餐厅采购瓶装饮品，按场次安排送货。')
  bridge(['羽毛球拍'],['体育场馆运营'],'租借用球拍','例如，向公众开放的球馆会购置一批球拍，供到场的客人租用。')
  bridge(['乘客电梯','电梯安装队'],['住宅楼施工'],'电梯安装','住宅施工方可以委托专业队伍安装电梯。',true)
  bridge(['铝合金型材','铝型材厂'],['眼镜'],'镜架用型材','例如，铝材企业按眼镜厂的规格另行加工镜架用料，与门窗型材的截面和尺寸不同。')
  bridge(['再生塑料片'],['涤纶长丝'],'再生瓶片','回收的饮料瓶经分选和加工后，可以供应采用再生原料的涤纶生产线。')
  bridge(['保鲜膜'],['蔬菜批发','超市'],'生鲜包装膜','超市生鲜柜台可以采购大卷保鲜膜，为分装的蔬菜打包。')
  bridge(['纸尿裤'],['仓库出租','仓储公司'],'整箱纸尿裤','例如，纸尿裤厂把整箱成品存入第三方仓库，等各地门店发来补货单。')
  bridge(['仓库出租'],['快递寄件'],'分拨场地','快递企业可租用仓库作为包裹分拨场地。',true)
  bridge(['手机通信'],['智能手表'],'移动联网','部分带蜂窝通信功能的手表可以独立接入运营商网络。',true)
  bridge(['手机通信'],['自来水表'],'远程抄表联网','部分智能水表经移动网络向供水企业传回读数。',true)
  bridge(['印制电路板'],['扫地机器人'],'控制板基板','机器人厂会按自己设计的控制电路采购印制电路板。')
  bridge(['印制电路板'],['电动自行车'],'控制板基板','电动自行车的电机控制器需要电路板，图中合并了控制器装配。')
  bridge(['云计算服务'],['证券经纪','软件公司'],'开发测试环境','例如，软件公司可租用云端计算资源测试交易终端的显示效果。',true)
  bridge(['木制书桌'],['民宿短住'],'客房书桌','民宿经营者可以向家具厂定制客房书桌。')
  bridge(['土地调查'],['市政道路施工'],'沿线地块资料','例如，规划部门将用地调查资料交给道路项目团队，以便安排施工场地。',true)
  bridge(['水文观测'],['河道污染治理'],'河道流量记录','治理团队可把河道流量与水质记录对照起来，了解污染变化。',true)
  bridge(['楼宇保洁'],['健身房服务'],'场馆清洁','健身房可在闭店后安排保洁公司清洁场地。',true)
  bridge(['楼宇保洁'],['影院放映'],'影厅清洁','影院可委托专业公司在散场后清洁影厅。',true)
  bridge(['楼宇保洁'],['综合政务服务'],'大厅保洁','公共服务大厅也会采购地面和公共区域的清洁服务。',true)
  bridge(['国际统计协作'],['图书出版'],'统计资料','例如，出版社编写世界经济读物时会参考国际组织公开的跨国统计资料。',true)
  bridge(['宠物医疗'],['宠物寄养'],'诊疗服务','例如，寄养期间经宠物主人同意，寄养店可联系宠物医院提供诊疗服务。',true)
  bridge(['垃圾清运'],['小区物业'],'垃圾清运','物业公司安排小区内的收集点，环卫车队定时接运生活垃圾。',true)
  bridge(['纸质笔记本'],['小学教育'],'练习本','本册印制厂可按学校需要制作课堂练习本。')
  bridge(['图书出版'],['小学教育'],'课外读物','例如，学校可以向出版社订购适合各年级阅读的课外读物。')

  for(const nodes of options.values())for(const list of nodes.values()){
    list.sort((a,b)=>b.score-a.score)
    for(const item of list)delete item.score
  }
  return options
})()
function joinOptions(routeId,nodeId){
  return journeyJoins.get(routeId)?.get(nodeId)||[]
}
