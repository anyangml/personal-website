// Representative workshops at the division level. Foreground products are deliberately enlarged.
function productionSite(T, code, models) {
  const existing={'01':'feed','03':'pasture','14':'dairy','39':'assembly','40':'ctrl'}[code]
  if(existing)return models[existing].clone()
  const n=Number(code), site=new T.Group(), cube=new T.BoxGeometry()
  const drum=new T.CylinderGeometry(1,1,1,16), stone=new T.DodecahedronGeometry(1), paints=new Map()
  const half=Math.PI/2, ink=0x213650, steel=0x608097, mist=0xbccbd8, white=0xfffcf3
  const glass=0x196399, blue=0x307ecc, red=0xe5472c, amber=0xffad20, gold=0xffd971
  const teal=0x128f8c, leaf=0x46a257, wood=0x9a5636, pine=0x226948, brass=0xd7803d
  const tan=0xffcc86, cream=0xfce6bb, plum=0x7660c0, azure=0x59cce9, pink=0xf6778c
  const accent=[red,blue,teal,plum,amber,leaf,brass][n%7]
  function group(x=0,y=0,z=0,rot=0,parent=site){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=rot;parent.add(o);return o
  }
  function mesh(g,geo,c,x,y,z,w=1,h=1,d=1){
    if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}))
    const o=new T.Mesh(geo,paints.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
  }
  const box=(g,c,x,y,z,w,h,d)=>mesh(g,cube,c,x,y,z,w,h,d)
  const cyl=(g,c,x,y,z,r,h)=>mesh(g,drum,c,x,y,z,r,h,r)
  const blob=(g,c,x,y,z,w,h,d)=>mesh(g,stone,c,x,y,z,w,h,d)
  const cone=(g,c,x,y,z,r,b,h,k=12)=>mesh(g,new T.CylinderGeometry(r,b,h,k),c,x,y,z)
  const hoop=(g,c,x,y,z,r,t)=>mesh(g,new T.TorusGeometry(r,t,8,24),c,x,y,z)
  function bar(g,c,a,b,w,d=w){
    const s=new T.Vector3(...a),v=new T.Vector3(...b)
    const p=box(g,c,...s.clone().lerp(v,.5),w,s.distanceTo(v),d)
    p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(s).normalize())
    return p
  }
  function canopy(g,c,x,y,z,w,d) {
    for(const s of [-1,1])box(g,c,x,y,z+s*d*.238,w,.122,d*.568).rotation.x=s*.39
  }
  function shed(c,width=5.66,x=0){
    const g=group(x,0,-1.01),h=1.68+(n%3)*.137
    box(g,white,0,h/2,0,width,h,1.887)
    box(g,c,0,.16,0,width+.02,.32,1.92)
    box(g,glass,0,h-.5,0,width+.031,.54,1.932)
    const panes=Math.round(width/.56)
    for(let j=0;j<panes;j++)box(g,white,width*((j+.5)/panes-.5),h-.5,.976,.067,.56,.052)
    const door=width*.294
    box(g,steel,door,.556,1,width*.265,1.112,.066)
    for(let j=1;j<5;j++)box(g,mist,door,.219*j,1.05,width*.242,.043,.039)
    box(g,c,door,1.163,1.12,width*.306,.122,.335)
    if(n%3===0)canopy(g,c,0,h+.187,0,width+.19,2.098)
    else{
      box(g,c,0,h,0,width+.17,.183,2.049)
      box(g,mist,0,h+.107,0,width-.185,.069,1.729)
      if(n%3===1)for(let j=0;j<4;j++){
        const delta=width*.226
        box(g,c,j*delta-delta*1.5,h+.335,0,delta,.096,1.676).rotation.x=.286
        box(g,glass,j*delta-delta*1.5,h+.216,.761,delta-.04,.55,.062)
      }
      else for(const side of [-1,1]){
        box(g,white,width*.268*side,h+.241,-.191,.75,.237,.77)
        cyl(g,steel,width*.268*side,h+.361,-.191,.297,.035)
        box(g,mist,width*.268*side,h+.386,-.191,.579,.045,.082)
      }
    }
  }
  function tower(x,z,r,h,c){
    cyl(site,c,x,h*.48,z,r,h*.96)
    for(const y of [h*.156,h*.79])cyl(site,white,x,y,z,r*1.017,.098)
    cone(site,mist,x,h*.998,z,r*.211,r,.103*h)
    cyl(site,steel,x,h*1.071,z,r*.207,.157)
  }
  function stack(x,z,h) {
    cone(site,steel,x,h*.5,z,.27,.38,h)
    for(const y of [h-.287,h-.759])cyl(site,red,x,y,z,.31,.225)
    cyl(site,ink,x,h,z,.207,.066)
  }
  function wheels(g,x,y,z,r){
    for(const side of [-1,1]){
      cyl(g,ink,x,y,side*z,r,r*.569).rotation.x=half
      cyl(g,mist,x,y,side*(z+r*.31),r*.538,r*.105).rotation.x=half
    }
  }
  function stock(g,c,x,z,r,h){
    cyl(g,c,x,h*.5,z,r,h)
    for(const f of [.088,.892])cyl(g,steel,x,h*f,z,r+.034,.072)
    cyl(g,mist,x,h,z,r,.06)
    cyl(g,c,x,h+.038,z,r*.808,.032)
  }
  // Growing, harvesting, extraction.
  if(n===2){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.508
      box(site,wood,x,.101,0,1.347,.202,4.05)
      for(let j=0;j<3;j++){
        const z=(j-1)*1.298,r=.563-j*.095
        cyl(site,wood,x,.537,z,.085,.722)
        if(i%2===0){
          cone(site,pine,x,r*1.897,z,.053,r,r*2.09,7)
          cone(site,leaf,x,r*3.13,z,.012,r*.811,r*2.3,7)
        }else{
          blob(site,leaf,x,r*1.842,z,r,r*1.252,r)
          blob(site,0x95c646,x-.061,r*2.641,z,r*.811,r*.891,r*.81)
        }
      }
    }
  }else if(n===4){
    box(site,0x37b6d3,0,.112,0,5.741,.224,3.97)
    for(const s of [-1,1]){
      box(site,wood,s*2.889,.172,0,.162,.344,4.276)
      box(site,wood,0,.172,s*2.025,5.866,.344,.157)
    }
    for(let i=0;i<10;i++)box(site,tan,-2.073,.388,-1.872+i*.307,1.869,.126,.284)
    for(let i=0;i<4;i++)box(site,wood,-2.049+i*.518,1.077,-1.44,.08,1.399,.091)
    box(site,cream,-2,1.114,-1.27,1.849,1.497,1.42)
    box(site,glass,-2,1.261,-.546,1.095,.513,.051)
    canopy(site,red,-2,2.038,-1.27,2.126,1.674)
    for(let i=0;i<5;i++){
      const g=group(i%2?1.556:-.125,.27,-1.306+i*.682,i%2?-.51:.362)
      blob(g,i%2?gold:0xf97636,0,0,0,.584,.243,.233)
      cone(g,red,-.561,0,0,.081,.211,.341,3).rotation.z=-half
      blob(g,ink,.242,.159,.067,.057,.066,.061)
      for(const z of [-.318,.361])box(g,0x9aebfb,.037,-.025,z,.432,.043,.054)
    }
  }else if(n===5){
    shed(leaf)
    const g=group(.129,0,.877,-.125)
    box(g,leaf,0,1.08,0,3.997,1.113,1.438)
    box(g,gold,-.188,1.201,0,3.792,.198,1.465)
    wheels(g,-1.23,.4,.734,.4)
    wheels(g,1.046,.691,.68,.691)
    box(g,glass,1.015,1.929,0,1.079,1.09,1.341)
    box(g,leaf,1.015,2.536,0,1.366,.158,1.505)
    cyl(g,ink,-.161,2.148,.306,.075,1.298)
    cyl(g,gold,2.314,.601,0,.44,1.944).rotation.x=half
    for(let i=0;i<9;i++)cyl(g,ink,2.314,.601,(i-4)*.219,.473,.061).rotation.x=half
    box(g,leaf,2.392,.17,0,1.268,.177,1.994)
  }else if([6,8,9,10].includes(n)){
    const c=({6:ink,8:0x96503b,9:0xd28048,10:0xdbcdb8})[n]
    const mine=models.B.clone()
    mine.scale.setScalar(.805);mine.position.set(-.672,0,-.351)
    site.add(mine)
    const convey=group(2.122,.634,-.187)
    for(let i=0;i<3;i++)box(convey,steel,0,.331*i-.121,1.154-i*1.164,1.445,1.026+.662*i,.216)
    box(convey,ink,0,1.125,0,1.448,.207,3.236).rotation.x=.514
    for(let i=0;i<6;i++)blob(convey,c,.111*(i%3-1),.71+i*.26,1.17-i*.462,.469,.377,.444)
    for(let i=0;i<5;i++){
      const r=.398+i*.042
      blob(site,c,2.342-i*.252,.935*r,1.671-i%2*.379,.56,r,.441)
    }
  }else if(n===7||n===11){
    if(n===7){
      const pump=group(-.879,0,-.142,-.264)
      box(pump,ink,0,.157,0,4.039,.314,1.798)
      for(const side of [-1,1])for(const z of [-.67,.67])bar(pump,red,[side*1.01,.238,z],[.23,2.241,z*.37],.198)
      box(pump,ink,.117,2.427,0,4.226,.315,.611).rotation.z=-.216
      box(pump,red,-1.793,2.684,0,.554,1.321,.746).rotation.z=.192
      cyl(pump,red,1.452,.967,0,.617,1.142).rotation.x=half
      bar(pump,steel,[1.859,1.335,.287],[1.856,2.089,.287],.188)
      cyl(pump,steel,-1.992,1.078,0,.056,1.971)
    }else{
      for(const s of [-1,1])for(const z of [-1,1]){
        bar(site,amber,[-1+s*1.273,.042,z*1.18],[-1+s*.341,3.774,z*.273],.178)
        for(let i=0;i<4;i++){
          const y0=.134+i*.897,x0=1.251-i*.216
          bar(site,steel,[-1+s*x0,y0,z*x0*.909],[-1-s*(x0-.208),y0+.883,z*(x0-.21)*.909],.075)
        }
      }
      box(site,red,-1,3.798,0,1.339,.318,1.18)
      cyl(site,ink,-1,1.894,0,.126,3.788)
    }
    tower(1.813,-1.054,.877,2.139,white)
    for(let i=0;i<3;i++)stock(site,i%2?red:ink,1.329+i*.552,.529+i%2*.881,.477,.999)
  }else if(n===12){
    for(let i=0;i<8;i++){
      const r=.701+(i%3)*.312
      blob(site,steel,-2.29+i*.607,.935*r,-1.256,.895,r,.771)
    }
    cyl(site,white,-1.109,.167,.603,1.446,.334)
    cyl(site,azure,-1.109,.326,.603,1.27,.16)
    cyl(site,blue,-1.109,.958,.603,.221,1.262)
    box(site,blue,.57,1.559,.603,3.538,.376,.407)
    tower(2.13,.842,.833,2.18,teal)
    cyl(site,red,.916,1.838,.6,.123,.434)
    hoop(site,red,.916,2.087,.6,.346,.072).rotation.x=half
  }
  // A shared workshop vocabulary keeps the product silhouettes easy to compare.
  if(n>=13){
    if([13,25,26,30,31,32].includes(n)){
      shed(accent,2.599,1.377)
      tower(-.773,-1.101,.73,2.777,n===31?steel:white)
      if(n===13||n===26)tower(-2.285,-1.101,.724,2.512,n===13?tan:teal)
      else{
        stack(-2.527,-1.447,3.789)
        stack(-1.913,-.569,3.066)
      }
      box(site,steel,-.055,2.02,-.607,1.886,.201,.205)
    }else shed(accent)
    const g=group(0,0,1.076)
    switch(n){
      case 13:
      case 30:
        for(let i=0;i<7;i++){
          const a=group(i<4?(i-1.5)*1.32:(i-5)*1.295,i<4?.484:1.244,0,.067,g)
          blob(a,n===13?cream:mist,0,0,0,.744,.518,.943)
          box(a,n===13?red:glass,0,.111,.733,.716,.237,.172)
          if(i>=4) cyl(a,n===13?amber:steel,0,.459,0,.186,.092)
        }
        break
      case 15:
        for(let i=0;i<3;i++){
          const x=i*.999-.28
          cyl(g,amber,x,.736,0,.444,1.472)
          cone(g,amber,x,1.646,0,.198,.446,.353)
          cyl(g,leaf,x,1.963,0,.25,.288)
          cyl(g,cream,x,.793,0,.449,.684)
          blob(g,red,x,.793,.459,.213,.21,.091)
        }
        for(let i=0;i<5;i++){
          const x=-2.401+i*.292,z=(i%2-.5)*.77
          blob(g,i===3?leaf:red,x,.438,z,.426,.468,.417)
          blob(g,pine,x+.155,.877,z,.188,.064,.157)
        }
        break
      case 16:
        for(let i=0;i<6;i++){
          const x=(i-2.5)*.866
          box(g,wood,x,1,0,.078,2,.078)
          for(let j=0;j<2;j++){
            const leafG=group(x,.876,(j-.5)*.713,.044,g)
            leafG.rotation.x=j?-.286:.286
            blob(leafG,i%2?0xbc8637:0xdca54a,0,0,0,.402,.886,.125)
            box(leafG,tan,0,0,.123,.046,1.456,.05)
          }
        }
        box(g,wood,0,1.918,0,5.71,.129,.796)
        break
      case 17:
      case 27:
      case 28:
        for(let i=0;i<4;i++){
          const x=(i-1.5)*1.326,c=n===27?white:n===17?[cream,pink,teal,gold][i]:[blue,plum,red,azure][i]
          cyl(g,wood,x,.968,0,.276,1.936)
          for(const y of [.074,1.698])cyl(g,n===27?cream:tan,x,y,0,.636,.139)
          for(let j=0;j<8;j++)cyl(g,c,x,.247+j*.182,0,.558,.164)
          if(n===27)for(let j=0;j<2;j++)box(g,red,x,.897,.563,j?.15:.621,j?.621:.15,.061)
        }
        break
      case 18:
        for(let i=0;i<3;i++){
          const h=group((i-1)*1.84,1.146,0,0,g),c=[red,blue,plum][i]
          h.rotation.x=-.42
          box(h,c,0,0,0,1.067,1.711,.243)
          for(const s of [-1,1])box(h,c,s*.599,.428,0,.49,.759,.228).rotation.z=s*.557
          box(h,white,0,.74,.135,.463,.187,.084)
          box(h,gold,0,.072,.139,1.079,.177,.082)
          for(const s of [-1,1])box(g,steel,(i-1)*1.84+s*.39,.203,.36,.102,.406,.106)
        }
        break
      case 19:
        for(let i=0;i<3;i++){
          const x=(i-1)*1.639,c=[teal,red,amber][i]
          box(g,c,x,.974,0,1.273,1.59,.908)
          box(g,ink,x,2.36,0,.691,.112,.109)
          for(const s of [-1,1]){
            box(g,steel,x+s*.292,2.026,0,.076,.672,.096)
            cyl(g,ink,x+s*.426,.156,0,.156,.518).rotation.x=half
          }
          for(let j=-2;j<=2;j++)box(g,white,x+.214*j,.974,.459,.044,1.362,.026)
        }
        break
      case 20:
      case 31:
      case 32:
        for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
          const c=n===20?tan:n===31?steel:0xd9733f
          box(g,c,0,j*.423+.217,(k-(2-j)/2)*.61,5.144,.38,.535)
          for(const s of [-1,1])box(g,ink,s*1.49,j*.423+.217,(k-(2-j)/2)*.61,.182,.409,.562)
        }
        break
      case 21:
        box(g,wood,0,1.554,0,4.246,.253,1.896)
        for(const s of [-1,1])for(const z of [-.709,.709])box(g,brass,s*1.832,.746,z,.202,1.492,.222)
        for(let j=0;j<3;j++){
          box(g,tan,-1.215,.539+j*.371,0,1.073,.333,1.545)
          box(g,ink,-1.215,.539+j*.371,.801,.328,.067,.073)
        }
        break
      case 22:
      case 42:
        for(let i=0;i<5;i++){
          const x=(i<3?i-1:i-3.5)*1.607,y=i<3?.646:1.856
          box(g,n===22?tan:steel,x,y,0,1.53,1.182,1.388)
          if(n===22){
            box(g,brass,x,y,0,.298,1.199,1.406)
            box(g,white,x-.465,y+.064,.709,.457,.312,.068)
          }else for(let k=0;k<4;k++)box(g,k%2?ink:mist,x-.589+k*.381,y,0,.208,1.277,1.456).rotation.z=.086
        }
        break
      case 23:
        for(let i=0;i<6;i++){
          const book=group(0,.166+i*.335,0,i%3*.094-.106,g)
          const c=[blue,red,teal,amber,plum,leaf][i]
          box(book,c,0,0,0,3.841,.329,1.689)
          box(book,white,.053,0,.046,3.762,.208,1.632)
        }
        break
      case 24:
      case 41:
        for(let i=0;i<4;i++){
          const rod=group(0,.183+i*.427,.461-i*.253,0,g),c=[red,teal,plum,amber][i]
          if(n===24){
            cyl(rod,c,-.313,0,0,.161,4.241).rotation.z=half
            cone(rod,steel,2.062,0,0,.032,.161,.536).rotation.z=-half
            cyl(rod,ink,-1.657,0,0,.183,1.581).rotation.z=half
            box(rod,white,-1.74,.191,0,1.154,.064,.077)
          }else{
            box(rod,c,-.779,0,0,3.477,.286,.314)
            box(rod,c,1.68,0,-.208,1.887,.319,.504)
            for(let j=0;j<9;j++)box(rod,cream,.901+j*.192,0,.313,.142,.244,.561)
          }
        }
        for(const side of [-1,1])box(g,wood,side*1.866,.701,-.476,.106,1.402,.122)
        break
      case 25:
      case 26:
        for(let i=0;i<4;i++){
          const x=(i-1.5)*1.342,c=n===25?ink:[blue,red,teal,gold][i]
          stock(g,c,x,0,.575,1.632)
          cyl(g,n===25?amber:white,x,.79,0,.586,.684)
          if(n===26)hoop(g,steel,x,1.521,0,.609,.046)
          else cyl(g,amber,x+.264,1.71,0,.094,.157)
        }
        break
      case 29:
      case 34:
        for(let i=0;i<3;i++){
          const x=(i-1)*1.786
          if(n===29){
            for(const f of [-1,0,1])hoop(g,ink,x,.876,f*.227,.623,.235)
            for(let j=0;j<18;j++){
              const a=j*Math.PI/9
              box(g,0x364767,x+.845*Math.cos(a),.876+.845*Math.sin(a),0,.067,.131,.689).rotation.z=a
            }
          }else{
            for(const r of [.365,.797])hoop(g,steel,x,.9,0,r,.103)
            for(let j=0;j<9;j++){
              const a=j*Math.PI*2/9
              blob(g,mist,x+.586*Math.cos(a),.9+.586*Math.sin(a),0,.169,.169,.154)
            }
          }
        }
        break
      case 33:
        for(let j=0;j<2;j++){
          const f=group((j-.5)*2.557,1.185,0,0,g)
          f.rotation.x=-.28
          box(f,azure,0,0,0,2.315,2.339,.064)
          for(const s of [-1,1])box(f,white,0,s*1.126,0,2.411,.145,.234)
          for(const s of [-1,0,1])box(f,white,s*1.155,0,0,.132,2.366,.236)
          box(f,white,0,.362,0,2.386,.124,.244)
        }
        break
      case 35:
        for(const x of [-2.023,0,2.023]){
          cyl(g,mist,x,.762,0,.59,1.524)
          cone(g,steel,x,1.651,0,.313,.593,.268)
          cyl(g,teal,x,1.84,0,.333,.114)
          cyl(g,steel,x,2.049,0,.082,.383)
          for(let i=0;i<4;i++){
            const f=(i-1.5)*.256
            cyl(g,steel,x+f,1.186,.624,.099,.611)
            cyl(g,ink,x+f,1.546,.624,.104,.161)
            bar(g,ink,[x+f,.882,.624],[x,.414,.623],.049)
          }
        }
        box(g,steel,0,2.269,0,4.491,.127,.163)
        break
      case 36:
        box(g,teal,0,.773,0,4.857,.716,1.671)
        prismCar()
        for(const s of [-1,1]){
          wheels(g,s*1.473,.464,.776,.464)
          box(g,white,2.428,.846,s*.528,.069,.223,.427)
          box(g,red,-2.428,.837,s*.491,.07,.313,.452)
          box(g,teal,-.381,1.432,s*.748,.144,.806,.066)
        }
        box(g,teal,-.219,1.888,0,1.846,.098,1.478)
        break
      case 37:
        for(const x of [-2.18,-1.42,1.097,1.878])wheels(g,x,.226,.588,.226)
        box(g,white,-.506,.918,0,4.346,1.243,1.537)
        box(g,blue,-.506,.586,0,4.368,.159,1.572)
        blob(g,white,1.619,.898,0,1.442,.722,.897)
        blob(g,glass,1.844,1.246,0,.853,.378,.798)
        for(let i=0;i<7;i++)box(g,glass,-2.371+i*.545,1.118,0,.432,.449,1.548)
        for(const s of [-1,1])box(g,steel,-.145,1.677+s*.124,0,1.443,.097,.19).rotation.z=s*.196
        break
      case 38:
      case 43:
        box(g,ink,-.396,.107,0,3.416,.214,1.558)
        cyl(g,blue,-.421,.952,0,.837,2.769).rotation.z=half
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8
          box(g,glass,-.42,.952+.886*Math.sin(a),.886*Math.cos(a),2.305,.117,.119).rotation.x=-a
        }
        box(g,blue,-.72,1.918,0,1.186,.493,1.036)
        if(n===38){
          cyl(g,steel,1.562,.95,0,.242,1.487).rotation.z=half
          cyl(g,mist,1.011,.95,0,.698,.326).rotation.z=half
        }else{
          cyl(g,teal,1.682,.846,0,.834,1.548).rotation.x=half
          for(const h of [1.828,2.161])cyl(g,mist,1.682,h,0,.453,.158)
          cyl(g,steel,1.682,1.819,0,.31,.642)
          cyl(g,steel,1.682,.868,.76,.491,.275).rotation.x=half
          cyl(g,ink,1.682,.868,.914,.339,.056).rotation.x=half
        }
        break
    }
    function prismCar(){
      const shape=new T.Shape([[-1.916,1.098],[-1.112,1.855],[.669,1.855],[1.652,1.098]].map(p=>new T.Vector2(...p)))
      mesh(g,new T.ExtrudeGeometry(shape,{depth:1.469,bevelEnabled:false}),ink,0,0,-.7345)
    }
  }
  return site
}
