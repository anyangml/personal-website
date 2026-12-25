// The atlas has three physical scales. A relationship or a story is a reading mode.
let page='world', key='', division='', relation=null, filter=-1, direction="both"
const colors=['#bd5423','#1964b7','#823baa']
const internal=()=>page==='edge'&&relation.a===relation.b
const isFar=()=>page==='world'||page==='sector'||page==='edge'&&!internal()
const short=code=>shortNames[+code-1]
const compact=code=>code+' '+short(code)
const abbrev=tag=>tag+' '+regions[tag][2]
const action=(attr,value,caption,cls='deep')=>'<button class="'+cls+'" data-'+attr+'="'+value+'">'+caption+icon('arrow',16)+'</button>'
const dot=n=>'<i class="dot" style="--clr:'+colors[n]+'"></i>'
const homeButton='<button data-home="1">'+icon('globe',17)+'全景</button>'
const menuButton=(attr,value,caption,pressed)=>'<button data-'+attr+'="'+value+'" aria-pressed="'+pressed+'">'+caption+'</button>'
const mapNote='<p class="note">箭头从提供方指向接收方。图中列举可能发生的往来，条数和线宽不代表交易规模。</p>'
const kindOf=e=>dot(e.kind)+kindNames[e.kind]
const records=(code,section=false)=>flows.filter(e=>section?(e.a===code||e.b===code)&&e.a!==e.b:e.from===code||e.to===code)
function go(next,k='',d='',edge=null,saved=false){
  if(!saved)visits.before()
  stopJourney()
  if(next!=='story'){route='all';chainMap.reset();city.reset();focusId='';view='chain'}
  page=next;key=k;division=d;relation=edge;direction="both"
  filter=-1
  refresh()
  visits.next()
}
function previous(){visits.back()}
function locate(id){
  if(regions[id])go('sector',id)
  else if(divisionCases[id])go('division',codeRegion[id],id)
  else if(id==='milk'||id==='phone')selectRoute(id)
  else if(mapRoute(id))selectRoute(mapRoute(id),id)
}
function connectionsList(code,section=false){
  const all=records(code,section)
  const first=section?'a':'from',last=section?'b':'to'
  let html=''
  for(const inward of [true,false]){
    if(section&&direction!=='both'&&direction!==(inward?'in':'out'))continue
    const list=all.filter(e=>e[inward?last:first]===code)
    if(!list.length)continue
    html+='<h3 class="relationHead">'+(inward?'谁提供支持':'交付给谁')+'<em>'+list.length+' 条示例</em></h3>'
    for(const e of list){
      const label=section?abbrev(e[inward?'a':'b']):compact(e[inward?'from':'to'])
      html+='<button class="flowrow" data-flow="'+e.id+'">'+dot(e.kind)+'<span>'+label+'</span><strong>'+e.label+'</strong>'+icon('next',14)+'</button>'
    }
  }
  return html
}
function sectorPanel(){
  const kids=children.get(key),inside=page==='district'
  $('chapter').textContent=abbrev(key)
  $('views').innerHTML=menuButton('sector',key,'跨行业联系',!inside)+menuButton('district',key,'下辖 '+kids.length+' 个大类',inside)+menuButton('gb',key,'国标目录',false)
  let html=regions[key][2]===regions[key][4]?'':'<small class="official">国标全称　'+regions[key][4]+'</small>'
  if(inside){
    html+=libraryJump(key)
    html+='<p>每个大类选取一处代表场景。点地标看它需要什么、交付给谁。</p>'
    for(const code of kids){
      const [,place,output]=divisionCases[code]
      html+='<button class="step" data-locate="'+code+'"><b>'+code+'</b><span>'+industryNames[code]+'<small>'+place+' · '+output+'</small></span>'+icon('next',15)+'</button>'
    }
  }else{
    html+='<p>'+regions[key][3]+'</p>'+action('district',key,'放大看 '+kids.length+' 个大类','enter')+libraryJump(key)
    const productsHere=staples.filter(id=>graphFor(id).points.some(p=>codeRegion[facilities[p.id].code.slice(0,2)]===key))
    if(productsHere.length)html+='<small class="sub">这个门类参与的精选路线</small>'+productEntries(productsHere)
    html+='<div class="direction">'+[['both','全部'],['in','只看来源'],['out','只看去向']].map(([v,t])=>menuButton('direction',v,t,direction===v)).join('')+'</div>'
    html+='<small>图上同方向的往来合并显示，点下方条目看具体交付。</small>'+connectionsList(key,true)+mapNote
  }
  $('article').innerHTML=html+refs('gb')
}
function divisionPanel(){
  const [tag,spot,output,inputs,users,insight]=divisionCases[division]
  $('chapter').textContent=compact(division)
  $('views').innerHTML=menuButton('district',key,'同门类大类',false)+menuButton('gb',tag,'国标归属',false)+menuButton('sector',key,'跨行业联系',false)
  let html=division==='52'?shopView.district():siteView.district(division)
  html+=routeCards(routesForScene(division))
  html+='<h3>'+spot+' · '+output+'</h3>'
  html+='<div class="localChain">'+[['投入',inputs],['场所',spot],['产出',output],['去向',users]].map(([t,name])=>'<div><small>'+t+'</small><b>'+name+'</b></div>').join('')+'</div>'
  html+='<p>'+insight+'</p><button class="gb" data-gb="'+tag+'">'+icon('tree',15)+'示例小类　'+itemName(tag)+'</button>'
  html+=libraryJump(division)
  const trips=productMatches(division)
  if(trips.length)html+='<small class="sub">这个大类参与的精选路线</small>'+productEntries(trips)
  if(['14','39','40'].includes(division))html+=linkTo('cross','芯片的两种去向')
  html+=sep+'<h3>'+compact(division)+' · 上下游</h3><small>下列往来覆盖整个大类，可能涉及其他场所或产品。</small>'
  $('article').innerHTML=html+connectionsList(division)+mapNote+refs('gb')
}
function edgePanel(){
  const e=relation
  $('chapter').textContent=e.label
  $('views').innerHTML=''
  let html='<div class="type">'+kindOf(e)+' · 教学示例</div><h3>'+compact(e.from)+' → '+compact(e.to)+'</h3><p>'+e.why+'</p>'
  for(const [id,role] of [[e.from,'提供方'],[e.to,'接收方']]){
    const k=codeRegion[id]
    html+='<section class="endpoint"><small>'+role+' · '+abbrev(k)+'</small><strong>'+itemName(id)+'</strong>'+action('locate',id,'进入这个大类')+action('sector',k,'看门类关联')+'</section>'
  }
  const related=routesForFlow(e)
  if(related.length)html+='<div class="sub">沿着交付方向看整条链</div>'+routeCards(related)
  html+='<small>地标代表所属行业，具体交付以文字为准。付款方向可能与交付相反，公共协作有时不涉及买卖。</small>'
  $('article').innerHTML=html+refs('gb')
}
function navigation(){
  const far=isFar(),story=page==='story'
  $('panel').hidden=page==='world'
  boxScene.dataset.page=page
  productNav(story)
  $('shopPreview').hidden=page!=='shop'
  $('siteDock').hidden=page!=='site'
  $('firstSite').hidden=page!=='world'||!world
  if(page==='shop'||page==='site'){
    $('routes').innerHTML=''
    $('tip').textContent=''
    return
  }
  if(story){$('routes').innerHTML='';return}
  $('close').title='回到全景';$('close').setAttribute('aria-label','回到全景')
  $('tip').textContent=({world:'20 个门类 · 97 个大类 · 829 个业务节点　放大探索',sector:'选中门类，查看它与其他行业的往来',edge:relation?(internal()?abbrev(key)+'内部 · ':'跨门类 · ')+compact(relation.from)+' → '+compact(relation.to):'',district:'点选场所，了解投入、产出和去向',division:'点产品看上下游',story:'产品路线 · 场所按生产环节重新排列'})[page]
  $('level').innerHTML='<button data-back="1">'+icon('next',14)+'返回</button><span>'+({sector:'GB/T 4754—2017　门类',district:'GB/T 4754—2017　大类',division:abbrev(key||'C')+'　/　'+division,story:'产品路线',edge:'行业之间'})[page]+'</span>'
  let nav=''
  if(page==='world')nav=menuButton('kind',-1,'全部类型',filter<0)+kindNames.map((n,i)=>menuButton('kind',i,dot(i)+n,i===filter)).join('')
  else{
    nav=homeButton
    if(page==='edge')nav+=menuButton('locate',relation.from,compact(relation.from),false)+icon('arrow',14)+menuButton('locate',relation.to,compact(relation.to),false)
    else{
      nav+=menuButton('sector',key,abbrev(key),page==='sector')
      if(far)nav+=menuButton('district',key,'放大看大类 '+icon('plus',14),false)
      else nav+=menuButton('district',key,children.get(key).length+' 个大类',page==='district')
      if(division)nav+=menuButton('locate',division,compact(division),true)
    }
  }
  $('routes').innerHTML=nav
}
function refresh(preserve=false){
  hoverPause=performance.now()+460
  navigation()
  if(!preserve)$('article').scrollTop=0
  document.documentElement.style.setProperty('--accent','#116b56')
  if(page==='story'){
    const previousTop=$('article').scrollTop
    productDetail()
    $('article').scrollTop=preserve?previousTop:0
  }
  if(page==='sector'||page==='district')sectorPanel()
  if(page==='division')divisionPanel()
  if(page==='shop')shopView.panel()
  if(page==='site')siteView.panel()
  if(page==='edge')edgePanel()
  econMap.render(preserve)
  layout()
}
library.init()
shopView.init()
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-flow],[data-transfer],[data-ec-bill]')
  if(!b)return
  const d=b.dataset
  econMap.press(d)
  if(d.lens||d.ecoGrowth||d.ecoYear||d.ecBill!=null||d.payStep||d.payPrice||d.payMetric)return
  city.press(d)
  shopView.press(d)
  siteView.press(d)
  if(page==='site'&&b.id==='close')return siteView.leave()
  if(page==='shop'&&b.id==='close')return locate('52')
  if(page==='story'&&b.id==='close')return closeProductDetail()
  productClick(b,d)
  if(d.route){
    if($('trips').open)visits.before()
    const origin=d.other&&page==='story'?networkName(route)+' · '+d.other:''
    if(catalog.open)catalog.close()
    $('trips').close()
    selectRoute(d.route,d.match||'',origin)
  }
  if('library' in d)openLibrary(d.library)
  if('librarySearch' in d)openLibrary('',$('lookup').value)
  if(d.event){eventId=d.event;refresh(true)}
  if(d.part){part=Number(d.part);refresh(true)}
  if(d.zoom)zoomBy(+d.zoom,W/2,H/2,true)
  if(d.gb)openDirectory(d.gb)
  if(d.home||['home','close'].includes(b.id)){filter=-1;go('world')}
  if(d.back)previous()
  if('kind' in d){filter=Number(d.kind);navigation();layout()}
  if(d.direction){direction=d.direction;sectorPanel();layout()}
  if(d.sector)go('sector',d.sector)
  if(d.district)go('district',d.district)
  if(d.locate&&!catalog.contains(b))locate(d.locate)
  if('flow' in d){
    const f=flows[+d.flow]
    go('edge',f.a,'',f)
  }
  if(b.id==='refit')city.active()?city.refit():fit()
  if(b.id==='guide')$('help').showModal()
  if(b.id==='stories')openLibrary()
  if(b.id==='endTrips')$('trips').close()
  if(b.id==='dismiss')$('help').close()
})
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
    if(econMap.active())return econMap.press({lens:'base'})
    if(page==='story'&&(journeyIndex>=0||view!=='chain'||focusId))setMode('chain')
    else if(page==='site'&&!visits.depth())siteView.leave()
    else if(page==='shop'&&!visits.depth())locate('52')
    else previous()
  }
  if(page==='story'){
    const applyZoom=city.active()?city.zoom:chainMap.zoom
    if(e.key==='+'||e.key==='=')applyZoom(1.35)
    if(e.key==='-')applyZoom(.74)
    return
  }
  if(e.key==='+'||e.key==='=')zoomBy(1.23,W/2,H/2,true)
  if(e.key==='-')zoomBy(1/1.23,W/2,H/2,true)
})
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target===d&&!(e.clientX>=d.getBoundingClientRect().left&&e.clientX<=d.getBoundingClientRect().right&&e.clientY>=d.getBoundingClientRect().top&&e.clientY<=d.getBoundingClientRect().bottom))d.close()
}))

const T=THREE,canvas=$('view'),boxScene=$('scene')
const camera=new T.OrthographicCamera(-34,34,20,-20,1,205),scene=new T.Scene()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motion={x:0,y:0,z:0,yaw:0,pitch:.69,width:69}
let target={...motion},W=1,H=1,world,renderer,dirty=true,links=[],pins=[],ids=[],last=0
let hoverPause=0,portrait=false,baseWidth=69,initialized=false,wheelPause=0,overId=''
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const vec=new T.Vector3()
function project(x,y,z){
  vec.set(x,y,z).project(camera)
  return {x:(1+vec.x)*W/2,y:(1-vec.y)*H/2}
}
function fit(snap=false){
  if(!world)return
  const ratio=W/H,far=isFar()
  const [x,z]=far?[0,0]:regions[key]
  const usable=clamp((H-(page==='world'&&W<821?226:W<620?145:182))/H,.48,.91)
  const frame=portrait?46:71
  const depth=portrait?62:44.5
  const sine=clamp(usable*frame/ratio/depth,.49,portrait?.91:.85)
  let pitch=far?Math.asin(sine):.91
  let width=far?Math.max(frame,depth*sine*ratio/usable):Math.max(12,8.65*Math.sin(pitch)*ratio/usable)
  let focusX=x,focusZ=z,y=far?.67:.5
  if(page==='world'&&W<821)y-=33*width/W/Math.cos(pitch)
  if(page==='division'){
    const s=world.sites[division]
    pitch=.53
    width=s.s*Math.max(11.4,7.6*ratio/usable)
    y=s.y+Math.max(.77*s.s,s.h*.39)
    focusX=s.x;focusZ=s.z
  }
  baseWidth=width
  target={x:focusX,y,z:focusZ,pitch,width,yaw:portrait?-Math.PI/2:0}
  motion.yaw=target.yaw+Math.atan2(Math.sin(motion.yaw-target.yaw),Math.cos(motion.yaw-target.yaw))
  if(snap||!initialized)Object.assign(motion,target)
  initialized=true;dirty=true
}
function layout(){
  W=Math.max(1,boxScene.clientWidth);H=Math.max(1,boxScene.clientHeight)
  if(!world){
    $('markers').innerHTML='';$('paths').innerHTML=''
    if(page==='story')showProductGraph()
    return
  }
  renderer.setSize(W,H,false)
  world.sea.material.uniforms.h.value=H*renderer.getPixelRatio()
  city.setup()
  if(city.active())return
  if(page==='story'){
    $('context').innerHTML='';$('brief').hidden=true
    ids=[];links=[];pins=[]
    theatre??=buildProductScene(T,world)
    showProductGraph()
    initialized=false
    return
  }
  $('paths').classList.remove('focused')
  portrait=isFar()&&W/H<.94
  renderer.shadowMap.needsUpdate=true
  ids=world.show(isFar()?'':key,division,null,portrait,internal()?[relation.from,relation.to]:null)
  fit()
  displayMarkers()
}
function resize(){
  if(boxScene.clientWidth===W&&boxScene.clientHeight===H)return
  layout()
}
function drawLinks(){
  if(econMap.active()){$('paths').innerHTML='';links=[];return}
  let ex=[]
  if(page==='world'||city.overview()&&!isFar())ex=flows.filter(e=>e.primary&&(filter<0||filter===e.kind))
  if(page==='sector'){
    const pairs=new Set()
    for(const e of records(key,true)){
      if(direction==='in'&&e.b!==key||direction==='out'&&e.a!==key)continue
      if(!pairs.has(e.a+e.b))ex.push(e)
      pairs.add(e.a+e.b)
    }
  }
  if(page==='edge'&&!internal())ex=[relation]
  const markup=ex.map(e=>{
    const attr=page==='edge'?'':'data-flow="'+e.id+'"'
    const note=page==='world'&&[0,3,9,10,18,22,28].includes(e.id)
       ?'<g class="flowNote"><rect rx="7" x="'+(-6-language.units(e.label)*6)+'" y="-12" width="'+(12+language.units(e.label)*12)+'" height="19"></rect><text text-anchor="middle" y="2">'+e.label+'</text></g>':''
    return '<g class="connector" '+attr+' style="--clr:'+colors[e.kind]+'"><path class="under"/><path class="strand"/><path class="head"/><path class="pick"/>'+note+'</g>'
  }).join('')
  $('paths').innerHTML=markup
  links=Array.from($('paths').children,(el,i)=>({el,e:ex[i],dual:ex.some(r=>r.a===ex[i].b&&r.b===ex[i].a)}))
}
function displayMarkers(){
  if(!world)return
  $('brief').hidden=true;overId=''
  drawLinks()
  const far=isFar()||city.overview()
  const relevant=new Set(links.flatMap(({e})=>[e.a,e.b]))
  if(page==='edge'||page==='sector')relevant.add(key)
  const quiet=id=>!econMap.active()&&far&&(page!=='world'||filter>=0)&&!relevant.has(id)
  const single=page==='division'&&!far
  const compactMode=far?W/(portrait?4:5)<100:W<705&&ids.length>10
  const active=key
  $('markers').innerHTML=ids.map((id,i)=>{
    const label=far?regions[id][2]:single?divisionCases[id][2]:short(id)
    const badge=id
    const full=far?itemName(id):industryNames[id]+' · '+divisionCases[id][1]
    const classes=['tag',compactMode?'small':'',quiet(id)?'muted':'',id===active?'current':'',single?'single':''].join(' ')
    let attr=far&&econMap.active()&&key!==id?'data-sector="'+id+'"':far&&page==='world'?'data-geo-section="'+id+'"':'data-locate="'+id+'"'
    if(single){
      const hits=routesForScene(id)
      if(hits.length===1)attr='data-route="'+hits[0].route+'" data-match="'+(hits[0].focus||'')+'"'
      else attr='data-library="'+divisionCases[id][0]+'"'
    }
    return '<button class="'+classes+'" '+attr+' data-marker="'+id+'" aria-label="'+badge+' '+(far?regions[id][4]:full)+'"><b>'+badge+'</b><span>'+label+'</span>'+(single?icon('next',14):'')+econMap.badge(id)+'</button>'
  }).join('')
  pins=Array.from($('markers').children,(el,i)=>({el,s:world.sites[ids[i]],id:ids[i]}))
  for(const {id,s} of pins)s.m.material.color.setScalar(quiet(id)?.60:1)
  if(!far)for(const id of Object.keys(regions))world.sites[id].m.material.color.setScalar(1)
  if(!city.active())contextualLinks()
  dirty=true
}
// Give the reader a way to follow a delivery without leaving the map.
function contextualLinks(){
  const el=$('context')
  el.innerHTML=''
  if(page!=='division')return
  const all=records(division)
  // Prefer the activity depicted in the representative scene when it has its own flow.
  const preferred={'01':['','03'],'03':['01','14'],'14':['03','52'],'35':['40','03'],'39':['44','52'],'40':['39','35'],'52':['14','85'],'54':['','14'],'65':['','39']}
  const [supplier,buyer]=preferred[division]||[]
  const selected=[all.find(e=>e.from===supplier&&e.to===division)||all.find(e=>e.to===division),
    all.find(e=>e.to===buyer&&e.from===division)||all.find(e=>e.from===division)]
  el.innerHTML=selected.map((e,i)=>{
    const id=i?e.to:e.from
    return '<button class="sideLink" data-flow="'+e.id+'"><small>'+(i?'大类去向':'大类来源')+' · '+e.label+'</small><b>'+compact(id)+'</b>'+icon('arrow',17)+'</button>'
  }).join('')
}
function overlay(){
  const pts={},far=isFar()||city.overview(),district=page==='district'
  const zoom=W/motion.width
  const small=far&&W<600
  for(const {el,s,id} of pins){
    const pt=project(s.x,s.y,s.z),u=zoom*s.s
    const dy=(far?2.56:district?2.64:3.2)*Math.sin(motion.pitch)*u
    el.style.transform='translate3d('+pt.x.toFixed(1)+'px,'+(pt.y+dy+(far?5:3)).toFixed(1)+'px,0) translate(-50%,-50%)'
    pts[id]={x:pt.x,y:pt.y-.66*u,r:u}
  }
  for(const {e,el,dual} of links){
    const p=pts[e.a],q=pts[e.b]
    const dx=q.x-p.x,dy=q.y-p.y,dist=Math.max(1,Math.hypot(dx,dy))
    const nx=dx/dist,ny=dy/dist
    const gap=Math.min(.34*dist,p.r*(2.74+Math.abs(nx)*.52))
    const vertical=far&&Math.abs(nx)<.34&&dist<14*p.r
    const shift=vertical?-Math.sign(ny)*Math.min(p.r*3.15,small?38:69):(dual?1:0)*Math.min(13,dist*.08)
    const px=p.x+nx*gap-ny*shift,py=p.y+ny*gap+nx*shift
    const qx=q.x-nx*gap-ny*shift,qy=q.y-ny*gap+nx*shift
    const bend=vertical?-Math.sign(ny)*Math.min(13,p.r*1.5):page==='sector'||page==='edge'?Math.min(36,dist*.075):Math.min(12,.066*dist)
    const mx=(px+qx)*.5-ny*bend,my=(py+qy)*.5+nx*bend
    const d='M'+px+' '+py+'Q'+mx+' '+my+' '+qx+' '+qy
    const tipX=(mx+qx)*.5+ny*bend*.125,tipY=(my+qy)*.5-nx*bend*.125
    const angle=Math.atan2(qy-my*.5-(py+qy)*.25,qx-mx*.5-(px+qx)*.25)*180/Math.PI
    const [under,line,head,hit]=el.children
    for(const path of [under,line,hit])path.setAttribute('d',d)
    head.setAttribute('d',small?'M4 0L-3 -4L-3 4Z':'M6 0L-4 -5L-4 5Z')
    head.setAttribute('transform','translate('+tipX+' '+tipY+') rotate('+angle+')')
    const note=el.children[4]
    if(note){
      note.setAttribute('transform','translate('+((px+qx)/2)+' '+((py+qy)/2-17)+')')
      note.style.display=Math.abs(dx)>170&&Math.abs(ny)<.26?'':'none'
    }
  }
}
function hover(id='',eid=''){
  overId=id
  for(const {e,el} of links){
    const chosen=id?e.a===id||e.b===id:eid!==''&&+eid===e.id
    el.classList.toggle('low',!!(id||eid!=='')&&!chosen)
    el.classList.toggle('lit',chosen)
  }
  for(const p of pins)p.el.classList.toggle('lit',id===p.id)
}
function brief(e,html){
  const el=$('brief')
  el.innerHTML=html;el.hidden=false
  el.style.left=clamp(e.clientX,el.offsetWidth/2+6,W-el.offsetWidth/2-6)+'px'
  el.style.top=clamp(e.clientY-25,el.offsetHeight+10,H-15)+'px'
}
for(const area of [$('markers'),$('paths'),$('article')]){
  area.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch'||performance.now()<hoverPause)return
    const b=e.target.closest('[data-flow],[data-marker],[data-locate]')
    if(!b)return
    const {flow,marker,locate}=b.dataset,id=marker||locate
    if(flow!==undefined){
      const f=flows[+flow]
      if(area===$('paths')){
        const group=page==='sector'?records(key,true).filter(t=>t.a===f.a&&t.b===f.b):[f]
        const rest=group.length>1?' 等 '+group.length+' 项':''
        brief(e,compact(f.from)+' → '+compact(f.to)+'<b>'+f.label+rest+'</b>')
      }
      if(area===$('article')&&page==='sector')hover(f.a===key?f.b:f.a)
      else hover('',flow)
    }else if(id){
      hover(id)
      if(area===$('markers')&&page==='district'&&divisionCases[id])brief(e,itemName(id)+'<b>'+divisionCases[id][1]+'</b>')
      else if(area===$('markers')&&isFar())brief(e,itemName(id)+'<b>'+children.get(id).length+' 个大类</b>')
    }
  })
  area.addEventListener('pointerout',e=>{
    const b=e.target.closest('[data-marker],[data-flow],[data-locate]')
    if(!b||b.contains(e.relatedTarget))return
    $('brief').hidden=true;hover()
  })
}
function render(now){
  if(!city.active())return
  const dt=clamp(now-last,1,67);last=now
  let moving=city.animate(now)
  if(!moving)for(const k in target){
    const d=target[k]-motion[k]
    if(Math.abs(d)>.00045){
      motion[k]+=d*(reduced.matches?1:1-Math.exp(-dt*.012))
      moving=true
    }else if(d){motion[k]=target[k];dirty=true}
  }
  const operating=city.animateFloor(now)
  if(!dirty&&!moving){
    if(operating)renderer.render(scene,camera)
    return
  }
  const {x,y,z,pitch,yaw,width}=motion,dist=96,c=Math.cos(pitch)
  const h=width*H/W
  Object.assign(camera,{left:-width/2,right:width/2,top:h/2,bottom:-h/2})
  camera.position.set(x+dist*c*Math.sin(yaw),y+dist*Math.sin(pitch),z+dist*c*Math.cos(yaw))
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  city.render(moving);renderer.render(scene,camera);dirty=moving
}
function begin(){
  navigation()
  econMap.render()
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})}
  catch(e){$('status').hidden=false;boxScene.classList.add('no3d');new ResizeObserver(resize).observe(boxScene);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const sun=new T.DirectionalLight(0xfff2d8,2.15)
  sun.position.set(-28,48,32);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-42,right:42,top:38,bottom:-38,near:3,far:120})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00014
  scene.add(new T.HemisphereLight(0xfffcf5,0xc5d8f5,1.82),sun)
  world=buildWorld(T,scene)
  layout()
  new ResizeObserver(resize).observe(boxScene)
  renderer.setAnimationLoop(render)
}
function nearest(x,y){
  if(overId&&ids.includes(overId))return overId
  let best=ids[0],distance=Infinity
  for(const id of ids){
    const s=world.sites[id],p=project(s.x,s.y+s.h*.35,s.z)
    const score=Math.hypot(p.x-x,p.y-y)
    if(score<distance){distance=score;best=id}
  }
  return best
}
function zoomBy(factor,x=W/2,y=H/2,button=false){
  if(city.active())return city.zoom(factor,x,y)
  if(!world||!button&&performance.now()<wheelPause)return
  $('brief').hidden=true
  const next=target.width/factor
  const deeper=isFar()||page==='district'
  if(deeper&&factor>1&&((button&&page==='sector')||next<baseWidth*.63)){
    const id=(button&&key&&isFar())?key:nearest(x,y)
    wheelPause=performance.now()+500
    if(page==='district')locate(id)
    else go('district',id)
    return
  }
  if(factor<1&&next>baseWidth*(button?1.14:1.31)&&page!=='world'){
    wheelPause=performance.now()+490
    if(page==='division')go('district',key)
    else go('world')
    return
  }
  const width=clamp(next,baseWidth*.29,baseWidth*1.35)
  const a=target.yaw,s=(target.width-width)/W
  if(target.width>baseWidth&&factor<1&&page==='world')return
  const dx=(x-W/2)*s,dz=(y-H/2)*s/Math.sin(target.pitch)
  target.x+=Math.cos(a)*dx+Math.sin(a)*dz
  target.z+=-Math.sin(a)*dx+Math.cos(a)*dz
  target.width=width;dirty=true
}
const fingers=new Map(),ray=new T.Raycaster()
let start=null,dragged=false
function pan(dx,dy){
  const s=motion.width/W,a=motion.yaw,b=dy/Math.sin(motion.pitch)
  target.x=Math.min(33,Math.max(-33,target.x-(dx*Math.cos(a)+b*Math.sin(a))*s))
  target.z=Math.min(25,Math.max(-25,target.z-(-dx*Math.sin(a)+b*Math.cos(a))*s))
}
function center(){
  const [a,b]=[...fingers.values()]
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a
}
canvas.onpointerdown=e=>{
  if(page==='story'&&!city.active())return chainMap.down(e)
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});start=center()
  dragged=fingers.size>1
}
canvas.onpointermove=e=>{
  if(page==='story'&&!city.active())return chainMap.move(e)
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const p=center(),dx=p.x-start.x,dy=p.y-start.y
  if(!dragged&&Math.hypot(dx,dy)<4)return
  dragged=true
  if(city.active()){
    city.panBy(dx,dy,fingers.size<2&&(e.buttons===2||e.shiftKey||e.buttons===4))
    if(fingers.size>1&&p.d&&start.d)city.zoom(p.d/start.d,p.x,p.y)
  }
  else if(fingers.size>1){pan(dx,dy);if(p.d&&start.d)zoomBy(p.d/start.d,p.x,p.y)}
  else if(e.buttons===2||e.shiftKey||e.buttons===4)pan(dx,dy)
  else{target.yaw-=dx*.007;target.pitch=Math.min(1.32,Math.max(.24,target.pitch+dy*.006))}
  start=p;dirty=true
}
canvas.onpointerup=canvas.onpointercancel=e=>{
  if(page==='story'&&!city.active())return chainMap.up(e)
  fingers.delete(e.pointerId);start=center()
  if(e.type==='pointercancel'||dragged||e.button!==0||!world)return
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-rect.left)/W-1,y:1-2*(e.clientY-rect.top)/H},camera)
  if(city.active())return city.pick(ray)

  const id=ray.intersectObjects(world.pickables,true)[0]?.object.userData.id
  if(id&&page==='division'&&id===division)$('markers').querySelector('[data-marker]')?.click()
  else if(id&&page!=='story')locate(id)
}
canvas.oncontextmenu=e=>e.preventDefault()
boxScene.addEventListener('wheel',e=>{
  if(e.target.closest('#chainTrail,#shelf,#siteDock'))return
  e.preventDefault()
  if(city.active())return city.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-300,300)*.0027),e.clientX,e.clientY)
  if(page==='story')return chainMap.wheel(e)
  const px=e.deltaY*(e.deltaMode===1?16:1)
  zoomBy(Math.exp(-clamp(px,-260,260)*.00235),e.clientX,e.clientY)
},{passive:false})
begin()

visits.start()
