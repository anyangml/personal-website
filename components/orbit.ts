// A twisted, foreshortened ribbon. The positive half passes in front of the
// jacket, the other behind the head. Both meet at the same two turning points.
export function createOrbit(back: HTMLCanvasElement, front: HTMLCanvasElement) {
  const under = back.getContext('2d')
  const over = front.getContext('2d')
  if (!under || !over) return
  const { sin, cos, hypot, PI } = Math
  const tau = PI * 2
  const size = 1340
  const pad = (size - 1000) / 2
  const steps = 1320
  const layers = 15
  const offset = new Float32Array(steps * layers)
  const jitter = new Float32Array(offset.length)
  let seed = 457
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < offset.length; i++) {
    const layer = i % layers
    // Regular contour rows in the center, loose grains at the edges.
    offset[i] = layer < 12 ? (layer - 5.5) / 6 + (random() - .5) * .035 :
      (random() + random() - 1) * 2.3
    jitter[i] = random() - .5
  }
  let spacing = 1

  function resize() {
    const width = back.clientWidth
    const pixels = Math.min(1920, Math.round(width * Math.min(devicePixelRatio, 2.5)))
    spacing = width < 620 ? 2 : 1
    for (const ctx of [under!, over!]) {
      ctx.canvas.width = ctx.canvas.height = pixels
      const scale = pixels / size
      ctx.setTransform(scale, 0, 0, scale, pad * scale, pad * scale)
      const shade = ctx.createLinearGradient(-20, 750, 1020, 230)
      shade.addColorStop(0, '#b47324')
      shade.addColorStop(.14, '#ffda86')
      shade.addColorStop(.28, '#fff1c1')
      shade.addColorStop(.46, '#dda349')
      shade.addColorStop(.67, '#fdd383')
      shade.addColorStop(.8, '#fff0b8')
      shade.addColorStop(1, '#bc7923')
      ctx.fillStyle = shade
    }
  }

  // Share the same moving surface between the grains, edge threads and beads.
  function sample(a: number, time: number) {
    const c = cos(a), s = sin(a)
    const dx = 86 * c - 526 * s, dy = 204 * c + 290 * s
    const speed = hypot(dx, dy)
    const nx = dy / speed, ny = -dx / speed
    const turn = 3 * a - time * .85
    const fold = sin(turn)
    const width = (13 + 32 * c * c) * (.68 + .32 * cos(turn * 4 / 3))
    const swell = 8 * sin(a * 4 - time) + 5 * sin(a * 6 + time * .46)
    const x = 500 + 526 * c + 86 * s + nx * swell
    const y = 485 - 290 * c + 204 * s + ny * swell
    return { x, y, nx, ny, width, turn, fold, s }
  }

  function thread(side: number, phase: number, time: number, reveal: number) {
    function edge(t: number) {
      const p = sample((t - .22) * tau, time)
      const distance = side * (1.1 * p.width + 6) + 6.4 * p.fold
      return { x: p.x + p.nx * distance, y: p.y + p.ny * distance }
    }
    // Split at the two tangent points so the thread shares the portrait's occlusion.
    function segment(ctx: CanvasRenderingContext2D, from: number, to: number) {
      const end = Math.min(reveal, to)
      if (end <= from) return
      const count = Math.ceil((end - from) * 290)
      ctx.beginPath()
      for (let i = 0; i <= count; i++) {
        const { x, y } = edge(from + (end - from) * i / count)
        ctx.lineTo(x, y)
      }
      ctx.lineWidth = spacing === 2 ? 2.3 : 1.55
      ctx.strokeStyle = side === 1 ? '#d7a653' : '#fff0c6'
      ctx.globalAlpha = .53
      ctx.stroke()
    }
    segment(under!, 0, .22)
    segment(over!, .22, .72)
    segment(under!, .72, 1)

    const t = (time * .067 + phase) % 1
    if (t > reveal) return
    const ctx = t >= .22 && t < .72 ? over! : under!
    const { x, y } = edge(t)
    const r = spacing === 2 ? 36 : 26
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, '#fffde9')
    glow.addColorStop(.11, '#fff7cb')
    glow.addColorStop(.17, '#ffd57e')
    glow.addColorStop(.22, '#efb145')
    glow.addColorStop(.26, 'rgba(255,197,91,.53)')
    glow.addColorStop(1, 'rgba(255,183,64,0)')
    ctx.save()
    ctx.globalAlpha = Math.min(1, (reveal - t) * 22)
    ctx.fillStyle = glow
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
    ctx.restore()
  }

  function draw(time: number, reveal: number) {
    for (const ctx of [under!, over!]) ctx.clearRect(-pad, -pad, size, size)
    const drift = time * .26
    const end = steps * Math.min(reveal, 1)
    for (let i = 0; i < end; i += spacing) {
      const a = (i / steps - .22) * tau
      const { x, y, nx, ny, width, turn, fold, s } = sample(a, time)
      const ctx = s >= 0 ? over! : under!
      const flow = (a - drift) * 25
      const wave = Math.sin(flow) * .38
      const pulse = Math.pow(.5 + .5 * cos(3 * a - 1.34 * time), 12)
      const point = (2.35 + .73 * pulse) * (spacing === 2 ? 1.3 : 1)
      for (let j = 0; j < layers; j++) {
        const idx = i * layers + j
        const u = offset[idx]
        const dust = j >= 12
        const across = u * width + fold * (u * u - .3) * 7 + (dust ? 6 * sin(turn + j) : 0)
        const along = (jitter[idx] * (dust ? 24 : .68) + wave + j % 2 * .45) * spacing
        const w = point * (1 + jitter[idx] * .83) * (dust ? .65 : 1)
        ctx.globalAlpha = dust ? .5 + wave * .48 : .84 + .14 * pulse - Math.abs(u) * .24
        ctx.fillRect(x + nx * across - ny * along - w / 2, y + ny * across + nx * along - w / 2, w, w)
      }
    }
    thread(1, .39, time, reveal)
    thread(-1, .89, time, reveal)
  }
  return { resize, draw }
}
