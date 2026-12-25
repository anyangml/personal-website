// A second orthographic scene shares the map geometry. Model positions and SVG
// transfers use the same pixel grid, allowing a different layout for portrait.
function buildProductScene(T,world){
  const stage=new T.Scene(), camera=new T.OrthographicCamera()
  const sun=new T.DirectionalLight(0xfff6dc,2.18)
  sun.position.set(-25,48,27);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-46,right:46,top:48,bottom:-48,near:2,far:130})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.022;sun.shadow.bias=-.00016
  stage.add(new T.HemisphereLight(0xfffcf6,0xd7e3ff,1.79),sun)
  const sea=world.sea.clone()
  stage.add(sea)
  const tiles=new Map()
  function island(meadow){
    const group=new T.Group()
    const part=(geometry,c,x,y,z)=>{
      const m=new T.Mesh(geometry,new T.MeshLambertMaterial({color:c}))
      m.position.set(x,y,z);group.add(m);return m
    }
    for(const [rad,y,h,c] of [[4.99,-.676,.086,0x79d2cf],[4.82,-.61,.105,0xb2f2e1],[4.6,-.42,.3,0xf2c77d],[4.53,-.259,.12,0xffe3a4],[4.27,-.15,.26,0x86b969],[4.21,-.018,.04,0xacd877],[3.65,.017,.04,meadow?0xa5d773:0xeee0ba]]){
      part(new T.CylinderGeometry(rad-.065,rad,h,28),c,0,y,0).scale.z=.82
    }
    for(const [x,z,k,c] of [[3.4,-.9,.98,0x3c9952],[3.73,-.05,.67,0x578c39],[-3.32,-1.14,.83,0x469351],[-3.7,.25,.58,0x2c875a],[-3.38,1.06,.38,0x729e41]]){
      part(new T.CylinderGeometry(.075,.097,k*1.26,7),0x955f30,x,k*.61,z)
      part(new T.DodecahedronGeometry(.59*k),c,x,k*1.37,z).scale.y=1.38
      part(new T.DodecahedronGeometry(.36*k),0x80bf53,x+.12,k*1.93,z)
    }
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(2.49+i*.37)
      part(new T.DodecahedronGeometry(.25-i*.035),i===0?0x87a049:0x569f57,x,.13,2.1-i*.27)
    }
    return world.bake(group)
  }
  const green=island(true),sand=island(false)
  let visible=[]
  function draw(points,coords){
    visible.forEach(t=>{t.group.visible=false})
    visible=[]
    const pitch=.57,scale=57/Math.max(W,H)
    const span=W*scale,high=H*scale
    Object.assign(camera,{left:-span/2,right:span/2,top:high/2,bottom:-high/2,near:.5,far:208})
    camera.position.set(0,96*Math.sin(pitch),96*Math.cos(pitch));camera.lookAt(0,0,0)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    for(const {id,lane} of points){
      if(coords[id].hide)continue
      const site=graph().members?.get(id)?.[0]
      const address=site?cityPlan.point(site.route,site.node):cityPlan.point(displayRoute(),id)
      const modelKey=address?siteKey(address):facilities[id].model
      if(tiles.get(id)?.modelKey!==modelKey){
        if(tiles.has(id))stage.remove(tiles.get(id).group)
        const m=world.lensModel(modelKey)
        const platform=(['paddy','feed','pasture','windFarm','residence','fields','pigFarm','poultry','orchard'].includes(facilities[id].model)?green:sand).clone()
        const group=new T.Group()
        group.add(m,platform)
        group.userData.id=id
        m.position.y=.07;m.rotation.y=id.charCodeAt(0)%2?.27:-.25
        stage.add(group)
        tiles.set(id,{modelKey,group,m,id,platform,angle:m.rotation.y})
      }
      const t=tiles.get(id),p=coords[id]
      t.group.visible=true
      const k=p.w*scale/9.8
      t.group.position.set((p.x-W/2)*scale,0,(p.y+p.w*.065-H/2)*scale/Math.sin(pitch))
      t.group.scale.setScalar(k)
      t.m.rotation.y=t.angle
      t.m.material.color.setScalar(p.faint?.4:1)
      visible.push(t)
    }
    paint()
  }
  function paint(){
    renderer.shadowMap.needsUpdate=true
    renderer.render(stage,camera)
  }
  function rotate(id,dx){
    const tile=tiles.get(id)
    if(tile){tile.m.rotation.y+=dx*.014;paint()}
  }
  return {stage,camera,draw,paint,rotate}
}

let theatre,productLayout={},journeyTimer=0,journeyIndex=-1,journeyPaused=false
const modes={chain:'供应链',cash:'谁付钱',stop:'模拟断供',money:'售价',scale:'市场'}
const mainColor='#087664',sideColor='#ad550f',outColor='#7541a9',cashColor='#955014'
// Keep the atlas rooted at the first product when inspecting a report
// on a highlighted branch. Closing the report restores the full network.
function reportRoute(){
  return chainMap.count()&&chainMap.highlight()>=0?chainMap.get().layers[chainMap.highlight()]?.route||route:route
}
const displayRoute=()=>['scale','money','cash'].includes(view)?reportRoute():route
const graph=()=>chainMap.active()?chainMap.get():graphFor(displayRoute(),view==='cash')
const panelMode=()=>['money','scale','shock'].includes(view)
const facilityName=id=>facilities[id].name
const visualButton=(id,size=43,selected=false)=>'<button data-route="'+id+'" aria-pressed="'+selected+'" title="'+products[id].title+'">'+itemArt(id,size)+'<span>'+productNames[id]+'</span></button>'
function productEntries(list){
  return list.length?'<div class="miniShelf">'+list.map(r=>visualButton(r,34)).join('')+'</div>':''
}
const moneyAvailable=()=>!!breakdowns[reportRoute()]
function productNav(story){
  for(const id of ['productHead','productModes','productHint','follow'])$(id).hidden=!story
  $('shelf').hidden=!story&&page!=='world'
  chainMap.nav()
  if(story&&view!=='chain')$('shelf').hidden=true
  if(!$('shelf').hidden)$('shelf').innerHTML=story?chainMap.shelf():'<button class="shelfTitle" data-products="1">全部品类 '+libraryItems.length+icon('next',14)+'</button>'+staples.map(id=>visualButton(id,38,story&&route===id)).join('')
  if(!story)return
  const currentProduct=displayRoute(),product=products[currentProduct],subject=reportRoute()
  $('panel').hidden=!panelMode()&&(!focusId||view==='stop')
  const back='<button data-back="1" class="prevStory" title="返回上一步" aria-label="返回上一步">'+icon('next',16)+'</button>'
  $('productHead').innerHTML=back+'<button data-home="1" class="homeward" aria-label="行业全景">'+icon('globe',18)+'<span>行业全景</span></button><button data-products="1" class="productTitle" title="返回品类库">'+(retailIcon(currentProduct,45)||itemArt(currentProduct,45))+'<strong class="fullTitle">'+product.title+'</strong><strong class="shortTitle">'+productNames[currentProduct]+'</strong>'+icon('next',15)+'</button>'
  if(city.active())$('productHead').innerHTML+='<button data-clear-geo="1" class="clearGeo" title="留在这里，清除高亮" aria-label="清除高亮">'+icon('x',15)+'</button>'
  const available=Object.keys(modes).filter(mode=>mode==='cash'?products[subject].contract:['money','scale'].includes(mode)?moneyAvailable():true)
  $('productModes').innerHTML=available.map(mode=>mode==='chain'&&world?
    menuButton('mode','world','地图',view==='chain'&&!city.graphMode())+
    menuButton('mode','diagram','链条图',view==='chain'&&city.graphMode()):
    menuButton('mode',mode,chainMap.count()&&['money','scale'].includes(mode)?productNames[subject]+modes[mode]:modes[mode],mode===view||mode==='stop'&&view==='shock')).join('')
  const info=view==='cash'?'付款方 → 收款方　'+product.contract:view==='stop'?'点任一供给方切换断供点。假设没有替代且库存耗尽，虚线表示可能受影响。':product.question
  const legend=['goods','service','equipment','payment'].filter(k=>graph().edges.some(e=>flowKind(e)===k))
  const origin=chainMap.origin()
  const store=origin.startsWith('shop/')&&cityPlan.lots.get(origin.slice(5))?.store
  if(store){
    const label=store.routes.length>1?'回到'+store.name:'回零售街区'
    const target=store.routes.length>1?'data-shop="'+store.id+'"':'data-locate="52"'
    $('productHead').insertAdjacentHTML('beforeend','<button '+target+' class="backToShop">'+icon('next',14)+label+'</button>')
  }
  const siteOrigin=siteView.returnButton(origin)
  if(siteOrigin)$('productHead').insertAdjacentHTML('beforeend',siteOrigin)
  $('productHint').innerHTML=view==='chain'?'<div class="flowKey">'+legend.map(legendSymbol).join('')+
    (origin&&!store&&!siteOrigin?'<button data-back="1" class="sourcePath">同业举例 · 来自'+origin+'</button>':!chainMap.count()?'<span class="expandKey">'+icon('plus',14)+'展开上下游</span>':'')+'</div>':view==='stop'||view==='cash'?'<div>'+info+'</div>':''
  $('follow').innerHTML=''
  if(view==='cash')$('follow').innerHTML='<button class="payExplore" data-lens="profit"><b>¥'+payView.state().price+'</b>'+(world?'在三维地图追踪付款':'查看金额分配')+icon('arrow',17)+'</button>'
  if(view==='chain'&&!chainMap.count())$('follow').innerHTML='<button id="walk" class="glass" title="走一遍" aria-label="走一遍" data-walk="1"><i class="triangle"></i>走一遍</button>'
  const showClose=$('close')
  showClose.title='收起解读';showClose.setAttribute('aria-label','收起解读')
}
function stopJourney(){
  clearTimeout(journeyTimer);journeyTimer=0;journeyIndex=-1;journeyPaused=false
}
function setMode(mode){
  if(mode==='world'||mode==='diagram'){city.setMode(mode);mode='chain'}
  chainMap.leaveDetail()
  stopJourney();view=mode;focusId='';part=0
  if(view==='stop')focusId=products[route].cut
  refresh()
}
function visitPoint(id){
  stopJourney()
  const remember=city.active()&&id!==focusId
  if(remember)visits.before()
  if(view==='stop'){
    const {edges}=graph()
    if(!edges.some(e=>e.a===id)){
      // End users have no deliveries to suspend. Show the most direct supplier instead.
      focusId=edges.find(e=>e.b===id)?.a||focusId
    }else focusId=id
    refresh();return
  }
  if(panelMode())view='chain'
  focusId=focusId===id?'':id
  if(!focusId)chainMap.leaveDetail()
  refresh()
  if(focusId&&chainMap.count()&&!city.active()){chainMap.jumpToFocus();showProductGraph()}
  if(remember)visits.next()
}
function closeProductDetail(){
  if(panelMode()||view==='stop')return setMode('chain')
  chainMap.leaveDetail();focusId='';refresh()
}
function edgeColor(edge){
  return flowStyles[flowKind(edge)].color
}
const flowStyles={
  goods:{color:'#087461',name:'实物',symbol:'box'},
  equipment:{color:'#a95310',name:'设备',symbol:'cog'},
  service:{color:'#215da8',name:'服务',symbol:'service'},
  payment:{color:'#80429e',name:'资金',symbol:'cash'}
}
Object.assign(icons,{
  box:'M3 7 12 2 21 7V17L12 22 3 17ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  cog:'M5 9 3 7 7 3 9 5 11 4V2H14V5L16 6 18 4 21 7 19 9 20 11H22V14H19L18 16 20 18 17 21 15 19 13 20V22H10V19L8 18 6 20 3 17 5 15 4 13H2V10H5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  service:'M5 3H19Q22 3 22 6V15Q22 18 19 18H10L5 22V18Q2 18 2 15V6Q2 3 5 3ZM7 10l3 3 7-6',
  cash:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 7l4 5 4-5M9 12h6m-6 3h6m-3-3v6'
})
function flowKind(edge){
  if(view==='cash')return 'payment'
  if(edge.bridge)return edge.bridge.service?'service':'goods'
  return transferType(edge.source||edge)
}
function legendSymbol(key){
  const f=flowStyles[key]
  return '<span class="legendUnit '+key+'" style="--paint:'+f.color+'">'+icon(f.symbol,16)+f.name+'<i></i></span>'
}
function routeCards(items){
  return '<div class="directCards">'+items.map(({route:id,focus})=>'<button data-route="'+id+'" data-match="'+(focus||'')+'">'+itemArt(id,40)+'<strong>'+networkName(id)+'</strong>'+icon('next',13)+'</button>').join('')+'</div>'
}
function placeArt(id,size=46){
  const site=page==='story'&&graph().members?.get(id)?.[0]
  const address=site?cityPlan.point(site.route,site.node):cityPlan.point(displayRoute(),id)
  const image=miniatures[address?siteKey(address):facilities[id].model]
  return image?'<img alt="" src="'+image+'" width="'+size+'" height="'+size+'">':''
}
function whyTransfer(e){
  if(e.bridge)return e.bridge.note
  const label=transferNote(e.source||e)
  if(label)return label

  const sender=facilityName(e.a),receiver=facilityName(e.b)
  if(view==='cash')return sender+'支付'+e.label+'，收款方是'+receiver+'。'
  const pair=e.a+' '+e.b
  const keyFacts={
    'pasture dairy':'生乳从牧场出发时已经开始冷却。乳厂收奶后还要验收、杀菌，再灌装。',
    'dairy truck':'装车是一次实物交接。这里假设乳厂雇车送货，车队靠收运费赚钱。',
    'truck market':'冷藏车把奶送进门店。超市在这个例子中向乳厂进货，车队运送货物。',
    'packing dairy':'每卖一盒奶，就需要一个新包装。奶盒用完，即使牧场照常送奶，也无法按原规格出货。',
    'ctrl dairy':'控制器留在生产线上，反复参与许多批次的加工。买一盒奶并不会消耗一台控制器。',
    'dairy bakery':'乳厂生产低脂奶时，可以把分出的部分乳脂做成奶油，再供应烘焙坊。',
    'fab assembly':'芯片经过封装和测试后，作为手机的一部分随成品一起卖出。',
    'press bookshop':'这里把仓储和发行合并在送书途中。书从印厂出发，书店可以向出版社结算。',
    'thermal grid':'电厂向电网送电。若一处电源停供，其他电源能否补上，要看当时可用容量与电网条件。'
  }
  return keyFacts[pair]||sender+'向'+receiver+'交付'+e.label+'。'+(e.role==='asset'?'这类设备可以多次使用。':e.role==='out'?'这里可以沿着另一条去向继续看。':'')
}
function productDetail(){
  const g=graph(),p=products[displayRoute()]
  $('level').innerHTML='<button data-unfocus="1">'+icon('next',14)+(city.active()?'回到路线':'回到链条')+'</button><span>'+p.title+'</span>'
  $('views').innerHTML=''
  if(panelMode()){
    $('chapter').textContent=p.title+' · '+(modes[view]||'断供案例')
    $('article').innerHTML=({money,scale,shock})[view]()
    return
  }
  if(!focusId||view==='stop')return
  const edge=focusId.startsWith('~')?g.edges[+focusId.slice(1)]:null
  const id=edge?edge.b:focusId,f=facilities[id]
  if(!f)return
  $('chapter').textContent=edge?edge.label:f.name
  const pick=id=>'<button class="reach" data-fac="'+id+'">'+placeArt(id,63)+'<b>'+facilityName(id)+'</b></button>'
  const code=f.code,division=code.slice(0,2)
  if(!edge&&code==='5212')$('chapter').textContent='社区超市'
  let out=''
  if(edge){
    const type=flowKind(edge)
    out+='<div class="handover">'+pick(edge.a)+'<div class="transferBadge" style="color:'+edgeColor(edge)+'">'+
      '<svg width="30" height="30" viewBox="-12 -12 24 24">'+(type==='payment'?cargoArt('¥'):transferGlyph(edge.source||edge))+'</svg>'+icon('arrow',28)+
      '<small>'+({goods:'货物交接',service:'提供服务',equipment:'设备交付',payment:'付款方向'})[type]+'</small></div>'+pick(edge.b)+'</div><p>'+whyTransfer(edge)+'</p>'
    if(type==='service'&&/鲜奶配送/.test(edge.label))out+='<div class="dualFlow">'+legendSymbol('goods')+'乳品厂 → 车队 → 门店<br>'+legendSymbol('service')+'车队 → 乳品厂</div>'
    if(view==='chain')out+=chainMap.panelChoices(edge.a)

    if(products[reportRoute()].contract&&(!edge.routes||edge.routes.includes(reportRoute())))out+=action('mode',view==='cash'?'chain':'cash',view==='cash'?'回到交付方向':'再看谁付钱')
    if(edge.routes)for(const other of edge.routes)if(other!==reportRoute()&&products[other].contract)out+=action('route',other,'单独查看'+networkName(other)+'的交易')
    if(edge.labels?.length>1)out+='<p>这一对场所在图中交付过'+edge.labels.join('、')+'。</p>'
  }else{
    const sites=g.members?.get(id)||[]
    const notes=productDescriptions[displayRoute()]?.[id]||specials[displayRoute()]?.[id]?.[2]||f.notes
    if(sites.length>1)out+='<div class="sharedRoutes">'+sites.map(site=>'<button data-layer="'+g.layers.findIndex(l=>l.route===site.route)+'">'+itemArt(site.route,29)+networkName(site.route)+'</button>').join('')+'</div>'
    if(view==='chain')out+=shopView.fromPoint(sites)+siteView.fromPoint(sites)+chainMap.panelChoices(id)
    for(const incoming of [true,false]){
      const rows=g.edges.filter(e=>e[incoming?'b':'a']===id)
      if(!rows.length)continue
      out+='<div class="sub">'+(view==='cash'?incoming?'向谁收款':'付给谁':incoming?'从哪里来':'交到哪里')+'</div>'
      for(const e of rows){
        const peer=incoming?e.a:e.b
        out+='<button class="nodeFlow" data-fac="'+peer+'" style="--paint:'+edgeColor(e)+'">'+placeArt(peer,36)+'<span>'+facilityName(peer)+'</span><b>'+icon(flowStyles[flowKind(e)].symbol,13)+e.label+'</b>'+icon('next',14)+'</button>'
      }
    }
    out+='<p>'+(view==='cash'&&p.contract?p.contract:notes)+'</p>'
    if(code)out+='<button class="gb" data-gb="'+code+'">'+icon('tree',16)+itemName(code)+'</button>'+action('locate',division,'在行业地图中查看 '+compact(division))
    if(code){
      const adjacent=examplesByCode(code).filter(r=>r.id!==route&&!g.routes?.has(r.id)&&!chainMap.options(id).some(o=>o.route===r.id))
      if(adjacent.length)out+='<div class="sub">同行业举例 · 另开路线</div><div class="directCards">'+adjacent.slice(0,4).map(r=>'<button data-route="'+r.id+'" data-other="'+f.name+'">'+itemArt(r.id,36)+r.name+icon('next',13)+'</button>').join('')+'</div>'
    }
    const site=sites.find(s=>s.route!==route)
    if(site)out+=action('route',site.route,'单独查看'+networkName(site.route))
  }
  out+=sep+'<small>代表性路径，省略部分工序。位置和动效仅表示交付顺序，交易安排为示例。</small>'
  const cites=new Set([...(productDescriptions[displayRoute()]?.[id]?[]:f.citations||[]),...(p.citations||[])])
  if(cites.size)out+=refs(...cites)
  $('article').innerHTML=out
}

function shortage(g){
  const affected=new Set(),stopped=new Set()
  if(view!=='stop')return {affected,stopped}
  const queue=[focusId]
  while(queue.length){
    const node=queue.shift()
    for(const e of g.edges.filter(e=>e.a===node)){
      if(focusId==='packing'&&e.b==='bakery')continue
      stopped.add(e)
      if(e.b===focusId||affected.has(e.b))continue
      affected.add(e.b)
      // Loss of new equipment need not stop installed machinery. Other generators
      // may compensate for one outage on a grid, so stop propagation there.
      if(flowKind(e)!=='equipment'&&flowKind(e)!=='payment'&&e.b!=='grid'&&!(route==='cross'&&e.b==='ctrl'))queue.push(e.b)
    }
  }
  return {affected,stopped}
}
function positions(g){
  const tall=W/H<.99,small=W<650,detail=!$('panel').hidden
  const inset=small?10:22
  const top=(W<760?119:92)+(view==='cash'||view==='stop'?22:0)
  const bottom=detail?26:small?118:132
  const spaceW=W-2*inset,spaceH=Math.max(155,H-top-bottom)
  const span=tall?spaceH:spaceW,breadth=tall?spaceW:spaceH
  const cell=span/g.main.length
  const center=tall?W/2:top+spaceH*.505
  const size=Math.min(cell*(tall?.76:.69),breadth*(tall?.31:.355),240)
  const out={}
  for(const {id,i,lane,offset} of g.points){
    const u=(i+.5+offset)*cell+(tall?top:inset)
    const v=center+lane*breadth*(tall?.355:.337)
    out[id]={x:tall?v:u,y:tall?u:v,w:lane?size*(tall?.78:.72):size,side:!!lane}
  }
  return {coords:out,tall,size}
}
function supplyArrow(e,i,coords,stopped,selected,tall,bounds,animating,related=selected){
  const p=coords[e.a],q=coords[e.b]
  const dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy))
  const nx=dx/len,ny=dy/len
  const major=e.role==='main',vertical=Math.abs(ny)>.74,small=W<680||p.w<87
  const bend=e.geoBend??((e.bend||0)*(p.w+q.w)/279*(tall?-1:1))
  const cx=(p.x+q.x)/2-ny*bend*1.65,cy=(p.y+q.y)/2+nx*bend*1.65
  const trim=(pos)=>{
    const x=cx-pos.x,y=cy-pos.y,m=Math.max(1,Math.hypot(x,y))
    if(pos.badge){
      const k=Math.min(.95,(pos.w/2+3)/(Math.abs(x)||1),(pos.h/2+3)/(Math.abs(y)||1))
      return {x:pos.x+x*k,y:pos.y+y*k}
    }
    const label=y/m>.57?Math.min(17,pos.w*.16):0
    const d=Math.min(m*.84,pos.w*(Math.abs(y/m)>.74?.34:.42)+label+1)
    return {x:pos.x+x*d/m,y:pos.y+y*d/m}
  }
  const l=trim(p),r=trim(q)
  const a=l.x,b=l.y,c=r.x,d=r.y
  const ax=(a+c)/4+cx/2,ay=(b+d)/4+cy/2,angle=Math.atan2(d-cy,c-cx)*180/Math.PI
  const kind=e.pricing?'payment':flowKind(e),color=e.pricing?'#b8660f':stopped?'#bf4533':edgeColor(e)
  const path='M'+a+' '+b+' Q'+cx+' '+cy+' '+c+' '+d
  const speed=major?'3s':'3.4s'
  const art=view==='cash'||e.pricing?cargoArt('¥'):transferGlyph(e.source||e)
  const segment=Math.hypot(c-a,d-b)+Math.abs(bend)*.6
  const iconScale=Math.min(small?.73:major?1.05:.91,segment/55)
  const token=art&&iconScale>=.51
    ?'<g class="parcelIcon" transform="scale('+iconScale+')"><circle r="12.6" fill="#fffef7" stroke="#154b4025"/>'+art+'</g>'
    :'<circle class="parcel" r="'+(small?2.8:3.6)+'"/>'
  const pulses=stopped||segment<18||animating?'':reduced.matches?'<g transform="translate('+ax+' '+ay+')">'+token+'</g>':
    '<g pointer-events="none">'+token+'<animateMotion dur="'+speed+'" keyPoints=".08;.87" keyTimes="0;1" calcMode="linear" begin="-'+((i*1.62+.35)%2.7)+'s" repeatCount="indefinite" path="'+path+'"/></g>'
  const handoffNames={'鲜奶配送':'配送服务','冷链到店':'鲜奶到店','冷藏到店':'低温配送服务'}
  const text=e.pricing?'¥ '+(language.english()?language.text(e.label):e.label):e.bridge&&/烘焙豆/.test(e.label)?'经烘焙':handoffNames[e.label]||e.label
  const fs=small?10:major?13:12
  const tw=language.units(text)*fs+(small?9:14),th=fs+8
  const gap=small?15:20
  const candidates=vertical?[[tw/2+7,0],[-tw/2-7,0],[tw/2+5,-12],[-tw/2-5,12],[tw/2+8,14],[-tw/2-8,-14]]:[[0,-gap],[0,gap],[12,-gap-4],[-12,gap+4],[-8,-gap-12],[8,gap+12]]
  if(related)candidates.push([0,-gap-19],[0,gap+19],[tw/2+11,0],[-tw/2-11,0])
  let caption=''
  if(!animating&&(selected||!p.badge||segment>43||related&&segment>24)&&(selected||!chainMap.count()||p.w>62||q.w>70||related||segment>52)){
    for(const [sx,sy] of candidates){
      const x=clamp(ax+sx,tw/2+2,W-tw/2-2),y=ay+sy
      if(Math.abs(x-ax)>Math.abs(sx)+4||Math.abs(x-ax)<Math.abs(sx)-10||y<0||y>H)continue
      const rect={x,y,w:tw/2+1,h:th/2+1}
      if(!selected&&bounds.some(t=>Math.abs(t.x-x)<t.w+rect.w&&Math.abs(t.y-y)<t.h+rect.h))continue
      bounds.push(rect)
      caption='<g class="cargo" transform="translate('+x+' '+y+')"><rect x="'+(-tw/2)+'" y="'+(-th/2)+'" width="'+tw+'" height="'+th+'" rx="7"/><text y=".35em" font-size="'+fs+'" text-anchor="middle">'+text+'</text></g>'
      break
    }
  }
  // Keep later captions clear of moving cargo, especially on parallel arcs.
  if(!animating&&(chainMap.count()||p.badge)&&segment>35){
    for(const t of [.24,.5,.76]){
      const s=1-t
      bounds.push({x:s*s*a+2*s*t*cx+t*t*c,y:s*s*b+2*s*t*cy+t*t*d,w:8,h:8})
    }
  }
  const title=facilityName(e.payer||e.a)+' → '+facilityName(e.payee||e.b)+' · '+flowStyles[kind].name+' · '+e.label
  return '<g role="button" tabindex="0" aria-label="'+title+'" class="transfer '+kind+' '+(major?'primary ':'')+(stopped?'stalled ':'')+(related?'related':'')+'" '+(e.pricing?'data-ec-bill':'data-transfer')+'="'+i+'" style="--paint:'+color+'"><title>'+title+'</title>'+
    '<path class="underlay" d="'+path+'"/><path class="stream" d="'+path+'"/>'+pulses+
    '<path class="arrowpoint" d="M1 0 L-10 -5.7 L-8 0 L-10 5.7Z" transform="translate('+c+' '+d+') rotate('+angle+') scale('+(small?.72:1)+')"/>'+
    '<path class="widehit" d="'+path+'"/>'+caption+
    (stopped?'<g class="stopx" transform="translate('+ax+' '+ay+')"><circle r="9"/><path d="M-3 -3L3 3M-3 3L3 -3"/></g>':'')+'</g>'
}
function showProductGraph(){
  const g=graph(),merged=chainMap.active()&&chainMap.count()
  const data=merged?chainMap.positions(g):positions(g)
  chainMap.animate(g,data,(result,moving=false)=>paintProduct(g,result,moving,merged))
}
function paintProduct(g,{coords,tall,size},animating,merged){
  productLayout={g,coords}
  const outage=shortage(g)
  let emph=panelMode()&&view!=='scale'?highlight():focusId
  if(view==='shock'&&eventId==='box')emph='packing'
  if(view==='shock'&&eventId==='power')emph='grid'
  if(view==='shock'&&route==='milk'&&eventId==='chip')emph='ctrl'
  const selectedEdge=emph.startsWith('~')?g.edges[Number(emph.slice(1))]:null
  const trace=merged?chainMap.connection():null
  const relevant=new Set(trace?.sites)
  const target=merged&&!emph&&view==='chain'?g.layers[chainMap.highlight()]?.route:null
  // Keep the service flowing back to the sender visible alongside the goods.
  const relevantEdge=e=>trace?trace.sites.has(e.a)&&trace.sites.has(e.b):target?e.routes.includes(target):selectedEdge?e===selectedEdge:e.a===emph||e.b===emph
  for(const e of g.edges)if(relevantEdge(e)){relevant.add(e.a);relevant.add(e.b)}
  const screening=(trace||target||emph)&&relevant.size&&view!=='stop'
  boxScene.classList.toggle('traced',!!trace)
  $('paths').classList.toggle('focused',!!screening)
  $('paths').removeAttribute('aria-hidden')
  const bounds=[],addButtons=[]
  $('markers').innerHTML=g.points.map(({id,i,lane,layer})=>{
    const p=coords[id],selected=id===emph||selectedEdge&&relevant.has(id)
    if(p.hide)return ''
    const trouble=outage.affected.has(id),closed=view==='stop'&&selected
    p.faint=!!(screening&&!relevant.has(id))||!!closed
    const w=Math.max(13,p.w*.94),h=Math.max(13,p.w*.73)
    const status=closed?'断供':trouble?'受影响':''
    const name=facilityName(id)
    const pos='left:'+p.x+'px;top:'+p.y+'px;width:'+w+'px;height:'+h+'px'
    const tag=Math.max(14,p.w*.294)
    const style=pos+';--tag-y:'+tag+'px'
    const options=view==='chain'?chainMap.options(id):[]
    const small=size<98||W<660||p.w<100
    const onPath=trace?.sites.has(id)
    const tiny=trace&&!onPath||merged&&p.w<43&&!selected&&(!p.shared||p.w<26)&&!onPath
    if(!tiny)bounds.push({x:p.x,y:p.y+tag,w:Math.max(w*.42,language.units(name)*(small?5.5:6.9)+9),h:small?10:14})
    bounds.push({x:p.x,y:p.y-p.w*.05,w:p.w*.32,h:p.w*.23})
    if(options.length&&!animating&&!p.faint&&(!tiny||selected)&&(!trace||p.w>55)){
      const opt=options[0]
      let x=p.x+Math.max(18,p.w*.31),y=p.y-Math.max(17,p.w*.255)
      if(merged){
        const endpoints=g.edges.filter(e=>e.a===id||e.b===id).map(e=>{
          const other=coords[e.a===id?e.b:e.a],dx=other.x-p.x,dy=other.y-p.y
          const bend=(e.bend||0)*(p.w+other.w)/279*(tall?-1:1)*(e.a===id?1:-1)*1.65/(Math.hypot(dx,dy)||1)
          return Math.atan2(dy*.5+dx*bend,dx*.5-dy*bend)
        })
        const free=angle=>endpoints.every(theta=>Math.cos(theta-angle)<.915)
        const delta=[-.68,-2.46,-1.57,-.35,-2.8].find(free)
        if(delta!=null){
          x=p.x+Math.cos(delta)*Math.max(24,p.w*.415)
          y=p.y+Math.sin(delta)*Math.max(24,p.w*.392)
        }
      }
      const hint='从'+name+'展开'+networkName(opt.route)
      if(x<W-7&&y>5){
        addButtons.push('<button class="growDot '+(small?'compact':'')+'" style="left:'+x+'px;top:'+y+'px" data-grow="'+id+':'+opt.route+'" aria-label="'+hint+'" title="'+hint+'">'+icon('plus',15)+'</button>')
        bounds.push({x,y,w:12,h:12})
      }
    }
    const tagNum=lane||layer?'':view==='cash'?'<b class="yuan">¥</b>':'<b>'+(i+1)+'</b>'
    const classes=[lane||layer?'secondary':'',selected?'chosen':'',p.faint?'faint':'',closed?'broken':'',trouble?'affected':'',small?'mini':'',tiny?'tiny':'',p.shared?'joint':'',p.added?'newSite':'']
    if(onPath)classes.push(id===trace.a||id===trace.b?'pathEnd':'pathSite')
    return '<button class="station '+classes.join(' ')+'" style="'+style+'" data-fac="'+id+'" aria-label="'+name+(status?' · '+status:'')+'">'+
      (!theatre?placeArt(id,w*.76):'')+'<span>'+tagNum+name+'</span>'+(status?'<em>'+status+'</em>':'')+'</button>'
  }).join('')+addButtons.join('')
  const lineOrder=g.edges.map((e,i)=>({e,i}))
  // Long bypasses run behind the short handoffs. Focused edges stay in front.
  if(merged)lineOrder.sort((a,b)=>Number(relevantEdge(a.e))-Number(relevantEdge(b.e))||Math.abs(b.e.bend)-Math.abs(a.e.bend))
  $('paths').innerHTML=lineOrder.map(({e,i})=>supplyArrow(e,i,coords,outage.stopped.has(e),relevantEdge(e)&&!target&&!trace,tall,bounds,animating||trace&&!relevantEdge(e),relevantEdge(e))).join('')
  if(theatre)theatre.draw(g.points,coords)
  if(journeyIndex>=0)markStep()
  else if(view==='stop'){
    const limited=g.edges.some(e=>e.a===focusId&&['equipment','payment'].includes(flowKind(e)))
    const description=focusId==='packing'?'影响盒装奶，奶油仍可交付':limited?'已有设备或资金可暂时缓冲':outage.affected.has('grid')?'其他电源或可补足缺口':route==='cross'&&focusId==='fab'?'完好的控制器仍可使用':'可能波及 '+outage.affected.size+' 个环节'
    $('follow').innerHTML='<div class="failure"><strong>'+facilityName(focusId)+'断供</strong><span>'+description+'</span><button data-mode="chain">恢复</button>'+(['milk','phone','cross'].includes(route)?'<button data-case="1">案例</button>':'')+'</div>'
  }
}
function markStep(){
  const {g}=productLayout,id=g.main[journeyIndex],step=g.edges[journeyIndex]
  for(const b of $('markers').children)b.classList.toggle('tracing',(b.dataset.fac||b.querySelector('[data-fac]')?.dataset.fac)===id)
  $('paths').classList.add('focused')
  for(const [i,el] of Array.from($('paths').children).entries()){
    const edge=g.edges[+(el.dataset.transfer??i)]
    el.classList.toggle('related',edge.b===id||edge.a===id&&edge.role==='main')
  }
  const next=journeyIndex<g.main.length-1
  const label=next?facilityName(id)+'　→　'+step.label+'　→　'+facilityName(step.b):facilityName(id)+' · 到达主线终点'
  $('follow').innerHTML='<div class="walking"><b>'+(journeyIndex+1)+' / '+g.main.length+'</b><span>'+label+'</span><button data-walk="1">'+(!next?'重播':journeyPaused?'继续':'暂停')+'</button><button class="finish" data-endwalk="1" aria-label="退出演示">'+icon('x',15)+'</button></div>'
}
function walk(){
  if(journeyIndex<0||journeyIndex===graph().main.length-1){
    stopJourney()
    if(focusId||view!=='chain')setMode('chain')
    journeyIndex=0
  }else journeyPaused=!journeyPaused
  function tick(){
    clearTimeout(journeyTimer)
    markStep()
    if(!journeyPaused&&journeyIndex<productLayout.g.main.length-1)journeyTimer=setTimeout(()=>{journeyIndex++;tick()},2350)
  }
  tick()
}
function productClick(b,d){
  chainMap.press(d)
  if('products' in d)openLibrary()
  if(d.linkSearch)openLibrary('','',false,true)
  if(d.mode)setMode(d.mode)
  if(d.fac)visitPoint(d.fac)
  if('unfocus' in d)closeProductDetail()
  if('transfer' in d){
    const e=productLayout.g.edges[+d.transfer]
    visitPoint(view==='stop'?e.a:'~'+d.transfer)
  }
  if(d.walk)walk()
  if(d.endwalk)setMode('chain')
  if(d.case){
    eventId=route==='phone'?'screen':route==='cross'||focusId==='ctrl'?'chip':focusId==='grid'?'power':'box'
    setMode('shock')
  }
}

// Drag an individual miniature without changing the reading order.
let spin=null
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.station')
  if(!el||e.button!==0)return
  spin={el,id:el.dataset.fac,x:e.clientX,turned:false}
  el.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
  if(!spin)return
  const dx=e.clientX-spin.x
  if(!spin.turned&&Math.abs(dx)<5)return
  spin.turned=true;spin.x=e.clientX
  if(theatre)theatre.rotate(spin.id,dx)
})
document.addEventListener('pointerup',()=>{
  if(spin?.turned){
    const el=spin.el,skip=e=>e.stopPropagation()
    el.addEventListener('click',skip,{once:true})
    setTimeout(()=>el.removeEventListener('click',skip),200)
  }
  spin=null
})
document.addEventListener('pointercancel',()=>{spin=null})

$('paths').addEventListener('keydown',e=>{
  if(e.target.matches('[data-ec-bill]')&&['Enter',' '].includes(e.key)){e.preventDefault();econMap.press(e.target.dataset);return}
  if(!e.target.matches('[data-transfer]')||!['Enter',' '].includes(e.key))return
  e.preventDefault();productClick(e.target,e.target.dataset)
})
