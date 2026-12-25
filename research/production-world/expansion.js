// Keep one persistent location for every joined facility. Links are admitted
// only by the curated route index. Merely sharing an industry isn't a join.
const networkName=id=>libraryByRoute.get(id)?.name||''
const equivalentSites=(()=>{
  const groups=new Map()
  for(const item of libraryItems)for(const pt of item.diagram.points){
    const key=item.id+'/'+pt.id
    if(groups.has(key))continue
    const group=new Set([key])
    for(const member of group){
      const [r,n]=member.split('/')
      groups.set(member,key)
      for(const o of joinOptions(r,n))if(o.kind==='same')group.add(o.route+'/'+o.node)
    }
  }
  return groups
})()
function assembleChains(root,steps){
  const locationIds=new Map()
  const members=new Map(),mapped=new Map(),points=[],edges=[],layers=[],routes=new Set()
  const keyOf=(r,n)=>r+'/'+n
  const pointId=(r,n)=>mapped.get(keyOf(r,n))
  function attach(r,link){
    const source=libraryByRoute.get(r)?.diagram
    if(!source||routes.has(r))return false
    const index=layers.length,anchor=link&&pointId(link.from,link.via)
    const pin=link&&joinOptions(link.from,link.via).find(opt=>opt.route===r&&opt.node===link.node)
    if(index&&(!pin||!anchor))return false
    const layer={index,route:r,anchor,pin,original:link,ids:[],added:[]}

    const ordered=[...source.points].sort((a,b)=>Number(b.id===pin?.node)-Number(a.id===pin?.node))
    for(const pt of ordered){
      const n=pt.id
      const group=equivalentSites.get(keyOf(r,n))
      let id=locationIds.get(group)||n
      if(!locationIds.has(group)&&members.has(n)){
        id=r+'_'+n
        facilities[id]=facilities[n]
      }
      locationIds.set(group,id)
      if(!members.has(id)){
        points.push({...pt,id,layer:index})
        members.set(id,[])
        layer.added.push(id)
      }
      members.get(id).push({route:r,node:n})
      mapped.set(keyOf(r,n),id)
      layer.ids.push(id)

    }
    function insert(edge){
      if(edge.a===edge.b)return
      const prior=edges.find(e=>e.a===edge.a&&e.b===edge.b&&transferType(edge)===transferType(e))
      if(prior){
        prior.routes.push(r)
        if(!prior.labels.includes(edge.label))prior.labels.push(edge.label)
        return
      }
      edges.push({...edge,layer:index,routes:[r],labels:[edge.label]})
    }
    // Close loops too. If a second reviewed relationship has both endpoints
    // on screen, show it regardless of which route the visitor added first.
    for(const {id:n} of ordered)for(const connection of joinOptions(r,n)){
      if(connection.kind!=='bridge'||!routes.has(connection.route))continue
      const here=pointId(r,n),there=pointId(connection.route,connection.node)
      const [a,b]=connection.reverse?[there,here]:[here,there]
      insert({a,b,label:connection.label,role:connection.service?'service':'bridge',bridge:connection})
    }
    for(const edge of source.edges){
      insert({...edge,a:pointId(r,edge.a),b:pointId(r,edge.b),source:edge})
    }
    routes.add(r);layers.push(layer)
    return true
  }
  attach(root,null)
  for(const s of steps)if(!attach(s.route,s))break
  const options=new Map()
  for(const [id,sites] of members){
    const list=[],seen=new Set(routes)
    for(const site of sites){
      for(const opt of joinOptions(site.route,site.node)){
        if(seen.has(opt.route))continue
        seen.add(opt.route)
        list.push({...opt,via:site.node,from:site.route,anchor:id})
      }
    }
    options.set(id,list)
  }
  return {main:products[root].main,points,edges,layers,routes,members,options,pointId}
}

// The original islands stay fixed in map coordinates. Each new branch grows
// into free space around its anchor. Cost discourages crossings, covered labels,
// and unrelated nodes landing on a delivery line.
function arrangeChains(g,prior=null){
  const pos={},placed=[],wires=[]
  const root=g.layers[0].route
  const list=libraryByRoute.get(root).diagram.points
  const cell=g.main.length===3?289:229,dy=180
  let depth=0
  function place(id,x,y){
    pos[id]={x,y,id}
    placed.push(pos[id])
    for(const e of g.edges)if(e.layer<=depth&&(e.a===id&&pos[e.b]||e.b===id&&pos[e.a]))wires.push([pos[e.a],pos[e.b]])
  }
  for(const pt of list)place(pt.id,(pt.i+pt.offset-(g.main.length-1)/2)*cell,pt.lane*dy)
  const sq=x=>x*x
  const area=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)
  const crosses=(a,b,c,d)=>area(a,b,c)*area(a,b,d)<0&&area(c,d,a)*area(c,d,b)<0
  function distance(p,a,b){
    if(p.x<Math.min(a.x,b.x)-110||p.x>Math.max(a.x,b.x)+110||
       p.y<Math.min(a.y,b.y)-110||p.y>Math.max(a.y,b.y)+110)return 111
    const dx=b.x-a.x,dy=b.y-a.y
    const t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.y-a.y)*dy)/(sq(dx)+sq(dy)||1)))
    return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t)
  }
  function cost(p,near,primary,prefer,cap){
    let score=0
    for(const q of placed){
      if(Math.abs(p.x-q.x)>231||Math.abs(p.y-q.y)>178)continue
      const d=Math.hypot((p.x-q.x)/202,(p.y-q.y)/156)
      if(d<.91)return Infinity
      if(d<1.14)score+=(1.14-d)*130
    }
    for(const {base:b,inward,main} of near){
      const dx=(p.x-b.x)*(inward?-1:1),dy=p.y-b.y
      const d=Math.hypot(dx,dy)
      score+=Math.abs(d-218)*.48+Math.max(0,145-dx)*(main?.57:.19)
      if(main)score+=Math.abs(dy)*.17
      if(score>=cap)return Infinity
      for(const q of placed){
        if(q===b)continue
        const gap=distance(q,b,p)
        if(gap<110)score+=(110-gap)*7
      }
      for(const [a,c] of wires){
        if(crosses(b,p,a,c))score+=550
        const gap=distance(p,a,c)
        if(gap<102)score+=(102-gap)*6
      }
    }
    score+=Math.abs(p.y)*.052+Math.abs(p.x)*.02
    if(!primary.main&&prefer)score+=prefer*(primary.base.y-p.y)*.11
    return score
  }
  for(const layer of g.layers.slice(1)){
    depth=layer.index
    for(const e of g.edges)if(e.layer===depth&&pos[e.a]&&pos[e.b])wires.push([pos[e.a],pos[e.b]])
    if(prior&&layer.added.every(id=>prior[id])){
      for(const id of layer.added)place(id,prior[id].x,prior[id].y)
      continue
    }
    const todo=new Set(layer.added)
    while(todo.size){
      let next,near,rank=-1
      for(const id of todo){
        const n=[]
        for(const e of g.edges){
          if(e.layer>layer.index)continue
          const b=e.a===id?pos[e.b]:e.b===id?pos[e.a]:null
          if(b)n.push({base:b,inward:e.a===id,main:e.role==='main'||!!e.bridge})
        }
        if(!n.length)continue
        const value=n.length*4+(n.some(k=>k.main)?2:0)
        if(value>rank){rank=value;near=n;next=id}
      }
      if(!next)throw Error('Disconnected expansion '+layer.route)
      const primary=near[0],b=primary.base,s=primary.inward?-1:1
      const lane=g.points.find(p=>p.id===next).lane
      let best=Infinity,pick
      for(let radius=1;radius<=Math.ceil(Math.sqrt(placed.length))+2;radius++){
        for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
          if(Math.max(Math.abs(i),Math.abs(j))!==radius)continue
          const p={x:b.x+i*226*s,y:b.y+j*180}
          const score=cost(p,near,primary,lane,best)
          if(score<best){pick=p;best=score}
        }
        if(best<230||pick&&radius>=3)break
      }
      place(next,pick.x,pick.y)
      todo.delete(next)
    }
  }
  for(const edge of g.edges){
    const a=pos[edge.a],b=pos[edge.b]
    const minX=Math.min(a.x,b.x)-391,maxX=Math.max(a.x,b.x)+391,minY=Math.min(a.y,b.y)-391,maxY=Math.max(a.y,b.y)+391
    const others=placed.filter(p=>p!==a&&p!==b&&p.x>minX&&p.x<maxX&&p.y>minY&&p.y<maxY)
    const opposite=g.edges.some(e=>e.a===edge.b&&e.b===edge.a)
    const parallel=g.edges.find(e=>e!==edge&&e.a===edge.a&&e.b===edge.b)
    const sign=parallel&&transferType(edge)==='service'?-1:1
    let bend=0,top=1e8
    for(const offset of opposite||parallel?[sign*55,sign*85,sign*130]:[0,65,-65,126,-126,205,-205,295,-295]){
      const len=Math.hypot(b.x-a.x,b.y-a.y)||1
      const mid={x:(a.x+b.x)/2-(b.y-a.y)*offset/len,y:(a.y+b.y)/2+(b.x-a.x)*offset/len}
      let c=Math.abs(offset)*.15
      for(const p of others)c+=Math.max(0,96-Math.min(distance(p,a,mid),distance(p,b,mid)))
      if(c<top){top=c;bend=offset}
      if(!c)break
    }
    edge.bend=bend
  }
  return pos
}
