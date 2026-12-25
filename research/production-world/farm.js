function farmModels(T, land) {
  const pasture = new T.Group(), dairy = new T.Group(), feed = new T.Group()
  const pi = Math.PI, half = pi / 2
  const cream = 0xfff5d7, white = 0xfffdf5, ink = 0x253445
  const red = 0xcc4434, tile = 0xe95139, oxblood = 0x992c29
  const aqua = 0x15b3b1, blue = 0x087eb1, glass = 0x4389a5
  const steel = 0xc7dbe0, rim = 0x758fa0, gold = 0xf9bb42
  const materials = new Map(), cylinders = new Map()
  const cube = new T.BoxGeometry(1, 1, 1)
  const ball = new T.SphereGeometry(1, 12, 8)

  function piece(g, geometry, color, x, y, z, w, h, d) {
    if (!materials.has(color)) {
      const metal = color === steel || color === rim
      materials.set(color, new T.MeshStandardMaterial({
        color, roughness: metal ? 0.39 : 0.82, metalness: metal ? 0.16 : 0
      }))
    }
    const obj = new T.Mesh(geometry, materials.get(color))
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    g.add(obj)
    return obj
  }
  function box(g, c, x, y, z, w, h, d) {
    return piece(g, cube, c, x, y, z, w, h, d)
  }
  function drum(g, c, x, y, z, r, h, sides = 16) {
    if (!cylinders.has(sides)) cylinders.set(sides, new T.CylinderGeometry(1, 1, 1, sides))
    return piece(g, cylinders.get(sides), c, x, y, z, r, h, r)
  }
  function group(g, x, y, z, yaw = 0) {
    const obj = new T.Group()
    obj.position.set(x, y, z)
    obj.rotation.y = yaw
    g.add(obj)
    return obj
  }

  // The barn doors face the open paddock.
  const barn = group(pasture, -1.37, 0, -0.76)
  box(barn, red, 0, 0.77, 0, 2.54, 1.54, 2.02)
  box(barn, cream, 0, 0.08, 0, 2.59, 0.16, 2.07)
  const gable = drum(barn, red, 0, 1.82, 0, 1, 2.02, 3)
  gable.scale.set(2.54 / Math.sqrt(3), 2.02, 0.56)
  gable.rotation.x = -half
  const slope = Math.atan(0.84 / 1.27)
  const roofLength = 1.45 / Math.cos(slope)
  for (const side of [-1, 1]) {
    // Ribbed red roof, fascia and end posts.
    box(barn, tile, side * 0.72, 1.966, 0, roofLength, 0.12, 2.32).rotation.z = -side * slope
    for (let i = -2; i <= 2; i++) {
      box(barn, oxblood, side * 0.73, 2.034, i * 0.43, roofLength, 0.033, 0.042).rotation.z = -side * slope
    }
    for (const end of [-1, 1]) {
      box(barn, cream, side * 0.715, 1.93, end * 1.15, roofLength, 0.13, 0.068).rotation.z = -side * slope
      box(barn, cream, side * 1.23, 0.77, end * 0.99, 0.12, 1.54, 0.12)
    }
    box(barn, cream, side * 1.426, 1.43, 0, 0.09, 0.12, 2.36)
    for (const z of [-0.46, 0.46]) {
      box(barn, cream, side * 1.275, 0.85, z, 0.045, 0.63, 0.59)
      box(barn, ink, side * 1.302, 0.85, z, 0.035, 0.49, 0.46)
      box(barn, cream, side * 1.325, 0.85, z, 0.035, 0.49, 0.05)
    }
    box(barn, oxblood, side * 0.315, 0.61, 1.04, 0.61, 1.22, 0.07)
    for (const direction of [-1, 1]) {
      box(barn, cream, side * 0.315, 0.62, 1.098, 1.18, 0.061, 0.032).rotation.z = direction * 1.082
    }
    box(barn, cream, side * 0.65, 0.63, 1.085, 0.09, 1.26, 0.06)
    for (let i = 0; i < 3; i++) box(barn, tile, side * (0.77 + 0.14 * i), 0.78, 1.02, 0.033, 1.29, 0.03)
  }
  box(barn, cream, 0, 0.61, 1.124, 0.073, 1.21, 0.036)
  box(barn, cream, 0, 1.23, 1.11, 1.52, 0.12, 0.08)
  box(barn, cream, 0, 1.474, 1.04, 2.54, 0.084, 0.064)
  box(barn, cream, 0, 1.818, 1.045, 0.47, 0.438, 0.07)
  box(barn, ink, 0, 1.818, 1.09, 0.35, 0.322, 0.03)
  box(barn, cream, 0, 1.818, 1.115, 0.055, 0.332, 0.02)
  box(barn, oxblood, 0, 2.442, 0, 0.16, 0.088, 2.4)
  box(barn, cream, 0, 2.583, -0.32, 0.41, 0.41, 0.41)
  for (const y of [2.58, 2.677]) box(barn, rim, 0, y, -0.32, 0.424, 0.045, 0.424)
  piece(barn, new T.ConeGeometry(0.42, 0.27, 4), oxblood, 0, 2.907, -0.32, 1, 1, 1).rotation.y = pi / 4

  const silo = group(pasture, 0.75, 0, -1.071)
  drum(silo, 0xf3e7c9, 0, 1.205, 0, 0.535, 2.41)
  for (const y of [0.18, 0.89, 1.6, 2.31]) drum(silo, rim, 0, y, 0, 0.557, 0.06)
  piece(silo, ball, 0x6891a4, 0, 2.39, 0, 0.573, 0.439, 0.573)
  drum(silo, ink, 0, 2.82, 0, 0.156, 0.124)
  for (const x of [-0.1, 0.1]) drum(silo, rim, x, 1.2, 0.539, 0.025, 2.4, 6)
  for (let i = 1; i < 10; i++) box(silo, rim, 0, i * 0.24, 0.555, 0.214, 0.034, 0.04)

  function fence(x, z, yaw, span, count) {
    const f = group(pasture, x, 0, z, yaw)
    for (let i = 0; i <= count; i++) box(f, white, span * i / count, 0.26, 0, 0.104, 0.52, 0.104)
    for (const y of [0.163, 0.37]) box(f, cream, span / 2, y, 0, span, 0.075, 0.075)
  }
  fence(-3.35, -1.79, -half, 3.55, 4)
  fence(1.62, -1.79, 0, 1.66, 2)
  fence(3.35, -1.7, -half, 3.45, 4)
  fence(-3.25, 1.845, 0, 1.52, 2)
  fence(1.5, 1.845, 0, 1.74, 2)

  function cow(x, z, yaw, size) {
    const c = group(pasture, x, 0, z, yaw)
    c.scale.setScalar(size)
    const black = 0x252635, pink = 0xf9a193
    box(c, white, 0, 0.495, 0, 0.87, 0.454, 0.44)
    box(c, black, -0.25, 0.548, 0, 0.244, 0.371, 0.453)
    box(c, black, 0.188, 0.597, 0.089, 0.193, 0.27, 0.28)
    box(c, black, 0.092, 0.497, -0.19, 0.244, 0.219, 0.078)
    box(c, pink, -0.199, 0.264, 0, 0.21, 0.131, 0.273)
    box(c, white, 0.49, 0.659, 0, 0.342, 0.359, 0.422)
    box(c, black, 0.476, 0.745, -0.103, 0.36, 0.2, 0.23)
    box(c, pink, 0.647, 0.531, 0, 0.205, 0.199, 0.389)
    for (const s of [-1, 1]) {
      for (const lx of [-0.319, 0.309]) {
        box(c, white, lx, 0.181, 0.147 * s, 0.119, 0.269, 0.109)
        box(c, black, lx, 0.041, 0.147 * s, 0.123, 0.082, 0.115)
      }
      box(c, black, 0.423, 0.801, 0.249 * s, 0.142, 0.078, 0.18).rotation.x = 0.26 * s
      box(c, black, 0.599, 0.677, 0.211 * s, 0.054, 0.065, 0.027)
      box(c, 0xa45c58, 0.752, 0.52, 0.103 * s, 0.02, 0.037, 0.045)
    }
    box(c, black, -0.489, 0.498, 0, 0.066, 0.367, 0.052).rotation.z = -0.26
  }
  cow(-2.451, 1.148, -0.31, 0.918)
  cow(-0.634, 1.391, pi + 0.245, 0.793)
  cow(0.976, 0.934, -0.53, 0.982)
  cow(2.333, -0.451, pi + 0.47, 0.947)
  for (const [x, z] of [[-3, 0.5], [-1.69, 1.35], [0.075, 0.72], [2.2, 1.36], [2.79, 0.635], [1.95, -1.2]]) {
    for (const s of [-1, 1]) box(pasture, 0x70ac4b, x + 0.06 * s, 0.118, z, 0.074, 0.225, 0.107).rotation.z = -0.44 * s
  }

  // A glazed process hall, adjoining insulated milk tanks and loading apron.
  const hall = group(dairy, -1.268, 0, -0.633)
  box(hall, white, 0, 0.933, 0, 3.17, 1.866, 2.238)
  box(hall, blue, 0, 0.115, 0, 3.194, 0.23, 2.263)
  box(hall, aqua, 0, 1.848, 0, 3.299, 0.18, 2.385)
  box(hall, white, 0, 1.96, 0, 3.304, 0.073, 2.39)
  box(hall, 0xc5e2e6, 0, 1.995, 0, 3.092, 0.071, 2.146)
  box(hall, glass, 0, 1.366, 0, 3.205, 0.427, 2.271)
  for (let i = -3; i <= 3; i++) box(hall, white, i * 0.491, 1.36, 1.139, 0.058, 0.447, 0.046)
  for (let i = -2; i <= 2; i++) box(hall, white, 0, 1.36, i * 0.498, 3.245, 0.449, 0.055)
  box(hall, white, 0.56, 0.998, 1.385, 2.156, 0.117, 0.564)
  box(hall, blue, 0.56, 0.944, 1.649, 2.19, 0.11, 0.061)
  for (const x of [0.036, 1.02]) {
    box(hall, rim, x, 0.483, 1.145, 0.832, 0.924, 0.045)
    for (let i = 0; i < 4; i++) box(hall, steel, x, 0.182 + i * 0.184, 1.181, 0.723, 0.14, 0.045)
  }
  box(hall, blue, -1.023, 1.104, 1.203, 0.942, 2.208, 0.223)
  piece(hall, ball, white, -1.023, 1.23, 1.325, 0.298, 0.296, 0.063)
  piece(hall, new T.ConeGeometry(1, 1, 12), white, -1.023, 1.63, 1.327, 0.268, 0.573, 0.057)
  for (const x of [-0.933, -0.092]) {
    box(hall, white, x, 2.218, -0.414, 0.732, 0.394, 0.746)
    drum(hall, rim, x, 2.423, -0.414, 0.282, 0.053)
    drum(hall, ink, x, 2.455, -0.414, 0.221, 0.034)
    for (let i = 0; i < 3; i++) box(hall, steel, x, 2.481, -0.414, 0.414, 0.022, 0.05).rotation.y = i * pi / 3
    for (const y of [2.15, 2.263]) box(hall, steel, x, y, -0.031, 0.568, 0.046, 0.035)
  }
  for (const z of [-0.633, -0.112, 0.411]) box(hall, steel, 0.834, 2.081, z, 0.824, 0.092, 0.112)

  function tank(x, z, h) {
    const t = group(dairy, x, 0, z)
    drum(t, rim, 0, 0.122, 0, 0.515, 0.244, 20)
    drum(t, steel, 0, h / 2 + 0.066, 0, 0.538, h - 0.132, 20)
    piece(t, ball, steel, 0, h, 0, 0.539, 0.233, 0.539)
    drum(t, blue, 0, h - 0.375, 0, 0.55, 0.189, 20)
    for (const y of [0.386, h / 2, h - 0.067]) drum(t, rim, 0, y, 0, 0.553, 0.048, 20)
    drum(t, rim, 0, h + 0.217, 0, 0.166, 0.1)
    drum(t, white, 0, h + 0.279, 0, 0.194, 0.045)
    drum(t, white, 0.217, h * 0.478, 0.503, 0.033, h * 0.86, 8)
  }
  tank(1.013, -1.021, 2.701)
  tank(2.308, -1.021, 2.394)
  tank(2.308, 0.351, 1.865)
  for (const [z, h] of [[0.392, 1.15], [0.663, 0.802]]) {
    drum(dairy, rim, 1.064, h, z, 0.073, 1.621, 10).rotation.z = half
    drum(dairy, steel, 1.013, h, z / 2 - 0.372, 0.069, z + 0.76, 10).rotation.x = half
    drum(dairy, aqua, 1.394, h, z, 0.119, 0.112, 10).rotation.z = half
  }
  const tanker = group(dairy, -0.413, 0, 1.4)
  box(tanker, ink, 0, 0.259, 0, 2.357, 0.164, 0.674)
  drum(tanker, white, -0.337, 0.703, 0, 0.365, 1.667).rotation.z = half
  for (const x of [-0.844, 0.19]) drum(tanker, aqua, x, 0.703, 0, 0.38, 0.114).rotation.z = half
  drum(tanker, rim, -0.317, 1.079, 0, 0.141, 0.059)
  box(tanker, blue, 0.888, 0.633, 0, 0.641, 0.742, 0.73)
  box(tanker, ink, 0.935, 0.764, 0, 0.567, 0.293, 0.745)
  box(tanker, aqua, 0.889, 0.975, 0, 0.688, 0.133, 0.776)
  for (const x of [-0.92, -0.429, 0.869]) {
    drum(tanker, ink, x, 0.21, 0, 0.21, 0.77).rotation.x = half
    drum(tanker, steel, x, 0.21, 0, 0.097, 0.8).rotation.x = half
  }

  // Rows of grain, a strip of forage and a freshly harvested foreground.
  box(feed, 0xb7793e, 0, 0.071, -0.895, 5.91, 0.142, 2.167)
  box(feed, 0xd19a4e, 0, 0.055, 1.008, 5.91, 0.11, 1.695)
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 0.389, height = 0.364 + (i % 3) * 0.034
    box(feed, 0xe39923, x, height / 2 + 0.118, -0.917, 0.348, height, 2.072)
    box(feed, i % 2 ? gold : 0xffce55, x, height + 0.111, -0.917, 0.318, 0.154, 2.057)
    for (let j = 0; j < 5; j++) {
      box(feed, 0xffdc78, x - 0.053, height + 0.209, -1.747 + j * 0.409, 0.096, 0.061, 0.278)
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = -2.758 + i * 0.38
    box(feed, 0x69923d, x, 0.182, 1.056, 0.36, 0.194, 1.611)
    for (let j = 0; j < 5; j++) {
      piece(feed, ball, i % 2 ? 0x9dbe42 : 0xb5d457, x, 0.255, 0.417 + j * 0.318, 0.171, 0.188, 0.183)
    }
  }
  for (let j = 0; j < 6; j++) box(feed, 0xe3ad60, 0.783, 0.112, 0.344 + j * 0.271, 4.284, 0.041, 0.119)
  const hay = group(feed, 2.037, 0.132, 1.049, -0.16)
  for (const [x, y] of [[-0.396, 0.39], [0.396, 0.39], [0, 1.058]]) {
    drum(hay, gold, x, y, 0, 0.392, 0.928).rotation.x = half
    drum(hay, 0xffdf80, x, y, 0, 0.319, 0.946).rotation.x = half
    drum(hay, 0xda9036, x, y, 0, 0.17, 0.962).rotation.x = half
    for (const z of [-0.266, 0.266]) drum(hay, 0xb87435, x, y, z, 0.401, 0.057).rotation.x = half
  }
  const tractor = group(feed, -0.095, 0.132, 0.998, -0.126)
  const green = 0x279657, lime = 0x62c242
  box(tractor, ink, 0, 0.406, 0, 1.826, 0.273, 0.49)
  box(tractor, green, 0.059, 0.657, 0, 1.825, 0.45, 0.683)
  box(tractor, lime, 0.569, 0.912, 0, 0.846, 0.162, 0.691)
  box(tractor, ink, 0.975, 0.712, 0, 0.071, 0.339, 0.539)
  box(tractor, steel, 1.024, 0.38, 0, 0.18, 0.142, 0.821)
  box(tractor, glass, -0.329, 1.122, 0, 0.915, 0.695, 0.725)
  for (const s of [-1, 1]) {
    for (const x of [-0.773, 0.1]) box(tractor, ink, x, 1.138, 0.356 * s, 0.077, 0.69, 0.063)
    box(tractor, green, -0.553, 0.976, 0.488 * s, 1.048, 0.117, 0.33)
    box(tractor, cream, 1.024, 0.826, 0.204 * s, 0.077, 0.101, 0.112)
    for (const [x, r] of [[-0.563, 0.472], [0.681, 0.323]]) {
      drum(tractor, ink, x, r, 0.478 * s, r, 0.301, 14).rotation.x = half
      drum(tractor, gold, x, r, 0.639 * s, r * 0.588, 0.061, 14).rotation.x = half
      drum(tractor, green, x, r, 0.678 * s, r * 0.246, 0.037, 10).rotation.x = half
    }
  }
  box(tractor, lime, -0.335, 1.501, 0, 1.105, 0.123, 0.951)
  drum(tractor, ink, 0.427, 1.237, -0.223, 0.057, 0.62, 8)
  drum(tractor, 0xff9528, -0.715, 1.637, 0.311, 0.088, 0.149, 8)
  return {pasture, dairy, feed}
}
