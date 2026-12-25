// Run with node verify-products.cjs. These checks don't need a DOM or a renderer.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const ctx = vm.createContext({console, assert, URL})
for (const filename of ['industries.js', 'gb-detail.js', 'examples.js', 'content.js',
                        'products.js', 'product-art.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+verifyProducts.toString()+')()',ctx,{filename:'product-checks.js'})

function verifyProducts() {
  const text = (s,where) => assert(typeof s==='string' && s.trim().length>0,where+' missing text')
  const keys = Object.keys
  const sameIds = (a,b,where) => assert.deepEqual([...a].sort(),[...b].sort(),where)
  const divisionsGB = new Set(divisions.flatMap(row=>row[2].map(item=>item.slice(0,2))))
  const used = new Set(), icons = new Set(), goodsCodes = new Map()
  const stats = {goods:0, cash:0, points:0, arrows:0}

  function references(refs,where) {
    assert(Array.isArray(refs),where+' citations')
    for(const key of refs) {
      assert(Object.hasOwn(sources,key),where+' unknown source '+key)
      const [title,url] = sources[key]
      text(title,where+' source '+key)
      assert.match(new URL(url).protocol,/^https?:$/,where+' source URL '+key)
    }
  }
  for(const [id,f] of Object.entries(facilities)) {
    for(const field of ['name','model','notes']) text(f[field],id+' '+field)
    if(f.sub!==undefined) text(f.sub,id+' subtitle')
    references(f.citations,id)
    const {code} = f
    if(code==='') {
      assert(/家庭|住户|消费者|居民/.test(f.name),id+' missing industry code outside household consumption')
      continue
    }
    assert(typeof code==='string' && /^\d{2}(\d{2})?$/.test(code),id+' expected a division or subclass')
    assert(divisionsGB.has(code.slice(0,2)),id+' unknown division '+code)
    if(code.length===4) {
      text(gbDetail[code.slice(0,3)],id+' GB group '+code.slice(0,3))
      text(gbDetail[code],id+' GB subclass '+code)
    }
    if(Object.hasOwn(gbPaths,id)) assert.equal(code,gbPaths[id][2].split(' ')[0],id+' GB path')
  }

  function checkGraph(id,cash) {
    // A settlement can have different counterparties from the physical route.
    const p = products[id], data = cash && p.settlement || p
    const {main,sides} = data, labels = cash ? data.fees : data.goods
    const where = id+(cash?' payments':' deliveries')
    assert(Array.isArray(main) && main.length>1 && Array.isArray(sides),where+' route')
    assert(Array.isArray(labels) && labels.length===main.length-1,where+' main labels')
    const expected = new Map(), links = new Map()
    function point(key,i,lane,offset) {
      assert(Object.hasOwn(facilities,key),where+' unknown facility '+key)
      assert(!expected.has(key),where+' duplicate point '+key)
      assert(Number.isInteger(i) && i>=0 && i<main.length,where+' invalid index '+key)
      assert(Number.isFinite(offset),where+' offset '+key)
      expected.set(key,{i,lane,offset})
    }
    function link(from,to,label,role) {
      text(label,where+' '+from+' → '+to)
      text(role,where+' role '+from+' → '+to)
      const pair = cash ? [to,from] : [from,to]
      links.set(JSON.stringify(pair),{label,role})
    }
    main.forEach((key,i)=>{
      point(key,i,0,0)
      if(i) link(main[i-1],key,labels[i-1],'main')
    })
    for(const [key,i,lane,label,fee,offset,role='input'] of sides) {
      assert(lane===-1 || lane===1,where+' side lane '+key)
      point(key,i,lane,offset)
      const [from,to] = role==='out' ? [main[i],key] : [key,main[i]]
      link(from,to,cash?fee:label,role)
    }
    const graph = graphFor(id,cash)
    assert.deepEqual(graph.main,main,where+' spine order')
    sameIds(graph.points.map(pt=>pt.id),expected.keys(),where+' point IDs')
    const neighbors = new Map()
    for(const {id:key,i,lane,offset} of graph.points) {
      assert.deepEqual({i,lane,offset},expected.get(key),where+' position '+key)
      neighbors.set(key,[])
      used.add(key)
    }
    for(const {a,b,label,role} of graph.edges) {
      const key = JSON.stringify([a,b])
      assert(a!==b && neighbors.has(a) && neighbors.has(b),where+' invalid endpoints '+key)
      assert.deepEqual({label,role},links.get(key),where+' unexpected arrow '+key)
      links.delete(key)
      neighbors.get(a).push(b)
      neighbors.get(b).push(a)
    }
    assert.equal(links.size,0,where+' missing arrows '+[...links.keys()].join(', '))
    const seen = new Set([main[0]])
    for(const key of seen) for(const next of neighbors.get(key)) seen.add(next)
    sameIds(seen,expected.keys(),where+' disconnected graph')
    if(!cash) {
      assert(seen.has(p.cut),where+' unavailable disruption target '+p.cut)
      goodsCodes.set(id,[...seen].map(key=>facilities[key].code).filter(Boolean))
    }
    stats[cash?'cash':'goods']++
    stats.points+=graph.points.length
    stats.arrows+=graph.edges.length
  }

  sameIds(keys(products),keys(productNames),'product name index')
  assert(staples.length && new Set(staples).size===staples.length,'missing or duplicate product tabs')
  for(const id of staples) assert(Object.hasOwn(products,id),'unknown tab '+id)
  for(const [id,p] of Object.entries(products)) {
    text(productNames[id],id+' tab')
    text(p.title,id+' title')
    text(p.question,id+' question')
    references(p.citations??[],id)
    checkGraph(id,false)
    if(staples.includes(id) || p.settlement || p.fees) {
      text(p.contract,id+' payment assumptions')
      checkGraph(id,true)
    }
    const svg = productArt(id,37)
    assert.match(svg,/^<svg\b[^>]*>[\s\S]+<\/svg>$/,id+' missing icon')
    assert.match(svg,/\bviewBox="[^"]+"/,id+' viewBox')
    for(const dim of ['width','height']) assert(svg.includes(dim+'="37"'),id+' icon '+dim)
    assert.match(svg,/<(?:path|circle|ellipse|rect|polygon)\b/,id+' empty icon')
    assert.doesNotMatch(svg,/undefined|NaN|Infinity/,id+' invalid SVG data')
    assert(!icons.has(svg),id+' reused product icon')
    icons.add(svg)
  }
  for(const code of [...divisionsGB,...keys(gbDetail)]) {
    const expected = staples.filter(id=>goodsCodes.get(id).some(c=>c.startsWith(code)))
    sameIds(productMatches(code),expected,'industry to product index '+code)
  }
  const unused = keys(facilities).filter(id=>!used.has(id))
  if(unused.length) console.warn('Unreferenced facilities:',unused.join(', '))
  console.log('Product checks passed', {...stats, facilities:used.size, icons:icons.size})
}
