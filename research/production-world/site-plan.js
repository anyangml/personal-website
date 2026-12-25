// Physical addresses for teaching, not additional company identities. Group
// records within a division, preserving the original code on every transaction.
const sitePlan=(()=>{
  const aliases=new Map()
  function together(code,name,others=[],model=''){
    for(const n of [name,...others])aliases.set(code+'/'+n,{name,model})
  }
  together('0112','小麦农场',['小麦田','种麦户'],'fields')
  together('0141','蔬菜种植基地',['蔬菜种植户','种植基地','蔬菜大棚'])
  together('0810','铁矿山',['铁矿'])
  together('1120','油田服务站',['油田服务队'])
  together('1411','烘焙坊',['面包厂','蛋糕厂'],'bakery')
  together('1712','棉织厂',['织布厂'])
  together('1751','化纤织造厂',['织布厂'])
  together('1819','服装加工厂',['羽绒服厂','制裤厂','衬衫厂'])
  together('2231','纸包装厂',['纸盒厂','纸容器厂','纸箱厂','奶盒厂'])
  together('2239','生活用纸厂',['卷纸加工厂','纸巾厂'])
  together('2926','塑料容器厂',['制瓶厂','包装容器厂'],'resinWorks')
  together('2929','塑料零件厂',['塑料件厂'],'resinWorks')
  together('3130','钢板轧厂',['钢板厂','轧钢厂'],'steelWorks')
  together('3333','金属包装厂',['制罐厂'])
  together('3441','水泵厂',['泵厂','工业泵厂'],'machineWorks')
  together('3562','半导体设备厂',['设备厂'])
  together('3612','新能源汽车厂',['整车厂','新能源车厂'])
  together('3831','线缆厂',['电缆厂','电线厂'])
  together('3973','晶圆厂',['晶圆制造','芯片厂','存储芯片厂'],'fab')
  together('4011','工业控制器厂',['工业控制器','控制系统厂'],'ctrl')
  together('4111','制刷厂',['牙刷厂','清洁刷厂'])
  together('4420','供电中心',['配电网','输配电网','供电公司'],'powerHub')
  together('4511','城市燃气站',['燃气公司'])
  together('4610','自来水厂',['自来水公司'])
  together('5011','商铺装修队',['店铺装修队','装修公司'])
  together('5121','粮油批发商',['粮食批发'])
  together('5123','果蔬批发站',['蔬菜批发站','水果批发商'])
  together('5124','水产批发商',['海鲜批发商'])
  together('5127','酒饮批发商',['酒类批发商','饮料批发商','茶叶批发商'])
  together('6311','固网运营商',['电信运营商'])
  together('6513','软件公司',['软件工作室'],'digitalStudio')
  together('6621','商业银行',['银行'])
  together('7020','物业服务中心',['物业公司'])
  together('7820','环卫站',['环卫车队'])
  together('7840','绿化养护队',['绿化服务队'])
  together('8030','洗衣店',['洗衣厂'])
  together('8392','体育培训班',['篮球培训班'])
  together('8621','出版社',['教材出版社'])
  // Homes have no GB industry code. Organize by the use of the delivery.
  const uses={
    '家庭餐桌':['gb5212','gb6232','gb6239','gb6242','gb6432','gb6220','rice'],
    '家庭用能':['gb4610','power','gb4511','gb4430'],
    '居家生活':['home','gb7020','gb7820','gb7721','gb8040'],
    '家庭出行':['car','gb8111','gb5267','gb5412','gb5411'],
    '居民旅行':['gb5611','gb6110','gb7291','gb5311','gb6130'],
    '购物与通信':['phone','gb8122','gb6312','gb6020','gb5292','shirt'],
    '家庭健康':['gb8411','gb8514','gb8222','gb8224'],
    '读书学习':['gb8321','gb8850','book','gb8831'],
    '文体休闲':['gb8921','gb8930','gb8760','gb9020','gb7850'],
    '社区生活':['gb9411','gb9610','gb7410','gb6712','gb9221']
  }
  const home=new Map(Object.entries(uses).flatMap(([key,rs])=>rs.map(r=>[r,key])))
  const models={
    '2651':'resinWorks','2921':'resinWorks','3130':'steelWorks','3442':'machineWorks',
    '3451':'machineWorks','3812':'machineWorks','3983':'electroWorks','3982':'electroWorks',
    '6210':'kitchenWorks','6511':'digitalStudio','6531':'digitalStudio'
  }
  function category(p){
    if(!p.code){
      const name=home.get(p.sites[0].route)||p.name
      return {key:name,name,model:name==='家庭餐桌'?'kitchen':'residence'}
    }
    if(p.code.startsWith('144'))return {key:'144',name:'乳品厂',model:'dairyWorks'}
    const alias=aliases.get(p.code+'/'+p.name),name=alias?.name||p.name
    // Do not identify ports at opposite ends of a voyage, or a mine with a
    // beneficiation plant, even if the classification codes are identical.
    const key=(p.code.length===4?p.code:p.id)+'/'+name
    return {key,name,model:alias?.model||models[p.code]||(p.division==='51'?'tradeDepot':'')}
  }
  function group(entries){
    const buckets=new Map()
    for(const p of entries){
      const {key,name,model}=category(p)
      if(!buckets.has(key))buckets.set(key,{name,model,places:[]})
      buckets.get(key).places.push(p)
    }
    const featured=new Set(['dairy','fab','assembly','pasture','motor','battery','truck','grid','kitchen'])
    for(const g of buckets.values()){
      g.places.sort((a,b)=>Number(featured.has(b.id))-Number(featured.has(a.id))||
        b.products.length-a.products.length||b.sites.length-a.sites.length||a.id.localeCompare(b.id))
      g.place=g.places[0]
      g.model||=g.place.model
      g.products=g.places.flatMap(p=>p.products)
    }
    return [...buckets.values()].sort((a,b)=>b.products.length-a.products.length||
      b.places.length-a.places.length||a.place.code.localeCompare(b.place.code)||a.place.id.localeCompare(b.place.id))
  }
  return {group}
})()
