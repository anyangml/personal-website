// Rural sites use different crops, cultivation methods and visible equipment.
// Coordinates follow the same +Z frontage as the other atlas buildings.
function ruralScene(rec,k){
  const n=rec.name,code=+rec.lot.code,base=rec.lot.model
  if(!(code>=1&&code<=16)||code===12||code>=13&&base!=='workshop')return false
  if(['奶牛牧场','养猪场','养鸡场','种稻户','饲草种植'].includes(n))return false
  const {box:b,cyl:c,ball:o,beam,tree}=k
  const ice=0xeefff9,cream=0xffedc9,ink=0x253f50,blue=0x2380aa,sky=0x87d9e6,steel=0xabc4ca
  const orange=0xf58a23,yellow=0xffc334,red=0xd64332,wood=0x9a542c,earth=0xb97846
  const green=0x59a238,dark=0x24664d,lime=0x98c84b,teal=0x16988b,water=0x48b5d2
  const pair=[-1,1],half=Math.PI/2
  const roll=(x,y,z,r,len,color)=>{c(color,x,y,z,r,len,9).rotation.x=half}
  function shed(x,z,w,h,d,roof,wall=cream){
    b(wall,x,h/2,z,w,h,d)
    const front=z+d/2
    for(const s of pair){
      b(roof,x,h+.1*d,z+s*.25*d,w+.26,.14,.62*d).rotation.x=s*.36
      b(blue,x+s*w*.33,h*.62,front,w*.18,.26*h,.05)
    }
    b(ink,x,h*.36,front,w*.32,h*.72,.07)
    b(roof,x,h*.76,front+.08,w*.42,.1,.32)
  }
  function vat(x,z,r,h,top=blue,wall=steel){
    c(wall,x,h*.5,z,r,h,10)
    c(top,x,h+r*.2,z,r*1.04,r*.45,10,r*.26)
    c(top,x,.23,z,r+.025,.14,10)
  }
  function cart(x,z,col,tip=false){
    b(ink,x,.42,z,2.2,.33,1.05)
    b(col,x+.72,.86,z,.68,.85,1)
    b(blue,x+.74,1.06,z,.7,.4,1.02)
    b(col,x+.72,1.31,z,.8,.13,1.14)
    if(tip){
      b(col,x-.35,.94,z,1.48,.68,1.2).rotation.z=.2
      b(ink,x-.42,1.28,z,1.19,.09,1.01).rotation.z=.2
    }else{
      b(col,x-.35,.71,z,1.5,.41,.87)
      b(ink,x-.69,1.2,z,.08,.78,.08)
    }
    for(const s of pair)for(const t of pair){
      const r=s===-1&&!tip?.48:.33
      roll(x+s*.71,r,z+t*.54,r,.22,ink)
      roll(x+s*.71,r,z+t*.66,r*.48,.06,yellow)
    }
  }
  function crate(x,z,col){
    b(wood,x,.25,z,1.42,.5,.91)
    b(earth,x,.4,z,1.49,.1,.98)
    for(let i=-1;i<=1;i++)o(col,x+.43*i,.59,z,.26,.25,.31)
  }
  function pine(x,z,h){
    b(wood,x,h*.22,z,.14,.44*h,.14)
    c(dark,x,h*.49,z,h*.32,h*.62,7,.04)
    c(green,x,h*.77,z,h*.25,h*.57,7,0)
  }
  function tunnel(x,z,r,d){
    b(0x81cfcc,x,.53*r,z,1.98*r,1.06*r,d)
    roll(x,1.03*r,z,r,d,sky)
    for(const s of [-.49,0,.49])roll(x,1.03*r,z+s*d,1.024*r,.085,ice)
    b(teal,x,r*.63,z+d*.5,r*.85,r*1.26,.12)
  }
  function fish(x,y,z,s){
    o(0x63c4e7,x,y,z,s*.7,s*.34,s*.23)
    c(blue,x-.72*s,y,z,s*.42,.55*s,3,.05).rotation.z=-half
    o(ink,x+.36*s,y+.09*s,z+.17*s,.072*s)
    b(orange,x,y+.23*s,z,.4*s,.38*s,.1*s).rotation.z=.47
  }
  if(code===1){
    if(n==='蔬菜种植基地'){
      for(const x of [-1.43,1.43])tunnel(x,-.65,1.18,3.46)
      for(const x of [-1.95,0,1.95])crate(x,1.84,x<0?green:x?red:orange)
    }else if(n==='葡萄园'){
      for(const z of [-1.65,-.1,1.42]){
        for(const x of [-2.4,0,2.4])b(wood,x,.86,z,.14,1.72,.15)
        b(dark,0,1.49,z,5.33,.49,.48)
        b(green,0,1.79,z,5.26,.18,.61)
        for(const x of [-1.85,-.61,.63,1.87])c(0x794ca3,x,1.15,z+.2,.08,.82,7,.35)
      }
    }else if(base==='orchard'){
      const coffee=n==='咖啡园',banana=n==='香蕉园',apple=n==='苹果园'
      const fruit=coffee?0xad2531:apple?red:banana?yellow:orange
      const points=banana?[[-1.85,-1],[1.75,-1.15],[.2,.77]]:apple?[[-1.8,-1],[0,-1.24],[1.8,-1],[-1,1.02],[1.21,1.13]]:[[-1.75,-1.4],[.02,-1.4],[1.79,-1.4],[-1.87,.63],[0,.63],[1.87,.63]]
      for(const [x,z] of points){
        const h=banana?2.28:coffee?1.04:apple?1.92:1.47
        b(banana?lime:wood,x,h/2,z,.2,h,.21)
        if(banana){
          for(let i=0;i<6;i++){
            const a=i*Math.PI/3
            const leaf=o(i%2?green:dark,x+.62*Math.cos(a),h,z+.62*Math.sin(a),.84,.14,.29)
            leaf.rotation.order='YXZ';leaf.rotation.y=-a;leaf.rotation.z=-.27
          }
          for(const t of [-1,0,1])o(yellow,x+.16*t,h-.68,z+.34,.12,.45,.17).rotation.z=.29*t
        }else{
          o(coffee?dark:green,x,h,z,.92,.87,.86)
          for(const s of pair)o(fruit,x+s*.37,h+s*.21,z+.66,coffee?.14:.25)
          o(fruit,x+.23,h+.79,z+.07,coffee?.16:.26)
        }
      }
      crate(0,2.26,coffee?wood:fruit)
    }else if(n==='茶园'){
      for(let i=0;i<4;i++){
        const y=.2+i*.39,z=1.92-i*1.19
        b(earth,0,y/2,z,5.59,y,1.18)
        b(dark,0,y+.21,z,5.54,.47,.98)
        for(const x of [-2,-1,0,1,2])o(i%2?lime:green,x,y+.43,z,.73,.33,.54)
      }
      shed(1.54,-2.04,1.62,2.62,1.06,0x37565b)
    }else if(n==='小麦农场'||n==='大麦农场'){
      const wheat=n==='小麦农场'
      if(wheat){
        c(cream,-1.75,1.23,-1.47,.88,2.46,9,.57)
        c(red,-1.75,2.86,-1.47,.83,.86,9,0)
        for(const s of pair)b(wood,-1.75,2.11,-.7,.21,2.99,.14).rotation.z=s*.79
        roll(-1.75,2.11,-.6,.24,.22,red)
      }else cart(-1.34,-1.46,orange)
      for(let i=0;i<7;i++){
        const x=-2.46+i*.82,d=i<4?2.78:4.69,z=i<4?1:0
        b(wheat?0xe79d31:0xb99d45,x,.28,z,.72,.56,d)
        for(let j=0;j<3;j++)b(wheat?0xffd34d:0xf1da87,x+j*.22-.22,.6,z,.16,.27+.12*(j%2),d)
      }
      for(const x of [1,2.15])roll(x,.99,1.79,.47,.85,0xffe39b)
      if(!wheat)roll(1.57,1.75,1.79,.47,.8,yellow)
    }else{
      const soy=n==='大豆田',spud=n==='马铃薯田',cotton=n==='棉田'
      const sorghum=n==='高粱种植户',cane=n==='甘蔗田',leaf=n==='烟草种植户'
      if(spud||cotton)shed(1.53,-1.73,2.07,1.43,1.4,cotton?blue:orange)
      else if(soy||leaf)vat(-1.79,-1.52,.79,1.85,leaf?red:teal)
      for(let i=0;i<4;i++){
        const x=i*1.36-2.04
        b(earth,x,.095,0,1.16,.19,4.66)
        for(const z of [-1.65,-.08,1.47]){
          if(z< -1&&((spud||cotton)&&x>0||(soy||leaf)&&x<0))continue
          if(spud||cotton||soy){
            o(cotton?dark:soy?green:lime,x,.5,z,.64,.47,.68)
            for(const s of pair)o(cotton?ice:soy?0xb7d844:0xf2bc69,x+s*.31,cotton?.89:soy?.71:.32,z+(cotton?.23:.49),.26,soy?.11:.23,.19)
          }else{
            const h=leaf?1.16:cane?2.23:sorghum?1.91:1.57
            b(cane?0x9e7192:green,x,.51*h,z,.18,h,.19)
            for(const s of pair)b(cane?lime:dark,x+.25*s,h*.72+.17*s,z,.74,.17,leaf?.93:.32).rotation.z=s*.73
            if(!leaf)c(sorghum?0xb0412b:cane?lime:yellow,x,h,z+.12,cane?.14:.24,cane?.93:.79,6,.09)
          }
        }
      }
      if(spud||cotton||soy)crate(-.41,2.13,cotton?ice:soy?lime:0xe6b46c)
    }
    return true
  }
  // Forestry, livestock and fisheries.
  if(code===2){
    if(n==='林场采运队'){
      for(const x of [-2,-.6,1,2.2])pine(x,-1.27,x===1?2.97:2.05)
      cart(-1.28,1.27,yellow)
      for(const [x,y] of [[.7,.35],[1.42,.35],[2.14,.35],[1.06,.97],[1.78,.97],[1.42,1.59]]){
        roll(x,y,1.16,.36,2.53,wood);roll(x,y,2.44,.28,.042,0xffcb83)
      }
    }else if(n==='林木育种场'){
      tunnel(-1.47,0,1.16,4.09)
      for(const z of [-1.63,0,1.63])for(const x of [.65,2.04])tree(x,z,1.07,x>1?lime:dark)
    }else{
      const planting=n==='造林队'
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
        const x=i*1.41-2.1,z=j*1.68-1.64
        if(planting&&j===2&&i<2)continue
        if(!planting)c(earth,x,.29,z,.39,.58,7,.53)
        pine(x,z,planting?2.79-j*.81:1.62+.35*(i%2))
      }
      if(planting)cart(-1.38,1.67,red)
    }
    return true
  }
  function hen(x,z,col){
    for(const s of pair)b(orange,x+s*.1,.2,z,.09,.4,.09)
    o(col,x,.57,z,.47,.4,.39)
    o(col,x+.27,.91,z,.32)
    b(red,x+.27,1.23,z,.23,.18,.14)
    b(orange,x+.57,.88,z,.22,.15,.21)
    o(ink,x+.43,.99,z+.24,.056)
    b(col,x-.44,.75,z,.29,.5,.27).rotation.z=.6
  }
  function herd(x,z,wool,pig=false){
    const col=pig?0xff9d99:wool?cream:0xa95626
    for(const i of pair)for(const j of pair)b(pig?col:ink,x+i*.53,.31,z+j*.31,.17,.6,.17)
    if(wool)o(ice,x,.87,z,1,.65,.69)
    else b(col,x,.9,z,1.58,.89,.91)
    b(wool?ink:col,x+.81,.99,z+.29,.74,.79,.79)
    b(pig?0xf05f77:wool?0x556164:cream,x+.81,.85,z+.72,.48,.29,.22)
    for(const s of pair){
      b(col,x+.81+s*.44,1.26,z+.33,.33,.17,.23).rotation.z=.28*s
      b(wool?ice:ink,x+.81+s*.22,1.14,z+.69,.09,.1,.06)
      if(!wool&&!pig)c(cream,x+.81+s*.28,1.53,z+.24,.103,.38,6,0)
    }
  }
  if(code===3){
    const sheep=n==='养羊场',bull=n==='肉牛养殖场',egg=n==='蛋鸡场'
    shed(sheep?-1:0,-1.46,sheep?2.95:egg?4.66:3.6,bull?1.95:1.44,1.85,sheep?teal:bull?red:egg?orange:blue)
    if(sheep)pine(1.59,-1.49,2.81)
    else if(!egg)vat(-2.34,-1.36,.48,2.33,bull?yellow:blue)
    if(sheep||bull){
      herd(-1.51,.51,sheep);herd(1,1.26,sheep)
      for(const x of [-2.65,0,2.65])b(earth,x,.41,2.42,.19,.82,.2)
      for(const y of [.28,.63])b(wood,0,y,2.42,5.47,.12,.12)
    }else{
      hen(-1.83,.69,egg?earth:ice);hen(-.33,.61,egg?earth:ice);hen(1.43,.56,ice)
      if(egg){
        b(0x968475,.12,.27,1.99,3.37,.51,.92)
        for(let i=-2;i<=2;i++)o(cream,.12+i*.64,.69,1.99,.31,.4,.31)
      }else hen(.53,1.94,ice)
    }
    return true
  }
  if(code===4||n==='贝类育苗场'||n==='鱼苗场'){
    const sea=n==='海上养殖场',shell=n==='贝类育苗场',pond=n==='淡水鱼塘'
    if(sea||pond)b(sea?blue:water,0,.095,0,5.92,.19,4.98)
    if(sea){
      for(const x of [-1.38,1.38])for(const z of [-1,1]){
        c(orange,x,.22,z,1,.25)
        c(teal,x,.32,z,.86,.12)
        for(const s of pair)b(ice,x+s*.96,.58,z,.09,.74,.1)
      }
      b(wood,0,.35,0,.39,.27,4.94)
      b(red,0,1.13,-1.99,.13,1.56,.13);b(yellow,.48,1.75,-1.99,.9,.4,.08)
    }else if(pond){
      b(wood,-1.12,.32,-1.43,3.42,.49,2.03)
      shed(-1.23,-1.44,2.65,1.83,1.53,red)
      b(wood,-2.12,.29,.93,.91,.33,3.45)
      tree(2.11,-1.63,1.39)
      fish(.92,.45,1.11,1.27);fish(-.58,.36,.35,.72)
    }else{
      shed(0,-1.65,4.85,1.81,1.59,shell?teal:blue)
      for(const x of [-1.91,0,1.91]){
        if(shell){
          b(teal,x,.42,.98,1.74,.84,2.63)
          b(sky,x,.81,.98,1.52,.11,2.41)
          for(let j=0;j<3;j++)for(const s of pair)o(s===1?cream:0x897778,x+s*.33,.94,.27+j*.72,.28,.16,.4)
        }else for(const z of [.11,1.91]){
          c(blue,x,.39,z,.85,.77);c(water,x,.76,z,.76,.12)
          fish(x,.95,z,.57)
        }
      }
    }
    return true
  }
  if(code===5){
    if(n==='农机服务站'){
      shed(0,-1.41,4.71,2.06,1.84,teal)
      cart(-1.39,1.22,red);cart(1.31,1.22,lime)
    }else if(n==='灌溉站'){
      b(water,0,.11,1.29,5.98,.22,1.69)
      shed(-1.52,-1.34,2.32,1.53,1.83,blue)
      vat(1.38,-1.22,.99,2.51,teal)
      for(const x of [-1.97,-.71,.79,2.07]){
        roll(x,.72,.29,.22,1.79,steel)
        c(blue,x,.55,1.06,.23,.81,9)
        c(steel,x,.84,1.06,.29,.16,9)
      }
    }else if(n==='粪污处理站'){
      for(const x of [-1.42,1.42]){
        c(steel,x,.68,-1,1.29,1.36)
        o(teal,x,1.36,-1,1.31,.92,1.31)
        c(ice,x,2.38,-1,.14,.49)
        c(blue,x,.51,1.55,1.01,1.02)
        c(dark,x,1.03,1.55,.9,.06)
        b(cream,x,1.14,1.55,.22,.15,1.98,.63)
      }
    }else if(n==='育苗场'||n==='育种基地'){
      const breed=n==='育种基地'
      if(breed)shed(0,-1.57,4.34,2.22,1.71,teal)
      else tunnel(-1.62,0,1,4.13)
      for(let i=0;i<3;i++){
        const z=breed?.02+1.02*i:-1.54+1.54*i
        b(wood,breed?0:1.21,.3,z,breed?5.38:3.11,.6,.93)
        for(let j=0;j<5;j++){
          const x=breed?j*1.03-2.07:j*.6+.02
          o(breed?[lime,green,yellow][i]:green,x,.69,z,breed?.45:.28,.19+i*.15,.45)
        }
      }
    }else{
      const gin=n==='轧花厂',seed=n==='种薯基地'
      shed(-1,-1.29,3.56,gin?2.24:1.55,1.92,seed?orange:gin?blue:teal)
      if(seed)tunnel(1.92,-1.12,.82,2.55)
      else vat(1.72,-1.42,.89,gin?2.87:1.84,orange)
      for(const x of [-1.93,0,1.93]){
        if(gin){
          b(ice,x,.71,1.26,1.62,1.42,1.79)
          for(const t of pair)b(steel,x+t*.43,.71,1.26,.12,1.46,1.82)
        }else{
          crate(x,.56,seed?earth:yellow);crate(x,1.82,seed?0xe9af62:green)
        }
      }
    }
    return true
  }
  // Open pits, separators, wells and pumping stations.
  if(code>=6&&code<=11){
    const coal=0x3d414c,copper=0xb96542,iron=0x874238
    function rig(x,z,y){
      for(const i of pair)for(const j of pair)
        beam(i===1?red:orange,x+i*.76,y,z+j*.74,x+i*.24,y+3.53,z+j*.23,.16)
      for(let i=0;i<=4;i++)b(i===4?yellow:ice,x,y+i*.86,z,1.89-i*.26,.15,1.79-i*.23)
      for(let j=0;j<3;j++){
        const t=j%2===0?1:-1
        beam(red,x+t*(.71-j*.13),y+j*.86,z+.72-j*.12,x-t*(.58-j*.13),y+j*.86+.86,z+.6-j*.12,.095)
      }
    }
    if(n==='盐场'){
      for(const i of pair)for(const j of pair){
        b(ice,1.44*i,.18,1.12*j,2.81,.36,2.18)
        b(j<0?sky:0xecac9d,1.44*i,.36,1.12*j,2.62,.06,1.96)
      }
      for(const x of [-1.47,0,1.47])c(ice,x,1.18,1.57,.82,1.73,8,.04)
      shed(-1.77,-1.33,1.86,1.53,1.24,teal)
    }else if(n==='海上油田'){
      b(blue,0,.08,0,5.99,.16,4.97)
      for(const x of [-2,0,2])for(const z of pair)c(yellow,x,.7,z*1.42,.2,1.4,8)
      b(red,0,1.4,0,5.12,.44,3.66)
      b(steel,0,1.65,0,5.28,.11,3.78)
      rig(-1.32,-.47,1.66)
      b(cream,1.39,2.15,.23,1.87,.95,1.76)
      b(blue,1.39,2.31,.23,1.9,.29,1.79)
      c(teal,1.39,2.72,.23,1.39,.24)
      for(const x of [1.11,1.67])b(ice,x,2.86,.23,.14,.05,1.21)
      b(ice,1.39,2.86,.23,.57,.06,.16)
    }else if(n==='钻井队'){
      rig(.25,-.88,.08)
      cart(-1.39,1.39,yellow)
      for(let i=0;i<4;i++)roll(.46+.6*i,.3,1.14,.28,2.35,steel)
      vat(-2.08,-1.36,.63,1.53,red)
    }else if(n==='陆上油田'){
      for(const x of [-1.95,0,1.95])vat(x,-1.41,.83,1.6,0x45546b)
      for(const z of [.84,1.5]){
        beam(ink,-1.43,.02,z,-.24,2.22,z,.21)
        beam(ink,.57,.02,z,-.24,2.22,z,.21)
      }
      b(ink,0,.12,1.18,4.82,.22,1.51)
      b(orange,-.12,2.36,1.15,4.4,.39,1.12).rotation.z=.31
      b(red,1.86,2.76,1.15,.71,1.58,1.16).rotation.z=.26
      c(steel,2.09,1.23,1.15,.105,2.46)
      roll(-1.93,.91,1.18,.72,1.34,red)
      roll(-1.93,.91,1.18,.31,1.48,steel)
    }else if(n==='天然气田'||n==='油田服务站'){
      const gas=n==='天然气田'
      if(gas){
        for(const x of [-1.51,1.51]){
          o(ice,x,1.73,-1.04,1.27)
          c(blue,x,1.78,-1.04,1.232,.18)
          for(const i of pair)for(const j of pair)b(steel,x+.66*i,.61,-1.04+.66*j,.11,1.22,.11)
          roll(x,.52,1.16,.23,1.93,yellow)
        }
        c(yellow,0,.53,2.07,.23,3.19).rotation.z=half
        for(const x of [-1.53,0,1.53])c(red,x,.85,2.07,.36,.18)
      }else{
        shed(-.93,-1.47,3.63,1.94,1.73,blue)
        cart(-1.28,1.18,orange)
        for(const x of [.95,2.17])for(const z of [-1.41,0,1.41])vat(x,z,.53,1.05,red,ink)
      }
    }else if(n.includes('选')){
      const ore=code===6?coal:code===8?iron:copper
      shed(-1.34,-1.46,2.88,2.02,1.69,code===6?yellow:code===8?red:teal)
      if(code===6){
        vat(.93,-1.38,.6,2.72,blue);vat(2.14,-1.38,.58,2.25,blue)
      }else if(code===8){
        for(const x of [1,2.25])roll(x,1,-1.26,.61,2.07,steel)
        b(ink,1.56,.26,-1.26,2.65,.52,2.04)
      }else{
        c(steel,1.46,.63,-1.19,1.24,1.26)
        c(teal,1.46,1.21,-1.19,1.14,.18)
        b(yellow,1.46,1.42,-1.19,.19,.18,2.58,.58)
      }
      b(ink,-.22,1.24,1.16,4.51,.29,.86).rotation.z=.31
      for(let i=0;i<6;i++)o(ore,i*.69-1.93,.87+i*.22,1.16,.29,.25,.28)
      b(steel,1.48,.92,1.16,.28,1.82,.81)
      c(ore,-1.9,.47,1.23,.98,.94,7,.36)
    }else{
      const ore=({煤矿:coal,铁矿山:iron,铜矿山:copper,铝土矿山:0xd76532,石灰石矿:0xbac3c4,陶土矿:0xe4a363})[n]
      if(!ore)return false
      const pit=n==='铝土矿山'||n==='铜矿山'||n==='陶土矿'
      for(let i=0;i<4;i++){
        const w=5.83-i*(pit?.48:.76),z=-.39-.34*i
        b(i%2?ore:pit?0xbe8448:0x797b78,(pit?1:-1)*.22*i,.27+.52*i,z,w,.54,3.86-.68*i)
      }
      if(code===6){
        b(wood,.95,1,.41,1.82,1.91,2.6)
        b(ink,.95,.88,1.72,1.46,1.76,.12)
        for(const z of [-1.57,-.58])for(const x of [-2,-1.24])b(orange,x,2.16,z,.13,3.21,.14)
        roll(-1.62,3.61,-1,.61,1.28,steel)
        roll(-1.62,3.61,-1,.4,1.36,ink)
      }else if(n==='石灰石矿'){
        for(const x of [.2,1.22,2.24])b(ice,x,.63,1.21,.91,1.23,1.39)
        b(steel,1.22,1.69,.52,2.65,.9,1.2)
      }else if(n==='陶土矿'){
        for(const x of [-2.12,-.89])c(0xe7875c,x,.54,1.3,.53,1.08,7,.42)
        b(water,-1.34,.58,.56,2.55,.08,1.44)
      }else{
        const x=n==='铁矿山'?-1.5:1.45
        if(n==='铁矿山')b(yellow,.66,1.58,.24,4.56,.31,.7).rotation.z=-.48
        for(let i=-1;i<=1;i++)o(ore,x+.7*i,.92,1.18,.65,i===0?.92:.58,.81)
        if(n==='铜矿山')for(const i of pair)o(0x51ac9c,x+.49*i,1.02,1.55,.47)
      }
      cart(pit&&n!=='陶土矿'?-1.49:n==='陶土矿'||n==='铁矿山'?1.47:-1.52,1.92,yellow,true)
    }
    return true
  }
  // Processing plants show the distinctive incoming or outgoing goods.
  if(n.includes('屠宰场')){
    const bird=n==='家禽屠宰场',pig=n==='生猪屠宰场'
    shed(bird?0:-.74,-1.42,bird?5.23:3.87,pig?1.86:2.37,2, bird?orange:pig?teal:red,ice)
    if(bird){
      for(const x of [-1.87,-.13,1.53])hen(x,.97,cream)
    }else{
      vat(2.02,-1.39,.77,pig?2.13:2.54,ink)
      herd(-1.11,1,false,pig)
      for(const z of [.87,1.8]){
        b(steel,1.98,.48,z,1.38,.96,.84)
        b(blue,1.98,.83,z,1.42,.2,.86)
      }
    }
    for(const x of [-2.61,-.51,1.35,2.61])b(wood,x,.44,2.31,.11,.88,.11)
    b(earth,0,.54,2.31,5.28,.19,.14)
  }else if(n==='水产冷冻厂'){
    shed(-.63,-1.26,4.05,2.19,2.03,blue,ice)
    for(const z of [-1.94,-.76]){
      b(steel,2,.84,z,1.38,1.67,1.08)
      c(ink,2,1.67,z,.47,.14)
      for(const s of pair)b(ice,2,1.77,z,.77,.09,.16,s*.77)
    }
    for(const x of [-1.37,1.37]){
      b(blue,x,.34,1.35,2.53,.68,1.75)
      b(sky,x,.65,1.35,2.27,.16,1.54)
      fish(x,.99,1.35,1.04)
    }
  }else if(n==='挂面厂'||n==='果干厂'||n==='饼干厂'||n==='蛋品厂'||n==='馒头加工厂'){
    const dry=n==='果干厂',cookie=n==='饼干厂',egg=n==='蛋品厂'
    shed(dry?-.83:0,-1.52,dry?3.71:5.06,dry?1.67:2,1.64,dry?teal:egg?orange:cookie?0x8e4b29:blue)
    if(dry)tree(2,-1.59,1.48)
    if(n==='挂面厂'){
      for(const x of [-1.4,1.4]){
        for(const i of pair)b(wood,x+i*1.19,1.03,1.26,.13,2.06,.18)
        b(earth,x,2.06,1.26,2.68,.16,.19)
        for(let j=0;j<9;j++)b(j%2?cream:ice,x+j*.235-.94,1.18,1.26,.19,1.84,.19)
      }
    }else if(n==='馒头加工厂'){
      for(const x of [-1.55,1.13]){
        const h=x<0?1.17:.72
        c(earth,x,h*.5,1.12,1.19,h)
        for(const y of [.22,h*.86])c(0xeabe74,x,y,1.12,1.22,.13)
        for(const i of pair)for(const j of pair)o(ice,x+i*.44,h+.11,1.12+.45*j,.46,.47,.45)
      }
    }else{
      b(dry?wood:ink,0,.38,1.02,5.49,.74,2.27)
      for(const z of [-.04,1.02,2.08])b(steel,0,.76,z,5.56,.18,.13)
      for(let i=-2;i<=2;i++)for(const z of [.48,1.58]){
        if(cookie){
          c(0xf2b14a,i*1.02,.89,z,.47,.28,10)
          for(const t of pair)o(0x6f391d,i*1.02+.23*t,1.03,z+.14*t,.084)
        }else if(egg)o(cream,i*1.02,1.02,z,.37,.53,.39)
        else c(z<1?orange:red,i*1.02,.85,z,.44,.21,8)
      }
    }
  }else if(n==='白酒厂'||n==='啤酒厂'||n==='植物饮料厂'||n==='番茄酱厂'){
    const beer=n==='啤酒厂',wine=n==='白酒厂',juice=n==='植物饮料厂'
    const label=beer?yellow:wine?red:juice?lime:0xffc240
    const glass=beer?0x81411e:wine?ice:juice?cream:red
    if(beer){
      for(const x of [-1.83,0,1.83]){
        c(0xbf692d,x,1.08,-1.31,.86,2.16)
        o(0xe38d42,x,2.12,-1.31,.86,.77,.86)
        c(steel,x,3.09,-1.31,.18,.92)
      }
      b(steel,0,3.57,-1.31,4,.22,.28)
    }else{
      shed(-.94,-1.28,3.51,wine?2.35:1.95,2.14,wine?ink:juice?green:red)
      if(wine){
        for(const z of [-1.92,-.56]){
          o(wood,1.69,.82,z,1,.84,.72)
          c(red,1.69,1.48,z,.54,.28)
        }
      }else if(juice)tree(1.77,-1.54,1.53)
      else vat(1.84,-1.28,.84,2.54,red)
    }
    b(ink,0,.22,1.24,5.32,.44,1.39)
    for(const i of [-1,0,1]){
      const x=i*1.68,r=wine?.57:beer?.45:.63
      c(glass,x,1.19,1.24,r,1.53,10)
      c(label,x,1.16,1.24,r+.019,.76,10)
      c(glass,x,2.09,1.24,r,.3,10,r*.46)
      const h=beer?.74:wine?.44:.17
      c(glass,x,2.23+h*.5,1.24,r*.46,h,9)
      c(beer?yellow:wine?red:juice?green:ice,x,2.29+h,1.24,r*.6,.18,9)
      o(beer?red:wine?yellow:juice?dark:glass,x,1.17,1.22+r,.24,.26,.061)
    }
  }else if(n==='淀粉厂'||n==='食盐加工厂'){
    const salt=n==='食盐加工厂'
    shed(salt?0:-1.32,-1.27,salt?4.99:2.82,1.78,1.84,salt?blue:yellow)
    if(!salt)for(const x of [.94,2.22])vat(x,-1.35,.59,2.68,orange)
    for(let i=0;i<4;i++){
      const x=i*1.34-2
      if(salt&&i>1)c(ice,x,.79,1.21,.96,1.58,7,.14)
      else{
        b(ice,x,.79,1.23,1.13,1.58,1.28)
        b(salt?blue:orange,x,.81,1.23,1.16,.49,1.31)
        b(cream,x,1.63,1.23,1.12,.19,.42)
      }
    }
  }else if(n==='卷烟厂'){
    shed(-.58,-1.31,4.1,2.11,2,0x8d4830)
    vat(2.05,-1.29,.71,2.38,wood)
    b(ink,0,.35,1.11,5.49,.69,1.72)
    for(let i=0;i<8;i++){
      roll(i*.63-2.21,.99,.91,.27,1.87,cream)
      roll(i*.63-2.21,.99,2.07,.27,.53,earth)
    }
  }else return false
  return true
}
