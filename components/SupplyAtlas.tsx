import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Play, X } from 'lucide-react'
import { getResourcePath } from '../utils/pathUtils'
import type { BlogPost } from '../data/blogData'
import { NextArticle, ReaderChinese, ReaderToolbar } from './ReaderControls'
import './supply-atlas.css'

const base = getResourcePath('/where-things-come-from/')
// Follow the payment back from the purchaser to the shop, dairy and farm.
const paymentPath = 'M40 272 Q52 369 194 367 C316 403 462 381 459 193 C466 12 239 63 121 137'

function Film({ zh, payments }: { zh: boolean, payments: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [show, setShow] = useState(false)
  const title = zh ? '万物从哪来 · 英文短片' : 'Where Things Come From · Short film'

  return <>
    <button className="project-play" aria-haspopup="dialog" onClick={() => {
      setShow(true)
      dialog.current?.showModal()
    }}>
      <span><Play size={14} fill="currentColor" aria-hidden /></span>
      {zh ? '观看短片' : 'Watch the film'}<time dateTime="PT30S">0:30</time>
    </button>
    <dialog ref={dialog} className="project-film" aria-label={title}
      onClose={() => setShow(false)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
      <div>
        <button type="button" aria-label={zh ? '关闭短片' : 'Close film'} onClick={() => dialog.current?.close()}>
          <X size={21} aria-hidden />
        </button>
        {show && <video controls playsInline autoPlay poster={base + 'poster.webp'} src={base + 'tour.mp4'} aria-label={title}>
          <track kind="subtitles" label="中文" srcLang="zh" src={base + 'tour.zh.vtt'} default={zh} />
          <track kind="captions" label="English" srcLang="en" src={base + 'tour.en.vtt'} default={!zh} />
        </video>}
        <a href={payments}>
          {zh ? '试试牛奶的付款路线' : 'Follow the money in the atlas'} <ArrowUpRight size={18} aria-hidden />
        </a>
      </div>
    </dialog>
  </>
}

export default function SupplyAtlas({ post, zh }: { post: BlogPost, zh: boolean }) {
  const atlas = base + '?lang=' + (zh ? 'zh' : 'en')
  const milk = atlas + '#milk'
  const payments = milk + '?lens=profit'
  const truck = atlas + '#gb3630'
  const chips = atlas + '#cross'
  return <ReaderChinese.Provider value={zh}>
    <article className="reader supply-article">
      <ReaderToolbar />
      <header className="atlas-feature">
        <div className="project-copy">
          <p className="project-kind">{zh ? '彭安洋' : 'Anyang Peng'} <span>·</span> <time dateTime="2026-12-25">{zh ? post.dateZh : post.date}</time></p>
          <h1>{zh ? post.titleZh : <>Where Things<br /><i>Come From</i></>}</h1>
          <div className="project-intro">
            {zh ? <>
              <p>我一直想要一张像 Google Earth 那样，可以自由缩放的经济地图。</p>
              <p>拉远，能看到各行各业如何相互依赖。拉近，能走进一家具体的工厂，看看它采购什么、生产什么，又把产品卖给谁。</p>
              <p>于是，我试着做了一张。</p>
              <p>目前，这张地图将 20 个行业门类、252 条供应链放进了同一个可以自由探索的三维世界。</p>
            </> : <>
              <p>I’ve always wanted a map of the economy that works a little like Google Earth.</p>
              <p>Zoom out, and you see how entire industries depend on one another. Zoom in, and you find yourself inside a factory, looking at what it buys, what it makes, and who it sells to.</p>
              <p>So I started building one.</p>
              <p>Today, it brings together 252 supply chains across 20 sectors in a single, interactive 3D world.</p>
            </>}
          </div>
          <div className="project-actions">
            <a className="solid" href={atlas}>{zh ? '探索三维地图' : 'Explore the atlas'} <ArrowUpRight size={18} aria-hidden /></a>
            <Film zh={zh} payments={payments} />
          </div>
        </div>
        <a className="supply-sketch" href={payments}>
          <svg viewBox="0 0 600 492" fill="none" aria-hidden>
            <path className="route-rule" d={paymentPath} />
            <path className="route-flow" d={paymentPath} />
            <path d="M12-7 0 0l12 7" transform="translate(337 69) rotate(.5)" />
            <path d="M-12-7 0 0l-12 7" transform="translate(373 364) rotate(-25.5)" />
          </svg>
          {['farm', 'dairy', 'store', 'milk', 'coin'].map(name =>
            <img alt="" className={'supply-' + name} src={base + name + '.webp'} loading="lazy" decoding="async" key={name} />
          )}
          <span>{zh ? '追踪牛奶的付款路线' : 'Follow the money'} <ArrowRight size={18} aria-hidden /></span>
        </a>
      </header>
      <section className="reader-layout supply-example">
        <h2>{zh ? '跟着货物走，再跟着钱走' : 'Follow the goods. Then follow the money.'}</h2>
        <div className="reader-prose">
          {zh ? <>
            <p>就拿一盒再普通不过的<a href={milk}>牛奶</a>来说。</p>
            <p>牧场产出生乳，乳品厂负责加工和包装，冷藏车把鲜奶送到超市。整个过程似乎很好理解。</p>
            <p>可当你在收银台付完钱，这笔钱会沿着原路返回吗？</p>
            <p>谁来支付冷藏车的运费？<a href={payments}>零售价里有多少能回到牧场</a>？乳品厂付完原奶、包装、电力和人工等费用之后，又真正赚了多少钱？</p>
            <p>这些都是我想弄明白的问题。</p>
            <p>然后，我又对那辆<a href={truck}>冷藏车</a>产生了兴趣。它是谁造的？制冷系统从哪儿来？钢材、电子元件和轮胎，又分别由谁提供？</p>
            <p>不知不觉间，一盒牛奶已经把我们从农业带到了制造业、能源、物流，甚至<a href={chips}>半导体行业</a>。</p>
            <p>这也是经济世界最让我着迷的地方。<strong>你几乎可以从任何一个地方出发。</strong></p>
          </> : <>
            <p>Take something as ordinary as <a href={milk}>a carton of milk</a>.</p>
            <p>It starts on a farm, gets processed and packaged at a dairy, and travels in a refrigerated truck to a supermarket. The journey seems straightforward enough.</p>
            <p>But when you pay for it, does the money travel the same route in reverse?</p>
            <p>Who pays the trucking company? <a href={payments}>How much of the retail price reaches the farmer?</a> And after paying for raw milk, packaging, electricity and labour, how much does the dairy actually earn?</p>
            <p>These are the questions I wanted to explore.</p>
            <p>And then there’s <a href={truck}>the truck itself</a>. Who built it? Where did its refrigeration system come from? Who supplied the steel, the electronics, the tyres?</p>
            <p>Before long, a carton of milk has taken us from agriculture to manufacturing, energy, logistics and <a href={chips}>semiconductors</a>.</p>
            <p>That’s what I find fascinating about the economy. <strong>You can start almost anywhere.</strong></p>
          </>}
        </div>
      </section>
      <NextArticle post={post} />
    </article>
  </ReaderChinese.Provider>
}
