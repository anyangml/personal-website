// Run with node verify-callouts.cjs. No DOM, Three.js or browser needed.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
const arrange=vm.compileFunction(read('map-callouts')+'\nreturn arrangeCallouts',[],
  {filename:'map-callouts.js'})()
const phone={left:8,top:115,right:368,bottom:650}
const desktop={left:24,top:113,right:1000,bottom:600}
const epsilon=1e-5
const cluster=(n,x,y,w=76,h=27)=>Array.from({length:n},(_,id)=>({id,x,y,w,h,priority:n-id}))
function check(items,r,obstacles=[]){
  const labels=arrange(items,r,obstacles)
  assert(labels instanceof Map)
  const occupied=obstacles.slice()
  for(const [id,b] of labels){
    const a=items.find(p=>p.id===id)
    assert.deepEqual([b.w,b.h],[a.w,a.h])
    assert(b.x-b.w/2>=r.left-epsilon&&b.x+b.w/2<=r.right+epsilon)
    assert(b.y-b.h/2>=r.top-epsilon&&b.y+b.h/2<=r.bottom+epsilon)
    for(const c of occupied){
      assert(Math.abs(b.x-c.x)>=(b.w+c.w)/2+4-epsilon||
        Math.abs(b.y-c.y)>=(b.h+c.h)/2+4-epsilon,'label overlap '+id)
    }
    for(const p of items){
      assert(Math.abs(b.x-p.x)>=b.w/2+6-epsilon||
        Math.abs(b.y-p.y)>=b.h/2+6-epsilon,'covered site '+p.id)
    }
    occupied.push(b)
  }
  return labels
}

// Exact and near coincidences should fan out without a second row of labels
// covering the leaders. Verify both sides align on their inner edges.
for(const r of [phone,desktop]){
  const x=(r.right+r.left)/2,y=(r.bottom+r.top)/2
  const items=cluster(15,x,y).map(a=>Object.freeze(r===phone?a:{...a,w:80+(a.id%5)*8,h:32}))
  const labels=check(Object.freeze(items),r)
  assert.equal(labels.size,15)
  assert.deepEqual(check(items,r),labels)
  assert.deepEqual(check(items.slice().reverse(),r),labels)
  assert.equal(labels.get(0).y,y)
  const pan=items.map(a=>({...a,x:x+.35,y:y-.75}))
  const moved=check(pan,r)
  const jitter=check(items.map(a=>({...a,x:x+Math.sin(a.id),y:y+.4*Math.sin(3*a.id)})),r)
  for(const [id,b] of labels){
    assert.equal(Math.abs(b.x-x)-b.w/2,8)
    assert(Math.abs(moved.get(id).x-b.x-.35)<epsilon)
    assert(Math.abs(moved.get(id).y-b.y+.75)<epsilon)
    assert.deepEqual(jitter.get(id),b)
  }
}

const single=cluster(1,100,300)
const blocker=Object.freeze({x:165,y:300,w:100,h:60})
assert.equal(check(single,phone,Object.freeze([blocker])).get(0).x,54)
assert.equal(check(single,phone,[{x:188,y:380,w:360,h:540}]).size,0)
assert.equal(check(cluster(1,90,150,400),phone).size,0)
assert.equal(check([],phone).size,0)
const narrow={left:0,top:0,right:100,bottom:30}
assert.deepEqual([...check(cluster(8,3,15).reverse(),narrow).keys()],[0])
const dense=cluster(15,188,380).map((a,i)=>({...a,x:a.x+20*Math.sin(i),y:a.y+30*Math.cos(i*2)}))
assert.equal(check(dense,phone,[{x:320,y:425,w:65,h:104}]).size,15)
assert.equal(check(cluster(15,phone.left,phone.top),phone).size,15)
const crowded=cluster(829,188,380).reverse()
const visible=arrange(crowded,phone)
assert(visible.size>=15&&visible.size<=40&&visible.has(0)&&!visible.has(828))

// Project each real journey at two scales using its fixed city lots. This
// fixture exercises very tight groups in the manufacturing district.
const ctx=vm.createContext({})
for(const name of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components','library-extra',
  'library-data','joins','flow-types','expansion','paths','geography','site-plan','retail-plan','city-plan']){
  vm.runInContext(read(name),ctx,{filename:name+'.js'})
}
const {libraryItems,cityPlan}=vm.runInContext('({libraryItems,cityPlan})',ctx)
let placements=0
for(const r of [phone,desktop])for(const item of libraryItems){
  const pts=item.diagram.points.map(p=>cityPlan.point(item.id,p.id))
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.z*.76)
  const x0=Math.min(...xs),y0=Math.min(...ys),dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0
  const scale=Math.min(38,(r.right-r.left-108)/(dx+1),(r.bottom-r.top-56)/(dy+1))
  const sites=pts.map((p,id)=>({id,x:(xs[id]-x0-dx/2)*scale+(r.left+r.right)/2,
    y:(ys[id]-y0-dy/2)*scale+(r.top+r.bottom)/2,w:r===phone?76:98,h:r===phone?27:32}))
  const labels=check(sites,r)
  assert.equal(labels.size,sites.length,item.id)
  placements+=labels.size
}
// Report timing without making correctness depend on machine speed.
const ms=[]
for(let i=0;i<300;i++){
  const start=performance.now()
  arrange(dense,phone)
  ms.push(performance.now()-start)
}
ms.sort((a,b)=>a-b)
console.log('Callout checks passed',{routes:libraryItems.length,placements,
  dense15p95ms:+ms[Math.floor(ms.length*.95)].toFixed(3)})
