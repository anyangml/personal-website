// Run with node verify-library.cjs. Load the full data layer without rendering.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const ctx = vm.createContext({console,assert})
for (const name of ['industries','gb-detail','content','network','examples','products',
                    'library-materials','library-industry','library-services','library-components','library-extra','library-data']) {
  const filename = name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkLibrary.toString()+')()',ctx,{filename:'library-checks.js'})

function checkLibrary() {
  const text = (s,where) => assert(typeof s==='string' && s.trim(),where+' missing text')
  const sameIds = (a,b,where) => assert.deepEqual([...a].sort(),[...b].sort(),where)
  const sections = divisions.map(([key])=>key)
  const parents = new Map()
  for(const [section,,labels] of divisions) {
    for(const label of labels) parents.set(label.slice(0,2),section)
  }
  assert.equal(sections.join(''),'ABCDEFGHIJKLMNOPQRST')
  sameIds(parents.keys(),Array.from({length:97},(_,i)=>String(i+1).padStart(2,'0')),'GB divisions')
  function lineage(code,where) {
    assert(typeof code==='string' && /^\d{2}(\d{2})?$/.test(code),where+' invalid code '+code)
    const div = code.slice(0,2), section = parents.get(div)
    assert(section && section===codeRegion[div],where+' division '+div)
    if(code.length===2) return [section,div]
    const group = code.slice(0,3)
    text(gbDetail[group],where+' GB group '+group)
    text(gbDetail[code],where+' GB subclass '+code)
    return [section,div,group,code]
  }

  const counts = {routes:libraryItems.length, points:0, arrows:0}
  function checkGraph(item) {
    const {id,code,diagram} = item
    const route = products[id]
    text(route.title,id+' title')
    text(route.question,id+' question')
    assert.deepEqual(diagram,graphFor(id),id+' saved diagram differs from active route')
    const {main,points,edges} = diagram
    assert(main.length>1 && new Set(main).size===main.length,id+' invalid spine')
    assert.equal(route.goods.length,main.length-1,id+' spine labels')
    const seen = new Map()
    for(const point of points) {
      const {id:key,i,lane,offset} = point
      const where = id+' node '+key
      assert(!seen.has(key) && Object.hasOwn(facilities,key),where+' duplicate or unknown')
      assert(Number.isInteger(i) && i>=0 && i<main.length,where+' spine index')
      assert([-1,0,1].includes(lane) && Number.isFinite(offset),where+' invalid position')
      if(!lane) assert.equal(main[i],key,where+' wrong spine position')
      const f = facilities[key]
      text(f.name,where+' name')
      text(f.notes,where+' description')
      if(f.code==='') assert.match(f.name,/家庭|住户|消费者|居民/,where+' missing industry outside household')
      else lineage(f.code,where)
      seen.set(key,[])
    }
    assert(points.some(pt=>facilities[pt.id].code===code),id+' missing primary activity '+code)
    assert(seen.has(route.cut),id+' disruption target '+route.cut)
    sameIds(seen.keys(),[...main,...route.sides.map(row=>row[0])],id+' point IDs')
    const arrows = new Map()
    for(const {a,b,label,role} of edges) {
      const pair = JSON.stringify([a,b])
      assert(a!==b && seen.has(a) && seen.has(b),id+' invalid edge '+pair)
      assert(!arrows.has(pair),id+' duplicate edge '+pair)
      text(label,id+' label '+pair)
      text(role,id+' role '+pair)
      arrows.set(pair,{label,role})
      seen.get(a).push(b)
      seen.get(b).push(a)
    }
    const reached = new Set([main[0]])
    for(const key of reached) for(const next of seen.get(key)) reached.add(next)
    sameIds(reached,seen.keys(),id+' disconnected graph')
    const take = (a,b,label,role) => {
      const pair = JSON.stringify([a,b])
      assert.deepEqual(arrows.get(pair),{label,role},id+' invalid delivery '+pair)
      arrows.delete(pair)
    }
    main.slice(1).forEach((key,i)=>take(main[i],key,route.goods[i],'main'))
    for(const [key,i,lane,label,,offset,role='input'] of route.sides) {
      assert(lane===-1 || lane===1,id+' invalid branch '+key)
      assert.deepEqual(points.find(pt=>pt.id===key),{id:key,i,lane,offset},id+' branch '+key)
      if(role==='out') take(main[i],key,label,role)
      else take(key,main[i],label,role)
    }
    assert.equal(arrows.size,0,id+' extra edges')
    counts.points+=points.length
    counts.arrows+=edges.length
  }

  // Keep separate entries for products that share the same four-digit activity.
  const rows = [...materialEntries,...industryEntries,...serviceEntries,...componentEntries,...extraEntries]
  const expected = new Map([['',[]]])
  const raw = new Map()
  for(const row of rows) {
    const [code,name] = row, key = JSON.stringify([code,name])
    assert(row.length===8 || row.length===9,key+' invalid field count')
    assert(!raw.has(key),key+' duplicate overview')
    for(const i of [3,5,6,8]) if(i<row.length) {
      const parts = row[i].split(':')
      assert.equal(parts.length,3,key+' malformed delivery '+row[i])
      parts.forEach(s=>text(s,key+' field '+i))
      if(parts[0]==='-') assert(i===5 || i===8,key+' household as supplier')
      else lineage(parts[0],key+' field '+i)
    }
    raw.set(key,row)
  }
  assert.equal(libraryItems.length,focusProducts.length+rows.length,'merged library size')
  const routeIds = libraryItems.map(item=>item.id)
  sameIds(routeIds,libraryByRoute.keys(),'route index')
  sameIds(routeIds,Object.keys(products),'all routes available')
  sameIds(routeIds,Object.keys(productNames),'all routes named')
  for(const item of libraryItems) {
    const {id,code,name,aliases,line,level,diagram} = item
    text(id,'library ID')
    text(name,id+' name')
    text(aliases,id+' aliases')
    text(productNames[id],id+' route name')
    assert.equal(libraryByRoute.get(id),item,id+' route points at another item')
    assert.equal(code.length,4,id+' primary activity must be a subclass')
    assert.deepEqual(line,lineage(code,id),id+' classification path')
    checkGraph(item)
    if(level==='overview') {
      const key = JSON.stringify([code,name]), row = raw.get(key)
      assert(row && products[id].basic,id+' missing overview '+key)
      raw.delete(key)
      const center = facilities[diagram.main[1]]
      assert.equal(center.code,code,id+' wrong center activity')
      assert.equal(center.name,row[4],id+' wrong center name')
      assert.equal(aliases,row[2],id+' aliases')
      assert.equal(products[id].question,row[7],id+' explanation')
      // Verify the original records survive parsing, including optional destinations.
      const deliveries = diagram.edges.map(({a,b,label})=>{
        const out = a===diagram.main[1]
        assert(out || b===diagram.main[1],id+' delivery bypasses center')
        const f = facilities[out?b:a]
        return (out?'out ':'in ')+[f.code||'-',f.name,label].join(':')
      })
      const wanted = ['in '+row[3],'out '+row[5],'in '+row[6]]
      if(row.length===9) wanted.push('out '+row[8])
      sameIds(deliveries,wanted,id+' source deliveries')
    } else {
      assert.deepEqual(focusProducts.find(row=>row[0]===id),[id,code,name,aliases],id+' focus entry')
      assert.equal(level,staples.includes(id)?'detail':'topic',id+' route type')
    }
    for(const parent of ['',...line]) {
      if(!expected.has(parent)) expected.set(parent,[])
      expected.get(parent).push(id)
    }
  }
  assert.equal(raw.size,0,'unindexed overviews')
  for(const key of [...sections,...parents.keys()]) {
    assert(examplesByCode(key).length>0,key+' has no supply chain')
  }
  sameIds(byActivity.keys(),expected.keys(),'indexed GB levels')
  for(const [key,ids] of expected) {
    const items = examplesByCode(key)
    sameIds(items.map(item=>item.id),ids,key+' incomplete category index')
    for(const item of items) assert.equal(libraryByRoute.get(item.id),item,key+' stale route '+item.id)
  }
  console.log('Library checks passed', {sections:sections.length, divisions:parents.size,
    groups:new Set(libraryItems.map(item=>item.line[2])).size, subclasses:new Set(libraryItems.map(item=>item.code)).size, overviews:rows.length,...counts})
}

// Use the same activity tree and phonetics as the browser, without WebGL.
vm.runInContext('const $=()=>({addEventListener(){}})',ctx)
for(const name of ['catalog','phonetics','library-search','library-thumbs']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkSearch.toString()+')()',ctx,{filename:'library-search-checks.js'})
function checkSearch(){
  const tests={
    '牛奶':'milk','牛奶的供应链':'milk','niu nai':'milk','niunai':'milk','niuani':'milk',
    '手机':'phone','苹果手机':'phone','shouji':'phone','鲜奶':'milk','芯片':'gb3973',
    'xinpian':'gb3973','芯片设计':'gb6520','咖非':'gb6232','咖飞':'gb6232',
    '咖啡':'gb6232','刹车盘':'gb3670','车胎':'gb2911','智能 手机':'phone',
    '3973':'gb3973','３９７３':'gb3973','笔记本电脑':'gb3911','芯片的上游':'gb3973','IC':'gb3973'
  }
  for(const [q,expected] of Object.entries(tests)){
    assert.equal(searchLibrary(q)[0]?.id,expected,q)
  }
  assert.equal(searchLibrary('仿生机器人XYZ123').length,0)
  const parts=searchLibrary('汽车零件').map(r=>r.name)
  for(const n of ['汽车轮胎','汽车座椅','汽车制动盘','汽车发动机'])assert(parts.includes(n),'missing '+n)
  for(const n of ['汽油','柴油'])assert(!parts.includes(n),'unrelated '+n)
  for(const key of byActivity.keys()) {
    assert.deepEqual(searchLibrary(key).map(r=>r.id).sort(),examplesByCode(key).map(r=>r.id).sort(),'Code '+key)
  }
  for(const row of libraryItems){
    assert.equal(searchLibrary(row.name)[0]?.id,row.id,'Direct search '+row.name)
    assert.equal(byCode.get(row.code).name,gbDetail[row.code])
    assert.deepEqual(trail(row.code),row.line)
    for(const {id} of row.diagram.points){
      const model=facilities[id].model
      assert(miniatures[model]?.startsWith('data:image/png;base64,'),'No preview for '+id+' ('+model+')')
    }
  }
  console.log('Verified all indexed codes, product names, model keys and common searches')
}
