import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { articleHash, blogData, type BlogPost } from '../data/blogData'
import { Frontispiece } from './Frontispiece'
import { Socials } from './Contact'
import { MotionButton, type MotionProps } from './MotionButton'
import './home.css'

const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
function Beijing({ zh }: { zh: boolean }) {
  const [local, setLocal] = useState(() => time.format(Date.now()))
  useEffect(() => {
    const tick = setInterval(() => setLocal(time.format(Date.now())), 10000)
    return () => clearInterval(tick)
  }, [])
  return <div className="beijing">
    <svg viewBox="0 0 40 40" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M20 1V16" stroke="currentColor" strokeWidth="3.4" transform={'rotate(' + 30 * i + ' 20 20)'} />)}
    </svg>
    <span>{zh ? '北京' : 'Beijing'}, {local}</span>
  </div>
}

function HandwrittenHello() {
  return <svg className="hello" role="img" aria-label="Hi, I’m" viewBox="0 0 176 64" fill="none">
    <g stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength="1" d="M9 24Q18 3 21 9T6 56 M53 4Q41 19 31 54 M3 38Q18 32 52 28 M58 29C43 58 54 52 69 38 M63 16L62 18 M71 50L65 59" />
      <path pathLength="1" d="M92 17Q114 10 133 11M116 13L99 51M86 54Q102 48 117 48 M143 10L136 22 M128 31L120 50Q152 13 143 36L138 48Q167 12 159 34T173 39" />
    </g>
  </svg>
}

const essays = [...blogData].reverse()
export function Home({ zh, preloadArticle, ...motion }: MotionProps & { zh: boolean, preloadArticle: (post: BlogPost) => void }) {
  const [active, setActive] = useState(0)
  const selected = essays[active]
  const stage = useRef<HTMLDivElement>(null)
  const art = useRef<HTMLDivElement>(null)
  const writing = useRef<HTMLElement>(null)
  const [reading, setReading] = useState(false)

  useLayoutEffect(() => {
    const target = art.current!
    const list = writing.current!
    const desktop = matchMedia('(min-width: 821px)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function paint() {
      frame = 0
      if (reduced.matches || !desktop.matches) {
        target.style.setProperty('--mx', '0')
        target.style.setProperty('--my', '0')
      }
      const top = list.getBoundingClientRect().top
      const intro = 1 - top / innerHeight
      setReading(desktop.matches && intro > .46)
      target.style.setProperty('--scroll', String(reduced.matches ? 0 : Math.max(0, Math.min(1, intro))))
    }
    function request() { if (!frame) frame = requestAnimationFrame(paint) }
    function point(event: PointerEvent) {
      if (!desktop.matches || reduced.matches || event.pointerType !== 'mouse' || (motion.paused && !target.classList.contains('show-book'))) return
      target.style.setProperty('--mx', String(event.clientX / innerWidth - .5))
      target.style.setProperty('--my', String(event.clientY / innerHeight - .5))
    }
    const root = stage.current!
    root.classList.add('is-live')
    paint()
    root.addEventListener('pointermove', point)
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    reduced.addEventListener('change', request)
    return () => {
      root.classList.remove('is-live')
      root.removeEventListener('pointermove', point)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      reduced.removeEventListener('change', request)
      cancelAnimationFrame(frame)
    }
  }, [motion.paused])

  return <div ref={stage} className="wrap stage">
    <div className="feature">
      <section id="top" className="intro" aria-labelledby="name">
        <div className="opener">
          {!zh && <HandwrittenHello />}
          <h1 id="name">{zh
            ? <><small className="hello-zh">你好，我是</small>彭安洋 <span lang="en">Anyang <i>Peng</i></span></>
            : <>Anyang <i>Peng</i></>}</h1>
          <p className="statement">{zh
            ? <>我在美国西北大学读了化工博士，<br />现在做 AI 研究，也写技术文章。<br />我关注科技创业、产品增长和早期投资。</>
            : 'I’m an AI researcher and writer with a PhD in chemical engineering from Northwestern. I’m interested in early-stage investing and how tech startups grow.'}</p>
          <div className="actions">
            <a className="solid" href="#interviews">
              {zh ? '访谈邀请' : 'Interview series'}
              <ArrowDown size={17} aria-hidden />
            </a>
            <a className="text-link" href="#writing">{zh ? '精选文章' : 'My writing'}<ArrowDown size={17} aria-hidden /></a>
          </div>
        </div>
        <div className="signoff">
          <Socials zh={zh} />
          <Beijing zh={zh} />
        </div>
      </section>
      <div className={'art-stage' + (reading ? ' show-book' : '')} ref={art}>
        <Frontispiece zh={zh} paused={motion.paused} visible={!reading} />
        {!reading && <MotionButton zh={zh} {...motion} />}
        <a className="edition" href={articleHash(selected)} inert={!reading} tabIndex={-1}
          aria-label={zh ? selected.titleZh : selected.title} onPointerEnter={() => preloadArticle(selected)}>
          {essays.map((post, index) => (
            <img key={post.id} className="book" src={post.cover} width={960} height={1296} alt=""
              data-depth={(index - active + essays.length) % essays.length} />
          ))}
        </a>
      </div>
    </div>
    <section ref={writing} id="writing">
      <h2 data-enter>{zh ? '精选文章' : <>Selected <i>writing</i></>}</h2>
      <div className="essays">
        {essays.map((post, index) => <a key={post.id} href={articleHash(post)} data-enter
          data-active={post.id === selected.id} data-entry={post.id}
          onPointerEnter={() => { setActive(index); preloadArticle(post) }}
          onFocus={() => { setActive(index); preloadArticle(post) }}>
          <img className="book" src={post.cover} width={960} height={1296} alt="" />
          <div>
            <h3>{zh ? post.titleZh : post.id === 1 ? 'Modeling Oil Blends' : post.title}</h3>
            <div className="essay-meta">
              <time>{zh ? post.dateZh : post.date}</time>
              {'interactive' in post ? <span>{zh ? post.categoryZh : post.category}</span> : zh && <span>英文原文</span>}
            </div>
            <p>{zh ? post.summaryZh : post.summary}</p>
          </div>
          <ArrowUpRight aria-hidden strokeWidth={1.6}/>
        </a>)}
      </div>
    </section>
  </div>
}
