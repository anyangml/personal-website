// Two fields of points, each drawn from the silhouette back towards the ear.
// Control points on the inner edge give the two speakers distinct profiles.
const profiles = [
  'M0 95 C205 27 329 91 349 204 C356 239 371 255 359 276 C347 299 382 336 398 360 C412 380 387 383 373 386 C361 396 384 409 384 421 Q384 428 370 430 Q390 439 377 450 C358 466 371 475 373 488 Q383 534 332 532 C302 531 256 505 236 552 C200 641 256 708 401 786',
  'M0 127 C136 46 309 82 337 222 C341 244 362 268 352 286 C335 314 372 348 394 370 Q412 389 374 394 C350 396 390 424 376 433 C373 435 367 435 363 436 C387 447 367 459 362 468 Q356 480 366 500 C377 538 342 553 307 543 C268 533 240 523 223 565 C194 646 251 689 380 765',
]
const colours = [
  ['#63738c', '#a5b4c9', '#dae4f3', '#f5f8ff'],
  ['#b17023', '#e5a64d', '#ffd487', '#fff2ca'],
]
const { sin, cos, min, max, PI, abs } = Math
const tau = 2 * PI

function makeSurface(side: number) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', profiles[side])
  const length = path.getTotalLength()
  const samples = 336
  const rows = []
  for (let i = 0; i < samples; i++) {
    const t = i / samples
    const { x, y } = path.getPointAtLength(t * length)
    const curl = 62 * sin(6.4 * t - 1.4) + 20 * cos(t * 22)
    const ripple = 42 * sin(12 * t + .45 * side) - 30 * cos(5 * t)
    const fade = min(1, t * 3.9, (1 - t) * 4) * max(0, min(1, (800 - y) / 155, (y - 58) / 90))
    rows.push({ x, y, t, curl, ripple, fade })
  }
  return rows
}

export function createVoices(ctx: CanvasRenderingContext2D) {
  const groups = profiles.map((_, i) => ({ rows: makeSurface(i), palette: colours[i] }))
  let seed = 457
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const scatter = Array.from({ length: 2200 }, () => ({
    u: random(), index: Math.floor(random() * groups[0].rows.length),
    dx: (random() - .5) * 50, dy: (random() - .5) * 64,
    speed: .017 + random() * .04, size: 1 + random() * 2.8, phase: random() * tau,
  }))

  function draw(time: number, pointer: number, strength: number, topic: number, pulse: number, compact: boolean) {
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, 1000, 800)
    ctx.globalCompositeOperation = 'lighter'
    const burst = min(1, pulse / 1.5)
    const amplitude = 1 + 1.5 * sin(burst * PI)
    const rate = time * .7
    const count = compact ? 53 : 81
    groups.forEach(({ rows, palette }, side) => {
      ctx.save()
      if (side) {
        ctx.translate(1000, 0)
        ctx.scale(-1, 1)
      }
      let colour = -1
      const mouseX = side ? 1000 - pointer : pointer
      const phase = rate * (side ? -1 : 1) + side * 2
      const sway = (side ? -1 : 1) * 5 * sin(rate + side) - 8 * sin(burst * PI)
      const sweep = .5 + .44 * sin(phase + topic * 2)
      const step = compact ? 3 : 2
      for (let i = 0; i < rows.length; i += step) {
        const { x, y, t, curl, ripple, fade } = rows[i]
        const flow = phase * .48 + t * 4
        const wind = 15 * sin(phase + 8 * t)
        const flash = max(0, 1 - 9 * abs(t - sweep))
        const light = .68 + .35 * cos(t * 35 + phase) + flash * .4
        for (let j = 0; j < count; j++) {
          const f = (j + .46 * sin(flow)) / count
          const u = .44 * f + .56 * f * f
          const px = x + sway - u * 393
          if (px < 0) break
          const lift = max(0, 1 - abs(px - mouseX) / 172) * strength
          const py = y + u * (curl + wind) + sin(u * PI) * (ripple + 24 * cos(u * 9 + flow) - 24 * lift)
          const glow = (1 - f) ** 1.24 * light + .23 * lift + .33 * flash + .24 * cos(u * 14 + t * 11 - phase)
          const size = (compact ? 4.1 : 2.4) * (.91 + .28 * glow)
          const alpha = min(.93, .22 + glow + (j < 2 ? .38 : 0)) *
            fade * min(1, px / 113, (1 - f) * 4, (py - 32) / 112, (800 - py) / 114)
          if (alpha <= .01) continue
          ctx.globalAlpha = alpha
          const level = j < 2 ? 3 : glow > 1.14 ? 2 : glow > .65 ? 1 : 0
          if (colour !== level) { colour = level; ctx.fillStyle = palette[level] }
          ctx.fillRect(px, py, size, size)
        }
      }
      // Looser grains carry the motion across the more regular engraved rows.
      ctx.fillStyle = palette[2]
      for (const d of scatter) {
        const u = (d.u + time * d.speed) % 1
        const row = rows[d.index]
        const x = row.x + sway - u * 405 + d.dx + 12 * cos(d.phase + rate)
        const y = row.y + u * row.curl + sin(u * PI) * row.ripple + d.dy + sin(rate + d.phase) * 9
        if (x <= 0 || y <= 0 || y >= 800) continue
        ctx.globalAlpha = (.46 + .39 * cos(d.phase + time)) * row.fade * min(1, x / 88, (1 - u) * 4, u * 10)
        ctx.fillRect(x, y, d.size, d.size)
      }
      ctx.restore()
    })
    // Small pulse between the two speakers. Its rhythm follows the question.
    const centre = 500 + 37 * sin(time * 1.65 + topic * 2.1)
    for (let i = -12; i <= 12; i++) {
      const x = 500 + i * 8
      const volume = Math.exp(-(((x - centre) / 39) ** 2))
      const height = (4 + 33 * volume * (.5 + .5 * cos(i * 2 + time * 4 + topic))) * amplitude
      ctx.globalAlpha = 1 - abs(i) * .054
      ctx.fillStyle = i < -1 ? colours[0][2] : i > 1 ? colours[1][2] : '#fff8d6'
      for (let j = 0; j <= height; j += 5.4) {
        ctx.fillRect(x, 440 - j, 3.6, 3.6)
        if (j) ctx.fillRect(x, 440 + j, 3.6, 3.6)
      }
    }
  }
  return draw
}
