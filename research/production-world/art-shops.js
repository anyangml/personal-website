// Wholesale yards and storefronts. Stock is shown in the unit handled at
// that address: bulk loads, pallets or individual items in an open showroom.
function shopScene(rec,k){
  if(!['51','52'].includes(rec.lot.code))return false
  const {box:b,cyl:c,ball:o,beam,tree}=k
  const name=rec.name,white=0xfff9df,cream=0xffdda0,steel=0x8daabc,silver=0xc0d5dc,glass=0x397ca1,ink=0x223d54,
    sky=0x79dbf9,aqua=0x20b7b3,blue=0x3864c4,teal=0x137065,lime=0x95d242,green=0x4da766,
    red=0xe94a3e,pink=0xff9a95,violet=0x9260bd,wood=0xb96e3e,sand=0xe4ab68,brown=0x653a29,
    yellow=0xffcb40,orange=0xfd8836,half=Math.PI/2
  const pair=[-1,1]
  const disc=(color,x,y,z,r,h)=>c(color,x,y,z,r,h).rotateX(half)
  function tire(x,y,z,r){
    disc(0x243746,x,y,z,r,.4)
    disc(silver,x,y,z+.21,r*.62,.05)
    disc(ink,x,y,z+.25,r*.25,.04)
  }
  function canopy(x,z,w,h,tint,style=0){
    for(const d of pair)b(ink,x+d*(w/2-.15),h/2,z-.36,.13,h,.13)
    if(style===1){
      for(const d of pair)b(tint,x+d*w/4,h,z,w*.54,.16,2.04).rotation.z=-d*.34
    }else{
      const n=style===2?1:9
      for(let i=0;i<n;i++)b(i%2?white:tint,x+w*((i+.5)/n-.5),h,z,w/n+.005,.155,2).rotation.x=.18
    }
  }
  function hall(x,w,h,tint,type=0){
    b(type===1?cream:white,x,h/2,-1.32,w,h,2.25)
    b(ink,x,.8,-.17,w*.78,1.6,.09)
    b(steel,x,1.34,-.095,w*.76,.47,.08)
    for(const i of pair)b(tint,x+w*i*.44,h/2,-.12,.16,h,.16)
    if(type===1){
      canopy(x,-1.32,w+.18,h+.2,tint,1)
      b(cream,x,h,-1.32,w*.51,.49,1.92)
    }else{
      b(tint,x,h,-1.32,w+.2,.21,2.44)
      if(type===2)for(const d of pair)b(glass,x+d*w*.22,h+.13,-1.25,w*.36,.11,1.78)
    }
    b(sand,x,.18,.19,w+.22,.36,.92)
  }
  function pallet(x,z,tint,h=2,strap=white){
    b(wood,x,.12,z,1.42,.24,1.11)
    for(let i=0;i<h;i++)b(tint,x,.426+i*.396,z,1.31,.373,1)
    for(const d of pair)b(strap,x+.4*d,.23+h*.2,z,.08,h*.4+.056,1.025)
  }
  function sacks(x,z,color,n=3){
    for(let i=0;i<n;i++)b(color,x,.22+i*.44,z,1.65,.419,.9,i%2?.095:-.09)
    b(cream,x,.22*n,z,.24,.45*n,.99)
  }
  function van(x,z,tint){
    b(ink,x,.35,z,1.35,.23,2.48)
    b(tint,x,.9,z+.81,1.45,.92,.93)
    b(glass,x,1.1,z+1.29,1.26,.38,.06)
    b(white,x,1.45,z+.81,1.5,.12,.98)
    b(white,x,1.02,z-.52,1.46,1.34,1.67)
    b(tint,x,1.02,z-.52,1.48,.38,1.69)
    for(const d of pair){
      b(yellow,x+d*.5,.63,z+1.29,.22,.15,.08)
      for(const a of pair)c(ink,x+d*.69,.29,z+a*.76,.29,.19,8).rotation.z=half
    }
  }
  function grainBin(x,z,r,h,tint){
    c(silver,x,h/2,z,r,h)
    c(tint,x,h+.24,z,r+.07,.55,12,.075)
    for(const a of [.25,.84])c(tint,x,h*a,z,r+.025,.13)
    for(const a of [-.1,.1])b(steel,x+a,h/2,z+r,.048,h,.055)
  }
  function stand(x,z,w,h,tint){
    b(tint,x,h/2,z,w,h,1.07)
    b(white,x,h,z,w+.08,.12,1.14)
    b(ink,x,.08,z,w-.1,.16,.99)
  }
  function bottle(x,y,z,tint,s=1){
    c(tint,x,y+.42*s,z,.255*s,.84*s,8)
    c(white,x,y+.41*s,z,.269*s,.26*s,8)
    c(tint,x,y+.915*s,z,.255*s,.15*s,8,.12*s)
    c(tint,x,y+1.08*s,z,.116*s,.23*s,8)
    c(yellow,x,y+1.21*s,z,.134*s,.073*s,8)
  }
  function paw(x,y,z,r,color){
    o(color,x,y,z,r*.68,r*.45,.1)
    for(const d of pair){
      o(color,x+d*.7*r,y+.44*r,z,r*.215,r*.26,.1)
      o(color,x+d*.285*r,y+.81*r,z,r*.23,r*.29,.1)
    }
  }
  function screen(x,y,z,w,h,tint){
    b(ink,x,y,z,w,h,.19)
    b(tint,x,y,z+.106,w*.88,h*.84,.04)
    b(sky,x,y+h*.23,z+.137,w*.75,h*.16,.02)
    for(let i=0;i<3;i++)b([white,yellow,aqua][i],x+w*(i-1)*.28,y-h*.12,z+.137,w*.19,h*.31,.02)
  }
  function bookStack(x,z,h=4){
    for(let i=0;i<h;i++){
      const w=i%2?1.23:1.4
      b([aqua,orange,blue,pink][i],x,.145+i*.305,z,w,.3,1.24)
      b(white,x+.04,.145+i*.305,z+.616,w-.13,.17,.036)
    }
  }
  function bike(x,z,motor){
    for(const d of pair){
      disc(ink,x+d*1.14,.59,z,.61,.22)
      disc(silver,x+d*1.14,.59,z+.01,.483,.25)
      disc(white,x+d*1.14,.59,z+.02,.413,.26)
      disc(ink,x+d*1.14,.59,z+.04,.116,.28)
    }
    const frame=(x1,y1,x2,y2)=>beam(motor?aqua:red,x+x1,y1,z+.2,x+x2,y2,z+.2,.114)
    frame(-1.14,.59,-.28,1.4);frame(-1.14,.59,0,.54);frame(-.28,1.4,0,.54)
    frame(0,.54,.938,motor?.71:1.32);frame(1.14,.58,.77,1.72)
    if(motor){
      b(ink,x-.12,.95,z,.58,.69,.34)
      b(yellow,x-.12,.95,z+.22,.26,.35,.126)
      b(ink,x-1.14,1.34,z,.99,.08,.53)
    }else frame(-.28,1.4,.91,1.32)
    b(ink,x-.29,1.46,z,.62,.143,.46)
    b(ink,x+.77,1.72,z,.17,.16,.79)
  }
  if(rec.lot.code==='51'){
    switch(name){
      case '果蔬批发站':
        canopy(0,-1.16,5.85,2.72,green)
        for(let i=0;i<3;i++){
          const x=1.79*(i-1)
          b(wood,x,.485,-.6,1.75,.97,1.12)
          b(sand,x,.95,-.6,1.77,.13,1.16)
          for(let j=0;j<5;j++)o([lime,red,violet][i],x+((j%3)-1)*.49+(j>2?.25:0),1.11,j>2?-.36:-.86,.29)
        }
        pallet(-1.45,1.56,orange,1);pallet(1.35,1.56,green)
        break
      case '饲料批发仓':
        hall(.89,3.23,2.18,green);grainBin(-1.87,-1.05,.9,3.12,lime)
        sacks(-1.38,1.24,sand);sacks(.36,1.33,green,2);sacks(2.05,1.5,sand,4)
        break
      case '种子商':
        canopy(0,-1.38,5.1,2.1,aqua,1)
        for(const x of [-1.56,0,1.56]){
          b(brown,x,.4,-.37,1.4,.8,1.1)
          b(sand,x,.68,-.37,1.47,.2,1.18)
          for(let j=0;j<3;j++)for(const d of pair)o(d>0?lime:green,x-.51+j*.51+d*.095,1,-.28,.13,.29,.17).rotation.z=-d*.67
        }
        for(let i=0;i<3;i++)pallet((i-1)*1.56,1.44,[cream,yellow,green][i],1)
        break
      case '酒饮批发商':
        hall(-.89,3.32,2.14,red,1);van(1.92,.25,red)
        b(wood,-1,.36,1.45,3.66,.72,1.02)
        for(let i=0;i<5;i++)bottle(i*.676-2.35,.72,1.45,[green,brown,orange,green,brown][i],1.12)
        break
      case '粮油批发商':
        hall(0,4.83,2.22,yellow,2)
        sacks(-1.6,1.32,white);sacks(.07,1.5,cream,2)
        for(const d of pair)bottle(1.83+d*.432,0,1.38,yellow,1.56)
        break
      case '水产批发商':
        canopy(0,-1.9,5.52,2.34,blue)
        for(const d of pair){
          const x=d*1.33
          b(blue,x,.55,.26,2.48,1.1,2.93)
          b(white,x,1.05,.26,2.54,.14,3.02)
          b(sky,x,1.136,.26,2.29,.07,2.74)
          if(d<0){
            // A shallow oyster basket alongside the live-fish tank.
            b(teal,x,1.23,.27,2.03,.19,2.57)
            for(const side of pair){
              b(wood,x+side*.99,1.41,.27,.09,.31,2.61)
              b(sand,x,1.41,.27+side*1.25,2.09,.31,.12)
            }
            for(let i=0;i<6;i++){
              const u=x+(i%2-.5)*.91,z=-.52+Math.floor(i/2)*.78
              o(ink,u,1.42,z,.42,.24,.43).rotation.y=.4*i
              o(white,u,1.59,z,.34,.13,.39)
              o(sand,u+.03,1.69,z+.03,.165,.09,.21)
            }
            continue
          }
          for(const j of pair){
            const z=.27+j*.615
            o(j>0?steel:teal,x-.08,1.166,z,.74,.19,.333)
            c(j>0?steel:teal,x+.728,1.2,z,.283,.47,4,0).rotation.z=half
            o(ink,x-.53,1.323,z,.08)
          }
        }
        break
      case '油品批发商':
        for(let i=0;i<3;i++){
          const x=1.88*(i-1),h=i===0?2.2:3
          c(white,x,h/2,-1,.84,h)
          c(red,x,h*.75,-1,.858,.31);c(steel,x,h,-1,.856,.18)
          c(ink,x,h+.17,-1,.22,.23)
          b(red,x,.6,.04,.16,1.12,.16)
        }
        b(red,0,.27,.27,4.44,.2,.59)
        for(let i=0;i<5;i++){
          c(i%2?blue:red,i-2,.566,1.66,.42,1.13,10)
          c(white,i-2,.61,1.66,.432,.225,10)
        }
        break
      case '矿料商':
        for(let i=0;i<3;i++){
          const x=(i-1)*1.91
          c([sand,cream,silver][i],x,.425+i*.19,-.99,.988,.85+i*.38,7,.39)
          b(steel,x,.4,-2.2,1.86,.8,.15)
          b(steel,x-.954,.4,-.85,.12,.8,2.68)
        }
        b(steel,2.85,.4,-.85,.12,.8,2.68)
        b(yellow,.4,.74,1.6,2.78,.83,1.21)
        b(glass,.93,1.57,1.6,1.03,.94,1.16)
        b(yellow,.93,2.08,1.6,1.24,.15,1.27)
        beam(yellow,-.52,1.22,1.75,-1.51,.41,1.75,.24)
        b(ink,-1.81,.61,1.64,1.12,.91,1.52).rotation.z=.32
        for(const d of pair)tire(.43+d*.87,.534,2.13,.54)
        break
      case '回收站':
        for(let j=0;j<3;j++)pallet(-1.8+j*1.66,-1,[steel,green,blue][j],3+j)
        b(orange,0,.38,1.13,4.18,.76,1.52)
        for(let i=0;i<6;i++)b([steel,white,teal][i%3],i*.57-1.44,.94,1.18,.46,.65,1.2,i*.45)
        for(const d of pair)b(ink,d*2.51,1.66,-.18,.2,3.32,.23)
        b(yellow,0,3.22,-.18,5.4,.37,.43)
        b(steel,.34,2.79,-.18,.09,.85,.09)
        c(red,.34,2.25,-.18,.44,.31)
        break
      case '生豆批发商':case '咖啡豆批发商':{
        const raw=name==='生豆批发商'
        hall(raw?-.83:.84,3.55,2.41,raw?teal:brown,raw?1:2)
        sacks(raw?1.9:-1.9,-1.17,sand,4)
        for(let i=0;i<3;i++){
          const x=(i-1)*1.7
          c(wood,x,.56,1.35,.56,1.12,8,.74)
          c(sand,x,1.11,1.35,.77,.19,8)
          for(let j=0;j<5;j++)o(raw?(j%2?lime:green):(j%2?wood:brown),x+Math.cos(j*1.25)*.41,1.24,1.35+Math.sin(j*1.25)*.41,.22,.136,.28).rotation.y=j*.8
        }
        break
      }
      case '粮食批发商':
        for(let i=0;i<3;i++)grainBin(1.82*(i-1),-1.23,.83,2.55+(i===1?.65:0),orange)
        b(steel,0,3.74,-1.23,4.51,.16,.31)
        for(const x of [-1.82,1.82])b(steel,x,3.35,-1.23,.1,.81,.11)
        sacks(0,1.37,cream,3);sacks(-1.83,1.33,yellow,4);sacks(1.83,1.33,cream,1)
        break
      case '建材批发商':
        canopy(-.73,-1.29,3.7,2.18,red,2)
        sacks(-.92,-.83,silver,4);sacks(-.95,.39,silver)
        for(let i=0;i<6;i++)c(steel,1.91+(i%3-1)*.56,.29+Math.floor(i/3)*.575,-.3,.27,3.54,8).rotation.x=half
        for(let i=0;i<8;i++)b(i%2?wood:orange,(i%4)*.817-2,.16+.33*Math.floor(i/4),1.9,.796,.31,.72)
        break
      case '软件经销商':
        hall(0,5.08,2.61,blue,2)
        screen(-.74,1.9,.45,3.5,2.34,blue)
        b(ink,-.74,.55,.45,.38,1.03,.56)
        b(steel,-.74,.08,.45,1.59,.15,.69)
        for(let i=0;i<3;i++)b(white,-.7,.125,1.25+i*.29,2.52,.18,.23)
        for(let i=0;i<3;i++)b([teal,violet,yellow][i],1.45+i*.3,.92,.93,.25,1.84,1.24)
        break
      default:{
        const layout={
          文具批发商:[blue,-.78,2],食品原料商:[sand,.86,1],调味品商:[red,-.74,0],
          洗漱用品商:[aqua,.8,2],图书批发商:[violet,.79,1],医疗用品商:[aqua,-.77,0],
          汽配批发商:[orange,.83,0],宠物批发商:[red,.69,2],宠物用品商:[violet,-.76,1]
        }[name]
        if(!layout)return false
        const [t,x,type]=layout
        hall(x,3.41,2.34,t,type)
        if(name==='医疗用品商'||name==='图书批发商'||name==='食品原料商')van(-2.41*x,.064,t)
        else pallet(-2.42*x,-1,t,type+3)
        if(name==='文具批发商'){
          bookStack(-1.94,1.38);bookStack(-.42,1.38,3)
          for(let i=0;i<3;i++){
            b([red,blue,yellow][i],.72+i*.435,1,1.34,.36,2,.37)
            c(cream,.72+i*.435,2.22,1.34,.246,.47,4,.01)
          }
        }else if(name==='图书批发商'){
          bookStack(.2,1.38);bookStack(1.92,1.46,3)
          for(let i=0;i<6;i++)b([teal,blue,orange][i%3],.037+i*.31,1.16,.19,.277,1.6,.8)
        }else if(name==='调味品商'){
          for(let i=0;i<5;i++){
            c(white,i-2,.66,1.43,.391,1.32,10)
            c(i%2?red:yellow,i-2,1.36,1.43,.418,.21,10)
            b(sky,i-2,.71,1.836,.41,.36,.05)
          }
        }else if(name==='汽配批发商'){
          for(let i=0;i<3;i++)tire(i*1.61-1.62,.76,1.49,.76)
          b(red,0,.24,1.79,5,.24,.13)
        }else if(name==='医疗用品商'){
          pallet(-1.84,1.44,white,2);pallet(-.18,1.44,sky,2)
          for(const d of [0,1])b(red,x,2.13,-.073,d?1.08:.32,d?.32:1.08,.18)
        }else if(name==='洗漱用品商'){
          pallet(-1.69,1.32,sky,2)
          for(let i=0;i<4;i++){
            const a=.627*i-.22
            b(i%2?red:aqua,a,.82,1.26,.21,1.64,.31)
            b(white,a,1.8,1.26,.28,.62,.41)
            b(aqua,a,1.8,1.58,.25,.57,.22)
          }
        }else if(name==='食品原料商'){
          for(let i=0;i<6;i++)b(i%2?yellow:cream,.08+i%3*.91,.19+Math.floor(i/3)*.39,1.45,.88,.38,1.28)
          pallet(.34,-.14,cream,2)
        }else{
          const catFood=name==='宠物批发商'
          for(let i=0;i<3;i++)if(catFood)pallet((i-1)*1.57,1.45,[orange,cream,yellow][i],2)
          else sacks((i-1)*1.72,1.4,i%2?violet:cream,3-i)
          b(white,x,2.13,.045,1.48,1.42,.23);paw(x,1.932,.204,.71,t)
        }
      }
    }
    return true
  }
  // Retail. Keep the supermarket, corner shop and existing specialty models.
  const facade={
    自行车店:[red,2],两轮车店:[aqua,0],餐具店:[orange,1],日化用品店:[aqua,3],日杂店:[green,2],
    汽配店:[red,3],箱包店:[blue,0],文具店:[yellow,1],鞋店:[wood,2],影音门店:[violet,3],
    家纺店:[pink,0],茶叶店:[teal,1],针织品店:[violet,0],电脑专卖店:[blue,3],数码店:[ink,2],
    鲜肉店:[red,0],家具店:[sand,1],粮油店:[yellow,2],瓷砖店:[aqua,1],百货商店:[red,4],
    鲜蛋店:[orange,2],地板门店:[wood,3],宠物店:[orange,0],眼镜店:[teal,3]
  }[name]
  if(name==='公共充电站'){
    canopy(0,-1.13,5.7,2.79,aqua,2)
    for(const d of pair){
      const x=1.33*d
      b(white,x,1,-.91,.96,2,.66)
      b(green,x,1.99,-.91,1,.196,.71)
      b(ink,x,1.27,-.571,.61,.67,.063)
      b(lime,x,1.29,-.506,.31,.39,.056)
      beam(ink,x+.46,1.35,-.94,x+.74,.82,-.74,.091)
      beam(ink,x+.74,.82,-.74,x+.68,.28,-.5,.091)
      for(const j of pair)b(white,x+j*1.04,.022,1.23,.062,.046,2.94)
    }
    b(blue,-1.33,.517,1.27,1.61,.643,2.93)
    b(glass,-1.33,.956,1.14,1.38,.561,1.42)
    b(sky,-1.33,1.22,1.14,1.42,.122,1.29)
    for(const d of pair){
      b(yellow,-1.33+d*.523,.661,2.742,.393,.164,.07)
      for(const j of pair)c(ink,-1.33+d*.815,.32,1.28+j*.894,.32,.15,8).rotation.z=half
    }
    b(lime,1.33,.042,1.21,1.01,.08,1.82)
    for(const j of pair)b(white,1.33+j*.22,.057,.19,.142,.087,.54)
    return true
  }
  if(!facade)return false
  const [t,style]=facade
  const h=[2.58,2.46,2.63,3.1,3.47][style]
  b(style===1?cream:white,0,h/2,-1.22,5.32,h,2.25)
  b(style===1?brown:ink,0,1.18,-.057,4.94,2.18,.154)
  for(let i=0;i<3;i++)b(style===1?wood:glass,(i-1)*1.58,1.19,.022,1.481,2.048,.068)
  b(white,0,.843,.091,.084,1.56,.06)
  if(style===0){
    b(t,0,h,-1.24,5.55,.25,2.46)
    canopy(0,.11,5.64,h-.3,t)
  }else if(style===1){
    canopy(0,-1.2,5.76,h+.18,t,1)
    b(cream,0,h,-1.2,3.11,.75,1.91)
    for(const d of pair)b(t,2.49*d,1.146,.031,.22,2.32,.32)
  }else if(style===2){
    for(const d of pair)b(t,2.49*d,h/2,-.088,.4,h,.654)
    b(t,0,h,-.92,5.71,.27,3.09)
    b(white,0,h+.22,-1.23,4.43,.23,1.96)
    tree(2.44,.514,.62)
  }else{
    b(t,0,h/2,-.27,5.55,h,.298)
    b(t,0,h,-1.04,5.59,.21,2.87)
    b(t,0,h-.48,.045,5.365,.94,.42)
    b(style===4?yellow:sky,0,h-.93,.221,5.56,.105,.31)
    if(style===4)for(let i=0;i<6;i++)b(cream,.841*i-2.1,3.01,.264,.656,.6,.09)
  }
  switch(name){
    case '自行车店':case '两轮车店':
      bike(-.36,1.51,name==='两轮车店');stand(2.16,1.37,.82,.62,t)
      o(yellow,2.15,.85,1.36,.408,.286,.426)
      break
    case '餐具店':
      for(let i=0;i<3;i++){
        const x=(i-1)*1.71,h=i===1?1.42:.75
        stand(x,1.37,1.56,h,wood)
        c(i===1?blue:white,x-.1,h+.57,1.37,.451,1,12,.53)
        c(i===1?white:wood,x-.1,h+1.083,1.37,.441,.048)
        for(const d of pair)b(orange,x+.49,h+.64+d*.23,1.37,.4,.118,.138)
        b(orange,x+.68,h+.64,1.37,.12,.57,.14)
      }
      break
    case '日化用品店':
      stand(0,1.42,4.46,.82,t)
      for(let i=0;i<3;i++){
        const x=(i-1)*1.37
        b([blue,aqua,pink][i],x,1.83,1.42,.87,1.41,.45)
        b(white,x,1.04,1.42,.51,.324,.42)
        b(white,x,2.07,1.66,.89,.4,.05)
        b(white,x,2.59,1.42,.95,.11,.43)
      }
      break
    case '日杂店':
      for(const d of pair){
        const x=d*1.12
        c(d<0?orange:teal,x,.452,1.75,.471,.91,10,.606)
        c(cream,x,.93,1.75,.619,.109,10)
        beam(wood,x,.21,1.72,x+d*.4,2.046,1.26,.127)
        b(yellow,x+d*.4,2.12,1.26,.396,.16,1.06)
        for(let i=0;i<4;i++)b(white,x+d*.4,2.32,.87+i*.245,.32,.32,.16)
      }
      break
    case '汽配店':case '眼镜店':{
      const specs=name==='眼镜店'
      stand(0,1.36,4.9,.52,t)
      for(const d of pair){
        if(specs){
          disc(brown,d*1.01,1.49,1.47,.858,.251);disc(ink,d*1.01,1.49,1.554,.72,.263)
          b(sky,d*1.01-.29,1.67,1.692,.121,.713,.045).rotation.z=-.57
          beam(wood,d*1.83,1.66,1.465,d*2.11,1.47,.21,.12)
        }else tire(d*1.41,1.48,1.41,.937)
      }
      if(specs)b(wood,0,1.626,1.477,.54,.14,.18)
      else for(let i=0;i<3;i++)c(ink,0,.23+.433*i,2.127,.677,.39)
      break
    }
    case '箱包店':case '文具店':{
      const pen=name==='文具店'
      for(let i=0;i<3;i++){
        const x=(i-1)*1.55,h=i===1?1.77:1.27,color=[yellow,red,aqua][i]
        if(pen){
          bookStack(x,1.45,2)
          c(color,x,1+h*.34,1.42,.366,h*.72,6)
          c(cream,x,1.21+h*.695,1.42,.363,.418,6,.073)
          c(ink,x,1.47+h*.695,1.42,.078,.14,6,.005)
        }else{
          for(const d of pair){
            c(ink,x+d*.423,.151,1.43,.148,.156,8).rotation.x=half
            b(ink,x+d*.233,h+.464,1.43,.083,.567,.095)
          }
          b(ink,x,h+.78,1.43,.581,.128,.134)
          b(color,x,.23+h/2,1.43,1.19,h,.94)
          b(white,x,.23+h/2,1.43,.15,h+.023,.969)
        }
      }
      break
    }
    case '鞋店':case '针织品店':{
      const sock=name==='针织品店'
      for(const d of pair){
        const x=d*1.2,h=d<0?.72:1.1,color=sock?(d<0?yellow:pink):brown
        stand(x,1.48,2.11,h,t)
        b(color,x-.292,h+(sock?.74:.4),1.45,.864,sock?1.32:.64,.73)
        o(color,x+.242,h+.35,1.45,.71,.33,.41)
        b(white,x+(sock?-.29:.08),h+(sock?1.4:.151),1.45,sock?.943:1.73,.164,.79)
        if(!sock)for(const a of pair)b(cream,x+.064+a*.071,h+.666,1.45,.07,.08,.671)
      }
      break
    }
    case '影音门店':case '电脑专卖店':
      if(name==='影音门店'){
        stand(0,1.32,3.77,.48,t)
        b(ink,0,.78,1.31,.32,.5,.33)
        screen(0,1.81,1.33,3.64,1.96,blue)
        for(const d of pair){
          b(ink,2.35*d,.834,1.58,.68,1.667,.76)
          for(const a of pair)disc(silver,2.35*d,.834+a*.394,1.983,.238,.084)
        }
      }else{
        stand(0,1.46,4.94,.84,silver)
        for(const d of pair){
          screen(d*1.2,1.55,1,1.78,1.26,d<0?blue:aqua)
          b(silver,d*1.2,.938,1.54,1.82,.123,1.13)
          b(ink,d*1.2,1.017,1.45,1.62,.06,.72)
          b(steel,d*1.2,1.052,1.85,.46,.058,.216)
        }
      }
      break
    case '数码店':
      for(const d of pair){
        const x=d*1.07
        stand(x,1.24,1.74,.29,ink)
        b(d<0?red:blue,x,1.56,1.334,.94,2.39,.42)
        b(silver,x,1.56,1.536,1.32,1.46,.29)
        b(ink,x,1.56,1.693,1.14,1.27,.085)
        beam(white,x,1.56,1.758,x-.331,1.781,1.758,.077)
        beam(orange,x,1.56,1.758,x+.188,1.986,1.758,.062)
      }
      break
    case '家纺店':
      stand(0,1.35,4.73,.66,wood)
      for(let i=0;i<4;i++){
        const x=(i-1.5)*1.03,h=i%2?1.49:1.96
        c([pink,white,sky,violet][i],x,.72+h*.5,1.34,.45,h)
        c(white,x,.72+h*.5,1.34,.461,.34)
        c(wood,x,.72+h,1.34,.166,.05)
      }
      break
    case '茶叶店':
      stand(-.24,1.37,3.33,.619,wood)
      o(teal,-.27,1.34,1.34,1.01,.735,.741)
      c(green,-.27,2,1.34,.46,.137);o(yellow,-.27,2.16,1.34,.142)
      beam(teal,.33,1.26,1.33,1.25,1.98,1.33,.326)
      for(const d of pair)b(teal,-1.22,1.42+d*.33,1.33,.87,.22,.252)
      b(teal,-1.624,1.42,1.33,.24,.82,.26)
      tree(2.17,1.23,1.1)
      break
    case '鲜肉店':case '鲜蛋店':{
      const eggs=name==='鲜蛋店'
      stand(0,1.44,4.98,.76,t)
      for(let i=0;i<3;i++){
        const x=(i-1)*1.53
        if(eggs){
          b(wood,x,.927,1.45,1.47,.26,1.057)
          for(let j=0;j<6;j++)o(i===1?cream:white,x+(j%3-1)*.455,1.189,j<3?1.22:1.69,.207,.28,.207)
        }else{
          b(cream,x,.877,1.39,1.42,.16,1.07)
          o(pink,x,1.119,1.4,.645,.247,.464)
          o(red,x,1.22,1.4,.564,.21,.398);o(white,x-.186,1.36,1.488,.158,.083,.145)
        }
      }
      break
    }
    case '家具店':
      b(wood,0,1.074,1.09,3.89,.271,1.73)
      for(const d of pair)for(const a of pair)b(brown,d*1.69,.51,1.09+a*.658,.211,1.02,.178)
      for(let i=0;i<2;i++)b(sand,-1.21,.6+i*.22,.995,1.12,.184,1.45)
      b(teal,.837,.48,2.26,1.11,.97,.812)
      b(aqua,.837,1.16,2.681,1.13,1.41,.246)
      break
    case '粮油店':
      sacks(-1.39,1.53,white,4);sacks(.18,1.4,sand,2)
      bottle(1.64,0,1.57,yellow,1.49)
      break
    case '瓷砖店':case '地板门店':{
      const tile=name==='瓷砖店'
      for(let i=0;i<4;i++){
        const x=(i-1.5)*1.22
        if(tile)for(const d of pair)for(const a of pair)b([aqua,cream,sky,white][(i+(a===1?1:0)+(d===1?1:0))%4],x+a*.288,1+d*.441,1.18,.554,.861,.23)
        else for(const d of pair)b([brown,wood,sand,cream][i],x+d*.278,1.42-i*.205,1.1,.532,2.84-i*.41,.215)
        b(ink,x,.083,1.31,1.21,.16,.885)
      }
      break
    }
    case '百货商店':
      stand(0,1.4,4.47,.51,wood)
      for(let i=0;i<3;i++){
        const x=(i-1)*1.383,h=i===1?1.45:1
        c(ink,x,.638,1.436,.4,.13)
        c(wood,x,.657+h*.5,1.436,.068,h)
        c([orange,yellow,aqua][i],x,.647+h,1.436,.69,.68,10,.31)
      }
      break
    case '宠物店':
      b(white,0,1.544,.144,1.9,1.45,.142)
      paw(0,1.318,.249,.77,orange)
      for(const d of pair){
        const x=1.285*d,color=d<0?sand:steel
        o(color,x,.559,1.54,.54,.601,.54)
        o(color,x,1.213,1.57,.642,.52,.581)
        for(const a of pair){
          c(color,x+a*.361,1.729,1.48,.226,.586,4,.02)
          o(ink,x+a*.211,1.294,2.102,.076)
        }
        o(pink,x,1.15,2.15,.078)
        beam(color,x+d*.345,.323,1.527,x+d*.955,.736,1.417,.18)
      }
      break
  }
  return true
}
