// Cutaway workspaces. Each one is fused into a single, reusable city mesh.
// Floor at y=0, open face toward +Z. Materials are opaque vertex colours.
function workshopArt(T){
  const models={},paints=new Map(),boxGeo=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,12)
  const ball=new T.IcosahedronGeometry(1,0),pipeGeo=new T.CylinderGeometry(1,1,1,6)
  const cone=new T.CylinderGeometry(1,.24,1,12),half=Math.PI/2,pair=[-1,1],up=new T.Vector3(0,1,0)
  const white=0xfffdf2,sky=0x7bdfff,glass=0x23618a,blue=0x2b79db,ice=0xc4f0fb
  const mint=0x64e4bb,jade=0x009277,teal=0x04738a,leaf=0x75bb3b,green=0x127450
  const red=0xe63e32,orange=0xff7317,yellow=0xffcb2b,peach=0xffdb94,pink=0xe7438c
  const navy=0x18334c,steel=0x48677e,slate=0x738ea4,silver=0xb8d0dd,fog=0xe2eaf1
  const wood=0xab6133,oak=0x653a28,brown=0xd49040,violet=0x5945ba,lilac=0xaf91f2
  function at(g,o,x,y,z){o.position.set(x,y,z);g.add(o);return o}
  function unit(g,x,y,z,angle=0,size=1){
    const u=at(g,new T.Group(),x,y,z)
    u.rotation.y=angle;u.scale.setScalar(size)
    return u
  }
  function mesh(g,geo,c,x,y,z,w,h,d){
    if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}))
    const m=at(g,new T.Mesh(geo,paints.get(c)),x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  const box=(g,c,x,y,z,w,h,d)=>mesh(g,boxGeo,c,x,y,z,w,h,d)
  const cyl=(g,c,x,y,z,r,h)=>mesh(g,disc,c,x,y,z,r,h,r)
  const disk=(g,c,x,y,z,r,d)=>cyl(g,c,x,y,z,r,d).rotateX(half)
  const roller=(g,c,x,y,z,r,w)=>cyl(g,c,x,y,z,r,w).rotateZ(half)
  const puff=(g,c,x,y,z,w,h=w,d=w)=>mesh(g,ball,c,x,y,z,w,h,d)
  function beam(g,c,a,b,r,round=false){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a))
    const m=mesh(g,round?pipeGeo:boxGeo,c,...a,r,v.length(),r)
    m.position.addScaledVector(v,.5)
    m.quaternion.setFromUnitVectors(up,v.normalize())
    return m
  }
  function floor(name,edge,c=fog){
    const g=models[name]=new T.Group()
    box(g,edge,0,.069,0,6.5,.138,4.8)
    box(g,c,0,.15,0,6.43,.04,4.73)
    return unit(g,0,.17,0)
  }
  function hall(g,c){
    box(g,white,0,1.11,-2.23,6.37,2.22,.21)
    box(g,glass,0,1.57,-2.11,6.13,.91,.09)
    for(let i=-3;i<=3;i++){
      box(g,sky,i*.864-.251,1.57,-2.04,.235,.91,.06)
      box(g,white,i*.864+.401,1.57,-2.044,.063,.92,.084)
    }
    box(g,c,0,2.24,-2.144,6.49,.167,.451)
    box(g,c,0,.26,-2.1,6.37,.52,.09)
  }
  function person(g,x,z,angle,c,hat='helmet',s=1){
    const u=unit(g,x,0,z,angle,s)
    for(const i of pair){
      box(u,navy,.109*i,.225,0,.163,.448,.186)
      box(u,navy,.109*i,.079,.044,.183,.158,.293)
      box(u,c,.267*i,.595,.085,.136,.198,.328)
      puff(u,peach,.263*i,.59,.275,.107)
    }
    box(u,c,0,.589,0,.415,.414,.302)
    box(u,white,0,.66,0,.42,.047,.31)
    puff(u,peach,0,.975,0,.306,.331,.303)
    puff(u,navy,0,1.061,-.082,.333,.317,.298)
    for(const i of pair)box(u,navy,.09*i,.977,.256,.038,.053,.025)
    if(hat==='helmet'){
      cyl(u,yellow,0,1.174,.036,.359,.07)
      puff(u,yellow,0,1.245,-.012,.337,.191,.329)
    }
    if(hat==='chef'){
      cyl(u,white,0,1.227,0,.331,.247)
      for(let j=-1;j<=1;j++)puff(u,white,j*.218,1.416,0,.218,.209,.325)
    }
    return u
  }
  function consoleBox(g,x,z,c=blue){
    box(g,steel,x,.495,z,.55,.99,.404)
    const u=unit(g,x,1.15,z);u.rotation.x=-.53
    box(u,white,0,0,0,.777,.637,.259)
    box(u,navy,-.081,.023,.142,.486,.443,.063)
    box(u,sky,-.081,.023,.181,.393,.284,.019)
    for(const i of pair)disk(u,i<0?c:red,.259,.116*i,.166,.065,.082)
  }
  function wheel(g,x,y,z,r,a=0){
    const hub=unit(g,x,y,z,a)
    disk(hub,navy,0,0,0,r,r*.76)
    disk(hub,silver,0,0,0,r*.55,r*.806)
  }
  // Overhead travelling crane, suspended gear and a sectional motor.
  {
    const g=floor('machineWorks',teal)
    hall(g,teal)
    for(const x of [-2.85,2.85]){
      box(g,yellow,x,1.541,-1.207,.255,3.082,.331)
      box(g,steel,x,.257,-1.207,.435,.514,.491)
      beam(g,yellow,[x,2.227,-1.207],[x*.763,3.114,-1.207],.173)
    }
    box(g,yellow,0,3.238,-1.206,6.347,.373,.472)
    box(g,orange,0,3.044,-1.202,6.35,.088,.557)
    for(let j=0;j<4;j++)box(g,navy,1.518+j*.281,3.24,-.955,.124,.381,.037).rotation.z=-.37
    box(g,teal,-1.338,3.185,-1.091,1.031,.645,.75)
    for(const i of pair)box(g,navy,-1.338+i*.169,2.596,-.851,.055,.758,.064)
    disk(g,orange,-1.338,2.247,-.851,.247,.214)
    const gear=unit(g,-1.338,1.414,-.766,.159)
    gear.rotation.x=-.404
    disk(gear,steel,0,0,0,.832,.372)
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      box(gear,steel,Math.sin(a)*.884,Math.cos(a)*.884,0,.31,.311,.367).rotation.z=-a
    }
    disk(gear,silver,0,0,.186,.683,.09)
    disk(gear,teal,0,0,.24,.466,.137)
    disk(gear,navy,0,0,.316,.219,.046)
    const m=unit(g,.236,0,.861,.157)
    box(m,navy,0,.106,0,3.72,.212,1.511)
    box(m,silver,-.21,.321,0,2.68,.277,1.211)
    roller(m,teal,-.681,1.008,0,.762,1.7)
    for(let j=0;j<7;j++)roller(m,j===6?white:jade,-1.31+j*.245,1.008,0,.822,.099)
    roller(m,steel,1.144,1.007,0,.155,2.274)
    for(let i=0;i<4;i++)roller(m,orange,.387+i*.137,1.008,0,.519,.107)
    roller(m,teal,1.274,1.008,0,.757,.382)
    roller(m,ice,1.497,1.008,0,.426,.191)
    box(m,teal,-.701,1.834,0,.771,.342,.552)
    box(m,yellow,-.701,2.017,0,.789,.049,.554)
    consoleBox(g,2.169,-.771)
    person(g,-2.53,1.043,1.031,blue)
  }
  // Polymer granules, tapered feeder and enclosed moulding press.
  {
    const g=floor('resinWorks',violet)
    const tank=(x,h,c)=>{
      cyl(g,white,x,h/2,-1.518,.615,h)
      cyl(g,c,x,h-.217,-1.518,.632,.353)
      cyl(g,c,x,.372,-1.518,.628,.239)
      cyl(g,silver,x,h+.088,-1.518,.298,.18)
      box(g,ice,x-.16,h*.482,-.92,.081,h*.46,.055)
      box(g,navy,x+.18,h*.522,-.92,.056,h*.487,.055)
    }
    tank(-2.446,2.963,violet);tank(-1.052,2.593,pink)
    for(const [x,h,c] of [[-2.446,3.496,violet],[-1.052,3.173,pink]]){
      const end=x<-2?.89:1.167
      box(g,c,x,h-.389,-1.517,.124,.831,.124)
      box(g,c,(end+x)/2,h,-1.517,end-x+.124,.124,.124)
      box(g,c,end,h,-1.158,.124,.124,.814)
      box(g,c,end,(h+2.622)/2,-.798,.124,h-2.622,.124)
    }
    box(g,steel,1.405,.285,-.73,3.223,.57,1.577)
    box(g,violet,1.405,.962,-.732,3.201,.842,1.485)
    box(g,lilac,1.405,1.387,-.732,3.243,.128,1.53)
    box(g,glass,2.112,.958,.013,1.437,.625,.076)
    for(const x of [1.71,2.308])box(g,sky,x,.954,.061,.196,.526,.031)
    mesh(g,cone,yellow,1.01,2.013,-.798,.788,1.187,.788)
    cyl(g,orange,1.01,2.606,-.798,.861,.14)
    cyl(g,navy,1.01,2.681,-.798,.707,.026)
    for(let j=0;j<6;j++)puff(g,j%2?pink:lilac,1.01+.474*Math.cos(j),2.698,-.798+.433*Math.sin(j),.156)
    consoleBox(g,2.603,.587,violet)
    for(let i=-1;i<=1;i++){
      const x=-.914+i*1.487,c=[sky,pink,yellow][i+1]
      box(g,ice,x,.415,1.211,1.364,.83,1.372)
      box(g,c,x,.859,1.211,1.403,.122,1.405)
      box(g,navy,x,.932,1.211,1.201,.043,1.201)
      box(g,white,x,.441,1.902,.818,.38,.034)
      box(g,c,x,.448,1.927,.653,.201,.036)
      for(let j=0;j<9;j++)puff(g,c,x+(j%3-1)*.377,1.014+.106*Math.sin(j),1.199+(Math.floor(j/3)-1)*.376,.24)
    }
    person(g,1.903,1.575,-.737,violet)
  }
  // A billet leaves the furnace through the rollers. Coils cool at right.
  {
    const g=floor('steelWorks',red,0x8a9baa)
    for(const x of [-2.663,-1.937]){
      cyl(g,navy,x,1.81,-1.701,.288,3.62)
      for(let k=0;k<2;k++)cyl(g,red,x,3.491-k*.491,-1.701,.307,.236)
      cyl(g,silver,x,3.634,-1.701,.341,.111)
      cyl(g,navy,x,3.697,-1.701,.246,.028)
    }
    box(g,steel,-2.26,1.133,-.48,1.667,2.266,2.792)
    box(g,red,-2.26,2.269,-.48,1.827,.185,2.842)
    for(let i=-1;i<=1;i++)box(g,orange,-2.261+i*.444,1.498,.924,.26,.861,.07)
    box(g,orange,-1.414,1.058,-.419,.112,.976,1.654)
    box(g,navy,-.082,.426,-.401,2.78,.549,1.391)
    for(let j=0;j<8;j++)disk(g,silver,-1.25+j*.354,.75,-.405,.163,1.599)
    box(g,red,-.135,.952,-.408,2.667,.138,1.268)
    box(g,orange,-.37,1.029,-.408,2.35,.019,1.215)
    box(g,yellow,-.676,1.041,-.408,1.774,.014,.871)
    for(const x of [-.639,.732]){
      for(const i of pair){
        box(g,steel,x,.826,-.407+i*.935,.394,1.65,.247)
        box(g,yellow,x,1.631,-.407+i*.935,.473,.19,.288)
      }
      disk(g,slate,x,1.37,-.407,.315,1.663)
      disk(g,navy,x,1.37,.672,.144,.23)
    }
    for(const z of [-1.331,.229]){
      const coil=unit(g,2.157,1.007,z,.32)
      coil.rotation.x=-.277
      disk(coil,silver,0,0,0,.871,.928)
      for(const i of pair)disk(coil,slate,0,0,i*.253,.892,.071)
      disk(coil,steel,0,0,.473,.694,.044)
      disk(coil,silver,0,0,.503,.59,.023)
      disk(coil,navy,0,0,.519,.365,.019)
    }
    for(let j=0;j<4;j++)box(g,j%2?silver:steel,-1.218,.114+.176*j,1.571,3.03,.164,.84)
    for(const x of [-2.329,-.12])box(g,orange,x,.381,1.568,.104,.748,.854)
    person(g,2.456,1.69,-.844,orange)
    for(const x of [.68,1.316,1.952])box(g,yellow,x,.011,1.564,.334,.022,.082)
  }
  // Pick-and-place arm and a magnified board on a moving bed.
  {
    const g=floor('electroWorks',jade)
    hall(g,jade)
    const table=unit(g,-.494,0,.638,.059)
    box(table,steel,0,.267,0,4.815,.534,2.889)
    box(table,white,0,.572,0,4.927,.156,3.018)
    const b=unit(table,0,.787,0)
    b.rotation.x=.132
    box(b,green,0,0,0,4.59,.178,2.678)
    for(const i of pair)for(let j=-3;j<=3;j++){
      const x=j*.235,z=j*.176
      box(b,yellow,x,.153,i*.899,.099,.124,.553)
      box(b,yellow,i*1.141,.149,z,.497,.119,.081)
      box(b,mint,x*2.395,.094,i*1.23,.271,.018,.062)
    }
    box(b,navy,0,.263,0,1.868,.285,1.469)
    box(b,steel,0,.41,0,1.412,.03,1.052)
    for(const i of pair){
      for(let j=-1;j<=1;j++){
        box(b,ice,1.808*i,.186,j*.531,.564,.182,.278)
        box(b,navy,1.808*i,.287,j*.531,.316,.03,.281)
      }
      cyl(b,yellow,2.041*i,.125,1.029,.106,.086)
    }
    box(g,navy,-2.171,1.002,-1.311,1.163,2.004,1.09)
    const track=[[-2.17,2,-1.297],[-1.49,3.085,-1.105],[.39,2.41,.062]]
    for(let i=0;i<2;i++)beam(g,orange,track[i],track[i+1],.462)
    for(const [x,y,z] of track){
      disk(g,orange,x,y,z,.35,.569)
      disk(g,navy,x,y,z+.301,.222,.106)
      disk(g,silver,x,y,z+.365,.112,.055)
    }
    cyl(g,white,.39,2.056,.061,.183,.595)
    cyl(g,navy,.39,1.569,.061,.079,.411)
    consoleBox(g,2.594,.374)
    person(g,2.49,1.685,-.823,jade)
  }
  // Warehousing: stacked goods, a pallet truck and a delivery lorry.
  {
    const g=floor('tradeDepot',orange,silver)
    function parcel(o,x,y,z,c,s=1){
      const u=unit(o,x,y,z,0,s)
      box(u,c,0,.361,0,.915,.722,.804)
      box(u,peach,0,.372,0,.159,.746,.822)
      box(u,white,.269,.412,.408,.248,.201,.032)
    }
    for(const x of [-2.962,0,2.962])for(const z of [-2.079,-.769])box(g,blue,x,1.523,z,.132,3.044,.138)
    for(let i=0;i<3;i++){
      const y=.18+1.023*i
      box(g,orange,0,y,-1.394,6.264,.207,1.591)
      for(let j=0;j<6;j++){
        if(i===2&&j<2)continue
        parcel(g,(j-2.5)*.957,y+.103,-1.069,[brown,teal,red,wood,yellow][(i*2+j)%5],.97)
      }
    }
    const van=unit(g,1.219,0,1.147,-.115)
    box(van,steel,0,.42,0,3.409,.323,1.296)
    box(van,white,-.585,1.274,0,2.236,1.543,1.477)
    box(van,orange,-.589,1.121,.005,2.245,.493,1.499)
    box(van,yellow,1.146,.93,0,1.085,.962,1.411)
    box(van,glass,1.134,1.347,0,1.075,.591,1.368)
    box(van,yellow,1.136,1.656,0,1.197,.147,1.463)
    for(const i of pair)for(const k of pair)wheel(van,i*1.271,.342,k*.655,.331)
    const fork=unit(g,-2.118,0,1.148,.899,.792)
    box(fork,yellow,0,.64,-.304,1.462,.897,1.727)
    box(fork,steel,0,1.143,.606,1.352,2.286,.194)
    box(fork,navy,0,1.571,-.45,1.087,1.021,1.013)
    box(fork,yellow,0,2.14,-.393,1.511,.137,1.398)
    for(const k of pair){
      for(const j of pair)wheel(fork,.665*k,.34,-.24+j*.568,.332,half)
      box(fork,navy,.291*k,.279,1.214,.127,.131,1.17)
    }
    parcel(fork,0,.348,1.228,jade)
  }
  // Shared kitchen with two searing pans, bowls and a communal table.
  {
    const g=floor('kitchenWorks',red,0xffe2b5)
    box(g,oak,0,1.12,-2.216,6.344,2.24,.231)
    box(g,peach,0,1.34,-2.062,6.151,1.607,.116)
    for(let j=-5;j<=5;j++)box(g,j%2?red:white,j*.578,2.334,-1.833,.578,.159,1.023).rotation.x=.29
    box(g,wood,-1.077,.464,-1.359,4.184,.928,1.18)
    box(g,slate,-1.077,.935,-1.354,4.221,.136,1.217)
    for(const x of [-2.335,-1.036]){
      cyl(g,navy,x,1.071,-1.265,.49,.161)
      cyl(g,orange,x,1.178,-1.265,.431,.077)
      for(let j=-1;j<=1;j++)puff(g,j===0?leaf:yellow,x+j*.224,1.235,-1.267,.16)
      for(let j=0;j<3;j++)puff(g,white,x+.153*Math.sin(4*j),1.438+j*.222,-1.259,.112,.157,.111)
      box(g,oak,x+.456,1.165,-.918,.692,.103,.126).rotation.y=-.68
    }
    person(g,.182,-.361,-1.123,white,'chef',1.138)
    box(g,oak,2.164,1.288,-1.416,1.646,2.575,.897)
    for(let k=0;k<3;k++){
      box(g,wood,2.158,.507+.684*k,-.711,1.712,.123,.749)
      for(const i of pair){
        cyl(g,i<0?jade:red,2.156+i*.368,.782+.684*k,-.75,.201,.426)
        cyl(g,white,2.156+i*.368,1.002+.684*k,-.75,.208,.064)
      }
    }
    box(g,oak,-.172,.444,1.139,3.069,.76,.948)
    box(g,brown,-.172,.862,1.146,3.747,.166,1.594)
    for(const x of [-1.271,-.18,.975]){
      cyl(g,white,x,.978,1.141,.461,.098)
      cyl(g,x<-.5?leaf:orange,x,1.032,1.141,.318,.027)
      for(const i of pair)puff(g,i<0?red:yellow,x+i*.119,1.119,1.143,.135)
    }
    for(const i of pair){
      box(g,wood,i*2.49,.223,1.178,.753,.443,.786)
      person(g,i*2.452,1.18,-i*1.418,i<0?teal:pink,'hair').position.y=.238
    }
  }
  // Shared studio. The tilted wall display shows code and an activity chart.
  {
    const g=floor('digitalStudio',violet,0xe5e6f7)
    box(g,lilac,0,1.286,-2.22,6.375,2.572,.231)
    const wall=unit(g,0,1.965,-1.64)
    wall.rotation.x=-.287
    box(wall,navy,0,0,0,5.091,2.168,.183)
    box(wall,glass,0,0,.099,4.799,1.89,.052)
    for(const i of pair)for(const k of pair){
      beam(wall,mint,[-1.247+i*.829,0,.169],[-1.247+i*.332,k*.472,.169],.142)
    }
    beam(wall,white,[-1.446,-.639,.169],[-1.044,.639,.169],.131)
    for(let i=0;i<5;i++){
      const h=[.51,.891,.663,1.138,1.406][i]
      box(wall,i===4?yellow:sky,.281+i*.44,h/2-.722,.159,.285,h,.085)
    }
    for(let j=-1;j<=1;j++){
      const x=j*1.81
      box(g,steel,x,.451,.147,.853,.904,.896)
      box(g,white,x,.902,.147,1.767,.147,1.382)
      box(g,steel,x,1.154,-.153,.161,.392,.117)
      const screen=unit(g,x,1.551,-.142);screen.rotation.x=-.421
      box(screen,navy,0,0,0,1.353,.797,.114)
      for(let k=0;k<4;k++)box(screen,[mint,white,pink,sky][k],k%2?.094:-.178,.222-k*.142,.071,k%2?.784:.625,.062,.045)
      box(g,slate,x,.996,.551,.951,.064,.297)
      box(g,navy,x,.38,1.449,.752,.754,.742)
      person(g,x,1.342,Math.PI,[pink,teal,orange][j+1],'hair').position.y=.419
      box(g,violet,x,.873,1.789,.771,.791,.202)
    }
    for(const i of pair){
      cyl(g,white,i*2.733,.285,-1.061,.334,.568)
      for(let j=-1;j<=1;j++)puff(g,j===1?leaf:green,i*2.733+j*.172,1.021,-1.058,.174,.645,.18).rotation.z=-.32*j
    }
  }
  // Lattice pylon, distribution transformer, three busbars and insulators.
  {
    const g=floor('powerHub',blue,0xc8dadd)
    const mast=unit(g,-1.718,0,-.188)
    const levels=[[0,.984],[1.519,.498],[2.645,.461],[3.706,.107]]
    for(let j=0;j<3;j++){
      const [y,r]=levels[j],[h,t]=levels[j+1]
      for(const i of pair)for(const k of pair){
        beam(mast,steel,[r*i,y,r*k],[t*i,h,t*k],.115)
        beam(mast,slate,[r*i,y,r*k],[-t*i,h,t*k],.071)
        beam(mast,slate,[r*i,y,r*k],[t*i,h,-t*k],.069)
      }
    }
    for(const y of [2.051,3.017]){
      box(mast,steel,0,y,0,2.867,.17,.43)
      for(const i of pair){
        beam(mast,steel,[1.394*i,y,0],[.371*i,y+.46,0],.098)
        for(let j=0;j<3;j++)cyl(mast,j===2?sky:teal,i*1.242,y-.176-.098*j,0,.112,.089)
      }
    }
    box(g,steel,1.462,.218,.053,2.881,.422,2.708)
    box(g,blue,1.462,1.031,.052,2.446,1.382,2.122)
    box(g,ice,1.462,1.8,.053,2.592,.186,2.312)
    for(const i of pair)for(let j=0;j<6;j++)box(g,slate,1.462+i*1.227,1.047,-.725+j*.309,.333,1.228,.131)
    for(let j=-1;j<=1;j++){
      const x=1.459+j*.764
      cyl(g,navy,x,2.296,-.192,.089,.834)
      for(let k=0;k<3;k++)cyl(g,teal,x,2.047+k*.216,-.192,.205,.125)
      cyl(g,yellow,x,2.692,-.192,.182,.118)
      beam(g,navy,[x,2.748,-.192],[x-.573,2.362,-1.089],.034,true)
      beam(g,navy,[x-.573,2.362,-1.089],[-.476,2.641,.002],.034,true)
    }
    const plate=unit(g,1.462,1.107,1.247)
    plate.rotation.x=-.337
    box(plate,navy,0,0,0,1.471,1.451,.121)
    beam(plate,yellow,[.084,.544,.137],[-.254,-.053,.137],.212)
    box(plate,yellow,0,.014,.134,.611,.165,.219)
    beam(plate,yellow,[.244,.089,.137],[-.111,-.541,.137],.212)
    person(g,-.732,1.754,.806,blue)
    for(let i=0;i<5;i++)box(g,yellow,.493+i*.453,.021,1.892,.27,.034,.124)
  }
  return models
}
