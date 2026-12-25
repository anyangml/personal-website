// A close view puts off-screen neighbours on the two sides of the selected
// building. The map view instead pins both endpoints to their city lots.
function siteLabels({zone:z,meshes,moving},put){
  const rec=siteView.current(),l=siteView.displayed(),lot=rec.lot,wide=siteView.wide()
  const center=project(lot.x,.144+meshes.height(lot)*.36,lot.z)
  const small=W<605
  let lines='',html=''
  const at=(x,y)=>'left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px'
  const current=siteView.network()
  const mid=(z.top+z.bottom)*.5
  const outOfFrame=center.x<0||center.x>W||center.y<50||center.y>H-46
  const head=$('locality')
  head.hidden=false
  const path=rec.lot.key==='life'?'<span>生活区</span>':'<button data-geo-block="'+lot.code+'">'+compact(lot.code)+'</button>'
  put(head,'<button data-geo-overview="1">'+icon('globe',15)+'全景</button>'+icon('next',12)+path+icon('next',12)+
    '<button data-reframe="1">'+icon('target',13)+rec.name+'</button>')
  // SVG arrows stop at the visible edge of a card, and move in the same
  // direction even on the return trip from a customer to its supplier.
  function arrow(a,b,row,curve=0,control=null){
    const x=control?.x??(a.x+b.x)*.5,y=control?.y??(a.y+b.y)*.5+curve
    const angle=Math.atan2(b.y-y,b.x-x)
    const d='M'+a.x+' '+a.y+' Q'+x+' '+y+' '+b.x+' '+b.y
    const color=flowStyles[row.kind].color
    lines+='<g class="workFlow '+row.kind+'" style="color:'+color+'"><path d="'+d+'" class="rim"/><path d="'+d+'" class="track"/>'+
      '<path d="'+d+'" class="movingDot" pathLength="100"/><path class="arrowEnd" d="M2 0 -9 -5 -7 0 -9 5Z" transform="translate('+b.x+' '+b.y+')rotate('+(angle*180/Math.PI)+')"/></g>'
  }
  function edge(a,b){
    const dx=b.x-a.x,dy=b.y-a.y
    const k=Math.min((a.w/2+2)/Math.max(.01,Math.abs(dx)),(a.h/2+1)/Math.max(.01,Math.abs(dy)))
    return {x:a.x+dx*k,y:a.y+dy*k}
  }
  // Try bends on both sides of the straight path. Score the *visible*
  // segment between the rims, so a nearby sign cannot hide a handoff.
  function connect(a,b,row,boxes,both){
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1
    let best,score=Infinity
    const bends=both?[36,72,119,180,235]:[0,32,-32,64,-64,105,-105,156,-156,220,-220,292,-292]
    for(const bend of bends){
      const control={x:(a.x+b.x)/2-dy/d*bend*2,y:(a.y+b.y)/2+dx/d*bend*2}
      const p=edge(a,control),q=edge(b,control)
      let cost=Math.abs(bend)
      if(Math.hypot(p.x-q.x,p.y-q.y)<23)cost+=65
      const n=Math.max(8,Math.ceil((d+Math.abs(bend))/13))
      for(let k=0;k<=n&&cost<score;k++){
        const t=k/n,u=1-t
        const x=u*u*p.x+2*u*t*control.x+t*t*q.x,y=u*u*p.y+2*u*t*control.y+t*t*q.y
        if(x<7||x>W-7||y<z.top-5||y>z.bottom+5)cost+=190
        for(const box of boxes){
          if(box===a||box===b||!box.on)continue
          if(Math.abs(x-box.x)<box.w/2+8&&Math.abs(y-box.y)<box.h/2+7)cost+=260
        }
      }
      if(cost<score){score=cost;best={p,q,control}}
      if(!cost)break
    }
    if(best)arrow(best.p,best.q,row,0,best.control)
  }
  function card(row,enter,x,y,w,h){
    const peer=siteBook.get(row.peer),name=peer.name
    const iconSize=small?24:36
    const all=row.labels.join('、')
    const limit=Math.floor((w-iconSize-(small?8:21))/(small?9:11.5))
    const summary=language.units(all)<=limit?all:row.labels.length>1?(language.english()?row.label:row.label.slice(0,Math.max(2,limit-3)))+'等'+row.labels.length+'项':all
    const label=(!enter&&peer.lot.key==='G'&&row.kind==='goods')?'承运 · '+summary:summary
    const hint=enter?name+'提供'+all:'交给'+name+' · '+all
    const art=siteView.model(peer,iconSize)
    const text='<span><b>'+name+'</b><small>'+label+'</small></span>'
    return '<button class="workPin '+(enter?'supplyPin':'receivePin')+(siteView.matches(row)?' reached':'')+'" data-site-link="'+row.index+'" aria-label="'+hint+'" title="'+hint+'" style="'+
      at(x,y)+';width:'+w+'px;height:'+h+'px;--flow:'+flowStyles[row.kind].color+'">'+(enter?art+text:text+art)+'</button>'
  }
  if(wide){
    const points=new Map(),boxes=[],linked=new Map()
    for(const row of [...siteView.signs(l.ins),...siteView.signs(l.outs)])if(!linked.has(row.peer))linked.set(row.peer,row)
    for(const s of current){
      const pos=project(s.lot.x,.145+meshes.height(s.lot)*.28,s.lot.z)
      const w=small?Math.min(100,Math.max(76,language.units(s.name)*10+33)):Math.min(155,Math.max(116,language.units(s.name)*13+65)),h=small?37:47
      points.set(s.id,{...pos,w,h})
      boxes.push({...pos,id:s.id,w:w+(small?5:12),h:h+12,priority:s===rec?10:0})
    }
    const seats=arrangeCallouts(boxes,z)
    for(const [key,point] of points){
      const p=seats.get(key)
      if(!p)continue
      const s=siteBook.get(key),w=point.w,h=point.h
      const isCenter=s===rec
      const dot='<circle cx="'+point.x+'" cy="'+point.y+'" r="4" fill="#175949" stroke="#fff" stroke-width="2"/>'
      lines+='<path d="M'+point.x+' '+point.y+'L'+p.x+' '+p.y+'" fill="none" stroke="#276657" stroke-width="1.4"/>'+dot
      if(isCenter){
        html+='<button class="workPin centerPin" data-site-mode="close" style="'+at(p.x,p.y)+';width:'+w+'px;height:'+h+'px">'+s.name+icon('target',14)+'</button>'
      }else html+=card(linked.get(key),l.ins.some(r=>r.peer===key),p.x,p.y,w,h)
      Object.assign(point,p,{w,h,on:true})
    }
    const main=points.get(rec.id)
    if(main.on){
      for(const [enter,rows] of [[true,l.ins],[false,l.outs]]){
        const painted=new Set()
        for(const row of rows){
          const peer=points.get(row.peer)
          if(!peer?.on||painted.has(row.peer))continue
          painted.add(row.peer)
          const [a,b]=enter?[peer,main]:[main,peer]
          connect(a,b,row,[...points.values()],l.ins.some(r=>r.peer===row.peer)&&l.outs.some(r=>r.peer===row.peer))
        }
      }
    }
  }else if(!outOfFrame){
    const w=small?Math.min(98,W*.24):Math.min(148,W*.20),h=small?39:51
    const scale=lot.size*W/motion.width
    const max=Math.max(1,Math.min(6,Math.floor((z.bottom-z.top-20)/(h+11))))
    const sides=[siteView.signs(l.ins),siteView.signs(l.outs)]
    for(const [index,rows] of sides.entries()){
      const enter=!index,side=enter?-1:1
      const x=enter?z.left+w/2:W-w/2-z.left
      const count=Math.min(max,rows.length)
      if(!count){
        const text=siteView.example(rec,enter)
        if(text){
          const [cargo,customer]=text.split(' → ')
          const items=enter?text.split('、'):[cargo,customer].filter(Boolean)
          const rows=items.map((t,i)=>'<div>'+(i===1&&!enter?icon('arrow',15):'')+t+'</div>').join('')
          html+='<div class="exampleSign" style="'+at(x,mid)+';width:'+w+'px">'+
            '<small>行业举例</small><b>'+(enter?'常用投入':'交付去向')+'</b>'+rows+'</div>'
        }else if(enter&&rec.all.ins.length){
          html+='<button class="workPin centerPin" style="'+at(x,mid)+';width:'+w+'px;padding:10px 3px" data-site-show="siteIn">看其他投入'+icon('next',14)+'</button>'
        }
        continue
      }
      const spacing=Math.min(small?58:78,(z.bottom-z.top-36)/count)
      const y0=Math.max(z.top+(small?30:36)+h/2,mid-(count-1)*spacing/2)
      const head=enter?'从哪里来':'交到哪里'
      const yTitle=y0-h/2-(small?15:19)
      const total=(enter?l.ins:l.outs).length
      html+=rows.length>max?'<button class="workSide more" style="'+at(x,yTitle)+'" data-site-show="'+(enter?'siteIn':'siteOut')+
        '" aria-label="'+head+'，已显示'+count+'张招牌，查看全部'+total+'项" title="查看全部'+total+'项">'+head+' '+count+'/'+rows.length+icon('next',12)+'</button>':
        '<span class="workSide" style="'+at(x,yTitle)+'">'+head+'</span>'
      rows.slice(0,max).forEach((row,i)=>{
        const y=y0+spacing*i
        const a={x:x-side*(w/2+3),y}
        const b={x:center.x+side*Math.min(scale*.319,Math.max(W*.145,W/2-w-52)),y:center.y+(y-mid)*.40}
        if((a.x-b.x)*side>10)arrow(enter?a:b,enter?b:a,row,(mid-y)*.08)
        html+=card(row,enter,x,y,w,h)
      })
    }
    if(rec.id==='dairy'&&scale>205){
      const spots=[[-.87,1,1.7],[.26,.86,1.7],[1.39,.8,1.7],[2.52,1,1.7]]
      spots.forEach((xyz,i)=>{
        const p=meshes.anchor(lot,xyz),line=rec.lines[i]
        if(!p||p.x<22||p.x>W-22||p.y<z.top||p.y>z.bottom-22)return
        const yes=l.id===line.id,sz=small?21:32
        html+='<button class="beltPin" aria-pressed="'+yes+'" aria-label="看'+line.title+'生产线" title="'+line.title+'" data-site-line="'+line.id+'" style="'+at(p.x,p.y+sz*1.1)+'">'+siteView.batchArt(rec,line,sz)+'</button>'
      })
    }
  }
  if(outOfFrame)html+='<button data-reframe="1" class="workReset" style="'+at(W/2,mid)+'">'+icon('target',16)+'回到'+rec.name+'</button>'
  put($('pinsOnMap'),html)
  put($('tethers'),lines)
}
