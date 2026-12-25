// The central .72 × .68 of each unit block is reserved for its site model.
function buildPlotArt(T,world){
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry().rotateX(-Math.PI/2)
  const crown=new T.DodecahedronGeometry(1), shrub=new T.IcosahedronGeometry(1)
  const cone=new T.ConeGeometry(1,1,7), cache=new Map(), materials=new Map()
  const white=0xfff9df, street=0x85979b, grass=0xaad775, gold=0xffb637
  function put(g,geo,c,x,y,z,w,h,d){
    if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
    const mesh=new T.Mesh(geo,materials.get(c))
    mesh.scale.set(w,h,d)
    mesh.position.set(x,y,z)
    g.add(mesh)
    return mesh
  }
  const box=(g,c,x,y,z,w,h,d)=>put(g,cube,c,x,y,z,w,h,d)
  const paint=(g,c,x,z,w,d,y=.001)=>put(g,plane,c,x,y,z,w,1,d)
  function slab(points){
    const outline=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
    return new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false}).rotateX(-Math.PI/2)
  }
  const corner=slab([[-.46,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[-.46,.5],[-.5,.46],[-.5,-.46]])
  function tree(g,x,z,s,c,pine=false){
    box(g,0x93623e,x,.026*s,z,.013*s,.052*s,.013*s)
    if(pine){
      put(g,cone,c,x,.061*s,z,.038*s,.079*s,.038*s)
      put(g,cone,0x4ea565,x,.091*s,z,.029*s,.069*s,.029*s)
    }else{
      put(g,crown,c,x,.077*s,z,.038*s,.05*s,.042*s).rotation.y=x*13
    }
  }
  function avenue(g,side,z,pine=false){
    const x=side*.4
    paint(g,grass,x,z,.071,.281)
    tree(g,x,z-.078,1,0x278658,pine)
    tree(g,x,z+.031,.78,0x66ae48,pine)
    put(g,shrub,0x3c9952,x,.019,z+.099,.031,.026,.033)
  }
  function block(sector){
    const g=new T.Group()
    const farm=sector==='A', park=sector==='N', home=sector==='life'
    const port=sector==='G', works=['B','C','D','E'].includes(sector)
    const surface=farm?0xbddf7b:park?0xace098:home?0xc4e399:port?0xb4d8d9:
      sector==='B'?0xe3cc9d:works?0xd6d6bf:0xebe2c8

    // Each street is shared with the next plot, including half of each dash.
    // Keep the road within .001 of grade, clear of the plaza at the largest scale.
    box(g,street,0,-.0075,0,1,.013,1)
    for(const side of [-1,1]){
      for(let i=-2;i<=2;i++){
        paint(g,white,i*.17,side*.497,.081,.006,-.0006)
        paint(g,white,side*.497,i*.17,.006,.081,-.0006)
      }
    }
    put(g,corner,0xffefcc,0,-.001,0,.906,.0005,.906)
    put(g,corner,surface,0,-.0005,0,.871,.0005,.871)
    paint(g,works||port?0xaebbb5:0xfff4cf,0,.395,.165,.102)

    avenue(g,-1,.23,farm||park)
    if(farm||park){
      avenue(g,1,-.235,true)
      paint(g,0xb78d50,-.133,-.392,.486,.081)
      for(let i=0;i<10;i++)
        paint(g,park?0x5fad59:0xfbd056,i*.048-.349,-.392,.031,.077,.003)
      for(let i=0;i<4;i++)box(g,white,.15+i*.08,.019,.399,.013,.038,.013)
      box(g,white,.27,.024,.405,.27,.013,.009)
    }else if(works||port){
      // Loading bays, a stack of containers and the striped apron at the gate.
      for(let i=0;i<4;i++)paint(g,white,.399,.088+i*.081,.067,.008)
      for(const x of [-.105,.105])paint(g,gold,x,.396,.009,.076)
      for(const [i,c] of [0x3788ac,0xf47a48,gold].entries()){
        const x=.292-(i%2)*.151,y=i===2?.081:.027
        box(g,c,x,y,-.39,.141,.054,.065)
        if(i!==0)for(const dx of [-.055,.055])box(g,white,x+dx,y,-.39,.008,.056,.067)
      }
      tree(g,-.397,-.35,.86,0x579e46,true)
      if(port){
        paint(g,0x5cbdd0,-.128,-.39,.393,.08)
        for(let i=0;i<3;i++)paint(g,0xc9faf1,-.26+i*.117,-.405+i*.017,.056,.009,.003)
        box(g,0xdfb67e,-.105,.009,-.37,.108,.018,.048)
      }
    }else{
      avenue(g,1,-.228)
      // A bench on the square and stepping stones in the residential gardens.
      box(g,0xa86a41,.26,.013,.389,.125,.024,.039)
      box(g,0xe5a763,.26,.035,.371,.125,.034,.011)
      for(let i=0;i<4;i++)paint(g,white,-.249+i*.066,-.389,.049,.045)
      if(home){
        tree(g,-.4,-.224,.91,0x419f64)
        for(let i=0;i<3;i++)put(g,shrub,i%2?gold:0xf37b66,.17+i*.057,.011,-.398,.026,.021,.024)
      }else{
        box(g,0x43727c,-.398,.053,-.27,.011,.106,.011)
        box(g,white,-.398,.108,-.27,.038,.021,.038)
        box(g,0x38798a,-.398,.121,-.27,.044,.007,.044)
      }
    }
    return world.bake(g)
  }
  function ground(sector){
    if(!cache.has(sector))cache.set(sector,block(sector))
    const copy=cache.get(sector).clone()
    copy.material=copy.material.clone()
    return copy
  }

  function shore(){
    const g=new T.Group()
    // A continuous flat plateau with narrow tide shelves above the sea at -.74.
    const coast=slab([[-9,-1.54],[-8.93,-1.99],[-8.71,-2.14],[-6,-2.09],[-4.7,-2.15],
      [-2.56,-2.08],[.7,-2.15],[3.1,-2.1],[5.4,-2.14],[8.78,-2.12],[8.98,-1.88],
      [8.96,-.65],[9,.2],[8.95,1.96],[8.76,2.13],[6.21,2.1],[4.55,2.15],[3.11,2.08],
      [.62,2.15],[-1.9,2.11],[-3.85,2.15],[-6.05,2.08],[-8.75,2.14],[-8.97,1.88],[-8.94,.61]])
    for(const [c,y,h,w,d] of [
      [0x85deda,-.82,.14,18,4.3],[0xb9eacb,-.68,.12,17.85,4.18],
      [0xffdf9c,-.56,.25,17.73,4.09],[0xa4d678,-.31,.31,17.38,3.76]
    ])put(g,coast,c,0,y,0,w/18,h,d/4.3)
    for(const [x,side] of [[-8,1],[-6.8,-1],[-3.8,1],[2.3,-1],[5.8,1],[7.8,-1]]){
      put(g,crown,0xb4ba9f,x,-.265,side*1.965,.14,.129,.085)
      put(g,shrub,0x91a99a,x+.163,-.28,side*1.94,.091,.083,.091)
    }

    // Extend the approach across the grass lip so the deck meets the plateau.
    box(g,0xe4cdac,0,-.111,-3.4,1.26,.214,3.1)
    box(g,street,0,.001,-3.4,1,.01,3.1)
    for(let i=0;i<6;i++)paint(g,white,0,-2.15-i*.51,.041,.249,.01)
    for(const z of [-2.57,-4.28])box(g,0x98a7a2,0,-.514,z,1.126,.612,.206)
    for(const s of [-1,1]){
      box(g,white,s*.563,.022,-3.4,.136,.052,3.1)
      box(g,0x407a81,s*.563,.186,-3.4,.055,.04,3.1)
      for(let i=0;i<7;i++){
        const z=-1.912-i*.496
        box(g,white,s*.563,.121,z,.077,.169,.077)
        if(i%3===0)box(g,gold,s*.563,.222,z,.103,.035,.103)
      }
    }
    return world.bake(g)
  }
  return {ground,shore}
}
