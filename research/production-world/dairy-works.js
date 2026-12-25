// Open-front dairy. Raw milk arrives at the left bay. The four coloured
// lanes end at z=1.7, from left to right: cartons, yoghurt, cheese, tins.
function dairyWorks(T){
  const plant=new T.Group(),paint=new Map(),cube=new T.BoxGeometry()
  const barrel=new T.CylinderGeometry(1,1,1,14),round=new T.DodecahedronGeometry(1)
  const cap=new T.CylinderGeometry(1,.78,1,12),half=Math.PI/2
  const navy=0x183c5c,black=0x162737,blue=0x1767c7,sky=0x48bef2,ice=0xc2edfa
  const steel=0x9cbccc,alloy=0xccdce2,slate=0x527895,glass=0x25749a
  const white=0xfffef4,mist=0xe5eff0,sun=0xffbe25,orange=0xf77426,peach=0xffce98
  const green=0x16ac8e,purple=0x833db7,pink=0xe85081,red=0xd7323c,lime=0x90dc51
  const lanes=[-.87,.26,1.39,2.52],colors=[blue,purple,sun,orange]
  function group(parent,x,y,z){
    const obj=new T.Group()
    obj.position.set(x,y,z);parent.add(obj)
    return obj
  }
  function part(g,geo,c,x,y,z,w,h,d){
    if(!paint.has(c))paint.set(c,new T.MeshLambertMaterial({color:c}))
    const obj=new T.Mesh(geo,paint.get(c))
    obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj)
    return obj
  }
  const box=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
  const tank=(g,c,x,y,z,r,h)=>part(g,barrel,c,x,y,z,r,h,r)
  const disk=(g,c,x,y,z,r,h)=>tank(g,c,x,y,z,r,h).rotateX(half)
  const puff=(g,c,x,y,z,w,h=w,d=w)=>part(g,round,c,x,y,z,w,h,d)
  function pipe(r,...points){
    for(let i=1;i<points.length;i++){
      const [x,y,z]=points[i], [a,b,c]=points[i-1]
      const rod=tank(plant,alloy,(x+a)/2,(y+b)/2,(z+c)/2,r,Math.hypot(x-a,y-b,z-c))
      if(a!==x)rod.rotation.z=half
      if(c!==z)rod.rotation.x=half
      if(i<points.length-1)puff(plant,alloy,x,y,z,r*1.11)
    }
  }
  const milk=new T.Shape()
  milk.moveTo(0,.23)
  milk.bezierCurveTo(.048,.125,.156,.033,.156,-.06)
  milk.bezierCurveTo(.156,-.268,-.156,-.268,-.156,-.06)
  milk.bezierCurveTo(-.156,.033,-.048,.125,0,.23)
  const mark=new T.ExtrudeGeometry(milk,{depth:.038,bevelEnabled:false,curveSegments:5})
  const drop=(g,x,y,z,s)=>part(g,mark,white,x,y,z-.016,s,s,1)
  function worker(x,y,z,angle,coat){
    const g=group(plant,x,y,z)
    g.rotation.y=angle
    for(const i of [-1,1]){
      box(g,navy,.074*i,.124,0,.114,.249,.135)
      box(g,coat,.181*i,.344,.046,.079,.166,.176)
      box(g,black,.074*i,.047,.029,.122,.094,.18)
    }
    box(g,coat,0,.332,0,.302,.302,.216)
    puff(g,peach,0,.616,0,.207,.208,.195)
    for(const i of [-1,1])box(g,black,.066*i,.611,.174,.024,.053,.022)
    puff(g,white,0,.727,-.015,.238,.166,.224)
    tank(g,white,0,.7,.032,.244,.059)
    box(g,blue,0,.704,.246,.118,.038,.049)
  }

  // Paved receiving bay and light-coloured washable production floor.
  box(plant,blue,0,.057,0,6.5,.114,4.85)
  box(plant,slate,-2.368,.13,0,1.747,.034,4.816)
  box(plant,mist,.857,.13,0,4.699,.034,4.816)
  box(plant,white,.865,1.041,-2.296,4.65,1.797,.195)
  box(plant,blue,.862,1.984,-2.287,4.731,.185,.25)
  for(const x of [-3.074,-1.622]){
    box(plant,sun,x,.152,.899,.038,.012,2.79)
    for(let k=0;k<3;k++)box(plant,white,x,.16,1.697+k*.244,.151,.007,.093)
  }
  for(const x of [-1.447,3.164]){
    box(plant,white,x,.432,-.079,.131,.571,4.301)
    box(plant,sky,x,.723,-.079,.149,.093,4.305)
    box(plant,blue,x,1.238,-2.119,.159,1.19,.16)
  }

  // Milk tanker. The turquoise rings wrap the tank, with a manhole on top.
  {
    const g=group(plant,-2.36,.149,.742)
    box(g,navy,0,.275,.04,1.054,.215,2.649)
    for(const z of [-.91,-.43,.951])for(const i of [-1,1]){
      tank(g,black,.506*i,.213,z,.214,.162).rotation.z=half
      tank(g,alloy,.595*i,.213,z,.098,.042).rotation.z=half
    }
    disk(g,white,0,.788,-.381,.496,1.804)
    for(const z of [-1.123,.331])disk(g,sky,0,.788,z,.508,.129)
    for(const z of [-.687,-.071]){
      tank(g,slate,0,1.281,z,.176,.068)
      tank(g,ice,0,1.333,z,.137,.052)
    }
    box(g,blue,0,.598,.989,1.131,.494,.805)
    box(g,glass,0,1.003,.97,1.059,.417,.744)
    box(g,sky,0,1.058,1.351,.973,.247,.022)
    box(g,blue,0,1.225,.964,1.121,.113,.789)
    box(g,white,0,.775,1.394,1.127,.106,.033)
    box(g,black,0,.569,1.4,.519,.147,.039)
    box(g,alloy,0,.386,1.419,1.184,.137,.116)
    for(const i of [-1,1]){
      box(g,sun,.42*i,.59,1.399,.193,.119,.059)
      box(g,navy,.611*i,1.02,1.216,.104,.183,.095)
    }
    const emblem=group(g,0,1.284,.985)
    emblem.rotation.x=-half
    drop(emblem,0,0,0,.91)
  }

  // Receiving silo and two smaller process vessels. Rounded covers, collars,
  // manholes and pressure gauges give each tank a legible silhouette.
  function vessel(x,z,r,h,col){
    const base=.299,top=base+h
    for(const i of [-1,1])box(plant,slate,x+i*r*.588,.286,z,r*.279,.278,r*.98)
    tank(plant,steel,x,base+h*.5,z,r,h)
    puff(plant,alloy,x,top,z,r*1.035,.227,r*1.035)
    for(const y of [base+.073,top-.07])tank(plant,alloy,x,y,z,r+.022,.092)
    tank(plant,col,x,top-.267,z,r+.014,.189)
    tank(plant,navy,x,top+.214,z,.169,.068)
    tank(plant,steel,x,top+.269,z,.146,.057)
    const dial=group(plant,x,top-.628,z+r)
    dial.rotation.x=-.49
    disk(dial,slate,0,0,0,.143,.093)
    disk(dial,white,0,0,.053,.116,.035)
    box(dial,red,.022,.018,.075,.02,.101,.019).rotation.z=-.784
  }
  vessel(-2.357,-1.544,.677,1.902,blue)
  vessel(-.754,-1.363,.537,1.178,green)
  vessel(.466,-1.363,.537,1.178,green)
  pipe(.067,[-2.36,1.104,-.54],[-2.36,1.104,-1.02])
  pipe(.077,[-1.993,1.917,-1.616],[-1.509,1.917,-1.616],[-1.509,1.048,-1.616],[-.961,1.048,-1.616])
  pipe(.055,[-.758,1.359,-1.669],[-.758,1.711,-1.669],[.466,1.711,-1.669],[.466,1.359,-1.669])
  for(const x of [-.754,.466]){
    pipe(.057,[x,.792,-1.046],[x,.792,-.466],[x,.452,-.466],[x,.452,-.051])
    tank(plant,red,x,.907,-.632,.121,.038)
    tank(plant,slate,x,.864,-.632,.048,.077)
  }

  // Tilt the dairy sign up to face the camera at city and street scales.
  {
    const logo=group(plant,-.122,2.112,-1.895)
    logo.rotation.x=-.71
    disk(logo,blue,0,0,0,.699,.18)
    disk(logo,ice,0,0,.088,.616,.064)
    disk(logo,blue,0,0,.122,.55,.033)
    drop(logo,0,.014,.16,1.92)
    puff(logo,ice,-.107,-.173,.211,.062,.089,.024)
  }

  // Glazed control booth with status lights and a sloped operating console.
  {
    const g=group(plant,2.125,.149,-1.588)
    box(g,blue,0,.491,0,1.889,.982,1.137)
    box(g,glass,0,1.205,0,1.823,.845,1.095)
    for(let i=-1;i<=1;i++){
      box(g,sky,i*.597,1.204,.548,.491,.655,.036)
      box(g,ice,i*.597-.171,1.204,.567,.068,.652,.019)
    }
    box(g,blue,0,1.688,0,2.093,.18,1.438)
    box(g,white,0,1.776,0,1.888,.048,1.253)
    for(let i=0;i<4;i++)box(g,slate,-.571+i*.142,1.812,-.041,.069,.048,.72)
    tank(g,slate,.624,1.826,.266,.113,.068)
    tank(g,orange,.624,1.944,.266,.086,.18)
    const panel=group(g,-.344,1.178,.811)
    panel.rotation.x=-.72
    box(panel,slate,0,0,0,1.08,.519,.256)
    box(panel,navy,-.121,0,.132,.7,.396,.027)
    for(let i=-1;i<=1;i++)box(panel,lime,-.121+.162*i,.051*i,.151,.095,.157+.099*i,.024)
    for(let i=-1;i<=1;i++)disk(panel,[red,sun,lime][i+1],.349,.145*i,.146,.054,.024)
    box(g,slate,.639,.388,.817,.627,.776,.538)
    worker(2.755,.924,-.796,-.676,sky)
  }

  // Four packing lines carry deliberately oversized products for readability.
  // The end of each belt has the same colour as its filling station.
  const wedge=new T.Shape()
  wedge.moveTo(-.312,.225);wedge.lineTo(.312,.225);wedge.lineTo(.061,-.303);wedge.closePath()
  const cheese=new T.ExtrudeGeometry(wedge,{depth:.292,bevelEnabled:false}).rotateX(-half)
  function product(i,x,z){
    const g=group(plant,x,.565,z)
    g.userData.lane=i
    if(i===0){
      box(g,white,0,.305,0,.431,.61,.389)
      box(g,blue,0,.079,0,.445,.158,.397)
      for(const side of [-1,1])box(g,blue,0,.697,side*.104,.44,.051,.296).rotation.x=.74*side
      box(g,white,0,.832,0,.435,.091,.053)
      disk(g,blue,0,.392,.2,.15,.022)
      drop(g,0,.397,.215,.56)
    }else if(i===1){
      part(g,cap,purple,0,.214,0,.258,.428,.258)
      tank(g,white,0,.434,0,.291,.065)
      tank(g,purple,0,.48,0,.253,.033)
      puff(g,pink,-.064,.508,.01,.098,.024,.11)
      puff(g,red,.068,.514,.01,.075,.028,.082)
      puff(g,lime,.02,.516,-.09,.105,.016,.048)
      box(g,white,0,.237,.235,.258,.092,.045)
    }else if(i===2){
      tank(g,white,0,.025,0,.359,.05)
      part(g,cheese,sun,0,.052,0,1,1,1)
      for(const [a,b,r] of [[-.154,-.115,.052],[.144,-.108,.068],[.002,.054,.041]])tank(g,orange,a,.346,b,r,.012)
    }else{
      tank(g,white,0,.308,0,.288,.616)
      tank(g,orange,0,.096,0,.294,.16)
      tank(g,sun,0,.545,0,.296,.086)
      tank(g,sky,0,.631,0,.312,.09)
      tank(g,ice,0,.677,0,.257,.021)
      disk(g,blue,0,.35,.287,.12,.037)
      drop(g,0,.35,.31,.49)
    }
  }
  for(const [i,x] of lanes.entries()){
    const c=colors[i]
    for(const z of [.372,1.936])box(plant,slate,x,.295,z,.751,.294,.189)
    box(plant,navy,x,.476,1.08,.879,.174,2.277)
    box(plant,c,x,.493,2.229,.953,.176,.074)
    for(let j=0;j<11;j++)box(plant,slate,x,.563,.198+j*.193,.822,.012,.032)
    for(const side of [-1,1]){
      box(plant,alloy,x+side*.437,.561,1.083,.064,.103,2.283)
      box(plant,steel,x+side*.394,.831,.039,.135,1.373,.479)
    }
    box(plant,c,x,1.442,.032,.956,.278,.564)
    box(plant,white,x,1.595,.024,.782,.047,.364)
    for(let j=-1;j<=1;j++)box(plant,c,x+.166*j,1.622,.013,.086,.013,.216)
    box(plant,navy,x,1.321,.304,.674,.121,.058)
    box(plant,lime,x+.26,1.44,.319,.153,.096,.034)
    for(const z of [.812,1.711])product(i,x,z)
  }
  return {dairyWorks:plant}
}
