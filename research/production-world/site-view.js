// A lens on one address. Switching products never replaces a supply-chain
// record. Visiting a partner follows the actual handoff that was selected.
const siteView=(()=>{
  let id='',choice='all',wide=false,arrived='',recent='',handoff=-1
  const current=()=>siteBook.get(id)
  const line=()=>current().lines.find(l=>l.id===choice)||current().all
  const save=()=>({id,choice,wide,arrived,recent,handoff})
  const isArrival=r=>Array.isArray(handoff)?handoff.includes(r.index):r.index===handoff
  const matches=row=>row.records.some(isArrival)
  const linkIndex=row=>row.records.find(isArrival)?.index??row.index
  // One map sign per counterpart. Keep individual items selectable in the
  // detailed panel and retain the precise shipment when following it back.
  function signs(rows){
    const groups=new Map()
    for(const row of rows){
      const key=row.peer+'/'+row.kind
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push(row)
    }
    return [...groups.values()].map(items=>({
      ...items[0],index:items.map(linkIndex).join(','),labels:items.map(r=>r.label),
      records:items.flatMap(r=>r.records)
    }))
  }
  function displayed(){
    const l=line()
    const first=rows=>handoff===-1?rows:[...rows].sort((a,b)=>Number(matches(b))-Number(matches(a)))
    return {...l,ins:first(l.ins),outs:first(l.outs)}
  }
  function restore(s){
    id=s?.id||'';choice=s?.choice||'all';wide=!!s?.wide;arrived=s?.arrived||'';recent=s?.recent||'';handoff=s?.handoff??-1
  }
  function hash(){return '#map/site/'+id+(choice!=='all'||wide?'/'+choice:'')+(wide?'/map':'')}
  function open(next,product='all',map=false,via='',index=-1){
    const rec=siteBook.get(next)
    if(!rec)return
    recent=next
    visits.before()
    id=next;wide=map;arrived=via;handoff=index
    choice=rec.lines.some(l=>l.id===product)?product:'all'
    go('site',rec.lot.key,rec.lot.code,null,true)
  }
  function switchLine(next){
    const rec=current()
    if(!rec)return
    choice=rec.lines.some(l=>l.id===next)?next:'all'
    panel()
    econMap.panel()
    $('article').scrollTop=0
    if(wide)city.refit()
    dirty=true;visits.update()
  }
  function leave(){
    const rec=current()
    if(!rec||rec.lot.key==='life')go('world')
    else locate(rec.lot.code)
  }
  function follow(index){
    const ids=String(index).split(',').map(Number)
    const edge=geography.transactions[ids[0]]
    if(!edge)return
    const from=cityPlan.byPlace.get(edge.a).place.id
    const other=siteBook.get(from===id?cityPlan.byPlace.get(edge.b).place.id:from)
    const related=other.lines.filter(l=>(from===id?l.ins:l.outs).some(r=>r.records.some(t=>ids.includes(t.index))))
    const target=ids.length===1&&related.length===1&&other.lines.length>1&&!other.lot.store?related[0]:null
    open(other.id,target?.id||'all',false,id,ids.length===1?ids[0]:ids)
  }
  function press(d){
    if(d.siteOpen)open(d.siteOpen)
    if(d.returnSite)open(d.returnSite,choice,wide,arrived,handoff)
    if(page!=='site')return
    if(d.siteLine)switchLine(d.siteLine)
    if(d.siteClose)leave()
    if(d.siteMode){
      wide=d.siteMode==='network'
      refresh();visits.update()
    }
    if(d.siteShow){
      const section=$(d.siteShow)
      if(section){
        section.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
        section.focus({preventScroll:true})
      }
    }
    if(d.siteLink)follow(d.siteLink)
    if(d.siteRoute)selectRoute(d.siteRoute,'','site/'+id)
    if(d.siteDock){
      const el=$('siteLines')
      el.scrollBy({left:Math.sign(+d.siteDock)*el.clientWidth*.75,behavior:reduced.matches?'auto':'smooth'})
    }
  }
  const title=rec=>rec.lot.key==='life'?'生活区':compact(rec.lot.code)
  const model=(rec,size)=>'<img alt="" src="'+miniatures[siteKey(rec.lot)]+'" width="'+size+'" height="'+size+'">'
  const itemLabel=new Map(libraryItems.map(i=>[i.name,i.id]))
  const dairyGoods={'冷藏鲜奶':'milk','酸奶':'gb1441','奶酪':'gb1449','奶粉':'gb1442'}
  const art=(text,size,r,kind)=>{
    const product=dairyGoods[text]||(/奶酪/.test(text)?'gb1449':/酸奶(?!杯)/.test(text)?'gb1441':/鲜奶/.test(text)?'milk':null)||itemLabel.get(text)
    const featured=product||r&&retailPlan.name(r)===text&&r
    return (featured&&retailIcon(featured,size))||industryIcon(text,size)||
      (featured&&itemArt(featured,size))||'<i class="handGlyph">'+icon(flowStyles[kind||'goods'].symbol,Math.round(size*.67))+'</i>'
  }
  function batchArt(rec,l,size){
    const match=retailIcon(dairyGoods[l.title]||itemLabel.get(l.title),size)||industryIcon(l.title,size)
    return match||(rec.lot.products.includes(l.selected)&&retailIcon(l.selected,size))||art(l.title,size,l.selected,l.kind)
  }
  function firstProduct(rec){return rec.lot.products.find(r=>r!=='cross')||rec.routes[0]}
  function badge(rec,size){
    const route=firstProduct(rec)
    return (rec.lot.products.length&&retailIcon(route,size))||model(rec,size)
  }
  function info(rec){
    const {ins,outs}=rec.all
    if(rec.lot.key==='life')return rec.routes.length+' 个生活例子'
    return [ins.length&&ins.length+' 项投入',outs.length&&outs.length+' 项交付',(!ins.length||!outs.length)&&rec.routes.length+' 条相关路线'].filter(Boolean).join(' · ')
  }
  function banner(rec,action){
    if(!rec)return ''
    return '<button class="worksEntry" data-site-open="'+rec.id+'">'+model(rec,48)+
      '<span><b>'+action+rec.name+'</b><small>'+info(rec)+'</small></span>'+icon('next',16)+'</button>'
  }
  function fromPoint(sites){
    const point=sites[0]
    if(!point)return ''
    const lot=cityPlan.point(point.route,point.node)
    if(!lot||lot.store)return ''
    return banner(siteBook.get(lot.place.id),'走进')
  }
  function district(code){
    const lots=cityPlan.blocks.get(code).lots
    const sorted=lots.map(l=>siteBook.get(l.place.id)).sort((a,b)=>
      Number(b.id===recent)-Number(a.id===recent)||Number(b.id==='dairy')-Number(a.id==='dairy')||
      b.lot.products.length-a.lot.products.length||b.routes.length-a.routes.length)
    const chip=rec=>'<button data-site-open="'+rec.id+'">'+badge(rec,29)+'<span>'+rec.name+'</span>'+icon('next',12)+'</button>'
    return '<small class="official">'+lots.length+' 处场景 · 点建筑看投入和去向</small>'+
      banner(sorted[0],recent===sorted[0].id?'刚去过 · ':'走进')+
      (sorted.length>1?'<details class="moreSites"><summary>本街区全部场所　'+lots.length+'</summary><div>'+sorted.map(chip).join('')+'</div></details>':'')
  }
  function tag(lot,width,small){
    const rec=siteBook.get(lot.place.id)
    const home=lot.key==='life',multi=lot.places.length>1||lot.products.length>1
    const priority=lot.model==='dairyWorks'||rec.id===recent?40:multi?15:lot.products.length?10:3
    const focus=lot.model==='dairyWorks'||rec.id===recent
    const short=width<(small?61:72)&&!focus
    const compact=!short&&!focus&&cityPlan.blocks.get(lot.code).lots.length>=16&&width<166
    const size=short?23:29,showArt=multi||home||lot.products.length||width>98||short
    const sub=width>=126||focus?lot.model==='dairyWorks'?'鲜奶 · 酸奶 · 奶酪…':
      lot.products.length===1&&networkName(lot.products[0])!==rec.name?networkName(lot.products[0]):
      rec.routes.length>1?rec.routes.length+' 条路线':'':''
    const name=rec.name
    const where=name+' · '+rec.all.routes.slice(0,4).map(networkName).join('、')+(rec.all.routes.length>4?' 等':'')
    const txt=short?'':'<span>'+name+(sub?'<small>'+sub+'</small>':'')+'</span>'
    if(compact){
      const more=rec.routes.length>1?'<small>'+rec.routes.length+' 条路线</small>':''
      const html=badge(rec,size)+'<span>'+name+more+'</span>'
      return {html,where,w:language.units(name)*(small?10:11.5)+17,h:24,priority,
        cls:'placeTag compactPlace '+(multi||lot.products.length?'hasProduct':'')}
    }
    const html=(showArt?badge(rec,size):'')+txt
    const w=short?31:Math.max(language.units(name)*(small?11:12),language.units(sub)*10)+(showArt?44:16)
    return {html,where,w,h:short?31:sub?45:showArt?34:25,priority,
      cls:'placeTag '+(multi||lot.products.length?'hasProduct ':'')+(short?'iconOnly ':'')+(focus?'signatureSite':'')}
  }
  function labelRow(row,enter){
    const rec=siteBook.get(row.peer)
    const carrier=!enter&&row.kind==='goods'&&rec.lot.key==='G'
    const text=carrier?'承运 · '+row.label:row.label
    const hint=(enter?rec.name+' → '+current().name:current().name+' → '+rec.name)+' · '+text
    return '<button class="siteRow'+(matches(row)?' reached':'')+'" data-site-link="'+linkIndex(row)+'" style="--flow:'+flowStyles[row.kind].color+'" title="'+hint+'">'+
      model(rec,36)+'<span><b>'+rec.name+'</b><small>'+text+'</small></span>'+icon('next',13)+'</button>'
  }
  function example(rec,enter){
    const context=siteContext[rec.id]||siteContext[rec.name]
    return context?.[enter?0:1]||(!enter&&rec.lot.store?'到店商品 → 顾客':'')
  }
  function section(rec,l,enter){
    if(!enter&&rec.lot.key==='life')return ''
    const items=enter?l.ins:l.outs
    const plant=rec.lot.key==='C'
    const head=enter?(rec.lot.key==='life'?'从哪里来':'需要什么'):(plant?'产品交给谁':'交付给谁')
    const count=new Set(items.map(row=>row.peer)).size
    const amount=(count!==items.length?count+(enter?' 个来源 · ':' 个去向 · '):'')+items.length+(enter?' 项投入':' 项交付')
    let result='<section class="siteGroup" id="'+(enter?'siteIn':'siteOut')+'" tabindex="-1"><h3>'+head+(items.length?'<em>'+amount+'</em>':'')+'</h3>'
    if(items.length)result+='<div class="siteRows">'+items.map(t=>labelRow(t,enter)).join('')+'</div>'
    else{
      const text=example(rec,enter)
      if(enter&&rec.all.ins.length){
        result+='<div class="generalExample">这条路线没有单列投入。下方是'+rec.name+'在其他路线中用到的投入。</div>'+
          '<div class="siteRows">'+rec.all.ins.map(t=>labelRow(t,true)).join('')+'</div>'
      }else if(text)result+='<div class="generalExample"><small>行业举例</small>'+text+'</div>'
    }
    return result+'</section>'
  }
  function shelf(rec,l){
    const dock=$('siteDock')
    dock.hidden=rec.lines.length<2
    if(dock.hidden){dock.innerHTML='';return}
    // When products share a symbol (motors, software, microchips), show
    // the receiving industry alongside it. The complete list is in the panel.
    const symbols=rec.lines.map(g=>batchArt(rec,g,35))
    function btn(g,i){
      const same=i>=0&&symbols.some((svg,j)=>j!==i&&svg===symbols[i])
      const to=same&&g.outs.length?siteBook.get(g.outs[0].peer):null
      const hint=to?g.title+' → '+g.outs.map(r=>siteBook.get(r.peer).name).join('、'):g.title
      const picture=to?'<i class="deliveryPair">'+symbols[i]+icon('arrow',12)+model(to,30)+'</i>':
        i>=0?symbols[i]:model(rec,35)
      return '<button data-site-line="'+g.id+'" title="'+hint+'" aria-pressed="'+(g.id===choice)+'">'+
        picture+'<span>'+g.title+'</span></button>'
    }
    const old=$('siteLines')?.scrollLeft||0
    dock.innerHTML='<button data-site-dock="-1" aria-label="上一组" class="dockNav">'+icon('next',17)+'</button>'+
      '<div id="siteLines">'+btn(rec.all,-1)+rec.lines.map(btn).join('')+'</div>'+
      '<button data-site-dock="1" aria-label="下一组" class="dockNav">'+icon('next',17)+'</button>'
    const strip=$('siteLines'),el=strip.querySelector('[aria-pressed=true]')
    dock.classList.toggle('overflow',strip.scrollWidth>strip.clientWidth+2)
    strip.scrollLeft=old
    if(el&&el.offsetLeft+el.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=el.offsetLeft+el.offsetWidth-strip.clientWidth+4
    if(el&&el.offsetLeft<strip.scrollLeft)strip.scrollLeft=el.offsetLeft
  }
  function panel(){
    const rec=current(),l=displayed(),local=rec.lot.key==='life'
    $('level').innerHTML='<button data-back="1">'+icon('next',14)+(arrived&&siteBook.has(arrived)?'返回'+siteBook.get(arrived).name:'返回')+'</button><span>'+
      (local?'生活区':abbrev(rec.lot.key)+' · '+title(rec))+'</span>'
    $('chapter').textContent=rec.name
    $('close').title='回到街区';$('close').setAttribute('aria-label','回到街区')
    $('views').innerHTML=menuButton('site-mode','close','现场',!wide)+menuButton('site-mode','network','往来地图',wide)+
      (!local?'<button data-locate="'+rec.lot.code+'">'+title(rec)+icon('next',13)+'</button>':'')
    const r=l.selected
    const routeBtn='<button data-site-route="'+r+'" class="sitePrimary">'+(retailIcon(r,35)||itemArt(r,35))+'<span>查看'+networkName(r)+'供应链</span>'+icon('arrow',17)+'</button>'
    const shop=rec.lot.store
    const selected=choice!=='all'&&rec.lines.length>1
    const heading=rec.lot.key==='life'?'生活场景':rec.outward.length?rec.lot.key==='C'?'全部产出':'全部交付':'全部投入'
    let html='<div class="siteSelection">'+(selected?batchArt(rec,l,31):model(rec,32))+'<b>'+(selected?l.title:heading)+'</b>'+
      (selected?'<button data-site-line="all">查看全部 '+icon('x',12)+'</button>':'<small>涉及 '+rec.all.routes.length+' 条供应链</small>')+'</div>'
    const receipts=[...l.ins,...l.outs].filter(matches),receipt=receipts[0]
    const route=receipts.length===1&&receipt.records.find(isArrival).routes.find(t=>shop?.routes.includes(t))
    if(receipt){
      const here=l.ins.includes(receipt),other=siteBook.get(receipt.peer)
      html+='<div class="siteReceipt">'+model(here?other:rec,32)+'<b>'+(here?other:rec).name+'</b>'+icon('arrow',14)+
        '<span>'+receipts.map(r=>r.label).join('、')+'</span>'+icon('arrow',14)+'<b>'+(here?rec:other).name+'</b></div>'
      if(route)html+='<button class="sitePrimary" data-site-route="'+route+'">'+(retailIcon(route,32)||itemArt(route,32))+'查看'+networkName(route)+'供应链'+icon('arrow',17)+'</button>'
    }
    if(shop)html+='<button class="sitePrimary" data-shop="'+id+'" data-shop-preview="'+(route||'')+'">'+icon('house',17)+'进店选货'+icon('next',16)+'</button>'
    if((selected||rec.lines.length===1)&&!shop)html+=routeBtn
    if(rec.id==='dairy'&&choice==='cream')html+='<p class="siteTip">把生乳中的部分乳脂分离出来，可以把多余的奶油卖给烘焙坊。</p>'
    html+=section(rec,l,true)+section(rec,l,false)
    if(!selected&&rec.lines.length>1&&!shop)html+=routeBtn
    const more=l.routes.filter(t=>t!==r||shop)
    if(more.length)html+='<details class="moreSites"><summary>其他相关供应链　'+more.length+'</summary><div>'+more.map(t=>
      '<button data-site-route="'+t+'">'+(retailIcon(t,28)||itemArt(t,28))+'<span>'+networkName(t)+'</span>'+icon('next',12)+'</button>').join('')+'</div></details>'
    html+='<div class="siteCodes">'+l.codes.map(c=>'<button data-gb="'+c+'">'+icon('tree',13)+itemName(c)+'</button>').join('')+'</div>'
    html+='<small class="siteNote">'+(local?'生活区按使用场景归集。':'同类业务共用一处示例场景。投入来自相关路线，未列出全部配料或工序。')+'箭头表示交付方向，承运方可能只负责运送。</small>'
    $('article').innerHTML=html
    shelf(rec,l)
  }
  function network(){
    const l=line()
    const peers=[...new Set([...l.ins,...l.outs].map(e=>e.peer))]
    return [current(),...peers.map(k=>siteBook.get(k))]
  }
  function frame(frameBox){
    const rec=current(),lot=rec.lot
    if(wide){
      const sites=network().map(r=>r.lot),xs=sites.map(s=>s.x),zs=sites.map(s=>s.z)
      const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
      const pad=Math.max(Math.max(b-a,d-c)*.25,1.25)
      return frameBox({x:(a+b)/2,z:(c+d)/2,w:b-a+pad,d:d-c+pad},W<600?1.23:1.12,.83)
    }
    const f=frameBox({...lot,w:lot.size,d:lot.size},W<570?1.27:1.48,.79)
    f.y+=lot.size*.16
    return f
  }
  function returnButton(origin){
    if(!origin.startsWith('site/'))return ''
    const rec=siteBook.get(origin.slice(5))
    return rec?'<button data-return-site="'+rec.id+'" class="backToShop">'+icon('next',14)+'回到'+rec.name+'</button>':''
  }
  return {open,current,line,matches,signs,displayed,example,press,restore,save,hash,leave,panel,tag,district,fromPoint,network,frame,model,batchArt,
    returnButton,art,switchLine,wide:()=>wide,signature:()=>id+'/'+wide+'/'+(wide?choice:'')}
})()
