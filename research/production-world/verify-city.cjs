// Run with node verify-city.cjs. Use Three.js projections and raycasts without a WebGL context.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const ctx=vm.createContext({
  console,assert,AbortController,
  geometryBytes:array=>Buffer.from(array.buffer,array.byteOffset,array.byteLength).toString('base64'),
  document:{createElement(tag){
    assert.equal(tag,'canvas')
    const canvas={}
    canvas.getContext=()=>new Proxy({canvas,createLinearGradient:()=>({addColorStop(){}})},
      {get:(obj,key)=>obj[key]||(()=>{})})
    return canvas
  }}
})
for(const name of ['vendor/three.min','farm','tech','trade','industries','gb-detail','content',
  'network','examples','landmarks-industry','landmarks-social','sites-production','sites-services',
  'products','product-art','food-models','chain-models','world','library-materials','library-industry',
  'library-services','library-components','library-extra','library-data','joins','flow-types',
  'expansion','paths','geography','site-plan','retail-plan','retail-art','dairy-works','workshop-art','industry-icons','retail-icons','library-thumbs','shop-view','city-plan','site-book','site-context','site-art','art-machines','art-rural','art-shops','art-process','art-services','art-public','art-transit','site-view','plot-art','city-meshes']){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkCity.toString()+')()',ctx,{filename:'city-checks.js'})

function checkCity(){
  const {sectors,blocks,lots,point,center}=cityPlan
  const near=(a,b,label)=>assert(Math.abs(a-b)<1e-5,label+' ('+a+' vs '+b+')')
  const inside=(a,b)=>Math.abs(a.x-b.x)+a.w/2<=b.w/2+1e-5&&Math.abs(a.z-b.z)+a.d/2<=b.d/2+1e-5
  assert.equal(sectors.size,21)
  assert.equal(blocks.size,98)
  assert.equal(cityPlan.byPlace.size,829)
  assert.equal(lots.size,535)
  const dairy=siteBook.get('dairy')
  assert.equal(dairy.lot.places.length,4)
  assert.equal(dairy.lines.length,5)
  assert.deepEqual(dairy.lines.find(l=>l.id==='yogurt').outs.map(r=>siteBook.get(r.peer).name).sort(),['便利店','社区超市'].sort())
  assert.deepEqual(dairy.lines.find(l=>l.id==='cheese').outs.map(r=>siteBook.get(r.peer).name).sort(),['披萨餐厅','社区超市'].sort())
  for(const side of ['inward','outward']){
    const ids=[...siteBook.values()].flatMap(r=>r[side].map(e=>e.index))
    assert.equal(new Set(ids).size,912)
    assert.equal(ids.length,912)
  }
  for(const [id,rec] of siteBook){
    assert(lots.has(id)&&rec.lines.length&&rec.all.routes.length)
    assert(miniatures[siteKey(rec.lot)],rec.name)
    for(const g of [rec.all,...rec.lines]){
      assert(g.routes.includes(g.selected)&&g.routes.every(r=>libraryByRoute.has(r)))
      for(const row of [...g.ins,...g.outs])assert(row.peer!==id&&siteBook.has(row.peer))
    }
  }
  const cards=new Set(libraryItems.map(item=>itemArt(item.id,54)))
  assert.equal(cards.size,libraryItems.length,'Repeated product card image')
  assert.equal(new Set(Object.keys(divisionCases).map(k=>miniatures[k])).size,97,'Repeated industry model')
  const pictures=new Set([...lots.values()].map(l=>miniatures[siteKey(l)]))
  assert.equal(pictures.size,lots.size,'Shared thumbnail between distinct addresses')
  const retail=blocks.get('52').lots,market=retail.find(l=>l.store.main)
  assert.equal(retail.length,37)
  assert.equal(market.places.length,24)
  assert.equal(market.store.routes.length,27)
  const goods=market.store.groups.filter(g=>g.key!=='support').flatMap(g=>g.order)
  assert.equal(goods.length,22)
  assert(goods.every(r=>retailIcon(r).startsWith('<svg')))
  assert.equal(market.place.id,'market')
  assert.equal(market,point('milk','market'))
  assert.equal(market,point('rice','market'))
  for(const lot of retail){
    assert(miniatures[lot.model]?.startsWith('data:image/png;base64,'),lot.model+' retail model thumbnail')
    const records=lot.places.flatMap(p=>p.sites)
    assert.deepEqual(new Set(lot.store.routes),new Set(records.map(r=>r.route)))
    assert.equal(lot.store.routes.length,new Set(lot.store.routes).size)
    assert.equal(new Set(lot.places.map(p=>p.code)).size,1)
    for(const r of lot.store.routes)assert(retailPlan.name(r))
  }
  // Presentation groups do not collapse either of two delivery channels.
  for(const item of libraryItems){
    const lots=item.diagram.points.map(p=>point(item.id,p.id))
    if(item.id==='gb0311'){
      // Separate raw-milk deliveries to two lines of the dairy.
      assert.equal(lots[2],dairy.lot)
      assert.equal(lots[4],dairy.lot)
      assert.notEqual(geography.at(item.id,item.diagram.points[2].id),geography.at(item.id,item.diagram.points[4].id))
    }else assert.equal(new Set(lots).size,lots.length,item.id+' merged distinct stops')
  }
  const yogurt=retail.filter(l=>l.store.routes.includes('gb1441'))
  assert.deepEqual(yogurt.map(l=>l.store.name).sort(),['便利店','社区超市'].sort())
  // Check every shelf with a lightweight DOM, including the actual preview
  // of the incoming (or outgoing) handoff for each route.
  const dom=new Map()
  const fake=id=>{
    if(!dom.has(id))dom.set(id,{querySelectorAll:()=>[],querySelector:()=>null,classList:{toggle(){}},setAttribute(){}})
    return dom.get(id)
  }
  Object.assign(globalThis,{$:fake,page:'shop',icon:()=>'',visits:{update(){}}})
  let stocked=0
  for(const {store} of retail)for(const group of store.groups)for(const route of group.order){
    shopView.restore({id:store.id,aisle:group.key,preview:route})
    shopView.panel()
    assert(fake('article').innerHTML.includes('data-shop-route="'+route+'"'))
    const html=fake('shopPreview').innerHTML
    assert(html.includes('data-shop-route="'+route+'"')&&html.includes(store.name)&&!html.includes('undefined'))
    stocked++
  }
  assert.equal(stocked,geography.byDivision.get('52').reduce((s,p)=>s+p.sites.length,0))
  // Exercise each site and each selection. Walk every precise handoff in
  // both directions, including deliveries grouped under a single label.
  let menus=0,examples=0,steps=0
  const styles=Object.fromEntries(['goods','service','payment','equipment'].map(k=>[k,{symbol:k,color:k}]))
  Object.assign(globalThis,{page:'site',visits:{update(){},before(){}},go(){},flowStyles:styles,
    menuButton:()=>'',compact:c=>c,abbrev:k=>k,itemName:c=>{assert(gbDetail[c]||c.length===2,c);return c}})
  for(const [id,rec] of siteBook){
    for(const side of ['ins','outs']){
      if(!rec.all[side].length&&rec.lot.key!=='life'&&!rec.lot.store){
        assert(siteView.example(rec,side==='ins'),id+' missing context')
        examples++
      }
    }
    for(const l of [rec.all,...rec.lines]){
      siteView.restore({id,choice:l.id})
      siteView.panel()
      menus++
      const content=fake('article').innerHTML.replace(/data:image[^"']+/g,'')
      assert(!content.includes('undefined')&&!content.includes('NaN'),id+'/'+l.id)
      for(const row of [...l.ins,...l.outs])assert(content.includes('data-site-link="'+row.index+'"'))
      assert.equal(siteView.line(),l)
      assert.equal(siteView.network().length,1+new Set([...l.ins,...l.outs].map(r=>r.peer)).size)
    }
    for(const row of [...rec.inward,...rec.outward]){
      siteView.restore({id})
      siteView.press({siteLink:String(row.index)})
      assert.equal(siteView.current().id,row.peer)
      const l=siteView.displayed()
      assert([...l.ins,...l.outs].some(siteView.matches),id+' lost arrival '+row.index)
      steps++
    }
  }
  for(const [id,rec] of siteBook)for(const side of ['ins','outs']){
    siteView.restore({id})
    const cards=siteView.signs(rec.all[side])
    assert.equal(cards.reduce((n,r)=>n+r.labels.length,0),rec.all[side].length)
    for(const card of cards){
      if(card.labels.length<2)continue
      siteView.restore({id})
      siteView.press({siteLink:card.index})
      const l=siteView.displayed()
      assert.equal(siteView.current().id,card.peer)
      assert.equal([...l.ins,...l.outs].filter(siteView.matches).length,card.labels.length)
      siteView.panel()
      for(const label of card.labels)assert(fake('article').innerHTML.includes(label))
    }
  }
  assert.equal(examples,220)
  assert.equal(steps,1824)
  assert.equal(dairy.lines.find(l=>l.id==='cream').ins.length,1)
  assert.equal(new Set(dairy.all.outs.slice(0,5).map(o=>o.product)).size,5)
  // Adjoining streets may touch. No two rectangles at one level may share area.
  for(const layer of [sectors,blocks,lots]){
    const rects=[...layer]
    for(const [i,[id,a]] of rects.entries()){
      assert([a.x,a.z,a.w,a.d].every(Number.isFinite)&&a.w>0&&a.d>0,id+' bounds')
      for(let j=0;j<i;j++){
        const [other,b]=rects[j]
        if(Math.abs(a.x-b.x)<(a.w+b.w)/2-1e-6&&Math.abs(a.z-b.z)<(a.d+b.d)/2-1e-6)
          assert.fail(id+' overlaps '+other)
      }
    }
  }
  for(const [key,s] of sectors){
    if(key!=='life')assert.deepEqual([s.x,s.z],regions[key].slice(0,2),key+' landmark')
    for(const b of s.blocks){
      assert.equal(b.key,key)
      assert.equal(blocks.get(b.code),b)
      assert(inside(b,s),b.code+' outside sector')
    }
  }
  for(const [code,b] of blocks){
    assert(sectors.get(b.key).blocks.includes(b))
    assert.equal(b.lots.reduce((n,l)=>n+l.places.length,0),geography.byDivision.get(code).length,code)
    for(const lot of b.lots){
      assert.equal(lots.get(lot.place.id),lot)
      assert.equal(lot.code,code)
      assert.equal(lot.key,b.key)
      assert(inside(lot,b),lot.place.id+' outside block')
    }
  }
  // Reordering the input or looking up a different journey must not relocate a site.
  const reversed=index=>new Map([...index].reverse().map(([id,rows])=>[id,rows.slice().reverse()]))
  const again=planCity({...geography,byDivision:reversed(geography.byDivision),bySector:reversed(geography.bySector)},regions)
  for(const place of geography.places){
    const lot=cityPlan.byPlace.get(place.id)
    assert(lot.places.includes(place))
    assert.equal(lot.code,place.division)
    assert.equal(lot.key,place.sector)
    assert.deepEqual(lot,again.byPlace.get(place.id),place.id+' changed lot')
    for(const {route,node} of place.sites)assert.equal(point(route,node),lot,route+'/'+node)
    for(const route of place.products)assert.equal(center(route),lot,route)
  }
  const T=THREE,scene=new T.Scene(),world=buildWorld(T,scene)
  const meshes=buildCityMeshes(T,scene,world,cityPlan)
  const camera=new T.OrthographicCamera(-34,34,20,-20,1,205),ray=new T.Raycaster()
  const hot={sectors:new Set(),blocks:new Set(),lots:new Set()}
  function project(x,y,z){
    const p=new T.Vector3(x,y,z).project(camera)
    return {x:(1+p.x)*W/2,y:(1-p.y)*H/2}
  }
  Object.assign(globalThis,{project,W:1280,H:800,motion:{},portrait:false,renderer:{shadowMap:{}}})
  function view(s,span,product=false){
    const pitch=portrait?.98:.83,yaw=portrait?-Math.PI/2:0
    const width=span/Math.max(1,H/W*.85),h=width*H/W,c=96*Math.cos(pitch)
    motion.width=width
    Object.assign(camera,{left:-width/2,right:width/2,top:h/2,bottom:-h/2})
    camera.position.set(s.x+c*Math.sin(yaw),.14+96*Math.sin(pitch),s.z+c*Math.cos(yaw))
    camera.lookAt(s.x,.14,s.z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    meshes.render({span,product,hot,quiet:()=>false})
    scene.updateMatrixWorld(true)
  }

  const geometries=new Set()
  function inspectScene(previous){
    const objects=new Map(),shapes=new Map()
    scene.traverse(m=>{
      const hit=m.userData.hit
      if(!hit||hit.kind==='sector')return
      const {id,kind}=hit
      const lot=kind==='lot',s=(lot?lots:blocks).get(id)
      const model=m.userData.height!==undefined
      const key=kind+'/'+id+(model?'/model':'/ground')
      assert(m.isMesh&&s,key+' missing placement')
      assert(!objects.has(key),key+' duplicate')
      objects.set(key,m)
      if(previous)assert.equal(m,previous.get(key),key+' replaced')
      near(m.position.x,s.x,key+' x')
      near(m.position.z,s.z,key+' z')
      if(model){
        if(lot){
          const data=geometryBytes(m.geometry.attributes.position.array)
          assert(!shapes.has(data),id+' repeats the exact geometry of '+shapes.get(data))
          shapes.set(data,id)
        }
        assert.equal(m.userData.id,lot?siteKey(s):s.code,key+' wrong model')
        assert(Number.isFinite(m.userData.height)&&m.userData.height>0,key+' height')
      }
      if(!geometries.has(m.geometry)){
        const attrs=m.geometry.attributes,n=attrs.position.count
        assert(n>0&&n%3===0,key+' triangles')
        for(const attr of [attrs.position,attrs.normal,attrs.color]){
          assert.equal(attr.count,n,key)
          assert(attr.array.every(Number.isFinite),key+' invalid vertex')
        }
        geometries.add(m.geometry)
      }
      const box=new T.Box3().setFromObject(m)
      const size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
      assert(size.toArray().every(v=>Number.isFinite(v)&&v>0),key+' empty mesh')
      assert(inside({x:mid.x,z:mid.z,w:size.x,d:size.z},s),key+' outside footprint')
      if(!model){
        near(size.x,s.w,key+' width')
        near(size.z,s.d,key+' depth')
      }
    })
    // The life area displays households directly, without a GB district symbol.
    assert.equal(objects.size,2*(lots.size+blocks.size-1))
    for(const [kind,layer] of [['block',blocks],['lot',lots]])for(const id of layer.keys()){
      if(id==='life')continue
      for(const part of ['model','ground'])assert(objects.has(kind+'/'+id+'/'+part))
    }
    return objects
  }
  let rays=0,previous
  function aim(kind,id,s){
    const p=project(s.x,.144,s.z)
    assert(p.x>0&&p.x<W&&p.y>0&&p.y<H,id+' outside viewport')
    ray.setFromCamera({x:p.x*2/W-1,y:1-p.y*2/H},camera)
    assert.deepEqual(meshes.pick(ray),{kind,id},kind+'/'+id+' unreachable, portrait='+portrait)
    rays++
  }
  for(const [w,h] of [[1280,800],[390,844]]){
    W=w;H=h;portrait=w<h
    view({x:0,z:1.4},100)
    for(const [id,lot] of lots){
      const p=project(lot.x,.14,lot.z)
      assert(p.x>0&&p.x<W&&p.y>0&&p.y<H,id+' invalid overview projection')
    }
    for(const [id,b] of blocks){
      if(id==='life')continue
      view(b,16)
      aim('block',id,b)
    }
    // Enter all blocks at close range to exercise lazy creation, then repeat
    // with the product tint and portrait camera, reusing every ground and model.
    for(const [id,lot] of lots){
      view(lot,2.85,portrait)
      const height=meshes.height(lot)
      assert(Number.isFinite(height)&&height>0,id+' missing model height')
      aim('lot',id,lot)
      assert.deepEqual(lot,again.lots.get(id),id+' moved after zoom')
    }
    previous=inspectScene(previous)
  }
  const parcels=previous.get('lot/dairy/model').children
  assert.equal(parcels.length,8)
  const start=parcels.map(p=>p.position.z)
  meshes.conveyor(1234,'cheese')
  for(const [i,p] of parcels.entries())assert.equal(p.position.z!==start[i],p.userData.lane===2)
  meshes.conveyor(1334,null)
  assert.deepEqual(parcels.map(p=>p.position.z),start)
  console.log('City checks passed',{menus,examples,steps,cards:cards.size,thumbnails:pictures.size,areas:sectors.size,blocks:blocks.size,lots:lots.size,
    meshes:previous.size,geometries:geometries.size,rays,stocked})
}
