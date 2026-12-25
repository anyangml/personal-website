// Identity belongs to the address, even when several chains share a workshop.
// Geometry is created only on first use, then baked into one mesh by buildWorld.
const siteKey=lot=>'site/'+lot.place.id
function siteArtist(T){
  const cube=new T.BoxGeometry(1,1,1),stone=new T.IcosahedronGeometry(1,0)
  const paint=new Map(),rounds=new Map()
  function kit(){
    const g=new T.Group()
    function put(shape,color,x,y,z){
      if(!paint.has(color))paint.set(color,new T.MeshLambertMaterial({color}))
      const m=new T.Mesh(shape,paint.get(color))
      m.position.set(x,y,z)
      g.add(m)
      return m
    }
    function box(c,x,y,z,w,h,d,a=0){
      const m=put(cube,c,x,y,z)
      m.scale.set(w,h,d);m.rotation.y=a
      return m
    }
    function cyl(c,x,y,z,r,h,n=12,top=r){
      const key=n+'/'+top/r
      if(!rounds.has(key))rounds.set(key,new T.CylinderGeometry(top/r,1,1,n))
      const m=put(rounds.get(key),c,x,y,z)
      m.scale.set(r,h,r)
      return m
    }
    function ball(c,x,y,z,rx,ry=rx,rz=rx){
      const m=put(stone,c,x,y,z);m.scale.set(rx,ry,rz);return m
    }
    function beam(c,x,y,z,u,v,w,d){
      const axis=new T.Vector3(u-x,v-y,w-z)
      const m=box(c,(x+u)/2,(y+v)/2,(z+w)/2,d,axis.length(),d)
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
      return m
    }
    function tree(x,z,s=1,c=0x65a651){
      box(0x946245,x,.46*s,z,.15*s,.92*s,.15*s)
      ball(c,x,s,z,.53*s,.79*s,.53*s)
    }
    return {T,g,box,cyl,ball,beam,tree}
  }
  return rec=>{
    const {key,code}=rec.lot
    const render=['D','E','G'].includes(key)?transitScene:/^[M-T]$/.test(key)?publicScene:
      key==='F'?shopScene:key==='A'||key==='B'||key==='C'&&+code<17?ruralScene:
      key==='C'&&+code>=33?machineScene:key==='C'?processScene:serviceScene
    const k=kit()
    return render(rec,k)?k.g:null
  }
}
