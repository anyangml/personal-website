// Scenes for the representative activities under divisions 44–97.
// The shared district models stay at their original transforms and colours.
function serviceSite(T, code, models) {
  const g=new T.Group(), pi=Math.PI, D=Number(code)
  const fixture={44:'D',46:'N',47:'E',52:'market',63:'I',65:'design',
    66:'J',71:'L',73:'M',81:'O',83:'P',84:'Q',89:'R',92:'S',97:'T'}[D]
  if(fixture && models[fixture]) {g.add(models[fixture].clone());return g}

  const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,14),poly=new T.DodecahedronGeometry()
  const ink=0x1d3955,slate=0x647e94,white=0xfffdf1,ice=0xd0e0e5,cream=0xffe1a8
  const blue=0x2b68bd,gold=0xffbd28,red=0xde4736,rust=0xbf6434,orange=0xff8228
  const sky=0x59c5ee,aqua=0x079393,lime=0x8dcb43,pine=0x238253,plum=0x8863bc
  const mats=new Map(),V=(...a)=>new T.Vector3(...a)
  function add(obj,x,y,z,angle=0) {
    obj.position.set(x,y,z);obj.rotation.y=angle;g.add(obj);return obj
  }
  function use(name,x,z,s,angle=0) {
    const obj=add(models[name].clone(),x,0,z,angle)
    obj.scale.multiplyScalar(s)
    return obj
  }
  function mesh(shape,c,x,y,z,w,h,d) {
    if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
    const o=add(new T.Mesh(shape,mats.get(c)),x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  const b=(c,x,y,z,w,h,d,a=0)=>{const o=mesh(cube,c,x,y,z,w,h,d);o.rotation.y=a;return o}
  const tube=(c,x,y,z,r,h)=>mesh(cyl,c,x,y,z,r,h,r)
  const wheel=(c,x,y,z,r,d)=>{const o=tube(c,x,y,z,r,d);o.rotation.x=pi/2;return o}
  const ball=(c,x,y,z,w,h=w,d=w)=>mesh(poly,c,x,y,z,w,h,d)
  function line(c,a,e,w,d=w){
    const p=V(...a),q=V(...e)
    const m=b(c,...p.clone().lerp(q,.5),w,p.distanceTo(q),d)
    m.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize())
    return m
  }
  function shape(c,x,y,z,points,depth=.12){
    const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
    return mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),c,x,y,z-depth/2,1,1,1)
  }
  function tree(x,z,v=1) {
    tube(rust,x,.35*v,z,.089*v,.7*v)
    ball(pine,x,.83*v,z,.451*v,.683*v,.443*v)
    ball(lime,x,1.26*v,z,.317*v,.43*v,.357*v)
  }
  function office(trim,h=2.35,w=5.32) {
    b(white,0,h/2,-.81,w,h,2.225)
    b(trim,0,h,-.81,w+.2,.214,2.398)
    b(ice,0,h+.119,-.81,w-.119,.04,2.066)
    for(const x of [-1,1]){
      b(trim,x*(w/2-.152),h/2,-.76,.245,h,2.295)
      b(blue,x*.303,.497,.344,.56,.994,.109)
      for(let j=0;j<Math.floor((w/2-.746)/.62);j++) {
        const p=x*(1.009+.62*j)
        for(let k=.627;k<h-.32;k+=.914) {
          b(ink,p,k,.327,.492,.611,.05)
          b(sky,p,k+.065,.358,.415,.142,.036)
          b(ice,p,k-.296,.378,.556,.058,.132)
        }
      }
    }
    b(trim,0,1.085,.684,1.782,.157,.892)
    b(ink,0,1.524,.335,1.173,.53,.049)
  }
  function packageBox(x,y,z,d,c=cream) {
    b(c,x,y+d*.439,z,d,d*.878,d*.857)
    b(white,x,y+d*.439,z,d*.184,d*.89,d*.865)
    b(ink,x+d*.28,y+d*.49,z+d*.441,d*.182,d*.17,.024)
  }
  function warehouse(x,z,w,trim) {
    b(ice,x,1,z,w,2,1.983)
    b(trim,x,2.028,z,w+.127,.18,2.106)
    for(let i=0;i<2;i++){
      const p=x+(i-.5)*w*.44
      b(ink,p,.662,z+1,w*.378,1.324,.094)
      for(let j=0;j<6;j++)b(slate,p,.203+j*.18,z+1.055,w*.337,.15,.05)
      b(trim,p,1.382,z+1.119,w*.447,.137,.38)
    }
    for(let a=0;a<5;a++)b(white,x,2.151,z-.836+.415*a,w*.83,.07,.123)
  }
  function tracks(z){
    for(let i=-7;i<=7;i++)b(rust,i*.415,.061,z,.207,.122,1.233)
    for(const k of [-1,1])b(slate,0,.174,z+.4*k,6.178,.106,.127)
  }
  function train(z){
    tracks(z)
    for(const x of [-2,0,2]){
      b(ink,x,.6,z,1.973,.208,1.127)
      const color=x===2?orange:x===0?blue:pine
      if(x===2){
        b(orange,x,1.118,z,1.87,.924,1.112)
        b(ink,x+.31,1.742,z,1.148,.467,1.032)
        b(white,x+.313,1.997,z,1.277,.146,1.146)
        b(white,x,1.084,z,1.88,.159,1.142)
        b(gold,x+.943,.988,z,.048,.21,.437)
      }else{
        b(color,x,1.275,z,1.834,1.145,1.127)
        for(let j=-3;j<=3;j++)b(color,x+.235*j,1.292,z,.105,1.176,1.213)
      }
      for(const side of [-1,1])for(const dir of [-1,1]){
        wheel(ink,x+.581*dir,.435,z+.473*side,.215,.178)
        wheel(slate,x+.581*dir,.435,z+.568*side,.108,.035)
      }
    }
  }
  function bench(x,z){
    b(rust,x,.327,z,1.304,.117,.385)
    b(orange,x,.589,z-.171,1.299,.31,.093)
    for(const side of [-1,1])b(slate,x+.511*side,.167,z,.114,.334,.334)
  }
  function fountain(x,z,r) {
    tube(white,x,.168,z,r,.336)
    tube(sky,x,.342,z,r*.891,.045)
    tube(paleBlue,x,.685,z,.164,.697)
    tube(white,x,1.027,z,.47,.104)
    tube(sky,x,1.093,z,.397,.04)
    ball(sky,x,1.293,z,.137,.281,.138)
  }
  const paleBlue=0xaadced
  function screen(x,y,z,trim) {
    b(ink,x,y,z,2.43,1.564,.214)
    b(trim,x,y,z+.12,2.18,1.315,.034)
    b(slate,x,y-1.069,z,.285,.608,.178)
    b(ink,x,y-1.376,z,.959,.12,.55)
  }
  function book(x,y,z,c,w) {
    b(c,x,y+.199,z,w,.397,w*.683)
    b(white,x+.031,y+.187,z+.035,w-.097,.26,w*.666)
  }
  function parcelRoof(c){
    const y=2.212,z=-.787
    b(c,0,y+.643,z,2.157,1.286,.204)
    b(white,0,y+.643,z+.119,1.902,1.083,.054)
    for(const n of [-1,1])line(c,[.96*n,y+1.122,z+.172],[0,y+.492,z+.172],.101)
  }
  function shield(x,y,z,c){
    shape(c,x,y,z,[[-.983,.7],[0,1.023],[.983,.7],[.78,-.348],[0,-1.074],[-.78,-.348]],.173)
    line(white,[x-.517,y+.075,z+.099],[x-.126,y-.313,z+.099],.156)
    line(white,[x-.126,y-.313,z+.099],[x+.552,y+.398,z+.099],.156)
  }
  switch(D) {
    case 61:{
      office(plum,3.67,5.5)
      b(blue,0,1.41,1.04,2.42,.18,1.66)
      b(gold,0,1.37,1.89,2.49,.19,.1)
      for(const x of [-1,1]){
        tube(slate,x,.68,1.67,.068,1.36)
        tree(2.13*x,1.18,1.19)
      }
      for(let j=0;j<3;j++)b(j===0?plum:sky,(j-1)*1.36,3.92,-.81,.94,.22,1.28)
      b(rust,0,.06,1.44,1.64,.09,1.97)
      break
    }
    case 77:{
      // A river with a floating debris boom and a planted bank.
      b(sky,0,.08,.91,5.94,.16,2.55)
      b(lime,0,.16,-1.32,5.94,.31,1.97)
      for(let j=-3;j<=3;j++){
        const x=j*.75
        b(j%2===0?orange:white,x,.32,1.39-.22*Math.abs(j),.73,.29,.31,j<0?-.28:.28)
        tube(pine,x,.62,-.43,.065,1.07)
        ball(gold,x,1.19,-.43,.102,.26,.102)
      }
      for(const x of [-2.28,-1.36,2.27])tree(x,-1.57,1.29)
      b(white,.52,.9,-1.45,1.94,1.41,1.43)
      b(aqua,.52,1.68,-1.45,2.13,.17,1.58)
      b(blue,.52,1.02,-.71,1.43,.46,.12)
      break
    }
    case 45: case 57: {
      const gas=D===45, c=gas?gold:rust
      for(const x of [-1.76,.263]) {
        tube(white,x,.988,-.896,.876,1.976)
        ball(ice,x,1.987,-.896,.902,.423,.902)
        tube(slate,x,2.435,-.896,.153,.245)
        for(const y of [.243,1.559])tube(c,x,y,-.896,.893,.206)
      }
      for(const z of [.652,1.525]) {
        tube(c,0,.638,z,.272,5.954).rotation.z=pi/2
        for(const x of [-2.158,-.282,1.905]) {
          tube(slate,x,.638,z,.321,.168).rotation.z=pi/2
          b(slate,x,.198,z,.245,.396,.541)
        }
      }
      b(ice,2.068,.763,-.939,1.529,1.526,1.653)
      b(c,2.068,1.567,-.939,1.678,.19,1.766)
      b(ink,2.068,.921,-.091,1,.465,.088)
      tube(slate,1.351,.992,1.525,.113,.729)
      tube(red,1.351,1.4,1.525,.407,.083)
      if(gas)for(const x of [-1.76,.263])tube(gold,x,2.645,-.896,.181,.261)
      else tube(slate,2.45,2.16,-1.31,.211,1.122)
      break
    }
    case 48: use('E',-.75,-.692,.61);tracks(1.139);tree(2.288,-.752,1.461);break
    case 49:
      use('ctrl',.043,-.717,.875)
      for(const x of [-2.14,-.757,.628,2.016]) {
        wheel(x>0?orange:ink,x,.583,1.231,.51,.986)
        for(const d of [-1,1])wheel(cream,x,.583,1.231+d*.491,.583,.123)
        wheel(ink,x,.583,1.797,.151,.034)
      }
      break
    case 50:
      use('market',-.14,-.357,.884)
      for(let i=0;i<3;i++) {
        const y=.328+i*.413
        b(rust,-1.467,y,1.497,2.18,.072,.394)
        for(const x of [-2.464,-.477])b(ink,x,y-.101,1.465,.069,.46,.094)
      }
      for(let i=0;i<4;i++) {
        tube(white,.433+i*.575,.283,1.576,.246,.566)
        tube([aqua,gold,plum,red][i],.433+i*.575,.589,1.576,.253,.067)
      }
      break
    case 51: case 59: case 60:
      warehouse(0,-.913,5.696,D===51?gold:D===59?blue:red)
      use('truck',1.392,1.323,.776)
      if(D===59){
        for(const x of [-1.994,-.691]) {
          b(ice,x,.708,1.156,1.155,1.416,.898)
          for(const y of [.419,1.053])wheel(blue,x,y,1.63,.271,.105)
        }
        for(const x of [-1.6,1.6]){
          tube(white,x,2.302,-.88,.688,.302)
          tube(slate,x,2.455,-.88,.59,.045)
          for(let i=0;i<3;i++)b(ice,x,2.496,-.88,1.032,.061,.086,i*pi/3)
        }
      } else {
        for(let i=0;i<3;i++)for(let j=0;j<2;j++)packageBox(-2.377+i*.781,j*.675,1.145,.762,D===51?cream:orange)
        if(D===60)parcelRoof(red)
      }
      break
    case 53: train(1.168);warehouse(-.585,-1.13,4.377,gold);tree(2.381,-1.298,1.487);break
    case 54:
      for(let i=0;i<3;i++)use('truck',(i-1)*1.433,(i-1)*.577,.886,.746)
      tree(-2.501,-1.517,1.376);break
    case 55:use('harbor',0,-.612,.94);break
    case 56:
      // Swept wings and stabilisers align with the fuselage along +x.
      for(const side of [-1,1]){
        line(white,[.166,1.084,.284*side],[-.619,1.281,2.129*side],.165,.856)
        line(white,[-2.059,1.206,.264*side],[-2.451,1.353,1.048*side],.138,.542)
        tube(blue,.013,.897,side*1.196,.237,.835).rotation.z=pi/2
        tube(ink,.439,.897,side*1.196,.189,.063).rotation.z=pi/2
        wheel(ink,-.667,.21,.526*side,.208,.199)
        b(slate,-.667,.511,.526*side,.154,.615,.135)
      }
      tube(white,-.16,1.186,0,.557,4.69).rotation.z=pi/2
      ball(white,2.116,1.152,0,1.002,.566,.582)
      ball(ink,2.461,1.407,0,.478,.236,.468)
      shape(blue,0,0,0,[[-2.72,1.459],[-2.838,2.667],[-2.421,2.667],[-1.366,1.459]],.194)
      wheel(gold,-2.43,2.163,0,.184,.212)
      wheel(ink,1.825,.205,0,.203,.261)
      b(slate,1.825,.49,0,.143,.608,.146)
      for(let i=-4;i<6;i++)wheel(blue,i*.379,1.315,.546,.093,.029)
      for(let i=-1;i<=1;i++)packageBox(-1.893+i*.727,0,-1.561,.668)
      break
    case 58: use('ship',0,-1.357,.96);train(1.212);break
    case 62: {
      use('market',-.215,-.173,.892)
      tube(white,-1.01,2.805,-.571,.783,1.023)
      tube(rust,-1.01,3.325,-.571,.677,.018)
      tube(cream,-1.01,2.277,-.571,1.011,.126)
      mesh(new T.TorusGeometry(.39,.113,7,16),white,-.267,2.817,-.57,1,1,1)
      for(const x of [-2.214,1.874]) {
        tube(rust,x,.346,1.593,.086,.691)
        tube(cream,x,.71,1.593,.457,.071)
      }
      break
    }
    case 64: case 74:
      office(D===64?aqua:plum)
      if(D===64) {
        for(let i=0;i<5;i++){
          const x=-2.26+i*1.131
          b(ink,x,.958,1.42,.859,1.916,.981)
          for(let k=0;k<5;k++) {
            b(slate,x,.282+k*.328,1.923,.726,.214,.046)
            b(lime,x-.213,.284+k*.328,1.959,.084,.084,.036)
          }
        }
      } else {
        screen(.051,1.475,1.427,ink)
        for(let i=0;i<6;i++)b([red,orange,gold,lime,sky,plum][i],-.874+i*.372,1.475,1.573,.361,1.311,.059)
        tree(-2.446,1.424,1.087);tree(2.446,1.424,1.312)
      }
      break
    case 67: case 68: case 69:
      office(D===67?blue:D===68?pine:plum,2.617)
      if(D===67) {
        screen(0,3.032,.612,ink)
        for(let i=0;i<5;i++) {
          const h=[.44,.638,.37,.828,1.098][i]
          b(i===2?red:lime,-.811+.409*i,2.449+h/2,.758,.291,h,.041)
        }
      } else if(D===68)shield(0,2.851,.568,pine)
      else {
        b(plum,0,2.932,.456,2.542,1.585,.27)
        b(ice,0,3.285,.607,2.542,.328,.054)
        b(gold,-.684,2.59,.607,.491,.383,.059)
      }
      for(const x of [-2.261,2.261])for(let i=0;i<4;i++)tube(gold,x,.105+i*.217,1.276,.512,.193)
      break
    case 70: warehouse(-1.551,-.893,2.683,slate);warehouse(1.431,-.9,2.681,red);use('truck',.082,1.162,.834);break
    case 72: office(aqua);for(let i=0;i<4;i++){
      const x=-1.967+i*1.318,h=i%2?1.379:1.093
      b([orange,sky,plum,red][i],x,h/2,1.387,.966,h,.586)
      b(cream,x,h/2,1.387,.218,h+.007,.601)
      b(ink,x,h+.123,1.387,.417,.239,.132)
    }break
    case 75: use('D',0,-.39,.79);for(const x of [-1.96,-.646,.648,1.956])b(blue,x,.417,1.486,1.241,.14,1.245).rotation.x=.49;break
    case 76: case 79:
      office(D===76?blue:pine,1.887,3.62)
      if(D===76){
        b(sky,0,.065,1.467,5.928,.13,1.275)
        for(let i=0;i<8;i++)b(i%2?white:red,1.813,.277+i*.291,1.426,.251,.286,.234)
      } else for(const d of [-1,1]){
        for(const x of [-1,1])line(gold,[d*1.824,1.438,1.336],[d*1.824+.657*x,.029,1.881],.106)
        line(gold,[d*1.824,1.438,1.336],[d*1.824,.02,.734],.104)
        wheel(orange,d*1.824,1.587,1.336,.341,.624)
        wheel(ink,d*1.824,1.587,1.657,.179,.063)
      }
      tree(-2.426,-.921,1.242);tree(2.465,-.939,1.595);break
    case 78:
      fountain(0,.165,1.277)
      for(const x of [-2.139,2.139]){bench(x,1.55);tree(x,-1.104,1.805);tree(x+.465,.09,.865)}
      break
    case 80:
      office(sky);for(let i=0;i<4;i++) {
        const x=(i-1.5)*1.358
        b(white,x,.826,1.324,1.267,1.652,1.083)
        wheel(slate,x,.686,1.881,.525,.102);wheel(sky,x,.686,1.959,.408,.087)
        b(aqua,x,1.358,1.907,.56,.17,.107)
      }break
    case 82: office(aqua);use('truck',-1.358,1.234,.802)
      for(const x of [.861,1.649,2.451]){
        tube(x>2?blue:x>1?pine:gold,x,.517,1.412,.367,1.034)
        tube(ink,x,1.059,1.412,.389,.083)
      }break
    case 85: use('K',0,-.3,.748);bench(-1.773,1.604);bench(.216,1.537);tree(2.261,1.14,1.32);break
    case 86: case 88:
      if(D===86)office(red)
      else use('S',0,-.509,.736)
      for(let i=0;i<3;i++)book(-1.323,i*.403,1.399,[red,gold,blue][i],1.936)
      for(let i=0;i<4;i++)b([aqua,orange,gold,plum][i],.594+i*.465,.719,1.381,.397,1.434-.112*(i%2),1.016)
      break
    case 87:
      warehouse(0,-.838,4.878,ink)
      for(const x of [-1.627,1.627]){
        for(const k of [-1,1])line(slate,[x,1.12,1.271],[x+.533*k,.025,1.67],.076)
        line(slate,[x,1.12,1.271],[x,.024,.738],.077)
        b(ink,x,1.523,1.273,1.352,.873,.816)
        for(const i of [-1,1])wheel(slate,x+.34*i,2.218,1.273,.4,.536)
        tube(ink,x+.825,1.537,1.273,.323,.452).rotation.z=pi/2
      }break
    case 90:
      mesh(new T.TorusGeometry(1.745,.094,6,32),orange,0,2.236,0,1,1,1)
      for(let i=0;i<10;i++) {
        const x=1.746*Math.cos(i*pi/5),y=2.236+1.746*Math.sin(i*pi/5)
        line(gold,[0,2.236,0],[x,y,0],.069)
        b([red,blue,lime,plum,gold][i%5],x,y-.199,.051,.61,.535,.547)
        b(white,x,y-.043,.346,.448,.158,.073)
      }
      for(const s of [-1,1]){line(blue,[0,2.236,.367],[s*.987,.056,.684],.162);tree(s*2.525,-.677,1.115);bench(s*2.202,1.293)}
      wheel(red,0,2.236,.193,.419,.692);break
    case 91: case 93: case 94: case 95: case 96:
      office([red,blue,plum,pine,orange][D===91?0:D-92],D===91?2.949:2.311)
      if(D===91){
        tube(slate,0,3.441,-.533,.046,1.055)
        b(red,.665,3.671,-.533,1.331,.671,.062)
      }else if(D===94)shield(0,2.101,.619,plum)
      else if(D===95)parcelRoof(pine)
      else if(D===93) {
        tube(cream,0,.63,1.502,.672,.162)
        tube(rust,0,.316,1.502,.124,.632)
      }else {
        b(pine,0,.917,1.507,1.362,1.836,.182)
        for(let i=0;i<3;i++)b(white,(i-1)*.369,1.269,1.609,.316,.492,.052)
      }
      for(const x of [-1.873,1.873])bench(x,1.637)
      tree(-2.61,.698,1.175);tree(2.63,.747,.937);break
    default: office(aqua)
  }
  return g
}
