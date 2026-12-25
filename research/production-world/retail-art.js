// Storefronts face +Z. The oversized signs are tilted so they also read from above.
// world.lensModel fits and bakes each group once, then reuses the geometry.
function retailArt(T){
  const shops={},paints=new Map(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0)
  const drum=new T.CylinderGeometry(1,1,1,12),half=Math.PI/2,pair=[-1,1]
  const round=new T.DodecahedronGeometry(1)
  const ivory=0xfffbeb,cream=0xffdda4,sand=0xe8ad60,wood=0xb66636,ink=0x193951
  const sky=0x76d9f7,ice=0xb7f1f9,glass=0x246488,blue=0x2068d3,violet=0x8451c4
  const green=0x088264,mint=0x58d8ac,leaf=0x62b434,lime=0xbbda3b
  const yellow=0xffcf2d,orange=0xff7b27,red=0xeb3f38,rose=0xe83975,pink=0xffa3ae
  const shop=id=>shops[id]=new T.Group()
  function add(g,m,x,y,z){
    m.position.set(x,y,z);g.add(m);return m
  }
  function group(g,x,y,z,s=1,angle=0){
    const o=add(g,new T.Group(),x,y,z)
    o.scale.setScalar(s);o.rotation.y=angle;return o
  }
  function part(g,geo,c,x,y,z,w,h,d){
    if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}))
    const o=add(g,new T.Mesh(geo,paints.get(c)),x,y,z)
    o.scale.set(w,h,d);return o
  }
  const box=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
  const puff=(g,c,x,y,z,w,h=w,d=w)=>part(g,ball,c,x,y,z,w,h,d)
  const disk=(g,c,x,y,z,r,t)=>part(g,drum,c,x,y,z,r,t,r).rotateX(half)
  function fruitCrate(g,x,z,s,c){
    const a=group(g,x,0,z,s)
    box(a,wood,0,.26,0,1.26,.52,.85)
    box(a,sand,0,.5,0,1.34,.15,.92)
    for(let k=0;k<6;k++)puff(a,c,(k%3-1)*.38,.65,(k<3?-.19:.19),.245)
    box(a,ivory,0,.36,.453,.38,.17,.046)
  }
  function bottle(g,c,x,y,z,s=1){
    const b=group(g,x,y,z,s)
    part(b,drum,c,0,.21,0,.137,.42,.137)
    part(b,drum,ivory,0,.486,0,.073,.14,.073)
    part(b,drum,red,0,.564,0,.09,.052,.09)
    part(b,drum,ivory,0,.221,0,.142,.137,.142)
  }
  function shopper(g,x,z,c,angle){
    const p=group(g,x,0,z,1,angle)
    for(const i of pair){
      box(p,ink,.097*i,.31,0,.15,.3,.17)
      box(p,c,.242*i,.64,.05,.12,.17,.26)
    }
    box(p,c,0,.581,0,.41,.42,.31)
    puff(p,cream,0,.98,0,.283,.32,.295)
    puff(p,ink,0,1.103,-.036,.321,.277,.328)
    for(const i of pair)box(p,ink,.085*i,.976,.224,.036,.06,.052)
  }
  // Open supermarket. The back wall is a chilled case, with low aisles in
  // front, produce by the entrance and the checkout on the right.
  {
    const g=shop('superstore')
    box(g,green,0,.066,0,6.46,.132,4.84)
    box(g,ivory,0,.15,0,6.4,.05,4.79)
    box(g,green,0,1.32,-2.24,6.42,2.43,.29)
    box(g,mint,0,2.515,-2.12,6.5,.117,.503)
    for(const i of pair){
      box(g,ivory,i*3.085,.64,0,.202,1.02,4.51)
      box(g,green,i*3.085,1.168,0,.26,.125,4.57)
      box(g,yellow,i*3.085,1.04,.13,.218,.083,4.26)
      box(g,green,i*3.085,1.63,-1.993,.23,.96,.267)
      for(let k=0;k<3;k++)box(g,ivory,i*(1.92+k*.385),2.272,-2.084,.231,.12,.042)
    }
    const fridge=[sky,ice,blue,mint]
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.47
      box(g,glass,x,1.066,-1.943,1.45,1.844,.42)
      box(g,fridge[i],x,1.938,-1.747,1.45,.187,.648)
      box(g,ice,x-.655,1.09,-1.534,.069,1.566,.44)
      for(let k=0;k<3;k++){
        const y=.3+k*.515
        box(g,ivory,x,y,-1.548,1.45,.057,.532)
        for(let j=-1;j<=1;j++){
          const tint=[sky,ivory,blue,mint][(i+k+4+j)%4]
          const a=x+j*.378
          box(g,tint,a,y+.227,-1.526,.306,.383,.32)
          box(g,tint===ivory?blue:ivory,a,y+.289,-1.363,.31,.098,.03)
        }
      }
    }
    // Shopping basket with two pivoting handles and bright groceries.
    const sign=group(g,0,2.94,-1.79)
    sign.rotation.x=-.5
    box(sign,green,0,.03,0,2.42,1.274,.163)
    puff(sign,red,-.33,.361,.181,.332)
    puff(sign,leaf,-.214,.648,.187,.174,.091,.11).rotation.z=.58
    box(sign,ivory,.219,.39,.194,.324,.566,.217).rotation.z=-.13
    box(sign,blue,.261,.673,.194,.341,.094,.251).rotation.z=-.13
    for(const i of pair)box(sign,ivory,i*.627,.415,.29,.1,.899,.092).rotation.z=-i*.51
    box(sign,yellow,0,-.165,.331,1.68,.678,.187)
    box(sign,orange,0,.15,.348,1.897,.176,.198)
    for(let i=-2;i<=2;i++)box(sign,green,i*.278,-.191,.428,.106,.374,.045)
    for(const [x,c] of [[-.82,orange],[.52,blue],[1.89,green]]){
      box(g,c,x,.545,.009,.744,.74,1.795)
      box(g,ivory,x,.927,.009,.817,.077,1.886)
      box(g,yellow,x,.699,.91,.473,.16,.046)
      for(let j=0;j<5;j++){
        const z=(j-2)*.35
        if(c===green){
          for(const i of pair)bottle(g,j<2?mint:orange,x+i*.159,.957,z,.953)
        }else{
          const tint=j<2?c:c===blue?rose:yellow
          box(g,tint,x,1.178,z,.59,.442,.3)
          box(g,ivory,x,1.343,z,.602,.091,.309)
        }
      }
    }
    const stall=group(g,-2.411,.175,.21,1,half)
    for(let i=-1;i<=1;i++)fruitCrate(stall,i*1.07,0,.763,[orange,lime,red][i+1])
    const till=group(g,1.768,.175,1.822)
    box(till,green,0,.352,0,2.137,.704,.757)
    box(till,ivory,0,.711,0,2.222,.104,.817)
    box(till,ink,-.318,.774,0,1.321,.045,.65)
    box(till,ink,.533,.968,0,.093,.389,.09)
    box(till,ink,.533,1.254,0,.759,.516,.127).rotation.x=-.27
    box(till,sky,.533,1.274,.073,.628,.383,.054).rotation.x=-.27
    box(till,yellow,-.561,.903,.011,.417,.249,.369)
    shopper(g,2.491,1.114,red,-.56)
    shopper(g,-1.044,1.812,blue,1.18)
    // Low wheeled cart with a scarlet push bar.
    const cart=group(g,-.319,.177,1.84,1,.093)
    for(const i of pair){
      disk(cart,ink,.337*i,.112,.213,.117,.111)
      box(cart,sky,.415*i,.387,0,.055,.454,.524)
    }
    box(cart,glass,0,.328,0,.827,.183,.497)
    box(cart,sky,0,.603,0,.941,.088,.588)
    box(cart,red,-.534,.693,0,.209,.082,.579)
    for(let k=-1;k<=1;k++)puff(cart,[red,lime,yellow][k+1],k*.214,.693,.01,.171)
  }
  function facade(id,c,trim=ivory){
    const g=shop(id)
    box(g,ivory,0,1.111,-.804,5.928,2.222,2.481)
    box(g,c,0,.147,-.785,5.989,.295,2.576)
    box(g,glass,0,1.137,.46,5.603,1.648,.127)
    for(let j=-2;j<=2;j++){
      const x=j*1.087
      box(g,sky,x-.339,1.153,.535,.203,1.442,.04)
      box(g,trim,x+.49,1.117,.563,.082,1.697,.126)
    }
    box(g,c,0,2.243,-.718,6.143,.421,2.91)
    box(g,trim,0,2.488,-.739,5.818,.096,2.572)
    return g
  }
  function canopy(g,c,trim=ivory){
    for(let i=-5;i<=5;i++){
      const tint=i%2?c:trim
      box(g,tint,i*.551,2.127,.981,.551,.145,1.105).rotation.x=.349
      box(g,tint,i*.551,1.87,1.458,.551,.231,.142)
    }
  }
  function machine(g,x,z,s,c){
    const a=group(g,x,0,z,s)
    box(a,c,0,1.557,0,2.164,3.114,1.557)
    box(a,ivory,0,2.01,.796,1.969,1.881,.141)
    for(let j=0;j<3;j++)for(let k=0;k<5;k++){
      const color=[blue,red,yellow,mint,orange][(k+j)%5]
      part(a,drum,color,(k-2)*.373,1.489+.566*j,.917,.144,.395,.144)
      box(a,ink,(k-2)*.373,1.231+.566*j,.867,.153,.07,.046)
    }
    box(a,ink,-.244,.436,.785,1.465,.382,.072)
    box(a,ink,.744,.681,.785,.396,.639,.119)
    box(a,sky,.744,.788,.85,.301,.228,.033)
  }
  {
    const g=facade('quickmart',green)
    box(g,orange,0,2.302,.754,6.156,.114,.099)
    box(g,ivory,0,2.156,.754,6.156,.132,.099)
    machine(g,-2.009,.995,.664,red)
    const sign=group(g,0,2.819,.268,1)
    sign.rotation.x=-.613
    disk(sign,orange,0,0,0,.936,.192)
    disk(sign,ivory,0,0,.103,.755,.123)
    box(sign,green,.184,.017,.186,.53,.142,.104)
    box(sign,green,0,.225,.186,.16,.518,.104)
    for(let i=0;i<4;i++)bottle(g,[sky,red,orange,mint][i],.917+i*.482,.585,1.093,1.43)
    box(g,cream,1.638,.293,1.092,2.049,.586,.862)
    shopper(g,-.323,1.365,blue,.87)
  }
  {
    const g=shop('vendingShop')
    machine(g,-1.18,0,1,red)
    machine(g,1.18,0,1,blue)
    box(g,ink,0,3.22,.321,5.17,.213,2.545)
    box(g,yellow,0,3.22,1.596,5.17,.201,.045)
    shopper(g,1.36,1.449,green,-1.26)
  }
  {
    const g=facade('fruitStand',leaf,cream)
    canopy(g,leaf)
    for(let i=-1;i<=1;i++)fruitCrate(g,1.919*i,1.38,1.348,[orange,lime,red][i+1])
    for(const i of pair)puff(g,red,.348*i,3.058,-.53,.963,.917,1.007)
    box(g,wood,0,3.936,-.737,.132,.663,.123).rotation.z=.171
    puff(g,leaf,.563,4.012,-.673,.646,.241,.287).rotation.z=.412
    puff(g,ivory,-.63,3.57,.089,.17,.104,.163)
  }
  {
    const g=facade('apparelShop',rose,pink)
    canopy(g,rose)
    const tee=group(g,0,3.171,-.237)
    tee.rotation.x=-.624
    box(tee,pink,0,0,0,1.46,1.58,.318)
    for(const i of pair)box(tee,pink,.898*i,.41,0,.618,.675,.278).rotation.z=-.52*i
    disk(tee,rose,0,.787,0,.282,.33)
    box(tee,rose,0,-.432,.168,1.469,.175,.048)
    for(const x of [-1.678,1.678]){
      box(g,ink,x,1.316,1.429,2.295,.077,.073)
      for(const i of pair)box(g,ink,x+.976*i,.658,1.429,.077,1.316,.073)
      for(let i=-2;i<=2;i++){
        box(g,ivory,x+.337*i,1.238,1.429,.1,.243,.094)
        box(g,[red,pink,yellow,mint,blue][i+2],x+.337*i,.719,1.429,.277,.831,.724).rotation.y=.257
      }
    }
  }
  {
    const g=facade('gadgetShop',ink,blue)
    for(const i of pair){
      const phone=group(g,i*.861,2.684,-.352,1,i*.11)
      phone.rotation.x=-.678
      box(phone,ink,0,0,0,1.491,2.598,.295)
      box(phone,i<0?sky:violet,0,.017,.156,1.282,2.37,.04)
      box(phone,ink,0,1.153,.193,.533,.161,.041)
      for(let k=-1;k<=1;k++)box(phone,[yellow,red,green][k+1],k*.386,-.91,.194,.252,.25,.036)
      box(g,ivory,i*1.904,.378,1.333,1.784,.755,1.119)
      box(g,ink,i*1.904,1.255,1.333,1.508,1.074,.122).rotation.x=-.28
      box(g,sky,i*1.904,1.274,1.424,1.35,.922,.084).rotation.x=-.28
    }
  }
  {
    const g=facade('applianceShop',sky)
    for(const i of pair){
      const a=group(g,1.39*i,0,1.571,1.228)
      box(a,ivory,0,1.17,0,1.932,2.34,1.467)
      box(a,ink,0,2.096,.742,1.872,.341,.043)
      disk(a,sky,.568,2.094,.807,.123,.112)
      disk(a,glass,0,1.051,.777,.788,.121)
      disk(a,ice,0,1.051,.852,.683,.084)
      disk(a,blue,0,1.051,.91,.489,.089)
    }
    box(g,ivory,0,2.951,-.636,4.37,.834,1.23)
    box(g,glass,0,2.816,-.012,3.864,.128,.052)
  }
  function parcel(g,x,y,z,s){
    const a=group(g,x,y,z,s)
    box(a,sand,0,.484,0,1.192,.968,1.122)
    box(a,wood,0,.492,0,.194,.99,1.138)
    box(a,ivory,.323,.719,.567,.346,.256,.042)
  }
  {
    const g=facade('parcelShop',orange,cream)
    const laptop=group(g,0,2.378,-.6)
    laptop.rotation.x=-.522
    box(laptop,ink,0,.424,0,3.631,2.192,.237)
    box(laptop,sky,0,.408,.125,3.351,1.935,.075)
    box(laptop,ivory,0,.395,.211,1.466,1.136,.186)
    for(const i of pair)box(laptop,ivory,.293*i,1,.211,.095,.31,.121)
    box(laptop,ivory,0,1.187,.211,.682,.106,.121)
    box(laptop,orange,0,.4,.322,1.178,.307,.066)
    for(const [x,z,s] of [[-2.09,1.234,1.268],[-.948,1.449,.612],[1.512,1.332,.929],[2.531,1.217,.679]])parcel(g,x,0,z,s)
    parcel(g,-2.069,1.235,1.277,.697)
    shopper(g,.245,1.512,orange,-.386)
  }
  {
    const g=shop('fuelShop')
    box(g,0xa5b9ba,0,.067,0,6.312,.132,4.414)
    box(g,ivory,0,3.257,-.703,6.168,.424,2.869)
    box(g,red,0,3.355,-.703,6.215,.281,2.893)
    box(g,yellow,0,3.189,-.703,6.223,.078,2.898)
    const sign=group(g,0,3.506,.231)
    sign.rotation.x=-.628
    disk(sign,red,0,0,0,.757,.17)
    disk(sign,yellow,0,-.104,.111,.371,.099)
    box(sign,yellow,0,.109,.111,.502,.502,.093).rotation.z=.785
    for(const i of pair){
      const a=group(g,i*1.688,0,-.31)
      box(a,ivory,0,1.526,-.902,.421,3.026,.467)
      box(a,ivory,0,.231,.633,2.014,.193,1.592)
      box(a,red,0,1.163,.618,1.136,1.713,.722)
      box(a,ivory,0,1.598,.618,1.283,.912,.78)
      box(a,ink,0,1.61,1.029,.998,.577,.102)
      box(a,mint,0,1.718,1.092,.788,.218,.042)
      box(a,ink,.675,.913,.941,.086,.843,.085)
      box(a,ink,.848,.995,.941,.086,1.006,.085)
      box(a,ink,.761,.502,.941,.207,.087,.085)
      box(a,green,.733,1.541,.954,.372,.141,.147).rotation.z=-.371
      for(let k=-1;k<=1;k++)box(a,yellow,.467*k,.155,1.985,.236,.056,.715).rotation.y=.483
    }
  }
  {
    const g=facade('streetShop',violet,cream)
    canopy(g,violet)
    for(const i of pair){
      const bag=group(g,1.667*i,0,1.323,1,.148*i)
      const c=i<0?yellow:mint
      box(bag,c,0,.787,0,1.483,1.574,.928)
      box(bag,ivory,0,.339,0,1.5,.227,.937)
      for(const k of pair)box(bag,ink,.288*k,1.723,.224,.081,.48,.086)
      box(bag,ink,0,1.958,.224,.658,.093,.089)
    }
    const ribbon=group(g,0,2.816,-.546)
    ribbon.rotation.x=-.577
    box(ribbon,rose,0,0,0,1.981,1.21,.68)
    box(ribbon,yellow,0,0,0,.291,1.234,.707)
    box(ribbon,yellow,0,.118,0,2.022,.167,.707)
    for(const i of pair)puff(ribbon,yellow,i*.311,.755,0,.416,.198,.216).rotation.z=.473*i
  }
  {
    const g=facade('freshShop',wood,cream)
    canopy(g,orange,cream)
    const basket=group(g,0,2.681,-.494)
    basket.rotation.x=-.34
    for(let i=-1;i<=1;i++){
      const egg=part(basket,round,i?ivory:cream,i*.739,.596,0,.472,.677,.46)
      egg.rotation.z=-i*.383
    }
    for(let j=0;j<3;j++)box(basket,j===1?wood:sand,0,.168*j,.14,2.393+.161*j,.17,1.163)
    for(const i of pair)box(basket,wood,i*.927,.15,.751,.127,.537,.092).rotation.z=-i*.172
    for(const i of pair){
      const stand=group(g,i*1.754,0,1.334,1,i*.091)
      box(stand,wood,0,.328,0,2.159,.656,1.231)
      box(stand,sand,0,.682,0,2.268,.137,1.319)
      for(let j=-1;j<=1;j++){
        if(i<0){
          box(stand,cream,j*.657,1.242,0,.584,.956,.761)
          box(stand,red,j*.657,1.411,0,.599,.153,.781)
          box(stand,wood,j*.657,1.73,0,.576,.117,.164)
        }else{
          for(const k of pair)puff(stand,j?lime:leaf,j*.657,.961,k*.302,.376,.369,.362)
        }
      }
    }
  }
  {
    const g=facade('homeShop',0xb44330,sand)
    const house=group(g,0,2.987,-.664)
    house.rotation.x=-.409
    box(house,ivory,0,0,0,2.156,1.289,.864)
    box(house,ivory,0,.621,0,.856,.856,.851).rotation.z=Math.PI/4
    box(house,glass,-.447,-.171,.458,.522,.923,.121)
    box(house,sky,.442,.027,.458,.478,.477,.121)
    box(house,wood,.848,.773,-.153,.318,.906,.521)
    for(const i of pair)box(house,red,i*.644,.751,0,1.661,.262,1.217).rotation.z=-i*.584
    // A two-seater sofa and reading lamp in front of the shop.
    const sofa=group(g,-.413,0,1.641,1,-.067)
    box(sofa,wood,0,.212,0,3.61,.339,1.313)
    box(sofa,green,0,.903,-.452,3.956,1.376,.618)
    for(const i of pair){
      box(sofa,mint,i*.811,.563,.171,1.594,.454,1.128)
      box(sofa,green,i*1.832,.687,.167,.414,.912,1.248)
      box(sofa,i<0?cream:orange,i*1.105,1.067,.029,.643,.587,.305).rotation.z=i*.233
    }
    part(g,drum,ink,2.376,.084,1.416,.389,.168,.389)
    box(g,wood,2.376,1.017,1.416,.092,1.994,.092)
    part(g,new T.CylinderGeometry(.331,.551,.697,10),cream,2.376,1.956,1.416,1,1,1)
  }
  {
    const g=facade('careShop',0x149eb0,ice)
    canopy(g,mint)
    const soap=group(g,0,3.072,-.538)
    soap.rotation.x=-.503
    part(soap,drum,ivory,0,-.176,0,.669,1.254,.669)
    part(soap,drum,mint,0,-.167,0,.689,.693,.689)
    disk(soap,ivory,0,-.128,.693,.225,.109)
    part(soap,drum,green,0,.516,0,.267,.261,.267)
    part(soap,drum,ivory,0,.802,0,.126,.339,.126)
    box(soap,green,.241,1.002,0,1.006,.157,.231)
    box(soap,green,.718,.948,0,.153,.269,.23)
    for(const [x,y,r] of [[-1.218,.039,.346],[-.989,.654,.181],[1.129,-.151,.237]])puff(soap,sky,x,y,.086,r)
    for(const i of pair){
      box(g,ivory,i*1.731,.311,1.35,1.959,.622,.961)
      for(let k=-1;k<=1;k++)bottle(g,[pink,mint,sky][k+1],i*1.731+k*.54,.621,1.358,1.663)
    }
  }
  {
    const g=facade('sportsShop',blue,orange)
    const seam=new T.TorusGeometry(.966,.042,4,18)
    function basketball(x,y,z,s){
      const a=group(g,x,y,z,s)
      part(a,round,orange,0,0,0,1,1,1)
      for(const angle of [.34,1.05,2.701]){
        const loop=part(a,seam,ink,0,0,0,1,1,1)
        loop.rotation.set(-.614,angle,.413)
      }
      part(a,seam,ink,0,0,0,1,1,1).rotation.x=1.201
    }
    basketball(0,3.116,-.561,1.068)
    const hoop=new T.TorusGeometry(.572,.068,5,16)
    box(g,ink,1.687,1.176,1.087,.119,2.352,.146)
    box(g,ivory,1.687,2.158,1.087,1.998,1.212,.115)
    box(g,red,1.687,2.107,1.168,.933,.685,.085)
    box(g,ivory,1.687,2.107,1.231,.768,.497,.061)
    part(g,hoop,red,1.687,1.861,1.755,1,1,1).rotation.x=half
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9
      box(g,ivory,1.687+.447*Math.cos(a),1.527,1.755+.447*Math.sin(a),.041,.71,.043).rotation.set(.34*Math.sin(a),0,-.34*Math.cos(a))
    }
    box(g,blue,-1.49,.306,1.502,2.369,.612,1.322)
    for(const i of pair)basketball(-1.49+i*.558,1.087,1.502,.522)
  }
  return shops
}
