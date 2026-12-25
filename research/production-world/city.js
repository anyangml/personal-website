// Every level and every delivery uses the original orthographic camera.
// Camera navigation doesn't change the membership of the selected product.
const city=(()=>{
  let cursor=null,meshes=null,mode='world',overview=false,inFlight=null,restoreTarget=null
  let manualCamera=false
  let geoGraph=null,hot=null,savedFocus=null,signature=''
  const product=()=>page==='story'
  const active=()=>!!world&&(!product()||mode==='world'&&view==='chain')
  const graphMode=()=>mode==='diagram'||!world
  const save=()=>({mode,cam:active()?{...target,vw:W,vh:H}:null,savedFocus})
  function restore(s){mode=s?.mode||'world';restoreTarget=s?.cam;savedFocus=s?.savedFocus||null;signature=''}
  function reset(){restore();inFlight=null}
  function setMode(next){mode=next;signature=''}
  function angles(){
    portrait=W/H<.92&&!(page==='division'&&division==='52')
    return {pitch:portrait?.98:.83,yaw:portrait?-Math.PI/2:0}
  }
  function zone(){
    const mobile=W<760,detail=!$('panel').hidden
    const legend=payView.current()&&W<=790?130:mobile?115:116
    const top=econMap.active()?legend+(product()&&chainMap.count()?39:0):product()?(W<935?122:103)+(chainMap.count()?39:0):mobile?82:92
    const bottom=!econMap.active()&&product()&&mobile&&!detail?132:econMap.active()&&page!=='site'?(mobile?58:70):page==='site'?(mobile?91:113):product()?detail?53:mobile?96:100:page==='world'?mobile?142:109:mobile?67:81
    return {left:9,top,right:W-9,bottom:Math.max(top+56,H-bottom)}
  }
  function full(){
    const {yaw}=angles(),r=zone()
    const span=portrait?50:68,depth=portrait?65:49.5
    const pitch=Math.asin(clamp((r.bottom-r.top)*span/(W*depth),.41,portrait?.9:.82))
    const width=Math.max(span,depth*Math.sin(pitch)*W/(r.bottom-r.top))
    baseWidth=width
    return offset({x:0,z:1.4,y:.56,yaw,pitch,width},r)
  }
  function offset(dest,r){
    const d=(H/2-(r.bottom+r.top)/2)*dest.width/W/Math.sin(dest.pitch)
    dest.x+=Math.sin(dest.yaw)*d;dest.z+=Math.cos(dest.yaw)*d
    return dest
  }
  function frameBox(b,margin=1.09,angle){
    const {yaw,pitch}=angles(),r=zone()
    const a=angle??pitch
    const width=margin*Math.max((portrait?b.d:b.w)*W/(r.right-r.left),(portrait?b.w:b.d)*Math.sin(a)*W/(r.bottom-r.top))
    return offset({x:b.x,y:.14,z:b.z,yaw,pitch:a,width},r)
  }
  function focusCamera(lot){return frameBox(lot,1.84,.98)}
  function indexProduct(){
    hot={sectors:new Set(),blocks:new Set(),lots:new Set()}
    if(!product()){geoGraph=null;return}
    const g=chainMap.get(),anchors=new Map(),trace=chainMap.connection()
    const selected=g.layers[chainMap.highlight()]
    const focus=focusId.startsWith('~')?g.edges[+focusId.slice(1)]:null
    const featured=new Set(focus?[focus.a,focus.b]:focusId?[focusId]:trace?[...trace.sites]:selected?selected.ids:g.points.map(p=>p.id))
    const nearest=new Set(featured)
    if(focusId&&!focus)for(const e of g.edges){
      if(e.a===focusId)nearest.add(e.b)
      if(e.b===focusId)nearest.add(e.a)
    }
    for(const {id} of g.points){
      const site=g.members.get(id)[0],lot=cityPlan.point(site.route,site.node)
      anchors.set(id,lot)
      if(!nearest.has(id))continue
      hot.sectors.add(lot.key);hot.blocks.add(lot.code);hot.lots.add(lot.place.id)
    }
    if(payView.current()){
      const {extraLots,stops}=payView.current()
      for(const [id,lot] of extraLots){
        anchors.set(id,lot);nearest.add(id)
        hot.sectors.add(lot.key);hot.blocks.add(lot.code);hot.lots.add(lot.place.id)
      }
      if(!focusId){
        featured.clear()
        for(const id of stops.keys())if(anchors.has(id))featured.add(id)
        if(featured.size<2)for(const id of anchors.keys())featured.add(id)
      }
    }
    geoGraph={g,anchors,featured,nearest,trace,focus,selected}
  }
  function fitProduct(paymentsOnly=false){
    const {anchors,featured,focus}=geoGraph
    if(!paymentsOnly&&focusId&&!focus&&anchors.has(focusId))return focusCamera(anchors.get(focusId))
    const ids=paymentsOnly?payView.current().stops.keys():featured
    const selected=[...ids].map(id=>anchors.get(id)).filter(Boolean)
    if(!selected.length)return full()
    if(selected.length===1)return focusCamera(selected[0])
    const xs=selected.map(s=>s.x),zs=selected.map(s=>s.z)
    const [l,t,r,b]=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]
    const pad=clamp(Math.max(r-l,b-t)*.20,1.4,6)
    const bounds={x:(l+r)/2,z:(t+b)/2,w:r-l+pad,d:b-t+pad}
    const f=frameBox(bounds,W<560?1.12:1.13,portrait?1.08:.65)
    return f.width>baseWidth*1.18?full():f
  }
  // The diagram can include buyers or aggregate groups without a physical
  // site. Check the rendered labels, then frame only the actual city lots.
  function framePayments(leg){
    if(!active()||!product()||!geoGraph||!payView.current())return
    const ids=leg?[leg.a,leg.b]:[...payView.current().stops.keys()]
    const settling=manualCamera&&Object.keys(target).some(k=>Math.abs(target[k]-motion[k])>.001)
    if(!settling&&ids.every(id=>productLayout.coords?.[id]))return
    const dest=fitProduct(true)
    if(Object.keys(dest).some(k=>Math.abs(dest[k]-target[k])>.001))fly(dest)
  }
  function destination(){
    const start=full()
    if(product())return fitProduct()
    if(page==='site')return siteView.frame(frameBox)
    if(page==='shop'){
      const lot=shopView.current(),f=frameBox(lot,1.12,.84)
      // Centre the model between the navigation and the delivery preview.
      f.y+=lot.size*.138
      return f
    }
    if(page==='division'&&division==='52')return frameBox(cityPlan.blocks.get(division),1.13,W<600?.53:.62)
    if(page==='district')return frameBox(cityPlan.sectors.get(key),1.10)
    if(page==='division')return frameBox(cityPlan.blocks.get(division),1.19)
    if(internal())return frameBox(cityPlan.sectors.get(key))
    return start
  }
  function fly(next,snap=false){
    cursor=null;manualCamera=false
    if(!next)return
    $('brief').hidden=true;overId=''
    const from={...motion}
    next={...next}
    from.yaw=next.yaw+Math.atan2(Math.sin(from.yaw-next.yaw),Math.cos(from.yaw-next.yaw))
    const travel=Math.hypot(next.x-from.x,next.z-from.z)
    const extra=Math.max(0,travel*1.18-Math.max(next.width,from.width)*.8)
    const duration=clamp(325+Math.abs(Math.log(next.width/from.width))*128+travel*6,340,1020)
    target=next
    inFlight=null
    if(snap||!initialized||reduced.matches)Object.assign(motion,next)
    else inFlight={from,start:performance.now(),duration,extra}
    initialized=true;dirty=true
    hoverPause=performance.now()+duration
  }
  function animate(now){
    if(!inFlight)return false
    const {from,start,duration,extra}=inFlight
    const u=clamp((now-start)/duration,0,1),e=u*u*(3-2*u)
    for(const k in target)motion[k]=from[k]+(target[k]-from[k])*e
    motion.width+=Math.sin(e*Math.PI)*extra
    if(u>=1){inFlight=null;Object.assign(motion,target)}
    return true
  }
  function setup(){
    boxScene.classList.toggle('living',active())
    if(!active()){
      boxScene.classList.remove('routeWorld','downTown')
      $('locality').hidden=true
      $('pinsOnMap').innerHTML=''
      $('tethers').innerHTML=''
      inFlight=null;signature=''
      return
    }
    meshes??=buildCityMeshes(T,scene,world,cityPlan)
    $('context').innerHTML='';$('brief').hidden=true
    $('paths').classList.remove('focused')
    boxScene.classList.remove('traced')
    $('paths').innerHTML='';$('markers').innerHTML='';$('pinsOnMap').innerHTML='';$('tethers').innerHTML=''
    ids=[];links=[];pins=[];overview=false
    indexProduct()
    const next=destination()
    const selection=[route,payView.current()?.doc.r||'',chainMap.count(),chainMap.highlight(),!!chainMap.connection()].join('/')
    const sig=[page,key,division,page==='shop'?shopView.current().place.id:page==='site'?siteView.signature():'',relation?.id,selection,focusId,W,H].join('/')
    const ref=restoreTarget
    restoreTarget=null
    let cam=next
    if(ref){
      const {vw,vh,...position}=ref
      if(!vw||vw===W&&vh===H)cam=position
    }
    else if(product()&&focusId&&!savedFocus&&signature&&signature.includes(selection))savedFocus={...target}
    else if(product()&&!focusId&&savedFocus&&signature.includes(selection))cam=savedFocus
    if(!focusId||!product())savedFocus=null
    if(ref||signature!==sig)fly(cam)
    signature=sig;dirty=true
    renderer.shadowMap.needsUpdate=true
    if(product()){
      $('mapTools').hidden=false
      $('mapTools').innerHTML='<button data-geo-zoom="1.5" aria-label="放大地图">'+icon('plus')+'</button><button data-geo-zoom=".67" aria-label="缩小地图">'+icon('minus')+'</button>'+
        '<button data-reframe="1" title="看完整供应链" aria-label="看完整供应链">'+icon('target')+'</button>'
      $('paths').removeAttribute('aria-hidden')
      $('view').setAttribute('aria-label','供应链所在的三维行业地图。拖动平移，滚轮缩放，点场所定位。')
    }else{
      $('view').setAttribute('aria-label','国民经济三维地图。放大可见大类、场所及产品。')
    }
  }
  function zoom(factor,px=W/2,py=H/2){
    if(inFlight){inFlight=null;target={...motion}}
    cursor={px,py};manualCamera=true
    const f=target,w=clamp(f.width/factor,.41,baseWidth*1.09)
    const dx=(px-W/2)*(f.width-w)/W,dz=(py-H/2)*(f.width-w)/W/Math.sin(f.pitch)
    const c=Math.cos(f.yaw),s=Math.sin(f.yaw)
    f.x=clamp(f.x+c*dx+s*dz,-32,32)
    f.z=clamp(f.z-s*dx+c*dz,-22,28)
    f.width=w
    if(w>=baseWidth&&factor<1){Object.assign(f,full())}
    dirty=true
  }
  function panBy(dx,dy,rotate){
    manualCamera=true
    cursor=null
    if(inFlight){inFlight=null;target={...motion}}
    if(rotate){
      target.yaw-=dx*.006;target.pitch=clamp(target.pitch+dy*.005,.39,1.39)
    }else{
      const s=target.width/W,c=Math.cos(target.yaw),a=Math.sin(target.yaw)
      target.x=clamp(target.x-s*(dx*c+dy*a/Math.sin(target.pitch)),-32,32)
      target.z=clamp(target.z-s*(-dx*a+dy*c/Math.sin(target.pitch)),-22,28)
    }
    dirty=true
  }
  function nearestLot(){
    const here=cursor?groundAt(cursor.px,cursor.py):groundAt(W/2,(zone().top+zone().bottom)/2)
    let nearest,dist=Infinity
    for(const lot of cityPlan.lots.values()){
      const delta=Math.hypot(Math.max(0,Math.abs(lot.x-here.x)-lot.w/2),Math.max(0,Math.abs(lot.z-here.z)-lot.d/2))
      if(delta<dist){nearest=lot;dist=delta}
    }
    return nearest
  }
  function groundAt(px,py){
    const f=motion,s=f.width/W,c=Math.cos(f.yaw),a=Math.sin(f.yaw),dx=(px-W/2)*s,dz=(py-H/2)*s/Math.sin(f.pitch)-(f.y-.144)/Math.tan(f.pitch)
    return {x:f.x+dx*c+dz*a,z:f.z-dx*a+dz*c}
  }
  function refit(){
    if(product()&&focusId){savedFocus=null;closeProductDetail();return}
    if(product()&&chainMap.highlight()>=0){chainMap.press({layer:String(chainMap.highlight())});return}
    fly(destination())
  }
  function hoverLot(ray){
    if(!meshes||overview||product()||page==='shop'||page==='site')return
    const hit=meshes.pick(ray)
    return hit?.kind==='lot'?cityPlan.lots.get(hit.id):null
  }
  function pick(ray){
    const hit=meshes.pick(ray)
    if(!hit)return
    if(hit.kind==='lot'&&page==='site'&&siteView.current().id===hit.id){
      const line=meshes.dairyLine(ray,siteView.current().lot)
      if(siteView.wide())siteView.press({siteMode:'close'})
      else if(line)siteView.switchLine(line)
      else refit()
    }
    else if(hit.kind==='lot'&&page==='shop'&&shopView.current().place.id===hit.id){
      const aisle=meshes.department(ray,shopView.current())
      if(aisle)shopView.choose(aisle)
      else refit()
    }
    else if(hit.kind==='lot')visitLot(hit.id)
    else if(product()){
      const dest=hit.kind==='sector'?cityPlan.sectors.get(hit.id):cityPlan.blocks.get(hit.id)
      fly(frameBox(dest))
    }else if(hit.kind==='sector')go(econMap.active()&&key!==hit.id?'sector':'district',hit.id)
    else locate(hit.id)
  }
  function visitLot(id){
    const place=geography.byId.get(id)
    if(!place)return
    const address=cityPlan.byPlace.get(id)
    if(product()){
      const known=[...geoGraph.anchors].find(([,lot])=>lot===address)
      if(known){
        if(payView.current()){
          const stage=payView.current().stops.get(known[0])
          if(stage)payView.press({ecBill:Math.max(0,stage.idx)})
          return
        }
        return visitPoint(known[0])
      }
    }
    if(address.store)return shopView.enter(address)
    siteView.open(address.place.id)
  }
  function press(d){
    if(d.geoSigns){
      boxScene.classList.toggle('quietLots')
      $('brief').hidden=true
      dirty=true
    }
    if(d.geoLot)visitLot(d.geoLot)
    if(d.geoZoom)zoom(+d.geoZoom)
    if(d.reframe)refit()
    if(d.geoSection){
      if(d.geoSection==='life')fly(frameBox(cityPlan.sectors.get('life'),1.18))
      else go('district',d.geoSection)
    }
    if(d.geoBlock)locate(d.geoBlock)
    if(d.geoOverview)page==='world'?fly(full()):go('world')
    if(d.clearGeo){
      const cam={...target}
      visits.before();stopJourney();chainMap.reset();reset()
      page='world';key='';division='';filter=-1;focusId='';view='chain';route='all';relation=null
      restoreTarget=cam;refresh();visits.next()
    }
    if(d.geoSite)fly(focusCamera(cityPlan.lots.get(d.geoSite)))
  }
  function animateFloor(now){
    const live=page==='site'&&!siteView.wide()&&siteView.current().id==='dairy'&&
      motion.width<siteView.current().lot.size*3&&!reduced.matches&&!document.hidden
    return meshes?.conveyor(now,live?siteView.line().id:null)
  }
  function render(moving){
    let span=motion.width*Math.max(1,H/W*.85)
    // A large single-site district can fill the view while its surrounding
    // sector is still visible. Its resolved model must stay pickable.
    const focusLot=product()&&geoGraph.anchors.get(focusId)
    const block=focusLot?cityPlan.blocks.get(focusLot.code):page==='division'?cityPlan.blocks.get(division):null
    if(block){
      const width=focusLot?focusCamera(focusLot).width:frameBox(block,1.19).width
      const amount=clamp((motion.width/width-1)/.45,0,1)
      span=Math.min(span,Math.min(9,block.size*2.2)+(span-Math.min(9,block.size*2.2))*amount)
    }
    const quiet=k=>!econMap.active()&&!product()&&((page==='sector'||page==='edge'||filter>=0)&&key!==k&&!links.some(l=>l.e.a===k||l.e.b===k))
    const site=page==='site',network=site&&siteView.wide()
    if(site&&!network){
      const lot=siteView.current().lot
      if(motion.width<lot.size*3.2)span=Math.min(span,10)
    }
    meshes.render({span,product:product(),hot,quiet,shop:page==='shop'?shopView.current():null,
      focus:site&&!network?siteView.current().lot:null,peers:network?new Set(siteView.network().map(r=>r.lot)):null})
    const far=span>26.3&&!product()&&!network
    if(far!==overview){
      $('markers').innerHTML='';$('paths').innerHTML='';$('tethers').innerHTML=''
      links=[];pins=[];ids=[]
      overview=far
      if(far){ids=Object.keys(regions);displayMarkers()}
    }
    if(far)overlay()
    $('firstSite').hidden=page!=='world'||!far
    cityLabels({span,far,product:product(),meshes,geoGraph,zone:zone(),moving,nearest:nearestLot(),hot})
    econMap.paint(far,span)
  }
  function keepView(){if(active()&&manualCamera)restoreTarget={...target}}
  return {keepView,setup,active,animate,animateFloor,render,refit,framePayments,zoom,panBy,pick,hoverLot,press,save,restore,reset,graphMode,setMode,zone,overview:()=>overview}
})()
