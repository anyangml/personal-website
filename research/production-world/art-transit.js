// Utilities, building sites and transport. Long equipment faces the viewer
// in profile so the cargo, wheels and working end remain visible at a distance.
function transitScene(rec,k){
  const {key}=rec.lot,n=rec.name,code=+rec.lot.code
  if(!['D','E','G'].includes(key))return false
  const {box:b,cyl:c,ball:o,beam,tree}=k,pair=[-1,1],half=Math.PI/2
  const ink=0x263f54,white=0xfffdf2,cream=0xffedc9,glass=0x275a75,steel=0xb3ced7,asphalt=0x607680
  const orange=0xf77732,yellow=0xffc72e,teal=0x199789,blue=0x207fc4,red=0xe54537,green=0x65a33f
  const sky=0x84d9ed,water=0x40accf,tan=0xcd9650,wood=0x955232
  const across=(x,y,z,r,h,col)=>{c(col,x,y,z,r,h,9).rotation.z=half}
  function disc(x,y,z,r,d,col){c(col,x,y,z,r,d,9).rotation.x=half}
  function motor(x,z,s,col,len=1.96,y=0){
    b(col,x,y+.55*s,z,len*s,.55*s,s)
    for(const t of pair)for(const i of pair)
      disc(x+i*len*.32*s,y+.27*s,z+t*.49*s,.28*s,.19*s,ink)
    for(const i of pair)disc(x+i*len*.32*s,y+.27*s,z+.59*s,.118*s,.04*s,steel)
    b(cream,x+len*.5*s,y+.56*s,z,.08*s,.16*s,.76*s)
  }
  function van(x,z,s,col,boxColor,len=3.02){
    motor(x,z,s,col,len)
    const nose=x+(len*.5-.42)*s
    b(col,nose,1.02*s,z,.79*s,.85*s,.98*s)
    b(glass,nose+.08*s,1.11*s,z,.69*s,.45*s,1.006*s)
    b(col,nose,1.47*s,z,.86*s,.1*s,1.03*s)
    if(boxColor){
      b(boxColor,x-.45*s,1.22*s,z,(len-.92)*s,1.31*s,1.21*s)
      b(col,x-.45*s,1.19*s,z,(len-.91)*s,.23*s,1.24*s)
    }
  }
  function hall(x,z,w,d,h,col){
    b(white,x,h*.5,z,w,h,d)
    b(glass,x,h*.65,z,w+.025,h*.37,d+.04)
    b(col,x,h,z,w+.22,.23,d+.2)
    for(const i of pair)b(col,x+i*w*.36,h*.49,z+d*.5,.12,h,.13)
    b(ink,x,h*.33,z+d*.5,w*.31,h*.66,.08)
  }
  function tank(x,z,r,h,col,wall=steel){
    c(wall,x,h*.5,z,r,h,10)
    c(col,x,h+.06,z,r+.04,.12,10)
    c(col,x,h*.38,z,r+.02,.17,10)
    c(white,x,h+.19,z,r*.25,.18,8)
  }
  function container(x,y,z,col,w=2.15){
    b(col,x,y,z,w,.79,.98)
    for(let j=-2;j<=2;j++)b(col,x+j*w*.17,y,z+.5,.069,.74,.047)
  }
  function gantry(x,z,h=3.13){
    for(const i of pair){
      b(yellow,x+i*1.83,h*.5,z,.21,h,.49)
      b(ink,x+i*1.83,.24,z,.54,.48,.94)
      beam(red,x+i*1.83,h-.89,z,x+i*.99,h,z,.19)
    }
    b(yellow,x,h,z,4.74,.37,.46)
    b(red,x,h+.15,z,1.16,.42,.72)
    for(const i of pair)b(ink,x+i*.47,h-.79,z,.06,1.43,.06)
    b(yellow,x,h-1.44,z,1.49,.23,.43)
  }
  function rail(z,raised=0){
    b(asphalt,0,raised+.13,z,6,.26,1.39)
    for(let i=-4;i<=4;i++)b(wood,i*.68,raised+.29,z,.22,.09,1.28)
    for(const i of pair)b(steel,0,raised+.38,z+i*.41,6,.12,.12)
  }
  function avenue(z){
    b(asphalt,0,.055,z,6,.11,1.93)
    for(let j=-1;j<=1;j++)b(white,j*1.93,.116,z+.74,1.13,.018,.13)
  }
  function pipe(y,z,col,r=.34){
    across(0,y,z,r,5.85,col)
    for(const x of [-2.31,-.84,.84,2.31]){
      b(steel,x,y*.5,z,.24,y,2*r*.78)
      across(x,y,z,1.14*r,.19,ink)
    }
  }
  function stack(x,z,h){
    c(white,x,h/2,z,.34,h,10,.24)
    c(red,x,h-.61,z,.29,.32,10)
    c(ink,x,h,z,.28,.1,10)
  }
  if(key==='D'){
    if(n==='光伏电站'){
      for(let i=-1;i<=1;i++)for(const j of pair){
        const x=1.39*j,z=1.59*i
        b(steel,x,.48,z,.14,.96,.15)
        b(white,x,.96,z,2.58,.15,1.51).rotation.x=.55
        for(const a of [-1,0,1])b(0x1b5491,x+.82*a,1.04,z+.06,.76,.09,1.35).rotation.x=.55
      }
    }else if(n==='供热公司'){
      hall(0,-1.36,5.15,1.76,1.83,red)
      stack(-1.91,-1.28,3.34);stack(-.98,-1.28,3.01)
      pipe(.64,.36,orange);pipe(.69,1.66,red)
      for(const x of pair){c(steel,x*1.47,1.16,1.66,.16,.99);c(yellow,x*1.47,1.67,1.66,.42,.11)}
    }else if(n==='燃气电厂'){
      hall(-.23,-1.43,3.16,1.82,2.01,blue)
      stack(2.02,-1.42,3.62)
      for(const x of [-1.55,.24,1.99]){
        disc(x,1.02,1.01,.81,2.17,steel)
        disc(x,1.02,2.12,.69,.13,ink)
        for(let i=0;i<3;i++)b(0x83a9b5,x,1.02,2.2,.14,1.23,.12).rotation.z=i*Math.PI/3
        disc(x,1.02,2.28,.22,.14,yellow)
        b(blue,x,.15,1.01,1.59,.3,2.23)
      }
      pipe(.46,-.22,yellow,.16)
    }else if(n==='热电厂'){
      hall(-.9,-.85,3.47,2.39,2.42,orange);stack(1.53,-1.42,3.92);stack(2.34,-1.42,3.52)
      for(const x of [1.08,2.31])tank(x,.29,.56,1.94,teal)
      pipe(.78,1.66,red)
      for(let i=0;i<4;i++)b(steel,-2.27+i*.77,2.78,-.85,.44,.61,1.52)
    }else if(code===46){
      if(n==='自来水厂'){
        hall(-1.31,-1.41,2.61,1.68,1.74,blue)
        for(const i of pair)for(const j of pair)b(steel,1.47+i*.61,1,-1.24+j*.61,.2,2,.2)
        c(sky,1.47,2.13,-1.24,.84,.66,12,1.22)
        c(white,1.47,2.64,-1.24,1.22,.4)
        c(blue,1.47,2.97,-1.24,1.29,.34,12,.19)
        for(let i=-1;i<=1;i++){
          b(white,1.86*i,.42,1.21,1.83,.84,2.22)
          b(water,1.86*i,.84,1.21,1.56,.07,1.96)
        }
      }else if(n==='再生水厂'){
        hall(-1.59,-1.31,2.38,1.79,1.73,teal)
        for(let i=0;i<4;i++)tank(.24+i*.74,-1.28,.33,2.15,teal,white)
        for(let i=-1;i<=1;i++){
          b(teal,i*1.87,.48,1.08,1.68,.95,2.29)
          b(i>0?sky:water,i*1.87,.95,1.08,1.52,.08,2.13)
          for(const t of pair)b(white,i*1.87+t*.39,1.06,1.08,.12,.15,2.15)
        }
        tree(-2.52,.17,1.02)
      }else{
        for(const x of [-1.45,1.45])for(const z of [-1.21,1.21]){
          c(steel,x,.49,z,1.17,.98)
          c(z<0?0x839548:teal,x,.97,z,1.06,.05)
          b(cream,x,1.1,z,2.22,.14,.23,x*.42+z*.19)
          c(blue,x,1.16,z,.24,.41)
        }
        b(ink,0,1.1,0,.39,.19,4.8)
      }
    }else return false
    return true
  }
  if(key==='E'){
    function frame(x,z,w,d,levels){
      for(const i of pair)for(const j of pair)b(tan,x+i*w*.43,levels*.42,z+j*d*.43,.21,levels*.84,.21)
      for(let l=0;l<=levels;l++)b(steel,x,.08+l*.84,z,w,.16,d)
    }
    function tower(x,z){
      b(ink,x,.16,z,.97,.32,.98)
      for(const s of pair)b(yellow,x+.24*s,2.01,z,.13,4.02,.41)
      for(let i=0;i<6;i++)beam(orange,x-.24,.4+i*.57,z+.22,x+.24,.97+i*.57,z+.22,.1)
      b(yellow,x-1.54,3.84,z,5.27,.27,.49)
      b(ink,x+.81,3.66,z,.69,.49,.54)
      b(glass,x-.54,3.43,z,.68,.59,.6)
      b(ink,x-3.68,2.88,z,.068,1.96,.06)
      b(orange,x-3.68,1.88,z,.34,.32,.23)
    }
    function cone(x,z){
      b(red,x,.08,z,.47,.16,.47)
      c(orange,x,.42,z,.21,.77,7,.05)
      c(white,x,.49,z,.15,.16,7,.12)
    }
    if(n==='住宅工地'||n==='办公楼工地'){
      const home=n==='住宅工地'
      frame(-.91,-.96,3.23,2.22,home?3:4)
      for(let i=0;i<2;i++)for(const j of [-1,0,1])
        b(home?0xdd9262:blue,-.91+j*.99,.49+i*.85,.01,.9,.69,.12)
      if(home){
        frame(-1.71,1.44,1.91,1.31,1)
        for(const i of [-1,0,1])b(red,.48,.15+i*.15+.15,1.46,1.31,.12,.95)
      }else for(const j of [-1,0,1])b(sky,-.83,.76,1.13+.32*j,2.46,1.51,.14)
      tower(1.79,.28)
    }else if(n==='体育馆工地'){
      c(green,0,.1,0,1.69,.2)
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,x=2.21*Math.sin(a),z=1.91*Math.cos(a)
        b(steel,x,.64,z,.24,1.28,.26)
        beam(blue,x,1.19,z,.68*x,2.17,.68*z,.16)
        if(i>=3&&i<=7)b(sky,x,1.91,z,1.46,.16,1.28,a)
      }
      gantry(.16,1.41,2.88)
    }else if(n==='建筑公司'){
      hall(0,-1.26,5.06,1.92,2.44,blue)
      for(const x of [-1.89,0,1.89]){
        c(yellow,x,.13,1.22,.88,.18)
        o(yellow,x,.56,1.22,.81,.59,.81)
        b(orange,x,.95,1.21,.19,.42,1.11)
      }
    }else if(n==='铁路施工队'){
      rail(1.44)
      gantry(-.16,-.14)
      for(const i of [-1,0,1])b(tan,0,.23,-1.11+i*.4,5.33,.45,.29)
      for(const i of pair)cone(i*2.53,-.35)
    }else if(n==='市政道路工地'){
      avenue(1.11);avenue(-.82)
      for(const x of [-2.36,-1.13,.1,1.33,2.56])cone(x,.12)
      motor(-.85,-.81,1.08,yellow)
      b(glass,-1.1,1.37,-.81,1.04,1.21,1.04)
      b(yellow,-1.1,2.02,-.81,1.36,.21,1.29)
      disc(.99,.77,-.81,.71,1.33,steel)
      for(const i of pair)b(orange,.42,.79,-.81+i*.69,1.42,.21,.13)
      b(tan,1.67,.24,1.31,2.57,.33,1.15)
    }else if(n==='光伏施工队'){
      for(let i=-1;i<=1;i++){
        const x=i*1.77
        b(steel,x,.72,-1.22,.2,1.44,.21)
        for(const j of pair)b(steel,x+j*.64,1.43,-1.22,.13,.11,2.33).rotation.x=.5
        b(steel,x,1.4,-1.22,1.6,.12,.14)
        if(i!==1)for(const j of pair)b(0x274f8c,x+j*.4,1.51,-1.22,.76,.13,2.23).rotation.x=.5
      }
      van(-1.23,1.53,.94,orange,white)
      for(let i=0;i<3;i++)b(i%2?steel:blue,1.48,.18+.26*i,1.49,2.09,.23,1.51)
    }else if(n==='港口施工队'){
      b(water,0,.06,0,6,.12,4.89)
      b(steel,0,.42,-1.22,5.84,.84,2.24)
      for(let i=-2;i<=2;i++)for(const z of [.56,1.88])c(cream,1.24*i,.69,z,.21,1.38,8)
      tower(1.74,-1.29)
    }else if(n==='管道施工队'){
      b(wood,0,.12,1.12,5.92,.23,1.89)
      for(let i=0;i<3;i++){
        const x=i*1.73-1.64,y=i===1?1.63:.72
        across(x,y,1.12,.55,1.56,steel)
        across(x+.79,y,1.12,.43,.04,ink)
      }
      gantry(.1,1.12,3.74)
      van(-.87,-1.18,.87,yellow,ink)
    }else if(code===49){
      const elevator=n==='电梯安装队',wiring=n==='电气安装队'
      frame(-1.29,-.18,2.42,3.36,elevator?4:wiring?2:3)
      if(elevator){
        for(const i of pair)b(ink,1.37+i*.94,1.91,0,.18,3.82,.2)
        b(orange,1.37,3.91,0,2.29,.22,.27)
        disc(1.37,3.91,0,.41,.54,yellow)
        for(const s of pair)b(ink,1.37+s*.41,3.12,0,.064,1.64,.071)
        b(blue,1.37,1.54,0,1.84,1.99,1.69)
        for(const s of pair)b(steel,1.37+s*.41,1.53,.87,.75,1.68,.12)
      }else if(wiring){
        hall(1.36,-1.22,1.96,1.42,2.19,teal)
        for(const x of [-1.48,1.09]){
          disc(x,.96,1.5,.74,1.01,x<0?red:ink)
          for(const s of pair)disc(x,.96,1.5+.54*s,.94,.14,tan)
          disc(x,.96,2.13,.22,.14,ink)
        }
      }else{
        for(let i=0;i<3;i++)c(i===0?orange:blue,.64+i*.72,1.34,-.67,.21,2.68,8)
        for(const x of [.47,1.37,2.27]){
          disc(x,.48,1.15,.43,1.98,sky)
          disc(x,.48,2.15,.33,.04,ink)
        }
      }
    }else if(code===50){
      const shop=n==='商铺装修队'
      hall(0,-1.08,4.86,2.11,2.53,shop?red:teal)
      if(shop)for(let i=-4;i<=4;i++)b(i%2?red:cream,i*.56,1.95,.47,.55,.15,1.14).rotation.x=.31
      else for(const x of [-1,1])b(tan,-1.51,.75,1.31+x*.41,2.32,.22,1)
      for(const s of pair)beam(tan,.86+s*.96,0,1.28,.86,2.27,1.29,.14)
      for(let i=0;i<4;i++)b(wood,.86,.4+i*.45,1.31,1.58-i*.36,.12,.26)
      for(const i of pair)tank(i*2.25,1.87,.38,.7,i===1?orange:blue,white)
    }else return false
    return true
  }
  function bullet(z,elevation,express,col){
    rail(z,elevation)
    const y=elevation+.44,x=express?-.72:0,w=express?4.1:5.47
    b(ink,x,y+.13,z,w,.26,1.04)
    b(white,x,y+.69,z,w,1.08,1.25)
    b(col,x,y+.39,z,w+.02,.16,1.27)
    b(glass,x,y+.83,z,w+.04,.44,1.29)
    for(let i=-2;i<=2;i++)b(white,x+w*i*.18,y+.83,z,.098,.58,1.31)
    if(express){
      o(white,1.28,y+.58,z,1.69,.64,.74)
      o(glass,1.61,y+.93,z,.71,.29,.54)
      b(col,1.42,y+.38,z,1.33,.147,1.24)
    }else{
      for(const s of pair)b(col,s*1.44,y+.67,z,.82,1.12,1.34)
      b(steel,0,y+1.3,z,3.24,.17,.8)
    }
  }
  if(code===53||n==='地铁运营公司'){
    if(n==='高铁运营方'||code===54){
      bullet(.58,1.09,code===53,code===53?blue:teal)
      for(let i=-1;i<=1;i++)b(steel,i*2.24,.57,.58,.5,1.14,1.06)
      if(code===54){
        hall(-.96,-1.42,3.34,1.44,2.49,teal)
        hall(1.58,-1.34,1.71,1.35,3.66,red)
      }else{
        for(const s of pair){
          b(asphalt,s*2.39,1.93,-.38,.11,3.86,.11)
          b(asphalt,s*2.39,3.84,.21,.11,.13,1.54)
        }
        b(ink,0,3.79,.79,5.94,.06,.07)
        tree(-1.06,-1.48,1.27);tree(1.48,-1.62,1.09)
      }
    }else if(n==='高铁站'){
      hall(0,-1.26,5.47,1.64,2.25,glass)
      for(const s of pair)b(white,s*1.39,2.64,-1.04,3.17,.21,2.59).rotation.z=s*.21
      for(let j=-1;j<=1;j++)b(steel,j*1.87,1.13,.3,.13,2.26,.13)
      disc(0,2.44,.27,.46,.17,blue);disc(0,2.44,.39,.36,.09,white)
      b(ink,0,2.56,.46,.055,.31,.063);b(ink,.117,2.44,.46,.27,.055,.069)
      bullet(1.54,0,true,blue)
    }else if(n==='铁路货运部'){
      rail(1.13)
      b(ink,0,.58,1.13,5.59,.29,1.1)
      container(-1.47,1.12,1.13,orange,2.54);container(1.36,1.12,1.13,teal,2.57)
      hall(-.86,-1.24,3.61,1.78,2.22,red)
      b(ink,2.1,1.26,-1.34,.17,2.52,.17)
      b(ink,2.1,2.49,-1.34,.67,1.22,.45)
      for(const s of pair)disc(2.1,2.49+s*.26,-1.1,.21,.13,s>0?red:green)
    }else{
      rail(1.38);gantry(0,.76)
      container(0,1.18,.76,orange)
      for(const s of pair)container(s*1.34,.43,-1.24,s<0?blue:teal)
      container(1.34,1.22,-1.24,yellow)
    }
  }else if(code===54){
    if(n==='冷链配送')return false
    if(n==='单车运营方'){
      b(steel,0,.15,0,5.7,.28,4.4)
      for(const [x,z,col] of [[-1.53,-1.03,orange],[1.35,-1.03,blue],[0,1.15,teal]]){
        for(const s of pair){
          disc(x+s*.89,.78,z,.53,.18,ink)
          disc(x+s*.89,.78,z,.38,.21,white)
          beam(col,x+.89*s,.81,z,x,1.72,z,.13)
          beam(col,x+.89*s,.81,z,x,.76,z,.14)
        }
        beam(col,x,.77,z,x-.16,1.82,z,.17)
        beam(ink,x+.89,.79,z,x+.68,2.01,z,.13)
        b(ink,x-.19,1.86,z,.55,.19,.31)
        b(col,x+.69,1.96,z,.15,.13,.92)
        b(white,x+.97,1.53,z,.41,.36,.54)
      }
    }else if(n==='出租车队'){
      for(const s of pair){
        avenue(s*1.08)
        for(const t of pair){
          const x=t*1.41,z=s*1.08
          motor(x,z,1,0xf9bd21,1.96,.1)
          b(glass,x-.15,1.08,z,1.21,.49,.94)
          b(yellow,x-.15,1.31,z,1.19,.15,.94)
          b(white,x-.15,1.49,z,.53,.23,.38)
        }
      }
    }else if(n==='公交公司'||n==='旅游车队'){
      const bus=n==='公交公司',col=bus?teal:orange
      avenue(1.14);motor(0,1.14,1.12,col,4.51,.11)
      b(white,0,1.52,1.14,5.05,1.04,1.15)
      b(glass,0,1.65,1.14,5.08,.72,1.19)
      b(col,0,2.14,1.14,5.09,.22,1.22)
      for(let i=-2;i<=2;i++)b(white,i*.93,1.64,1.14,.09,.83,1.23)
      if(bus){
        for(const i of pair)b(ink,i*1.48,1.25,1.79,.61,1.42,.14)
        hall(-.14,-1.23,4.89,1.79,2.68,teal)
      }else{
        for(const x of [-2,-.55,1.23,2.16])tree(x,-1.17,x<0?1.83:1.41)
        b(steel,0,2.34,1.13,2.41,.3,.79)
      }
    }else if(n==='干线车队'){
      avenue(.98);avenue(-.99)
      van(.09,.98,1.27,red,white,4.27);van(-.09,-.99,1.27,blue,steel,4.27)
    }else{
      hall(-.13,-1.24,5.21,1.66,2.48,blue)
      for(const s of pair)van(s*1.44,1.05,.87,orange,cream)
      for(const x of [-1.97,-.76,.45,1.66])b(ink,x,.76,-.36,.91,1.48,.13)
    }
  }else if(code===55){
    if(n==='货运港口')return false
    b(water,0,.11,0,5.99,.21,4.83)
    if(n==='目的港'){
      b(steel,0,.43,-.91,5.98,.86,2.86)
      gantry(-.24,-.28,3.78);container(-.24,1.84,-.28,red)
      for(const x of [-1.5,1.19])container(x,1.28,-1.67,blue)
      for(const x of pair)c(ink,2.4*x,.76,.83,.31,1.29,8)
      b(white,0,.37,1.63,4.03,.28,.94)
      b(orange,-1,.84,1.63,.99,.69,.67)
    }else{
      const ocean=n==='远洋船公司'
      b(ocean?red:teal,0,.52,.29,5.37,.73,2.28)
      b(ink,0,.94,.29,5.61,.36,2.31)
      b(cream,-1.91,1.71,.29,1.19,1.42,1.82)
      b(glass,-1.91,2.44,.29,1.43,.39,2.02)
      b(white,-1.91,2.69,.29,1.6,.17,2.13)
      c(red,-2.11,3.02,.29,.32,.58)
      for(const x of [-.32,1.55])for(const j of pair){
        container(x,1.53,.29+j*.52,j===1?orange:teal,1.76)
        if(ocean)container(x,2.33,.29+j*.52,x<0?blue:red,1.76)
      }
      if(!ocean){
        b(yellow,.66,2.08,-.65,.17,3.58,.19)
        b(yellow,1.39,3.68,-.65,2.09,.21,.24)
        b(ink,2.34,3.09,-.65,.064,1.21,.064)
      }
    }
  }else if(code===56){
    const freight=n==='航空货运公司',airport=n==='机场'
    avenue(.3)
    if(airport){
      hall(-.83,-1.65,3.61,1.28,1.87,teal)
      c(steel,1.88,1.53,-1.57,.39,3.06)
      c(glass,1.88,3.18,-1.57,.67,.75,8,.86)
      c(white,1.88,3.61,-1.57,.96,.21,8)
      c(red,1.88,3.99,-1.57,.059,.66)
    }else if(freight){
      container(-1.45,.4,-1.72,orange);container(1.44,.4,-1.72,teal)
      container(-1.45,1.19,-1.72,red)
    }
    const col=freight?orange:airport?red:blue
    const y=airport||freight?1.09:1.52
    const z=airport||freight?.76:0
    across(-.16,y,z,.52,4.21,white)
    o(white,1.89,y,z,.94,.59,.59)
    o(glass,2.22,y+.33,z,.37,.24,.49)
    b(col,-2.06,y+.67,z,.69,1.66,.17).rotation.z=.41
    for(const s of pair){
      b(white,-1.88,y+.17,z+s*.67,.55,.11,1.31,-s*.39)
      b(steel,-.14,y-.17,z+s*1.19,1.1,.14,2.46,-s*.41)
      across(.24,y-.43,z+s*1.11,.29,.95,col)
      across(.73,y-.43,z+s*1.11,.22,.056,ink)
      b(col,-.21,y,z+s*.48,3.61,.14,.12)
      if(!freight)for(let i=-3;i<=3;i++)b(glass,i*.41,y+.19,z+s*.46,.18,.17,.09)
    }
    for(const x of [-.23,1.69])disc(x,y*.32,z,.28,.64,ink)
  }else if(code===57){
    const oil=n==='原油管输站'
    pipe(.51,1.72,oil?ink:yellow);pipe(.61,.66,oil?orange:yellow)
    if(oil)for(const i of pair)tank(1.49*i,-1.17,1.14,2.16,orange)
    else{
      hall(-1.21,-1.31,2.77,1.88,1.71,blue)
      o(white,1.51,1.29,-1.27,1.22)
      for(const x of pair){
        c(steel,x*1.46,1.05,1.72,.16,1.32)
        c(red,x*1.46,1.64,1.72,.45,.12)
      }
    }
  }else if(code===58||code===59||code===60){
    const cold=n==='冷藏仓库',mail=code===60
    if(n==='联运公司'){
      rail(-1.01);gantry(0,-1.01)
      container(0,1.19,-1.01,blue)
      avenue(1.31);van(-.28,1.31,.95,orange,white,4.6)
    }else if(n==='货运代理'){
      hall(-1.27,-1.19,2.86,1.83,2.85,blue)
      for(let i=0;i<3;i++)container(1.46,.4+i*.79,-1.33,[red,teal,yellow][i])
      van(.48,1.29,.91,blue,cream)
    }else{
      const col=cold?blue:mail?orange:teal
      hall(0,-1.29,5.35,1.95,2.22,col)
      for(const x of [-1.63,0,1.63]){
        b(ink,x,.82,-.28,1.34,1.64,.13)
        b(col,x,1.72,-.02,1.4,.13,.68)
        if(cold){
          b(steel,x,2.53,-1.33,1.13,.57,1.21)
          c(ink,x,2.83,-1.33,.45,.11)
        }
      }
      if(mail||cold)van(-1.02,1.28,1,col,white)
      if(cold){
        b(blue,1.61,.89,1.18,1.87,1.78,1.41)
        for(let j=0;j<3;j++)b(white,1.61,.91,1.92,.139,1.47,.118).rotation.z=j*Math.PI/3
      }else for(const x of mail?[1.15,2.11]:[-2.32,-1.17,0,1.17,2.32]){
        b(tan,x,.62,1.32,.89,1.24,1.27)
        b(cream,x,.62,1.32,.19,1.27,1.29)
      }
    }
  }else return false
  return true
}
