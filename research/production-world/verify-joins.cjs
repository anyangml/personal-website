// Run with node verify-joins.cjs. No renderer, browser or search index required.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert})
for(const name of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components',
  'library-extra','library-data','joins']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkJoins.toString()+')()',ctx,{filename:'check-joins.js'})

function checkJoins(){
  const routes=new Map(),same=new Map(),keys=new Map()
  let connected=0,merged=0,bridges=0,services=0
  const site=(route,node)=>JSON.stringify([route,node])
  for(const {id,diagram} of libraryItems){
    routes.set(id,new Set())
    for(const {id:key} of diagram.points){
      keys.set(site(id,key),id)
      same.set(site(id,key),new Set())
    }
  }
  for(const [key,route] of keys){
    const [,node]=JSON.parse(key)
    const list=joinOptions(route,node)
    assert(Array.isArray(list),key)
    if(list.length)connected++
    const unique=new Set()
    for(const option of list){
      const {route:to,node:target,kind,reverse,label,note,service}=option
      const ref=site(to,target), msg=key+' → '+ref
      assert(route!==to && keys.has(ref),msg+' unknown or reflexive')
      assert(!unique.has(ref),msg+' duplicate')
      unique.add(ref)
      routes.get(route).add(to)
      assert(typeof label==='string' && label.trim(),msg+' missing label')
      assert(typeof reverse==='boolean',msg+' direction')
      assert(facilities[node].code && facilities[target].code,msg+' household link')
      const back=joinOptions(to,target).find(j=>j.route===route && j.node===node)
      assert(back && back.kind===kind && back.label===label && back.note===note && back.service===service,msg+' missing reciprocal')
      if(kind==='same'){
        assert(!reverse && !back.reverse && !service,msg+' invalid merge')
        assert.equal(facilities[node].code,facilities[target].code,msg+' incompatible activities')
        same.get(key).add(ref)
        merged++
      }else{
        assert.equal(kind,'bridge',msg)
        assert.equal(reverse,!back.reverse,msg+' direction mismatch')
        assert(typeof note==='string' && note.trim(),msg+' unexplained bridge')
        if(!reverse){bridges++;if(service)services++}
      }
    }
  }
  const seen=new Set([libraryItems[0].id])
  for(const route of seen) for(const next of routes.get(route))seen.add(next)
  const missing=libraryItems.filter(item=>!seen.has(item.id)).map(item=>item.name)
  assert.equal(missing.length,0,'unreachable journeys '+missing.join(', '))
  // A chain of merges must never identify two sites of a single journey,
  // such as the departure port and arrival port of the shipping example.
  const groups=new Map()
  for(const key of keys.keys()){
    if(groups.has(key))continue
    const component=new Set([key]),visited=new Set()
    for(const siteKey of component){
      const route=keys.get(siteKey)
      assert(!visited.has(route),'collision in '+[...component].join(' '))
      visited.add(route)
      groups.set(siteKey,component)
      for(const adj of same.get(siteKey))component.add(adj)
    }
  }
  function locate(title,place){
    const item=libraryItems.find(r=>r.name===title)
    const pt=item.diagram.points.find(p=>facilities[p.id].name===place)
    assert(pt,title+' / '+place)
    return [item.id,pt.id]
  }
  const at=(...args)=>locate(...args)
  function direct(from,to,kind='same'){
    const match=joinOptions(...from).find(v=>v.route===to[0] && v.node===to[1])
    assert(match && match.kind===kind,from+' → '+to)
    return match
  }
  function separate(a,b){
    assert(!groups.get(site(...a)).has(site(...b)),a+' incorrectly fused with '+b)
  }
  const coffee=direct(at('咖啡豆','咖啡园'),at('现磨咖啡','咖啡豆批发商'),'bridge')
  assert(!coffee.reverse && !coffee.service && /烘焙/.test(coffee.note))
  direct(at('现磨咖啡','乳品厂'),['milk','dairy'])
  direct(['milk','pasture'],at('生乳','奶牛牧场'))
  direct(['milk','feed'],at('饲用牧草','牧草田'))
  direct(['milk','feed'],at('生乳','牧草田'))
  direct(['milk','truck'],at('冷链运输','冷藏车队'))
  direct(['milk','ctrl'],at('可编程控制器','工控设备厂'))
  direct(['phone','fab'],at('处理器芯片','芯片制造厂'))
  direct(['phone','battery'],at('手机电池','数码电池厂'))
  direct(['car','battery'],at('动力锂电池','动力电池厂'))
  direct(['car','motor'],at('汽车驱动电机','车用电机厂'))
  direct(at('外卖送餐','送餐配送站'),at('外卖平台','送餐站'))
  direct(at('外卖送餐','快餐店'),at('快餐','快餐店'))
  separate(['car','battery'],['phone','battery'])
  separate(['car','motor'],at('工业电动机','电机厂'))
  separate(['car','auto'],at('公交出行','新能源车厂'))
  separate(['milk','dairy'],at('酸奶','酸奶厂'))
  separate(['milk','pasture'],at('牛肉','肉牛养殖场'))
  separate(at('猪肉','生猪屠宰场'),at('牛肉','肉牛屠宰场'))
  separate(at('现磨咖啡','咖啡馆'),at('咖啡豆','自烘咖啡馆'))
  separate(at('电子级硅片','硅片厂'),at('光伏组件','硅片厂'))
  separate(at('处理器芯片','芯片制造厂'),at('存储芯片','存储芯片厂'))
  separate(at('手机扬声器','扬声器厂'),at('电视机','电声器件厂'))
  separate(at('温度传感器','传感器厂'),at('智能手表','传感器厂'))
  separate(at('汽车轮胎','轮胎厂'),at('自行车','轮胎厂'))
  assert.deepEqual(joinOptions('unknown','nowhere'),[])
  console.log('Join checks passed',{routes:seen.size,points:keys.size,expandable:connected,
    same:merged/2,bridges,services})
}
