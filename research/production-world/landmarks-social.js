// M–T. Each local scene stands on y=0 and faces the viewer along +z.
function socialLandmarks(T) {
  const M = new T.Group(), N = new T.Group(), O = new T.Group(), P = new T.Group();
  const Q = new T.Group(), R = new T.Group(), S = new T.Group(), world = new T.Group();
  const pi = Math.PI, up = new T.Vector3(0, 1, 0), mats = new Map();
  const cube = new T.BoxGeometry(), cylinder = new T.CylinderGeometry(1, 1, 1, 16);
  const bush = new T.DodecahedronGeometry(), cap = new T.SphereGeometry(1, 20, 6, 0, 2*pi, 0, pi/2);
  const white = 0xfffdf1, cream = 0xffe7b4, ink = 0x193455, slate = 0x546b84;
  const ice = 0xe0ecf4, pale = 0xadc6cd, blue = 0x2365b3, sky = 0x5dc3ec;
  const aqua = 0x008d93, mint = 0x60d5c0, jade = 0x178364, lime = 0x8dca4e;
  const gold = 0xffbb2c, orange = 0xfa8438, red = 0xea4d37, brick = 0xb74436;
  function put(g, object, x, y, z) {
    object.position.set(x, y, z);
    g.add(object);
    return object;
  }
  function mesh(g, shape, color, x, y, z, w=1, h=1, d=1) {
    if (!mats.has(color)) mats.set(color, new T.MeshLambertMaterial({color}));
    const obj = put(g, new T.Mesh(shape, mats.get(color)), x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  const box = (g,c,x,y,z,w,h,d) => mesh(g,cube,c,x,y,z,w,h,d);
  const disk = (g,c,x,y,z,r,h) => mesh(g,cylinder,c,x,y,z,r,h,r);
  const round = (g,c,x,y,z,w,h,d) => mesh(g,bush,c,x,y,z,w,h,d);
  const group = (g,x,y,z) => put(g,new T.Group(),x,y,z);
  function rail(g, c, a, b, size) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const center = from.clone().lerp(to,.5);
    const o = box(g,c,...center,size,from.distanceTo(to),size);
    o.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
  }
  function profile(g,c,x,y,z,points,depth) {
    const shape = new T.Shape(points.map(p=>new T.Vector2(...p)));
    const geo = new T.ExtrudeGeometry(shape, {depth,bevelEnabled:false});
    return mesh(g, geo, c, x,y,z-depth/2);
  }
  function loop(g,c,x,y,z,points,sx=1) {
    const geo = new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),32);
    return mesh(g,geo,c,x,y,z,sx,1,1);
  }
  function tree(g,x,z,s=1) {
    disk(g,0x945136,x,.34*s,z,.082*s,.68*s);
    round(g,jade,x,.82*s,z,.4*s,.63*s,.38*s);
    round(g,0x71b541,x+.055*s,1.13*s,z,.32*s,.42*s,.32*s);
  }
  function windows(g,x,y,z,count,step,height,color) {
    for (let i=0;i<count;i++) {
      const center = x+(i-(count-1)/2)*step;
      box(g,color,center,y,z,step*.75,height,.04);
      box(g,white,center,y-height*.5,z+.035,step*.85,.052,.09);
    }
  }
  function flag(g,x,z,height,color,scale) {
    disk(g,slate,x,height/2,z,.027,height);
    round(g,gold,x,height+.01,z,.059,.059,.059);
    for(let i=0;i<3;i++) {
      const cloth = box(g,color,x+(.105+i*.21)*scale,height-.26*scale,
                        z+(i===1?.076:.03)*scale,.23*scale,.406*scale,.025);
      cloth.rotation.y = .41*(i-1);
    }
  }
  function car(g,x,z,c,medical) {
    const v = group(g,x,0,z);
    box(v,c,0,.4,0,2.04,.43,.94);
    box(v,ink,.1,.726,0,1.27,.43,.868);
    box(v,c,.11,.942,0,1.29,.067,.937);
    for(const side of [-1,1]) {
      box(v,sky,-.08,.726,side*.436,.36,.305,.022);
      box(v,sky,.443,.726,side*.436,.507,.305,.022);
      for(const pos of [-.64,.64]) {
        disk(v,ink,pos,.23,side*.456,.23,.12).rotation.x=pi/2;
        disk(v,pale,pos,.23,side*.526,.127,.037).rotation.x=pi/2;
      }
      box(v,white,-1.038,.45,side*.31,.05,.125,.19);
    }
    box(v,slate,-1.037,.27,0,.08,.1,1);
    if(medical) {
      box(v,white,.47,.876,0,1.24,.88,.975);
      box(v,aqua,.038,.573,0,2.015,.086,1.002);
      box(v,blue,-.358,1.04,0,.185,.149,.59);
      box(v,aqua,.457,.981,.497,.185,.535,.031);
      box(v,aqua,.457,.981,.497,.535,.185,.03);
      box(v,aqua,.457,1.326,0,.185,.03,.535);
      box(v,aqua,.457,1.326,0,.535,.027,.185);
    } else {
      box(v,c,.03,.736,.458,.105,.375,.048);
      box(v,ink,-.54,.743,0,.053,.543,.854).rotation.z=-.32;
    }
    return v;
  }

  // M  A telescope peers through the steel shutter of the observatory.
  const observatory=group(M,-1.36,0,-.12);
  disk(observatory,white,0,.842,0,1.46,1.684);
  disk(observatory,blue,0,.18,0,1.478,.216);
  disk(observatory,ink,0,1.33,0,1.474,.367);
  for(let k=0;k<16;k++){
    const angle=k*pi/8;
    box(observatory,k%3?sky:blue,1.45*Math.sin(angle),1.33,1.45*Math.cos(angle),.5,.27,.067).rotation.y=angle;
  }
  disk(observatory,slate,0,1.749,0,1.58,.21);
  disk(observatory,ice,0,1.869,0,1.52,.12);
  mesh(observatory,cap,ink,0,1.928,0,1.245,1.255,1.245);
  const turret=group(observatory,0,1.928,0);
  turret.rotation.y=.57;
  const shell=new T.SphereGeometry(1.406,28,9,pi/2+.47,2*pi-.94,0,pi/2);
  mesh(turret,shell,white,0,0,0);
  for(const side of [-1,1]) {
    const frame=group(turret,0,0,0);
    frame.rotation.y=side*.469;
    const arch=new T.TorusGeometry(1.41,.048,5,12,pi/2);
    mesh(frame,arch,pale,0,0,0).rotation.y=-pi/2;
  }
  const telescope=group(turret,0,.1,0);
  telescope.rotation.x=.98;
  disk(telescope,blue,0,1.54,0,.378,1.41);
  disk(telescope,gold,0,1.71,0,.414,.157);
  disk(telescope,ink,0,2.206,0,.5,.337);
  disk(telescope,sky,0,2.38,0,.403,.047);
  disk(telescope,blue,0,2.409,0,.258,.027);
  box(observatory,blue,0,.511,1.42,.759,1.022,.164);
  box(observatory,sky,0,.412,1.513,.543,.824,.056);
  box(M,white,1.524,.752,-.669,2.621,1.504,2.39);
  box(M,blue,1.524,1.52,-.669,2.773,.149,2.542);
  windows(M,1.524,.853,.539,4,.597,.578,blue);
  const solar=group(M,1.621,1.768,-.934);
  solar.rotation.x=.219;
  for(const a of [-1,0,1])for(const b of [-1,1]){
    box(solar,ink,.653*a,0,.314*b,.621,.069,.588);
    box(solar,sky,.653*a,.039,.314*b,.015,.014,.549);
  }
  for(const x of [1.95,2.557]){
    disk(M,slate,x,.699,1.18,.231,1.398);
    disk(M,ice,x,1.376,1.18,.277,.155);
  }
  tree(M,2.55,1.962,.667);

  // N  Two settling basins with moving-bridge rails, pipework and a pump house.
  function pool(x,z,r,angle) {
    const tank=group(N,x,0,z);
    tank.rotation.y=angle;
    disk(tank,pale,0,.411,0,r,.822);
    disk(tank,white,0,.824,0,r+.043,.081);
    disk(tank,0x22adcb,0,.872,0,r-.109,.029);
    loop(tank,0x86e5ed,0,.894,0,[[r*.78,0],[r*.74,0]]);
    disk(tank,aqua,0,1.001,0,.241,.285);
    disk(tank,white,0,1.16,0,.302,.08);
    box(tank,slate,0,1.21,0,2.04*r,.075,.299);
    for(const side of [-1,1]){
      box(tank,gold,0,1.41,.125*side,2*r,.04,.04);
      box(tank,slate,.934*r*side,1.017,0,.128,.33,.258);
      for(let i=-2;i<=2;i++)box(tank,gold,i*r*.495,1.333,.125*side,.036,.186,.036);
    }
  }
  pool(-1.324,.558,1.523,.38);
  pool(1.387,.956,1.07,-.8);
  box(N,cream,.72,.752,-1.342,3.112,1.504,1.316);
  box(N,aqua,.72,1.546,-1.342,3.317,.15,1.492);
  windows(N,.66,1.073,-.674,4,.651,.405,blue);
  for(const x of [-.52,.029]){
    rail(N,aqua,[x,1.582,-1.751],[x,2.043,-1.751],.228);
    rail(N,aqua,[x,2.041,-1.858],[x,2.041,-.565],.224);
    rail(N,aqua,[x,2.151,-.67],[x,1.199,-.67],.223);
  }
  tree(N,-2.48,-1.515,1.442);tree(N,-1.624,-1.49,.936);tree(N,2.69,-.54,1.05);
  tree(N,2.55,-1.597,1.663);
  for(const x of [-1.99,-1.42,-1.04])round(N,lime,x,.375,-1.256,.47,.4,.437);

  // O  The open repair bay, a service car, tyres and a large spanner sign.
  box(O,0xdc7135,-.132,1.007,-.678,5.28,2.014,2.603);
  box(O,gold,-.132,2.068,-.678,5.554,.275,2.817);
  box(O,ink,-.132,1.759,.648,5.28,.263,.087);
  box(O,ink,-1.336,.805,.663,2.333,1.61,.104);
  for(let i=0;i<3;i++)box(O,pale,-1.336,1.539-i*.139,.753,2.259,.117,.086);
  box(O,ice,1.249,.766,.671,1.996,1.53,.12);
  windows(O,1.256,.887,.741,3,.604,.793,blue);
  box(O,white,1.235,1.496,.845,2.078,.129,.67);
  const sign=group(O,-.48,2.17,-.312);
  sign.rotation.order='XZY';sign.rotation.x=-.557;sign.rotation.z=-.647;
  profile(sign,ink,0,0,0,[
    [-.364,.06],[-.33,-.18],[-.18,-.32],[.19,-.32],[.354,-.157],[.365,.137],
    [.21,.4],[.21,1.514],[.585,1.841],[.585,2.325],[.294,2.605],
    [.294,2.106],[0,1.957],[-.294,2.106],[-.294,2.605],[-.585,2.325],
    [-.585,1.841],[-.21,1.514],[-.21,.4]
  ],.24);
  disk(sign,gold,0,.051,.132,.167,.049).rotation.x=pi/2;
  box(sign,pale,0,.952,.132,.143,.943,.039);
  const coupe=car(O,-1.136,1.338,red,false);coupe.rotation.y=.267;
  for(let i=0;i<3;i++){
    disk(O,ink,2.47,.127+i*.248,1.244,.428,.228);
    disk(O,slate,2.47,.137+i*.248,1.244,.436,.049);
  }
  disk(O,pale,2.47,.748,1.244,.238,.072);
  for(const x of [.471,1.006]){
    box(O,ink,x,.057,1.719,.326,.105,.326);
    mesh(O,new T.CylinderGeometry(.04,.149,.472,8),orange,x,.338,1.719);
    disk(O,white,x,.366,1.719,.104,.087);
  }

  // P  Red brick school with an inset clock and a pair of basketball hoops.
  box(P,0xea8754,0,.887,-.78,5.776,1.774,2.062);
  for(const side of [-1,1]){
    for(const y of [.541,1.336])windows(P,1.715*side,y,.268,4,.516,.502,ink);
    box(P,cream,1.71*side,.941,.289,2.308,.089,.082);
    box(P,red,0,2.003,-.78+side*.553,6.027,.131,1.28).rotation.x=side*.423;
  }
  const gable=profile(P,brick,0,1.763,-.78,[[-1.104,0],[1.104,0],[0,.506]],5.776);
  gable.geometry.center();gable.position.set(0,2.016,-.78);gable.rotation.y=pi/2;
  box(P,cream,0,1.485,-.199,1.312,2.97,1.714);
  box(P,brick,0,.682,.692,.798,1.364,.103);
  box(P,ink,0,.511,.757,.626,1.022,.079);
  box(P,white,0,1.349,.787,1.206,.146,.463);
  box(P,brick,0,2.966,-.199,1.605,.141,1.947);
  const spire=mesh(P,new T.ConeGeometry(1.155,.733,4),red,0,3.39,-.199,.997,1,1.247);
  spire.rotation.y=pi/4;
  disk(P,ink,0,2.229,.699,.55,.118).rotation.x=pi/2;
  disk(P,white,0,2.229,.769,.468,.046).rotation.x=pi/2;
  rail(P,ink,[0,2.229,.818],[.006,2.574,.818],.066);
  rail(P,ink,[0,2.229,.819],[.268,2.141,.819],.07);
  box(P,0xcc5939,0,.032,1.515,3.493,.064,1.309);
  for(const s of [-1,1]){
    box(P,white,0,.072,1.515+s*.59,3.34,.015,.038);
    box(P,white,s*1.65,.072,1.515,.045,.015,1.19);
    box(P,slate,s*1.684,.45,1.515,.051,.85,.054);
    box(P,white,s*1.65,.887,1.515,.056,.342,.596);
    loop(P,gold,s*1.51,.83,1.515,[[.096,0],[.142,0],[.142,.036],[.096,.036],[.096,0]]);
    tree(P,2.45*s,1.392,1.22);
  }
  box(P,white,0,.072,1.515,.044,.015,1.19);
  loop(P,white,0,.084,1.515,[[.302,0],[.27,0]]);

  // Q  Ward windows, emergency entrance and ambulance.
  box(Q,white,0,1.462,-.892,4.81,2.924,2.321);
  for(const side of [-1,1]){
    box(Q,ice,side*2.462,.98,-.68,.905,1.96,2.056);
    box(Q,aqua,side*2.462,1.993,-.68,1.03,.187,2.13);
    for(let i=0;i<3;i++)windows(Q,side*1.714,.572+i*.892,.288,2,.477,.483,blue);
    for(let i=0;i<2;i++)windows(Q,side*2.532,.576+i*.854,.365,2,.368,.475,sky);
  }
  box(Q,aqua,0,2.99,-.892,4.969,.185,2.498);
  box(Q,ice,0,3.088,-.892,4.585,.054,2.159);
  for(const s of [-1,1]){
    box(Q,pale,s*1.614,3.237,-.974,.986,.276,.896);
    disk(Q,slate,s*1.614,3.409,-.974,.32,.077);
    disk(Q,white,s*1.614,3.463,-.974,.127,.045);
  }
  box(Q,aqua,0,1.41,.297,2.167,2.82,.547);
  box(Q,ink,0,.544,.606,1.623,1.088,.108);
  box(Q,white,0,.519,.67,.055,1.038,.06);
  box(Q,white,0,1.148,.903,2.71,.16,1.118);
  for(const x of [-1.24,1.24])box(Q,pale,x,.552,1.303,.093,1.104,.12);
  const emblem=group(Q,0,2.837,.411);emblem.rotation.x=-.454;
  box(emblem,white,0,0,0,2.181,2.12,.278);
  box(emblem,aqua,0,0,.196,1.73,.59,.233);
  box(emblem,aqua,0,0,.195,.59,1.73,.234);
  car(Q,1.847,1.466,white,true).rotation.y=.121;
  tree(Q,-2.425,1.274,1.115);
  round(Q,lime,-1.909,.312,1.657,.451,.323,.368);

  // R  Elliptic stands, split seating tiers and an open canopy.
  const ellipse=1.414;
  loop(R,ice,0,0,0,[[1.311,0],[1.901,0],[2.141,1.142],[1.959,1.192],[1.959,.079],[1.311,0]],ellipse);
  for(let i=0;i<5;i++){
    const r=1.284+i*.155, y=i*.185+.09;
    loop(R,i===2?orange:0x3c7ac6,0,0,0,[[r+.16,y+.2],[r,y+.2],[r,y]],ellipse);
  }
  loop(R,white,0,0,0,[[1.999,1],[2.165,1.181],[2.165,1.309],[1.878,1.309],[1.878,1.217],[1.999,1]],ellipse);
  for(let i=0;i<24;i++){
    const a=i*pi/12;
    rail(R,i%2?slate:blue,[Math.sin(a)*2.69,.063,Math.cos(a)*1.91],
                         [Math.sin(a)*3.051,1.24,Math.cos(a)*2.165],.126);
  }
  disk(R,0xd46548,0,.069,0,1.334,.131).scale.x=1.335*ellipse;
  box(R,0x54b844,0,.145,0,2.839,.03,1.592);
  for(let i=-2;i<=2;i++)box(R,0x72c752,i*.544,.162,0,.268,.015,1.57);
  for(const s of [-1,1]){
    box(R,white,0,.181,.716*s,2.659,.018,.047);
    box(R,white,s*1.319,.181,0,.048,.018,1.45);
    box(R,white,s*1.354,.349,0,.113,.342,.532);
    const lights=group(R,s*1.955,0,-1.415);
    lights.rotation.y=-s*.44;
    disk(lights,slate,0,1.739,0,.074,1.469);
    box(lights,ink,0,2.484,0,1.118,.534,.183);
    for(let i=0;i<4;i++)for(let k=0;k<2;k++)
      box(lights,0xffed9b,(i-1.5)*.261,2.484+(k-.5)*.211,.102,.204,.156,.06);
  }
  box(R,white,0,.181,0,.051,.021,1.492);
  loop(R,white,0,.197,0,[[.312,0],[.258,0]]);

  // S  Civic hall with a stepped portico and patinated copper cupola.
  box(S,cream,0,.936,-.694,5.946,1.872,2.676);
  box(S,white,0,1.855,-.694,6.14,.227,2.845);
  box(S,0x5d93a6,0,2.011,-.694,5.874,.162,2.568);
  for(const s of [-1,1]){
    for(const y of [.591,1.373])windows(S,s*2.216,y,.661,3,.47,.546,ink);
    for(const z of [-1.628,-.933,-.238,.457])box(S,slate,s*2.997,1.041,z,.035,1.124,.394);
  }
  for(let i=0;i<4;i++)box(S,i%2?ice:white,0,.053+i*.105,1.475-i*.157,3.544-i*.177,.107,1.356-i*.198);
  box(S,ink,0,.987,.723,1.514,1.175,.15);
  box(S,gold,0,.987,.808,.043,1.16,.048);
  for(const x of [-1.231,-.695,.695,1.231]){
    disk(S,white,x,1.186,1.491,.143,1.514);
    for(const y of [.49,1.88])disk(S,ice,x,y,1.491,.19,.152);
  }
  box(S,white,0,2.001,1.171,3.083,.154,1.146);
  profile(S,white,0,2.046,1.171,[[-1.62,0],[1.62,0],[0,.646]],1.219);
  profile(S,0xd1a46a,0,2.128,1.795,[[-1.151,0],[1.151,0],[0,.418]],.056);
  disk(S,white,0,2.319,-.492,1.184,.51);
  disk(S,jade,0,2.61,-.492,1.253,.155);
  mesh(S,cap,0x36b9a1,0,2.668,-.492,1.165,.943,1.165);
  disk(S,gold,0,3.617,-.492,.197,.234);
  const roofFlag=group(S,0,3.705,-.492);
  flag(roofFlag,0,0,.506,red,1);

  // T  Conference centre, faceted globe and a semicircle of flags.
  for(let i=-4;i<=4;i++){
    const a=i*.211;
    const wing=group(world,3.46*Math.sin(a),0,1.89-3.46*Math.cos(a));
    wing.rotation.y=-a;
    box(wing,0x326aa2,0,1.024,0,.73,2.048,.833);
    for(let k=0;k<3;k++)box(wing,sky,0,.482+k*.591,.412,.618,.437,.057);
    box(wing,white,0,2.086,0,.872,.178,.992);
    box(wing,white,.333,1,.451,.083,2,.078);
  }
  disk(world,ice,0,.195,.417,1.412,.39);
  disk(world,blue,0,.423,.417,1.217,.163);
  disk(world,white,0,.643,.417,.798,.279);
  const globe=group(world,0,2.15,.417);
  globe.rotation.order='ZXY';globe.rotation.x=.338;globe.rotation.z=-.237;
  mesh(globe,new T.SphereGeometry(1.592,36,18),0x167fce,0,0,0);
  const belt=new T.TorusGeometry(1.693,.043,6,44);
  mesh(globe,belt,gold,0,0,0).rotation.y=.4;
  // Land patches follow longitude and latitude on the sphere.
  function land(points,color){
    const outline=points.map(([x,y])=>new T.Vector2(x,y));
    const triangles=T.ShapeUtils.triangulateShape(outline,[]);
    const vertices=[];
    function split(a,b,c,n){
      if(n){
        const half=(u,v)=>u.clone().lerp(v,.5);
        const ab=half(a,b),bc=half(b,c),ca=half(c,a);
        split(a,ab,ca,n-1);split(ab,b,bc,n-1);split(ca,bc,c,n-1);split(ab,bc,ca,n-1);
      } else {
        for(const {x,y} of [a,b,c]){
          const lon=x*pi/180,lat=y*pi/180;
          vertices.push(1.624*Math.sin(lon)*Math.cos(lat),1.624*Math.sin(lat),1.624*Math.cos(lon)*Math.cos(lat));
        }
      }
    }
    for(const [a,b,c] of triangles)split(outline[a],outline[b],outline[c],3);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    mesh(globe,geo,color,0,0,0);
  }
  land([[-53,35],[-23,36],[-13,29],[-9,15],[4,9],[-9,-10],[-12,-23],[-27,-35],[-34,-18],[-37,3],[-54,4],[-60,16]],0x91dc67);
  land([[-54,43],[-42,51],[-45,60],[-28,71],[-23,57],[9,70],[56,75],[106,66],[128,60],[117,52],[87,53],[76,44],[93,37],[80,29],[56,23],[68,11],[63,2],[49,23],[41,19],[36,5],[27,20],[15,24],[9,14],[-3,22],[-13,37],[-24,42],[-35,38]],0x63cf8c);
  land([[65,-11],[90,-14],[101,-24],[98,-39],[83,-32],[65,-35],[57,-23]],lime);
  land([[-189,60],[-152,71],[-103,60],[-95,47],[-119,33],[-128,17],[-121,10],[-152,23],[-163,44]],mint);
  land([[-120,9],[-97,9],[-86,-4],[-66,-6],[-83,-23],[-100,-51],[-113,-17],[-121,-8]],0x72c760);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++) {
      const x=side*(1.484+i*.53), z=1.872-.334*i;
      disk(world,pale,x,.056,z,.118,.112);
      flag(world,x,z,1.109+.246*i,[red,blue,gold,jade,orange,aqua][(side===1?3:0)+i],.72);
    }
  }
  return {M,N,O,P,Q,R,S,T:world};
}
