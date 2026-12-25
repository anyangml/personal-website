// Street fronts and open rooms seen from the elevated city camera.
function serviceScene(rec,{box:b,cyl:c,ball,beam,tree}){
  const n=rec.name
  const white=0xfffbec,ivory=0xffdea9,ink=0x173951,blue=0x317ade,glass=0x7acfe1,
    mint=0x69cfad,teal=0x17887f,red=0xe55e3e,gold=0xffbd3c,metal=0x7398a8,
    wood=0xb2713c,pink=0xf18095,purple=0x7461c9,green=0x73b83a
  function screen(x,y,z,w,h,col=blue){
    b(ink,x,y,z,w,h,.21)
    b(col,x,y,z+.121,w*.91,h*.84,.053)
    b(metal,x,y-h*.61,z,.18,h*.3,.21)
    b(ink,x,y-h*.78,z,.64,.09,.3)
  }
  function seat(x,z,col){
    b(col,x,.48,z,.83,.82,.73)
    b(col,x,.98,z+.28,.83,.64,.2)
    b(ink,x,.12,z,.87,.11,.79)
  }
  function car(x,z,col){
    b(col,x,.45,z,1.07,.55,1.89)
    b(ink,x,.88,z-.11,1,.4,1.14)
    b(col,x,1.11,z-.11,1.02,.13,.91)
    for(const s of [-1,1]){
      b(white,x+.32*s,.46,z+.96,.23,.14,.05)
      for(const a of [-1,1])c(ink,x+.52*s,.28,z+.56*a,.26,.18,8).rotation.z=1.571
    }
  }
  function block(x,z,col,w,d,h,levels=1){
    b(white,x,h/2,z,w,h,d)
    for(let i=0;i<levels;i++){
      const y=h*(i+.54)/levels
      b(ink,x,y,z,w+.047,h*.53/levels,d+.04)
      b(glass,x,y+.14*h/levels,z+d/2+.04,w-.17,.082,.06)
    }
    for(const s of [-1,0,1])b(col,x+s*w*.47,h/2,z+d/2+.05,.13,h,.15)
    b(col,x,h+.09,z,w+.24,.21,d+.22)
    b(white,x,h+.21,z,w-.32,.06,d-.28)
  }
  function street(col,roof=false){
    block(0,-1.17,col,5.05,1.7,1.48)
    for(let i=-4;i<=4;i++)b((i+4)%2?white:col,i*.574,1.46,.08,.579,.17,.97).rotation.x=.28
    if(roof){
      for(const j of [-1,1])b(col,0,1.96,-1.2+j*.53,5.5,.15,1.19).rotation.x=j*.42
    }
    tree(-2.63,1.31,.71)
  }
  function table(x,z,col){
    c(ink,x,.39,z,.24,.79)
    c(col,x,.83,z,1.15,.18,16)
  }
  function mast(x,z,col){
    for(const j of [-1,1]){
      beam(metal,x+.62*j,.03,z,x,3.55,z,.15)
      for(const h of [1.03,1.91,2.73])beam(col,x+j*(3.88-h)*.18,h-.7,z,x-j*(3.5-h)*.15,h,z,.089)
      b(white,x+.24*j,3.22,z,.24,.99,.31)
    }
    ball(red,x,3.97,z,.19)
  }
  function desk(x,z,w=2.1,col=ivory){
    b(col,x,.83,z,w,.19,.91)
    for(const s of [-1,1])b(wood,x+s*(w/2-.17),.38,z,.21,.8,.81)
  }
  function racks(x,z,num,col){
    for(let j=0;j<num;j++){
      const u=x+j*.86
      b(ink,u,1.1,z,.77,2.2,1.29)
      for(let i=0;i<4;i++){
        b(metal,u,.32+i*.48,z+.66,.68,.21,.07)
        b(i===2?gold:col,u-.18,.32+i*.48,z+.71,.17,.09,.06)
      }
    }
  }
  function cafeCup(x,z,col){
    c(col,x,1.27,z,.43,.74,14,.57)
    c(wood,x,1.66,z,.48,.03)
    c(col,x+.58,1.31,z,.19,.13,10).rotation.x=1.57
  }
  function tent(x,z,col){
    c(white,x,1,z,.063,2)
    c(col,x,2.06,z,.99,.54,8,.13)
    c(white,x,2.36,z,.19,.11)
  }
  if(n==='乡村民宿'){
    block(-.84,-.51,wood,3.01,2.4,1.68)
    for(const j of [-1,1])b(red,-.84,2.11,-.5+j*.72,3.48,.18,1.69).rotation.x=j*.49
    b(ink,-1.62,2.39,-.86,.49,1.17,.49)
    tree(1.55,-1.41,1.52);tree(2.36,-.32,.88)
    tent(1.09,1.31,gold);seat(-1.24,1.48,teal)
  }else if(n==='披萨餐厅'){
    street(red,true)
    b(wood,-1.24,.74,1.24,1.89,1.48,1.52)
    ball(red,-1.24,1.47,1.24,1.07,.88,.91)
    b(ink,-1.24,1.19,2.02,1.26,.74,.14)
    for(let i=0;i<4;i++)ball(i%2?red:gold,-1.67+i*.27,1,2.14,.155,.29,.14)
    table(1.26,1.26,white)
    c(0xe99935,1.26,1.01,1.26,.96,.17)
    c(0xffde78,1.26,1.12,1.26,.84,.09)
    for(let i=0;i<7;i++)c(red,1.26+.59*Math.cos(i),1.18,1.26+.59*Math.sin(i),.14,.04,8)
  }else if(n==='火锅店'){
    street(0xb73532)
    table(0,1.31,wood)
    c(metal,0,1.21,1.31,.91,.62)
    c(red,0,1.55,1.31,.83,.11)
    c(gold,0,1.85,1.31,.38,.85,12,.2)
    for(const s of [-1,1]){
      seat(s*1.83,1.41,red)
      c(red,s*1.91,2.13,-.49,.33,.68)
      c(gold,s*1.91,1.71,-.49,.13,.27)
    }
  }else if(n==='茶馆'||n==='冷饮店'||n==='快餐店'){
    const tea=n==='茶馆',cold=n==='冷饮店',col=tea?teal:cold?pink:gold
    street(col,tea)
    for(const x of [-1.05,1.52]){
      const z=1.38
      table(x,z,white)
      if(tea){
        ball(mint,x,1.42,z,.66,.52,.68)
        c(teal,x,1.9,z,.28,.17)
        beam(teal,x-.42,1.42,z,x-.96,1.82,z,.21)
      }else if(cold){
        c(blue,x,1.28,z,.29,.71,10,.54)
        for(let i=-1;i<=1;i++)ball([pink,white,mint][i+1],x+i*.29,1.78+(i?0:.39),z,.42)
      }else{
        for(const [i,t] of [gold,wood,green,red].entries())c(t,x,1.06+i*.17,z,.79,.16)
        ball(gold,x,1.63,z,.91,.45,.91)
      }
    }
  }else if(n==='自烘咖啡馆'){
    street(wood)
    c(ink,-.95,.68,1.21,.77,1.35)
    c(wood,-.95,1.78,1.21,.61,.95,12,.95)
    c(0x613326,-.95,2.28,1.21,.87,.05)
    for(let j=0;j<8;j++)ball(wood,-.95+Math.cos(j)*.57,2.35,1.21+Math.sin(j)*.57,.21,.14,.13)
    table(1.51,1.17,teal);cafeCup(1.45,1.17,white)
  }else if(n==='配餐中心'||n==='送餐配送站'){
    const meal=n==='配餐中心'
    street(meal?blue:gold)
    for(const j of [-1,0,1]){
      const x=j*1.56+.26
      if(meal){
        desk(x,1.38,1.49)
        b(metal,x,.94,1.35,1.46,.16,.94)
        for(let i=0;i<3;i++)b([red,green,gold][i],x-.46+i*.46,1.09,1.35,.34,.17,.67)
      }else{
        for(const z of [.64,1.84])c(ink,x,.34,z,.34,.25,10).rotation.z=1.57
        b(gold,x,.64,1.23,.62,.32,1.57)
        b(ink,x,.97,1.12,.61,.36,.77)
        b(gold,x,1.37,.5,.98,.88,.89)
        b(metal,x,1.19,1.72,.9,.09,.12)
      }
    }
  }else if(n==='移动运营商'||n==='固网运营商'||n==='系统集成商'||n==='云数据中心'){
    if(n==='移动运营商'){mast(-1.4,-.53,red);block(1.28,.03,blue,2.42,2.48,1.85);tree(-2.26,1.45)}
    if(n==='固网运营商'){
      block(-1.07,-.84,teal,3.13,2.33,2.41,2)
      for(const x of [-1.82,.04,1.9]){
        c(blue,x,.62,1.46,.66,1.06)
        for(const y of [.15,1.21])c(ivory,x,y,1.46,.74,.14)
        c(ink,x,1.32,1.46,.29,.09)
      }
      racks(1.48,-1.31,2,green)
    }
    if(n==='系统集成商'){block(-1.73,-.55,teal,1.74,3.19,2.28,2);racks(.13,.14,3,gold);b(blue,1.16,.21,1.58,2.46,.34,.49)}
    if(n==='云数据中心'){
      for(const z of [-1.07,1.25])racks(-2.27,z,5,mint)
      for(const z of [-1,1]){c(metal,2.19,1.04,z,.78,2.07);c(ink,2.19,2.09,z,.62,.12);c(blue,2.19,2.18,z,.21,.1)}
    }
  }else if(n==='外卖平台'||n==='订房平台'||n==='系统开发商'||n==='证券交易所'){
    const col=({'外卖平台':gold,'订房平台':blue,'系统开发商':teal,'证券交易所':red})[n]
    const market=n==='证券交易所'
    screen(0,2.19,-1.28,5.03,2.77,market?ink:col)
    if(market){
      for(let i=0;i<8;i++){
        const h=.44+Math.sin(i*2.37)*.36+i*.16
        b(i%3?red:mint,i*.54-1.9,1.05+h/2,-1.11,.31,h,.098)
      }
    }else if(n==='外卖平台'){
      c(white,0,2.19,-1.07,1.04,.11).rotation.x=1.57
      c(red,0,2.19,-.99,.66,.1).rotation.x=1.57
    }else if(n==='订房平台'){
      b(white,0,2.03,-1.08,3.13,.63,.09)
      b(white,-1.46,2.18,-1.06,.19,1.47,.09)
      b(ivory,-.82,2.57,-1.08,.91,.31,.11)
      b(white,1.45,1.59,-1.07,.19,.56,.09)
    }else for(let i=0;i<4;i++)b(i===1?gold:white,-.61+i%2*.34,1.63+i*.39,-1.08,2.64-i%3*.61,.14,.09)
    for(const s of [-1,1]){desk(s*1.34,.55);screen(s*1.34,1.43,.49,1.15,.68,glass);seat(s*1.34,1.63,col)}
  }else if(n==='证券营业部'||n==='保险公估公司'||n==='翻译公司'||n==='旅行社'||n==='会务公司'||n==='商业物业'||n==='公寓出租方'||n==='物业服务中心'||n==='购物中心'||n==='仓库出租方'){
    const style=['证券营业部','保险公估公司','翻译公司','旅行社','会务公司','商业物业','公寓出租方','物业服务中心','购物中心','仓库出租方'].indexOf(n)
    const col=[blue,teal,purple,blue,red,metal,gold,teal,red,blue][style]
    if(style===6){
      for(const j of [-1,1]){
        block(j*1.18,-.13,col,1.92,2.49,j<0?3.99:2.84,j<0?4:3)
        tree(j*1.68,1.91,.69)
      }
    }else if(style===5||style===8){
      block(0,-.15,col,5.24,3.15,style===8?1.51:2.14,2)
      if(style===5)block(-.87,-.77,blue,2.41,1.91,3.82,4)
      else for(const j of [-1,0,1]){
        b([teal,gold,purple][j+1],j*1.62,1.26,1.82,1.44,.23,.92)
        b([teal,gold,purple][j+1],j*1.62,2.16,-.15,1.21,.83,1.45)
      }
    }else if(style===9){
      block(0,-.56,metal,4.87,2.6,2.26)
      for(const j of [-1,1]){b(blue,j*1.15,.87,.87,1.91,1.76,.2);b(0xd99547,j*1.4,.53,1.61,1.34,1.06,1.1)}
    }else{
      block(-.75,-1,col,3.46,2,1.44+style%3*.66,1+style%3)
      tree(2.12,-1.41,1.19)
      if(style===0){
        for(let i=0;i<5;i++)b(i%2?mint:red,i*.74-1.76,.43+.17*i,1.22,.52,.86+.34*i,.65)
      }else if(style===1||style===7){
        car(.92,1.21,style===1?red:teal)
        if(style===1){c(ink,-1.16,1.35,1.23,.76,.14).rotation.x=1.57;c(glass,-1.16,1.35,1.34,.59,.14).rotation.x=1.57;beam(ink,-1.51,.84,1.3,-2.04,.03,1.35,.24)}
        else{b(white,-1.46,.69,1.2,1.39,1.4,1);b(ink,-1.46,.91,1.72,1.13,.56,.13);b(teal,-1.46,1.48,1.2,1.7,.15,1.32)}
      }else if(style===3){
        ball(blue,.61,1.27,.87,1.26,1.26,1.26)
        for(const [x,y,z] of [[.24,1.74,1.86],[1.39,1.52,1.59],[.48,2.31,.79]])ball(green,x,y,z,.52,.31,.32)
        b(gold,-1.6,.84,1.42,1.2,1.56,.84);b(ink,-1.6,1.67,1.42,.73,.16,.21)
      }else if(style===4){
        table(.56,1.27,wood)
        for(let j=0;j<6;j++)seat(.56+1.64*Math.cos(j*1.047),1.17+.94*Math.sin(j*1.047),teal)
      }else{
        for(const j of [-1,1]){desk(j*1.2,.67);screen(j*1.2,1.61,.73,1.65,1.02,j<0?mint:purple);seat(j*1.2,1.79,blue)}
      }
    }
  }else if(['机械租赁站','器材租赁行','设备租赁商'].includes(n)){
    if(n==='机械租赁站')return false
    block(-1.46,-1.08,teal,2.63,1.85,2.18)
    if(n==='器材租赁行'){
      for(const j of [-1,1]){
        const x=j*1.27
        for(const t of [-1,1])beam(ink,x,1.89,.98,x+t*.66,.02,1.21,.12)
        b(ink,x,2.16,.91,1.26,.83,1.06)
        c(metal,x,2.16,1.63,.39,.76).rotation.x=1.57
        c(blue,x,2.16,2.06,.31,.14).rotation.x=1.57
      }
    }else{
      for(const j of [-1,1]){
        b(gold,j*1.42,.88,1.09,2.4,1.43,1.62)
        b(ink,j*1.42,.93,1.94,1.41,.81,.1)
        for(let v=-2;v<=2;v++)b(metal,j*1.42+v*.25,.91,2.02,.09,.63,.06)
      }
    }
  }else if(rec.lot.key==='life'&&n!=='家庭餐桌'){
    // A cutaway makes the destination legible from above, even without a sign.
    const col=({'购物与通信':purple,'家庭出行':blue,'居民旅行':gold,'社区生活':green,'居家生活':red,'文体休闲':teal,'读书学习':blue,'家庭用能':teal,'家庭健康':pink})[n]
    b(ivory,0,.07,0,5.5,.15,4.37)
    b(white,0,1.26,-2.1,5.51,2.45,.17)
    b(col,0,2.5,-2.09,5.58,.17,.26)
    b(col,-2.68,.87,0,.16,1.73,4.26)
    b(glass,-1.17,1.45,-1.97,2.09,1.34,.11)
    b(white,-1.17,1.45,-1.87,.11,1.39,.11)
    b(col,.51,.18,.24,3.4,.09,2.67)
    if(n==='家庭出行'){car(-1.27,.46,blue);car(.37,.48,gold);tree(2.19,-1.25)}
    if(n==='社区生活'){tree(1.42,-.83,1.84);tree(-1.49,-.76,1.15);for(const x of [-1,1])seat(x,1,wood)}
    if(n==='家庭用能'){
      for(let i=0;i<3;i++)b(blue,-1.96+i*1.19,2.12,-1.12,1.07,.15,1.74).rotation.x=.3
      for(const x of [-1.64,-.25]){c(white,x,.81,.69,.55,1.34);c(mint,x,1.48,.69,.43,.19)}
      b(white,1.42,1.13,-.39,1.29,2.06,1.74);b(blue,1.42,1.69,.51,.96,.61,.1)
    }
    if(n==='居家生活'||n==='购物与通信'){
      screen(0,1.5,-1.48,n==='居家生活'?3.47:1.25,1.82,blue)
      if(n==='居家生活')for(const x of [-1.44,-.59,.26,1.11])seat(x,1.05,red)
      else for(const j of [-1,0,1]){
        b([0xd99547,gold,ivory][j+1],j*1.49,.74,1,1.37,1.23,1.26)
        b(white,j*1.49,1.39,1,.25,.1,1.24)
      }
    }
    if(n==='读书学习'){
      desk(-.63,.27,3.18);seat(-.52,1.36,col);screen(-1.26,1.55,.18,1.54,.86,teal)
      b(wood,1.81,1.36,-.86,1.13,2.64,1.48)
      for(let i=0;i<3;i++)for(let j=0;j<4;j++)b([red,gold,blue,white][j],1.42+j*.26,.62+i*.76,-.04,.19,.58,.51)
    }
    if(n==='家庭健康'){
      b(wood,-.76,.49,.22,2.22,.86,3.41);b(white,-.76,1.02,.22,2.25,.3,3.38);b(mint,-.76,1.23,.89,2.21,.29,2.18)
      b(white,1.59,1,-.66,1.71,2,1.71)
      for(const t of [0,1])b(red,1.59,1.21,.24,t?.36:1.21,t?1.2:.36,.07)
    }
    if(n==='居民旅行'){
      for(let i=0;i<3;i++){
        const x=i*1.54-1.41,h=1.62+i*.31
        b([blue,teal,gold][i],x,h/2+.27,.09,1.35,h,1.42)
        b(white,x,h+.32,.09,.96,.16,1.42);b(ink,x,h+.53,.09,.69,.19,.23)
        for(const j of [-1,1])c(ink,x+j*.51,.22,.68,.21,.15).rotation.x=1.57
      }
    }
    if(n==='文体休闲'){
      b(ink,1.59,1.37,-1.71,1.64,1.6,.31);c(red,1.59,.92,-1.12,.57,.16)
      for(let j=0;j<3;j++)ball([gold,white,red][j],-1.57+j*1.52,.92,1,.73,.73,.73)
    }
  }else return false
  return true
}
