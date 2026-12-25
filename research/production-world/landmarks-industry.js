// Industry vignettes. Local x is the frontage and +z faces the street.
function industryLandmarks(T) {
  const B=new T.Group(), D=new T.Group(), E=new T.Group(), H=new T.Group()
  const I=new T.Group(), J=new T.Group(), K=new T.Group()
  const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,16)
  const stone=new T.DodecahedronGeometry(1), paints=new Map()
  const white=0xfffcf0, cloud=0xdfeaf3, steel=0x7391a4, iron=0x435776, ink=0x203553
  const glass=0x26618a, cyan=0x6ddbfc, gold=0xffbb22, orange=0xf87924, red=0xe34b32
  const lime=0x9bc84a, pine=0x298960, wood=0x945433, sand=0xffdfaa, half=Math.PI/2
  function group(g,x,y,z,angle=0) {
    const f=new T.Group()
    f.position.set(x,y,z)
    f.rotation.y=angle
    g.add(f)
    return f
  }
  function part(g,geo,c,x,y,z,w=1,h=1,d=1) {
    if (!paints.has(c)) paints.set(c,new T.MeshLambertMaterial({color:c}))
    const m=new T.Mesh(geo,paints.get(c))
    m.scale.set(w,h,d)
    m.position.set(x,y,z)
    g.add(m)
    return m
  }
  const box=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
  const rock=(g,c,x,y,z,w,h,d)=>part(g,stone,c,x,y,z,w,h,d)
  const cyl=(g,c,x,y,z,r,h)=>part(g,drum,c,x,y,z,r,h,r)
  const taper=(g,c,x,y,z,r1,r2,h,n=12)=>part(g,new T.CylinderGeometry(r1,r2,h,n),c,x,y,z)
  function beam(g,c,a,b,w,d=w) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b)
    const m=box(g,c,...start.clone().lerp(end,.5),w,start.distanceTo(end),d)
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
    return m
  }
  function prism(g,c,x,y,z,xy,d) {
    const shape=new T.Shape(xy.map(([u,v])=>new T.Vector2(u,v)))
    return part(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,x,y,z)
  }
  function tree(g,x,z,r) {
    cyl(g,wood,x,r*.76,z,.065,r*1.52)
    rock(g,pine,x,r*1.67,z,r,r*1.22,r)
    rock(g,lime,x+r*.18,r*2.26,z,r*.79,r*.88,r*.82)
  }

  // B. A series of cut benches slopes down to the haul road.
  const pit=group(B,-.87,0,-.15,.08)
  const clays=[0xf3bd70,0xde914f,0xbc6844,0x934939]
  for (let i=0;i<4;i++) {
    const a=2.18-i*.41,b=1.91-i*.36,h=1.47-i*.415
    const shape=new T.Shape()
    for (let n=0;n<=11;n++) {
      const ang=(.546+n*1.407/11)*Math.PI
      const x=a*Math.cos(ang),z=b*Math.sin(ang)
      if(!n)shape.moveTo(x,-z)
      else shape.lineTo(x,-z)
    }
    for (let n=11;n>=0;n--) {
      const ang=(.546+n*1.407/11)*Math.PI
      shape.lineTo((a-.49)*Math.cos(ang),-(b-.44)*Math.sin(ang))
    }
    const ledge=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
    ledge.rotateX(-half)
    part(pit,ledge,clays[i],0,0,0)
  }
  for(let i=0;i<11;i++) {
    const x=-2.18+i*.344,r=.23+i%4*.064
    rock(B,[0xa4533d,0x945043,0x785350,0xe6783a][i%4],x,1.48,-1.73+Math.abs(i-4)*.114,r,r*1.21,r)
  }
  const shaft=group(B,2.02,0,-.85,-.18)
  box(shaft,iron,0,.38,0,1.32,.76,1.08)
  for (const s of [-1,1]) {
    beam(shaft,ink,[s*.66,.03,.46],[s*.4,3.22,.34],.16)
    beam(shaft,iron,[s*.79,.05,-.95],[s*.4,3.22,.34],.15)
    beam(shaft,orange,[s*.59,1,.433],[-s*.48,2.31,.37],.11)
  }
  box(shaft,orange,0,2.36,.055,1.39,.18,1.14)
  box(shaft,red,0,3.29,.02,1.37,.18,1.08)
  cyl(shaft,ink,0,2.82,.32,.38,.37).rotation.x=half
  cyl(shaft,gold,0,2.82,.533,.286,.073).rotation.x=half
  cyl(shaft,steel,0,2.82,.59,.089,.064).rotation.x=half
  beam(shaft,ink,[-.25,3.11,.43],[-1.44,1.21,1.23],.045)
  const dump=group(B,1.21,0,1.11,-.34)
  box(dump,ink,0,.43,0,2.89,.33,1.11)
  box(dump,gold,1.02,.76,0,.88,.66,1.22)
  box(dump,glass,1.01,1.22,0,.69,.45,1.09)
  box(dump,gold,1,1.5,0,.88,.13,1.25)
  box(dump,ink,1.48,.75,0,.09,.31,.68)
  const hopper=group(dump,-.53,.72,0)
  hopper.rotation.z=.135
  box(hopper,orange,0,0,0,2.04,.22,1.29)
  for(let n=0;n<6;n++) rock(hopper,[iron,0x8c6452,0x9d6c55][n%3],-.64+n%3*.6,.4,n<3?.28:-.28,.44,.5-n%3*.038,.43)
  box(hopper,gold,1.01,.44,0,.12,1.04,1.44)
  for(const s of [-1,1]){
    prism(hopper,gold,0,0,s*.653-.05,[[-.98,0],[1,0],[1,.88],[-1.24,.77]],.1)
    for(const x of [-.78,-.23,.32,.85])box(hopper,orange,x,.37,s*.713,.068,.69,.052).rotation.z=.13
    for(const x of [-1.05,-.27,1.02]){
      cyl(dump,ink,x,.348,s*.594,.348,.213).rotation.x=half
      cyl(dump,orange,x,.348,s*.714,.168,.052).rotation.x=half
    }
  }
  for(let i=0;i<4;i++)rock(B,i%2?iron:0xa45c40,-2.59+i*.29,.29,1.61-i%2*.44,.39,.31,.41)

  // D. A wind turbine, twin cooling towers and transmission structure.
  const turbine=group(D,-2.18,0,.5,.162)
  taper(turbine,white,0,1.48,0,.083,.192,2.96)
  cyl(turbine,0x289cbd,0,.296,0,.192,.49)
  box(turbine,white,0,2.91,-.15,.39,.36,.96)
  const rotor=group(turbine,0,2.91,.43)
  for(let i=0;i<3;i++) {
    const blade=group(rotor,0,0,0)
    blade.rotation.z=i*2*Math.PI/3+.48
    prism(blade,white,0,0,-.047,[[-.08,.15],[.08,.15],[.167,.47],[.018,1.55],[-.074,1.55],[-.127,.44]],.094)
    box(blade,red,-.017,1.4,0,.139,.14,.11)
  }
  cyl(rotor,0x288da5,0,0,0,.227,.23).rotation.x=half
  cyl(rotor,white,0,0,.13,.137,.09).rotation.x=half
  for(const [x,z,scale] of [[-.6,-1.32,.76],[.79,-1.11,1]]){
    const c=group(D,x,0,z)
    c.scale.setScalar(scale)
    const levels=[[.94,.21],[.73,.83],[.61,1.6],[.65,1.92],[.729,2.26]]
    cyl(c,iron,0,.14,0,.872,.28)
    for(let i=1;i<levels.length;i++){
      const [bottom,y0]=levels[i-1],[top,y1]=levels[i]
      taper(c,i===3?0x44afc8:cloud,0,(y0+y1)/2,0,top,bottom,y1-y0,20)
    }
    cyl(c,white,0,2.28,0,.775,.11)
    cyl(c,iron,0,2.34,0,.643,.018)
    cyl(c,ink,0,2.355,0,.544,.018)
  }
  const grid=group(D,2.4,0,.06,-.2)
  for (const s of [-1,1]) {
    for(const z of [-.21,.21]) {
      beam(grid,iron,[s*.436,.029,z],[s*.133,2.36,z],.097)
      beam(grid,iron,[s*.385,.096,z],[-s*.298,1.22,z],.066)
      beam(grid,iron,[s*.293,1.22,z],[-s*.137,2.36,z],.066)
    }
    beam(grid,iron,[s*.185,2.31,0],[0,3.15,0],.1)
  }
  for(const [y,w] of [[2.28,1.5],[2.8,1.24]]){
    box(grid,iron,0,y,0,w,.098,.45)
    for(const s of [-1,1]) cyl(grid,0x32afab,s*(w/2-.087),y-.146,0,.092,.232)
  }
  for (const x of [-.6,1.08]) {
    const pv=group(D,x,0,1.31)
    box(pv,steel,0,.28,0,.132,.56,.67)
    const rack=group(pv,0,.644,0)
    rack.rotation.x=.41
    box(rack,white,0,0,0,1.58,.094,1.6)
    for(let i=0;i<4;i++) for(let j=0;j<3;j++) box(rack,0x2153a9,(j-1)*.5,.056,(i-1.5)*.379,.466,.036,.345)
  }

  // E. Partly completed concrete frame and a lattice tower crane.
  const frame=group(E,-1.01,0,-.71,-.11)
  for (let i=0;i<4;i++){
    const h=i*.79
    box(frame,i===3?sand:cloud,0,h+.083,0,3.64,.166,2.29)
    for(const x of [-1.58,0,1.58])for(const z of [-.94,.94]){
      if(i<3)box(frame,steel,x,h+.448,z,.185,.75,.18)
      else for(const s of [-1,1])box(frame,iron,x+.053*s,h+.304,z,.048,.36,.05)
    }
    if (i<2){
      box(frame,0x9abbb8,0,h+.46,-.951,3.16,.69,.109)
      box(frame,0x469c9d,-.78,h+.46,.94,1.4,.64,.11)
    }
  }
  for(let i=0;i<6;i++)box(frame,steel,-1.494+.564*i,2.574,-.187,.051,.067,1.605)
  for(let i=0;i<4;i++)box(frame,iron,0,2.632,-.886+.416*i,3.226,.054,.054)
  for(let i=0;i<3;i++)box(frame,0xb46239,-.889,2.716,-.883+.2*i,1.112,.127,.162)
  const crane=group(E,1.68,0,.41,.21)
  box(crane,iron,0,.127,0,1.13,.254,1.11)
  for(const s of [-1,1])for(const t of [-1,1])box(crane,orange,.24*s,1.773,.24*t,.116,3.48,.116)
  for(let i=0;i<6;i++){
    const y=i*.53+.244,sgn=i%2?1:-1
    for(const s of [-1,1]){
      beam(crane,gold,[-.24*sgn,y,s*.24],[.24*sgn,y+.53,s*.24],.076)
      beam(crane,gold,[s*.24,y,-.24*sgn],[s*.24,y+.53,.24*sgn],.076)
    }
  }
  box(crane,orange,0,3.38,0,.939,.166,.876)
  box(crane,ink,.385,3.09,.25,.56,.516,.684)
  box(crane,cyan,.385,3.116,.6,.46,.281,.041)
  box(crane,orange,-1.52,3.59,0,5.49,.198,.48)
  box(crane,gold,-1.52,3.891,0,5.49,.12,.24)
  for(let i=0;i<17;i++){
    const x=-4.23+i*.315
    beam(crane,gold,[x,3.55+i%2*.33,.079],[x+.315,3.55+(1-i%2)*.33,.079],.088,.244)
  }
  box(crane,iron,.92,3.433,0,.626,.53,.709)
  box(crane,red,0,4.021,0,.156,.53,.225)
  for(const x of [-3.506,1.06])beam(crane,ink,[0,4.26,0],[x,3.86,0],.047)
  const cableX=-3.82
  for(const s of [-1,1]){
    beam(crane,ink,[cableX+s*.101,3.58,0],[cableX,2,0],.036)
    beam(crane,iron,[cableX,2,0],[cableX+s*.54,1.38,0],.039)
  }
  box(crane,red,cableX,2,0,.216,.18,.222)
  for(const s of [-1,1])box(crane,red,cableX,1.335+s*.105,0,1.73,.074,.39)
  box(crane,orange,cableX,1.335,0,1.73,.18,.108)
  for(let row=0;row<3;row++){
    for(let n=0;n<3;n++)box(E,0xdb6a39,-.83+.448*n,.15+.25*row,1.39,.426,.23,.78)
  }
  for(const x of [.66,2.46]){
    box(E,iron,x,.043,1.49,.465,.086,.46)
    taper(E,orange,x,.37,1.49,.048,.193,.58)
    taper(E,white,x,.424,1.49,.097,.133,.12)
  }

  // H. A hotel with small balconies next to a restaurant with parasols.
  const hotel=group(H,-1.55,0,-.46)
  box(hotel,sand,0,1.602,0,2.787,3.204,2.726)
  box(hotel,white,0,3.22,0,2.95,.189,2.875)
  for(const s of [-1,1]){
    box(hotel,0xe85537,0,3.565,.779*s,3.003,.133,1.689).rotation.x=.36*s
    for(let i=0;i<7;i++)box(hotel,0xc73a21,(i-3)*.438,3.641,.78*s,.06,.047,1.635).rotation.x=.36*s
    for(let i=0;i<3;i++)for(const z of [-.78,0,.78])
      box(hotel,glass,s*1.397,.546+i*1.024,z,.043,.584,.396)
  }
  box(hotel,red,0,3.883,0,3.048,.133,.145)
  for(let i=0;i<3;i++){
    const x=(i-1)*.859
    for(const y of [1.546,2.563]){
      box(hotel,white,x,y,1.371,.66,.78,.13)
      box(hotel,glass,x,y,1.455,.486,.681,.068)
      box(hotel,white,x,y-.376,1.586,.803,.075,.484)
      box(hotel,0x2fa69e,x,y-.182,1.781,.807,.084,.102)
      for(const q of [-1,0,1]) box(hotel,0x257c8d,x+.344*q,y-.276,1.781,.05,.223,.084)
    }
    box(hotel,glass,x,.48,1.373,.714,.96,.077)
  }
  box(hotel,0x279497,0,1.002,1.794,2.74,.155,.976)
  for(const s of [-1,1]) cyl(hotel,white,s*1.26,.455,2.2,.056,.91)
  const diner=group(H,1.51,0,-.87)
  box(diner,0xffebcd,0,.943,0,2.71,1.886,1.965)
  box(diner,red,0,1.932,0,2.94,.197,2.223)
  box(diner,0xec8b43,0,2.038,0,2.681,.096,1.987)
  for(const x of [-.924,0,.924])box(diner,glass,x,.666,.974,.791,1.332,.129)
  for(let i=0;i<9;i++){
    const color=i%2?white:red
    box(diner,color,(i-4)*.324,1.463,1.37,.324,.11,.844).rotation.x=.415
    box(diner,color,(i-4)*.324,1.225,1.764,.324,.208,.088)
  }
  const sign=group(diner,0,2.434,1.134)
  sign.rotation.x=-.455
  cyl(sign,0xa83624,0,0,0,.715,.167).rotation.x=half
  cyl(sign,red,0,0,.088,.643,.081).rotation.x=half
  for(const x of [-.19,.19])box(sign,white,x,-.11,.152,.087,.683,.072)
  rock(sign,white,.19,.232,.152,.161,.261,.067)
  for(const x of [-.294,-.19,-.086])box(sign,white,x,.294,.152,.055,.331,.075)
  box(sign,white,-.19,.144,.152,.263,.13,.075)
  for(const x of [.705,2.269]){
    const table=group(H,x,0,1.477)
    cyl(table,wood,0,.65,0,.052,1.3)
    cyl(table,white,0,.494,0,.336,.074)
    taper(table,x<1?gold:0x25aba7,0,1.34,0,.076,.71,.41,8)
    cyl(table,white,0,1.558,0,.061,.123)
    for(const s of [-1,1]){
      cyl(table,wood,s*.537,.134,0,.097,.268)
      box(table,sand,s*.537,.293,0,.27,.095,.29)
      box(table,wood,s*.66,.435,0,.047,.341,.281)
    }
  }

  // I. Red and white radio mast, rooftop parabolic dish and racks.
  const mast=group(I,-1.775,.01,-.26,-.16)
  for(const a of [-1,1])for(const b of [-1,1]){
    const radius=y=>.842-y*.19
    for(let i=0;i<5;i++){
      const y0=i*.701,y1=y0+.701,c=i%2?white:red
      beam(mast,c,[a*radius(y0),y0+.018,b*radius(y0)],[a*radius(y1),y1+.019,b*radius(y1)],.126)
      if(a===1)beam(mast,c,[radius(y0),y0+.042,b*radius(y0)],[-radius(y1),y1,b*radius(y1)],.097)
      if(b===1)beam(mast,c,[a*radius(y0),y0+.042,radius(y0)],[a*radius(y1),y1,-radius(y1)],.097)
    }
    box(mast,steel,a*.847,.123,b*.847,.396,.246,.396)
  }
  box(mast,iron,0,3.151,0,1.329,.107,1.217)
  cyl(mast,red,0,3.747,0,.077,1.082)
  for(const s of [-1,1]){
    box(mast,white,s*.569,3.546,0,.21,.898,.452)
    box(mast,white,0,3.546,s*.562,.413,.898,.217)
    box(mast,red,0,3.791,s*.68,.43,.096,.035)
  }
  const hub=group(I,1.229,0,-.914)
  box(hub,0x4a4299,0,.862,0,3.37,1.724,1.905)
  box(hub,0x95a0fa,0,1.692,0,3.536,.211,2.066)
  box(hub,0xe2e3ff,0,1.837,0,3.394,.115,1.905)
  for(let i=0;i<7;i++)box(hub,0x79deea,(i-3)*.439,1.202,.96,.371,.395,.049)
  const sat=group(hub,.524,2.384,0,-.73)
  cyl(hub,steel,.524,2.127,0,.134,.466)
  sat.rotation.x=1.061
  const profile=[[0,0],[.4,.066],[.692,.19],[.96,.41],[.96,.506],[.653,.298],[.351,.173],[0,.124]]
  part(sat,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),18),white,0,0,0)
  for (const s of [-1,1])beam(sat,steel,[s*.779,.372,0],[0,.922,0],.05)
  cyl(sat,red,0,.921,0,.115,.217)
  for(let i=0;i<5;i++){
    const rack=group(I,-.866+i*.858,0,1.037)
    box(rack,0x302f68,0,.816,0,.775,1.632,1.536)
    for (let j=0;j<5;j++){
      const y=.224+j*.288
      box(rack,ink,0,y,.783,.636,.232,.05)
      box(rack,j%3?0x50e5ca:gold,-.203,y,.82,.088,.097,.03)
      box(rack,0x8591e1,.091,y,.82,.321,.06,.03)
    }
    for(const x of [-.305,.305])box(rack,0x788de1,x,1.651,0,.048,.038,1.389)
    for(let j=0;j<5;j++)box(rack,iron,0,1.645,(j-2)*.244,.399,.039,.136)
  }

  // J. A colonnade with a ridged roof, framed by stacks of minted coins.
  const bank=group(J,-.5,0,-.188)
  for(let i=0;i<3;i++) box(bank, i===1?cloud:white,0,.094+i*.164,0,5.04-i*.228,.188,3.637-i*.411)
  box(bank,0x49447d,0,1.449,-.373,4.362,1.876,1.846)
  box(bank,ink,0,1.235,.56,1.074,1.522,.123)
  for(const side of [-1,1]){
    box(bank,0xb47c32,side*.228,1.221,.636,.378,1.388,.061)
    for(const z of [-.885,-.318,.241])box(bank,0xcdbba1,side*2.186,1.406,z,.106,1.864,.24)
  }
  for(const x of [-1.958,-1.118,-.39,.39,1.118,1.958]){
    taper(bank,0xffc144,x,1.423,1.042,.136,.187,1.746)
    for(const y of [.601,2.211])box(bank,white,x,y,1.042,.467,.215,.545)
    for(const y of [.761,2.083])cyl(bank,0xca8525,x,y,1.042,.209,.136)
  }
  box(bank,white,0,2.413,0,4.843,.249,3.035)
  prism(bank,0x31346c,0,2.467,-1.47,[[-2.42,0],[2.42,0],[0,1.059]],2.94)
  for(const s of [-1,1]){
    box(bank,0x4c57a3,s*1.217,3.064,0,2.75,.158,3.117).rotation.z=-s*.408
    for(const z of [-1.321,-.741,-.178,.392,.952])box(bank,0x343d82,s*1.25,3.139,z,2.716,.085,.08).rotation.z=-s*.408
    beam(bank,white,[s*2.514,2.531,1.566],[0,3.618,1.566],.165)
  }
  const token=group(bank,0,3.128,1.611)
  token.rotation.x=-.419
  cyl(token,0xfb9220,0,0,0,.612,.173).rotation.x=half
  cyl(token,0xffdf43,0,0,.092,.524,.073).rotation.x=half
  cyl(token,gold,0,0,.13,.415,.052).rotation.x=half
  box(token,0xffefb9,0,0,.165,.281,.281,.068).rotation.z=.785
  for(const [x,z,r,count] of [[2.311,-.37,.718,8],[2.467,.794,.54,5],[1.691,1.687,.472,3]]){
    for(let i=0;i<count;i++){
      cyl(J,0xe89518,x,.106+i*.203,z,r,.201)
      cyl(J,0xffd552,x,.173+i*.203,z,r+.02,.109)
    }
    cyl(J,0xffb222,x,.031+count*.203,z,.74*r,.04)
    for (const n of [-1,1])box(J,0xffe991,x+.074*n,.065+count*.203,z,.09,.05,r*.773)
  }
  tree(J,-2.562,1.631,.375)

  // K. Neighbourhood of stepped apartment blocks around a small garden.
  function residence(x,z,w,d,levels,c,trim) {
    const hall=group(K,x,0,z)
    const height=levels*.732
    box(hall,c,0,height*.5,0,w,height,d)
    box(hall,trim,w*.335,height*.5,0,w*.233,height,d+.079)
    for(let i=0;i<levels;i++){
      const y=(i+.5)*.732
      for(const s of [-1,1]){
        for(const f of [-1,0,1]){
          box(hall,(i+f)%3?glass:0x69bcdb,f*w*.307,y,s*(d*.5+.06),w*.211,.425,.078)
        }
        for (const zz of [-.22,.22])box(hall,glass,s*w*.504,y,d*zz,.046,.421,d*.28)
      }
      box(hall,white,-.16*w,y-.266,d*.5+.127,w*.615,.102,.392)
      box(hall,trim,-.16*w,y-.122,d*.5+.286,w*.614,.156,.067)
    }
    box(hall,white,0,height,0,w+.172,.148,d+.216)
    box(hall,trim,0,height+.094,0,w-.026,.065,d-.025)
    box(hall,white,-w*.185,height+.207,-d*.14,.617,.301,.697)
    box(hall,steel,-w*.185,height+.37,-d*.14,.652,.047,.738)
  }
  residence(-1.723,-.797,2.017,1.759,4,0xfab35e,0xf37945)
  residence(.415,-1.137,1.726,1.58,5,0x93dccb,0x26818d)
  residence(2.103,.014,1.397,1.906,3,0xe8b4c5,0xd76071)
  for (const [x,z,r] of [[-2.631,.82,.408],[-1.909,1.449,.37],[.912,.694,.428],[2.639,1.671,.364]])
    tree(K,x,z,r)
  cyl(K,white,-.524,.116,1.314,.815,.232)
  cyl(K,cyan,-.524,.235,1.314,.696,.054)
  cyl(K,steel,-.524,.511,1.314,.128,.548)
  taper(K,white,-.524,.821,1.314,.393,.16,.138)
  cyl(K,0x27bced,-.524,.896,1.314,.308,.034)
  rock(K,cyan,-.524,.991,1.314,.118,.218,.119)
  for(const s of [-1,1]) box(K,iron,1.512+s*.429,.121,1.801,.108,.242,.322)
  box(K,wood,1.512,.27,1.801,1.251,.105,.417)
  box(K,wood,1.512,.482,1.621,1.251,.382,.088)
  return {B,D,E,H,I,J,K}
}
