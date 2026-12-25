// Navigation, camera and interaction for a growing map of connected routes.
const chainMap=(()=>{
  let steps=[],cache=null,coords=null,camera=null,frame=null,tween=null,tick=0,notice='',origin=''
  const fingers=new Map()
  let start=null,selectedLayer=-1,priorView=null,tracing=false,trace=null
  const count=()=>steps.length
  const active=()=>page==='story'&&(view==='chain'||view==='stop')
  const story=id=>libraryByRoute.get(id)
  const name=id=>story(id)?.name
  function get(){
    if(!cache||cache.layers[0]?.route!==route){
      cache=assembleChains(route,steps)
      coords=null
    }
    return cache
  }
  function raw(){
    return coords??=arrangeChains(get())
  }
  function invalidate(){cache=null;coords=null;camera=null;frame=null;tween=null;cancelAnimationFrame(tick);priorView=null;selectedLayer=-1;tracing=false;trace=null}
  function reset(){steps=[];notice='';origin='';fingers.clear();invalidate()}
  function save(){return {steps,camera,origin,priorView,selectedLayer,notice,tracing}}
  function restore(s){
    reset()
    if(!s)return
    steps=s.steps||[];camera=s.camera||null;origin=s.origin||''
    priorView=s.priorView||null;selectedLayer=s.selectedLayer??-1;notice=s.notice||''
    tracing=!!s.tracing
  }
  function hash(){
    const params=new URLSearchParams()
    if(steps.length)params.set('via',steps.map(s=>[s.from,s.via,s.route,s.node].join('.')).join(','))
    if(tracing)params.set('trace','1')
    if(city.graphMode())params.set('diagram','1')
    if(view==='chain'&&focusId)params.set('at',focusId)
    return params.size?'?'+params.toString():''
  }
  function loadHash(params){
    if(params.get('diagram')==='1'&&econMap.state().mode!=='profit')city.setMode('diagram')
    const seen=new Set([route])
    for(const item of (params.get('via')||'').split(',').slice(0,libraryItems.length)){
      const [from,via,r,node]=item.split('.')
      if(!seen.has(from)||seen.has(r)||!joinOptions(from,via).some(o=>o.route===r&&node===o.node))break
      steps.push({from,via,route:r,node})
      seen.add(r)
    }
    invalidate()
    tracing=steps.length>0&&params.get('trace')==='1'
    const at=params.get('at')
    if(at&&(get().members.has(at)||/^~\d+$/.test(at)&&get().edges[+at.slice(1)]))focusId=at
  }
  function options(id){return active()?get().options.get(id)||[]:[]}
  const optionKey=o=>[o.anchor,o.route].join(':')
  const button=(o,caption,css='')=>'<button class="'+css+'" data-grow="'+optionKey(o)+'" title="从'+facilityName(o.anchor)+'展开'+name(o.route)+'" aria-label="'+(css==='libRelated'?'展开':'在这里展开')+name(o.route)+'">'+caption+'</button>'
  function expand(value){
    const [a,id]=value.split(':'),opt=options(a).find(o=>o.route===id)
    if(!opt)return
    extend([{from:opt.from,via:opt.via,route:id,node:opt.node}])
  }
  function extend(path,showTrace=false){
    if(!path.length)return
    visits.before();stopJourney()
    if($('trips').open)$('trips').close()
    const old=productLayout.coords,prior=coords
    const a=get().pointId(path[0].from,path[0].via)
    steps=steps.concat(path)
    invalidate()
    tracing=showTrace
    focusId='';view='chain'
    const layer=get().layers.at(-1)
    if(prior)coords=arrangeChains(get(),prior)
    notice=layer.pin?.note||''
    if(!layer.added.length&&!tracing)selectedLayer=layer.index
    if(!city.active())tween={old,anchor:a,started:0}
    refresh()
    visits.next()
  }
  function connect(path,id){
    if(path.length)return extend(path,true)
    visits.before();$('trips').close()
    locateLayer(get().layers.findIndex(l=>l.route===id),false)
    visits.next()
  }
  function connection(){
    if(!tracing||!steps.length||view!=='chain'||focusId)return null
    return trace??=traceSites(get(),route,steps.at(-1).route)
  }
  function trim(keep){
    if(keep>=steps.length)return
    visits.before();stopJourney()
    const prior=coords
    steps=steps.slice(0,Math.max(0,keep))
    invalidate();notice='';focusId='';view='chain'
    if(steps.length&&prior)coords=arrangeChains(get(),prior)
    refresh();visits.next()
  }
  function viewBounds(){
    const tall=W/H<.99,detail=!$('panel').hidden
    const top=(W<760?119:W<935?127:96)+(count()&&active()?(W<760?33:38):0)+(view==='stop'?19:0)
    const bottom=detail?22:W<1061&&notice?153:W<760?95:101
    const h=Math.max(100,H-top-bottom)
    return {tall,cx:W/2,cy:top+h/2,w:W-(W<760?14:40),h}
  }
  function fit(ids,full=false){
    const data=raw(),b=viewBounds(),pts=ids.map(id=>data[id]).filter(Boolean)
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
    const left=Math.min(...xs),right=Math.max(...xs),up=Math.min(...ys),down=Math.max(...ys)
    const h=b.tall?b.w:b.h,w=b.tall?b.h:b.w
    let k=Math.min(1.38,w/(right-left+211),h/(down-up+172))
    const min=b.tall?.21:.255
    if(!full&&k<min&&connection()){
      return fit([...connection().sites],true)
    }
    if(!full&&k<min){
      const layer=get().layers.at(-1)
      return fit([...layer.ids,layer.anchor,...get().layers[0].ids.filter(n=>get().members.get(n).length>1).slice(-1)],true)
    }
    // Spread islands along the long screen axis without distorting models.
    const stretch=clamp((w/k-185)/Math.max(1,right-left),1,b.tall?1.45:1.95)
    return {u:(left+right)/2,v:(up+down)/2,k,stretch,mode:full?'fit':'auto'}
  }
  function positions(g){
    const data=raw(),b=viewBounds(),all=g.points.map(p=>p.id)
    const virtual=camera?.mode==='manual'?camera:fit(all,camera?.mode==='fit')
    frame={...b,...virtual}
    const out={}
    const size=150*virtual.k
    const newLayer=g.layers.length-1
    for(const p of g.points){
      const anchor=g.members.get(p.id).length>1
      const a=data[p.id],u=(a.x-virtual.u)*virtual.k*(virtual.stretch||1),v=(a.y-virtual.v)*virtual.k
      const px=b.cx+(b.tall?v:u),py=b.cy+(b.tall?u:v)
      out[p.id]={x:px,y:py,w:size*(anchor?1.04:p.lane?.78:.94),side:!!p.lane,
        shared:anchor,added:p.layer===newLayer,hide:px<-size||px>W+size||py<-size||py>H+size}
    }
    return {coords:out,tall:b.tall,size}
  }
  function animate(g,result,paint){
    cancelAnimationFrame(tick)
    if(!tween||reduced.matches||!count()||!active()){tween=null;paint(result);return}
    const anim=tween
    const run=now=>{
      if(tween!==anim||!active())return
      if(!anim.started)anim.started=now
      const t=Math.min(1,(now-anim.started)/460),a=t*t*(3-2*t)
      const dest=result.coords,source=anim.old,coords={}
      for(const key in dest){
        const to=dest[key],from=source[key]||source[anim.anchor]||to
        const w=source[key]?from.w:0
        coords[key]={...to,x:from.x+(to.x-from.x)*a,y:from.y+(to.y-from.y)*a,w:w+(to.w-w)*a}
      }
      paint({...result,coords},t<1)
      if(t<1)tick=requestAnimationFrame(run)
      else tween=null
    }
    tick=requestAnimationFrame(run)
  }
  function redraw(){
    tween=null;cancelAnimationFrame(tick)
    tick=requestAnimationFrame(()=>{if(active())showProductGraph()})
  }
  function change(k,dx=0,dy=0,x=frame?.cx,y=frame?.cy){
    if(!frame)return
    const f=camera?.mode==='manual'?{...frame,...camera}:frame
    const target=clamp(k*f.k,.035,2.4)
    const sx=(x-f.cx)*(1/f.k-1/target)-dx/target
    const sy=(y-f.cy)*(1/f.k-1/target)-dy/target
    const pts=Object.values(raw()),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
    camera={u:clamp(f.u+(f.tall?sy:sx)/(f.stretch||1),Math.min(...xs)-70,Math.max(...xs)+70),
      v:clamp(f.v+(f.tall?sx:sy),Math.min(...ys)-70,Math.max(...ys)+70),k:target,stretch:f.stretch,mode:'manual'}
    redraw()
  }
  function zoom(k){if(active()&&count())change(k)}
  function wheel(e){
    if(!active()||!count()||e.target.closest('#chainTrail,#shelf'))return
    const rect=boxScene.getBoundingClientRect()
    change(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?14:1),-180,180)*.0025),0,0,e.clientX-rect.left,e.clientY-rect.top)
  }
  function center(){
    const [a,b]=fingers.values()
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a
  }
  function down(e){
    if(!count()||!active())return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});start=center()
  }
  function move(e){
    if(!fingers.has(e.pointerId))return
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const c=center()
    change(c.d&&start.d?c.d/start.d:1,c.x-start.x,c.y-start.y,c.x,c.y)
    start=c
  }
  function up(e){fingers.delete(e.pointerId);start=center()}
  function locateLayer(index,save=true){
    const layer=get().layers[index]
    if(!layer)return
    if(save)visits.before()
    stopJourney();focusId='';view='chain';priorView=null;notice='';tracing=false
    selectedLayer=selectedLayer===index?-1:index
    $('panel').hidden=true
    camera=selectedLayer<0||city.active()?null:{...fit([...layer.ids,layer.anchor],true),mode:'manual'}
    refresh()
    if(save)visits.next()
  }
  function leaveDetail(){
    if(!priorView)return
    camera=priorView.camera
    priorView=null
  }
  function jumpToFocus(){
    if(!count()||!active()||!focusId)return
    const edge=focusId[0]==='~'?get().edges[+focusId.slice(1)]:null
    const ids=edge?[edge.a,edge.b]:[focusId,...get().edges.filter(e=>e.a===focusId||e.b===focusId).map(e=>e.a===focusId?e.b:e.a)]
    if(!raw()[ids[0]])return
    priorView??={camera}
    const c=fit(ids,true)
    camera={...c,mode:'manual'}
  }
  function suggestions(){
    const g=get(),hints=[],added=new Set(),ids=[...g.points].sort((a,b)=>b.layer-a.layer)
    const add=o=>{if(o&&!added.has(o.route)){hints.push(o);added.add(o.route)}}
    for(const p of ids)add(options(p.id)[0])
    for(const p of ids)for(const opt of options(p.id))add(opt)
    return hints
  }
  function shelf(){
    const items=suggestions()
    const start='<button class="searchAgain" data-products="1">'+icon('search',17)+'品类库</button>'+
      '<button class="findLink" data-link-search="1" title="找另一个品类，把沿途的路线接到图上">'+icon('branch',17)+'找联系</button>'
    if(!items.length)return start+'<span class="relatedLabel">已展开可接续的路线</span>'
    return start+'<span class="relatedLabel">原地展开</span>'+items.slice(0,3).map(o=>
      button(o,itemArt(o.route,37)+'<span>'+name(o.route)+'</span><i>'+icon('plus',12)+'</i>','libRelated')).join('')
  }
  function panelChoices(id){
    const list=options(id)
    if(!list.length)return ''
    const parts=list.map(o=>button(o,itemArt(o.route,41)+'<span>'+name(o.route)+'</span>'+icon('plus',15),'addRoute'))
    return '<div class="nodeOptions"><div class="optHeading">在这里展开<span>'+parts.length+'</span></div><div class="branchChoices">'+parts.slice(0,4).join('')+'</div>'+
      (parts.length>4?'<details><summary>另有 '+(parts.length-4)+' 条连接</summary><div class="branchChoices">'+parts.slice(4).join('')+'</div></details>':'')+'</div>'
  }
  function nav(){
    const on=active()&&!!count()
    boxScene.classList.toggle('merged',on)
    $('mapTools').hidden=$('chainTrail').hidden=!on
    $('branchNote').hidden=true
    if(!on)return
    const trail=$('chainTrail')
    const layers=get().layers
    const layer=layers.at(-1)
    trail.innerHTML='<div class="trailNames">'+layers.map((l,i)=>'<button data-layer="'+i+'" aria-pressed="'+(selectedLayer===i)+'" title="定位'+name(l.route)+'">'+itemArt(l.route,24)+'<span>'+name(l.route)+'</span></button>').join('<i></i>')+
      '</div>'+(view==='chain'&&!focusId?'<button class="traceButton" data-trace="1" aria-pressed="'+tracing+'" title="高亮'+name(route)+'与'+name(layer.route)+'之间的联系">'+icon('branch',14)+(tracing?'显示全部':'看联系')+'</button>':'')+
      '<button class="trim" data-trim="'+(count()-1)+'">'+icon('minus',13)+'收起一条</button>'
    const trailNames=trail.firstElementChild
    const activeBtn=trailNames.querySelector('[aria-pressed=true]')
    trailNames.scrollLeft=activeBtn?activeBtn.offsetLeft-trailNames.clientWidth/2:trailNames.scrollWidth
    $('mapTools').innerHTML='<button data-map-zoom="1.23" aria-label="放大网络">'+icon('plus')+'</button><button data-map-zoom=".81" aria-label="缩小网络">'+icon('minus')+'</button>'+
      '<button data-map-fit="1" aria-label="查看已展开全图" title="查看已展开全图">'+icon('target')+'</button>'
    const note=$('branchNote')
    if(view==='chain'&&!focusId&&layer.pin?.note&&notice){
      note.textContent=layer.pin.note;note.hidden=false
    }
  }
  function press(d){
    if(d.grow)expand(d.grow)
    if(d.mapZoom)zoom(+d.mapZoom)
    if(d.mapFit){camera={mode:'fit'};priorView=null;selectedLayer=-1;notice='';tracing=false;focusId=view==='stop'?focusId:'';refresh()}
    if(d.trace){tracing=!tracing;selectedLayer=-1;camera=tracing?null:{mode:'fit'};notice='';refresh()}
    if('trim'in d)trim(+d.trim)
    if('layer'in d)locateLayer(+d.layer)
  }
  return {get,options,press,active,shelf,panelChoices,count,nav,save,restore,reset,hash,loadHash,trim,positions,animate,
          down,up,move,zoom,wheel,jumpToFocus,leaveDetail,connect,connection,highlight:()=>selectedLayer,origin:()=>origin,setOrigin:v=>{origin=v}}
})()
