// Use one fixed expansion order for map IDs. A smaller journey can give the
// same site a different ID, so always look it up with its route and local node.
const geography=(()=>{
  const paths=chainPaths(['milk'])
  const steps=[...paths.values()].filter(path=>path.length).map(path=>path.at(-1))
  const world=assembleChains('milk',steps)
  const byId=new Map(),byDivision=new Map(),bySector=new Map(),centers=new Map()
  for(const [sector,,groups] of divisions){
    bySector.set(sector,[])
    for(const label of groups)byDivision.set(label.slice(0,2),[])
  }
  // Households have no industry code. Keep them outside the GB hierarchy.
  bySector.set('life',[])
  byDivision.set('life',[])
  const places=world.points.map(({id})=>{
    const {name,model,code}=facilities[id]
    const division=code?code.slice(0,2):'life'
    const sector=code?codeRegion[division]:'life'
    const place={id,name,model,code,division,sector,sites:world.members.get(id),products:[]}
    byId.set(id,place)
    byDivision.get(division).push(place)
    bySector.get(sector).push(place)
    return place
  })
  const at=(route,node)=>byId.get(world.pointId(route,node))
  const center=route=>centers.get(route)
  // Follow traceSites' choice of center. The library lists featured items first.
  for(const {id,diagram,level,code} of libraryItems){
    const node=level==='overview'?diagram.main[1]:diagram.points.find(p=>facilities[p.id].code===code).id
    const place=at(id,node)
    place.products.push(id)
    centers.set(id,place)
  }
  function representatives(place){
    return [...new Set([...place.products,...place.sites.map(s=>s.route)])]
  }
  return {places,byId,byDivision,bySector,at,center,representatives,transactions:world.edges}
})()
