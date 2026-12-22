import { useEffect, useRef } from 'react'
import { getResourcePath } from '../utils/pathUtils'
import { createOrbit } from './orbit'

export function Frontispiece({ zh, paused, visible }: { zh: boolean, paused: boolean, visible: boolean }) {
  const rear = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)

  useEffect(() => {
    if (!visible) return
    const layer = rear.current!
    const orbit = createOrbit(layer, front.current!)
    if (!orbit) return
    let frame = 0
    let last = 0
    let onScreen = typeof IntersectionObserver === 'undefined'
    let needsResize = true
    const paint = () => {
      const p = Math.min(1, elapsed.current * .92)
      orbit.draw(elapsed.current, paused ? 1 : p * p * (3 - 2 * p))
    }
    function animate(now: number) {
      if (!last || now - last >= 1000 / 48 - .5) {
        if (last) elapsed.current += Math.min(.05, (now - last) / 1000)
        last = now
        paint()
      }
      frame = requestAnimationFrame(animate)
    }
    function resume() {
      cancelAnimationFrame(frame)
      last = 0
      if (document.hidden || !onScreen) return
      if (needsResize) {
        orbit!.resize()
        needsResize = false
      }
      if (paused) paint()
      else frame = requestAnimationFrame(animate)
    }
    const resize = new ResizeObserver(() => { needsResize = true; resume() })
    const viewport = onScreen ? null : new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      resume()
    })
    resize.observe(layer)
    viewport?.observe(layer)
    if (paused) elapsed.current = Math.max(1.1, elapsed.current)
    resume()
    document.addEventListener('visibilitychange', resume)
    return () => {
      viewport?.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', resume)
      cancelAnimationFrame(frame)
    }
  }, [paused, visible])

  return <div className="portrait">
    <canvas className="orbit" aria-hidden ref={rear} />
    <img width={1254} height={1254} fetchPriority="high"
      src={getResourcePath('/static/images/anyang-interview.webp')}
      alt={zh ? '彭安洋的黑白肖像' : 'Black and white portrait of Anyang Peng'} />
    <canvas className="orbit" aria-hidden ref={front} />
  </div>
}
