// Product journeys. The street is at +Z, with foreground goods enlarged for the overhead view.
function chainModels(T) {
  const make=()=>new T.Group()
  const packing=make(), bakery=make(), battery=make(), paddy=make(), bookshop=make()
  const dealer=make(), residence=make(), grid=make(), apparel=make(), kitchen=make()
  const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,16)
  const gem=new T.DodecahedronGeometry(1), paints=new Map(), half=Math.PI/2, signs=[-1,1]
  const paper=0xfffdf4, cream=0xffe6b6, peach=0xf6b77d, caramel=0xd58239, oak=0x985237
  const ink=0x193553, steel=0x57758e, silver=0xc0d5dd, glass=0x277399, sky=0x78d8eb
  const blue=0x175dd3, aqua=0x058c91, pine=0x237d58, kiwi=0x84c539, leaf=0x3caf56
  const yellow=0xffd635, gold=0xffab1d, fire=0xfd6334, red=0xde3437, pink=0xff839a, grape=0x785abe
  function group(g,x,y,z,angle=0){
    const o=make()
    o.position.set(x,y,z)
    o.rotation.y=angle
    g.add(o)
    return o
  }
  function part(g,geometry,c,x,y,z,w=1,h=1,d=1){
    if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}))
    const o=new T.Mesh(geometry,paints.get(c))
    o.position.set(x,y,z)
    o.scale.set(w,h,d)
    g.add(o)
    return o
  }
  const box=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
  const cyl=(g,c,x,y,z,r,h)=>part(g,cylinder,c,x,y,z,r,h,r)
  const cap=(g,c,x,y,z,r,b,h,n=14)=>part(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
  const blob=(g,c,x,y,z,w,h=w,d=w)=>part(g,gem,c,x,y,z,w,h,d)
  function cut(g,c,x,y,z,path,d){
    const shape=new T.Shape(path.map(([u,v])=>new T.Vector2(u,v)))
    return part(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,x,y,z-d/2)
  }
  function bar(g,c,a,b,w,d=w){
    const start=new T.Vector3(...a), v=new T.Vector3(...b).sub(start)
    const o=box(g,c,...start.addScaledVector(v,.5),w,v.length(),d)
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    return o
  }
  function shrub(g,x,z,r){
    cap(g,fire,x,r*.47,z,r*.7,r*.53,r*.94)
    cyl(g,peach,x,r*.9,z,r*.77,r*.19)
    blob(g,pine,x,r*1.58,z,r,r*1.04,r)
    blob(g,kiwi,x+r*.09,r*2.17,z,r*.69,r*.82,r*.76)
  }
  // Counter-depth storefronts leave the display in clear view.
  function shop(g,c,wall,awning=true){
    box(g,wall,0,1.15,-1.28,5.61,2.3,1.68)
    box(g,c,0,.166,-1.26,5.67,.332,1.76)
    box(g,glass,0,1.25,-.425,5.23,1.68,.085)
    for(const x of [-2.47,-1.05,.42,1.115,2.435]){
      box(g,wall,x,1.172,-.35,.111,1.782,.13)
    }
    for(const x of [-2.467,-1.05,.42,1.115]){
      box(g,sky,x+.158,1.237,-.378,.145,1.599,.041)
    }
    box(g,ink,1.765,.969,-.303,1.262,1.938,.156)
    box(g,glass,1.765,1.051,-.213,1.034,1.632,.055)
    box(g,cream,1.765,.989,-.155,.063,1.849,.065)
    box(g,yellow,1.57,.993,-.11,.061,.36,.054)
    box(g,c,0,2.261,-1.271,5.94,.272,1.934)
    box(g,wall,0,2.418,-1.236,5.623,.085,1.588)
    if(awning){
      for(let i=0;i<13;i++){
        const x=(i-6)*.446,color=i%2?paper:c
        box(g,color,x,2.199,-.168,.447,.137,.907).rotation.x=.34
        box(g,color,x,1.97,.229,.445,.228,.073)
      }
    }
  }
  function plant(g,c){
    box(g,paper,0,1.228,-1.211,5.751,2.456,1.765)
    for(const h of [.267,2.293])box(g,c,0,h,-1.211,5.828,.384,1.851)
    box(g,glass,0,1.694,-1.211,5.78,.721,1.812)
    for(let i=0;i<9;i++)box(g,silver,(i-4)*.678,1.71,-.299,.076,.78,.096)
    for(const x of [-2.12,-1.18]){
      box(g,silver,x,2.661,-1.22,.853,.478,1.231)
      cyl(g,ink,x,2.931,-1.22,.34,.066)
      for(let i=-1;i<=1;i++)box(g,steel,x+i*.161,2.981,-1.22,.072,.043,.462)
    }
    for(const s of signs){
      const roof=group(g,.987,2.669,-1.2+s*.44)
      roof.rotation.x=.31
      box(roof,silver,0,0,0,3.23,.081,.782)
      for(let i=-2;i<=2;i++)box(roof,blue,i*.625,.055,0,.578,.043,.704)
    }
  }
  // A carton-forming press with a stack of flat blanks, then two gable-top cartons.
  {
    const g=packing
    plant(g,blue)
    box(g,steel,0,.545,1.047,5.84,.361,1.739)
    for(const x of [-2.55,0,2.55])box(g,ink,x,.196,1.047,.336,.392,1.417)
    for(let i=0;i<19;i++)cyl(g,silver,(i-9)*.302,.731,1.047,.129,1.565).rotation.x=half
    for(let i=0;i<5;i++){
      box(g,i%2?sky:paper,-1.941,.906+i*.096,1.067,1.633,.101,1.355)
    }
    for(let i=0;i<4;i++){
      const x=-2.552+i*.406
      box(g,blue,x,1.366,.607,.384,.025,.23)
      box(g,blue,x,1.366,1.451,.384,.025,.36)
      box(g,paper,x,1.367,1.813,.339,.027,.363)
    }
    for(const x of [-.862,.36]){
      box(g,blue,x,1.875,.478,.182,2.357,.597)
      cyl(g,steel,x,1.77,1.644,.082,2.002)
    }
    box(g,aqua,-.253,2.908,1.034,1.715,.467,1.713)
    box(g,ink,-.253,2.89,1.906,.84,.23,.062)
    for(let i=0;i<3;i++)cyl(g,[kiwi,gold,red][i],-.518+i*.268,2.893,1.949,.073,.062).rotation.x=half
    cyl(g,silver,-.249,2.232,1.047,.265,1.014)
    box(g,steel,-.249,1.723,1.047,.901,.212,1.221)
    for(const x of [1.116,2.26]){
      const carton=group(g,x,.86,1.122)
      box(carton,paper,0,.742,0,.978,1.484,1.019)
      box(carton,blue,0,.229,0,.994,.458,1.032)
      box(carton,blue,0,1.39,0,.991,.197,1.033)
      for(const s of signs)box(carton,sky,0,1.659,s*.255,1.012,.073,.642).rotation.x=s*.65
      box(carton,blue,0,1.925,0,1.018,.179,.105)
      cyl(carton,paper,.209,1.733,.289,.139,.136).rotation.x=.65
      blob(carton,blue,0,.841,.528,.194,.221,.044)
      cap(carton,blue,0,1.048,.528,.013,.166,.285).scale.z=.237
    }
  }
  // A bakery with a suspended crescent, iced strawberry cake and baguette basket.
  {
    const g=bakery
    shop(g,red,cream)
    for(const s of signs)cyl(g,oak,s*.72,2.739,-1.062,.078,.676)
    for(let j=-3;j<=3;j++){
      const y=3.338-j*j*.047
      const piece=cap(g,j%2?gold:caramel,j*.352,y,-1.061,j<0?.469:.365,j>0?.469:.365,.482,10)
      piece.rotation.z=-half-j*.232
      piece.scale.x=piece.scale.z=1.13-Math.abs(j)*.237
    }
    const cake=group(g,-.984,0,1.036)
    cyl(cake,oak,0,.09,0,.632,.18)
    cap(cake,paper,0,.304,0,.212,.46,.359)
    cyl(cake,peach,0,.58,0,1.258,.219)
    for(let i=0;i<5;i++)cyl(cake,[paper,red,cream,pink,paper][i],0,.782+i*.17,0,1.086,.182)
    for(let i=0;i<10;i++){
      const a=.62832*i
      blob(cake,paper,1.016*Math.cos(a),1.451,1.016*Math.sin(a),.183,.19,.18)
      if(i%2===0){
        const x=.688*Math.cos(a),z=.688*Math.sin(a)
        blob(cake,red,x,1.778,z,.257,.339,.236)
        blob(cake,leaf,x,2.04,z,.22,.067,.144)
      }
    }
    blob(cake,paper,0,1.711,0,.386,.291,.386)
    const bread=group(g,1.573,0,1.113)
    cap(bread,caramel,0,.469,0,.792,.535,.938)
    for(const y of [.24,.603,.921])cyl(bread,oak,0,y,0,.61+.224*y,.077)
    for(let i=-1;i<=1;i++){
      const loaf=group(bread,i*.34,.62,i?-.092:.253)
      loaf.rotation.z=-i*.293
      blob(loaf,gold,0,.737,0,.299,1.072,.31)
      for(let j=0;j<3;j++)box(loaf,cream,0,.563+j*.322,.263,.395,.084,.075).rotation.z=.4
    }
  }
  // Battery assembly, with cylindrical cells, exposed terminals and a lightning emblem.
  {
    const g=battery
    plant(g,aqua)
    const pack=group(g,-.71,0,.817)
    box(pack,ink,0,.152,0,4.364,.304,1.997)
    box(pack,pine,0,.887,0,4.176,1.348,1.851)
    for(let i=0;i<9;i++)box(pack,leaf,(i-4)*.432,.858,.938,.368,.988,.075)
    box(pack,ink,0,1.587,0,4.319,.241,1.973)
    for(const s of signs){
      box(pack,steel,s*1.437,1.788,0,.746,.238,.791)
      const c=s===1?red:blue
      cyl(pack,c,s*1.431,2.001,0,.326,.239)
      box(pack,paper,s*1.431,2.134,0,.414,.023,.082)
      if(s===1)box(pack,paper,1.431,2.137,0,.082,.027,.413)
    }
    const badge=group(pack,0,1.233,1.073)
    badge.rotation.x=-.328
    cyl(badge,ink,0,0,0,.924,.183).rotation.x=half
    cut(badge,yellow,0,0,.119,[[.112,.745],[-.472,-.056],[-.116,-.056],[-.249,-.74],[.492,.126],[.091,.126],[.352,.745]],.115)
    for(const [x,z,h] of [[2.085,.475,2.814],[2.383,1.529,2.114]]){
      cyl(g,aqua,x,h/2,z,.527,h)
      for(const y of [.109,h-.104])cyl(g,silver,x,y,z,.539,.208)
      cyl(g,ink,x,h+.013,z,.424,.033)
      cyl(g,silver,x,h+.111,z,.267,.181)
      box(g,paper,x,h*.637,z+.521,.391,.084,.042)
      box(g,paper,x,h*.637,z+.522,.084,.386,.045)
    }
  }
  // Rice paddies with grain-bearing stems, an irrigation ditch and a tracked harvester.
  {
    const g=paddy
    box(g,caramel,0,.087,0,5.934,.174,4.36)
    box(g,sky,-1.299,.183,0,3.154,.055,4.211)
    for(let j=0;j<5;j++){
      const x=-2.558+j*.595
      box(g,kiwi,x,.263,0,.517,.154,4.07)
      for(let i=0;i<5;i++){
        const z=-1.644+i*.788
        const h=1.553-i*.173+.208*((i+j)%2)
        const plant=group(g,x,.337,z,j%2?.265:-.135)
        bar(plant,pine,[0,0,0],[0,h,0],.075)
        for(const s of signs){
          bar(plant,leaf,[0,.072,0],[s*.187,h*.64,s*.228],.111,.136)
          blob(plant,s===1?yellow:gold,s*.102,h*.876,s*.129,.151,.399,.165).rotation.z=-s*.346
        }
        blob(plant,0xffea71,.05,h+.163,0,.139,.336,.173).rotation.z=-.391
      }
    }
    const combine=group(g,1.658,.174,-.321)
    for(const s of signs){
      box(combine,ink,.796*s,.307,0,.463,.614,2.398)
      for(let j=-3;j<=3;j++)box(combine,steel,s*1.042,.291,j*.323,.078,.508,.128)
    }
    box(combine,red,0,1,0,2.121,.959,2.7)
    box(combine,paper,0,1.184,0,2.154,.211,2.73)
    box(combine,glass,-.292,1.939,.45,1.34,1.193,1.369)
    for(const x of [-.946,.345])box(combine,paper,x,1.973,1.095,.085,1.165,.109)
    box(combine,red,-.292,2.598,.45,1.642,.172,1.544)
    cyl(combine,gold,.176,2.789,.452,.129,.258)
    box(combine,paper,0,1.863,-.797,1.938,.766,.989)
    box(combine,caramel,0,2.259,-.797,1.786,.056,.841)
    for(let i=-1;i<=1;i++)blob(combine,yellow,i*.519,2.299,-.812,.39,.213,.396)
    cyl(combine,ink,.765,2.034,.249,.102,1.33)
    box(combine,red,0,.167,1.76,2.608,.165,1.081)
    cyl(combine,ink,0,.641,1.867,.118,2.471).rotation.z=half
    for(const x of [-1.115,0,1.115])cyl(combine,red,x,.641,1.867,.459,.082).rotation.z=half
    for(let i=0;i<6;i++){
      const a=2*Math.PI*i/6
      box(combine,gold,0,.641+.443*Math.cos(a),1.867+.443*Math.sin(a),2.339,.089,.095)
    }
    for(let j=-5;j<=5;j++)box(combine,silver,j*.217,.147,2.342,.054,.064,.327)
  }
  // Book displays at street level and an oversized open book on the roof.
  {
    const g=bookshop
    shop(g,aqua,cream,false)
    const palette=[red,sky,gold,pine,blue,pink,grape,fire]
    for(const s of signs){
      const page=group(g,0,2.579,-1.14)
      page.rotation.x=-.386
      page.rotation.z=s*.264
      box(page,red,s*.934,0,0,1.927,.143,1.737)
      box(page,paper,s*.889,.157,0,1.758,.226,1.567)
      for(let j=0;j<4;j++)box(page,peach,s*.89,.276,-.482+j*.293,1.154,.031,.081)
    }
    box(g,gold,.067,2.752,-.955,.16,.103,1.611).rotation.x=-.387
    const shelf=group(g,-1.103,0,.836,.082)
    box(shelf,oak,0,1.056,-.414,3.299,2.112,.108)
    for(const x of [-1.609,1.609])box(shelf,caramel,x,1.082,0,.126,2.164,.972)
    for(let j=0;j<3;j++){
      const y=.086+1.013*j
      box(shelf,peach,0,y,0,3.372,.158,.994)
      if(j===2)break
      for(let i=0;i<10;i++){
        const x=(i-4.5)*.302,h=.615+(3*i+j)%5*.064
        box(shelf,palette[(i+j*3)%8],x,y+.075+h/2,.016,.281,h,.773)
        for(const v of [.24,.777])box(shelf,cream,x,y+.076+h*v,.407,.202,.044,.026)
      }
    }
    for(let i=0;i<5;i++){
      const book=group(g,1.805,.146+i*.291,1.097,i*.137-.262)
      box(book,palette[6-i],0,0,0,1.884,.292,1.287)
      box(book,paper,.084,0,.027,1.733,.182,1.278)
      box(book,palette[i],.474,.018,.699,.147,.027,.269)
    }
    shrub(g,-2.487,1.847,.352)
  }
  // A showroom with a display plinth and checkered flags.
  {
    const g=dealer
    shop(g,blue,paper,false)
    for(let i=0;i<2;i++){
      const x=i?1.923:-1.923
      cyl(g,ink,x,3.118,-1.362,.054,1.325)
      const flag=group(g,x,3.435,-1.349)
      flag.rotation.x=-.34
      for(let row=0;row<3;row++)for(let col=0;col<5;col++){
        box(flag,(row+col)%2?paper:ink,(i?-1:1)*(.126+.247*col),.237*(1-row),0,.249,.244,.079)
      }
    }
    const plinth=cyl(g,silver,0,.094,.932,1,.188)
    plinth.scale.set(2.852,.188,1.312)
    const top=cyl(g,ink,0,.207,.932,1,.05)
    top.scale.set(2.731,.05,1.197)
    const car=group(g,0,.232,.944,-.087)
    for(const s of signs)for(const t of signs){
      const x=s*1.473
      cyl(car,ink,x,.451,t*.829,.451,.343).rotation.x=half
      cyl(car,silver,x,.451,t*1.014,.273,.064).rotation.x=half
      cyl(car,steel,x,.451,t*1.056,.122,.051).rotation.x=half
    }
    cut(car,red,0,0,0,[[-2.286,.388],[-2.358,1.044],[-1.485,1.207],[1.459,1.246],[2.351,1.004],[2.432,.498],[2.267,.388]],1.632)
    cut(car,ink,0,0,0,[[-1.842,1.125],[-1.07,1.967],[.618,1.967],[1.551,1.125]],1.489)
    box(car,red,-.212,1.977,0,1.847,.142,1.567)
    for(const s of signs){
      box(car,red,-.286,1.568,s*.751,.134,.791,.076)
      box(car,red,1.03,1.368,s*.851,.298,.146,.295)
      box(car,cream,2.343,.849,s*.509,.111,.213,.49)
      box(car,red,-2.331,.746,s*.551,.136,.246,.481)
      for(const x of [-1.113,.034])box(car,silver,x,1.01,s*.829,.297,.068,.04)
    }
    box(car,ink,2.403,.695,0,.083,.274,.598)
    box(car,paper,2.482,.537,0,.076,.186,.411)
  }
  // A finished home with a red tiled roof, porthole window, apple tree and a garden path.
  {
    const g=residence
    const house=group(g,-.629,0,-.788)
    box(house,cream,0,1.037,0,3.902,2.074,2.337)
    box(house,peach,0,.155,0,3.981,.31,2.383)
    cut(house,cream,0,2.074,0,[[-1.95,0],[0,1.245],[1.95,0]],2.336)
    for(const s of signs){
      const roof=group(house,s*1.063,2.761,0)
      roof.rotation.z=-s*.559
      box(roof,red,0,0,0,2.563,.172,2.752)
      for(let i=-4;i<=4;i++)box(roof,fire,0,.103,i*.302,2.581,.049,.082)
      box(roof,paper,0,-.075,1.386,2.565,.134,.102)
      const x=s*1.148
      box(house,paper,x,1.125,1.192,.922,1.102,.106)
      box(house,glass,x,1.123,1.253,.758,.933,.052)
      box(house,paper,x,1.123,1.295,.055,.939,.052)
      box(house,paper,x,1.187,1.298,.755,.072,.051)
      for(const k of signs)box(house,pine,x+k*.558,1.125,1.254,.203,1.061,.113)
      box(house,oak,x,.552,1.345,1.011,.187,.326)
      for(let j=-1;j<=1;j++)blob(house,j===0?yellow:pink,x+j*.281,.749,1.391,.136)
    }
    box(house,peach,1.182,2.99,-.692,.56,1.247,.534)
    box(house,oak,1.182,3.611,-.692,.714,.141,.659)
    cyl(house,paper,0,2.479,1.209,.371,.106).rotation.x=half
    cyl(house,glass,0,2.479,1.278,.293,.067).rotation.x=half
    box(house,aqua,0,.876,1.211,.825,1.752,.175)
    box(house,sky,0,1.297,1.313,.521,.485,.045)
    blob(house,gold,.247,.812,1.341,.087)
    for(let i=0;i<4;i++)box(g,cream,-.629,.062,.727+i*.409,.894,.124,.337)
    for(const [x,w] of [[-2.147,1.563],[1.558,2.703]]){
      box(g,leaf,x,.289,1.428,w,.578,.694)
      const count=Math.round(w/.364)
      box(g,paper,x,.292,1.892,w,.122,.103)
      for(let i=0;i<count;i++)box(g,paper,x+w*((i+.5)/count-.5),.346,1.895,.182,.692,.139)
    }
    cyl(g,oak,2.155,.773,-.145,.163,1.546)
    blob(g,pine,2.155,1.794,-.145,.911,1.103,.969)
    blob(g,kiwi,2.169,2.44,-.174,.761,.782,.818)
    for(const [x,y,z] of [[1.618,2.221,.316],[2.498,2.54,.428],[2.261,1.896,.621],[1.834,2.925,.171]])blob(g,red,x,y,z,.145)
    shrub(g,2.208,-1.615,.562)
  }
  // Transmission pylon, suspended conductors, transformer and distribution cabinet.
  {
    const g=grid
    const mast=group(g,-1.531,0,-.161)
    for(const s of signs)for(const t of signs){
      box(mast,silver,s*.768,.134,t*.673,.389,.268,.392)
      bar(mast,steel,[s*.768,.093,t*.673],[s*.172,3.788,t*.168],.121)
      for(let i=0;i<3;i++){
        const y=.288+i*.938,x=.731-i*.15,z=.648-i*.127
        bar(mast,ink,[s*x,y,t*z],[-s*(x-.15),y+.938,t*(z-.127)],.079)
        bar(mast,steel,[s*x,y,t*z],[s*(x-.15),y+.938,-t*(z-.127)],.078)
      }
    }
    for(const [y,w] of [[2.452,2.872],[3.561,2.06]]){
      box(mast,steel,0,y,0,w,.148,.627)
      for(const s of signs){
        const x=s*(w/2-.123)
        bar(mast,steel,[0,y+.344,0],[x,y,0],.092)
        cyl(mast,ink,x,y-.265,0,.064,.527)
        for(let j=0;j<3;j++)cyl(mast,aqua,x,y-.151-j*.114,0,.124,.066)
      }
    }
    box(g,steel,1.339,2.446,-1.751,3.158,.158,.239)
    for(const x of [-.029,2.664])box(g,ink,x,1.237,-1.751,.152,2.474,.166)
    for(let i=0;i<3;i++){
      const x=.429+.911*i
      cyl(g,aqua,x,2.761,-1.751,.079,.583)
      for(let j=0;j<3;j++)cyl(g,sky,x,2.629+j*.135,-1.751,.144,.062)
      const start=[i===0?-2.438:i===1?-.218:-.624,i===1?1.95:3.048,-.161]
      const mid=[(start[0]+x)*.5,2.001+i*.156,-.957]
      bar(g,ink,start,mid,.052)
      bar(g,ink,mid,[x,3.043,-1.751],.052)
    }
    const unit=group(g,1.164,0,.652)
    box(unit,steel,0,.135,0,3.334,.27,1.791)
    box(unit,aqua,0,.924,0,2.92,1.449,1.361)
    box(unit,silver,0,1.671,0,3.147,.186,1.658)
    for(let j=0;j<12;j++)box(unit,steel,(j-5.5)*.237,.961,.797,.105,1.096,.478)
    for(let i=-1;i<=1;i++){
      const x=.969*i
      cyl(unit,ink,x,2.17,0,.096,.918)
      for(let j=0;j<4;j++)cyl(unit,caramel,x,1.905+j*.173,0,.193,.104)
      cyl(unit,gold,x,2.612,0,.118,.104)
      bar(unit,ink,[x,2.644,0],[i*.911+.176,3.02,-2.407],.048)
    }
    box(g,silver,-1.644,.581,1.59,1.946,1.162,1.071)
    box(g,steel,-1.644,1.186,1.59,2.058,.131,1.156)
    for(const s of signs){
      box(g,ink,-1.644+s*.461,.61,2.138,.813,.961,.047)
      box(g,sky,-1.644+s*.461,.61,2.162,.754,.864,.046)
      box(g,gold,-1.644+s*.192,.619,2.196,.081,.246,.071)
    }
  }
  // A boutique with three T-shirts hanging on a brass rail.
  {
    const g=apparel
    shop(g,grape,0xffcee0)
    const logo=group(g,0,2.934,-1.131)
    logo.rotation.x=-.37
    for(const s of signs)bar(logo,gold,[s*1.424,-.253,0],[0,.474,0],.179)
    box(logo,gold,0,-.251,0,2.873,.177,.159)
    part(logo,new T.TorusGeometry(.239,.078,7,16,Math.PI*1.51),gold,0,.716,0)
    for(const x of [-2.602,2.602]){
      cyl(g,ink,x,.092,1.186,.321,.184)
      cyl(g,oak,x,1.259,1.186,.078,2.448)
      blob(g,gold,x,2.531,1.186,.144)
    }
    cyl(g,gold,0,2.534,1.186,.087,5.29).rotation.z=half
    for(let i=0;i<3;i++){
      const shirt=group(g,(i-1)*1.602,2.413,1.218)
      shirt.rotation.x=-.345
      part(shirt,new T.TorusGeometry(.13,.036,6,12),oak,0,.074,0)
      for(const s of signs)bar(shirt,caramel,[0,-.047,0],[s*.527,-.441,0],.081)
      cut(shirt,[pink,sky,yellow][i],0,-.318,0,
        [[-.226,0],[0,-.199],[.226,0],[.561,-.127],[.79,-.584],[.492,-.764],[.44,-.643],[.44,-1.566],[-.44,-1.566],[-.44,-.643],[-.492,-.764],[-.79,-.584],[-.561,-.127]],.188)
      for(const s of signs)bar(shirt,paper,[s*.232,-.307,.116],[0,-.496,.116],.071)
      if(i===0)blob(shirt,red,.152,-.909,.118,.143,.139,.072)
      if(i===1)for(let j=0;j<3;j++)box(shirt,paper,0,-1.115-j*.237,.101,.891,.095,.034)
      if(i===2)box(shirt,fire,.178,-.919,.118,.235,.267,.059)
    }
  }
  // Kitchen with wall cabinets, a covered stockpot, and a rice bowl on the dining table.
  {
    const g=kitchen
    box(g,cream,0,1.606,-2.088,5.826,3.212,.205)
    box(g,sky,-.26,2.258,-1.932,2.103,1.341,.113)
    for(const x of [-1.275,-.261,.756])box(g,paper,x,2.251,-1.851,.087,1.451,.097)
    for(const y of [1.553,2.932])box(g,paper,-.26,y,-1.851,2.118,.098,.097)
    box(g,oak,0,.567,-1.345,5.777,1.134,1.249)
    box(g,paper,0,1.201,-1.344,5.939,.192,1.372)
    for(let i=0;i<5;i++){
      const x=(i-2)*1.141
      box(g,i===4?ink:aqua,x,.61,-.681,1.064,.95,.121)
      box(g,silver,x,.93,-.584,.457,.075,.073)
    }
    for(const x of [-2.13,1.414,2.378]){
      const w=x<0?1.408:.914,clearance=x<0?0:.363
      box(g,peach,x,2.734+clearance/2,-1.594,w,1.244-clearance,.808)
      box(g,cream,x,2.734+clearance/2,-1.175,w-.133,1.101-clearance,.064)
      box(g,oak,x,2.31+clearance,-1.116,.272,.058,.062)
    }
    box(g,steel,-.539,1.308,-1.259,1.378,.059,.746)
    box(g,ink,-.539,1.342,-1.259,1.19,.032,.63)
    cyl(g,silver,-.555,1.566,-1.677,.062,.549)
    box(g,silver,-.555,1.816,-1.484,.124,.108,.492)
    cyl(g,ink,1.957,1.362,-1.31,.643,.139)
    cyl(g,red,1.957,1.701,-1.31,.569,.58)
    for(const s of signs)box(g,ink,1.957+s*.637,1.763,-1.31,.331,.108,.201)
    cap(g,paper,1.957,2.043,-1.31,.256,.593,.184)
    cyl(g,ink,1.957,2.194,-1.31,.126,.148)
    const table=group(g,-.28,0,.998,-.049)
    for(const x of signs)for(const z of signs)box(table,oak,x*1.897,.534,z*.751,.214,1.068,.213)
    box(table,peach,0,1.099,0,4.379,.236,2.046)
    box(table,pink,-.175,1.231,0,2.168,.043,2.064)
    for(const x of [-1.158,.815])box(table,paper,x,1.26,0,.085,.035,2.069)
    const rice=group(table,-.163,1.249,0)
    cyl(rice,blue,0,.078,0,.439,.156)
    cap(rice,paper,0,.553,0,.951,.436,.837,20)
    for(const y of [.499,.951])cyl(rice,blue,0,y,0,.403+.61*y,.08)
    blob(rice,paper,0,1.008,0,.941,.532,.933)
    for(let i=0;i<13;i++){
      const r=i<8?.631:.312,a=i<8?i*.785:i*1.257
      blob(rice,paper,r*Math.cos(a),i<8?1.246:1.393,r*Math.sin(a),.203,.148,.166)
    }
    for(const i of [-1,1])bar(table,oak,[.427+i*.051,1.501,.573],[1.376+i*.106,2.964,-.301],.073)
    cyl(table,paper,-1.657,1.316,.025,.514,.135)
    for(let j=0;j<5;j++){
      const a=j*1.257
      blob(table,j%2?red:leaf,-1.657+.271*Math.cos(a),1.553,.025+.271*Math.sin(a),.213,.211,.226)
    }
    cyl(table,paper,1.59,1.623,.298,.312,.792)
    cyl(table,caramel,1.59,2.027,.298,.261,.019)
    cyl(g,oak,2.569,.394,1.08,.112,.788)
    cyl(g,fire,2.569,.846,1.08,.461,.164)
  }
  const windFarm=make(),thermalPlant=make(),feedMill=make(),paperMill=make()
  {
    const g=windFarm
    for(const [x,z,s,angle] of [[-1.656,-.961,1,.257],[1.571,-1.024,.95,-.341],[.065,1.144,.797,.134]]){
      const tower=group(g,x,0,z,angle)
      tower.scale.setScalar(s)
      cyl(tower,steel,0,.116,0,.423,.232)
      cap(tower,paper,0,1.448,0,.101,.216,2.896)
      cyl(tower,aqua,0,.466,0,.209,.523)
      box(tower,paper,0,2.811,-.165,.459,.39,.913)
      const rotor=group(tower,0,2.811,.338)
      for(let i=0;i<3;i++){
        const blade=group(rotor,0,0,0)
        blade.rotation.z=i*2*Math.PI/3+.746
        cut(blade,paper,0,0,0,[[-.117,0],[.058,.046],[.182,.51],[.079,1.453],[-.062,1.453],[-.142,.426]],.095)
        box(blade,red,.009,1.294,0,.153,.142,.099)
      }
      cyl(rotor,blue,0,0,.062,.242,.26).rotation.x=half
      cyl(rotor,paper,0,0,.217,.142,.087).rotation.x=half
    }
    for(const s of signs)for(let i=0;i<3;i++){
      const x=s*(1.352+i*.599),z=.882+i*.364,h=.614+i*.262
      cyl(g,oak,x,h*.326,z,.084,h*.652)
      cap(g,pine,x,h*.758,z,.03,.435,h,7)
      cap(g,leaf,x,h*1.187,z,.017,.328,h*.781,7)
    }
  }
  {
    const g=thermalPlant
    box(g,steel,-.939,1.051,-1.011,3.856,2.102,1.946)
    box(g,fire,-.939,2.102,-1.011,4.025,.211,2.179)
    box(g,glass,-.939,1.587,-.011,3.811,.628,.112)
    for(let j=0;j<8;j++)box(g,silver,-2.753+j*.516,1.587,.049,.067,.667,.073)
    for(const x of [-2.192,-.724]){
      cap(g,paper,x,2.966,-.96,.325,.478,1.883)
      for(const y of [2.581,3.283,3.787])cyl(g,red,x,y,-.96,.659-.082*y,.24)
      cyl(g,ink,x,3.921,-.96,.257,.065)
    }
    for(const [x,z,s] of [[1.949,-1.081,1],[2.008,.963,.876]]){
      const t=group(g,x,0,z)
      t.scale.setScalar(s)
      cap(t,silver,0,.73,0,.613,1.022,1.46,18)
      cap(t,silver,0,1.877,0,.534,.613,.836,18)
      cap(t,silver,0,2.613,0,.714,.534,.636,18)
      cyl(t,paper,0,2.934,0,.747,.128)
      cyl(t,ink,0,3.009,0,.623,.032)
    }
    box(g,caramel,-.926,.351,1.081,3.78,.702,1.799)
    for(let i=0;i<15;i++){
      const x=-2.33+(i%5)*.697,z=.47+Math.floor(i/5)*.631
      blob(g,i%3?ink:0x434857,x,.716+(i%4)*.084,z,.521,.577,.511)
    }
    for(let i=0;i<7;i++)box(g,gold,-2.591+i*.556,.458,1.979,.157,.906,.09)
  }
  {
    const g=feedMill
    for(const x of [-2.065,-.283,1.499]){
      for(const s of signs)box(g,steel,x+.542*s,.536,-.938,.135,1.072,.596)
      cap(g,caramel,x,.946,-.938,.821,.121,.795)
      cyl(g,cream,x,2.133,-.938,.822,1.665)
      for(const y of [1.42,2.16,2.891])cyl(g,caramel,x,y,-.938,.84,.089)
      cap(g,pine,x,3.191,-.938,.117,.895,.474)
      cyl(g,steel,x,3.458,-.938,.133,.268)
    }
    box(g,steel,.136,3.557,-.938,5.241,.176,.217)
    box(g,leaf,2.583,1.829,-.938,.457,3.658,.493)
    for(let i=0;i<3;i++){
      const sack=group(g,-2.055+i*1.43,0,1.021)
      blob(sack,peach,0,.868,0,.784,.929,.785)
      cap(sack,cream,0,1.543,0,.529,.443,.419)
      cyl(sack,caramel,0,1.379,0,.512,.118)
      for(let k=0;k<6;k++)blob(sack,gold,.273*Math.cos(k*1.047),1.765,.273*Math.sin(k*1.047),.192,.143,.176)
      blob(sack,pine,0,.86,.719,.397,.407,.082)
      for(const s of signs)blob(sack,kiwi,s*.103,.866,.793,.085,.185,.048).rotation.z=-s*.553
    }
    cyl(g,gold,2.088,.767,1.086,.759,1.263).rotation.x=half
    for(const z of [.756,1.433])cyl(g,oak,2.088,.767,z,.767,.066).rotation.x=half
    cyl(g,caramel,2.088,.76,1.725,.529,.041).rotation.x=half
    cyl(g,yellow,2.088,.76,1.753,.438,.035).rotation.x=half
  }
  {
    const g=paperMill
    plant(g,fire)
    for(const x of [-2.181,-1.023]){
      cyl(g,silver,x,2.891,-1.272,.413,.992)
      cyl(g,aqua,x,3.216,-1.272,.426,.212)
      cyl(g,ink,x,3.403,-1.272,.306,.056)
    }
    for(const [x,y] of [[-1.812,.89],[0,.89],[1.812,.89],[-.906,2.412],[.906,2.412]]){
      const roll=group(g,x,y,1.018)
      cyl(roll,paper,0,0,0,.885,1.882).rotation.x=half
      for(const [r,c,z] of [[.806,cream,.951],[.776,paper,.975],[.634,cream,1],[.609,paper,1.025],[.34,oak,1.048],[.236,ink,1.069]]){
        cyl(roll,c,0,0,z,r,.03).rotation.x=half
      }
      cyl(roll,sky,0,0,-.257,.89,.137).rotation.x=half
    }
  }
  // Additional settings for the category library.
  const workshop=make(), fields=make(), orchard=make(), poultry=make(), pigFarm=make()
  const laptop=make(), electronics=make(), solar=make(), hydro=make(), bottlePlant=make()
  const machinery=make(), fridge=make(), washer=make(), bicycle=make(), pipes=make()
  function crate(g,x,y,z,w,h,d){
    for(const s of signs){
      for(const t of signs)box(g,oak,x+s*w*.465,y+h*.5,z+t*d*.446,.107,h,.1)
      for(let i=0;i<3;i++){
        const v=y+h*((i+.5)/3)
        box(g,caramel,x,v,z+d*.495*s,w,.26*h,.079)
        box(g,peach,x+w*.484*s,v,z,.078,.26*h,d)
      }
    }
  }
  {
    const g=workshop
    box(g,paper,0,1.147,-.716,5.714,2.294,2.839)
    for(const y of [.202,2.237])box(g,aqua,0,y,-.717,5.818,.308,2.934)
    for(let j=-1;j<=1;j++){
      const x=j*1.875
      cut(g,cream,x,2.384,-.721,[[-.917,0],[.922,.854],[.922,0]],2.839)
      box(g,blue,x,2.828,-.714,2.128,.132,3.008).rotation.z=.428
      box(g,glass,x+.878,2.759,-.716,.154,.581,2.71)
      for(const k of signs)box(g,sky,x+k*.372,1.624,.731,.657,.566,.082)
    }
    box(g,ink,.216,.965,.765,2.32,1.93,.176)
    for(let i=0;i<7;i++)box(g,silver,.216,.141+i*.263,.873,2.184,.224,.072)
    box(g,fire,.216,1.963,.978,2.438,.152,.721)
    for(const x of [-2.212,2.221]){
      crate(g,x,0,1.478,1.249,1.189,1.176)
      box(g,peach,x,1.205,1.478,1.265,.078,1.215)
      box(g,cream,x,.743,2.119,.467,.339,.056)
    }
    for(const s of signs)cyl(g,gold,s*1.471,.388,1.054,.079,.776)
  }
  {
    const g=fields
    for(let i=-3;i<=3;i++){
      const x=i*.838
      box(g,caramel,x,.082,0,.777,.164,4.198)
      for(let j=-2;j<=2;j++){
        const z=j*.791
        const h=.621-(j*.091)+.139*(i%2)
        box(g,pine,x,.157+h*.5,z,.066,h,.077)
        for(const s of signs)blob(g,s===1?kiwi:leaf,x+.144*s,h*.521+.189,z,.156,h*.637,.205).rotation.z=-s*.443
        blob(g,i%2?gold:yellow,x,h+.259,z,.186,.317,.186)
      }
    }
    const post=group(g,-.02,0,-.769,.056)
    cyl(post,oak,0,1.37,0,.079,2.74)
    box(post,oak,0,2.334,0,2.843,.088,.1)
    box(post,blue,0,1.964,0,.84,.832,.451)
    box(post,red,0,2.294,0,2.299,.414,.418)
    blob(post,peach,0,2.77,0,.527,.493,.498)
    for(const s of signs){
      blob(post,ink,s*.182,2.806,.431,.065)
      box(post,paper,s*.233,2.02,.241,.087,.498,.059)
    }
    cyl(post,caramel,0,3.126,0,.787,.117)
    cap(post,gold,0,3.342,0,.281,.47,.377)
  }
  {
    const g=orchard
    for(let i=0;i<5;i++){
      const tree=group(g,i<3?(i-1)*1.97:(i===3?-2.049:2.049),0,i<3?-1.064:1.072,i*.54)
      tree.scale.setScalar(i<3?1:.814)
      cyl(tree,oak,0,.88,0,.149,1.76)
      blob(tree,pine,0,1.902,0,.976,1.138,.977)
      blob(tree,kiwi,.026,2.559,0,.829,.845,.801)
      for(let j=0;j<9;j++){
        const a=j*.698,r=j%2?.697:.825
        blob(tree,j===2?gold:red,r*Math.cos(a),j%2?2.619:1.972,r*Math.sin(a),.176)
      }
    }
    crate(g,0,0,1.092,2.315,.761,1.688)
    for(let i=0;i<12;i++){
      const x=(i%4-1.5)*.511,z=.559+Math.floor(i/4)*.524
      blob(g,red,x,.779,z,.299)
      blob(g,leaf,x+.082,1.044,z,.134,.06,.1)
    }
  }
  function barn(g,c){
    box(g,cream,0,1.112,-1.292,5.276,2.224,1.591)
    for(let i=-2;i<=2;i++){
      const x=i*.992
      cut(g,oak,x,1.11,-.461,[[-.434,-.761],[-.434,.279],[0,.672],[.434,.279],[.434,-.761]],.095)
      for(const s of signs)box(g,paper,x+s*.146,1.106,-.395,.066,1.139,.066)
    }
    for(const s of signs)box(g,c,0,2.685,-1.29+s*.481,5.834,.138,1.378).rotation.x=s*.71
    for(const s of signs){
      for(let j=0;j<4;j++)box(g,oak,s*2.773,.457,-.131+j*.722,.151,.914,.145)
      for(const h of [.254,.694])box(g,peach,s*2.773,h,.963,.183,.109,2.19)
    }
  }
  {
    const g=poultry
    barn(g,red)
    for(const [x,z,s,angle] of [[-1.588,.769,1,.539],[.042,.571,.8,-.349],[1.623,.733,.953,-.71]]){
      const hen=group(g,x,0,z,angle)
      hen.scale.setScalar(s)
      blob(hen,paper,0,.885,0,.585,.697,.776)
      blob(hen,paper,0,1.559,.389,.427,.452,.428)
      for(const k of signs){
        cyl(hen,gold,k*.209,.248,0,.069,.496)
        box(hen,gold,k*.209,.071,.103,.166,.091,.369)
        blob(hen,cream,k*.478,.955,-.037,.232,.453,.559)
        blob(hen,ink,k*.216,1.647,.709,.069)
      }
      for(let j=-1;j<=1;j++)blob(hen,red,0,1.99-Math.abs(j)*.093,.381+j*.171,.119,.19,.146)
      cap(hen,gold,0,1.52,.847,.012,.165,.328,6).rotation.x=half
      blob(hen,red,0,1.29,.764,.1,.155,.101)
    }
    crate(g,0,0,1.773,1.853,.344,.792)
    for(let j=-2;j<=2;j++)blob(g,cream,j*.319,.354,1.77,.174,.254,.182)
  }
  {
    const g=pigFarm
    barn(g,aqua)
    for(const s of signs){
      const pig=group(g,s*1.25,0,.473,-s*.314)
      blob(pig,pink,0,.929,0,.856,.81,1.053)
      blob(pig,0xffadc0,0,1.154,.68,.796,.686,.556)
      for(const k of signs){
        for(const t of signs)cyl(pig,pink,k*.433,.284,t*.51,.156,.568)
        cap(pig,pink,k*.417,1.773,.631,.025,.304,.618,5).rotation.z=-k*.446
        blob(pig,ink,k*.314,1.307,1.086,.086)
      }
      blob(pig,0xf05b77,0,1.054,1.182,.383,.252,.204)
      for(const k of signs)blob(pig,oak,k*.141,1.062,1.357,.068,.091,.044)
    }
    box(g,oak,0,.148,1.973,3.727,.296,.514)
    box(g,gold,0,.31,1.973,3.542,.061,.387)
  }
  {
    const g=laptop
    box(g,steel,0,.089,.412,5.784,.178,3.361)
    box(g,silver,0,.214,.412,5.842,.116,3.406)
    for(let i=0;i<4;i++)for(let j=0;j<12;j++){
      box(g,ink,(j-5.5)*.424,.312,-.731+i*.362,.367,.097,.306)
    }
    box(g,ink,0,.319,.734,2.154,.094,.284)
    box(g,steel,0,.288,1.457,1.972,.046,.882)
    const screen=group(g,0,.178,-1.172)
    screen.rotation.x=-.269
    box(screen,ink,0,1.704,0,5.861,3.389,.213)
    box(screen,blue,0,1.712,.117,5.515,3.014,.052)
    box(screen,paper,-.648,1.881,.155,3.536,1.937,.055)
    box(screen,sky,-.662,2.698,.198,3.53,.327,.057)
    for(let j=0;j<3;j++)box(screen,[red,gold,leaf][j],-2.206+j*.242,2.696,.239,.139,.118,.042)
    for(let j=0;j<4;j++)box(screen,[blue,grape,aqua,fire][j],-1.929+j*.776,1.227+j*.119,.228,.536,.401+j*.236,.08)
    for(let j=0;j<3;j++)box(screen,[gold,sky,leaf][j],2.152,2.56-j*.748,.18,.612,.429,.063)
    for(let i=0;i<7;i++)box(screen,[fire,sky,red,leaf,grape,gold,paper][i],(i-3)*.491,.531,.187,.31,.298,.083)
  }
  {
    const g=electronics
    plant(g,pine)
    const pcb=group(g,0,1.519,.897)
    pcb.rotation.x=-.618
    box(pcb,pine,0,0,0,5.596,3.59,.185)
    box(pcb,ink,0,.082,.256,1.798,1.692,.33)
    box(pcb,steel,0,.082,.471,1.232,1.184,.108)
    for(const s of signs){
      for(let j=-3;j<=3;j++){
        box(pcb,gold,s*.98,.082+j*.213,.14,.319,.105,.073)
        box(pcb,gold,j*.219,s*.939+.082,.14,.105,.309,.073)
        box(pcb,kiwi,s*1.367,.082+j*.211,.119,.468,.048,.033)
        box(pcb,gold,j*.359+s*1.321,-1.549,.12,.235,.399,.077)
      }
      for(let j=0;j<3;j++){
        box(pcb,ink,s*2.055,-.884+j*.71,.201,.827,.423,.218)
        for(const t of signs)box(pcb,silver,s*2.055+t*.378,-.884+j*.71,.235,.125,.417,.243)
      }
      for(let j=0;j<3;j++)cyl(pcb,silver,s*(1.458+j*.475),1.263,.264,.172,.353).rotation.x=half
    }
  }
  {
    const g=solar
    for(let k=0;k<2;k++)for(let j=-1;j<=1;j++){
      const x=j*1.943,z=1.135-2.254*k,h=.845+1.514*k
      for(const s of signs)box(g,steel,x+s*.604,h/2,z,.108,h,.194)
      const panel=group(g,x,h,z)
      panel.rotation.x=.684
      box(panel,paper,0,0,0,1.91,.133,2.253)
      for(let i=0;i<3;i++)for(let t=0;t<4;t++)box(panel,(i+t)%2?blue:0x224f9b,(i-1)*.609,.091,(t-1.5)*.537,.564,.064,.485)
    }
  }
  {
    const g=hydro
    box(g,aqua,0,1.065,-1.54,5.849,2.13,1.296)
    box(g,sky,0,.074,.777,5.867,.148,2.798)
    for(let i=-2;i<=2;i++){
      const x=i*1.203
      cut(g,silver,x+.3355,0,.3355,[[-.951,0],[.846,0],[-.386,2.619],[-.951,2.619]],.671).rotation.y=-half
      if(i===2)continue
      box(g,blue,x+.603,1.351,.038,.675,.114,3.086).rotation.x=.945
      for(let k=0;k<4;k++)blob(g,paper,x+.343+k*.17,.188,1.061+.188*(k%2),.192,.156,.314)
    }
    box(g,steel,0,2.66,-.644,5.932,.194,.751)
    for(const s of signs){
      box(g,cream,s*2.157,3.125,-.649,1.153,.765,1.034)
      box(g,glass,s*2.157,3.099,-.124,.895,.36,.046)
      box(g,red,s*2.157,3.542,-.649,1.269,.143,1.166)
    }
  }
  {
    const g=bottlePlant
    plant(g,blue)
    for(let i=-2;i<=2;i++){
      const x=i*1.126,z=.897+(i%2)*.237
      cyl(g,sky,x,.938,z,.495,1.876)
      cyl(g,paper,x,.979,z,.516,.899)
      cyl(g,blue,x,.683,z,.525,.227)
      cap(g,sky,x,2.081,z,.22,.495,.421)
      cyl(g,blue,x,2.391,z,.255,.274)
      blob(g,blue,x,1.124,z+.508,.144,.204,.061)
      for(const y of [.237,.373,1.636,1.773])cyl(g,0x51b4de,x,y,z,.51,.048)
    }
  }
  {
    const g=machinery
    plant(g,gold)
    box(g,steel,0,.172,.851,5.562,.344,1.726)
    for(const [x,h,r,color] of [[-1.166,1.537,1.155,fire],[.782,1.182,.789,gold],[2.088,1.983,.622,blue]]){
      const cog=group(g,x,h,.95)
      cog.rotation.x=-.34
      cog.scale.setScalar(r)
      box(g,ink,x,h*.492,.45,.313,h*.984,.342)
      cyl(cog,color,0,0,0,.877,.408).rotation.x=half
      for(let j=0;j<12;j++){
        const angle=Math.PI*j/6
        box(cog,color,.924*Math.cos(angle),.924*Math.sin(angle),0,.281,.278,.388).rotation.z=angle
        if(j%2===0)cyl(cog,ink,.572*Math.cos(angle),.572*Math.sin(angle),.213,.121,.056).rotation.x=half
      }
      cyl(cog,silver,0,0,.245,.354,.157).rotation.x=half
      cyl(cog,ink,0,0,.327,.173,.057).rotation.x=half
    }
  }
  for(const g of [washer,fridge]){
    plant(g,g===washer?aqua:blue)
    for(const s of signs){
      const c=s===1?paper:silver,x=s*1.333,h=g===washer?2.471:3.315
      box(g,steel,x,h*.5,.837,2.381,h,1.838)
      box(g,c,x,h*.504,1.796,2.326,h-.101,.137)
      if(g===washer){
        box(g,ink,x,2.118,1.904,2.11,.341,.088)
        box(g,sky,x+.513,2.121,1.959,.626,.172,.062)
        cyl(g,paper,x-.604,2.117,1.96,.147,.136).rotation.x=half
        for(const [z,r,tint] of [[1.883,.845,ink],[1.941,.738,silver],[2,.657,glass],[2.049,.487,sky]]){
          cyl(g,tint,x,1.028,z,r,.074).rotation.x=half
        }
      }else{
        box(g,ink,x,1.131,1.869,2.329,.106,.078)
        box(g,ink,x,2.206,1.869,.063,2.181,.081)
        for(const t of signs)box(g,steel,x+t*.149,2.096,1.947,.094,.889,.128)
        box(g,ink,x-.683,2.276,1.869,.538,.747,.082)
        box(g,sky,x-.68,2.436,1.93,.371,.271,.053)
      }
    }
  }
  {
    const g=bicycle
    plant(g,fire)
    const bike=group(g,0,0,.958)
    for(const s of signs){
      const x=s*1.611
      part(bike,new T.TorusGeometry(1.137,.147,7,24),ink,x,1.284,0)
      part(bike,new T.TorusGeometry(1.023,.062,6,24),silver,x,1.284,0)
      for(let i=0;i<7;i++){
        const a=i*Math.PI/7
        bar(bike,silver,[x+Math.cos(a),1.284+Math.sin(a),0],[x-Math.cos(a),1.284-Math.sin(a),0],.035)
      }
      cyl(bike,steel,x,1.284,0,.162,.377).rotation.x=half
    }
    const rear=[-1.611,1.284,.112],front=[1.611,1.284,.112],pivot=[-.182,1.017,.239]
    const seat=[-.691,2.587,.162],fork=[1.144,2.459,.182]
    for(const [a,b] of [[rear,seat],[rear,pivot],[seat,pivot],[seat,fork],[pivot,fork],[front,fork]])bar(bike,red,a,b,.149)
    bar(bike,steel,seat,[-.781,2.913,.182],.124)
    box(bike,ink,-.815,2.94,.181,.881,.196,.426)
    bar(bike,steel,fork,[1.017,2.926,.198],.132)
    box(bike,ink,1.171,2.989,.19,.546,.142,1.132)
    cyl(bike,steel,-.182,1.017,.273,.326,.123).rotation.x=half
    bar(bike,ink,[-.182,1.017,.339],[.147,.729,.362],.076)
    box(bike,gold,.147,.729,.41,.348,.077,.178)
  }
  {
    const g=pipes
    plant(g,aqua)
    for(let i=0;i<3;i++)for(let j=0;j<5-i;j++){
      const x=(j-2+i*.5)*1.046,y=.521+i*.903
      cyl(g,i===1?sky:silver,x,y,.891,.52,2.136).rotation.x=half
      cyl(g,paper,x,y,1.978,.521,.082).rotation.x=half
      cyl(g,ink,x,y,2.036,.383,.049).rotation.x=half
    }
  }
  const brake=make(),seat=make(),chassis=make(),van=make(),aircon=make()
  const cooker=make(),watch=make(),tv=make(),glasses=make(),containerBox=make()
  // Rounded housings and cushions use a chamfered outline with a small edge bevel.
  function cushion(g,c,x,y,z,w,h,d,r){
    const a=w/2,b=h/2,k=Math.min(r*.42,d*.27)
    const shape=new T.Shape()
    shape.moveTo(-a+r,-b)
    shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r)
    shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b)
    shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r)
    shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b)
    const geo=new T.ExtrudeGeometry(shape,{depth:d-2*k,bevelThickness:k,bevelSize:k,bevelSegments:1,curveSegments:3})
    return part(g,geo,c,x,y,z-d/2+k)
  }
  const disk=(g,c,x,y,z,r,h)=>{const o=cyl(g,c,x,y,z,r,h);o.rotation.x=half;return o}
  const hoop=(g,c,x,y,z,r,w)=>part(g,new T.TorusGeometry(r,w,6,28),c,x,y,z)
  {
    const g=brake
    function rotor(o){
      disk(o,steel,0,0,0,1.53,.344)
      for(const s of signs)disk(o,silver,0,0,s*.218,1.592,.143)
      for(const r of [.913,1.469])hoop(o,steel,0,0,.297,r,.028)
      disk(o,ink,0,0,.314,.802,.124)
      disk(o,steel,0,0,.443,.747,.247)
      disk(o,ink,0,0,.579,.354,.046)
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3
        disk(o,ink,.546*Math.cos(a),.546*Math.sin(a),.575,.104,.041)
      }
      for(let j=0;j<18;j++)for(let k=0;k<2;k++){
        const a=j*Math.PI/9+k*.09,r=1.114+k*.222
        disk(o,steel,r*Math.cos(a),r*Math.sin(a),.299,.058,.031)
      }
    }
    const main=group(g,-1.062,1.848,-.331,.112)
    main.rotation.x=-.548
    rotor(main)
    cushion(main,red,-1.31,0,.372,.684,1.993,.583,.27)
    for(const y of [-.546,0,.546])box(main,fire,-1.312,y,.679,.55,.162,.093)
    box(g,ink,-1.117,.137,0,2.802,.274,1.642)
    box(g,steel,-1.117,.763,-.542,.414,1.178,.324)
    const spare=group(g,1.663,.225,.638)
    spare.rotation.x=-half
    spare.scale.setScalar(.774)
    rotor(spare)
  }
  {
    const g=seat
    for(const s of signs){
      const chair=group(g,1.388*s,0,0,-.135*s)
      const trim=s>0?blue:red
      for(const k of signs){
        box(chair,steel,k*.803,.143,.331,.192,.286,2.785)
        box(chair,ink,k*.803,.338,.239,.249,.196,2.136)
      }
      cushion(chair,ink,0,.774,.371,2.224,.608,2.41,.241)
      for(let j=0;j<4;j++)cushion(chair,steel,0,1.108,-.121+j*.481,1.548,.218,.452,.079)
      const back=group(chair,0,1.893,-.835)
      back.rotation.x=-.267
      cushion(back,ink,0,0,0,2.09,2.221,.629,.315)
      for(let j=0;j<5;j++)cushion(back,steel,0,-.689+j*.354,.347,1.364,.307,.182,.062)
      for(const k of signs){
        cushion(chair,trim,k*.991,1.044,.391,.364,.421,2.282,.145)
        cushion(back,trim,k*.881,.024,.328,.36,1.993,.464,.135)
        cyl(back,silver,k*.396,1.235,0,.061,.568)
      }
      cushion(back,ink,0,1.644,0,1.424,.671,.646,.213)
      cushion(back,trim,0,1.631,.321,1.027,.159,.061,.051)
    }
  }
  // The body-in-white has open window frames and empty wheel arches.
  {
    const g=chassis
    for(const s of signs){
      box(g,steel,0,.132,s*1.048,5.398,.264,.274)
      for(const k of signs)box(g,gold,s*1.08,.485,k*1.048,.418,.553,.386)
    }
    const shell=group(g,0,.68,0,-.115)
    box(shell,steel,-.077,.132,0,2.206,.239,2.517)
    box(shell,silver,-.221,2.343,0,2.408,.18,2.427)
    box(shell,silver,2.208,1.186,0,1.114,.174,2.642)
    box(shell,silver,-2.34,1.207,0,.881,.174,2.632)
    for(const s of signs){
      const z=s*1.328
      cut(shell,silver,0,0,z,[[-2.786,.15],[-2.786,1.24],[2.769,1.24],[2.811,.203],[2.631,.15],[2.422,.685],[2.174,.817],[1.569,.817],[1.225,.633],[1.045,.012],[-1.086,.012],[-1.292,.639],[-1.549,.82],[-2.116,.82],[-2.426,.625],[-2.625,.15]],.126)
      for(const [x,u] of [[-2.271,-1.334],[-.223,-.223],[2.025,.905]]){
        bar(shell,silver,[x,1.14,z],[u,2.349,s*1.123],.164)
      }
      for(const a of [-.715,.715])box(shell,steel,a,.624,s*1.409,.045,1.167,.036)
      box(shell,steel,.031,1.152,s*1.404,3.467,.076,.061)
      box(shell,silver,2.716*s,.651,0,.142,.277,2.571)
      box(shell,steel,2.36*s,.731,0,.17,.184,2.47)
    }
  }
  {
    const truck=group(van,0,0,0,-.17)
    box(truck,ink,0,.792,0,5.43,.384,2.098)
    box(truck,paper,-.914,2.078,0,3.658,2.23,2.41)
    box(truck,blue,-.914,1.246,0,3.679,.303,2.451)
    box(truck,aqua,1.891,1.26,0,1.579,.914,2.146)
    cut(truck,glass,0,0,0,[[1.252,1.692],[2.619,1.692],[2.211,2.574],[1.252,2.574]],2.009)
    box(truck,aqua,1.766,2.613,0,1.278,.183,2.162)
    box(truck,paper,1.375,2.974,0,.873,.533,1.697)
    for(let j=0;j<4;j++)box(truck,steel,1.828,2.812+j*.104,0,.053,.054,1.29)
    for(const s of signs){
      for(const x of [-1.872,1.911]){
        disk(truck,ink,x,.597,1.072*s,.597,.369)
        disk(truck,silver,x,.597,s*1.277,.354,.063)
        disk(truck,steel,x,.597,s*1.313,.147,.046)
      }
      box(truck,cream,2.698,1.302,.698*s,.068,.238,.442)
      box(truck,aqua,1.24,2.077,1.032*s,.149,.932,.127)
      const snow=group(truck,-.877,2.279,1.231*s)
      for(let j=0;j<6;j++){
        const arm=group(snow,0,0,0)
        arm.rotation.z=j*Math.PI/3
        box(arm,blue,0,.361,0,.105,.722,.045)
        for(const k of signs)bar(arm,blue,[0,.406,0],[k*.211,.593,0],.086)
      }
    }
    box(truck,ink,2.719,1.262,0,.073,.392,.693)
    for(const s of signs)bar(truck,aqua,[2.61,1.658,s],[2.194,2.586,s],.122)
  }
  {
    const g=aircon
    for(const s of signs)box(g,silver,1.985*s,1.726,-1.575,.156,3.452,.173)
    cushion(g,paper,0,2.996,-1.11,5.623,1.487,1.274,.229)
    cushion(g,ink,0,2.649,-.441,5.235,.443,.113,.116)
    for(let j=0;j<2;j++)box(g,silver,0,2.546+j*.199,-.304,5.073,.073,.279).rotation.x=.367
    box(g,sky,1.873,3.188,-.441,.717,.275,.108)
    for(let i=0;i<3;i++)box(g,aqua,1.67+i*.198,3.191,-.367,.113,.109,.065)
    for(let i=-2;i<=2;i++)box(g,silver,i*.918,3.811,-1.118,.804,.032,.679)
    const outdoor=group(g,-.496,0,.897,.059)
    for(const s of signs)box(outdoor,steel,s*1.565,.098,0,.297,.196,1.768)
    cushion(outdoor,silver,0,1.174,0,4.344,1.942,1.506,.158)
    disk(outdoor,ink,-.885,1.183,.851,.922,.135)
    for(let i=0;i<5;i++){
      const blade=group(outdoor,-.885,1.183,.903)
      blade.rotation.z=i*Math.PI*.4
      blob(blade,sky,.119,.446,.068,.231,.426,.071).rotation.z=-.529
    }
    for(const r of [.318,.545,.793])hoop(outdoor,steel,-.885,1.183,1.046,r,.026)
    disk(outdoor,paper,-.885,1.183,1.051,.219,.092)
    for(let j=0;j<7;j++)box(outdoor,steel,1.122,.534+j*.191,.783,1.413,.069,.067)
    for(const j of [0,1]){
      const x=1.925+j*.367
      bar(g,caramel,[x,2.61,-1.099],[x,.732,.584],.114)
      bar(g,caramel,[1.56,.732,.584],[x,.732,.584],.114)
    }
  }
  {
    const g=cooker
    const pot=group(g,-.377,0,.118)
    cyl(pot,ink,0,.143,0,1.638,.286)
    cap(pot,aqua,0,1.076,0,1.981,1.817,1.842,24)
    cyl(pot,paper,0,1.954,0,2.013,.209)
    cyl(pot,ink,0,2.126,0,1.832,.258)
    cyl(pot,paper,0,2.239,0,1.589,.133)
    for(let i=0;i<23;i++){
      const a=i*2.399,r=.287*Math.sqrt(i)
      blob(pot,i%4===0?cream:paper,r*Math.cos(a),2.563-.124*r,r*Math.sin(a),.366,.263,.342)
    }
    for(const s of signs)cushion(pot,ink,s*2.086,1.637,0,.758,.347,.791,.142)
    cushion(pot,paper,0,1.14,1.861,1.767,1.039,.233,.222)
    cushion(pot,ink,0,1.299,2.011,1.187,.431,.079,.083)
    for(let j=-1;j<=1;j++)disk(pot,j===0?fire:aqua,j*.363,.885,2.019,.121,.085)
    const spoon=group(g,2.308,0,-.157,.083)
    cyl(spoon,fire,0,.168,0,.599,.336)
    cap(spoon,peach,0,.741,0,.449,.319,.834)
    box(spoon,oak,0,1.833,0,.205,2.109,.201)
    blob(spoon,caramel,0,2.992,0,.513,.813,.208)
  }
  {
    const g=watch
    const dial=group(g,0,1.715,.18)
    dial.rotation.x=-.51
    disk(dial,steel,0,0,0,1.761,.626)
    disk(dial,ink,0,0,.33,1.621,.168)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      box(dial,paper,1.398*Math.sin(a),1.398*Math.cos(a),.431,j%3?.064:.119,.201,.052).rotation.z=-a
    }
    for(const [r,color,sweep] of [[1.137,aqua,5.46],[.988,gold,4.035],[.841,red,2.946]]){
      const ring=part(dial,new T.TorusGeometry(r,.054,6,32,sweep),color,0,0,.457)
      ring.rotation.z=half-sweep
    }
    bar(dial,paper,[0,0,.548],[-.806,.617,.548],.113)
    bar(dial,paper,[0,0,.564],[.547,.764,.564],.119)
    disk(dial,fire,0,0,.637,.134,.097)
    cyl(dial,fire,0,1.781,0,.246,.237)
    for(const s of signs){
      box(dial,blue,s*2.06,0,-.037,1.458,1.804,.459)
      cushion(g,blue,s*2.63,.997,-.364,.484,1.827,1.846,.178)
      for(let j=-1;j<=1;j++)disk(dial,ink,s*2.132,j*.458,.204,.121,.058)
    }
    box(g,blue,0,.117,-.739,5.492,.234,1.516)
  }
  {
    const g=tv
    for(const s of signs)for(const k of signs)box(g,oak,s*2.358,.169,k*.781,.216,.338,.222)
    box(g,caramel,0,.456,0,5.713,.467,1.988)
    for(let i=-1;i<=1;i++)box(g,peach,i*1.871,.433,.999,1.786,.351,.093)
    const screen=group(g,0,2.122,-.121)
    screen.rotation.x=-.276
    box(screen,ink,0,0,0,5.851,3.421,.263)
    box(screen,sky,0,0,.151,5.574,3.158,.082)
    disk(screen,yellow,1.292,.722,.219,.539,.047)
    cut(screen,blue,0,0,.259,[[-2.772,-.649],[-2.772,.233],[-2.141,.84],[-1.69,.428],[-1.053,1.112],[.36,-.247],[.872,.148],[1.649,-.438],[2.77,.438],[2.77,-.747]],.036)
    cut(screen,paper,-1.053,1.115,.282,[[-.431,-.467],[0,0],[.531,-.517],[.082,-.336],[-.122,-.509]],.029)
    box(screen,aqua,0,-1.093,.296,5.558,.981,.045)
    for(let i=0;i<4;i++)box(screen,cream,1.351,-.743-i*.187,.345,.882-i*.133,.055,.052)
    for(const s of signs)bar(g,ink,[s*1.994,.732,.445],[s*2.442,.732,.784],.136)
  }
  {
    const g=glasses
    // Display stand with a case behind the lenses.
    cushion(g,caramel,0,.335,-1.133,5.49,.486,1.639,.205)
    cushion(g,oak,0,.674,-1.136,5.408,.293,1.522,.139)
    box(g,gold,0,.559,-.296,.971,.144,.072)
    for(const s of signs){
      box(g,steel,s*1.436,.61,.453,.159,1.22,.168)
      cyl(g,steel,s*1.436,.092,.453,.748,.184)
    }
    const frame=group(g,0,2.019,.691)
    frame.rotation.x=-.473
    for(const s of signs){
      const ring=group(frame,1.434*s,0,0)
      ring.scale.y=.896
      disk(ring,glass,0,0,0,1.204,.125)
      hoop(ring,ink,0,0,.017,1.223,.139)
      hoop(ring,gold,0,0,.128,1.099,.046)
      for(let j=0;j<2;j++)box(ring,sky,(j-1)*.417,.313,.089,.159,1.203-j*.344,.049).rotation.z=-.531
      bar(g,ink,[s*2.707,2.133,.631],[s*2.427,1.457,-1.756],.166)
      bar(g,ink,[s*2.427,1.457,-1.756],[s*2.154,.885,-1.998],.156)
      box(frame,gold,s*2.757,.152,0,.411,.336,.344)
    }
    box(frame,ink,0,.163,0,.672,.207,.213)
  }
  {
    const g=containerBox
    for(const [x,y,z,color] of [[0,0,-1.067,blue],[0,0,1.067,aqua],[0,1.889,-1.067,fire]]){
      const cargo=group(g,x,y,z)
      box(cargo,color,0,.953,0,5.547,1.818,1.945)
      for(const s of signs){
        for(let j=-8;j<=8;j++)box(cargo,color,j*.305,.951,s*.992,.133,1.64,.095)
        for(const h of [.092,1.815])box(cargo,ink,0,h,s*.98,5.741,.161,.104)
        for(const t of signs){
          box(cargo,steel,s*2.81,.944,t*.973,.157,1.888,.141)
          box(cargo,silver,s*2.791,.943,t*.537,.099,1.496,.063)
        }
        box(cargo,cream,-1.969,1.363,1.057*s,.654,.399,.048)
      }
      for(let i=-8;i<=8;i++)box(cargo,color,.298*i,1.866,0,.125,.046,1.752)
    }
  }
  return {...foodModels(T),packing,bakery,battery,paddy,bookshop,dealer,residence,grid,apparel,kitchen,
    windFarm,thermalPlant,feedMill,paperMill,workshop,fields,orchard,poultry,pigFarm,
    laptop,electronics,solar,hydro,bottlePlant,machinery,fridge,washer,bicycle,pipes,
    brake,seat,chassis,van,aircon,cooker,watch,tv,glasses,containerBox}
}
