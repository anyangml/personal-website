import { useEffect, useRef } from 'react'

import { createVoices } from './voices'

export function Dialogue({ paused, topic }: { paused: boolean, topic: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const update = useRef<((pause: boolean, topic: number) => void) | null>(null)

  useEffect(() => {
    const el = canvas.current!
    if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return
    const context = el.getContext('2d')
    if (!context) return
    const ctx = context
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let paint: ReturnType<typeof createVoices> | undefined
    let visible = false, stopped = false, selected = 0
    let frame = 0, time = 0, last = 0, pulse = 2
    let pointer = 0, target = 0, strength = 0, influence = 0
    const running = () => !stopped && !reduced.matches

    function request() {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
    }
    function draw(now: number) {
      frame = 0
      if (!visible || document.hidden) return
      const playing = running()
      if (!last || !playing || now - last >= 1000 / 36) {
        const dt = playing && last ? Math.min(.075, (now - last) / 1000) : 0
        time += dt
        pulse += dt
        pointer += (target - pointer) * (1 - Math.exp(-dt * 10))
        strength += (influence - strength) * (1 - Math.exp(-dt * 7))
        last = now
        paint ??= createVoices(ctx)
        paint(time, pointer, strength, selected, pulse, el.clientWidth < 520)
      }
      if (playing) request()
    }
    function refresh() { last = 0; request() }
    function point(event: PointerEvent) {
      if (!visible || !running() || event.pointerType !== 'mouse') return
      const box = el.getBoundingClientRect()
      if (!box.width || !box.height) return
      target = (event.clientX - box.left) * 1000 / box.width
      const y = (event.clientY - box.top) * 800 / box.height
      influence = Math.max(0, 1 - Math.abs(y - 400) / 425)
    }
    function leave() { influence = 0 }
    function resize() {
      if (!el.clientWidth || !el.clientHeight) return
      const ratio = Math.min(2, window.devicePixelRatio || 1, 1920 / el.clientWidth)
      el.width = Math.round(el.clientWidth * ratio)
      el.height = Math.round(el.clientHeight * ratio)
      ctx.setTransform(el.width / 1000, 0, 0, el.height / 800, 0, 0)
      refresh()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    const sizing = new ResizeObserver(resize)
    observer.observe(el)
    sizing.observe(el)
    reduced.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pointermove', point, { passive: true })
    document.addEventListener('pointerleave', leave)
    update.current = (pause, next) => {
      stopped = pause
      if (next !== selected) pulse = running() ? 0 : 2
      selected = next
      refresh()
    }
    return () => {
      update.current = null
      cancelAnimationFrame(frame)
      observer.disconnect()
      sizing.disconnect()
      reduced.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pointermove', point)
      document.removeEventListener('pointerleave', leave)
    }
  }, [])

  useEffect(() => { update.current?.(paused, topic) }, [paused, topic])
  return <canvas aria-hidden ref={canvas} />
}
