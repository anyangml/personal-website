function tradeModels(T) {
  const market = new T.Group(), truck = new T.Group(), harbor = new T.Group(), ship = new T.Group();
  const materials = new Map();
  const cube = new T.BoxGeometry(1, 1, 1);
  const drum = new T.CylinderGeometry(1, 1, 1, 12);
  const fruit = new T.IcosahedronGeometry(1, 0);
  const up = new T.Vector3(0, 1, 0);
  const halfPi = Math.PI / 2;
  const white = 0xfffcf1, cream = 0xffe2ac, clay = 0xbe5637, orange = 0xf57532;
  const gold = 0xffba29, lemon = 0xffdc65, red = 0xe9503d, leaf = 0x479965;
  const marine = 0x194f77, blue = 0x247bc0, sky = 0x79ccee, aqua = 0x21aba3;
  const ink = 0x213749, glass = 0x326984, ice = 0xc3eaed, silver = 0xa4b9bd;
  function mesh(group, geometry, color, x, y, z, w, h, d) {
    if (!materials.has(color)) materials.set(color, new T.MeshLambertMaterial({color}));
    const m = new T.Mesh(geometry, materials.get(color));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    group.add(m);
    return m;
  }
  function box(group, c, x, y, z, w, h, d) {
    return mesh(group, cube, c, x, y, z, w, h, d);
  }
  function disk(group, c, x, y, z, radius, thickness, tilt = 0) {
    const m = mesh(group, drum, c, x, y, z, radius, thickness, radius);
    m.rotation.x = tilt;
    return m;
  }
  function beam(group, c, a, b, width, depth = width) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const center = start.clone().lerp(end, 0.5);
    const direction = end.sub(start);
    const bar = box(group, c, center.x, center.y, center.z, width, direction.length(), depth);
    bar.quaternion.setFromUnitVectors(up, direction.normalize());
    return bar;
  }
  function prism(group, c, outline, depth, y, z, tilt = 0) {
    const shape = new T.Shape(outline.map(([u, v]) => new T.Vector2(u, v)));
    const geometry = new T.ExtrudeGeometry(shape, {depth, bevelEnabled: false});
    const m = mesh(group, geometry, c, 0, y, z, 1, 1, 1);
    m.rotation.x = tilt;
  }

  // A produce shop and a narrower electronics shop share a party wall.
  function shop(x, width, height, trim) {
    box(market, white, x, height/2, -.4, width, height, 2.4);
    box(market, trim, x, .11, -.39, width+.02, .22, 2.44);
    box(market, trim, x, height, -.4, width+.09, .21, 2.56);
    box(market, white, x, height+.125, -.4, width+.12, .09, 2.6);
    box(market, 0xc4d4d0, x, height+.18, -.4, width-.16, .04, 2.32);
    box(market, glass, x, .96, .816, width-.19, 1.52, .055);
    // Rooftop heat exchanger with a recessed fan.
    const fanX = x - width*.21;
    box(market, white, fanX, height+.313, -.85, .77, .23, .69);
    disk(market, glass, fanX, height+.436, -.85, .249, .025);
    disk(market, silver, fanX, height+.459, -.85, .067, .024);
    for (let i = 0; i < 3; ++i)
      box(market, silver, fanX, height+.455, -.85, .48, .015, .025).rotation.y = Math.PI*i/3;
  }
  shop(-1, 3.84, 2.18, orange);
  shop(1.94, 1.93, 2.45, blue);
  for (const side of [-1, 1]) {
    box(market, glass, side*2.924, 1.03, -.41, .04, 1.28, 1.86);
    for (const z of [-.83, -.02]) box(market, white, side*2.95, 1.03, z, .05, 1.31, .055);
    box(market, ice, side*2.95, 1.45, -.41, .05, .045, 1.87);
    // Shelf displays and outdoor wooden produce bins.
    const x = -1 + side*1.14;
    for (let row = 0; row < 2; ++row) {
      const y = .67 + .4*row;
      box(market, cream, x, y, .89, 1.02, .065, .08);
      for (let i = 0; i < 4; ++i)
        box(market, [red, white, gold, aqua][(i+row)%4], x-.37+i*.245, y+.143, .87, .18, .22, .065);
    }
    box(market, clay, x, .19, 1.33, .98, .38, .49);
    box(market, 0xe8a559, x, .32, 1.33, 1.04, .16, .54);
    for (let i = 0; i < 4; ++i) for (let j = 0; j < 2; ++j) {
      const c = side === 1 ? [gold, orange] : [0x86bd41, leaf];
      mesh(market, fruit, c[(i+j)%2], x-.36+i*.24, .438, 1.21+j*.23, .14, .14, .14);
    }
  }
  for (const x of [-1.53, -1, -.47, 1.14, 1.85, 2.74])
    box(market, white, x, .85, .873, .061, 1.7, .07);
  for (const x of [-1.085, -.915, 1.72]) box(market, gold, x, .81, .925, .043, .28, .065);
  // Alternating canvas panels, vertical flaps and rolled hems.
  for (let i = 0; i < 11; ++i) {
    const x = -1 + (i-5)*.355, c = i%2 ? white : orange;
    box(market, c, x, 1.926, 1.188, .355, .086, .91).rotation.x = .39;
    box(market, c, x, 1.664, 1.604, .355, .2, .089);
    disk(market, c, x, 1.565, 1.605, .052, .355).rotation.z = halfPi;
  }
  // The grocer's citrus emblem and a phone silhouette on the blue facade.
  disk(market, clay, -1, 2.445, .936, .45, .11, halfPi);
  disk(market, white, -1, 2.445, 1, .391, .04, halfPi);
  disk(market, orange, -1, 2.397, 1.037, .216, .05, halfPi);
  mesh(market, fruit, leaf, -.915, 2.654, 1.064, .15, .07, .04).rotation.z = .45;
  box(market, blue, 1.94, 2.072, .848, 1.97, .62, .14);
  box(market, sky, 1.94, 1.758, 1.03, 2.03, .085, .6);
  box(market, marine, 1.94, 1.705, 1.325, 2.03, .09, .051);
  box(market, white, 1.94, 2.135, .953, .304, .51, .08);
  box(market, blue, 1.94, 2.16, 1.004, .23, .362, .032);
  box(market, white, 2.31, .595, .938, .73, .82, .2);
  for (let i = 0; i < 2; ++i) {
    const x = 2.154 + i*.315;
    box(market, ink, x, 1.17, .93, .211, .348, .058);
    box(market, i ? sky : aqua, x, 1.176, .967, .164, .264, .02);
  }
  disk(market, cream, 2.663, .183, 1.412, .22, .366);
  mesh(market, fruit, leaf, 2.663, .513, 1.412, .31, .32, .31);

  // Insulated box truck facing +X. Both sides carry a snowflake.
  box(truck, ink, -.03, .361, 0, 3.37, .23, 1.085);
  box(truck, white, -.603, 1.064, 0, 2.324, 1.198, 1.29);
  box(truck, ice, -.603, 1.668, 0, 2.362, .08, 1.33);
  box(truck, blue, 1.177, .663, 0, 1.136, .524, 1.264);
  prism(truck, ink, [[.67,.898],[1.741,.898],[1.482,1.385],[.67,1.385]], 1.19, 0, -.595);
  box(truck, blue, 1.078, 1.394, 0, .904, .092, 1.276);
  box(truck, white, .805, 1.55, 0, .51, .24, .948);
  box(truck, marine, 1.055, 1.557, 0, .026, .133, .762);
  box(truck, silver, 1.074, 1.557, 0, .016, .025, .765);
  box(truck, silver, 1.748, .454, 0, .105, .15, 1.292);
  box(truck, ink, 1.752, .691, 0, .04, .212, .614);
  box(truck, silver, -1.763, .394, 0, .072, .113, 1.305);
  for (const s of [-1, 1]) {
    box(truck, blue, -.603, .73, s*.649, 2.331, .25, .028);
    box(truck, sky, -.603, .915, s*.649, 2.331, .078, .028);
    box(truck, blue, .742, 1.117, s*.598, .128, .49, .061);
    box(truck, white, 1.758, .722, s*.465, .056, .125, .226);
    box(truck, red, -1.778, .566, s*.514, .038, .136, .141);
    box(truck, silver, -1.773, 1.051, s*.186, .036, 1.087, .037);
    disk(truck, blue, -.56, 1.287, s*.655, .266, .03, halfPi);
    for (let i = 0; i < 3; ++i)
      box(truck, white, -.56, 1.287, s*.681, .415, .04, .024).rotation.z = i*Math.PI/3;
    for (const x of [-1.141, 1.193]) {
      disk(truck, ink, x, .283, s*.557, .283, .241, halfPi);
      disk(truck, silver, x, .283, s*.68, .158, .024, halfPi);
      disk(truck, marine, x, .283, s*.699, .072, .025, halfPi);
    }
  }

  // Container ribs run down the broad face and continue across its roof.
  function container(group, color, x, y, z, length) {
    const h = length*.358, d = length*.379;
    box(group, color, x, y+h/2, z, length, h-.018, d);
    for (let i = -2; i <= 2; ++i)
      box(group, color, x+i*length*.174, y+h*.521, z, .029, h*.959, d+.036);
    for (const s of [-1, 1])
      box(group, silver, x+length*.5, y+h/2, z+s*d*.188, .025, h*.82, .022);
  }
  const cargo = [blue, gold, red, aqua, orange, marine, ice];
  let index = 0;
  for (let i = 0; i < 4; ++i) {
    for (let j = 0; j < [3, 2, 1, 2][i]; ++j)
      container(harbor, cargo[index++%7], -1.866, j*.694, -1.213+i*.811, 1.94);
  }
  // Gantry rails, wheeled legs and suspended spreader over the quay.
  const cx = 1.33;
  for (const side of [-1, 1]) {
    const z = .07 + side*1.15;
    box(harbor, silver, 1.25, .035, z, 3.32, .07, .186);
    box(harbor, gold, cx, .288, z, 2.513, .22, .324);
    box(harbor, gold, cx, 2.364, .07+side*.57, 1.974, .224, .234);
    box(harbor, orange, cx, 2.522, .07+side*.57, 1.383, .137, .19);
    for (const end of [-1, 1]) {
      const x = cx + end*1.013;
      disk(harbor, ink, x, .196, z, .15, .332, halfPi);
      beam(harbor, gold, [x,.343,z],[cx+end*.793,2.374,.07+side*.57],.211);
      beam(harbor, orange, [cx+end*.793,2.433,.07+side*.57],[cx+end*.464,3.986,-.064],.143);
    }
    const x = cx + side*.423;
    box(harbor, gold, x, 2.709, .714, .187, .264, 4.783);
    box(harbor, orange, x, 2.846, .714, .203, .046, 4.783);
    beam(harbor, ink, [x,3.98,-.065],[x,2.85,-1.553],.036);
    beam(harbor, ink, [x,3.98,-.065],[x,2.85,3.035],.036);
    beam(harbor, ink, [x,3.98,-.065],[x,2.85,1.701],.032);
    box(harbor, ink, x, 2.204, 2.487, .037, .66, .037);
  }
  box(harbor, gold, cx, 3.992, -.064, 1.101, .14, .19);
  for (let i = 0; i < 7; ++i) box(harbor, lemon, cx, 2.694, -1.58+i*.758, .765, .143, .128);
  box(harbor, white, cx, 2.317, -1.254, 1.185, .53, .8);
  box(harbor, orange, cx, 2.516, 2.487, 1.149, .156, .682);
  box(harbor, ink, cx, 1.865, 2.487, 1.504, .128, .441);
  container(harbor, red, cx, 1.11, 2.487, 1.94);
  box(harbor, white, cx+.713, 2.315, 1.182, .51, .588, .548);
  box(harbor, glass, cx+.713, 2.341, 1.182, .53, .283, .57);
  box(harbor, gold, cx+.713, 2.614, 1.182, .603, .101, .62);

  // A faceted bow, red boot stripe and a two-storey bridge at the stern.
  const hull = [[-2.99,-.54],[-2.704,-.749],[2.063,-.749],[2.674,-.471],[3,0],
    [2.674,.471],[2.063,.749],[-2.704,.749],[-2.99,.54]];
  prism(ship, red, hull, .159, 0, 0, -halfPi);
  prism(ship, marine, hull, .426, .159, 0, -halfPi);
  prism(ship, cream, hull, .064, .585, 0, -halfPi);
  for (let col = 0; col < 3; ++col) for (let row = 0; row < 2; ++row) {
    const x = -1.024+1.211*col, z = (row-.5)*.56;
    container(ship, cargo[2*col+row], x, .65, z, 1.16);
    if (col+row !== 3) container(ship, [orange, aqua, marine, red, ice][2*col+row], x, 1.066, z, 1.16);
  }
  box(ship, white, -2.184, 1.004, 0, .694, .73, 1.11);
  box(ship, white, -2.139, 1.339, 0, .877, .134, 1.423);
  box(ship, glass, -2.139, 1.519, 0, .741, .245, 1.272);
  box(ship, white, -2.139, 1.655, 0, .86, .087, 1.401);
  for (const s of [-1, 1]) {
    box(ship, red, -2.733, 1.105, s*.356, .285, .928, .278);
    box(ship, ink, -2.733, 1.518, s*.356, .304, .179, .292);
    box(ship, white, -2.149+s*.157, 1.519, 0, .045, .245, 1.286);
    for (let i = 0; i < 3; ++i)
      disk(ship, ice, -2.419+i*.251, 1.047, s*.562, .064, .03, halfPi);
  }
  disk(ship, white, -2.139, 1.889, 0, .036, .395);
  box(ship, white, -2.139, 2.078, 0, .371, .048, .074);
  disk(ship, marine, 2.467, .73, 0, .176, .188);
  disk(ship, white, 2.467, .852, 0, .196, .061);
  return {market, truck, harbor, ship};
}
