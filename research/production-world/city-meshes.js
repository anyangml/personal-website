// One scene, one camera. Landmarks, district models and facility lots have
// stable ground coordinates. Only the amount of visible detail changes.
function buildCityMeshes(T,scene,world,plan){
  const art=buildPlotArt(T,world),root=new T.Group(),levels=new Map()
  scene.add(root)
  world.show('',null,null,false)
  world.sectionPlot.visible=false
  const waterFront=art.shore()
  waterFront.position.z=plan.sectors.get('life').z
  root.add(waterFront)
  const layer=(parent,x=0,z=0)=>{
    const g=new T.Group();g.position.set(x,0,z);parent.add(g);return g
  }
  const hits=[],objects=new Map()
  const tint=(m,level)=>{if(m.material.color.r!==level)m.material.color.setScalar(level)}
  const plate=new T.BoxGeometry(1,1,1),pavement=new T.MeshLambertMaterial({color:0x88ad89})
  function plaza(parent,s){
    const box=new T.Mesh(plate,pavement)
    box.scale.set(s.w,.1,s.d);box.position.set(s.x,.083,s.z);box.receiveShadow=true;parent.add(box)
  }
  function miniature(group,model,s,k,kind){
    const home=kind==='lot',size=s.size
    const ground=art.ground(s.key)
    const mesh=world.lensModel(home?siteKey(s):model,model==='dairyWorks')
    const sc=size*k,y=.144
    ground.position.set(s.x,y,s.z)
    ground.scale.set(s.w,size,s.d)
    ground.castShadow=false
    mesh.position.set(s.x,y+.002*size,s.z)
    mesh.rotation.y=s.store?.main||s.model==='dairyWorks'?0:home?(s.place.id.charCodeAt(s.place.id.length-1)%3-1)*.075:.055
    mesh.scale.setScalar(sc)
    const id=home?s.place.id:s.code
    for(const m of [mesh,ground]){
      m.userData.hit={kind,id}
      group.add(m)
    }
    const o={ground,mesh,sc,s,y,h:mesh.userData.height*sc,kind,rotation:mesh.rotation.y}
    objects.set(kind+'/'+id,o)
    return o
  }
  for(const s of plan.sectors.values()){
    const yard=layer(root);yard.visible=false
    plaza(yard,s)
    const entry={yard,s,blocks:[]}
    levels.set(s.key,entry)
    for(const b of s.blocks){
      const district=layer(yard),street=layer(yard)
      const tile={b,district,street,models:[],symbol:null}
      entry.blocks.push(tile)
    }
  }
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
  function onScreen(s){
    const pos=project(s.x,.14,s.z),rad=Math.hypot(s.w,s.d)*.73*W/motion.width
    return pos.x>-rad&&pos.y>-rad&&pos.x<W+rad&&pos.y<H+rad
  }
  function show(o,weight,light){
    const {mesh,ground,sc}=o
    mesh.rotation.y=o.rotation-(portrait?Math.PI/2:0)
    mesh.scale.setScalar(sc*(.15+.85*weight))
    ground.visible=weight>.32
    tint(mesh,light)
    hits.push(mesh,ground)
  }
  function render({span,product,hot,quiet,shop,focus,peers}){
    hits.length=0
    let changed=false
    const detail=smooth((31-span)/9)
    const connected=peers&&new Set([...peers].map(l=>l.key))
    const blocksInView=peers&&new Set([...peers].map(l=>l.code))
    world.dressing.visible=detail<.39&&!product
    world.ship.visible=detail<.39
    for(const [key,{s,blocks,yard}] of levels){
      const life=key==='life',landmark=world.landmarks[key]
      const close=life||connected?.has(key)||product&&hot.sectors.has(key)?1:detail
      const active=!product||hot.sectors.has(key)
      if(!life){
        const plot=world.plots[key],m=landmark.m
        m.visible=close<.55
        plot.visible=close<.49
        m.rotation.y=plot.rotation.y=landmark.a+(portrait?-Math.PI/2:0)
        m.scale.setScalar(landmark.s*Math.max(.05,1-close*1.54))
        tint(m,peers ? .65:product?active?.94:.62:quiet(key)?.58:1)
        if(close<=.48){
          const hit={kind:'sector',id:key}
          m.userData.hit=plot.userData.hit=hit
          hits.push(m,plot)
        }
      }
      const visible=close>.48&&onScreen(s)
      if(yard.visible!==visible){yard.visible=visible;changed=true}
      if(!visible)continue
      for(const tile of blocks){
        const {district,street,b}=tile
        const seen=onScreen(b)
        // Keep separate shops visible when a product is delivered to two channels.
        const amount=life||blocksInView?.has(b.code)||product&&['52','14'].includes(b.code)&&hot.blocks.has(b.code)||focus&&focus.code===b.code&&span<Math.max(12,b.size*3.8)?1:smooth((Math.min(13.4,b.size*3.65)-span)/Math.min(4.2,b.size*1.2))
        const a=seen&&amount<.5,c=seen&&amount>=.5
        if(district.visible!==a||street.visible!==c)changed=true
        district.visible=a;street.visible=c
        if(!seen)continue
        if(a){
          tile.symbol??=miniature(district,b.code,b,.124,'block')
          show(tile.symbol,Math.min(close,1-amount),peers||product&&!hot.blocks.has(b.code)?.64:1)
        }
        if(c){
          if(!tile.models.length)for(const lot of b.lots)tile.models.push(miniature(street,lot.model,lot,.12,'lot'))
          for(const model of tile.models){
            const hotLot=hot.lots.has(model.s.place.id)
            const dim=shop&&shop!==model.s&&onScreen(shop)&&span<4||focus&&focus!==model.s&&span<Math.max(4,focus.size*2.5)
            show(model,amount,dim?.50:peers&&!peers.has(model.s)?.62:product&&!hotLot?.52:1)
          }
        }
        if(amount>.01&&amount<.99)changed=true
      }
    }
    if(changed||detail>0&&detail<1)renderer.shadowMap.needsUpdate=true
  }
  function height(lot){
    const obj=objects.get('lot/'+lot.place.id)
    return obj&&obj.mesh.parent.visible&&obj.mesh.parent.parent.visible?obj.h:0
  }
  let beltTime=0,running=false
  function conveyor(now,choice){
    const plant=objects.get('lot/dairy')
    if(!plant||!choice&&!running||choice&&now-beltTime<45)return false
    running=!!choice;beltTime=now
    const active=['milk','yogurt','cheese','powder'].indexOf(choice)
    for(const [i,pack] of plant.mesh.children.entries()){
      const {lane,scale,origin}=pack.userData
      if(!running||active!==-1&&lane!==active){
        pack.scale.setScalar(scale);pack.position.z=origin;continue
      }
      const progress=(now/4900+lane*.134+(i%2)*.5)%1
      const ease=smooth(Math.min(progress,1-progress)*9)
      pack.position.z=origin+(.15+progress*1.98-(i%2?1.711:.812))*scale
      pack.scale.setScalar(scale*ease)
    }
    return true
  }
  function dairyLine(ray,lot){
    const mesh=objects.get('lot/'+lot.place.id)?.mesh
    if(lot.model!=='dairyWorks'||!mesh?.parent.visible)return
    const hit=ray.intersectObject(mesh,false)[0]
    if(!hit)return
    const {x,z}=mesh.worldToLocal(hit.point)
    if(z<=.05||x< -1.48)return 'all'
    return x<-.305?'milk':x<.825?'yogurt':x<1.955?'cheese':'powder'
  }
  function department(ray,lot){
    const mesh=objects.get('lot/'+lot.place.id)?.mesh
    if(!lot.store?.main||!mesh?.parent.visible)return
    const hit=ray.intersectObject(mesh,false)[0]
    if(!hit)return
    const {x,z}=mesh.worldToLocal(hit.point)
    if(z< -1.08)return 'cold'
    if(x< -1.64)return 'fresh'
    if(z>1.17&&x>.52)return 'support'
    return x>1.24?'daily':'food'
  }
  function pick(ray){
    return ray.intersectObjects(hits,false)[0]?.object.userData.hit
  }
  function anchor(lot,[x,y,z]){
    const m=objects.get('lot/'+lot.place.id)?.mesh
    if(!m||!m.parent.visible||!m.parent.parent.visible)return
    const a=m.rotation.y,k=m.scale.x
    return project(lot.x+k*(x*Math.cos(a)+z*Math.sin(a)),m.position.y+k*y,lot.z+k*(z*Math.cos(a)-x*Math.sin(a)))
  }
  return {render,pick,height,anchor,department,dairyLine,conveyor}
}
