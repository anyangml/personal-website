// The same address can have several unrelated transactions. Each shelf item
// follows its own route, including the precise store node for that route.
const shopView=(()=>{
  let id='',aisle='',preview='',recent=''
  const current=()=>cityPlan.lots.get(id)
  const art=(r,s)=>r==='gb5212'?'<img width="'+s+'" height="'+s+'" src="'+miniatures.superstore+'" alt="">':retailIcon(r,s)||itemArt(r,s)
  const count=store=>store.groups.filter(g=>g.key!=='support').reduce((n,g)=>n+g.order.length,0)
  const info=store=>store.main?count(store)+' 种商品 · '+(store.routes.length-count(store))+' 条运营路线':store.routes.length+' 条路线'
  const save=()=>({id,aisle,preview,recent})
  function restore(s){
    id=s?.id||'';aisle=s?.aisle||'';preview=s?.preview||'';recent=s?.recent||''
  }
  function valid(key){return !!cityPlan.lots.get(key)?.store}
  function open(key,section='',receipt=''){
    if(!valid(key))return
    if(page==='shop'&&key===id){choose(section);city.refit();return}
    recent=key
    visits.before()
    const returning=page==='story'&&id===key&&chainMap.origin()==='shop/'+id
    id=key
    const store=current().store
    const rack=groupFor(receipt)
    if(rack&&rack!=='goods')section=rack
    if(returning&&!section)section=aisle||groupFor(preview)
    aisle=store.groups.some(g=>g.key===section)?section:''
    if(!returning)preview=rack?receipt:store.groups.find(g=>g.key===aisle)?.order[0]||store.cover
    go('shop','F','52',null,true)
  }
  function hash(){return '#map/shop/'+id+(aisle?'/'+aisle:'')}
  function source(r,store){
    const site=store.places.flatMap(p=>p.sites).find(s=>s.route===r)
    const {edges}=libraryByRoute.get(r).diagram
    const e=edges.find(e=>e.b===site.node)||edges.find(e=>e.a===site.node)
    const from=e.a===site.node?store.name:facilities[e.a].name
    const to=e.b===site.node?store.name:facilities[e.b].name
    return {from,to,label:e.label}
  }
  function showPreview(r){
    if(page!=='shop'||!current().store.routes.includes(r))return
    const store=current().store
    preview=r
    const {from,to,label}=source(r,store)
    const support=store.groups.find(g=>g.order.includes(r)).key==='support'
    const arrow='<i>'+icon('arrow',20)+'</i>'
    const labelText=support?label:retailPlan.name(r)
    $('shopPreview').innerHTML='<button data-shop-route="'+r+'" title="查看'+networkName(r)+'供应链"><b>'+from+'</b>'+arrow+
      '<span>'+art(r,34)+labelText+'</span>'+arrow+'<b>'+to+'</b>'+icon('next',15)+'</button>'
    for(const el of $('article').querySelectorAll('[data-shop-route]'))el.classList.toggle('previewing',el.dataset.shopRoute===r)
    for(const el of $('pinsOnMap').querySelectorAll('[data-aisle]'))el.classList.toggle('lit',el.dataset.aisle===groupFor(r))
  }
  const groupFor=r=>current().store.groups.find(g=>g.order.includes(r))?.key
  function choose(key){
    const store=current().store
    const g=store.groups.find(g=>g.key===key)
    aisle=g?key:''
    preview=(g||store.groups[0]).order[0]
    $('article').scrollTop=0
    panel()
    econMap.panel()
    dirty=true
    visits.update()
  }
  function banner(store,caption){
    return '<button class="shopEntry" data-shop="'+store.id+'"><span class="shopStack">'+
      store.routes.slice(0,3).map(r=>art(r,36)).join('')+'</span><span><b>'+caption+'</b><small>'+info(store)+'</small></span>'+icon('next',16)+'</button>'
  }
  function district(){
    const stores=cityPlan.blocks.get('52').lots.map(l=>l.store)
    const main=stores.find(s=>s.main)
    const others=stores.filter(s=>!s.main).sort((a,b)=>b.routes.length-a.routes.length)
    const latest=others.find(s=>s.id===recent)
    return '<small class="official">'+stores.length+' 处零售场景 · 招牌上的条数代表可看的路线</small>'+
      banner(main,'逛社区超市')+
      (latest?banner(latest,'刚逛过 · '+latest.name):'')+
      '<div class="shopPeers">'+others.filter(s=>s!==latest).slice(0,4).map(s=>'<button data-shop="'+s.id+'">'+art(s.cover,30)+'<b>'+s.name+'</b>'+icon('next',14)+'</button>').join('')+'</div>'
  }
  function fromPoint(sites){
    const site=sites[0]
    const store=site&&cityPlan.point(site.route,site.node)?.store
    if(!store||store.routes.length<2)return ''
    return banner(store,'逛逛'+store.name)
  }
  function panel(){
    const lot=current(),store=lot.store,groups=store.groups
    const support=groups.find(g=>g.key==='support')
    const n=count(store)
    const tab=(k,title,on)=>'<button data-aisle="'+k+'" aria-pressed="'+on+'">'+title+'</button>'
    $('level').innerHTML='<button data-locate="52">'+icon('next',14)+'零售街区</button><span>F 批发零售 · '+lot.place.code+'</span>'
    $('chapter').textContent=store.name
    $('close').title='回到零售街区';$('close').setAttribute('aria-label','回到零售街区')
    $('views').innerHTML=(n?tab('all',(store.main?'全部商品':'店内路线')+' '+n,aisle!=='support'):'')+
      (support?tab('support',support.title+' '+support.order.length,aisle==='support'):'')+
      '<button data-gb="'+lot.place.code+'">国标归属</button>'
    const show=groups.filter(g=>aisle?g.key===aisle:g.key!=='support')
    let html='<div class="shopLead">'+(aisle&&aisle!=='support'?'<button data-aisle="all">'+icon('next',13)+'全部商品</button>':'')+
      '<span>'+(aisle==='support'?'点一项业务，看谁在支持这家店':'点商品，沿着供应链找源头')+'</span></div>'
    for(const g of show){
      if(g.key==='support'){
        const lessons={gb5212:'一盒奶从进货到卖出',gb5432:'谁把鲜奶低温送到店？',gb5930:'生鲜到店前在哪里保冷？',gb6621:'商家怎样核对货款？',cross:'控制器让乳品厂能自动加工鲜奶'}
        html+='<div class="shopServices">'+g.order.map(r=>{
          const {from,to}=source(r,store)
          return '<button data-shop-route="'+r+'">'+art(r,44)+'<span><b>'+(r==='cross'?'鲜奶生产为什么要用芯片？':networkName(r))+'</b><small>'+(lessons[r]||from+' → '+to)+'</small></span>'+icon('next',15)+'</button>'
        }).join('')+'</div>'
        continue
      }
      html+='<section class="storeRack" data-rack="'+g.key+'"><h3>'+g.title+'<small>'+g.order.length+'</small></h3>'
      for(let i=0;i<g.order.length;i+=4){
        html+='<div class="stockRow">'+g.order.slice(i,i+4).map(r=>{
          const title=retailPlan.name(r)
          return '<button data-shop-route="'+r+'" title="'+networkName(r)+' · 看供应链">'+art(r,46)+'<span>'+title+'</span></button>'
        }).join('')+'</div>'
      }
      html+='</section>'
    }
    if(aisle&&aisle!=='support')html+='<div class="nextAisles">'+groups.filter(g=>g.key!==aisle).map(g=>tab(g.key,g.title,false)).join('')+'</div>'
    html+='<button data-site-open="'+store.id+'" class="sitePrimary">'+icon('branch',16)+'看门店全部往来'+icon('next',14)+'</button>'
    html+='<small class="shopNote">这里把同类门店的示例放在一起。每条路线只展示该例涉及的交易。</small>'
    $('article').innerHTML=html
    showPreview(preview)
  }
  function tag(lot,width,small){
    const s=lot.store,name=s.name,n=s.routes.length,r=s.cover
    const featured=s.main||s.id===recent
    const title=name+' · '+s.routes.slice(0,4).map(retailPlan.name).join('、')+(n>4?' 等':'')
    const full=width>108||featured,brief=width>61||full
    const showArt=width>=100||featured||!brief||width>=79&&n===1
    const label=name
    const caption=brief?'<span>'+label+(full?'<small>'+(s.main?'进店选货 · '+count(s)+' 种':n>1?n+' 条路线':retailPlan.name(r))+'</small>':'')+'</span>':''
    const size=showArt?(full?32:24):0
    const badge=n>1&&!full&&brief?'<em>'+n+'条</em>':''
    const w=(brief?Math.max(language.units(label),full?4:0)*(small?11:12):0)+size+(badge?28:0)+(s.main?46:14)
    const h=full?42:brief?25:30
    const cls=(s.main?' mainStore':'')+(s.id===recent?' revisited':'')+(!brief?' justArt':'')
    return {w,h,title,cls,priority:featured?45:n>1?9:4,html:(showArt?art(r,size):'')+caption+badge}
  }
  function signs(meshes,zone){
    const lot=current(),store=lot.store
    if(!store.main)return ''
    const marks=store.groups.map(g=>({g,p:meshes.anchor(lot,g.xyz)}))
    if(!marks[0].p)return ''
    const mid=project(lot.x,.145,lot.z)
    const wide=W>=590,k=lot.size*W/motion.width
    if(k<230||mid.x<0||mid.x>W||mid.y<0||mid.y>H)return ''
    const offsets={cold:[-.13,-.13],fresh:[-.1,.05],food:[-.025,.14],daily:[.12,-.12],support:[.08,.11]}
    let html=''
    for(const {g,p} of marks){
      if(p.x<0||p.x>W||p.y<40||p.y>H)continue
      const [ox,oy]=offsets[g.key],dx=ox*k,dy=oy*k
      const edge=wide?64:48
      const x=clamp(p.x+dx,edge,W-edge-(g.key==='support'&&!wide?45:0))
      const y=clamp(p.y+dy,zone.top+(wide?40:19),zone.bottom-14)
      const angle=Math.atan2(p.y-y,p.x-x)
      const line='<i style="width:'+Math.hypot(p.x-x,p.y-y)+'px;transform:rotate('+angle+'rad)"></i>'
      html+='<div class="aisleMarker" style="left:'+x+'px;top:'+y+'px">'+line+
        '<button data-aisle="'+g.key+'" class="'+(groupFor(preview)===g.key?'lit':'')+'" aria-pressed="'+(aisle===g.key)+'">'+
        art(g.order[0],wide?30:23)+'<b>'+g.title+'</b>'+icon('next',12)+'</button></div>'
    }
    return html
  }
  function enter(lot){
    const s=lot.store
    if(page==='shop'&&s.id===id)return
    if(s.routes.length>1)return open(s.id)
    recent=s.id
    selectRoute(s.cover,'','shop/'+s.id)
  }
  function press(d){
    if(d.shop)open(d.shop,'',d.shopPreview)
    if(d.aisle&&page==='shop')choose(d.aisle)
    if(d.shopRoute&&page==='shop'){
      showPreview(d.shopRoute)
      selectRoute(d.shopRoute,'','shop/'+id)
    }
  }
  function highlight(e,store){
    const tip=$('brief')
    if(!store){tip.hidden=true;return}
    brief(e,'<b>'+store.name+'　'+(store.routes.length>1?'进店看看':'查看供应链')+'</b><div class="storeSample">'+
      store.routes.slice(0,3).map(r=>'<span>'+art(r,34)+retailPlan.name(r)+'</span>').join('')+'</div>')
  }
  function init(){
    const scene=$('scene')
    let mouse=null,tick=0
    scene.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||e.buttons||!city.active()||page==='story'||page==='shop'||performance.now()<hoverPause)return
      const button=e.target.closest('.storeTag')
      if(!button&&e.target!==$('view'))return
      mouse=e
      if(tick)return
      tick=requestAnimationFrame(()=>{
        tick=0
        if(!mouse||page==='story'||performance.now()<hoverPause)return
        const el=mouse.target.closest('.storeTag')
        if(el)highlight(mouse,cityPlan.lots.get(el.dataset.geoLot)?.store)
        else if(motion.width<15){
          ray.setFromCamera({x:2*mouse.clientX/W-1,y:1-2*mouse.clientY/H},camera)
          const lot=city.hoverLot(ray)
          if(lot&&!lot.store&&scene.classList.contains('quietLots')){
            const rec=siteBook.get(lot.place.id)
            brief(mouse,'<b>'+rec.name+'</b>')
          }else highlight(mouse,lot?.store)
        }
      })
    })
    scene.addEventListener('pointerout',e=>{
      if(e.target===$('view')||e.target.closest('.storeTag')){
        mouse=null;$('brief').hidden=true
      }
    })
    scene.addEventListener('pointerdown',()=>{mouse=null;$('brief').hidden=true})
    scene.addEventListener('wheel',()=>{mouse=null;$('brief').hidden=true},{passive:true})
    function hint(e){
      const el=e.target.closest('[data-shop-route]')
      if(el&&el.dataset.shopRoute!==preview)showPreview(el.dataset.shopRoute)
    }
    $('article').addEventListener('pointerover',hint)
    $('article').addEventListener('focusin',hint)
  }
  return {save,restore,valid,open,current,enter,press,init,hash,tag,signs,panel,district,fromPoint,
    choose}
})()
