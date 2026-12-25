// Run with node verify-route-links.cjs. Exercises the same classic scripts as the map.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const context=vm.createContext({console,assert})
for(const file of ['industries','gb-detail','examples','content','network','products',
  'library-materials','library-industry','library-services','library-components',
  'library-extra','library-data','route-links']){
  const filename=file+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),context,{filename})
}
vm.runInContext('('+checkRouteLinks.toString()+')()',context,{filename:'route-link-checks.js'})

function checkRouteLinks(){
  const stats={scenes:0,single:0,multiple:0,library:libraryItems.length,
    connections:flows.length,linked:0,arrows:0}
  function sameIds(a,b,label){
    assert.deepEqual([...a].sort(),[...b].sort(),label)
  }
  function checkHits(hits,where){
    assert.equal(new Set(hits.map(x=>x.route)).size,hits.length,where+' duplicate route')
    for(const hit of hits){
      sameIds(Object.keys(hit),['route','focus'],where+' shape')
      const item=libraryByRoute.get(hit.route)
      assert(item && productNames[hit.route],where+' unknown route '+hit.route)
      assert.equal(typeof hit.focus,'string',where+' focus')
      if(hit.focus && !hit.focus.startsWith('~')){
        assert(item.diagram.points.some(p=>p.id===hit.focus),where+' focus outside route')
      }
    }
  }

  const divisionsOnMap=divisions.flatMap(group=>group[2].map(s=>s.slice(0,2)))
  sameIds(divisionsOnMap,Object.keys(divisionCases),'scene coverage')
  assert.equal(divisionsOnMap.length,97)
  for(const div of divisionsOnMap){
    const [code,spot]=divisionCases[div]
    const hits=routesForScene(div)
    const where=div+' '+spot
    checkHits(hits,where)
    assert(hits.length,where+' has no route')
    const candidates=libraryItems.filter(x=>x.code===code)
    sameIds(hits.map(x=>x.route),candidates.map(x=>x.id),where+' must use its representative subclass')
    for(const {route} of hits){
      const graph=graphFor(route)
      assert(graph.points.some(pt=>facilities[pt.id].code===code),where+' missing activity '+route)
    }
    stats.scenes++
    stats[hits.length>1?'multiple':'single']++
  }
  for(const [div,want] of Object.entries({
    '01':'gb0181','03':'gb0311','13':'rice','14':'milk','18':'shirt','25':'gb2511',
    '36':'car','38':'gb3812','39':'phone','41':'gb4111','44':'gb4415','47':'home',
    '62':'gb6232','65':'gb6520','86':'gb8621'
  })){
    assert.equal(routesForScene(div)[0].route,want,div+' representative')
  }
  for(const key of ['','00','C','98','1441',undefined])assert.deepEqual(routesForScene(key),[])
  assert.deepEqual(routesForFlow(null),[])

  // Every configured label must survive a route or network data change.
  const found=new Set()
  for(const flow of flows){
    const {from,to,label}=flow, key=from+'→'+to+' '+label
    const hits=routesForFlow(flow)
    checkHits(hits,key)
    assert.deepEqual(routesForFlow({from,to,label}),hits,key+' should not rely on numeric IDs')
    assert.deepEqual(routesForFlow({...flow,label:label+'（其他）'}),[],key+' accepted unrelated delivery')
    const configured=flowDeliveries[key]
    if(!configured){
      assert.deepEqual(hits,[],key+' no corresponding arrow')
      continue
    }
    found.add(key)
    sameIds(hits.map(h=>h.route),Object.keys(configured),key+' lost a delivery')
    assert(hits.length,key+' empty entry')
    stats.linked++
    for(const {route,focus} of hits){
      const where=key+' '+route+' '+focus
      assert.match(focus,/^~\d+$/,where)
      const index=Number(focus.slice(1))
      const edge=graphFor(route).edges[index]
      assert(edge,where+' invalid arrow')
      assert.equal(facilities[edge.a].code.slice(0,2),from,where+' supplier')
      assert.equal(facilities[edge.b].code.slice(0,2),to,where+' recipient')
      assert.equal(edge.label,configured[route],where+' caption')
      stats.arrows++
    }
  }
  sameIds(found,Object.keys(flowDeliveries),'unreachable relationship')
  function links(label){
    const matching=flows.filter(e=>e.label===label)
    assert.equal(matching.length,1,'expected unique flow '+label)
    return routesForFlow(matching[0])
  }
  // These are user-visible shortcuts. Test both the arrow caption and its destination.
  for(const [label,route,caption,recipient] of [
    ['生乳','milk','生乳','乳品厂'],
    ['咖啡用奶','gb6232','鲜奶','咖啡馆'],
    ['手机整机','phone','整机','手机零售'],
    ['芯片设计','phone','设计图','晶圆制造'],
    ['处理器','cross','芯片','工业控制器'],
    ['冷链承运','gb5432','鲜奶配送','乳品厂'],
    ['配套轮胎','car','轮胎','整车厂'],
    ['机械收割','rice','机收服务','水稻田'],
    ['针织面料','shirt','针织布','制衣厂'],
    ['印刷用纸','book','印刷纸','印刷厂'],
    ['燃煤','power','燃煤','燃煤电厂'],
    ['楼宇交付','home','竣工移交','开发商'],
    ['铜导体原料','gb3831','铜杆','电缆厂'],
    ['基站设备','gb3921','基站设备','移动运营商'],
    ['摄影器材租赁','gb8730','摄影设备','影视制作公司']
  ]){
    const hit=links(label)[0]
    assert.equal(hit?.route,route,label+' first route')
    const edge=graphFor(route).edges[+hit.focus.slice(1)]
    assert.equal(edge.label,caption,label+' delivery')
    assert.equal(facilities[edge.b].name,recipient,label+' destination')
  }
  // A matching pair of division codes is insufficient. For example, milk tea
  // and coffee can purchase the same milk, and gauze is not a medicine.
  for(const label of ['药品','果汁饮品','颜料','店面出租','教学文具','检测仪器','设备控制器']){
    assert.deepEqual(links(label),[],label+' misleading route')
  }
  for(const [label,id] of [
    ['铜矿原料','gb0916'],['手机整机','gb3911'],['咖啡用奶','gb6239'],
    ['冷链承运','milk'],['配套轮胎','gb3670-2'],['牵引电机','gb3770'],
    ['铜导体原料','car'],['服务器','gb3911'],['涤纶长丝','gb2826']
  ])assert(!links(label).some(hit=>hit.route===id),label+' unrelated route '+id)
  console.log('Route links passed',stats)
}
