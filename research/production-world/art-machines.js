// Open assembly bays. A full-scale machine or a batch of components is the
// visual cue in front of each hall. The shop floor faces the viewer (+Z).
function machineScene(rec,k){
  const {box:b,cyl:c,beam:l,ball,tree}=k
  const key=rec.name==='仪表厂'&&rec.id==='gb7514d'?'电能表厂':rec.name
  const N=0x163452,S=0x48637a,L=0xaac4d4,W=0xfff9e6,G=0x66d8ef,A=0x2778d1,J=0x049586,
    Y=0xffba22,O=0xf0651d,R=0xd53b42,P=0x6444be,M=0x91d547,B=0xac5829,D=0x242739
  const pi=Math.PI,tau=pi*2,pair=[-1,1],sin=Math.sin,cos=Math.cos
  const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
  const disk=(col,x,y,z,r,d,n=12)=>c(col,x,y,z,r,d,n).rotateX(pi/2)
  const roll=(col,x,y,z,r,d,n=10)=>c(col,x,y,z,r,d,n).rotateZ(pi/2)
  const cab=(x,y,z,w,h,d,a)=>{
    b(a,x,y,z,w,h,d)
    b(N,x,y+.08*h,z+.5*d,w*.84,h*.48,.05)
    b(G,x-w*.13,y+.14*h,z+.5*d+.03,w*.48,h*.29,.035)
    b(W,x,y+.54*h,z,w+.13,.11,d+.13)
  }
  // Factory architecture changes with the process. Floor coordinates for
  // the display area are [-2.85,2.85] by [-.63,2.58].
  function hall(a,style=0){
    b(S,0,.065,.0,5.96,.13,5.36)
    b(0xdce5e2,0,.15,0,5.85,.06,5.25)
    for(const i of pair)b(a,i*2.77,.19,.91,.09,.025,3.11)
    if(style===1){
      for(const i of pair){
        b(W,i*1.42,1.04,-1.69,2.8,1.76,1.62)
        b(N,i*1.42,1.27,-.85,2.56,.66,.08)
        b(G,i*1.42,1.32,-.8,2.24,.24,.04)
        b(a,i*1.42,2.14,-1.69,2.9,.18,1.86).rotateZ(.19)
        b(L,i*1.42,1.93,-1.68,2.77,.39,1.53)
      }
    }else if(style===2){
      cab(-1.69,1.36,-1.7,2.12,2.4,1.6,a)
      b(W,1.09,.94,-1.8,3.34,1.55,1.42)
      b(a,1.09,1.73,-1.8,3.46,.15,1.66)
      for(const i of pair)b(S,1.08+i*.77,.84,-1.07,1.3,1.31,.09)
      b(N,-1.69,2.74,-1.7,1.08,.32,.87)
      b(G,-1.69,2.91,-1.7,.79,.025,.63)
    }else if(style===3){
      // Overhead traveling crane, trussed supports and hook.
      for(const i of pair){
        b(N,2.51*i,1.56,-1.45,.25,2.82,.26)
        l(a,2.5*i,2.02,-1.44,1.64*i,2.95,-1.44,.19)
        b(S,2.51*i,.28,-1.45,.48,.21,1.08)
      }
      b(a,0,3.05,-1.45,5.71,.44,.55)
      b(W,0,3.31,-1.45,5.79,.09,.62)
      b(N,1.08,2.98,-1.38,.75,.59,.8)
      l(S,1.08,2.7,-1.38,1.08,2.14,-1.38,.06)
      b(O,1.08,2.1,-1.38,.38,.32,.38)
    }else if(style===4){
      b(a,-1.23,1.04,-1.74,3.19,1.78,1.47)
      b(N,-1.23,1.15,-.98,2.82,.46,.1)
      b(W,-1.23,2,-1.74,3.34,.14,1.65)
      for(const i of pair){
        const x=1.59+i*.58,h=2.72+.34*i
        c(L,x,.18+h/2,-1.62,.53,h)
        c(a,x,h-.26,-1.62,.55,.29)
        c(W,x,h+.18,-1.62,.56,.17)
      }
    }else{
      b(W,0,1.04,-1.74,5.52,1.77,1.54)
      b(a,0,1.95,-1.74,5.72,.16,1.82)
      b(N,0,1.37,-.96,5.35,.55,.07)
      repeat(5,i=>b(G,(i-2)*1.04,1.43,-.918,.89,.32,.04))
      b(a,-1.63,2.16,-1.69,1.47,.28,.96)
      b(L,1.63,2.12,-1.7,1.39,.22,.88)
    }
  }
  function belt(a=N,z=.98){
    b(S,0,.45,z,4.95,.46,1.48)
    b(a,0,.68,z,5.18,.15,1.54)
    repeat(7,i=>b(L,(i-3)*.77,.77,z,.12,.055,1.44))
    for(const i of pair)b(Y,2.3*i,.51,z+.764,.27,.26,.07)
  }
  function gate(a,w,h,x=0,z=.59){
    for(const i of pair){
      b(a,x+i*w,.16+h/2,z,.29,h,.77)
      b(S,x+i*w,.34,z,.53,.3,1)
    }
    b(a,x,h+.2,z,w*2+.34,.39,.84)
    b(W,x,h+.23,z+.43,w*1.68,.1,.04)
    b(N,x,h-.23,z,w*1.13,.44,.62)
  }
  function motor(x,y,z,a){
    b(N,x,y-.67,z,1.68,.21,1.33)
    roll(a,x,y,z,.69,1.91)
    for(const i of pair)roll(L,x+i*.91,y,z,.74,.2)
    repeat(4,i=>roll(N,x+(i-1.5)*.39,y,z,.72,.06))
    roll(S,x+1.34,y,z,.24,.77)
    b(a,x,y+.68,z,.76,.29,.71)
  }
  function spool(x,z,r,a,end){
    const y=.2+r
    roll(a,x,y,z,r*.78,1.05)
    for(const i of pair){
      roll(end,x+.55*i,y,z,r,.12)
      roll(N,x+.63*i,y,z,.27,.13,8)
    }
    for(const i of pair)roll(W,x+i*.27,y,z,.79*r,.049)
  }
  function fan(x,y,z,r,a,n=5){
    disk(N,x,y,z,r,.18)
    repeat(n,i=>{
      const t=i*tau/n
      b(a,x+.5*r*sin(t),y+.5*r*cos(t),z+.14,r*.34,r*.83,.13).rotateZ(-t+.26)
    })
    disk(S,x,y,z+.22,r*.24,.24,8)
  }
  function consoleBox(x,z,a){
    b(a,x,.88,z,1.27,1.37,.81)
    b(N,x,1.12,z+.42,1.12,.64,.07)
    b(G,x,1.13,z+.47,.93,.42,.04)
    for(const i of pair)b(i<0?R:Y,x+.27*i,.52,z+.46,.24,.19,.1)
  }
  function gear(x,y,z,r,a){
    disk(a,x,y,z,.84*r,.44)
    repeat(8,i=>{
      const t=i*pi/4
      b(a,x+.86*r*cos(t),y+.86*r*sin(t),z,r*.29,r*.37,.44).rotateZ(t)
    })
    disk(N,x,y,z+.24,r*.46,.09)
    disk(L,x,y,z+.3,r*.23,.19)
  }
  function arm(x,a){
    c(N,x,.4,1,.64,.43)
    c(a,x,.77,1,.52,.38)
    l(a,x,.94,1,x-.53,2.09,1,.43)
    l(a,x-.53,2.09,1,x+.56,2.39,1,.39)
    for(const [dx,y] of [[0,.94],[-.53,2.09],[.56,2.39]]){
      disk(S,x+dx,y,1,.3,.51,8)
      disk(W,x+dx,y,1.27,.17,.09,8)
    }
    l(N,x+.56,2.39,1,x+1.07,1.78,1,.25)
    b(S,x+1.07,1.69,1,.33,.2,.36)
  }
  function hopper(x,z,a,h){
    c(a,x,h-.25,z,.29,.86,10,.86)
    c(W,x,h+.2,z,.88,.16)
    c(N,x,h+.29,z,.75,.05)
    c(S,x,h*.5-.21,z,.21,h-.51)
  }
  function chip(x,y,z,w,d,a=D){
    b(a,x,y,z,w,.32,d)
    b(L,x,y+.17,z,w*.65,.05,d*.62)
    for(const j of pair)repeat(4,i=>b(Y,x+(i-1.5)*w*.23,y-.05,z+j*d*.51,.1,.13,.28))
  }
  function wheels(x,z,y=.63,r=.45){
    for(const i of pair){
      disk(D,x,y,z+i*.84,r,.27)
      disk(L,x,y,z+i*1.01,r*.5,.08,8)
    }
  }
  function vehicle(a,kind){
    b(N,0,.82,.84,4.58,.42,1.54)
    for(const i of pair)wheels(i*1.43,.84)
    if(kind===0){
      b(a,-.15,1.15,.84,4.26,.47,1.57)
      cab(-.2,1.65,.84,2.39,.82,1.49,a)
      b(G,1.03,1.59,.84,.08,.63,1.37).rotateZ(.3)
      b(Y,1.99,1.24,.84,.057,.19,1.32)
    }else{
      cab(1.64,1.57,.84,1.36,1.47,1.64,a)
      b(N,2.33,1.89,.84,.1,.62,1.46)
      b(Y,2.34,1.11,.84,.12,.18,1.38)
      b(L,-.66,1.11,.84,3.14,.16,1.49)
      for(const i of pair)b(S,-.72,1.27,.84+i*.65,2.88,.17,.14)
    }
  }
  function tripod(x,a){
    for(const t of [0,2.09,4.18])l(Y,x,1.81,.8,x+1.1*sin(t),.21,.8+1.1*cos(t),.14)
    c(S,x,1.79,.8,.47,.18)
    b(a,x,2.15,.8,.71,.67,.65)
    disk(N,x,2.23,1.17,.28,.3)
    disk(G,x,2.23,1.32,.19,.03)
  }
  function gauges(a,num){
    repeat(num,i=>{
      const x=(i-(num-1)/2)*1.62
      b(a,x,1.07,.86,1.45,1.72,1)
      disk(N,x,1.3,1.39,.58,.09)
      disk(W,x,1.3,1.46,.46,.07)
      l(R,x,1.3,1.51,x+.29-i*.18,1.6,1.51,.075)
      b(N,x,.53,1.4,.78,.2,.08)
    })
  }
  function shaft(x,y,z,a){
    roll(L,x,y,z,.28,2.4)
    for(const i of pair){
      roll(a,x+i*.65,y,z,.49,.29)
      b(S,x+i*.68,.53,z,.5,.68,1.31)
    }
  }
  function die(a){
    gate(a,1.28,2.43)
    b(S,0,.45,.87,2.31,.42,1.81)
    b(a,0,.73,.87,1.8,.16,1.66)
    b(L,0,1.63,.61,1.2,.73,.72)
    b(N,0,1.28,.64,1.93,.17,1.25)
  }
  switch(key){
    case '铸造厂':
      hall(O,4)
      c(S,-1.08,.89,1,1.03,1.39,12,1.17)
      c(Y,-1.08,1.6,1,1.03,.04)
      c(O,-1.08,1.63,1,.78,.036)
      for(const x of [1.04,2.06]){
        b(N,x,.58,1,.85,.8,1.72)
        repeat(2,i=>c(L,x,.99,.61+i*.78,.27,.11,8))
      }
      break
    case '金属包装厂':
      hall(J,1);belt()
      repeat(5,i=>{
        const x=(i-2)*.91,y=i%2?1.29:.89
        c(i%2?A:O,x,.81+y/2,1,.41,y)
        c(W,x,1.34,1,.42,.25)
        c(L,x,.83+y,1,.43,.09)
      });break
    case '钢结构厂':
      hall(A,3)
      for(const z of [.02,1.75]){
        for(const i of pair)l(S,i*2.38,.32,z,0,1.94,z,.21)
        b(A,0,.31,z,4.98,.22,.25)
        l(N,0,.26,z,0,1.92,z,.15)
      }
      for(const i of [-1,0,1])b(S,i*2.33,i?.31:1.94,.88,.25,.24,2.01)
      break
    case '刀剪厂':
      hall(R,0);belt(L)
      for(const i of pair){
        c(R,-1.34,.91,1+i*.62,.58,.2)
        c(N,-1.34,1.02,1+i*.62,.36,.06)
        b(S,.49,.98+i*.036,1-i*.082,3.65,.14,.31,i*.36)
      }
      c(Y,.19,1.1,1,.17,.12);break
    case '钢丝绳厂':hall(N,3);spool(-1.15,1,1.16,L,R);spool(.85,1,.79,S,Y);break
    case '家具五金厂':
      hall(B,2)
      repeat(4,i=>{
        b(i%2?N:S,-.3,.28,.13+i*.65,4.4,.2,.53)
        b(L,.3,.44,.13+i*.65,4.45,.14,.32)
        for(const j of pair)c(D,.3+j*1.8,.53,.13+i*.65,.09,.05,6)
      });break
    case '压缩机厂':
      hall(G,2)
      for(const i of pair){
        const x=i*1.13
        c(D,x,1,1,.72,1.56);ball(N,x,1.79,1,.73,.33,.73)
        c(L,x,1.25,1,.73,.34)
        l(O,x,1.85,1,x,2.53,1,.14);l(O,x,2.53,1,x+.68,2.53,1,.14)
      };break
    case '机床厂':
      hall(A,1);gate(A,2.03,2.05)
      shaft(-.37,1.09,.98,S);consoleBox(1.87,1.39,W);break
    case '电梯厂':
      hall(P,0)
      for(const i of pair){
        const x=1.13*i
        b(S,x,1.78,1,1.97,3.23,1.44);b(P,x,3.47,1,2.04,.17,1.57)
        for(const s of pair)b(L,x+.43*s,1.56,1.75,.8,2.66,.06)
        b(D,x,3.1,1.74,.69,.21,.09);b(Y,x,3.1,1.79,.27,.14,.025)
      };break
    case '轴承厂':
      hall(N,0)
      for(const x of [-1.25,1.25]){
        c(S,x,.56,.84,1.18,.75);c(N,x,.94,.84,1.03,.06)
        repeat(7,i=>ball(L,x+.8*cos(i*tau/7),.98,.84+.8*sin(i*tau/7),.21))
        c(L,x,.92,.84,.57,.51);c(D,x,1.19,.84,.37,.06)
      };break
    case '减速器厂':hall(O,1);gear(-.79,1.48,.83,1.29,A);gear(1.02,1.13,1,.84,Y);break
    case '机器人厂':hall(N,3);arm(-1.68,O);arm(.68,Y);break
    case '水泵厂':
    case '水泵维修车间':
      hall(key==='水泵厂'?J:Y,key==='水泵厂'?4:3)
      motor(-1.03,1,.95,A)
      disk(J,1.08,1.1,.91,.91,.91)
      disk(L,1.08,1.1,1.56,.48,.49)
      disk(N,1.08,1.1,1.83,.31,.05)
      c(J,1.62,1.99,.9,.33,1.33);c(L,1.62,2.66,.9,.51,.18)
      if(key!=='水泵厂')gear(-1.12,.68,2.09,.48,O)
      break
    case '制冷设备厂':
      hall(G,0);b(W,0,1.17,.68,4.88,1.97,1.96)
      for(const i of pair)fan(i*1.14,1.19,1.72,.92,G);break
    case '水轮机厂':
      hall(A,4);c(N,0,.46,.8,1.52,.49)
      repeat(9,i=>{const t=i*tau/9;b(G,sin(t),1,.8+cos(t),.47,.94,.95,t+.45)})
      c(S,0,1,.8,.63,1.4);c(Y,0,1.83,.8,.34,.45);break
    case '风机设备厂':
      hall(J,0);c(W,-1.06,1.56,.75,.29,2.76,8,.16)
      for(const t of [0,2.09,4.18])l(W,-1.06,2.81,1.04,-1.06+1.61*sin(t),2.81-1.61*cos(t),1.04,.24)
      disk(O,-1.06,2.81,1.04,.24,.43)
      spool(1.5,1,.89,G,J);break
    case '机床部件厂':hall(A,2);shaft(-1.34,1,.38,O);shaft(1.24,1.09,1.49,A);break
    case '起重机厂':
      hall(Y,3)
      for(const i of pair){
        b(Y,1.95*i,1.36,1,.31,2.43,.34);b(S,1.95*i,.35,1,.56,.33,2.1)
        l(Y,i*1.95,2.51,1,0,3.61,1,.17)
      }
      b(Y,0,2.51,1,5.81,.39,.54);cab(-1.34,2.04,1.3,.95,.89,.84,O)
      l(N,.59,2.33,1,.59,1.1,1,.09);b(A,.59,.86,1,2.15,.62,.95);break
    case '输送机厂':hall(J,1);belt();repeat(3,i=>b(B,i*1.61-1.6,1.23,1,1.13,.89,.91));break
    case '风机厂':hall(A,2);disk(A,0,1.51,.64,1.31,1.33);fan(0,1.5,1.37,1.23,W,7);break
    case '包装机械厂':hall(Y,0);belt();gate(O,1.33,2.37);for(const i of pair)b(B,i*1.78,1.14,1.53,.76,.62,.69);break
    case '电影机械厂':
      hall(P,0)
      b(S,0,1.05,.71,2.67,1.72,1.77)
      for(const i of pair){disk(N,.72*i,2.34,.79,.71,.42);disk(L,.72*i,2.34,1.06,.38,.13)}
      disk(N,0,1.15,1.85,.61,.57);disk(G,0,1.15,2.15,.44,.12);break
    case '密封件厂':
      hall(P,2);belt(L)
      repeat(4,i=>{c(N,i*1.19-1.8,.91,1,.53,.28);c(L,i*1.19-1.8,1.06,1,.36,.04)})
      break
    case '模具厂':hall(N,2);die(A);c(S,1.96,.43,1,.56,.5,6);break
    case '半导体设备厂':
      hall(A,0);gate(W,1.55,2.57)
      c(N,-.26,.56,1,1.12,.73);c(P,-.26,.96,1,.93,.08)
      c(L,-.23,1.97,.87,.37,.74);c(A,-.23,1.59,.87,.26,.23);consoleBox(1.91,1.5,G);break
    case '矿机厂':hall(O,3);hopper(-.87,.79,Y,2.55);gear(.88,1.24,1,.99,S);break
    case '纺机厂':
      hall(P,1)
      for(const x of [-2.1,-.7,.7,2.1]){
        c(N,x,.95,.86,.55,1.51);c(x>0?O:G,x,.96,.86,.56,1.21);c(L,x,1.85,.86,.18,.55)
        l(W,x,2.06,.86,x,2.51,.17,.047)
      }
      b(S,0,2.52,.17,4.65,.16,.2)
      break
    case '石油机械厂':
      hall(R,4)
      for(const i of pair)l(S,i*.94,.24,.93,0,2.69,.93,.25)
      b(R,0,2.61,.93,4.8,.41,.7).rotateZ(.19)
      b(O,2.25,2.86,.93,.52,1.33,.84)
      l(S,2.25,.2,.93,2.25,2.48,.93,.13);gear(-1.69,1.02,1,.84,N);break
    case '工程机械厂':
    case '林业机械厂':
    case '农机厂':{
      const farm=key==='农机厂',log=key==='林业机械厂',a=farm?M:log?O:Y
      hall(a,farm?1:log?3:2)
      for(const z of [.47,1.55])b(D,-.93,.62,z,2.79,.74,.43)
      repeat(3,i=>disk(S,-1.87+i, .62,1.81,.28,.11,8))
      b(a,-.91,1.15,.94,2.81,.61,1.4);cab(-.46,1.93,.95,1.35,1.27,1.26,a)
      if(farm){
        l(M,-.36,1.38,1,1.8,.52,1,.47)
        disk(M,1.76,.68,1,.5,2.42);disk(Y,1.76,.68,2.25,.27,.14)
      }else{
        l(a,.17,1.31,1,1.25,2.98,1,.35);l(a,1.25,2.98,1,2.23,1.14,1,.28)
        b(N,2.05,.87,1,.89,.64,1.18).rotateZ(-.32)
        if(log)for(const i of pair)roll(B,1.1,.52,2+i*.26,.25,2.45)
      }
      break
    }
    case '冶金设备厂':
    case '制糖设备厂':
      hall(key==='冶金设备厂'?N:M,key==='冶金设备厂'?3:4)
      gate(key==='冶金设备厂'?O:J,1.72,2.59)
      for(const i of pair)roll(L,0,1.21+i*.46,.96,.41,3.12)
      if(key==='冶金设备厂')b(O,0,1.21,1.41,1.89,.09,2.31)
      else repeat(5,i=>b(M,i*.35-.7,1.21,1.56,.15,.11,1.98))
      break
    case '食品机械厂':
      hall(O,1);c(S,.27,.85,.81,.77,1.3,12,1.32);c(W,.27,1.51,.81,1.24,.1)
      b(O,-1.43,1.53,.81,.68,2.69,.86);b(O,-.5,2.84,.81,2.54,.58,1.15)
      c(N,.25,2.04,.82,.15,1.07);break
    case '缝纫机厂':
      hall(R,2);b(S,0,.47,.83,4.72,.5,1.98)
      b(W,1.39,1.64,.81,1.32,2,1.17);b(W,.03,2.36,.81,3.92,.8,1.19)
      b(R,-1.6,1.98,.81,.67,1.01,1.24);c(L,-1.58,1.11,.8,.076,.79)
      disk(N,1.24,2.28,1.47,.31,.2);c(P,.4,3.03,.81,.27,.52)
      break
    case '建材机械厂':
      hall(Y,1);roll(S,0,1.24,.86,1,4)
      for(const i of pair){roll(O,1.47*i,1.24,.86,1.05,.24);b(N,1.47*i,.47,.86,.72,.5,2.1)}
      break
    case '炼油设备厂':
      hall(O,4)
      for(const i of [-1,0,1]){
        const h=2.22-.76*i
        c(L,1.51*i,.18+h/2,1,.62,h)
        c(S,1.51*i,h+.17,1,.69,.14)
        c(Y,1.51*i,h+.54,1,.27,.71)
        b(O,1.51*i,h*.67,1,.17,.09,1.39)
      };break
    case '塑机厂':hall(P,1);hopper(-1.56,.87,P,2.38);roll(L,.61,.87,.96,.51,3.4);consoleBox(1.96,1.6,O);break
    case '木工机械厂':hall(B,1);belt(B);gear(0,1.28,1.33,.97,L);break
    case '粮机厂':hall(J,4);hopper(-1.14,.85,W,1.87);hopper(.98,.85,J,2.69);break
    case '陶机厂':hall(O,3);die(Y);repeat(4,i=>b(B,2.13,.31+.23*i,1,.85,.19,1.53));break
    case '洗涤机械厂':
      hall(G,1)
      for(const i of pair){
        b(W,i*1.23,1.36,.76,2.27,2.37,1.57)
        disk(L,i*1.23,1.19,1.6,.94,.21)
        disk(N,i*1.23,1.19,1.73,.76,.12)
        disk(G,i*1.23,1.19,1.83,.59,.11)
        b(A,i*1.23,2.29,1.57,1.96,.24,.08)
      };break
    case '电子设备厂':hall(J,0);belt();gate(W,1.75,2.05);b(J,0,.85,1,1.81,.1,1.27);chip(0,1.02,1,.99,.62);break
    case '兽医器械厂':
      hall(G,2);consoleBox(-1.78,.79,A)
      c(S,.79,.63,1,.28,.86);b(W,.79,1.1,1,2.79,.29,1.45)
      l(L,2,.22,-.11,2,2.98,-.11,.16);l(L,2,2.98,-.11,.8,2.98,.76,.16)
      c(W,.79,2.85,.77,.63,.34);c(Y,.79,2.65,.77,.54,.06);break
    case '环保设备厂':
      hall(J,2)
      for(const i of [-1,0,1]){
        c(i?A:G,i*1.24,1.21,.94,.49,2)
        for(const y of [.47,1.97])c(W,i*1.24,y,.94,.51,.18)
      }
      b(N,0,2.38,.94,3.15,.19,.26);break
    case '燃油车厂':hall(R,1);vehicle(R,0);break
    case '货车厂':hall(A,3);vehicle(A,1);break
    case '发动机厂':
    case '船机厂':
      hall(key==='船机厂'?J:R,key==='船机厂'?3:0)
      b(S,0,.94,.87,4.2,1.31,1.49)
      repeat(4,i=>{
        const x=i*1.05-1.56
        c(key==='船机厂'?J:O,x,1.83,.87,.44,.72)
        c(L,x,2.29,.87,.38,.24)
        disk(N,x,1.05,1.68,.37,.23)
      })
      roll(L,0,.59,1.97,.18,4.62);break
    case '汽车零件厂':hall(Y,1);gear(-1.17,1.17,.76,.89,S);shaft(1.07,1.12,1.43,O);break
    case '自行车厂':
    case '电动自行车厂':{
      const electric=key==='电动自行车厂',a=electric?J:R
      hall(a,electric?1:0)
      for(const i of pair){
        disk(D,1.44*i,1.09,.88,.9,.27)
        disk(L,1.44*i,1.09,1.025,.75,.05)
        disk(N,1.44*i,1.09,1.08,.16,.11)
        l(a,1.44*i,1.09,1.13,-.1,.97,1.13,.14)
        l(a,1.44*i,1.09,1.13,1.03*i,2.4,1.13,.13)
        b(N,i*1.03,2.46,1.13,.64,.16,.37)
      }
      l(a,-.89,1.99,1.13,1.15,1.99,1.13,.15)
      l(a,-.89,1.99,1.13,-.1,.97,1.13,.15)
      l(a,-.1,.97,1.13,1.15,1.99,1.13,.15)
      if(electric)b(N,.19,1.48,1.27,.45,1,.36).rotateZ(-.7)
      break
    }
    case '机车厂':
    case '地铁车辆厂':
    case '高铁配件厂':{
      const metro=key==='地铁车辆厂'
      hall(metro?J:A,key==='机车厂'?1:3)
      for(const i of pair)b(S,0,.24,.85+i*.68,5.54,.17,.19)
      for(const x of [-1.77,-.98,.98,1.77])wheels(x,.85,.66,.36)
      b(N,0,1.02,.85,4.64,.32,1.62)
      if(key==='高铁配件厂')shaft(0,1.47,.85,R)
      else{
        b(metro?W:A,0,1.83,.85,4.76,1.5,1.61)
        b(metro?J:Y,0,1.47,1.68,4.68,.21,.05)
        repeat(5,i=>b(N,(i-2)*.94,2.06,1.67,.69,.62,.06))
        b(S,0,2.69,.85,4.69,.24,1.62)
        b(L,.23,2.91,.85,1.95,.26,1.16)
      }
      break
    }
    case '飞机厂':
      hall(A,3);roll(W,0,1.1,.47,.57,4.35);ball(W,2.05,1.1,.47,.86,.58,.58)
      b(A,-1.85,1.88,.47,.86,1.68,.18).rotateZ(.39)
      for(const i of pair){
        b(L,-.22,1.12,.47+i*1.19,1.06,.16,2.39,-i*.43)
        roll(A,.18,.74,.47+i*1.28,.31,1.12)
        b(A,-1.79,1.14,.47+i*.62,.56,.13,1.16,-.43*i)
      }
      repeat(6,i=>disk(N,-1.36+.55*i,1.27,1.02,.091,.07,6));break
    case '电机厂':hall(A,3);motor(-.83,1,.94,A);spool(1.56,1,.96,O,N);break
    case '发电机厂':hall(J,1);motor(.72,1.04,.87,J);consoleBox(-1.35,.88,W);break
    case '线缆厂':
    case '光缆厂':
    case '光纤厂':{
      const a=key==='线缆厂'?O:key==='光纤厂'?G:P
      hall(a,a===O?1:a===G?4:0)
      for(const i of [-1,0,1])spool(1.63*i,.79,1.13-.28*Math.abs(i),a,a===G?W:N)
      break
    }
    case '灯具厂':
      hall(Y,0)
      for(const i of [-1,0,1]){
        const x=i*1.61
        c(S,x,.34,.95,.53,.28)
        c(N,x,1.36,.95,.09,2.03)
        c(i?O:Y,x,2.23-i*.32,.95,.75,.83,10,.29)
        ball(W,x,1.83-i*.32,.95,.35)
      };break
    case '配电设备厂':
      hall(N,2)
      for(const i of [-1,0,1]){
        const x=i*1.72
        b(L,x,1.39,.86,1.54,2.41,1.36)
        b(W,x,1.53,1.57,1.35,1.98,.09)
        b(N,x,2.13,1.64,1.09,.4,.08)
        for(const s of pair)b(s>0?R:M,x+s*.27,2.16,1.69,.17,.2,.05)
        b(Y,x,1.04,1.65,.47,.47,.08)
      };break
    case '传感器厂':
      hall(G,1);belt()
      for(const i of [-1,0,1]){
        c(S,i*1.49,1.2,.92,.51,.81);c(Y,i*1.49,1.67,.92,.54,.19)
        c(N,i*1.49,2.15,.92,.21,.77);ball(R,i*1.49,2.56,.92,.23)
      };break
    case '计算机厂':
      hall(P,0)
      for(const i of [-1,0,1]){
        const x=i*1.66
        b(D,x,1.55,.94,1.44,2.74,1.42)
        repeat(4,j=>{
          b(S,x,.63+j*.57,1.68,1.26,.43,.11)
          b(G,x+.38,.63+j*.57,1.74,.27,.14,.047)
        })
      };break
    case '通信设备厂':
      hall(A,2);consoleBox(-1.39,.92,N)
      for(const i of pair){
        l(L,.98+i*.83,.19,.89,.98,3.59,.89,.17)
        b(W,.98+i*.51,3.04,.89,.34,1.5,.53).rotateZ(-i*.26)
        l(A,.98,3.09,.89,.98+i*.51,3.04,.89,.14)
      }
      b(S,.98,1.33,.89,1.23,.18,.25);ball(R,.98,3.74,.89,.19)
      break
    case '硅片厂':
      hall(P,2);b(S,0,.52,.95,4.91,.66,1.74)
      repeat(8,i=>roll(i%2?P:A,(i-3.5)*.53,1.53,.84,1.19,.14,14));break
    case '硬盘厂':
      hall(A,0);belt();b(D,0,.97,.93,3.19,.34,1.96)
      b(S,0,1.16,.93,2.84,.07,1.62);chip(-.57,1.31,.9,1.15,.92)
      repeat(4,i=>b(Y,1.49,1.22,.47+.28*i,.35,.08,.18));break
    case '扫地机器人厂':
      hall(G,0)
      for(const i of pair){
        c(N,i*1.27,.44,.9,1.14,.49)
        c(W,i*1.27,.79,.9,1.16,.36)
        c(S,i*1.27,1.04,.59,.39,.16)
        c(R,i*1.27,1.14,.59,.32,.099)
        c(G,i*1.27,1.01,1.54,.12,.04)
      };break
    case '电路板厂':
    case '电脑主板厂':
    case '内存条厂':{
      const ram=key==='内存条厂',cpu=key==='电脑主板厂'
      hall(cpu?A:ram?P:J,cpu?1:ram?2:0)
      b(N,0,.34,.96,5,.28,1.72)
      b(cpu?A:J,0,1.39,.89,4.84,ram?1.12:1.94,.2)
      repeat(10,i=>b(Y,(i-4.5)*.42,ram?.95:.61,1.01,.28,.24,.05))
      if(cpu){
        b(L,-.67,1.49,1.08,1.57,1.53,.27);fan(-.67,1.52,1.25,.67,G)
        repeat(3,i=>b(W,.64+.47*i,1.53,1.08,.24,1.3,.21))
      }else repeat(5,i=>{
        b(ram?D:L,(i-2)*.87,1.52,1.08,.62,.62,.21)
        if(!ram)b(Y,(i-2)*.87,1.96,1.01,.09,.65,.04)
      })
      break
    }
    case '电声器件厂':{
      // Cutaway of a loudspeaker, with a separate copper voice coil and magnet.
      hall(A,2)
      c(D,-1.21,.31,1,1.04,.62)
      c(S,-1.21,.79,1,.66,.35)
      c(L,-1.21,1.31,1,.53,.76,16,1.46)
      c(D,-1.21,1.72,1,1.51,.19,16)
      c(S,-1.21,1.86,1,1.24,.13,16)
      c(N,-1.21,1.95,1,.92,.09)
      ball(D,-1.21,2.03,1,.48,.27,.48)
      c(N,1.65,.24,1,1.05,.48)
      c(L,1.65,.56,1,.89,.17)
      c(B,1.65,1.25,1,.68,1.21)
      repeat(6,i=>c(O,1.65,.77+i*.19,1,.716,.134))
      c(Y,1.65,1.89,1,.7,.1);c(N,1.65,1.95,1,.53,.06)
      break
    }
    case '扬声器厂':
    case '元件供应商':{
      const small=key==='扬声器厂',thin=key==='元件供应商'
      hall(thin?J:small?P:N,small?0:thin?4:1)
      if(small)belt()
      repeat(small?3:2,i=>{
        const x=small?1.61*(i-1):2.39*(i-.5),y=small?1.5:1.31,r=small?.69:1.09
        if(!thin)b(N,x,y,.89,2*r,2*r,1.25)
        disk(L,x,y,1.54,r,.27);disk(D,x,y,1.71,.86*r,.16)
        disk(thin?G:small?O:Y,x,y,1.82,r*.66,.15)
        disk(S,x,y,1.94,r*.35,.17)
      });break
    }
    case '电池材料厂':hall(M,4);hopper(-1,.92,S,2.44);spool(1.15,1,1.14,D,M);break
    case '电子材料厂':hall(B,0);repeat(7,i=>b(i%2?O:L,0,.34+.186*i,.89,3.92,.17,2.24,i*.04));break
    case '工控机厂':hall(N,1);belt();consoleBox(-1,1.23,A);consoleBox(1,1.23,L);break
    case '分立器件厂':
    case '发光器件厂':
    case '元件厂':{
      const led=key==='发光器件厂',res=key==='元件厂'
      hall(led?Y:res?R:N,led?0:res?2:1);belt()
      repeat(4,i=>{
        const x=(i-1.5)*1.31
        for(const s of pair)b(L,x+.23*s,1.23,.83,.13,.89,.13)
        if(led){
          c(W,x,1.81,.83,.51,.41);ball([R,M,G,Y][i],x,2.04,.83,.49)
        }else if(res){
          roll(O,x,1.79,.83,.31,.98);for(const s of pair)roll(D,x+s*.28,1.79,.83,.32,.11)
        }else{
          b(D,x,1.87,.83,.97,.82,.46);b(L,x,2.37,.83,.71,.29,.31)
        }
      });break
    }
    case '高纯硅供应商':
      hall(G,4)
      repeat(8,i=>ball(i%2?S:L,(i%4-1.5)*1.2,.995+.13*(i%3),i<4?.21:1.55,.79,.96,.81))
      break
    case '智能水表厂':hall(A,0);gauges(A,2);roll(G,0,.61,.92,.31,4.68);break
    case '光学仪器厂':
      hall(P,2);tripod(-.52,A)
      roll(W,-.29,2.79,.86,.43,2.94)
      roll(N,1.22,2.79,.86,.49,.31);break
    case '仪器厂':
      hall(G,4);c(N,-.53,.38,.93,1.14,.39);c(G,-.53,.63,.93,1,.19)
      b(L,-.53,1.93,.92,.49,2.85,.29);repeat(6,i=>b(i%2?R:A,-.53,1.05+i*.39,1.08,.42,.17,.04))
      consoleBox(1.51,.81,A);break
    case '仪表厂':hall(O,1);gauges(Y,3);break
    case '电能表厂':hall(J,0);for(const i of [-1,0,1])consoleBox(1.61*i,.89,W);break
    case '气象仪器厂':
      hall(G,2);c(S,0,1.58,.87,.11,2.81)
      for(const t of [0,2.09,4.18]){
        const x=1.32*cos(t),z=.83+1.32*sin(t)
        l(S,0,2.88,.87,x,2.88,z,.12);ball(W,x,2.88,z,.45)
      }
      c(O,0,3.16,.87,.29,.48);break
    case '测绘仪器厂':hall(Y,0);tripod(-1.17,Y);tripod(1.1,O);break
    case '废塑料加工厂':
      hall(J,4);belt(M)
      repeat(8,i=>ball([G,A,W,M][i%4],(i%4-1.5)*1.17,1.14,.59+Math.floor(i/4)*.76,.51,.48,.44))
      break
    case '维修车间':hall(O,0);motor(1,1,.91,N);gear(-1.2,.97,.96,.77,Y);break

    case '造船厂':
      hall(Y,3)
      b(A,0,.21,1,5.34,.06,2.45)
      b(R,0,.54,1,4.75,.61,1.69)
      b(N,0,.92,1,5.15,.37,1.91)
      cab(-1.84,1.57,1,1.08,.97,1.69,W)
      b(O,-1.87,2.31,1,.36,.62,.46)
      repeat(3,i=>b([O,J,Y][i],-.61+i*1.11,1.48,1,.98,.74,1.54))
      break
    case '光伏组件厂':
      hall(A,0);belt()
      for(const i of pair){
        const x=i*1.19
        b(W,x,.92,.92,2.22,.22,1.84)
        repeat(6,j=>b(A,x+(j%3-1)*.69,1.05,.5+Math.floor(j/3)*.84,.61,.08,.76))
      }
      break
    case '眼镜厂':
      hall(P,1);belt(L)
      for(const i of pair){
        const x=i*1.11
        c(P,x,.98,.9,.93,.28,14)
        c(D,x,1.12,.9,.8,.07,14)
        b(G,x-.19,1.17,.84,.19,.04,1,.45)
        b(P,x+i*.92,1,.07,.16,.19,2)
      }
      b(P,0,1,.9,.64,.19,.25);break

    default:return false
  }
  return true
}
