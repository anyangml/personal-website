// Small technology district. Each building sits on its own local ground plane.
function techModels(T) {
  const materials = new Map(), cube = new T.BoxGeometry(1, 1, 1);
  const drum = new T.CylinderGeometry(1, 1, 1, 16);
  const round = new T.DodecahedronGeometry(1, 0);
  const white = 0xfffcf0, ice = 0xe3edf5, shadow = 0x95aec3, steel = 0x607b99;
  const ink = 0x203754, glass = 0x2977ad, sky = 0x62c4e8, navy = 0x18538f;
  const amber = 0xffb827, orange = 0xfa6220, scarlet = 0xc63819;
  const mint = 0x84ead0, teal = 0x178a91;
  function place(parent, obj, x, y, z) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function group(parent, x, y, z) {
    return place(parent, new T.Group(), x, y, z);
  }
  function mesh(parent, geometry, color, x, y, z, w, h, d) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.72 }));
    const obj = place(parent, new T.Mesh(geometry, materials.get(color)), x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  const box = (g, c, x, y, z, w, h, d) => mesh(g, cube, c, x, y, z, w, h, d);
  const cyl = (g, c, x, y, z, r, h) => mesh(g, drum, c, x, y, z, r, h, r);
  const blob = (g, c, x, y, z, w, h, d) => mesh(g, round, c, x, y, z, w, h, d);
  function bar(g, color, a, b, w, d) {
    const v = new T.Vector3(...a), end = new T.Vector3(...b);
    const p = v.clone().lerp(end, 0.5), length = v.distanceTo(end);
    const part = d ? box(g, color, ...p, w, length, d) : cyl(g, color, ...p, w, length);
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(v).normalize());
    return part;
  }
  function ac(g, x, y, z) {
    box(g, shadow, x, y + 0.13, z, 0.68, 0.26, 0.72);
    box(g, white, x, y + 0.27, z, 0.72, 0.06, 0.75);
    cyl(g, steel, x, y + 0.32, z, 0.265, 0.045);
    for (let i = 0; i < 3; i++) box(g, shadow, x, y + 0.35, z, 0.45, 0.012, 0.055).rotation.y = i * Math.PI / 3;
    cyl(g, ice, x, y + 0.37, z, 0.075, 0.04);
  }
  function shutter(g, x, z, color) {
    box(g, ink, x, 0.49, z, 0.98, 0.98, 0.08);
    box(g, shadow, x, 0.45, z + 0.04, 0.8, 0.9, 0.05);
    for (let i = 1; i <= 4; i++) box(g, ice, x, 0.18 * i, z + 0.07, 0.8, 0.028, 0.02);
    box(g, color, x, 1.02, z + 0.07, 1.11, 0.115, 0.28);
    for (const side of [-1, 1]) cyl(g, amber, x + side * 0.49, 0.16, z + 0.22, 0.046, 0.32);
  }

  // Clean-room building, gas yard and tilted silicon wafer above the main entrance.
  const fab = new T.Group();
  box(fab, shadow, -0.77, 0.16, -0.22, 4.88, 0.32, 3.4);
  box(fab, ice, -0.77, 0.82, -0.22, 4.8, 1.12, 3.28);
  box(fab, navy, -0.77, 1.57, -0.22, 4.84, 0.55, 3.33);
  box(fab, white, -0.77, 2.0, -0.22, 4.97, 0.43, 3.49);
  box(fab, shadow, -0.77, 2.218, -0.22, 4.67, 0.04, 3.21);
  box(fab, ice, -0.77, 2.236, -0.22, 4.48, 0.04, 3.02);
  for (let i = 0; i < 11; i++) {
    box(fab, i % 4 === 1 ? sky : glass, -2.93 + i * 0.43, 1.54, 1.453, 0.374, 0.37, 0.035);
  }
  for (let i = 0; i < 7; i++) {
    box(fab, glass, -3.194, 1.54, -1.56 + 0.447 * i, 0.04, 0.37, 0.375);
  }
  for (const x of [-2.8, -1.96, 0.42, 1.28]) box(fab, white, x, 0.79, 1.43, 0.12, 1.04, 0.09);
  for (const x of [-2.37, 0.85]) {
    for (let i = 0; i < 4; i++) box(fab, shadow, x, 0.62 + 0.112 * i, 1.444, 0.5, 0.065, 0.056);
  }
  box(fab, navy, -0.77, 0.61, 1.47, 1.67, 1.22, 0.16);
  for (const x of [-1.05, -0.49]) box(fab, sky, x, 0.52, 1.56, 0.51, 1.04, 0.08);
  box(fab, white, -0.77, 1.18, 1.7, 1.95, 0.12, 0.6);
  box(fab, shadow, -0.77, 0.07, 1.72, 1.9, 0.14, 0.52);
  for (const x of [-2.52, -1.64, -0.76]) ac(fab, x, 2.25, -1.13);
  for (const x of [-2.62, -2.28]) {
    cyl(fab, steel, x, 2.53, 0.16, 0.105, 0.56);
    cyl(fab, white, x, 2.76, 0.16, 0.145, 0.11);
  }
  for (let i = 0; i < 3; i++) {
    const z = -1.27 + 1.27 * i, h = 2.27 - 0.23 * i, x = 2.61;
    cyl(fab, steel, x, 0.11, z, 0.56, 0.22);
    cyl(fab, white, x, h / 2 + 0.09, z, 0.51, h - 0.18);
    blob(fab, ice, x, h, z, 0.54, 0.31, 0.54);
    for (const y of [0.42, h - 0.25]) cyl(fab, i === 2 ? amber : sky, x, y, z, 0.523, 0.14);
    cyl(fab, navy, x, h + 0.31, z, 0.12, 0.15);
    bar(fab, shadow, [x, h + 0.29, z], [x, 2.82, z], 0.069);
    bar(fab, shadow, [x, 2.82, z], [1.02, 2.82, z], 0.069);
    bar(fab, shadow, [1.02, 2.82, z], [1.02, 2.24, z], 0.069);
  }
  const wafer = group(fab, -0.77, 2.44, 1.36);
  wafer.rotation.x = -0.48;
  const disk = new T.CylinderGeometry(1, 1, 1, 48);
  mesh(wafer, disk, 0xf8b943, 0, 0, 0, 1.2, 0.16, 1.2).rotation.x = Math.PI / 2;
  mesh(wafer, disk, 0xffefbb, 0, 0, 0.088, 1.133, 0.036, 1.133).rotation.x = Math.PI / 2;
  const dies = [0x3f519e, 0x417dda, 0x59c3f3, 0x63d6cd, 0xffd663, 0xf79b29, 0xe57e47, 0x8774d5, 0x456bcb];
  for (let y = -4; y <= 4; y++) {
    for (let x = -4; x <= 4; x++) {
      if (x*x + y*y > 19) continue;
      const stripe = Math.round(4 + (x - y) * 0.6);
      box(wafer, dies[stripe], x * 0.231, y * 0.231, 0.12, 0.21, 0.21, 0.045);
    }
  }

  // Open assembly line with articulated pick and place heads.
  const assembly = new T.Group();
  box(assembly, white, 0, 0.92, -1.17, 5.79, 1.84, 1.53);
  box(assembly, orange, 0, 1.7, -1.17, 5.92, 0.31, 1.62);
  box(assembly, amber, 0, 1.9, -1.17, 5.98, 0.16, 1.66);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.61;
    box(assembly, i % 3 === 0 ? glass : ink, x, 1.1, -0.39, 0.535, 0.73, 0.06);
    box(assembly, sky, x, 1.27, -0.351, 0.49, 0.235, 0.025);
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.85;
    box(assembly, steel, x, 2.12, -1.11, 1.56, 0.34, 0.71);
    box(assembly, sky, x, 2.15, -0.74, 1.4, 0.22, 0.06);
    box(assembly, white, x, 2.31, -1.18, 1.69, 0.1, 1.03).rotation.x = -0.2;
  }
  const beltZ = 1.32;
  for (const x of [-2.51, -0.8, 0.8, 2.51]) {
    box(assembly, steel, x, 0.37, beltZ, 0.19, 0.74, 0.8);
    box(assembly, ink, x, 0.055, beltZ, 0.36, 0.11, 0.89);
  }
  box(assembly, ink, 0, 0.74, beltZ, 5.86, 0.22, 1.08);
  for (let i = 0; i < 26; i++) box(assembly, steel, (i - 12.5) * 0.22, 0.846, beltZ, 0.183, 0.055, 0.95);
  for (const z of [beltZ - 0.54, beltZ + 0.54]) box(assembly, amber, 0, 0.71, z, 5.91, 0.18, 0.08);
  function phone(x, y) {
    box(assembly, ink, x, y, beltZ, 0.48, 0.087, 0.85);
    box(assembly, 0x48e0ec, x, y + 0.05, beltZ, 0.391, 0.031, 0.714);
    box(assembly, navy, x, y + 0.072, beltZ - 0.33, 0.17, 0.014, 0.061);
  }
  for (let i = -3; i <= 3; i++) phone(i * 0.809, i === 1 ? 1.305 : 0.92);
  for (const side of [-1, 1]) {
    const x = side * 1.62, target = side * 0.809;
    const shoulder = [x, 1.0, 0.1], elbow = [x * 1.36, 2.5, 0.45];
    const wrist = [target, side === 1 ? 2.07 : 1.68, beltZ];
    cyl(assembly, ink, x, 0.13, 0.1, 0.48, 0.26);
    cyl(assembly, orange, x, 0.48, 0.1, 0.37, 0.53);
    cyl(assembly, amber, x, 0.77, 0.1, 0.41, 0.13);
    bar(assembly, orange, shoulder, elbow, 0.42, 0.43);
    bar(assembly, orange, elbow, wrist, 0.33, 0.39);
    bar(assembly, ink, [x, 0.95, 0.27], [elbow[0] - side * 0.29, 2.28, 0.64], 0.073);
    bar(assembly, amber, [elbow[0], 2.68, 0.46], [target, wrist[1] + 0.16, beltZ], 0.069);
    for (const [a, b, c] of [shoulder, elbow, wrist]) {
      const r = a === target ? 0.227 : 0.301;
      cyl(assembly, scarlet, a, b, c, r, 0.52).rotation.x = Math.PI / 2;
      cyl(assembly, amber, a, b, c + 0.28, r * 0.77, 0.07).rotation.x = Math.PI / 2;
      cyl(assembly, ink, a, b, c + 0.32, r * 0.44, 0.06).rotation.x = Math.PI / 2;
    }
    cyl(assembly, steel, target, wrist[1] - 0.39, beltZ, 0.105, 0.5);
    cyl(assembly, ink, target, wrist[1] - 0.64, beltZ, 0.195, 0.107);
  }

  // Research campus with stepped terraces, a recessed lobby and planted roofs.
  const design = new T.Group();
  function tower(x, z, w, d, floors) {
    const t = group(design, x, 0, z);
    const h = floors * 0.68;
    box(t, 0x186178, 0, h / 2, 0, w, h, d);
    for (let i = 0; i < floors; i++) {
      const y = (i + 0.5) * 0.68;
      const count = Math.round(w / 0.5);
      for (let j = 0; j < count; j++) {
        const c = [0x48bdbc, 0x2da0ac, 0x2596aa, 0x6bdbcd, 0x42baba][(i+j) % 5];
        box(t, c, ((j + 0.5) / count - 0.5) * w, y, d / 2, w / count - 0.041, 0.55, 0.045);
      }
      box(t, mint, 0, y + 0.2, d / 2 + 0.032, w, 0.044, 0.028);
      box(t, white, 0, y + 0.31, 0, w + 0.22, 0.105, d + 0.2);
    }
    for (const s of [-1, 1]) {
      box(t, white, s * (w / 2 - 0.05), h / 2, d / 2 + 0.045, 0.12, h, 0.11);
      for (let j = 0; j < 4; j++) box(t, teal, s * w / 2, h / 2, d * (j - 1.5) / 4, 0.04, h, d / 4 - 0.048);
    }
    box(t, 0x9bd275, 0, h + 0.048, 0, w - 0.1, 0.062, d - 0.1);
    return h + 0.08;
  }
  function tree(x, y, z, r) {
    cyl(design, 0x846342, x, y + r / 2, z, r * 0.16, r);
    blob(design, 0x27896c, x, y + r * 1.27, z, r, r * 0.95, r);
    blob(design, 0x7dc44d, x + r * 0.08, y + r * 1.78, z, r * 0.79, r * 0.71, r * 0.8);
  }
  const high = tower(-1.14, -0.82, 2.48, 2.06, 5);
  const low = tower(1.29, 0.04, 2.16, 2.68, 3);
  box(design, white, -0.57, high + 0.17, -1.18, 1.04, 0.37, 0.77);
  box(design, teal, -0.57, high + 0.37, -1.18, 1.09, 0.05, 0.81);
  for (const z of [-1.42, -0.86, -0.32]) tree(-1.92, high, z, 0.205);
  for (const z of [-0.91, -0.28, 0.31, 0.91]) tree(1.96, low, z, 0.271);
  box(design, white, 1.12, low + 0.018, -0.12, 0.33, 0.04, 2.22);
  for (const z of [-0.72, 0.07, 0.86]) box(design, 0xf8bf5c, 0.66, low + 0.077, z, 0.29, 0.15, 0.56);
  box(design, shadow, -0.985, 0.079, 0.85, 2.29, 0.158, 1.33);
  box(design, teal, -0.985, 0.52, 0.67, 1.95, 0.92, 0.91);
  for (const x of [-1.52, -1, -0.48]) box(design, mint, x, 0.54, 1.14, 0.46, 0.77, 0.04);
  box(design, white, -0.985, 1, 0.85, 2.28, 0.135, 1.48);
  for (const x of [-1.96, -0.02]) box(design, white, x, 0.53, 1.41, 0.086, 0.93, 0.086);
  box(design, ice, -0.985, 0.05, 1.68, 1.95, 0.1, 0.34);
  for (const x of [0.62, 1.21, 1.8]) tree(x, 0, 1.68, 0.28);

  // A stack of screen modules splayed open above the loading docks.
  const display = new T.Group();
  const violet = 0x6957bd, lilac = 0xb8a0f5, plum = 0x403c87;
  box(display, plum, 0, 0.11, -0.11, 4.88, 0.22, 2.67);
  box(display, 0xd3cef4, 0, 0.79, -0.11, 4.79, 1.39, 2.6);
  box(display, violet, 0, 1.31, -0.11, 4.95, 0.32, 2.73);
  box(display, lilac, 0, 1.51, -0.11, 4.99, 0.09, 2.75);
  box(display, plum, 0, 1.565, -0.11, 4.67, 0.05, 2.44);
  for (const x of [0.51, 1.71]) shutter(display, x, 1.22, violet);
  box(display, plum, -1.23, 0.58, 1.21, 1.94, 0.92, 0.09);
  for (let i = 0; i < 5; i++) box(display, i % 3 ? 0x9885e1 : sky, -1.95 + i * 0.36, 0.68, 1.27, 0.245, 0.65, 0.08);
  for (const z of [-0.7, 0.23]) ac(display, 1.91, 1.59, z);
  for (const z of [-0.91, -0.48, -0.05, 0.38]) box(display, lilac, -2.39, 0.63, z, 0.13, 0.98, 0.17);
  for (let i = 2; i >= 0; i--) {
    const screen = group(display, -0.74 + i * 0.31, 2.005 + i * 0.052, 0.73 - i * 0.46);
    screen.rotation.x = -0.91;
    box(screen, [ink, violet, lilac][i], 0, 0, 0, 2.63, 1.54, 0.096);
    box(screen, [0x4140b5, mint, 0x6273f9][i], 0, 0, 0.053, 2.46, 1.37, 0.026);
    if (i === 0) {
      // Parallel colour bands form a small test pattern.
      const colors = [0x7250d9, 0xa560f5, 0xfd79b7, 0xffba61, 0x62efe8, 0x40bcff, 0x556aff];
      for (let j = 0; j < colors.length; j++) {
        box(screen, colors[j], (j - 3) * 0.33, 0, 0.076, 0.295, 1.24, 0.02);
      }
      box(screen, white, -0.83, 0.41, 0.096, 0.42, 0.07, 0.015);
    }
  }
  return { fab, assembly, design, display };
}
