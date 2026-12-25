// Screen-space annotations for the same fixed 3D lots as the supply lens.
// Floating badges (the buyer or an aggregate group) have no place marker.
function paymentLabels({zone:z,geoGraph:{anchors,g},meshes,moving},put,curve){
  const {doc:d,stops,payments}=payView.current()
  const {t}=econView,selected=payView.selected(),profit=payView.metric()==='gain'
  const compact=W<620||z.bottom-z.top<315
  const choice=payments[selected],lit=new Set(choice?[choice.a,choice.b]:[])
  const points=new Map(),coords={},bounds=[]
  const maxProfit=Math.max(.01,...d.stages.map(s=>Math.abs(s.earnings||0)))
  $('locality').hidden=true
  for(const [id,s] of stops){
    const lot=anchors.get(id),buyer=s.idx<0
    const long=payView.stageName(d,s)
    const abbreviated=({design:'Brand',assembly:'Assembly',fab:'Wafer fab',mobileShop:'Phone shop',display:'Display',battery:'Battery',dairy:'Dairy',market:'Store',truck:'Cold chain',pasture:'Dairy farm',packing:'Cartons',grid:'Grid',feed:'Forage',customer:'Buyer'})[s.node]
    const label=compact&&language.english()&&abbreviated&&(s.node!=='design'||d.r==='phone')?abbreviated:long
    const missing=profit&&!buyer&&s.earnings==null
    const n=buyer||!profit?s.amount:s.earnings
    const sum=missing?(s.budget?t('公共预算','Budget'):t('暂无数据','No figure')):(buyer?t('付 ','Pay '):'')+'¥'+payView.cash(n)
    const w=Math.min(compact?126:189,Math.max(compact?88:111,Math.ceil(Math.max(language.units(label)*(compact?11:12),sum.length*(compact?7:8)))+(compact?45:60)))
    const h=compact?40:51
    const p=lot?project(lot.x,.15+meshes.height(lot)*.37,lot.z):null
    const priority=buyer?112:s.idx===0?110:80-s.idx
    points.set(id,{id,s,label,long,sum,n,w,h,lot,priority,p,missing,buyer})
  }
  // Choose open space for the external customer, never an unrelated lot.
  const external=[...points.values()].filter(e=>!e.lot)
  for(const obj of external){
    const spots=[],root=points.get(payments[0].b).p
    for(const u of [.12,.88,.5])for(const v of [.18,.82,.5]){
      const x=z.left+(z.right-z.left)*u,y=z.top+(z.bottom-z.top)*v
      const sep=Math.min(...[...points.values()].filter(o=>o.p).map(o=>Math.hypot(x-o.p.x,y-o.p.y)))
      const distance=Math.hypot(x-root.x,y-root.y)
      const score=obj.buyer?Math.min(sep,compact?120:250)-.47*distance+v*28:sep+u*W*.13
      spots.push({x,y,score})
    }
    obj.p=spots.sort((a,b)=>b.score-a.score)[0]
  }
  const items=[]
  for(const {id,p,w,h,priority,lot} of points.values()){
    if(lot&&(p.x<z.left-12||p.x>z.right+12||p.y<z.top-12||p.y>z.bottom+20))continue
    items.push({id,x:clamp(p.x,z.left,z.right),y:clamp(p.y,z.top,z.bottom),priority,w:w+(compact?6:17),h:h+(compact?6:17)})
  }
  // Preserve the overview's positions whenever possible. On tight screens
  // give the current payment first claim on the available label space.
  let boxes=arrangeCallouts(items,z)
  const current=choice||payments[0]
  const pair=items.filter(o=>o.id===current.a||o.id===current.b)
  if(pair.length===2&&pair.some(o=>!boxes.has(o.id))){
    for(const o of pair)o.priority+=200
    boxes=arrangeCallouts(items,z)
    if(pair.some(o=>!boxes.has(o.id))){
      // A short phone screen can have less than two rows left for labels.
      // Dock the two ends on opposite sides and retain their site leaders.
      boxes.clear()
      pair.sort((a,b)=>a.x-b.x)
      pair.forEach(({id,y,w,h},i)=>boxes.set(id,{
        x:i?z.right-w/2:z.left+w/2,
        y:clamp(y,z.top+h/2,z.bottom-h/2)
      }))
    }
  }
  let html='',leaders='',lines=''
  for(const [id,o] of points){
    const {s,label,p,lot,buyer,w,h,sum,missing,n}=o
    const b=boxes.get(id)
    if(!b)continue
    const active=selected>=0&&lit.has(id),dim=selected>=0&&!active
    const color=buyer?'#725127':missing?'#75897f':profit?n<0?'#b34332':'#08735a':'#a8560b'
    const x=b.x,y=b.y
    if(lot)leaders+='<g opacity="'+(dim?.34:1)+'"><path d="M'+p.x+' '+p.y+'L'+x+' '+y+'" fill="none" stroke="white" stroke-width="5"/><path d="M'+p.x+' '+p.y+'L'+x+' '+y+'" stroke="'+color+'" stroke-width="2"/><circle cx="'+p.x+'" cy="'+p.y+'" r="6" fill="'+color+'" stroke="white" stroke-width="2"/></g>'
    const size=compact?23:32
    const art=lot?(g.members.has(id)?placeArt(id,size):'<img alt="" src="'+miniatures[siteKey(lot)]+'" width="'+size+'" height="'+size+'">'):buyer?icon('house',size-5):icon('tree',size-5)
    const pct=missing?0:Math.min(100,100*Math.abs(n)/(buyer||!profit?100:maxProfit))
    const title=o.long+' · '+sum
    html+='<button class="payStop'+(active?' lit':'')+(dim?' dim':'')+(buyer?' buyer':'')+(!lot?' detached':'')+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--money:'+color+';--fill:'+pct+'%" data-ec-bill="'+Math.max(0,s.idx)+'" title="'+title+'" aria-label="'+title+'" aria-pressed="'+(s.idx===selected&&selected>=0)+'">'+art+'<span><strong>'+label+'</strong><b>'+sum+'</b></span><i></i></button>'
    coords[id]={x,y,w,h,badge:true}
    bounds.push({x,y,w:w/2+4,h:h/2+4})
  }
  const visible=payments.filter(e=>coords[e.a]&&coords[e.b]),all=Object.values(coords)
  for(const e of visible){
    const a=coords[e.a],b=coords[e.b]
    const bend=curve(e,coords,all,visible),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
    const close=Math.abs(dx)<(a.w+b.w)/2+32&&Math.abs(dy)<(a.h+b.h)/2+30
    const cx=(a.x+b.x)/2-dy/len*(close&&!bend?45:bend)*1.5
    const cy=(a.y+b.y)/2+dx/len*(close&&!bend?45:bend)*1.5
    const trim=(p,pad)=>{
      const x=cx-p.x,y=cy-p.y
      const ratio=Math.min(.97,(p.w/2+pad)/Math.abs(x||.001),(p.h/2+pad)/Math.abs(y||.001))
      return [p.x+x*ratio,p.y+y*ratio]
    }
    const [x1,y1]=trim(a,2),[x2,y2]=trim(b,4)
    const angle=Math.atan2(y2-cy,x2-cx)*180/Math.PI
    const path='M'+x1+' '+y1+'Q'+cx+' '+cy+' '+x2+' '+y2
    const w=(compact?1.5:2.1)+Math.sqrt(e.amount/100)*(compact?4:6)
    const chosen=e.index===selected,amount=payView.cash(e.amount)
    const title=points.get(e.a).long+' → '+points.get(e.b).long+' · ¥'+amount
    const radius=(compact?4:5)+w*.62
    const grouped=!!d.stages[e.index].names
    const movingCoin=grouped||reduced.matches||moving?'':'<g pointer-events="none"><circle r="'+radius+'" fill="#ffdc62" stroke="#9b5214" stroke-width="1.4"/><text y=".36em" font-size="'+(radius*1.54)+'" text-anchor="middle" font-weight="800">¥</text><animateMotion dur="'+(chosen?1.8:3.1)+'s" begin="-'+(e.index*.47)+'s" repeatCount="indefinite" path="'+path+'"/></g>'
    lines+='<g data-ec-bill="'+e.index+'" role="button" tabindex="0" aria-label="'+title+'" class="transfer payment'+(chosen?' related':'')+'" style="--paint:'+(grouped?'#677e78':chosen?'#a84a0b':'#bf711d')+'"><title>'+title+'</title>'+
      '<path class="underlay" d="'+path+'" style="stroke-width:'+(w+3.6)+'"/><path class="stream" d="'+path+'" style="stroke-width:'+w+(grouped?';stroke-dasharray:5 4':'')+'"/>'+
      '<path class="arrowpoint" d="M2 0L-11 -6L-8 0L-11 6Z" transform="translate('+x2+' '+y2+') rotate('+angle+') scale('+(compact?.74:1)+')"/>'+movingCoin+'<path class="widehit" d="'+path+'"/></g>'
  }
  productLayout={g,coords}
  $('paths').classList.toggle('focused',selected>=0)
  put($('tethers'),leaders)
  put($('markers'),html)
  put($('paths'),lines)
}
