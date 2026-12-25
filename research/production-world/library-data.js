// Code here means the economic activity which makes the illustrated product
// or delivers the service. The GB/T tree is not a classification of goods.
const focusProducts=[
  ['milk','1441','冷藏鲜奶','鲜奶 牛奶 巴氏奶 乳制品 液体乳 低温奶 鲜牛奶 奶牛 milk'],
  ['phone','3922','智能手机','手机 智能机 苹果手机 安卓手机 移动电话 移动终端 iphone smartphone phone'],
  ['car','3612','纯电动汽车','电动汽车 新能源汽车 电动车 纯电车 电车 EV 汽车'],
  ['shirt','1821','涤纶运动衫','运动服 短袖 T恤 衣服 运动衫 服装 球衣'],
  ['rice','1311','大米','米饭 稻米 米 水稻 粮食 米厂 rice'],
  ['book','8621','纸质图书','书 书本 纸质书 图书 出版 教材 书籍 小说 book'],
  ['home','4710','住宅楼施工','住宅 房子 楼房 房屋 建房 商品房 住房 房地产 房产 买房'],
  ['power','4420','电力供应','电力 供电 电网 电费 电能 用电 电力系统'],
  ['cross','3973','芯片的两种去向','芯片交集 处理器 手机和牛奶 工业自动化 芯片应用 IC'],
  ['trade','5522','沿海货运','海运 货轮 集装箱 海上运输 船运 港口']
]
const libraryItems=[],libraryByRoute=new Map(),byActivity=new Map()
function indexCategory(id,code,name,aliases,model,level){
  const line=[codeRegion[code.slice(0,2)],code.slice(0,2),code.slice(0,3),code]
  const diagram=graphFor(id)
  const item={id,code,name,aliases,line,model,level,diagram}
  libraryByRoute.set(id,item);libraryItems.push(item)
  for(const ancestor of ['',...line]){
    if(!byActivity.has(ancestor))byActivity.set(ancestor,[])
    byActivity.get(ancestor).push(item)
  }
}
for(const [id,code,name,aliases] of focusProducts){
  indexCategory(id,code,name,aliases,'',staples.includes(id)?'detail':'topic')
}
const examplesByCode=code=>byActivity.get(code)||[]

// Choose familiar physical places when an exact model exists. Without one,
// use a neutral factory, shop, field or office, not a different branded product.
const modelForPlace=(code,place)=>{
  if(!code)return /餐|用餐|食客/.test(place)?'kitchen':'residence'
  if(/香蕉园|葡萄园|柑橘园|咖啡园|橙子园|脐橙园/.test(place))return 'orchard'
  if(/酸奶/.test(place))return 'yogurt'
  if(/奶茶店/.test(place))return 'boba'
  if(/汽车座椅|座椅厂/.test(place))return 'seat'
  if(/制动盘厂/.test(place))return 'brake'
  if(/服务器厂/.test(place))return '64'
  if(/硅片厂|发光器件厂/.test(place))return 'fab'
  if(/豆油|榨油厂/.test(place))return 'oilBottle'
  const exact={
    '1312':'flour','1321':'petFood','1331':'oilBottle','1340':'sugar','1392':'tofu','1421':'chocolate',
    '1432':'dumplings','1433':'noodles','1449':'cheese','1462':'soySauce','1493':'iceCream',
    '1521':'soda','1523':'appleJuice','1530':'tea','3331':'containerBox','3660':'chassis',
    '3630':'van','3852':'aircon','3854':'cooker','3951':'tv','3961':'watch','3587':'glasses',
    '3574':'35','3825':'solar','3731':'ship','3611':'36','3770':'bicycle','3620':'38',
    '3912':'electronics','3983':'electronics','3921':'63','6511':'65','3821':'grid','3453':'machinery',
    '3421':'machinery','3491':'machinery','3984':'electronics','3562':'machinery','3914':'ctrl',
    '3833':'pipes','1442':'dairy','5267':'dealer',
    '0151':'orchard','0321':'poultry','0313':'pigFarm','3911':'laptop','3982':'electronics',
    '4416':'solar','4413':'hydro','1522':'bottlePlant','3851':'fridge','3855':'washer','3761':'bicycle','2922':'pipes',
    '0111':'paddy','0181':'feed','0311':'pasture','1329':'feedMill','1411':'bakery','1441':'dairy',
    '2221':'paperMill','2231':'22','3841':'battery','3973':'fab','3974':'display','3922':'assembly','4011':'ctrl',
    '4411':'thermalPlant','4415':'windFarm','4420':'grid','5232':'apparel','5243':'bookshop','5261':'dealer',
    '5432':'truck','5532':'harbor','5522':'ship','6520':'design','7010':'K'
  }
  if(exact[code])return exact[code]
  const hints=[
    [/养猪|猪场/,'pigFarm'],[/果园/,'orchard'],[/鸡场/,'poultry'],[/光伏电站/,'solar'],
    [/农场|棉田|蔗田|菜地|农田|麦田/,'fields'],[/电子厂|电路板厂|传感器厂/,'electronics'],
    [/机械厂|机床厂|设备厂|模具厂/,'machinery'],[/奶牛|牧场/,'pasture'],[/稻田|稻农/,'paddy'],[/电网|供电|输电|配电公司/,'grid'],[/风电/,'windFarm'],
    [/芯片厂|晶圆厂|封测厂/,'fab'],[/电池厂|电芯厂/,'battery'],[/显示屏|面板厂|屏幕厂/,'display'],
    [/晶圆设计|设计公司|设计院/,'design'],[/面包|蛋糕|烘焙/,'bakery'],[/饲料厂/,'feedMill'],
    [/零售店|商超|门店|百货|便利店|连锁店|专卖店|商场|商店|超市/,'market'],
    [/居民|住宅小区/,'residence'],[/水厂|供水/,'46'],[/银行/,'66'],[/仓储|仓库/,'51']
  ]
  for(const [rule,model] of hints)if(rule.test(place))return model
  const div=code.slice(0,2)
  if(divisionCases[div]?.[0]===code)return div
  if(code.length===4&&+div>=13&&+div<=43){
    if(['25','26','32','31','28','17','18'].includes(div))return div
    return 'workshop'
  }
  if(div==='03'||div==='01')return 'fields'
  if(div==='62')return code==='6232'?'62':'H'
  return div
}
function addOverview(row){
  const [code,title,aliases,supply,center,sale,support,tip,other]=row
  let id='gb'+code
  for(let n=2;products[id];n++)id='gb'+code+'-'+n
  function makePlace(suffix,details,role){
    const [activity,name,object]=details.split(':')
    const marker=id+suffix,code=activity==='-'?'':activity
    const model=modelForPlace(code,name)
    let notes=tip
    if(role==='in')notes=name+'向'+center+'提供'+object+'。'
    if(role==='out')notes=name+'从'+center+'获得'+object+'。'
    facility(marker,name,model,code,notes)
    return [marker,object]
  }
  const [a,material]=makePlace('a',supply,'in')
  const [b]=makePlace('b',code+':'+center+':'+title,'main')
  if(title==='酸奶')facilities[b].model='yogurt'
  if(title.includes('眼镜'))facilities[b].model='glasses'
  const [c,delivery]=makePlace('c',sale,'out')
  const [d,aux]=makePlace('d',support,'in')
  const kind=/设备|机床|模具|机组|机台|机械|车床|仪器|器械|农机|生产线|电梯|收割机|机$/.test(aux)?'asset':'input'
  const sides=[[d,1,-1,aux,'',-.42,kind]]
  if(other){
    const [e,label]=makePlace('e',other,'out')
    sides.push([e,1,1,label,'',.48,'out'])
  }
  products[id]={title,basic:true,question:tip,main:[a,b,c],goods:[material,delivery],sides,cut:d}
  productNames[id]=title
  indexCategory(id,code,title,aliases,facilities[b].model,'overview')
}
for(const rows of [materialEntries,industryEntries,serviceEntries,componentEntries,extraEntries])for(const row of rows)addOverview(row)
