// Run with node verify-paths.cjs. Exercise every ordered pair of library routes.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert})
for(const name of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components',
  'library-extra','library-data','joins','flow-types','expansion','paths']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+verifyPaths.toString()+')()',ctx,{filename:'path-checks.js'})

function verifyPaths(){
  const ids=[...libraryByRoute.keys()],n=ids.length
  const index=new Map(ids.map((id,i)=>[id,i]))
  const stats={routes:n,pairs:0,longest:0,multiStart:0}
  const dist=ids.map((root,i)=>ids.map((target,j)=>i===j?0:Infinity))
  // Compute reference distances from actual root choices independently of the
  // traversal and tie-break logic. This also catches missing or stale joins.
  for(const [i,id] of ids.entries()){
    for(const options of assembleChains(id,[]).options.values()){
      for(const o of options)dist[i][index.get(o.route)]=1
    }
  }
  for(let k=0;k<n;k++)for(let i=0;i<n;i++){
    if(!Number.isFinite(dist[i][k]))continue
    for(let j=0;j<n;j++)dist[i][j]=Math.min(dist[i][j],dist[i][k]+dist[k][j])
  }
  function check(root,prefix=[]){
    const before=assembleChains(root,prefix)
    const starts=[...before.routes]
    const paths=chainPaths(before.routes)
    assert(paths instanceof Map && paths.size===n,root+' incomplete results')
    assert.deepEqual([...before.routes],starts,root+' inputs changed')
    for(const [i,id] of ids.entries()){
      const msg=starts.join('+')+' → '+id
      const steps=paths.get(id)
      assert(Array.isArray(steps),msg+' missing path')
      const distance=Math.min(...starts.map(source=>dist[index.get(source)][i]))
      assert.equal(steps.length,distance,msg+' not shortest')
      if(prefix.length)stats.multiStart++
      else stats.pairs++
      stats.longest=Math.max(stats.longest,distance)
      if(!distance){assert(before.routes.has(id),msg+' empty path');continue}
      const reached=new Set(starts)
      for(const step of steps){
        const {from,via,route,node}=step
        assert(reached.has(from)&&!reached.has(route),msg+' disconnected or repeated step')
        assert(joinOptions(from,via).some(o=>o.route===route&&o.node===node),msg+' invalid join')
        reached.add(route)
      }
      assert.equal(steps.at(-1).route,id,msg+' wrong destination')
      const g=assembleChains(root,[...prefix,...steps])
      const trace=traceSites(g,root,id)
      assert(trace&&trace.sites.size===trace.edges.size+1,msg+' missing focus path')
      for(const e of trace.edges){
        assert(trace.sites.has(e.a)&&trace.sites.has(e.b),msg+' trace site missing')
        assert(g.edges.includes(e),msg+' invented edge')
      }
      assert.equal(g.routes.size,reached.size,msg+' rejected by assembler')
      assert(g.routes.has(id),msg+' target missing')
      for(const layer of g.layers.slice(starts.length)){
        const {from,via,route,node}=layer.original
        const a=g.pointId(from,via),b=g.pointId(route,node)
        assert(a&&b,msg+' unmapped site')
        if(layer.pin.kind==='same')assert.equal(a,b,msg+' missing merge')
        else{
          const [left,right]=layer.pin.reverse?[b,a]:[a,b]
          assert(g.edges.some(e=>e.a===left&&e.b===right&&e.labels.includes(layer.pin.label)),msg+' missing bridge')
        }
      }
    }
  }
  for(const id of ids)check(id)
  const lookup=title=>libraryItems.find(i=>i.name===title).id
  function example(...titles){
    const [root,...expected]=titles.map(lookup)
    const paths=chainPaths([root])
    const steps=paths.get(expected.at(-1))
    assert.deepEqual(steps.map(s=>s.route),expected,titles.join(' → '))
    assert.deepEqual(chainPaths(new Set([root]).values()),paths,root+' iterable input')
    assert.deepEqual(chainPaths([root,root]),paths,root+' duplicate seeds')
    const g=assembleChains(root,steps)
    const pos=arrangeChains(g)
    for(const {id} of g.points)assert(Number.isFinite(pos[id]?.x)&&Number.isFinite(pos[id]?.y),id)
    check(root,steps.slice(0,-1))
  }
  example('咖啡豆','现磨咖啡','冷藏鲜奶','饲用牧草')
  example('智能手机','芯片的两种去向','冷藏鲜奶')
  example('纯电动汽车','芯片设计','智能手机')
  example('外卖平台','快餐','鸡肉')
  // Build the entire network and check the incremental camera layout against
  // a fresh load of the same expanded map.
  const root=lookup('现磨咖啡')
  const steps=[...chainPaths([root]).values()].filter(a=>a.length).map(a=>a.at(-1))
  const world=assembleChains(root,steps)
  assert.equal(world.routes.size,n)
  for(const {id,diagram} of libraryItems)for(const {id:via} of diagram.points){
    for(const o of joinOptions(id,via)){
      if(o.kind!=='bridge'||o.reverse)continue
      const a=world.pointId(id,via),b=world.pointId(o.route,o.node)
      assert(world.edges.some(e=>e.a===a&&e.b===b&&e.labels.includes(o.label)),'missing cross-link '+o.label)
    }
  }
  const prior=arrangeChains(assembleChains(root,steps.slice(0,80)))
  const placed=arrangeChains(world,prior)
  const full=arrangeChains(world)
  assert.equal(Object.keys(full).length,world.points.length)
  assert.deepEqual(placed,full,'incrementally added branches shift after reload')
  stats.worldSites=world.points.length
  stats.worldEdges=world.edges.length
  assert.equal(chainPaths([]).size,0)
  assert.equal(chainPaths(['unknown']).size,0)
  for(const path of chainPaths(ids).values())assert.equal(path.length,0)
  console.log('Shortest path checks passed',stats)
}
