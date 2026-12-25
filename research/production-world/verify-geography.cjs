// Run with node verify-geography.cjs. Add --counts for the distribution by GB division.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert,counts:process.argv.includes('--counts')})
for(const name of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components',
  'library-extra','library-data','joins','flow-types','expansion','paths','geography']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkGeography.toString()+')()',ctx,{filename:'geography-checks.js'})

function checkGeography(){
  const {places,byId,byDivision,bySector,at,center,representatives}=geography
  const steps=[...chainPaths(['milk']).values()].filter(path=>path.length).map(path=>path.at(-1))
  const world=assembleChains('milk',steps)
  assert.equal(world.routes.size,libraryItems.length)
  assert.equal(places.length,829)
  assert.equal(byId.size,places.length)
  assert.deepEqual(places.map(p=>p.id),world.points.map(p=>p.id))

  const sectors=divisions.map(([key])=>key),parents=new Map()
  for(const [key,,labels] of divisions)for(const label of labels)parents.set(label.slice(0,2),key)
  assert.equal(sectors.length,20)
  assert.equal(parents.size,97)
  function checkIndex(index,keys,field){
    assert.deepEqual([...index.keys()],[...keys,'life'])
    for(const [key,bucket] of index){
      const expected=places.filter(p=>p[field]===key)
      assert(bucket.length>0,'empty '+field+' '+key)
      assert.equal(bucket.length,expected.length,key)
      bucket.forEach((p,i)=>assert.equal(p,expected[i],key+' '+p.id))
    }
  }
  checkIndex(byDivision,parents.keys(),'division')
  checkIndex(bySector,sectors,'sector')

  const seen=new Set()
  for(const p of places){
    assert.equal(byId.get(p.id),p)
    const f=facilities[p.id]
    assert.deepEqual([p.code,p.name,p.model],[f.code,f.name,f.model],p.id)
    if(p.code){
      assert.match(p.code,/^\d{2}(\d{2})?$/,p.id)
      if(p.code.length===4)assert(gbDetail[p.code],p.id+' invalid subclass')
      assert.equal(p.division,p.code.slice(0,2))
      assert(parents.has(p.division),p.id+' invalid division')
      assert.equal(p.sector,parents.get(p.division))
    }else{
      assert.equal(p.code,'')
      assert.match(p.name,/家庭|住户|消费者|居民/)
      assert.equal(p.division,'life')
      assert.equal(p.sector,'life')
      assert.equal(p.products.length,0)
    }
    assert.deepEqual(p.sites,world.members.get(p.id))
    assert(p.sites.length,p.id+' has no journey')
    for(const {route,node} of p.sites){
      const pair=route+'/'+node
      assert(!seen.has(pair),'duplicate '+pair)
      seen.add(pair)
      assert.equal(at(route,node),p,pair)
      assert.equal(p.code,facilities[node].code,pair)
    }
    const routes=representatives(p)
    assert.equal(routes.length,new Set(routes).size)
    assert.deepEqual(new Set(routes),new Set(p.sites.map(s=>s.route)),p.id)
    assert.deepEqual(routes.slice(0,p.products.length),p.products,p.id)
    assert.deepEqual(p.products,libraryItems.filter(item=>center(item.id)===p).map(item=>item.id),p.id)
  }
  assert.equal(seen.size,1204)
  for(const {id,diagram,code} of libraryItems){
    for(const {id:node} of diagram.points){
      assert(seen.delete(id+'/'+node),'missing '+id+'/'+node)
      assert.equal(at(id,node).id,world.pointId(id,node))
    }
    const local=assembleChains(id,[])
    const {a}=traceSites(local,id,id)
    assert.equal(center(id),at(id,a),id+' center differs from trace')
    assert.equal(center(id).code,code,id)
  }
  assert.equal(seen.size,0,'extra site records')
  assert.notEqual(at('car','battery'),at('phone','battery'))
  assert.equal(at('cross','dairy'),center('milk'))
  assert.equal(at('milk','customer'),undefined)
  assert.equal(center('unknown'),undefined)
  const stats={routes:libraryItems.length,centers:places.filter(p=>p.products.length).length,
    places:places.length,records:places.reduce((n,p)=>n+p.sites.length,0),
    subclasses:places.filter(p=>p.code.length===4).length,
    divisionOnly:places.filter(p=>p.code.length===2).length,life:byDivision.get('life').length}
  assert.equal(stats.centers,249)
  assert.equal(stats.divisionOnly,14)
  assert.equal(stats.life,50)
  if(counts)for(const [key,,labels] of divisions){
    const sizes=labels.map(label=>label.slice(0,2)).map(d=>d+'='+byDivision.get(d).length)
    console.log(key+' ('+bySector.get(key).length+')',sizes.join(' '))
  }
  console.log('Geography checks passed',stats)
}
