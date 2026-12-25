// A shop is a place to browse routes together. This display index does not
// merge the economic actors in assembleChains or add any supplier relationships.
const retailPlan=(()=>{
  const aliases={'5212':'社区超市','5261':'汽车门店','5272':'家电卖场','5292':'网店街'}
  const models={
    '5212':'superstore','5213':'quickmart','5223':'fruitStand','5232':'apparelShop',
    '5272':'applianceShop','5271':'applianceShop','5273':'gadgetShop','5274':'gadgetShop',
    '5279':'gadgetShop','5292':'parcelShop','5265':'fuelShop','5294':'vendingShop',
    '5221':'freshShop','5224':'freshShop','5226':'freshShop','5231':'homeShop',
    '5234':'careShop','5235':'careShop','5242':'sportsShop','5283':'homeShop',
    '5286':'homeShop','5287':'homeShop','5211':'homeShop','5243':'bookshop','5261':'dealer','5267':'dealer','5238':'bicycle','5236':'glasses'
  }
  // Positions refer to the open-front model, in its own local coordinates.
  const market=[
    ['cold','冷柜',[-1.35,1.6,-1.7],['milk','gb1441','gb1449','gb1432']],
    ['fresh','生鲜',[-2.39,.68,.23],['gb5123','gb1351-2','gb1352','gb1392']],
    ['food','食品饮料',[-.25,1.32,.03],['rice','gb1439','gb1442','gb1462','gb1421','gb1521','gb1419']],
    ['daily','日用品',[1.87,1.29,.1],['gb2921','gb2239','gb2239-3','gb2239-2','gb2682','gb2681','gb4111-2']],
    ['support','门店运转',[2.28,1.08,1.87],['gb5212','gb5432','gb5930','gb6621','cross']]
  ]
  const names={gb5123:'蔬菜',gb1351:'牛肉',gb1352:'鸡肉',gb1522:'矿泉水',gb1411:'吐司',gb1432:'速冻水饺',
    gb2239:'抽纸',gb4111:'清洁刷',gb3964:'扫地机器人',gb3611:'燃油车',gb2110:'书桌',shirt:'运动衫',
    gb3872:'照明灯具',gb1772:'毛巾',gb1771:'床单',gb1952:'皮鞋',gb3770:'电动自行车',gb3074:'陶瓷杯',
    car:'电动汽车',gb3951:'电视机',gb3911:'笔记本电脑',gb1530:'茶叶',gb2683:'牙膏'}
  const name=r=>names[r]||networkName(r)
  const service=new Set(['gb6930','gb5011','gb5411','gb0512','gb8621','gb6450','gb6820','gb5810','gb6020','gb2231','gb5292','gb7040','trade'])
  const group=(key,title,xyz,order)=>({key,title,xyz,order})
  function stores(entries){
    const buckets=new Map()
    for(const place of entries){
      const name=aliases[place.code]||place.name
      const key=place.code+'/'+name
      if(!buckets.has(key))buckets.set(key,{name,model:models[place.code]||'streetShop',places:[]})
      buckets.get(key).places.push(place)
    }
    for(const store of buckets.values()){
      const places=store.places
      places.sort((a,b)=>b.products.length-a.products.length||a.id.localeCompare(b.id))
      const home=places[0],all=[...new Set(places.flatMap(p=>p.sites.map(s=>s.route)))]
      const main=home.code==='5212'
      // Cling film is a supply used by the fruit shop, not fruit on its shelves.
      const operational=r=>service.has(r)||home.code==='5223'&&r==='gb2921'
      const goods=all.filter(r=>!operational(r))
      const support=all.filter(operational)
      store.groups=main?market.map(row=>group(...row)):[
        group('goods',home.code==='5267'?'充电服务':'到店商品',null,goods),
        group('support','相关业务',null,support)
      ].filter(g=>g.order.length)
      store.routes=store.groups.flatMap(g=>g.order)
      store.id=home.id
      store.main=main
      store.cover=store.routes[0]
    }
    return [...buckets.values()].sort((a,b)=>a.places[0].code.localeCompare(b.places[0].code)||a.id.localeCompare(b.id))
  }
  // A double-width corner at the central crossroads for the open supermarket.
  // All other addresses fit single plots, independent of which journey is active.
  function layout(entries,area){
    const shops=stores(entries),main=shops.find(s=>s.main)
    const rest=shops.filter(s=>s!==main)
    const cols=5,rows=Math.ceil((rest.length+4)/cols),x=1,y=Math.floor((rows-2)/2)
    const w=area.w/cols,d=area.d/rows,streets=[]
    const tile=(i,j,width=1,depth=1)=>({x:area.x+(i+(width-cols)/2)*w,z:area.z+(j+(depth-rows)/2)*d,w:width*w,d:depth*d})
    const add=(s,store)=>streets.push({...s,store,place:store.places[0],places:store.places})
    add(tile(x,y,2,2),main)
    let n=0
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      if(i>=x&&i<x+2&&j>=y&&j<y+2)continue
      if(n<rest.length)add(tile(i,j),rest[n++])
    }
    return streets
  }
  return {layout,name}
})()
