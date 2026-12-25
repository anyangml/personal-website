import '@fontsource-variable/dm-sans'
import '@fontsource-variable/newsreader/standard.css'
import '@fontsource-variable/newsreader/standard-italic.css'
import './styles.css'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { articleHash, blogData, type BlogPost } from './data/blogData'
import { Background } from './components/Portfolio'
import { Home } from './components/Home'
import { Contact, Interviews } from './components/Contact'

const loadArticle = () => import('./components/Article')
const Article = lazy(loadArticle)
const loadMaterials = () => import('./components/materials/MaterialsMap')
const loadSupply = () => import('./components/SupplyAtlas')
const readers = {
  'ai-in-materials-rd': { load: loadMaterials, View: lazy(loadMaterials) },
  'where-things-come-from': { load: loadSupply, View: lazy(loadSupply) },
}
function preloadArticle(post: BlogPost) {
  if ('interactive' in post) void readers[post.interactive].load()
  else void loadArticle()
}
const aboutLinks = ['#about', '#experience', '#education', '#research', '#publications']
// Preserve links to the earlier standalone preview.
if (location.hash === '#projects') history.replaceState(history.state, '', '#writing/where-things-come-from')
const pageFor = (hash: string) => aboutLinks.includes(hash) ? 'about'
  : blogData.some(item => articleHash(item) === hash) ? hash : 'home'

function Header({ page, zh, toggle }: { page: string, zh: boolean, toggle: () => void }) {
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState('top')
  const [tone, setTone] = useState('night')
  useEffect(() => {
    if (page !== 'home') return
    const writing = document.getElementById('writing')!
    const interviews = document.getElementById('interviews')!
    const header = document.querySelector('header')!
    function track() {
      const trigger = innerHeight * .5
      const dark = interviews.getBoundingClientRect().top
      const paper = writing.getBoundingClientRect().top
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      setSection(dark < trigger || atEnd ? 'interviews' : paper < trigger ? 'writing' : 'top')
      const edge = header.offsetHeight + 1
      setTone(paper < edge && dark >= edge && !atEnd ? 'writing' : 'night')
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [page])
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.masthead')) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])
  const current = page === 'home' ? section : page === 'about' ? 'about' : 'writing'
  const nav = { top: zh ? '首页' : 'Home', writing: zh ? '文章' : 'Writing', interviews: zh ? '访谈' : 'Interviews', about: zh ? '关于我' : 'About' }
  return (
    <header className={page === 'home' ? 'masthead ' + tone : 'masthead'} onKeyDown={event => {
      if (event.key === 'Escape' && open) { setOpen(false); document.getElementById('toggle')?.focus() }
    }} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <div className="wrap head-row">
        <a href="#top" className="monogram" aria-label={zh ? '彭安洋 首页' : 'Anyang Peng home'} onClick={() => setOpen(false)}>
          <span lang="en">A<i>P</i><b>.</b></span>
        </a>
        <button id="toggle" aria-expanded={open} aria-controls="navigation" aria-label={open ? (zh ? '关闭菜单' : 'Close menu') : (zh ? '打开菜单' : 'Open menu')}
          onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
        <nav id="navigation" className={open ? 'menu-open' : ''} aria-label={zh ? '主导航' : 'Main'}>
          {Object.entries(nav).map(([key, label]) => (
            <a href={'#' + key} key={key} aria-current={current === key ? 'location' : undefined}
              onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="head-tools">
          <button className="language" onClick={() => { setOpen(false); toggle() }} lang={zh ? 'en' : 'zh-CN'}
            aria-label={zh ? 'Switch to English' : '切换到中文'}>{zh ? 'EN' : '中文'}</button>
          <a className="contact-link" href="#contact" onClick={() => setOpen(false)}>
            {zh ? '联系我' : 'Contact'} <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  )
}

function initialLanguage() {
  const requested = new URLSearchParams(location.search).get('lang')
  if (requested === 'zh' || requested === 'en') return requested === 'zh'
  try { return localStorage.getItem('ap-language') === 'zh' } catch { return false }
}

export default function App() {
  const [zh, setZh] = useState(initialLanguage)
  useLayoutEffect(() => {
    // Consume the atlas return language once so a later switch survives refresh.
    const url = new URL(location.href)
    const requested = url.searchParams.get('lang')
    if (requested === 'zh' || requested === 'en') {
      url.searchParams.delete('lang')
      history.replaceState(history.state, '', url)
    }
    function restoreLanguage(event: PageTransitionEvent) {
      if (!event.persisted) return
      try {
        const saved = localStorage.getItem('ap-language')
        if (saved === 'zh' || saved === 'en') setZh(saved === 'zh')
      } catch { /* Keep the restored language when storage is unavailable. */ }
    }
    window.addEventListener('pageshow', restoreLanguage)
    return () => window.removeEventListener('pageshow', restoreLanguage)
  }, [])
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const motion = { paused, toggleMotion: () => setPaused(value => !value) }
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function sync() { setPaused(reduced.matches) }
    reduced.addEventListener('change', sync)
    return () => reduced.removeEventListener('change', sync)
  }, [])
  const [route, setRoute] = useState({ hash: location.hash, jump: true, focus: false, restore: null as number | null })
  const bookmark = useRef<{ node: HTMLElement, top: number } | null>(null)
  const { hash } = route
  const page = pageFor(hash)
  const post = blogData.find(item => articleHash(item) === hash)
  const Interactive = post && 'interactive' in post ? readers[post.interactive].View : null

  function go(hash: string, push = true) {
    const jump = pageFor(hash) !== page
    if (push && hash !== location.hash) {
      if (page === 'home') history.replaceState({ y: scrollY }, '')
      history.pushState(null, '', hash)
    }
    setRoute({ hash, jump, focus: true, restore: push ? null : history.state?.y ?? null })
  }

  function switchLanguage() {
    // Translations can change the height of every preceding section.
    const sections = document.querySelectorAll<HTMLElement>('main section, #contact, .reader-prose')
    const node = Array.from(sections).reverse().find(el => el.getBoundingClientRect().top < innerHeight * .6)
    if (node) bookmark.current = { node, top: node.getBoundingClientRect().top }
    setZh(value => !value)
  }
  function followLink(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || !link.hash || link.target) return
    event.preventDefault()
    if (link.hash === '#main') {
      document.getElementById('main')?.focus({ preventScroll: true })
      window.scrollTo({top: 0})
    } else go(link.hash)
  }

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onHistory = () => go(location.hash, false)
    window.addEventListener('popstate', onHistory)
    return () => {
      history.scrollRestoration = 'auto'
      window.removeEventListener('popstate', onHistory)
    }
  }, [page])

  useLayoutEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    if (bookmark.current) {
      const { node, top } = bookmark.current
      if (node.isConnected) window.scrollBy({ top: node.getBoundingClientRect().top - top, behavior: 'instant' })
      bookmark.current = null
    }
    document.title = post ? (zh ? post.titleZh : post.title) + ' — Anyang Peng' : page === 'about'
      ? (zh ? '关于我' : 'About') + ' — Anyang Peng' : zh ? 'Anyang Peng · AI、科学与商业' : 'Anyang Peng — AI, Science & Business'
    try { localStorage.setItem('ap-language', zh ? 'zh' : 'en') } catch { /* Preference is optional. */ }
    // Animate the live page so the sticky navigation keeps receiving input.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const elements = document.querySelectorAll<HTMLElement>('main, footer')
    const fades = Array.from(elements, node => node.animate?.(
      [{ opacity: .35 }, { opacity: 1 }], { duration: 330, easing: 'cubic-bezier(.21,.79,.23,1)' }
    ))
    return () => fades.forEach(fade => fade?.cancel())
  }, [page, post, zh])

  useLayoutEffect(() => {
    const target = document.getElementById(route.hash.slice(1))
    const main = document.getElementById('main')!
    if (route.focus) {
      const next = target || main
      next.tabIndex = -1
      next.focus({ preventScroll: true })
    }
    const behavior = route.jump ? 'instant' : 'auto'
    if (route.restore != null) window.scrollTo({ top: route.restore, behavior: 'instant' })
    else if (target && route.hash !== '#top') target.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
  }, [route])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('arrive')
        observer.unobserve(entry.target)
      }
    })
    document.querySelectorAll('[data-enter]').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [page])

  return (
    <div onClick={followLink} data-paused={paused}>
      <a className="skip" href="#main">{zh ? '跳转到正文' : 'Skip to content'}</a>
      <Header page={page} zh={zh} toggle={switchLanguage} />
      <main id="main" tabIndex={-1}>
        {post ? (
          <Suspense fallback={<div className="wrap py-16 min-h-[100svh]" role="status">{zh ? '正在打开文章…' : 'Opening article…'}</div>}>
            {'markdownFile' in post
              ? <Article post={post} zh={zh} />
              : Interactive && <Interactive post={post} zh={zh} />}
          </Suspense>
        ) : page === 'about' ? <Background zh={zh} /> : <>
            <Home zh={zh} preloadArticle={preloadArticle} {...motion} />
            <Interviews zh={zh} {...motion} />
          </>}
      </main>
      {page === 'home' ? <Contact zh={zh} /> :
        <footer className="end-nav"><div className="wrap">
          <a className="text-link" href="#contact">{zh ? '联系我' : 'Contact'} <ArrowUpRight size={20} /></a>
          <button onClick={() => window.scrollTo({ top: 0 })}>{zh ? '回到顶部' : 'Back to top'} <ArrowUp size={18} /></button>
        </div></footer>}
    </div>
  )
}
