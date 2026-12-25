// All positions belong to a teaching model, in local scene units.
function buildWorld(T, scene) {
  const land = new T.Group(), goods = {}, sites = {}, pickables = [];
  const boxGeo = new T.BoxGeometry(1,1,1), rockGeo = new T.DodecahedronGeometry(1);
  const materials = new Map();
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  let seed=24054;
  function random(){ seed = (Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296 }
  const between=(a,b)=>a+(b-a)*random();
  const choice=arr=>arr[Math.floor(random()*arr.length)];
  function place(parent,obj,x,y,z,angle=0){
    obj.position.set(x,y,z); obj.rotation.y=angle; parent.add(obj); return obj;
  }
  const group=(parent,x=0,y=0,z=0,a=0)=>place(parent,new T.Group(),x,y,z,a);
  function mesh(parent,geo,c,x,y,z){
    if(!materials.has(c)) materials.set(c,new T.MeshLambertMaterial({color:c}));
    return place(parent,new T.Mesh(geo,materials.get(c)),x,y,z);
  }
  function box(g,c,x,y,z,w,h,d,angle=0){
    const m=mesh(g,boxGeo,c,x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;return m;
  }
  function round(g,c,x,y,z,top,bot,h,n=16){
    return mesh(g,new T.CylinderGeometry(top,bot,h,n),c,x,y,z);
  }
  function rock(g,c,x,y,z,w,h,d){
    const o=mesh(g,rockGeo,c,x,y,z);o.scale.set(w,h,d);o.rotation.y=between(0,6);return o;
  }
  function beam(g,c,x1,y1,z1,x2,y2,z2,d){
    const v=V(x2-x1,y2-y1,z2-z1);
    const o=box(g,c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,d,v.length(),d);
    o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
  }
  const white=0xfffdf0, ink=0x20455d, red=0xf36139, gold=0xffbb30, blue=0x247fbc;
  const terrain=group(land)
  const islands=[
    [[-31,-17],[-28,-20.7],[-23,-21],[-19,-22.4],[-13,-21.9],[-9,-20],[-7,-14],[-6.1,-10.1],[-5.5,-6],[-6,-1],[-7,4.8],[-6,9],[-5.2,16.8],[-7.8,20.8],[-12,21.9],[-19,20.2],[-26,20.1],[-29,17.4],[-28.5,12],[-24,11],[-22,9.3],[-22.6,7.1],[-28.9,6.9],[-30,4],[-28.8,-2],[-30,-7],[-32,-12]],
    [[-5.3,-17],[-4.2,-20.3],[1,-21.1],[6,-18],[6.6,-13],[7.1,-7.7],[6.5,-4.4],[5.2,.2],[4.9,5.7],[5.9,10.9],[6.7,17.4],[5.1,20.3],[-.1,21.3],[-4,18.7],[-5.3,11],[-6,5.5],[-4.7,-1],[-4.2,-8]],
    [[7,-17],[9,-21],[15,-21.3],[22,-20],[28,-19.5],[30,-15],[29.6,-9.9],[31.3,-5],[30,1.5],[28.9,6.8],[30.1,12.9],[29.3,18.3],[26.5,21],[19,20.5],[14.9,22.2],[9.5,20.4],[7.7,16.3],[7.1,11],[6.3,6],[6.5,.5],[8,-6.2],[7.8,-12]]
  ]
  function coast(coords,level,color,bevel) {
    const curve=new T.CatmullRomCurve3(coords.map(([x,z])=>V(x,0,z)),true)
    const shape=new T.Shape(curve.getPoints(coords.length*4).map(p=>new T.Vector2(p.x,-p.z)))
    const geo=new T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:.125})
    geo.rotateX(-Math.PI/2)
    return mesh(terrain,geo,color,0,level-.485,0)
  }
  for(const [i,coords] of islands.entries()){
    coast(coords,-.68,0x85deda,1.17)
    coast(coords,-.56,0xb9eacb,.8)
    coast(coords,-.35,0xffdf9c,.48)
    coast(coords,0,[0xaad373,0x9ed482,0x9bd182][i],.12)
  }
  const sea=new T.Mesh(new T.PlaneGeometry(500,500),new T.ShaderMaterial({
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    uniforms:{h:{value:1}},
    fragmentShader:'uniform float h;void main(){float a=gl_FragCoord.y/h;vec3 c=mix(vec3(.49,.805,.88),vec3(.874,.961,.94),smoothstep(.17,1.,a));gl_FragColor=vec4(c,1.);}'
  }));
  sea.position.y=-.74;sea.rotation.x=-Math.PI/2;scene.add(sea);
  const seaDetails=group(land);
  for(let i=0;i<820;i++){
    const x=between(-56,56),z=between(-35,35);
    box(seaDetails,choice([0xb7eff0,0xc6f4f3,0x8edce7]),x,-.728,z,between(.14,.82),.009,between(.025,.06));
    if(i%4===0)box(seaDetails,0xe2fafa,x+.21,-.729,z+.11,.28,.01,.032);
  }
  const scenery=group(land)
  const hill=(x,z,w,h,c)=>rock(scenery,c,x,-.4,z,w,h,w*.84);
  function tree(x,z,s=1,y=0,conifer=random()<.53){
    const c=choice([0x207e56,0x338957,0x4ba256,0x63aa4e,0x488e51]);
    round(scenery,0x95643d,x,y+s*.42,z,.065*s,.11*s,s*.85,6);
    if(conifer){
      round(scenery,c,x,y+s*1.04,z,.03,s*.63,s*1.55,7);
      round(scenery,0x38935d,x,y+s*1.55,z,.01,s*.49,s*1.38,7);
    }else{
      rock(scenery,c,x,y+s*1.14,z,s*.67,s*.88,s*.64);
      rock(scenery,0x74b944,x+s*.24,y+s*1.5,z,s*.4,s*.48,s*.41);
    }
  }
  // The three districts share a coastline, bridges and two cross-island roads.
  function grove(x,z,count,r,base=0){
    for(let i=0;i<count;i++)tree(x+between(-r,r),z+between(-r*.76,r*.76),between(.44,.95),base)
  }
  for(const [x,z,w,h] of [[-29,-16,2.1,2.9],[-26.4,-18.6,2.4,3.35],[-22.6,-19.1,3,2.7],[-18.8,-19.3,2.8,4.1],[-15.3,-19.7,2.2,2.8],[-12.2,-20,1.83,2.2],[3.2,-18.2,1.83,2.14],[9,-18.2,1.4,1.9],[14,-19.2,1.8,1.5],[26.8,-17,1.62,1.5],[28,-9.5,1.44,2.15],[-27.3,-8.9,1.75,1.5],[-27.6,-6.2,1.7,1.5]]){
    hill(x,z,w,h,choice([0x66a768,0x78b66d,0x87bc72]))
    grove(x+w*.65,z+w*.45,3,1)
  }
  for(const [x,z,n,r] of [[-21,-16,10,1.5],[-8.5,-17,5,1.1],[0,-18.5,7,1.05],[27,-13.8,7,.65],[28.8,-4,7,.64],[27.5,6,9,1.1],[27.6,15.9,8,.7],[18.8,18,7,1],[9.3,18.5,6,.9],[-3.8,15,5,.74],[-16,18.5,5,.8],[-27,15,6,.8],[-28,2,5,.5]])grove(x,z,n,r)
  for(const [x,z] of [[-30.8,-8],[-28.7,-1],[-29,6.2],[-28.7,16.7],[-26.2,19.6],[-15,21],[-8,21],[3,20.6],[16.7,21.2],[29.7,16],[29.8,5],[30.7,-7],[30,-15]]){
    for(let i=0;i<5;i++){
      const s=between(.23,.75);rock(scenery,choice([0x95a59f,0xb6bba4,0xa3afa3]),x+between(-.93,.93),-.46,z+between(-.65,.65),s,s*between(.7,1.1),s*.9)
    }
  }
  function road(points,width=1.08,h=.048,color=0x859193){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,h,z)));
    const len=curve.getLength(), count=Math.ceil(len*3);
    const edge=[];
    for(let i=0;i<=count;i++){
      const p=curve.getPointAt(i/count),t=curve.getTangentAt(i/count);
      for(const a of [-1,1])edge.push(p.x+t.z*width*a/2,p.y,p.z-t.x*width*a/2);
    }
    const geo=new T.BufferGeometry(), idx=[];
    for(let i=0;i<count*2;i+=2)idx.push(i,i+2,i+1,i+1,i+2,i+3);
    geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(edge,3));geo.computeVertexNormals();
    mesh(terrain,geo,color,0,0,0);
    for(let u=.35;u<len;u+=.92){
      const p=curve.getPointAt(u/len),t=curve.getTangentAt(u/len);
      box(terrain,white,p.x,p.y+.01,p.z,.38,.014,.058,Math.atan2(-t.z,t.x));
    }
  }
  function bridge(x,z,l,angle=0){
    const g=group(terrain,x,0,z,angle);
    box(g,0xe7d6b5,0,-.19,0,l,.41,1.42);
    for(const side of [-1,1]){
      for(let i=-l/2+.1;i<l/2;i+=.74)box(g,0xf7f6db,i,.18,.64*side,.085,.34,.085);
      box(g,white,0,.36,.64*side,l,.06,.075);
      box(g,0xa4a299,l*.27,-.5,0,.29,1,1.15);box(g,0xa4a299,-l*.27,-.5,0,.29,1,1.15);
    }
  }
  road([[-29.7,-10],[-22,-10.8],[-14.6,-10.1],[-6.2,-10.55],[2,-10.25],[7,-10.35],[15,-10.8],[21.7,-9.8],[28,-9.7]],.68)
  road([[-27,-.06],[-20,.4],[-12,-.2],[-6,.14],[.3,.15],[6,.1],[13,.3],[23,-.12],[27.3,0]],.72)
  road([[-22.9,10.6],[-16,10.85],[-7.8,10.5],[-2,10.5],[5.5,10.2],[11,10.72],[19.3,10.2],[26.9,10.44]],.75)
  road([[-18.8,-16.7],[-18.3,-10.5],[-17.7,-5.8],[-18.9,4.5],[-18.8,9.7],[-17.1,15.9],[-16.6,17.6]],.61)
  road([[17.9,-18.5],[17.75,-12.4],[18.9,-6.7],[18.26,1],[17.5,6.6],[18.7,14.35],[18.4,18.8]],.6)
  for(const [x,z,s] of [[-5.5,-10.46,.05],[-5.48,.16,0],[-5.7,10.5,0],[7.25,-10.4,.04],[5.94,.11,0],[6.66,10.3,-.07]])bridge(x,z,3.24,s)
  function house(x,z,w,roof){
    const g=group(scenery,x,0,z,between(-.35,.35));g.scale.setScalar(w)
    box(g,0xffefcc,0,.38,0,1.05,.76,1.1)
    for(const s of [-1,1])box(g,roof,s*.305,.89,0,.76,.12,1.32).rotation.z=-s*.51
    box(g,ink,0,.33,.563,.24,.64,.04)
    for(const s of [-1,1])box(g,blue,s*.313,.45,.559,.2,.25,.05)
  }
  for(const [x,z] of [[-25,-8.1],[-16,-3.6],[-16.4,4.7],[-10,8.6],[9.9,19],[20.1,1.4],[10.1,-1.6],[25.1,-8.5],[9.5,-12.35],[-3.8,7.7],[2.3,17.9],[-25,18.5]]){
    for(let i=0;i<3;i++)house(x+i*1.15,z+between(-.23,.23),between(.56,.91),choice([0xe95d39,0xffaa3b,0x4d8d90]))
  }
  // Landmarks and small roadside planting are separate meshes so the camera can
  // reveal the activities inside a section without relocating its neighbours.
  const basic={...farmModels(T,land),...tradeModels(T),...techModels(T)}
  const models={...basic,...industryLandmarks(T),...socialLandmarks(T)}
  models.A=basic.pasture;models.C=basic.dairy;models.F=basic.market;models.G=basic.harbor
  const rental=new T.Group()
  box(rental,0xe5f2eb,-.45,.88,-.65,4.94,1.76,2.53)
  box(rental,0x587997,-.45,1.85,-.65,5.2,.24,2.7)
  for(let i=0;i<3;i++){
    box(rental,0x59758b,-2.05+i*1.6,.74,.68,1.32,1.47,.09)
    for(let j=0;j<4;j++)box(rental,0x93b4c1,-2.05+i*1.6,.45+j*.27,.74,1.22,.14,.045)
  }
  for(let i=0;i<2;i++){
    const g=group(rental,-1.9+i*2.7,0,1.52,.3)
    box(g,gold,0,.74,0,1.43,.68,1)
    box(g,ink,0,1.4,0,.88,.8,.87)
    box(g,0xffae28,0,1.8,0,1,.1,1)
    for(const s of [-1,1])round(g,0x303e49,0,.3,s*.49,.32,.32,1.82,12).rotation.z=1.57
    beam(g,gold,.57,.8,0,1.2,1.94,0,.225)
    beam(g,0xff9912,1.2,1.94,0,1.65,.54,0,.18)
    box(g,0x3e5463,1.7,.43,0,.56,.46,.74)
  }
  models.L=rental
  const controls=new T.Group();
  box(controls,0xe6e6d9,0,1,0,3.9,2,2.55);
  box(controls,0x196f7a,0,1.3,0,3.96,.65,2.58);
  for(let i=-3;i<=3;i++)box(controls,white,i*.55,1.3,1.31,.055,.68,.04);
  box(controls,0xffbf52,0,2.04,0,4.17,.21,2.73);
  for(let i=0;i<3;i++){
    box(controls,0x899a9c,.85,2.27,.75-i*.7,1.18,.3,.5);
    round(controls,ink,.94,2.43,.75-i*.7,.175,.175,.025);
  }
  for(let i=0;i<3;i++){
    box(controls,ink,-1.38+i*.52,2.63,.05,.48,1.1,1.37);
    for(let k=0;k<3;k++)box(controls,k?white:gold,-1.38+i*.52,2.83-.18*k,.742,.23,.067,.027);
  }
  models.ctrl=controls;models.chipSource=basic.fab
  for(let i=0;i<3;i++){
    const g=group(terrain,[-33,-9,32.7][i],-.69,[11.7,22.7,8.6][i],[-.2,.44,.77][i]);
    box(g,white,0,.13,0,1.9,.26,.64);
    box(g,red,0,.26,0,1.95,.04,.67);
    box(g,ink,0,1.15,0,.05,2,.05);
    for(const k of [-1,1]){
      const s=new T.Shape();s.moveTo(.07,.4);s.lineTo(.07,k===1?2.23:1.9);s.lineTo(k===1?.88:.76,.4);s.closePath();
      const geo=new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false});
      const sail=mesh(g,geo,k===1?white:gold,k*.07,0,0);if(k<0)sail.rotation.y=Math.PI;
    }
  }
  // Bake each landmark independently to retain ray casting and avoid thousands of draw calls.
  function bake(source){
    source.updateWorldMatrix(true,true);
    const verts=[],normals=[],tints=[];
    const pt=V(0,0,0),normal=V(0,0,0),normalMatrix=new T.Matrix3();
    source.traverse(obj=>{
      if(!obj.isMesh)return;
      const g=obj.geometry,pos=g.attributes.position,norm=g.attributes.normal,col=obj.material.color;
      normalMatrix.getNormalMatrix(obj.matrixWorld);
      for(let k=0;k<(g.index?g.index.count:pos.count);k++){
        const j=g.index?g.index.getX(k):k;
        pt.fromBufferAttribute(pos,j).applyMatrix4(obj.matrixWorld);
        normal.fromBufferAttribute(norm,j).applyNormalMatrix(normalMatrix);
        verts.push(pt.x,pt.y,pt.z);normals.push(normal.x,normal.y,normal.z);tints.push(col.r,col.g,col.b);
      }
    });
    const geo=new T.BufferGeometry();
    for(const [key,arr] of [['position',verts],['normal',normals],['color',tints]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3));
    const fused=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
    fused.castShadow=true;fused.receiveShadow=true;fused.userData.id=source.userData.id;
    return fused;
  }
  const dressing=bake(scenery)
  scene.add(bake(terrain),bake(seaDetails),dressing)
  function artwork(ctx,kind){
    const w=384,h=kind==='milk'?476:768;
    ctx.canvas.width=w;ctx.canvas.height=h;
    ctx.fillStyle=kind==='milk'?'#fffcee':'#10315b';ctx.fillRect(0,0,w,h);
    if(kind==='milk'){
      ctx.fillStyle='#0666c8';ctx.fillRect(0,0,w,64);
      ctx.beginPath();ctx.moveTo(0,325);ctx.bezierCurveTo(108,204,190,435,w,290);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
      ctx.font='900 122px Arial';ctx.textAlign='center';ctx.fillText('MILK',192,217,349);
      ctx.fillStyle='#f4f9fb';ctx.fillRect(143,396,98,9);
    }else{
      const gradient=ctx.createLinearGradient(0,30,w,h);
      gradient.addColorStop(0,'#293f88');gradient.addColorStop(.55,'#3f82ee');gradient.addColorStop(1,'#98e1f2');
      ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
      for(const [i,c] of ['#a1e7ed','#6bccce','#1165b9','#27449e'].entries()){
        ctx.fillStyle=c;ctx.beginPath();ctx.arc(415-i*30,570+i*104,352-i*9,0,7);ctx.fill();
      }
      ctx.fillStyle='#10182c';ctx.beginPath();ctx.roundRect(131,16,122,32,20);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(139,745,106,7,4);ctx.fill();
    }
    return [w,h];
  }
  for(const id of ['milk','phone']){
    const milk=id==='milk',g=group(scene,milk?-11.9:12.85,milk?3.4:4,milk?2.7:3.8,milk?-.25:.45);
    const ctx=document.createElement('canvas').getContext('2d');
    artwork(ctx,id);const texture=new T.CanvasTexture(ctx.canvas);texture.colorSpace=T.SRGBColorSpace;
    const face=new T.Mesh(new T.PlaneGeometry(milk?1.91:1.9,milk?2.37:3.8),new T.MeshBasicMaterial({map:texture}));
    if(milk){
      box(g,0xf4f9f5,0,1.2,0,1.92,2.4,1.9);
      box(g,blue,0,.37,0,1.935,.73,1.91);
      box(g,blue,0,2.266,0,1.935,.31,1.91);
      for(let s of [-1,1])box(g,0x237cda,0,2.77,s*.475,1.94,.09,1.26).rotation.x=s*.68;
      box(g,0x135bbb,0,3.31,0,1.93,.34,.1);
      box(g,white,0,3.46,0,1.93,.065,.122);
      for(let i=0;i<4;i++)box(g,blue,.966,1.78-i*.164,.01,.02,.059,1.2);
      round(g,white,.3,2.87,.611,.29,.29,.19,24).rotation.x=.87;
      face.position.set(0,1.2,.962);
    }else{
      const frame=new T.Shape(),w=2.18,h=4.08,r=.29;
      frame.moveTo(-w/2+r,0);frame.lineTo(w/2-r,0);frame.quadraticCurveTo(w/2,0,w/2,r);
      frame.lineTo(w/2,h-r);frame.quadraticCurveTo(w/2,h,w/2-r,h);frame.lineTo(-w/2+r,h);
      frame.quadraticCurveTo(-w/2,h,-w/2,h-r);frame.lineTo(-w/2,r);frame.quadraticCurveTo(-w/2,0,-w/2+r,0);
      mesh(g,new T.ExtrudeGeometry(frame,{depth:.22,bevelSegments:3,bevelThickness:.055,bevelSize:.062}),0x182e48,0,0,-.11);
      box(g,0x7393af,-1.16,2.78,0,.095,.65,.15);face.position.set(0,2.04,.18);
      g.rotation.x=-.32;
    }
    g.add(face);g.userData.id=id;g.visible=false;goods[id]=g;g.userData.start=g.position.y;
    g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.id=id}});
  }
  // Model coordinates vary. Fit the complete object above a local plot, keeping its proportions.
  const plots={}, landmarks={}, cache={}, ids=Object.keys(regions)
  function model(id,source,live=false){
    const cacheKey=live?id+'/live':id
    if(cache[cacheKey])return cache[cacheKey]
    const base=new T.Group(), obj=source.clone()
    base.add(obj)
    const bounds=new T.Box3().setFromObject(base),size=bounds.getSize(V(0,0,0))
    const scale=Math.min(6.6/size.x,4.95/size.z,4.3/size.y)
    const center=bounds.getCenter(V(0,0,0))
    obj.position.sub(V(center.x,bounds.min.y,center.z))
    base.scale.setScalar(scale)
    // Preserve the loading bay and each package as separate rigid bodies.
    // The static thumbnail still uses a single, complete mesh.
    const parcels=live?obj.children.filter(p=>p.userData.lane!==undefined):[]
    for(const p of parcels)obj.remove(p)
    const fused=bake(base)
    for(const p of parcels){
      const origin=p.position.clone().add(obj.position).multiplyScalar(scale)
      p.position.set(0,0,0)
      const carton=bake(p)
      carton.position.copy(origin)
      carton.scale.setScalar(scale)
      carton.userData={lane:p.userData.lane,origin:origin.z,scale}
      carton.castShadow=false
      fused.add(carton)
    }
    fused.userData.id=id
    fused.userData.height=scale*size.y
    cache[cacheKey]=fused
    return fused
  }
  function mount(id,source,x,y,z,s,a){
    const m=model(id,source)
    m.position.set(x,y,z)
    m.rotation.y=a;m.scale.setScalar(s)
    m.visible=true;scene.add(m)
    return {id,m,x,y,z,a,s,h:m.userData.height*s}
  }
  for(const key of ids){
    const [x,z]=regions[key]
    const a=between(-.28,.28)
    const p=new T.Group()
    box(p,0x85b868,0,.018,0,7.91,.058,5.68)
    box(p,['A','B','N','G'].includes(key)?0xb0ce77:0xdad8b9,0,.055,0,7.73,.053,5.51)
    box(p,0xfff6ca,2.78,.095,2.5,1.45,.024,.16)
    for(const side of [-1,1]){
      const u=side*3.61,v=side>0?-1.67:1.35
      for(let j=0;j<2;j++){
        round(p,0x8d6844,u,.55,v+j*.78,.062,.09,.9,6)
        rock(p,j?0x429659:0x78ae49,u,1.12,v+j*.78,.51,.78,.46)
      }
    }
    plots[key]=place(scene,bake(p),x,0,z,a)
    const s=mount(key,models[key],x,.085,z,1.04,a)
    sites[key]=landmarks[key]=s
  }
  const ship=bake(basic.ship.clone())
  ship.scale.setScalar(.82);place(scene,ship,-29,-.68,9,-.25)
  // At close range a single landscape tile takes the place of the section landmark.
  const yard=new T.Group()
  box(yard,0x70ab64,0,-.025,0,10.87,.26,8.69)
  box(yard,0xafd87c,0,.11,0,10.82,.05,8.63)
  const sectionPlot=bake(yard)
  scene.add(sectionPlot)
  const apron=new T.Group()
  box(apron,0xa2c872,0,.015,0,7.95,.09,5.93)
  box(apron,0xe0dcbe,0,.071,0,7.74,.06,5.74)
  for(let j=0;j<3;j++){
    const x=3.55,z=-1.75+j*1.4
    round(apron,0x915e35,x,.62,z,.075,.11,.97,6)
    rock(apron,j===1?0x5fae4b:0x3c9152,x,1.28,z,.51,.83,.49)
  }
  const ground=bake(apron), bases=[]
  function site(id,x,z,s,a=0,variant=''){
    const modelId=variant||id
    const obj=cache[modelId]||models[variant]||models[id==='mobileShop'?'market':id]||(+id<=43?productionSite(T,id,models):serviceSite(T,id,models))
    let base=bases.pop()
    if(!base){base=ground.clone();scene.add(base)}
    base.visible=true;base.position.set(x,.14,z);base.scale.setScalar(s);base.rotation.y=a
    base.userData.id=id
    const loc=mount(modelId,obj,x,.14+.103*s,z,s,a)
    loc.id=loc.m.userData.id=id
    loc.base=base;sites[id]=loc
    return loc
  }
  let active=[]
  function show(section,code,story,portrait,pair){
    dressing.visible=!section
    for(const item of active){
      item.m.visible=false;item.base.visible=false;bases.push(item.base)
    }
    active=[]
    for(const k of Object.keys(goods))goods[k].visible=false
    sectionPlot.visible=!!section
    for(const key of ids){
      const s=landmarks[key],angle=s.a+(portrait?-Math.PI/2:0)
      s.m.visible=plots[key].visible=key!==section
      s.m.rotation.y=plots[key].rotation.y=angle
    }
    pickables.length=0
    if(!section){
      pickables.push(...Object.values(landmarks).map(s=>s.m))
      return ids
    }
    const [x,z]=regions[section]
    sectionPlot.position.set(x,0,z)
    const list=pair|| (story?story.steps:divisions.find(d=>d[0]===section)[2].map(d=>d.slice(0,2)))
    const n=list.length,cols=n===1?1:n===2?2:Math.ceil(Math.sqrt(n*1.3)),rows=Math.ceil(n/cols)
    const w=10.5/cols,d=8.35/rows
    for(let i=0;i<n;i++){
      const row=Math.floor(i/cols),cnt=Math.min(n-row*cols,cols)
      let u=(i%cols-(cnt-1)*.5)*w,v=(row-(rows-1)*.5)*d
      let s=Math.min(1.07,w/8.6,d/7.72)
      if(story){
        const layout=story===routes.milk?[[0,0],[1,0],[2,0],[2,1],[.5,1]]:
          story===routes.phone?[[0,0],[1,0],[0,1],[1,1],[2,1]]:
          [[0,0],[1,0],[0,1],[1,1]]
        u=(layout[i][0]-(n===5?1:.5))*(n===5?3.45:5.15)
        v=(layout[i][1]-.5)*4.1
        s=n===5?.367:.512
      }
      if(pair){s=.465;u=(i-.5)*5.88;v=0}
      if(code&&list[i]!==code)continue
      const variant=pair&&pair[0]==='39'&&pair[1]==='40'&&i===0?'chipSource':''
      const current=site(list[i],x+u,z+v,s,story?-.09:.065*Math.sin(i*35),variant)
      active.push(current);pickables.push(current.base,current.m)
      if(code==='14'||code==='39'){
        const id=code==='14'?'milk':'phone',g=goods[id]
        g.visible=true;g.position.set(current.x+s*3.85,current.y+s*1.3,current.z+s*1.5)
        g.scale.setScalar(.87*s);g.rotation.y=-.13
        pickables.push(g)
      }
    }
    return active.map(item=>item.id)
  }
  // Reuse the map's actual miniature at a second scale without reparenting it.
  let extras
  let siteBuilder
  function lensModel(id,live=false){
    if(id.startsWith('site/')){
      const rec=siteBook.get(id.slice(5))
      if(!cache[id]){
        siteBuilder??=siteArtist(T)
        const custom=siteBuilder(rec)
        if(custom)model(id,custom)
        else{
          const base=lensModel(rec.lot.model,live)
          base.userData.id=id
          return base
        }
      }
      live=false
    }
    if(!extras)extras={...chainModels(T),...(typeof retailArt==='function'?retailArt(T):{}),
      ...(typeof dairyWorks==='function'?dairyWorks(T):{}),...(typeof workshopArt==='function'?workshopArt(T):{})}
    const src=extras[id]||models[id]||cache[id]||(+id<=43?productionSite(T,id,models):serviceSite(T,id,models))
    const original=model(id,src,live)
    const copy=original.clone()
    copy.material=original.material.clone();copy.material.color.set(0xffffff)
    if(live)for(const box of copy.children)box.material=copy.material
    copy.position.set(0,0,0);copy.rotation.set(0,0,0);copy.scale.setScalar(1);copy.visible=true
    return copy
  }
  return {sites,goods,pickables,sea,show,lensModel,bake,landmarks,plots,dressing,ship,sectionPlot}
}
