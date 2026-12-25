// Coordinates are in the same x/z plane as the twenty original landmarks.
// Nothing here depends on viewport, current route, order of exploration or zoom.
function planCity(data,regions){
  const sectors=new Map(),blocks=new Map(),lots=new Map(),byPlace=new Map()
  const bounds=(x,z,w,d)=>({x,z,w,d})
  function cells(b,total,aspect=1.12){
    let cols=1,rows=total,best=Infinity
    for(let n=1;n<=total;n++){
      const m=Math.ceil(total/n)
      const cost=Math.abs(Math.log(b.w*m/(b.d*n*aspect)))+(n*m-total)/total*.94
      if(cost<best){cols=n;rows=m;best=cost}
    }
    const h=b.d/rows,cells=[]
    for(let row=0,left=total;row<rows;row++){
      const count=Math.ceil(left/(rows-row)),w=b.w/count
      for(let i=0;i<count;i++)cells.push(bounds(b.x+w*(i-(count-1)*.5),b.z+h*(row-(rows-1)*.5),w,h))
      left-=count
    }
    return cells
  }
  for(const [key,places] of data.bySector){
    const home=key==='life'
    const sector=home?bounds(0,25.1,17,3.6):bounds(...regions[key].slice(0,2),10.35,8.15)
    const codes=[...new Set(places.map(p=>p.division))].sort()
    const blocksHere=cells(sector,codes.length,1.15)
    Object.assign(sector,{key,blocks:blocksHere,places})
    sectors.set(key,sector)
    blocksHere.forEach((b,i)=>{
      const code=codes[i],entries=data.byDivision.get(code)
      const pad=Math.min(b.w,b.d)*.023
      const area=bounds(b.x,b.z,b.w-2*pad,b.d-2*pad)
      const grouped=code==='52'?null:sitePlan.group(entries)
      const streets=grouped?cells(area,grouped.length,1.08):retailPlan.layout(entries,area)
      streets.sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))
      Object.assign(b,{key,code,lots:streets,size:Math.min(b.w,b.d*1.15)})
      blocks.set(code,b)
      streets.forEach((s,j)=>{
        if(grouped)Object.assign(s,grouped[j])
        else Object.assign(s,{model:s.store.model,name:s.store.name,products:s.places.flatMap(p=>p.products)})
        const {place}=s,size=Math.min(s.w,s.d*1.11)
        Object.assign(s,{size,code,key})
        for(const member of s.places)byPlace.set(member.id,s)
        lots.set(place.id,s)
      })
    })
  }
  function point(route,node){const p=data.at(route,node);return p&&byPlace.get(p.id)}
  function center(route){const p=data.center(route);return p&&byPlace.get(p.id)}
  return {sectors,blocks,lots,byPlace,point,center}
}
const cityPlan=planCity(geography,regions)
