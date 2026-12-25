// Open production floors. The machinery and staged output face the viewer.
function processScene(rec,{box:b,cyl:c,ball,beam,tree}){
  const n=rec.name
  const ivory=0xfff1d6,cream=0xfffdf2,navy=0x214660,iron=0x64839a,silver=0xb4ced4,
    red=0xe4593c,gold=0xffb933,teal=0x129489,blue=0x357ccc,wood=0xbb7342,oak=0xe4ad60,
    purple=0x7b64b7,pink=0xe07b97,mint=0x74cbbd,coal=0x273342
  const xRoll=(col,x,y,z,r,w)=>{const m=c(col,x,y,z,r,w);m.rotation.z=Math.PI/2;return m}
  const zRoll=(col,x,y,z,r,d)=>{const m=c(col,x,y,z,r,d);m.rotation.x=Math.PI/2;return m}
  function hall(col,type=0){
    const w=[5.5,3.4,4.7,3.7,4.2,4.5][type],x=[0,-1,.36,1,-.6,0][type],h=[1.35,1.95,1.48,1.18,1.7,1.55][type]
    b(ivory,x,h/2,-1.58,w,h,1.81)
    b(navy,x,h*.62,-.655,w-.15,h*.42,.08)
    for(let i=-1;i<=1;i++)b(cream,x+i*w*.28,h*.62,-.59,.09,h*.44,.09)
    b(col,x,h+.03,-1.58,w+.2,.17,2.01)
    if(type===2||type===4){
      for(let j=-1;j<=1;j++){
        b(silver,x+j*w*.316,h+.28,-1.62,w*.297,.52,1.67)
        b(col,x+j*w*.316,h+.55,-1.62,w*.318,.11,1.83).rotation.z=-.23
      }
    }else if(type===3){
      for(let j=0;j<3;j++)b(blue,x-1.22+j*1.21,h+.18,-1.6,1.01,.085,1.18).rotation.x=.17
    }else{
      for(const side of [-1,1])b(col,x,h+.22,-1.58+side*.48,w+.18,.13,1.13).rotation.x=side*.36
      b(cream,x,h+.43,-1.58,w+.25,.09,.12)
    }
    if(type===1||type===3)tree(type===1?2.25:-2.25,-1.74,1.32)
    else if(type===2)tree(-2.51,-1.31,.87)
    else if(type===4)tree(2.33,-1.59,1.1)
    else b(navy,x-w*.31,.43,-.58,.79,.86,.13)
  }
  function belt(x=0,z=1.2,w=5.35,col=iron){
    b(navy,x,.45,z,w,.26,1.36)
    for(const side of [-1,1]){
      b(col,x,.6,z+side*.706,w+.04,.22,.1)
      b(iron,x+side*(w/2-.28),.21,z,.24,.42,1.15)
    }
  }
  function stack(col,x,z,h=2.9,r=.38){
    c(iron,x,h/2,z,r,h,12,r*.84)
    for(let i=0;i<3;i++)c(i===1?cream:col,x,h-.16-i*.31,z,r*.96,.29)
    c(coal,x,h+.01,z,r*.68,.045)
  }
  function silo(col,x,z,h,r=.68){
    c(silver,x,h*.5,z,r,h)
    c(col,x,h*.61,z,r+.015,h*.29)
    c(col,x,h+.13,z,r+.05,.27,12,.31*r)
    c(navy,x,h+.32,z,.18,.14)
    c(iron,x,.12,z,r+.05,.22)
  }
  function reel(x,z,col,r=.55,h=1.55){
    c(col,x,h/2,z,r,h)
    for(const y of [.12,h])c(oak,x,y,z,r+.09,.12)
    c(wood,x,h+.08,z,r*.38,.1)
    for(let j=1;j<=3;j++)c(ivory,x,j*h/4,z,r+.01,.035)
  }
  function tub(x,z,col,r=.64,h=.93){
    c(iron,x,h/2,z,r,h,12,r+.12)
    c(ivory,x,h,z,r+.16,.1)
    c(col,x,h+.08,z,r+.06,.08)
    b(col,x,h*.44,z+r+.05,r,.24,.048)
  }
  function folded(col,x,z,rows=4,w=1.46,d=1.35){
    b(wood,x,.12,z,w+.17,.24,d+.18)
    for(let j=0;j<rows;j++){
      b(j%2?col:ivory,x,.4+j*.29,z,w,.26,d)
      b(cream,x+w*.22,.4+j*.29,z,.15,.263,d+.02)
    }
  }
  function pack(col,x,z,h,r,kind=0){
    const y=.59
    if(kind===0){
      c(cream,x,y+h*.42,z,r,h*.84)
      c(col,x,y+h*.43,z,r+.012,h*.43)
      c(cream,x,y+h*.914,z,r,h*.15,10,r*.43)
    }else b(col,x,y+h/2,z,r*2,h,r*1.6)
    c(col,x,y+h+.08,z,r*.52,.16)
    if(kind===1)b(cream,x,y+h*.39,z+r*.82,r*1.4,h*.3,.06)
    if(kind===2)b(navy,x+.13,y+h+.24,z,r*1.6,.12,.13)
  }
  function frame(x,z,w,h,col){
    for(const i of [-1,1])b(col,x+i*w/2,h/2,z,.21,h,.38)
    b(col,x,h,z,w+.25,.25,.45)
  }
  function loom(col,warps,type){
    hall(col,type)
    frame(.18,.1,3.02,1.95,navy)
    b(silver,.18,.57,.16,3.03,1.05,.38)
    xRoll(iron,.18,1.72,.22,.22,3.5)
    for(let j=0;j<warps;j++){
      const x=.18+2.67*((j+.5)/warps-.5),w=2.67/warps
      b(j%2?ivory:col,x,1.27,1,w*.92,.1,1.89).rotation.x=.55
    }
    xRoll(col,.18,.72,1.8,.45,2.83)
    xRoll(navy,.18,.72,1.8,.16,3.4)
    reel(-2.18,1.37,col,.5,1.42)
    reel(2.44,.95,ivory,.39,1.15)
  }
  function finishing(col,style){
    hall(col,style)
    const cols=[col,ivory,style%2?gold:teal]
    cols.forEach((v,i)=>folded(v,-1.84+i*1.84,1.02,3+(i+style)%3,1.46,1.62))
  }
  if(n==='棉纺厂')return false
  if(n==='印染厂'){
    hall(purple,4)
    for(const [i,col] of [red,gold,blue].entries()){
      const x=(i-1)*1.88
      tub(x,1.3,col,.69,1)
      xRoll(col,x,2.24,.24,.26,1.31)
      b(col,x,1.74,.67,1.1,.11,1.49).rotation.x=.91
    }
    frame(0,.2,5.56,2.29,iron)
  }else if(n==='床品厂'){
    hall(teal,3)
    b(wood,0,.32,1.04,4.65,.61,2.28);b(ivory,0,.74,1.04,4.53,.36,2.25)
    for(const z of [.52,1.58])b(cream,-1.56,1.11,z,.85,.39,.89)
    b(blue,.74,.99,1.04,2.97,.27,2.34)
    for(const x of [-.37,.05,1.72])b(mint,x,1.13,1.04,.19,.05,2.35)
  }else if(n==='毛巾厂')finishing(pink,1)
  else if(n==='棉织厂')loom(blue,7,2)
  else if(n==='化纤织造厂')loom(teal,3,1)
  else if(n==='织带厂')loom(red,11,3)
  else if(n==='帘子布厂')loom(iron,15,0)
  else if(n==='针织厂'){
    hall(pink,0)
    c(purple,0,.71,1,1.19,1.42,16)
    c(navy,0,1.47,1,1.25,.18,16)
    for(let j=0;j<9;j++){
      const a=j*.698
      c(j%2?pink:ivory,Math.cos(a)*1.08,1.97,1+Math.sin(a)*1.08,.19,.88,8)
    }
    c(pink,0,1.62,1,.67,.26)
    reel(2.19,.64,gold);reel(-2.19,.8,blue)
  }else if(n==='绳索厂'||n==='塑料丝厂'){
    const col=n==='绳索厂'?oak:teal
    hall(col,n==='绳索厂'?1:4)
    for(const i of [-1,0,1]){
      reel(-2.04,1+i*.99,col,.38,1.24)
      beam(col,-2,1.16,1+i,.53,.84,1,.14)
    }
    frame(.4,1,.45,1.25,navy)
    zRoll(col,1.8,.99,1,.78,1.47)
    for(const z of [.2,1.8])zRoll(iron,1.8,.99,z,.99,.12)
    zRoll(navy,1.8,.99,1,.34,1.83)
  }else if(n==='制革厂'){
    hall(wood,4)
    for(let i=0;i<3;i++){
      const x=(i-1)*1.77
      zRoll(wood,x,1.05,1.03,.83,1.88)
      for(const z of [.43,1.61])zRoll(iron,x,1.05,z,.875,.16)
      zRoll(oak,x,1.05,2.01,.69,.09)
      b(navy,x,1,2.08,.72,.34,.11)
      for(const s of [-1,1])b(iron,x+s*.38,.18,1,.22,.36,1.64)
    }
  }else if(['服装加工厂','制衣厂','制袜厂','皮鞋厂','箱包厂'].includes(n)){
    const col={'制衣厂':teal,'服装加工厂':blue,'制袜厂':red,'皮鞋厂':wood,'箱包厂':purple}[n]
    hall(col,n==='皮鞋厂'?3:n==='制衣厂'?0:2)
    belt()
    for(const i of [-1,0,1]){
      const x=i*1.66,t=i===0?gold:col
      if(n==='箱包厂'){
        b(t,x,1.23,1.2,1.39,1.32,.85);frame(x,1.2,.51,2.1,navy)
        b(oak,x,1.8,1.2,1.44,.19,.89)
      }else if(n==='皮鞋厂'||n==='制袜厂'){
        b(ivory,x,.71,1.2,1.39,.17,.89)
        b(t,x,.98,1.2,1.34,.4,.86)
        b(t,x-.34,n==='皮鞋厂'?1.26:1.57,1.2,.65,n==='皮鞋厂'?.38:1.09,.84)
        b(cream,x-.34,n==='皮鞋厂'?1.47:2.14,1.2,.7,.14,.88)
      }else{
        b(t,x,1.47,.94,.99,1.61,.31)
        for(const s of [-1,1])b(t,x+s*.57,1.96,.94,.47,.56,.31).rotation.z=s*.43
        b(ivory,x,2.18,1.11,.33,.19,.06)
        if(n==='制衣厂')b(cream,x,1.48,1.11,.07,1.18,.08)
      }
    }
    frame(0,.94,5.24,2.4,iron)
  }else if(['地板厂','木片厂','刨花板厂','本册印制厂','装订厂','塑料板材厂','泡沫塑料厂','合成革厂','瓷砖厂','玻璃原片厂','玻璃加工厂','制镜厂','预制构件厂'].includes(n)){
    const i=['地板厂','木片厂','刨花板厂','本册印制厂','装订厂','塑料板材厂','泡沫塑料厂','合成革厂','瓷砖厂','玻璃原片厂','玻璃加工厂','制镜厂','预制构件厂'].indexOf(n)
    const col=[wood,oak,0xd5803b,blue,red,mint,cream,0xa9484f,teal,0x7ccae3,0x5599ba,silver,0x9faeb6][i]
    hall(i===6?blue:col,i%5)
    if(i===1||i===2){
      for(let j=0;j<10;j++)ball(j%2?wood:oak,-1.4+.96*Math.sin(j*2),.38+j*.05,1+.7*Math.cos(j*2),.57,.59,.68)
      b(iron,1.14,.53,1,1.96,1.08,1.78)
      c(oak,1.14,1.48,1,.49,.95,8,1.25)
      if(i===2)folded(wood,2.09,1.76,2)
    }else if(i>=9&&i<12){
      for(let j=0;j<4;j++){
        const z=j*.55+.12
        b(navy,-.68,.15,z,3.4,.29,.25)
        b(col,-.68,1.31,z,3.08,2.34,.12).rotation.x=-.13
        beam(cream,-1.99,.31,z+.19,-.09,2.36,z-.06,.087)
      }
      if(i===11)zRoll(cream,1.74,1.28,1.28,1.13,.23)
      else frame(1.84,.84,1.33,2.52,gold)
    }else{
      const cols=i===0?1:i%2?3:2
      for(let j=0;j<cols;j++)folded(col,(j-(cols-1)/2)*5.32/cols,1.16,2+(i+j)%4,5.0/cols-.18,1.73)
      if(i===0||i===12)for(let j=-2;j<=2;j++)b(iron,j*.92,.54,1.16,.105,1.1,1.97)
    }
  }else if(['球类用品厂','球拍厂','健身器材厂','游乐设备厂'].includes(n)){
    hall(n==='球拍厂'?mint:gold,n==='健身器材厂'?1:0)
    if(n==='游乐设备厂'){
      for(let i=0;i<10;i++){
        const a=i*.62832,x=Math.cos(a)*1.95,y=2.27+Math.sin(a)*1.95
        beam(navy,0,2.27,1,x,y,1,.106)
        beam(gold,x,y,1,Math.cos(a+.62832)*1.95,2.27+Math.sin(a+.62832)*1.95,1,.14)
        b([red,blue,mint][i%3],x,y-.19,1.27,.6,.48,.65)
      }
      for(const side of [-1,1])beam(iron,side*.86,0,1.64,0,2.27,1.55,.22)
    }else if(n==='球类用品厂'){
      belt()
      for(const [i,col] of [red,cream,gold].entries()){
        ball(col,(i-1)*1.73,1.43,1.14,.88)
        zRoll(navy,(i-1)*1.73,1.43,1.83,.37,.14)
      }
    }else if(n==='球拍厂'){
      for(let j=0;j<3;j++){
        const x=(j-1)*1.69
        zRoll([navy,red,teal][j],x,1.66,.57,.81,.2)
        zRoll(cream,x,1.66,.65,.68,.1)
        beam(wood,x,1.14,.57,x,.24,1.93,.21)
        for(const s of [-1,0,1])b(silver,x+s*.28,1.66,.73,.05,1.08,.05)
      }
    }else{
      frame(0,.23,4,2.14,teal)
      xRoll(iron,0,1.96,.49,.12,5.42)
      for(const s of [-1,1])xRoll(coal,s*2.27,1.96,.49,.78,.45)
      b(navy,0,.63,1.14,2.9,.38,1.35)
      for(const s of [-1,1])b(silver,s*1.14,.21,1.12,.34,.45,.99)
    }
  }else if(['洗护用品厂','日化厂','牙膏厂','香精厂','塑料容器厂','玻璃瓶厂','净水剂厂','墨水厂','日塑厂'].includes(n)){
    const i=['洗护用品厂','日化厂','牙膏厂','香精厂','塑料容器厂','玻璃瓶厂','净水剂厂','墨水厂','日塑厂'].indexOf(n)
    const col=[teal,blue,red,pink,0x81bbdb,0x23735b,0x4087ad,0x344896,gold][i]
    hall(col,i%5)
    belt()
    const count=[4,3,5,3,5,6,4,3,3][i]
    for(let j=0;j<count;j++){
      const x=4.95*((j+.5)/count-.5)
      if(i===2){
        c(cream,x,1.52,1.18,.25,1.68,8,.42)
        c(blue,x,.72,1.18,.25,.25)
        c(red,x,1.58,1.18,.36,.52,8,.4)
      }else if(i===5||i===7){
        const h=i===5?1.22:.83,r=i===5?.34:.62
        c(col,x,.61+h/2,1.19,r,h)
        c(col,x,.79+h,1.19,r,.38,10,r/2)
        c(i===5?col:navy,x,1.1+h,1.19,r*.5,.33)
        b(ivory,x,1.07,1.19+r,r*1.26,.41,.07)
      }else pack(j===1&&i<2?pink:col,x,1.16,1.17+.18*(i%3),1.86/count,[2,1,1,0,0,0,1,0,1][i])
    }
    if(i===3||i===8)silo(col,-2.24,-1.31,2.18,.62)
  }else if(['涂料厂','油墨厂','颜料厂','日用陶瓷厂'].includes(n)){
    const colors=({'涂料厂':[blue,gold,red],'油墨厂':[0x25bbd7,0xe04d96,0xffd73c,coal],'颜料厂':[purple,red,gold,mint,blue],'日用陶瓷厂':[cream,ivory,cream]})[n]
    hall(n==='日用陶瓷厂'?teal:colors[0],colors.length-2)
    colors.forEach((col,j)=>{
      const x=5.36*((j+.5)/colors.length-.5)
      if(n==='日用陶瓷厂'){
        c(col,x,.67,1,.39,1.24,12,.81);c(blue,x,1.29,1,.83,.13);c(cream,x,1.4,1,.85,.1)
        c(silver,x,1.47,1,.73,.05)
      }else{
        tub(x,1.09,col,2.15/colors.length,n==='涂料厂'?1.4:.83)
        if(n==='颜料厂')ball(col,x,.94,1.09,.57,.58,.58)
      }
    })
  }else if(['化工厂','合成橡胶厂','石化厂','制碱厂','纯碱厂','氧化铝厂','树脂厂','石灰厂','木浆厂','蔗渣浆厂','搅拌站'].includes(n)){
    const i=n==='化工厂'?(rec.id==='gb2681a'?0:1):['合成橡胶厂','石化厂','制碱厂','纯碱厂','氧化铝厂','树脂厂','石灰厂','木浆厂','蔗渣浆厂','搅拌站'].indexOf(n)+2
    const col=[mint,purple,navy,red,teal,blue,0xcb623c,0xe49027,iron,0x7f9949,oak,gold][i]
    const count=2+i%3
    for(let j=0;j<count;j++)silo(col,(j-(count-1)/2)*4.35/count-.67,-1.18,1.93+(j+i)%3*.66,1.96/count)
    stack(col,2.31,-1.3,3.06+(i%4)*.32)
    frame(.04,.16,4.55,1.66,col)
    if([4,5,6,8,10].includes(i)){
      for(let j=-1;j<=1;j++){
        ball(i===10?oak:ivory,1.75*j,.58,1.48,.96,.77,.87)
        b(iron,1.75*j,.19,1.48,1.74,.31,1.61)
      }
    }else if(i===12){
      c(iron,0,1,1.16,.54,1.81,10,1.21)
      for(const side of [-1,1])b(gold,side*1.5,1,1.14,.18,2.08,.34)
    }else for(let j=0;j<2;j++)tub(j?1.28:-1.28,1.28,j?col:ivory,1.01,.84)
  }else if(['钢板轧厂','特钢轧厂','钢管厂','型钢轧厂','炼铁厂','铜冶炼厂','铝型材厂','铝材厂','合金厂','铝合金厂','铜加工厂','管材厂','橡胶管厂','软管厂','塑料零件厂','鞋底厂'].includes(n)){
    const i=['钢板轧厂','特钢轧厂','钢管厂','型钢轧厂','炼铁厂','铜冶炼厂','铝型材厂','铝材厂','合金厂','铝合金厂','铜加工厂','管材厂','橡胶管厂','软管厂','塑料零件厂','鞋底厂'].indexOf(n)
    const col=[iron,navy,0x6992ab,iron,coal,0xbd5828,silver,silver,iron,silver,0xd66b37,blue,coal,teal,gold,coal][i]
    hall([red,teal,blue,gold,iron][i%5],i===12?1:i===10?4:i%5)
    if([4,5,8,9].includes(i)){
      stack(red,i%2?2.33:-2.3,-1.11,3.89,.49)
      tub(-1.14,.94,i===9?silver:0xff792a,1.09,1.59)
      for(let j=0;j<5;j++)b(col,1.49,.18+j*.32,1.06,2.1,.3,1.33,j%2?.22:0)
    }else if(i===12){
      for(const x of [-1.48,1.21]){
        for(let j=0;j<4;j++){
          const y=.21+j*.33
          c(coal,x,y,.95,1.13,.29,16)
          c(silver,x,y+.15,.95,.55,.04)
        }
        c(iron,x,1.35,.95,.5,.11)
        for(const s of [-1,1])b(gold,x+.84*s,.79,.95,.14,1.46,1.57)
      }
    }else if([2,11,13].includes(i)){
      for(let j=0;j<5;j++){
        const x=j<3?(j-1)*1.52:(j-3.5)*1.52,y=j<3?.66:1.71
        zRoll(col,x,y,1,.68,2.19);zRoll(cream,x,y,2.12,.58,.1);zRoll(coal,x,y,2.19,.43,.08)
      }
    }else if([0,1,7,10].includes(i)){
      for(const x of [-1.48,.12,1.72]){
        zRoll(col,x,.87,1.05,.87,1.81);zRoll(ivory,x,.87,2,.55,.1);zRoll(coal,x,.87,2.08,.42,.1)
        for(const z of [.51,1.61])zRoll(i===1?red:gold,x,.87,z,.9,.14)
      }
    }else{
      belt()
      for(let j=-2;j<=2;j++){
        const x=j*.99
        b(col,x,1.06,1.13,.24,.9,1.65)
        for(const y of [.71,1.48])b(col,x,y,1.13,i===14?.56:.76,.15,1.66)
        if(i===15)ball(col,x,1.44,1.9,.49,.21,.56)
      }
    }
  }else if(['无纺布厂','化纤厂','氨纶厂','锦纶厂','再生涤纶厂','薄膜厂','生活用纸厂','纸尿裤厂','羽绒加工厂','塑料制品厂'].includes(n)){
    const i=['无纺布厂','化纤厂','氨纶厂','锦纶厂','再生涤纶厂','薄膜厂','生活用纸厂','纸尿裤厂','羽绒加工厂','塑料制品厂'].indexOf(n)
    const col=[cream,blue,purple,pink,mint,0x91d9ef,cream,ivory,cream,red][i]
    hall([blue,teal,red,gold,purple][i%5],i===5?4:i%5)
    if(i===5){
      for(const z of [.31,1.86]){
        xRoll(mint,0,.87,z,.53,4.33)
        xRoll(iron,0,.87,z,.22,5.15)
        for(const s of [-1,1])b(blue,s*2.46,.53,z,.3,1.05,.58)
      }
      b(col,0,1.41,1.09,4.21,.063,1.59)
      for(const x of [-1.55,-.88,1.61])b(cream,x,1.45,1.09,.09,.032,1.58,.23)
    }else if(i===8){
      for(let j=0;j<11;j++)ball(j%3?cream:ivory,(j%4-1.5)*1.15,.44+Math.floor(j/4)*.46,1.47-j*.07,.94,.82,.79)
    }else if(i===7)for(const x of [-1.2,1.2])folded(mint,x,.98,3,1.86)
    else if(i>0&&i<5){
      const count=i%2?4:3
      for(let j=0;j<count;j++)reel(5.39*((j+.5)/count-.5),.98,j===1?ivory:col,2.18/count,1.47+(j+i)%3*.43)
    }else for(const j of [-1,0,1]){
      c(col,j*1.67,.84,1,.79,1.68)
      c(oak,j*1.67,1.71,1,.31,.08)
      c(navy,j*1.67,1.76,1,.23,.09)
      if(i===6)c(mint,j*1.67,.79,1,.81,.27)
    }
  }else return false
  return true
}
