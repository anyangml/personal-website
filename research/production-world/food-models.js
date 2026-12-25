// Display models for the food chains. The large foreground products face +Z.
function foodModels(T){
  const models={},paints=new Map(),cube=new T.BoxGeometry(),round=new T.DodecahedronGeometry(1)
  const pi=Math.PI,half=pi/2,pair=[-1,1]
  const ivory=0xfffdf4,butter=0xffe6b6,dough=0xf2c68c,honey=0xf69a29,lemon=0xffd431
  const wood=0xb36b30,oak=0x80492b,cocoa=0x5b3024,coffee=0x3c201c,salmon=0xff896c
  const red=0xdf343d,orange=0xff662b,pink=0xff83a0,plum=0x8c579b,lilac=0xb497ef
  const navy=0x193651,glass=0x28698c,sky=0x79dcee,blue=0x1766c7,silver=0xc0d6dc
  const mint=0x75d6ad,teal=0x06898b,pine=0x197953,green=0x57ad43,lime=0xa2cf3a
  function add(g,o,x,y,z){
    o.position.set(x,y,z);g.add(o);return o
  }
  function group(g,x=0,y=0,z=0,s=1,ry=0){
    const o=add(g,new T.Group(),x,y,z)
    o.scale.setScalar(s);o.rotation.y=ry;return o
  }
  function part(g,shape,color,x,y,z,w=1,h=1,d=1){
    if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color}))
    const o=add(g,new T.Mesh(shape,paints.get(color)),x,y,z)
    o.scale.set(w,h,d);return o
  }
  const box=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
  const puff=(g,c,x,y,z,w,h=w,d=w)=>part(g,round,c,x,y,z,w,h,d)
  const drum=(g,c,x,y,z,r,h,b=r,n=18)=>part(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
  const badge=(g,c,x,y,z,r,h=.06)=>{const o=drum(g,c,x,y,z,r,h);o.rotation.x=half;return o}
  const ring=(g,c,x,y,z,r,t)=>part(g,new T.TorusGeometry(r,t,6,22),c,x,y,z)
  function rod(g,c,a,b,r){
    const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start)
    const o=drum(g,c,...start.addScaledVector(v,.5),r,v.length(),r,8)
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    return o
  }
  function leaves(g,x,y,z,s=1){
    for(const side of pair)puff(g,side<0?lime:green,x+side*s*.19,y+.19*s,z,.15*s,.34*s,.085*s).rotation.z=-side*.72
  }
  // The equipment wing, sawtooth bakery roof and street counter have different profiles.
  function site(key,c,style='mill',wall=ivory){
    const g=models[key]=new T.Group()
    const shop=style==='stall', h=shop?2.18:1.92
    box(g,wall,0,h/2,-1.38,5.54,h,1.39)
    box(g,c,0,.16,-1.38,5.65,.32,1.47)
    box(g,glass,0,h-.76,-1.375,5.58,shop?1.11:.69,1.437)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.91
      box(g,sky,x-.29,h-.76,-.644,.16,shop?1.075:.65,.04)
      box(g,wall,x+.42,h-.76,-.62,.099,shop?1.27:.85,.13)
    }
    box(g,c,0,h,-1.35,5.84,.226,1.736)
    if(shop){
      box(g,wall,0,h+.151,-1.394,5.47,.115,1.4)
      for(let k=-5;k<=5;k++){
        const tint=k%2?c:ivory
        box(g,tint,k*.507,h-.093,-.397,.507,.133,.888).rotation.x=.34
        box(g,tint,k*.507,h-.316,.015,.507,.244,.071)
      }
      box(g,wood,0,.683,-.485,5.84,.14,.56)
    }else if(style==='tile'){
      for(const side of pair){
        const roof=group(g,0,h+.25,-1.38+.47*side)
        roof.rotation.x=.4*side
        box(roof,c,0,0,0,6,.122,1.04)
        for(let i=-6;i<=6;i++)box(roof,c,.463*i,.082,0,.102,.097,1.04)
      }
      for(const x of [-2.54,0,2.54])box(g,oak,x,.94,-.595,.16,1.88,.17)
    }else if(style==='peaks'){
      for(let i=-1;i<=1;i++){
        box(g,wall,i*1.86,2.12,-1.36,1.815,.47,1.38)
        box(g,glass,i*1.86+.46,2.39,-1.36,.807,.476,1.355)
        box(g,c,i*1.86,2.453,-1.36,2.056,.148,1.706).rotation.z=.313
      }
    }else{
      for(const x of [-2.22,-1.26]){
        drum(g,silver,x,2.455,-1.36,.433,.92)
        drum(g,c,x,2.638,-1.36,.444,.173)
        drum(g,ivory,x,3.035,-1.36,.148,.24,.442)
        drum(g,navy,x,3.19,-1.36,.156,.084)
      }
      for(const x of [.61,1.72]){
        box(g,silver,x,2.168,-1.38,.996,.318,1.129)
        drum(g,navy,x,2.348,-1.38,.368,.068)
        for(const side of pair)box(g,glass,x,2.4,-1.38+side*.12,.617,.05,.065)
      }
    }
    return g
  }
  function bowl(g,c,x,z,r,contents){
    const p=group(g,x,0,z,r)
    drum(p,c,0,.398,0,1,.796,.65)
    drum(p,ivory,0,.77,0,1.035,.144)
    drum(p,contents,0,.85,0,.94,.06)
    return p
  }
  function sack(g,c,tint,x,z,s){
    const p=group(g,x,0,z,s,.11)
    box(p,c,0,1.26,0,2.13,2.52,1.258)
    box(p,tint,0,.238,0,2.155,.45,1.29)
    for(const side of pair)box(p,c,0,2.785,side*.316,2.13,.113,.91).rotation.x=.834*side
    box(p,tint,0,3.13,0,2.199,.231,.156)
    return p
  }
  {
    const g=site('flour',honey)
    const p=sack(g,ivory,red,-1.054,.857,1.085)
    badge(p,butter,0,1.531,.636,.881)
    box(p,wood,0,1.445,.7,.089,1.317,.055)
    for(let k=0;k<3;k++)for(const i of pair)puff(p,honey,i*.248,1.29+k*.29,.711,.144,.325,.105).rotation.z=-i*.961
    puff(p,honey,0,2.145,.725,.139,.241,.117)
    const b=bowl(g,teal,1.43,1.09,1.146,ivory)
    puff(b,ivory,0,.889,0,.983,.609,.926)
    rod(b,wood,[.16,1,.12],[.851,2.052,-.2],.087)
  }
  {
    const g=site('petFood',plum,'peaks')
    const pack=sack(g,teal,lemon,-.946,.89,1.09)
    badge(pack,ivory,0,1.514,.64,.859)
    const cat=group(pack,0,1.449,.786)
    for(const i of pair){
      drum(cat,honey,i*.428,.45,0,.012,.571,.318,4).rotation.z=-i*.35
      puff(cat,coffee,i*.255,.043,.188,.088,.132,.067)
    }
    puff(cat,honey,0,0,0,.732,.621,.227)
    puff(cat,cocoa,0,-.144,.246,.132,.095,.088)
    const b=bowl(g,salmon,1.472,1.034,1.166,cocoa)
    for(let k=0;k<15;k++){
      const a=k*2.4,r=.203*Math.sqrt(k)
      puff(b,k%2?wood:oak,r*Math.sin(a),1.236-.365*r,r*Math.cos(a),.221,.179,.214)
    }
  }
  // Ribbed oil jugs, long-neck condiment bottles and fruit juice.
  function bottle(g,x,z,s,liquid,lid,label,kind){
    const p=group(g,x,0,z,s,.208)
    const oil=kind==='oil'
    drum(p,liquid,0,1.096,0,.818,2.192)
    drum(p,liquid,0,2.468,0,.348,.57,.818)
    drum(p,liquid,0,2.974,0,.343,.467)
    drum(p,lid,0,3.286,0,.411,.351)
    drum(p,ivory,0,3.125,0,.422,.074)
    drum(p,label,0,1.16,0,.851,1.195)
    for(const h of [.21,.424,1.953,2.15])drum(p,oil?lemon:liquid,0,h,0,.842,.073)
    if(oil){
      ring(p,lid,.544,2.525,0,.53,.104)
      for(let k=0;k<8;k++)puff(p,honey,.298*Math.cos(k*pi/4),1.16+.298*Math.sin(k*pi/4),.84,.172,.17,.072)
      badge(p,oak,0,1.16,.88,.21)
    }else if(kind==='apple'){
      for(const i of pair)puff(p,red,.132*i,1.092,.837,.299,.361,.114)
      leaves(p,.02,1.367,.846,.692)
    }else{
      badge(p,lemon,0,1.157,.831,.442)
      for(const i of pair)puff(p,oak,i*.166,1.166,.87,.115,.203,.096).rotation.z=-.468
    }
  }
  for(const [key,kind,liquid,lid,label,style] of [
    ['oilBottle','oil',0xffbb0f,pine,ivory,'mill'],
    ['soySauce','soy',coffee,red,red,'tile'],
    ['appleJuice','apple',honey,green,butter,'peaks']
  ]){
    const g=site(key,lid,style)
    bottle(g,-.94,.694,1.094,liquid,lid,label,kind)
    bottle(g,1.144,1.206,.83,liquid,lid,label,kind)
    if(kind==='apple'){
      puff(g,red,2.316,.539,.729,.581,.576,.575)
      leaves(g,2.316,1.027,.729,.68)
    }
  }
  {
    const g=site('sugar',mint,'mill')
    for(const [x,z,s] of [[-1.744,.435,1],[-2.35,1.154,.786],[-1.293,1.52,.648]]){
      const stalk=group(g,x,0,z,s)
      for(let i=0;i<5;i++){
        drum(stalk,i%2?lime:green,0,.311+i*.61,0,.266,.606)
        drum(stalk,butter,0,.615+i*.61,0,.28,.079)
      }
      leaves(stalk,0,3,0,1.678)
    }
    const b=bowl(g,blue,1,.875,1.46,ivory)
    puff(b,ivory,0,.904,0,.969,.502,.982)
    for(const [x,y,z] of [[.35,1.318,.26],[-.13,1.312,.44],[.04,1.466,-.26]])box(b,ivory,x,y,z,.439,.439,.439).rotation.y=.435+x
  }
  {
    const g=site('tofu',teal,'tile',butter)
    const tray=group(g,-.605,0,1,1,-.084)
    box(tray,oak,0,.16,0,3.813,.32,2.349)
    for(const i of pair){
      box(tray,wood,0,.423,i*1.141,3.875,.38,.129)
      box(tray,wood,i*1.873,.423,0,.127,.38,2.253)
      for(const j of pair)box(tray,ivory,i*.867,.881,j*.526,1.615,1.052,.961)
    }
    box(tray,0xfffadb,-.424,1.865,-.004,1.581,.929,1.169).rotation.y=.281
    const b=bowl(g,teal,2.148,.953,.814,butter)
    for(let i=0;i<13;i++){
      const a=i*2.42,r=.207*Math.sqrt(i)
      puff(b,i%2?dough:butter,r*Math.cos(a),1.144-.283*r,r*Math.sin(a),.245,.203,.22)
    }
    leaves(b,.246,1.147,-.06,1.644)
  }
  {
    const g=site('chocolate',red,'peaks',butter)
    for(const [x,z,s,a] of [[-.957,.883,1.093,-.135],[1.349,1.198,.735,.136]]){
      const bar=group(g,x,.009,z,s,a)
      box(bar,coffee,0,1.63,0,2.018,3.26,.375)
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
        const u=.652*i,v=1.113+.609*j
        box(bar,cocoa,u,v,.235,.589,.551,.163)
        box(bar,oak,u,v,.331,.478,.433,.083)
      }
      box(bar,x<0?red:plum,0,.599,0,2.143,1.198,.823)
      box(bar,lemon,0,1.229,0,2.153,.129,.86)
      badge(bar,butter,0,.594,.426,.407)
      puff(bar,cocoa,0,.595,.466,.152,.307,.083).rotation.z=-.513
    }
  }
  {
    const g=site('dumplings',blue,'tile')
    for(const [x,y,z,s] of [[-1.099,0,.954,1.283],[1.422,0,.786,1.069],[1.422,.938,.786,1.069]]){
      const b=group(g,x,y,z,s)
      drum(b,dough,0,.42,0,1,.84)
      for(const h of [.123,.714])drum(b,wood,0,h,0,1.034,.082)
      drum(b,oak,0,.844,0,.955,.043)
      for(const [u,v,a] of [[-.341,-.298,.925],[.384,-.209,-1.121],[0,.431,0]]){
        const d=group(b,u,.948,v,1,a)
        puff(d,ivory,0,.034,0,.533,.289,.326)
        for(let k=-3;k<=3;k++){
          const angle=k*.388
          puff(d,k%2?0xfff6d4:ivory,.447*Math.sin(angle),.295*Math.cos(angle),.124*Math.cos(angle),.114,.152,.109).rotation.z=-angle
        }
      }
    }
  }
  {
    const g=site('noodles',orange,'peaks',butter)
    const cup=group(g,-.858,0,.798,1.132)
    drum(cup,red,0,1.03,0,1.141,2.06,.821)
    drum(cup,butter,0,.124,0,.856,.23,.841)
    drum(cup,lemon,0,1.643,0,1.124,.273,1.087)
    drum(cup,ivory,0,2.068,0,1.208,.151)
    drum(cup,honey,0,2.162,0,1.076,.072)
    badge(cup,ivory,0,.955,.964,.477,.16)
    leaves(cup,0,.684,1.077,.97)
    for(let i=0;i<9;i++){
      const x=(i-4)*.202
      for(let k=-2;k<=2;k++){
        const z=k*.277+.042*Math.sin(i+k)
        if(x*x+z*z<.95)puff(cup,lemon,x,2.224,z,.165,.092,.224)
      }
    }
    for(const [x,z,c] of [[-.494,.361,green],[.21,.478,orange],[.462,-.242,green],[-.39,-.61,red]])box(cup,c,x,2.302,z,.231,.14,.196)
    for(const i of pair)rod(cup,oak,[.167+i*.079,2.167,-.064],[1.929+i*.231,3.456,-.276],.069)
    for(let i=0;i<2;i++){
      const block=group(g,1.779,.062+.479*i,.984,1,i?.149:-.15)
      box(block,honey,0,.183,0,1.703,.36,1.449)
      for(let k=-3;k<=3;k++)for(let j=-2;j<=2;j++)puff(block,lemon,k*.232,.35,j*.278+.047*Math.sin(k+j),.164,.126,.232)
    }
  }
  {
    const g=site('cheese',honey,'mill')
    for(let k=0;k<2;k++){
      const h=k*1.045
      drum(g,honey,-1.134,h+.517,.954,1.313,1.034)
      drum(g,lemon,-1.134,h+1.053,.954,1.27,.07)
      for(const y of [.126,.911])drum(g,orange,-1.134,h+y,.954,1.333,.081)
      for(let i=-2;i<=2;i++){
        const p=group(g,-1.134,h,.954,1,.579*i)
        badge(p,wood,0,.478+i%2*.113,1.304,.176)
      }
    }
    for(const [x,z,r] of [[-1.6,.323,.191],[-.722,.838,.265],[-1.727,1.557,.243],[-.768,1.661,.17]])drum(g,honey,x,2.139,z,r,.04)
    const slice=group(g,1.484,.006,1.042,1,.18)
    const path=new T.Shape([[-1.131,.927],[.954,.927],[.832,-1.027]].map(([x,z])=>new T.Vector2(x,-z)))
    const wedge=part(slice,new T.ExtrudeGeometry(path,{depth:1.343,bevelEnabled:false}),lemon,0,0,0)
    wedge.rotation.x=-half
    for(const [x,y,r] of [[-.669,.84,.26],[-.067,.414,.226],[.504,.857,.296]])badge(slice,honey,x,y,.931,r)
    for(const [x,z,r] of [[-.261,.538,.219],[.478,.032,.252]])drum(slice,honey,x,1.345,z,r,.03)
  }
  {
    const g=site('iceCream',pink,'stall')
    for(const [x,s,c,top] of [[-1.142,1.047,pink,ivory],[1.097,.871,mint,pink]]){
      const p=group(g,x,0,1.145,s)
      drum(p,teal,0,.084,0,.529,.168)
      drum(p,wood,0,.914,0,.822,1.656,.156)
      drum(p,dough,0,1.024,0,.781,1.407,.271)
      for(let i=0;i<9;i++){
        const a=i*pi*2/9
        for(const j of pair)rod(p,honey,[.347*Math.cos(a),.471,.347*Math.sin(a)],[.838*Math.cos(a+j),1.695,.838*Math.sin(a+j)],.041)
      }
      drum(p,honey,0,1.679,0,.86,.174)
      for(let i=0;i<8;i++)puff(p,c,.704*Math.cos(i*pi/4),1.914,.704*Math.sin(i*pi/4),.31,.27,.306)
      puff(p,c,0,2.208,0,1.022,.862,1.022)
      puff(p,top,.085,3.033,0,.781,.738,.761)
      puff(p,red,.171,3.727,0,.241)
      for(let i=-2;i<=2;i++)box(p,[plum,oak,lemon,blue,orange][i+2],.34*i,2.283+.097*Math.sin(i*5),.92-.094*i*i,.084,.226,.093).rotation.z=i*.533
    }
  }
  {
    const g=site('tea',pine,'tile',butter)
    const tin=group(g,-1.24,0,.811,1.074,.171)
    drum(tin,pine,0,1.317,0,.935,2.634)
    drum(tin,honey,0,.112,0,.954,.21)
    drum(tin,lemon,0,2.641,0,.989,.334)
    drum(tin,pine,0,2.825,0,.873,.069)
    badge(tin,butter,0,1.412,.937,.638)
    leaves(tin,0,1.056,1.014,1.45)
    const pot=group(g,1.256,0,1.063,.907,.128)
    drum(pot,oak,0,.139,0,.779,.278)
    puff(pot,teal,0,.963,0,1.237,1.009,1.123)
    ring(pot,pine,.985,1.103,0,.626,.136)
    drum(pot,teal,0,1.922,0,.41,.375,.915)
    puff(pot,oak,0,2.212,0,.214,.213,.214)
    rod(pot,teal,[-.726,.709,.044],[-1.505,1.645,.083],.247)
    drum(pot,pine,-1.502,1.69,.074,.304,.103)
    const cup=bowl(g,ivory,.335,1.914,.507,lime)
    drum(cup,green,0,.878,0,.801,.039)
  }
  {
    const g=site('soda',sky,'peaks')
    for(const [x,z,c,s] of [[-1.74,.639,red,.921],[0,1.152,blue,1.105],[1.81,.614,orange,.875]]){
      const can=group(g,x,0,z,s,.159)
      drum(can,silver,0,.11,0,.76,.22,.696)
      drum(can,c,0,1.457,0,.791,2.544)
      drum(can,c,0,2.834,0,.674,.244,.785)
      drum(can,silver,0,2.969,0,.708,.115)
      drum(can,glass,0,3.032,0,.613,.038)
      drum(can,silver,0,3.061,0,.549,.039)
      puff(can,navy,0,3.079,.286,.18,.04,.139)
      ring(can,glass,0,3.122,-.101,.136,.058).rotation.x=half
      badge(can,ivory,0,1.334,.774,.499,.128)
      badge(can,c,0,1.334,.861,.309)
      for(const [u,v,r] of [[-.293,2.011,.128],[.041,2.269,.21],[.419,1.919,.088],[-.356,.633,.11]])badge(can,ivory,u,v,.772-.559*u*u,r,.071)
    }
  }
  {
    const g=site('yogurt',lilac,'mill')
    for(const [x,y,z,s,c] of [[-1.26,0,.684,1.073,blue],[1.056,0,1,.931,pink],[1.056,1.508,1,.931,plum]]){
      const p=group(g,x,y,z,s,.173)
      drum(p,ivory,0,.736,0,1.025,1.472,.736)
      drum(p,c,0,.684,0,.965,.724,.823)
      box(p,c,0,1.536,0,2.182,.155,2.047)
      drum(p,ivory,0,1.629,0,.878,.048)
      for(const side of pair)puff(p,c===pink?red:plum,side*.237,1.699,0,.305,.071,.301)
      badge(p,ivory,0,.758,.904,.436,.134)
      puff(p,c===pink?red:plum,0,.696,.983,.216,.235,.093)
      leaves(p,0,.867,.992,.408)
    }
  }
  {
    const g=site('boba',teal,'stall',butter)
    for(const [x,c,s,straw] of [[-1.157,dough,.961,coffee],[1.088,lilac,.815,plum]]){
      const p=group(g,x,0,1.021,s)
      drum(p,c,0,1.267,0,1.014,2.534,.754)
      drum(p,wood,0,.112,0,.792,.216,.77)
      for(let k=0;k<3;k++)for(let i=-3;i<=3;i++){
        const a=(i+.44*(k%2))*.469
        puff(p,coffee,(.751+k*.04)*Math.sin(a),.272+.323*k+.065*Math.sin(i*7+k),(.751+k*.04)*Math.cos(a),.187)
      }
      drum(p,ivory,0,2.329,0,1.015,.337,.989)
      puff(p,butter,0,2.531,0,1.031,.549,1.033)
      drum(p,ivory,0,2.534,0,1.123,.174)
      rod(p,straw,[0,2.566,0],[.485,4.122,0],.153)
      badge(p,teal,0,1.627,.919,.439,.115)
      leaves(p,0,1.366,1.011,.88)
    }
  }
  return models
}
