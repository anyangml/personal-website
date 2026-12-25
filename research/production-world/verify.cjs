// From research/production-world: node verify.cjs
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const ctx = vm.createContext({
  console, assert, AbortController,
  document: {createElement(tag) {
    assert.equal(tag, 'canvas')
    const canvas = {}
    canvas.getContext = () => new Proxy({
      canvas, createLinearGradient: () => ({addColorStop(){}})
    }, {get: (o, k) => o[k] || (() => {})})
    return canvas
  }}
})
for (const filename of ['vendor/three.min.js', 'farm.js','trade.js','tech.js','industries.js',
  'gb-detail.js','content.js','examples.js','network.js','landmarks-industry.js',
  'landmarks-social.js','sites-production.js','sites-services.js','world.js']) {
  vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,filename),'utf8'), ctx, {filename})
}
vm.runInContext('('+verify.toString()+')()', ctx, {filename:'checks.js'})
function verify(){
  const keys=Object.keys, entries=Object.entries, values=Object.values, T=THREE
  const scene=new T.Scene(), world=buildWorld(T,scene)
  const {sites,pickables,goods}=world
  const regionIds=divisions.map(([id])=>id)
  const codes=divisions.flatMap(row=>row[2].map(str=>str.slice(0,2)))
  const equalIds=(got,want,label)=>assert.deepEqual([...got].sort(),[...want].sort(),label)
  const near=(a,b,label)=>assert.ok(Math.abs(a-b)<1e-4,label+' ('+a+' vs '+b+')')
  assert.equal(regionIds.join(''),'ABCDEFGHIJKLMNOPQRST')
  assert.deepEqual(codes,Array.from({length:97},(_,i)=>String(i+1).padStart(2,'0')))
  equalIds(keys(regions),regionIds,'region coordinates')
  equalIds(keys(sites),regionIds,'initial section models')
  equalIds(keys(divisionCases),codes,'activity examples')
  equalIds(keys(industryNames),codes,'industry names')
  assert.equal(shortNames.length,97)
  assert.equal(keys(gbDetail).length,1855)
  const groups=keys(gbDetail).filter(c=>c.length===3)
  const subclasses=keys(gbDetail).filter(c=>c.length===4)
  equalIds(new Set(groups.map(c=>c.slice(0,2))),codes,'all GB divisions have groups')
  equalIds(new Set(subclasses.map(c=>c.slice(0,3))),groups,'all groups have classes')
  assert.equal(groups.length+subclasses.length,1855)
  for(const [id,name] of entries(gbDetail)){
    assert.match(id,/^\d{3,4}$/)
    assert(name.trim().length>0,id+' GB name')
  }
  for(const [sec,name,items] of divisions){
    assert.equal(regions[sec][4],name)
    assert(regions[sec].slice(0,2).every(Number.isFinite))
    for(const label of items){
      const id=label.slice(0,2)
      assert.equal(codeRegion[id],sec)
      assert.equal(industryNames[id],label.slice(3))
      assert(shortNames[+id-1].trim())
      const example=divisionCases[id]
      assert.equal(example.length,6,id+' missing case detail')
      assert(example.every(s=>s.trim().length>0))
      assert(example[0].startsWith(id) && example[0].length===4 && gbDetail[example[0]],id+' invalid subclass '+example[0])
    }
  }
  equalIds(keys(nodes),keys(gbPaths),'all story nodes have GB/T paths')
  for(const [id,[code,middle,sub]] of entries(gbPaths)){
    assert(codeRegion[code],id)
    assert(middle.startsWith(code) && sub.startsWith(middle.slice(0,3)),id+' path prefixes')
    for(const str of [middle,sub]){
      const pos=str.indexOf(' ')
      assert.equal(gbDetail[str.slice(0,pos)],str.slice(pos+1),id+' '+str)
    }
  }
  function connectedGraph(ids,pairs,name){
    const seen=new Set([ids[0]])
    for(let prev=0;prev!==seen.size;){
      prev=seen.size
      for(const [a,b] of pairs) if(seen.has(a)||seen.has(b)){seen.add(a);seen.add(b)}
    }
    equalIds(seen,ids,name+' connected as undirected network')
  }
  connectedGraph(codes,flows.map(f=>[f.from,f.to]),'division graph')
  connectedGraph(regionIds,flows.filter(f=>f.primary).map(f=>[f.a,f.b]),'world graph')
  const connected=new Set()
  for(const f of flows){
    assert(f.a && f.b && f.a===codeRegion[f.from] && f.b===codeRegion[f.to] && kindNames[f.kind], 'flow '+f.id)
    assert(f.label && f.why)
    connected.add(f.from);connected.add(f.to)
  }
  equalIds(connected,codes,'connected divisions')
  console.log('GB/T',regionIds.length,codes.length,groups.length,subclasses.length,'cases',keys(divisionCases).length,'flows',flows.length)
  equalIds(keys(routes),['milk','phone','cross','trade'],'stories')
  equalIds(new Set(values(routes).flatMap(r=>r.steps)),keys(nodes),'stories cover nodes')
  for(const [key,r] of entries(routes)){
    connectedGraph(r.steps,r.edges.map(e=>e.split(' ')),key)
    const ends=new Set()
    for(const id of r.steps){
      assert(nodes[id],id)
      for (const detail of [nodes[id],specials[key]?.[id]].filter(Boolean))
        for(const src of detail.slice(3))assert(sources[src],key+' '+id+' missing '+src)
    }
    for(const edge of r.edges){
      const ids=edge.split(' ')
      assert.equal(ids.length,2)
      for(const id of ids){assert(r.steps.includes(id),edge); ends.add(id)}
    }
    equalIds(ends,r.steps,key+' connected steps')
  }
  for(const [key,data] of entries(breakdowns)){
    assert(Math.abs(data.items.reduce((sum,v)=>sum+v[1],0)-(key==='milk'?5.0326:100))<1e-6,key+' breakdown')
    assert(sources[data.source])
  }
  const geom=new Map(), cached=new Map(), vec=()=>new T.Vector3()
  const stats={rays:0,hits:0,toggles:0,vertices:0}
  function checkModel(id){
    const loc=sites[id], m=loc.m, p=m.geometry.attributes.position
    assert(m.isMesh && m.visible && m.parent===scene && m.userData.id===id,id+' mesh')
    assert.equal(loc.id,id)
    assert([loc.x,loc.y,loc.z,loc.h,loc.a,loc.s].every(Number.isFinite),id+' pose')
    near(loc.x,m.position.x,id+' x');near(loc.y,m.position.y,id+' y');near(loc.z,m.position.z,id+' z')
    assert(loc.s>0)
    for(const axis of ['x','y','z'])near(m.scale[axis],loc.s,id+' scale '+axis)
    near(loc.h,loc.s*m.userData.height,id+' model label height')
    if(cached.has(id)){assert.equal(cached.get(id),m,id+' changed mesh');return}
    cached.set(id,m)
    assert(p.count>0 && p.count%3===0,id+' triangles')
    for(const name of ['position','normal','color']){
      const attr=m.geometry.attributes[name]
      assert.equal(attr.count,p.count,id+' '+name)
      assert(attr.array.every(Number.isFinite),id+' '+name+' invalid numbers')
    }
    m.geometry.computeBoundingBox()
    const box=m.geometry.boundingBox, size=box.getSize(vec())
    for(const [i,v] of size.toArray().entries()){
      assert(v>.01 && v<=[6.6,4.3,4.95][i]+1e-4,id+' dimensions '+size.toArray().join(','))
    }
    assert(box.min.y>=-1e-4 && box.max.y<=m.userData.height+1e-4,id+' height')
    stats.vertices+=p.count
    geom.set(id,size.toArray())
  }
  // Raycast using the same sloped camera projection as the map. Only a nearest hit counts.
  function checkPicking(target,id,portrait){
    const bounds=new T.Box3().setFromObject(target), center=bounds.getCenter(vec())
    const eye=portrait?new T.Vector3(-36,40,0):new T.Vector3(0,40,36)
    const camera=new T.OrthographicCamera(-5,5,5,-5,.1,130)
    camera.position.copy(center).add(eye);camera.lookAt(center);camera.updateMatrixWorld()
    const ray=new T.Raycaster(), s=bounds.getSize(vec())
    for (const i of [0,-1,1,-2,2]){
      for(const j of [0,-1,1,-2,2]){
        ray.setFromCamera({x:i*(portrait?s.z:s.x)*.032,y:j*(s.y+(portrait?s.x:s.z))*.021},camera)
        stats.rays++
        const hit=ray.intersectObjects(pickables,true)[0]
        if(hit && hit.object.userData.id===id && (!target.isMesh||hit.object===target)){stats.hits++;return}
      }
    }
    throw Error('No ray hit for '+id+' portrait='+portrait)
  }
  function checkState(section='',code='',story=null,portrait=false){
    const list=section?(code?[code]:story?.steps||codes.filter(c=>codeRegion[c]===section)):regionIds
    const active=world.show(section,code,story,portrait)
    stats.toggles++
    scene.updateMatrixWorld(true)
    equalIds(active,list,'active layer '+section+' '+code)
    if(section)assert.deepEqual(active,list)
    const wanted=new Set()
    for(const key of regionIds){
      const loc=sites[key]
      assert.equal(loc.m.visible,key!==section,key+' landmark visibility')
      near(loc.m.rotation.y,loc.a-(portrait?Math.PI/2:0),key+' orientation')
    }
    const plots=[]
    for(const id of list){
      checkModel(id)
      const loc=sites[id]
      wanted.add(loc.m)
      if(section){
        assert(loc.base.visible && loc.base.parent===scene && loc.base.userData.id===id,id+' base')
        wanted.add(loc.base)
        near(loc.base.position.x,loc.x,id+' base.x');near(loc.base.position.z,loc.z,id+' base.z')
        const b=new T.Box3().setFromObject(loc.base,true)
        const [x,z]=regions[section]
        assert(b.min.x>x-5.55 && b.max.x<x+5.55 && b.min.z>z-4.48 && b.max.z<z+4.48,id+' outside section '+JSON.stringify(b))
        for(const [other,box] of plots)assert(!box.intersectsBox(b),other+' and '+id+' plot overlap')
        plots.push([id,b])
      }
    }
    for(const [id,g] of entries(goods)){
      const shown=(code==='14' && id==='milk')||(code==='39' && id==='phone')
      assert.equal(g.visible,shown,id+' product visibility')
      if(shown){wanted.add(g);assert.equal(g.userData.id,id)}
    }
    assert.equal(pickables.length,wanted.size,'pickable count')
    assert.equal(new Set(pickables).size,wanted.size,'no duplicate targets')
    for(const t of pickables)assert(wanted.has(t)&&t.visible,t.userData.id+' stale pick target')
    for(const o of scene.children){
      const id=o.userData.id
      if(id&&!regionIds.includes(id))assert.equal(o.visible,wanted.has(o),id+' stale visibility')
    }
    for(const id of active)checkPicking(sites[id].m,id,portrait)
    for(const [id,g] of entries(goods))if(g.visible)checkPicking(g,id,portrait)
  }
  function cycle(portrait){
    checkState('','',null,portrait)
    for(const id of regionIds){
      checkState(id,'',null,portrait)
      for(const code of codes.filter(c=>codeRegion[c]===id))checkState(id,code,null,portrait)
      checkState(id,'',null,portrait)
    }
    for (const [key,r] of entries(routes)){
      const sec={milk:'A',phone:'C',cross:'C',trade:'G'}[key]
      checkState(sec,'',r,portrait)
      for(const id of r.steps)checkState(sec,id,r,portrait)
    }
    checkState('','',null,portrait)
  }
  cycle(false)
  const sceneSize=scene.children.length
  cycle(true)
  assert.equal(scene.children.length,sceneSize,'successive cycles should reuse scene children')
  equalIds(geom.keys(),[...regionIds,...codes,...keys(nodes)],'all models checked')
  const ranges=[0,1,2].map(i=>{
    const dims=[...geom.values()].map(d=>d[i])
    return [Math.min(...dims).toFixed(2),Math.max(...dims).toFixed(2)].join('–')
  })
  console.log('3D models',geom.size,'local x/y/z dimensions',ranges,'scene children',sceneSize)
  console.log('Stories',keys(routes).join(', '),'nodes',keys(nodes).length,stats)
  for(const edge of flows.filter(e=>e.a===e.b)){
    const pair=[edge.from,edge.to]
    const active=world.show(edge.a,'',null,false,pair)
    equalIds(active,pair,'within-section link')
    for(const id of pair)checkPicking(sites[id].m,id,false)
    world.show('','',null,false)
    assert.ok(pair.every(id=>!sites[id].m.visible))
  }
  console.log('All checks passed')
}
