// A hop adds one journey. Finish each breadth-first layer before expanding its
// winners, so a more obvious connection never costs an extra expansion.
function chainPaths(startIds){
  const paths=new Map(),costs=new Map()
  let front=[]
  for(const id of startIds){
    if(!libraryByRoute.has(id)||paths.has(id))continue
    front.push(id)
    paths.set(id,[])
    costs.set(id,0)
  }
  function isCenter(item,id){
    return item.level==='overview'? item.diagram.main[1]===id : facilities[id]?.code===item.code
  }
  while(front.length){
    const next=[]
    for(const from of front){
      const item=libraryByRoute.get(from),steps=paths.get(from)
      // A service at either end can be the point of the journey. Only charge
      // a detour penalty when a service is used as an intermediate stop.
      const div=Number(item.code.slice(0,2))
      const detour=steps.length && (div===43 || div>=53) ? 15 : 0
      for(const {id:via,lane} of item.diagram.points){
        const options=joinOptions(from,via)
        for(const [rank,option] of options.entries()){
          const {route,node,kind,service}=option
          const prior=paths.get(route)
          if(prior && prior.length<=steps.length)continue
          const target=libraryByRoute.get(route)
          // Favour shared facilities, then physical deliveries, then services.
          // Anchor overviews at their featured site where possible.
          let score=costs.get(from)+detour+(kind==='same'?0:service?50:25)
          if(!isCenter(target,node))score+=5
          if(!isCenter(item,via))score+=3
          if(lane)score+=2
          score+=Math.min(rank,9)/10
          if(prior && costs.get(route)<=score)continue
          if(!prior)next.push(route)
          paths.set(route,[...steps,{from,via,route,node}])
          costs.set(route,score)
        }
      }
    }
    front=next
  }
  return paths
}

// Follow the shortest connection between two activities. The traversal can go
// upstream or downstream. Keep the original arrows and direction on each edge.
function traceSites(graph,from,to){
  function center(route){
    const item=libraryByRoute.get(route)
    const node=item.level==='overview'?item.diagram.main[1]:item.diagram.points.find(p=>facilities[p.id].code===item.code).id
    return graph.pointId(route,node)
  }
  const a=center(from),b=center(to)
  const parents=new Map([[a,null]]),queue=[a]
  const adj=new Map(graph.points.map(p=>[p.id,[]]))
  for(const e of graph.edges){
    adj.get(e.a).push({site:e.b,edge:e})
    adj.get(e.b).push({site:e.a,edge:e})
  }
  for(const site of queue){
    if(parents.has(b))break
    for(const child of adj.get(site)){
      if(parents.has(child.site))continue
      parents.set(child.site,{prev:site,edge:child.edge})
      queue.push(child.site)
    }
  }
  if(!parents.has(b))return null
  const sites=new Set([b]),edges=new Set()
  for(let n=b;n!==a;){
    const {prev,edge}=parents.get(n)
    sites.add(prev);edges.add(edge);n=prev
  }
  return {sites,edges,a,b}
}
