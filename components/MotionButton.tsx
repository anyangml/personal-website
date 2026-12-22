import { Pause, Play } from 'lucide-react'

export type MotionProps = { paused: boolean, toggleMotion: () => void }

export function MotionButton({ paused, toggleMotion, zh }: MotionProps & { zh: boolean }) {
  const Icon = paused ? Play : Pause
  const label = paused ? (zh ? '播放粒子动画' : 'Play particle motion') : (zh ? '暂停粒子动画' : 'Pause particle motion')
  return <button className="motion-button" aria-label={label} title={label} onClick={toggleMotion}>
    <Icon size={14} fill="currentColor" strokeWidth={1.2} aria-hidden />
  </button>
}
