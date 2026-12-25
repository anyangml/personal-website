// All anchors are projections of permanent lots; only captions may move to
// make room. The separate diagram is optional, for reading a very dense chain.
const cityLabels=(()=>{
  const centerStyle=(x,y)=>'left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px'
  const locationName=p=>p.sector==='life'?'生活区':p.sector+' '+regions[p.sector][2]+' · '+compact(p.division)
  const inZone=(p,z,extra=0)=>p.x>=z.left-extra&&p.x<=z.right+extra&&p.y>=z.top-extra&&p.y<=z.bottom+extra
  const sectionName=k=>k==='life'?'生活区':abbrev(k)
  const put=(el,html)=>{if(el.__html!==html||html&&!el.firstChild){el.innerHTML=html;el.__html=html}}
  function regular({span,far,zone:z,nearest,meshes}){
    const list=[],occupied=[]
    const scale=W/motion.width,small=W<640
    const add=(p,w,h,html,priority)=>list.push({p,w,h,html,priority})
    const label=(p,html,attr,cls,title)=>'<button class="geoTag '+cls+'" style="'+centerStyle(p.x,p.y)+'" '+attr+' title="'+title+'">'+html+'</button>'
    const ux=$('locality')
    ux.hidden=far
    if(far){
      const pos=project(0,.25,25.1)
      const inset=18+language.units('生活区')*5.8
      if(inZone(pos,z,15))pos.x=Math.max(inset,Math.min(W-inset,pos.x))
      const life='<button data-geo-section="life" class="geoTag lifeTag" style="'+centerStyle(pos.x,pos.y)+'">'+icon('house',14)+'生活区</button>'
      put($('pinsOnMap'),inZone(pos,z,15)?life:'')
      return
    }
    const first=nearest.key,last=nearest.code
    const here=cityPlan.blocks.get(last),detail=span<Math.min(11.55,here.size*3.03)||first==='life'
    const addr='<button data-geo-overview="1">'+icon('globe',16)+'全景</button>'+icon('next',12)+'<button data-geo-section="'+first+'">'+sectionName(first)+'</button>'
    const plain=boxScene.classList.contains('quietLots')
    const toggle=detail&&page!=='shop'?'<button class="toggleNames" data-geo-signs="1">'+icon(plain?'showNames':'hideNames',15)+(plain?'显示招牌':'隐藏招牌')+'</button>':''
    put(ux,addr+(first!=='life'&&detail?icon('next',12)+'<button data-geo-block="'+last+'">'+compact(last)+'</button>':'')+'<span>'+(detail?here.lots.length+(last==='52'?' 处零售场景':' 个场所'):cityPlan.sectors.get(first).blocks.length+' 个大类')+'</span>'+toggle)
    if(page==='shop'){
      const shop=shopView.current()
      const center=project(shop.x,.15,shop.z)
      if(shop.size*scale>=214&&inZone(center,z,25)){
        put($('pinsOnMap'),shopView.signs(meshes,z))
        return
      }
    }
    for(const b of cityPlan.blocks.values()){
      const mid=project(b.x,.15,b.z)
      if(!inZone(mid,z,Math.hypot(b.w,b.d)*scale*.65))continue
      if(b.key!=='life'&&span>=Math.min(11.55,b.size*3.04)){
        const pos=project(b.x,.15,b.z)
        pos.y+=Math.min(70,b.size*scale*.23)
        if(!inZone(pos,z,8))continue
        const tiny=b.size*scale<62
        const mark=econMap.badge(b.key,b.code),name=short(b.code),w=tiny?30:Math.max(mark?84:0,42+language.units(name)*12)
        const current=nearest.key===b.key
        add(pos,w,mark&&!tiny?40:25,label(pos,'<b>'+b.code+'</b>'+(tiny?'':'<span>'+name+'</span>'+mark),'data-geo-block="'+b.code+'"','blockTag '+(current?'':'neighbor'),industryNames[b.code]+' · '+b.lots.length+' 个场所'),current?4:0)
        continue
      }
      for(const lot of b.lots){
        const p=lot.place,pos=project(lot.x,.15,lot.z),width=lot.size*scale
        if(!inZone(pos,z,22))continue
        if(lot.store){
          if(width<29)continue
          const s=shopView.tag(lot,width,small)
          pos.y+=Math.min(width*.24,85)
          const el=label(pos,s.html,'data-geo-lot="'+p.id+'" aria-label="'+s.title+'"','storeTag'+s.cls,s.title)
          add(pos,s.w,s.h,el,s.priority+(last==='52'?9:0))
          continue
        }
        if(last==='52'&&p.division!=='52'&&(page==='division'&&division==='52'||width<96))continue
        if(width<24||width<44&&!lot.products.length&&lot.places.length===1)continue
        const t=siteView.tag(lot,width,small)
        pos.y+=Math.min(width*.245,79)
        if(!inZone(pos,z,4))continue
        const el=label(pos,t.html,'data-geo-lot="'+p.id+'" aria-label="'+t.where+'"',t.cls,t.where)
        add(pos,t.w,t.h,el,t.priority+(p.division===last?10:0)-Math.hypot(pos.x-W/2,pos.y-H/2)/W)
      }
    }
    list.sort((a,b)=>b.priority-a.priority)
    let html=''
    const controls=$('toolbox').offsetWidth?{left:$('toolbox').offsetLeft-3,top:$('toolbox').offsetTop-3,bottom:$('toolbox').offsetTop+$('toolbox').offsetHeight+3}:null
    for(const o of list){
      if(o.p.x<o.w/2||o.p.x>W-o.w/2||o.p.y<z.top+o.h*.28||o.p.y>z.bottom-o.h*.27)continue
      if(controls&&o.p.x+o.w/2>controls.left&&o.p.y+o.h/2>controls.top&&o.p.y-o.h/2<controls.bottom)continue
      if(occupied.some(q=>Math.abs(q.p.x-o.p.x)<(q.w+o.w)*.5+3&&Math.abs(q.p.y-o.p.y)<(q.h+o.h)*.5+3))continue
      occupied.push(o);html+=o.html
      if(occupied.length>=60)break
    }
    put($('pinsOnMap'),html)
  }
  function curve(edge,coords,all,parallel){
    const p=coords[edge.a],q=coords[edge.b]
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1
    const other=parallel.find(e=>e!==edge&&(e.a===edge.a&&e.b===edge.b||e.a===edge.b&&e.b===edge.a))
    const sign=other&&other.a===edge.a&&flowKind(edge)==='service'?-1:1
    const curved=other||d<108,choice=curved?[sign*46,sign*78,sign*105]:[0,34,-34,64,-64,115,-115,169,-169]
    let min=Infinity,bend=0
    for(const offset of choice){
      let cost=Math.abs(offset)
      for(let t=.12;t<.99;t+=.095){
        const x=p.x+dx*t-dy/d*4*t*(1-t)*offset,y=p.y+dy*t+dx/d*4*t*(1-t)*offset
        if(x<8||x>W-8||y<62||y>H-57)cost+=65
        for(const a of all){
          if(a===p||a===q)continue
          if(Math.abs(x-a.x)<a.w*.5+9&&Math.abs(y-a.y)<a.h*.5+10)cost+=115
        }
      }
      if(cost<min){min=cost;bend=offset}
      if(!cost)break
    }
    return bend
  }
  function supply({span,zone:z,geoGraph:state,meshes,moving}){
    const {g,anchors,featured,nearest,trace,focus,selected}=state
    const small=W<641,active=!!(focusId||trace||selected)
    const ux=$('locality')
    const main=cityPlan.center(route)
    const local=focusId&&!focus&&anchors.get(focusId)
    ux.hidden=!local
    if(local)put(ux,'<button data-reframe="1">'+icon('globe',15)+'整条路线</button>'+icon('next',13)+'<span>'+locationName(local.place)+'</span>')
    const list=[],dots=new Map(),coords={},bounds=[]
    const offscreen=new Set()
    const activeSites=new Set()
    for(const [id,lot] of anchors){
      if(nearest.has(id)&&inZone(project(lot.x,.15,lot.z),z))activeSites.add(id)
    }
    for(const e of g.edges){
      if(activeSites.has(e.a)&&!activeSites.has(e.b)&&nearest.has(e.b))offscreen.add(e.b)
      if(activeSites.has(e.b)&&!activeSites.has(e.a)&&nearest.has(e.a))offscreen.add(e.a)
    }
    const endpoint=id=>trace&&(id===trace.a||id===trace.b)
    const mainIds=new Set(g.main),many=g.points.length>16
    for(const [id,lot] of anchors){
      const anchor=project(lot.x,.149+meshes.height(lot)*.36,lot.z)
      const chosen=featured.has(id),side=!mainIds.has(id),show=nearest.has(id)
      const canExpand=chainMap.options(id).length>0
      const point=g.members.get(id)[0]
      const dairyLine=lot.model==='dairyWorks'&&route==='gb0311'
      const name=econMap.settlement().contract==='phone'&&point.route==='phone'&&point.node==='design'?'手机品牌':lot.store?.main?'社区超市':dairyLine?(geography.at(point.route,point.node).code==='1442'?'奶粉生产线':'鲜奶生产线'):facilityName(id)
      const tiny=small||many
      const sector=econMap.contextLabel(lot,lot===main)||sectionName(lot.key)
      const h=tiny?33:43,w=Math.ceil(Math.max(language.units(name)*(tiny?11:12.5),language.units(sector)*(tiny?9:10.5)))+(tiny?35:46)+(canExpand?18:0)
      const primary=main===lot||endpoint(id)
      const priority=(chosen?90:0)+(primary?70:0)+(side?0:20)+(lot.place.products.length?3:0)
      const outside=offscreen.has(id)&&!inZone(anchor,z)
      if(show&&(inZone(anchor,z,20)||outside)){
        const pad=small?13:many?27:44
        let {x,y}=anchor
        if(outside){
          const cx=(z.left+z.right)/2,cy=(z.top+z.bottom)/2
          const range=Math.min((cx-z.left-4)/Math.abs(cx-x),(cy-z.top-5)/Math.abs(cy-y))
          x=cx+(x-cx)*range;y=cy+(y-cy)*range
        }
        const focusLot=focusId===id&&!focus
        const offset=focusLot?Math.min(lot.size*W/motion.width*.26,(z.bottom-z.top)*.24):0
        list.push({id,x,y:y+offset,w:w+pad,h:h+(small?23:many?30:49),priority})
      }
      dots.set(id,{...anchor,w,h,name,primary,chosen,side,canExpand,tiny,show,lot,outside,sector})
    }
    const boxes=arrangeCallouts(list,z)
    let html='',leaders='',muted=''
    for(const [id,p] of dots){
      const b=boxes.get(id)
      const color=p.primary?'#e9a42d':p.side?'#248b88':'#076249'
      if(!b){
        if(inZone(p,z))muted+='<circle cx="'+p.x+'" cy="'+p.y+'" r="4.3" fill="'+color+'" stroke="white" stroke-width="1.6" opacity="'+(p.show?1:.45)+'"/>'
        continue
      }
      const x=b.x,y=b.y,dx=x-p.x,dy=y-p.y,isSide=Math.abs(dx)>=p.w/2
      const endX=isSide?x-Math.sign(dx)*p.w/2:x,endY=isSide?y:y-Math.sign(dy)*p.h/2
      const line='M'+p.x+' '+p.y+'L'+endX+' '+endY
      if(!p.outside)leaders+='<g style="color:'+color+'"><path d="'+line+'" fill="none" stroke="white" stroke-width="4.6"/><path d="'+line+'" fill="none" stroke="currentColor" stroke-width="2.3"/><circle cx="'+p.x+'" cy="'+p.y+'" r="7" fill="currentColor" opacity=".25"/><circle cx="'+p.x+'" cy="'+p.y+'" r="4" fill="currentColor" stroke="white" stroke-width="1.6"/></g>'
      const first=chainMap.options(id)[0]
      const hint=first?'从'+p.name+'展开'+networkName(first.route):''
      const arrow='<i class="turnHere" style="transform:rotate('+Math.atan2(-dy,-dx)+'rad)">'+icon('arrow',13)+'</i>'
      const expand=p.outside?arrow:first?'<button data-grow="'+id+':'+first.route+'" class="plusHere" title="'+hint+'" aria-label="'+hint+'">'+icon('plus',13)+'</button>':''
      const size=p.tiny?24:31
      const stamp=main===p.lot?retailIcon(route,size)||itemArt(route,size):placeArt(id,size)
      const cls=[p.primary?'primaryPlace':'',p.chosen?'onPath':'',p.tiny?'petite':'',g.members.get(id).length>1?'joint':'',id===focusId?'chosen':''].join(' ')
      html+='<div class="mapStop '+cls+'" style="'+centerStyle(x,y)+';width:'+p.w+'px;height:'+p.h+'px"><button class="placeName" data-fac="'+id+'" aria-label="'+p.name+'" title="'+locationName(p.lot.place)+' · '+p.name+'">'+stamp+'<span><strong>'+p.name+'</strong><small>'+p.sector+'</small></span></button>'+expand+'</div>'
      coords[id]={x,y,w:p.w,h:p.h,badge:true}
      bounds.push({x,y,w:p.w/2+2,h:p.h/2+2})
    }
    let lines=''
    const {contract,payments,bill}=econMap.settlement()
    const all=Object.values(coords),arrows=contract?payments:g.edges,visible=arrows.filter(e=>coords[e.a]&&coords[e.b])
    for(const [i,e] of arrows.entries()){
      if(!coords[e.a]||!coords[e.b])continue
      const related=focus?e===focus:focusId?e.a===focusId||e.b===focusId:trace?trace.sites.has(e.a)&&trace.sites.has(e.b):selected?e.routes.includes(selected.route):false
      const bend=curve(e,coords,all,visible)
      lines+=supplyArrow({...e,geoBend:bend},i,coords,false,contract?bill===i:e===focus,false,bounds,moving,contract?bill===i||related:related)
    }
    productLayout={g,coords}
    $('paths').classList.toggle('focused',active)
    boxScene.classList.toggle('traced',!!trace)
    put($('markers'),html)
    put($('tethers'),muted+leaders)
    put($('paths'),lines)
    if(!moving&&!boxes.size&&!focusId){
      $('locality').hidden=false;put($('locality'),'<button data-reframe="1">'+icon('target',16)+'回到供应链</button>')
    }
    if(journeyIndex>=0)markStep()
  }
  return state=>{
    boxScene.classList.toggle('downTown',!state.product&&!state.far)
    boxScene.classList.toggle('routeWorld',state.product)
    const visit=page==='site'&&!state.far&&(siteView.wide()||siteView.current().lot.size*W/motion.width>Math.min(178,W*.45))
    boxScene.classList.toggle('atSite',visit&&!siteView.wide())
    boxScene.classList.toggle('siteMap',visit&&siteView.wide())
    if(visit)return siteLabels(state,put)
    if(page==='site'&&!state.far)put($('tethers'),'')
    if(state.product&&payView.current())paymentLabels(state,put,curve)
    else if(state.product)supply(state)
    else regular(state)
  }
})()

// Point to a single factory to separate its handoffs from nearby routes.
function accentSite(id){
  if(!city.active()||page!=='story'||!productLayout.g||journeyIndex>=0)return
  const peers=new Set([id])
  for(const el of $('paths').children){
    const e=el.dataset.ecBill!=null?econMap.settlement().payments[+el.dataset.ecBill]:productLayout.g.edges[+el.dataset.transfer]
    if(!e)continue
    const direct=e.a===id||e.b===id
    if(direct){peers.add(e.a);peers.add(e.b)}
    el.classList.toggle('hoverBright',!!id&&direct)
    el.classList.toggle('hoverDim',!!id&&!direct)
  }
  for(const el of $('markers').children){
    const key=el.querySelector('[data-fac]')?.dataset.fac
    el.classList.toggle('hoverDim',!!id&&!peers.has(key))
  }
}
$('markers').addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||!city.active()||performance.now()<hoverPause)return
  const stop=e.target.closest('.mapStop')
  if(stop)accentSite(stop.querySelector('[data-fac]').dataset.fac)
})
$('markers').addEventListener('pointerout',e=>{
  const stop=e.target.closest('.mapStop')
  if(stop&&!stop.contains(e.relatedTarget))accentSite('')
})
