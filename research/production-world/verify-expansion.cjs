// Run with node verify-expansion.cjs. Add --all for every two-step layout.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert,all:process.argv.includes('--all')})
for(const name of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components',
  'library-extra','library-data','joins','flow-types','expansion']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+verify.toString()+')()',ctx,{filename:'expansion-checks.js'})

function verify(){
  const stats={roots:0,first:0,second:0,journeys:0,edgeOnly:0}
  const drift=[],unchanged=[],neighbors=new Map(),groups=new Map()
  const diagram=id=>libraryByRoute.get(id).diagram
  const key=(route,node)=>route+'/'+node
  const choices=g=>[...g.options.values()].flat()
  const signature=({from,via,route,node})=>[from,via,route,node].join('/')
  const ids=g=>g.points.map(p=>p.id)
  const edgeId=e=>[e.a,e.b,transferType(e)].join('/')

  // Form the reference partition from explicit merges. A repeated raw facility
  // ID (battery, customer, etc.) by itself must never identify two sites.
  for(const item of libraryItems)for(const {id} of item.diagram.points){
    const pair=key(item.id,id)
    if(groups.has(pair))continue
    const group=new Set([pair])
    for(const member of group){
      groups.set(member,group)
      const [route,node]=member.split('/')
      for(const j of joinOptions(route,node))if(j.kind==='same')group.add(key(j.route,j.node))
    }
  }
  function inspect(root,steps,prev){
    const title=[root,...steps.map(s=>s.route)].join(' → ')
    const g=assembleChains(root,steps),pos=arrangeChains(g)
    assert.deepEqual([...g.routes],[root,...steps.map(s=>s.route)],title+' refused step')
    assert.deepEqual(g.layers.map(l=>l.route),[...g.routes],title+' layer order')
    const placed=ids(g),locations=new Map(),coords=new Set(),connected=new Map()
    assert.equal(placed.length,new Set(placed).size,title+' duplicate site ID')
    assert.deepEqual(Object.keys(pos).sort(),[...placed].sort(),title+' layout IDs')
    assert.deepEqual([...g.members.keys()].sort(),[...placed].sort(),title+' member IDs')
    for(const id of placed){
      const p=pos[id]
      assert(p.id===id && Number.isFinite(p.x) && Number.isFinite(p.y),title+' invalid coordinates '+id)
      coords.add(p.x+','+p.y)
      assert(facilities[id] && g.members.get(id).length,title+' missing site '+id)
      connected.set(id,[])
    }
    assert.equal(coords.size,placed.length,title+' overlapping points')
    const edgeKeys=new Set()
    for(const e of g.edges){
      assert(connected.has(e.a)&&connected.has(e.b)&&e.a!==e.b,title+' invalid endpoints')
      assert(e.labels.includes(e.label)&&Number.isFinite(e.bend),title+' invalid edge '+e.label)
      for(const pair of g.edges)if(pair!==e){
        if(pair.a===e.a&&pair.b===e.b)assert.notEqual(e.bend,pair.bend,title+' parallel handoffs overlap')
        if(pair.a===e.b&&pair.b===e.a)assert.notEqual(e.bend,-pair.bend,title+' opposing handoffs overlap')
      }
      assert(!edgeKeys.has(edgeId(e)),title+' duplicate transfer '+edgeId(e))
      edgeKeys.add(edgeId(e))
      connected.get(e.a).push(e.b)
      connected.get(e.b).push(e.a)
    }
    const reached=new Set([placed[0]])
    for(const p of reached)for(const next of connected.get(p))reached.add(next)
    assert.equal(reached.size,placed.length,title+' disconnected sites')
    for(const layer of g.layers){
      const route=layer.route,d=diagram(route)
      assert.equal(layer.ids.length,d.points.length,title+' missing layer sites')
      assert.equal(new Set(layer.ids).size,d.points.length,title+' layer folded onto itself')
      for(const {id:node} of d.points){
        const id=g.pointId(route,node),group=groups.get(key(route,node))
        if(route===root)assert.equal(id,node,title+' changed root ID '+node)
        assert(layer.ids.includes(id),title+' missing layer member '+node)
        assert(g.members.get(id).some(m=>m.route===route&&m.node===node),title+' missing mapping '+node)
        if(locations.has(group))assert.equal(locations.get(group),id,title+' missed same-site merge '+node)
        else locations.set(group,id)
      }
      for(const edge of d.edges){
        const a=g.pointId(route,edge.a),b=g.pointId(route,edge.b)
        assert(g.edges.some(e=>e.a===a && e.b===b && e.routes.includes(route) && e.labels.includes(edge.label)),
          title+' lost '+a+' → '+b+' '+edge.label)
      }
      if(!layer.index)continue
      const s=steps[layer.index-1],a=g.pointId(s.from,s.via),b=g.pointId(s.route,s.node)
      assert.equal(layer.anchor,a,title+' anchor '+s.via)
      if(s.kind==='same')assert.equal(a,b,title+' missed pinned merge')
      else {
        assert.notEqual(a,b,title+' bridge sites collapsed')
        const [from,to]=s.reverse?[b,a]:[a,b]
        assert(g.edges.some(e=>e.a===from && e.b===to && e.labels.includes(s.label)),
          title+' missing or reversed bridge '+s.label)
      }
    }
    assert.equal(locations.size,placed.length,title+' distinct sites share an ID')
    for(const [anchor,list] of g.options){
      assert.equal(new Set(list.map(x=>x.route)).size,list.length,title+' duplicate choice '+anchor)
      for(const o of list)assert(!g.routes.has(o.route) && g.pointId(o.from,o.via)===anchor,
        title+' stale choice '+signature(o))
    }
    if(prev){
      const before=prev.g
      assert.deepEqual(placed.slice(0,before.points.length),ids(before),title+' changed original sites')
      for(const route of before.routes)for(const {id} of diagram(route).points){
        assert.equal(g.pointId(route,id),before.pointId(route,id),title+' unstable mapping '+id)
      }
      for(const id of ids(before))if(pos[id].x!==prev.pos[id].x||pos[id].y!==prev.pos[id].y){
        drift.push(title+' '+id)
        break
      }
      for(const edge of before.edges)assert(edgeKeys.has(edgeId(edge)),title+' removed transfer '+edge.label)
      assert.deepEqual(g.layers.at(-1).added,placed.slice(before.points.length),title+' added IDs')
      if(placed.length===before.points.length){
        if(g.edges.length===before.edges.length)unchanged.push(title)
        else stats.edgeOnly++
      }
    }
    return {g,pos}
  }

  for(const {id,diagram:d} of libraryItems){
    const initial=inspect(id,[]),steps=choices(initial.g)
    const expected=d.points.flatMap(({id:via})=>joinOptions(id,via).map(j=>signature({...j,via,from:id})))
    assert.deepEqual(steps.map(signature).sort(),expected.sort(),id+' initial choices')
    neighbors.set(id,new Set(steps.map(s=>s.route)))
    stats.roots++
    for(const first of steps){
      const state=inspect(id,[first],initial)
      stats.first++
      if(all)for(const second of choices(state.g)){
        inspect(id,[first,second],state)
        stats.second++
      }
    }
  }
  // Follow the directed choices actually returned by assembleChains.
  for(const id of neighbors.keys()){
    const seen=new Set([id])
    for(const route of seen)for(const next of neighbors.get(route))seen.add(next)
    assert.equal(seen.size,neighbors.size,id+' cannot reach every journey')
  }
  function journey(...path){
    const [root,...destinations]=path.map(title=>{
      const item=libraryItems.find(i=>i.name===title)
      assert(item,'missing journey '+title)
      return item.id
    })
    let state=inspect(root,[])
    const steps=[]
    for(const target of destinations){
      const next=choices(state.g).find(o=>o.route===target)
      assert(next,path.join(' → ')+' missing '+target)
      steps.push(next)
      state=inspect(root,steps,state)
    }
    stats.journeys++
    return state.g
  }
  journey('咖啡豆','现磨咖啡','冷藏鲜奶','生乳','饲用牧草')
  journey('饲用牧草','生乳','冷藏鲜奶','现磨咖啡','咖啡豆')
  journey('智能手机','芯片的两种去向','冷藏鲜奶','冷链运输','冷藏运输车')
  journey('外卖平台','外卖送餐','快餐','鸡肉','冷链运输')
  journey('纸质图书','印刷书页','图书出版','图书馆借阅')
  journey('智能手机','手机扬声器','手机屏幕检测','显示面板')
  journey('智能手机','显示面板','存储芯片','处理器芯片')
  for(const path of [
    ['智能手机','芯片设计','纯电动汽车','动力锂电池','手机电池'],
    ['纯电动汽车','芯片设计','智能手机','手机电池','动力锂电池']
  ]){
    const g=journey(...path)
    for(const node of ['battery','fab','customer']){
      assert.notEqual(g.pointId('car',node),g.pointId('phone',node),'car / phone '+node+' collision')
    }
  }
  console.log('Expansion checks',stats)
  assert.equal(unchanged.length,0,'No visible additions: '+unchanged.slice(0,6).join(', '))
  assert.equal(drift.length,0,'Previously placed points moved: '+drift.slice(0,6).join(', '))
}
