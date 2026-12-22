import { memo, useContext, useEffect, useId, useRef, useState, type RefObject } from 'react'
import { ArrowUp, ChevronDown, WrapText } from 'lucide-react'
import ReactMarkdown, { type Components } from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { type MarkdownPost } from '../data/blogData'
import { getPublicPath } from '../utils/pathUtils'
import 'katex/dist/katex.min.css'
import { CopyButton, NextArticle, ReaderChinese, ReaderToolbar } from './ReaderControls'

interface ArticleProps {
  post: MarkdownPost
  zh: boolean
}

// Markdown stays in English. Only the reader controls follow the site language.
const categories: Record<string, string> = { 'Artificial Intelligence': '人工智能', 'Data Science': '数据科学' }

function CodeBlock({ source, lang }: { source: string; lang?: string }) {
  const zh = useContext(ReaderChinese)
  const id = useId()
  const [open, setOpen] = useState(true)
  const [wrap, setWrap] = useState(false)
  const wrapLabel = zh ? '自动换行' : 'Wrap lines'
  return (
    <div className="reader-code" lang={zh ? 'zh-CN' : 'en'}>
      <div className="reader-code-tools">
        <button className="reader-action" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <ChevronDown aria-hidden size={16}/>{lang || (zh ? '代码' : 'Code')}
        </button>
        {open && <button className="reader-action" aria-label={wrapLabel} title={wrapLabel}
          aria-pressed={wrap} onClick={() => setWrap(!wrap)}><WrapText aria-hidden size={17}/></button>}
        <CopyButton code={source} />
      </div>
      <pre lang="en" id={id} tabIndex={0} hidden={!open} className={wrap ? 'reader-wrap' : undefined}>
        <code>{source}</code>
      </pre>
    </div>
  )
}

function Diagram({ source }: { source: string }) {
  const zh = useContext(ReaderChinese)
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const mount = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    let cancelled = false
    async function draw() {
      const { default: mermaid } = await import('mermaid')
      if (cancelled || !mount.current) return
      const style = getComputedStyle(mount.current)
      const accent = style.getPropertyValue('--accent').trim()
      mermaid.initialize({
        startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: 'base',
        fontFamily: style.fontFamily,
        themeVariables: {
          darkMode: false, taskBkgColor: accent, taskBorderColor: accent, taskTextOutsideColor: style.color,
          sectionBkgColor: '#e7eff7', sectionBkgColor2: '#e7eff7', altSectionBkgColor: '#ffffff',
          gridColor: '#bac9d8', titleColor: style.color, textColor: style.color,
        },
        gantt: { leftPadding: 96, rightPadding: 68, tickInterval: '3month', fontSize: 13 },
      })
      const { svg } = await mermaid.render(`diagram-${id}`, source, mount.current)
      if (cancelled || !mount.current) return
      mount.current.innerHTML = svg
      setStatus('ready')
    }
    draw().catch(() => { if (!cancelled) setStatus('error') })
    return () => { cancelled = true }
  }, [source, id])

  return (
    <div className="reader-diagram" lang={zh ? 'zh-CN' : 'en'}>
      {status === 'loading' && <p role="status">{zh ? '正在载入图表…' : 'Loading diagram…'}</p>}
      {status === 'error' ? (
        <>
          <p role="alert">{zh ? '图表暂时无法显示，以下是原始数据。' : 'The diagram is unavailable. Its source is shown below.'}</p>
          <CodeBlock source={source} lang="Mermaid" />
        </>
      ) : (
        <div className="reader-chart" tabIndex={0} role="group" aria-label={zh ? '图表' : 'Diagram'}>
          <div lang="en" ref={mount} />
        </div>
      )}
    </div>
  )
}

const components: Components = {
  h1: ({ children }) => <h2 tabIndex={-1}>{children}</h2>,
  h2: ({ children }) => <h2 tabIndex={-1}>{children}</h2>,
  h3: ({ children }) => <h3 tabIndex={-1}>{children}</h3>,
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  img: ({ node, alt, ...props }) => <img {...props} decoding="async" alt={alt === 'Image' ? '' : alt ?? ''} />,
  table: ({ children }) => <div className="reader-table" tabIndex={0}><table>{children}</table></div>,
  pre: ({ node, children }) => {
    const code = node?.children[0]
    if (code?.type !== 'element' || code.tagName !== 'code') return <pre>{children}</pre>
    const lang = /language-([\w-]+)/.exec(String(code.properties.className))?.[1]
    const text = code.children[0]
    if (text?.type !== 'text') return <pre>{children}</pre>
    if (lang === 'mermaid') return <Diagram source={text.value} />
    return <CodeBlock source={text.value} lang={lang} />
  },
}

const Prose = memo(function Prose({ source }: { source: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, rehypeKatex]} components={components}>
      {source}
    </ReactMarkdown>
  )
})

// Use rendered headings so the section menu matches both Markdown and embedded HTML.
function ReadingGuide({ body, title }: {
  body: RefObject<HTMLDivElement | null>
  title: RefObject<HTMLHeadingElement | null>
}) {
  const zh = useContext(ReaderChinese)
  const bar = useRef<HTMLDivElement>(null)
  const [headings, setHeadings] = useState<HTMLElement[]>([])
  const [current, setCurrent] = useState(-1)
  useEffect(() => {
    const content = body.current!
    const sections = Array.from(content.querySelectorAll<HTMLElement>('h2, h3'))
    setHeadings(sections)
    function measure() {
      const distance = content.getBoundingClientRect().bottom - innerHeight + scrollY
      const progress = Math.max(0, Math.min(1, scrollY / Math.max(1, distance)))
      const threshold = Math.max((bar.current?.getBoundingClientRect().bottom ?? 0) + 92, innerHeight * .26)
      const next = sections.findIndex(h => h.getBoundingClientRect().top > threshold)
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
      setCurrent((next < 0 ? sections.length : next) - 1)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(content)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [body])

  function jump(heading: HTMLElement) {
    heading.focus({ preventScroll: true })
    heading.scrollIntoView()
  }

  const contentsLabel = zh ? '文章目录' : 'In this article'
  const jumpLabel = zh ? '跳转到章节' : 'Jump to section'
  const topLabel = zh ? '回到文章开头' : 'Top of article'
  return (
    <aside className="reader-guide">
      <div className="reader-progress" aria-hidden ref={bar} />
      <div className="reader-tools">
        {headings.length > 0 && <>
          <nav aria-label={contentsLabel}>
            <span>{contentsLabel}</span>
            {headings.map((heading, i) => (
              <button key={i} lang="en" aria-current={i === current ? 'location' : undefined}
                data-level={heading.tagName} onClick={() => jump(heading)}>{heading.textContent}</button>
            ))}
          </nav>
          <label className="reader-jump">
            <select aria-label={jumpLabel} value="" onChange={e => jump(headings[Number(e.target.value)])}>
              <option hidden disabled value="" lang={headings[current] ? 'en' : undefined}>
                {headings[current]?.textContent ?? jumpLabel}
              </option>
              {headings.map((heading, i) => <option lang="en" value={i} key={i}>{heading.textContent}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden />
          </label>
        </>}
        <button className="reader-top reader-action" aria-label={topLabel} onClick={() => {
          title.current?.focus({ preventScroll: true })
          window.scrollTo({ top: 0 })
        }}>
          <ArrowUp size={17} aria-hidden /><span>{topLabel}</span>
        </button>
      </div>
    </aside>
  )
}

function ArticlePage({ post, zh }: ArticleProps) {
  const [markdown, setMarkdown] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const body = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const request = new AbortController()
    setFailed(false)
    fetch(post.markdownFile, { signal: request.signal })
      .then(response => {
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
          throw new Error('Article unavailable')
        }
        return response.text()
      })
      .then(text => {
        const source = text.replaceAll('{{PUBLIC_URL}}', getPublicPath())
          .replace(/^# (.+)\r?\n/, (line, heading) => heading.trim() === post.title ? '' : line)
        if (!request.signal.aborted) setMarkdown(source)
      })
      .catch(() => { if (!request.signal.aborted) setFailed(true) })
    return () => request.abort()
  }, [post.markdownFile, post.title, attempt])

  return (
    <article className="reader" lang={zh ? 'zh-CN' : 'en'}>
      <header className="reader-title">
        <ReaderToolbar />
        <h1 lang="en" ref={title} tabIndex={-1} className={post.title.length > 40 ? 'reader-long' : undefined}>{post.title}</h1>
        <div className="reader-deck">
          <p className="reader-meta">
            <span>{zh ? categories[post.category] ?? post.category : post.category}</span>
            {zh ? post.dateZh : post.date}
          </p>
          <p>{zh ? post.summaryZh : post.summary}</p>
        </div>
      </header>
      {failed ? (
        <div className="reader-message" role="alert">
          <p>{zh ? '文章暂时无法载入。' : 'Couldn’t load this article.'}</p>
          <button className="reader-action" onClick={() => setAttempt(n => n + 1)}>{zh ? '重试' : 'Try again'}</button>
        </div>
      ) : markdown === undefined ? (
        <div className="reader-message" role="status">{zh ? '正在载入文章…' : 'Loading article…'}</div>
      ) : (
        <div className="reader-layout">
          <ReadingGuide body={body} title={title} />
          <div className="reader-prose" ref={body} lang="en"><Prose source={markdown} /></div>
        </div>
      )}
      <NextArticle post={post} />
    </article>
  )
}

export default function Article(props: ArticleProps) {
  return (
    <ReaderChinese.Provider value={props.zh}>
      <ArticlePage key={props.post.id} {...props} />
    </ReaderChinese.Provider>
  )
}
