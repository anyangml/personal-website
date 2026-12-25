import { createContext, useContext, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Link2 } from 'lucide-react'
import { articleHash, blogData, type BlogPost } from '../data/blogData'
import './article.css'

export const ReaderChinese = createContext(false)

export function CopyButton({ code }: { code?: string }) {
  const zh = useContext(ReaderChinese)
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  useEffect(() => {
    if (status === 'idle' || (status === 'manual' && !code)) return
    const timer = setTimeout(() => setStatus('idle'), 2600)
    return () => clearTimeout(timer)
  }, [status, code])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code ?? window.location.href)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }

  if (status === 'manual' && !code) {
    return <input className="reader-url" aria-label={zh ? '复制文章地址' : 'Copy article address'} readOnly autoFocus
      value={window.location.href} onFocus={e => e.target.select()} onBlur={() => setStatus('idle')} />
  }
  const Icon = status === 'copied' ? Check : code ? Copy : Link2
  let label = code ? (zh ? '复制代码' : 'Copy code') : (zh ? '复制链接' : 'Copy link')
  if (status === 'copied') label = zh ? '已复制' : 'Copied'
  if (status === 'manual') label = zh ? '请手动复制' : 'Copy manually'
  return (
    <button className="reader-action" onClick={copy} aria-live="polite">
      <Icon size={17} aria-hidden key={status} />{label}
    </button>
  )
}

export function ReaderToolbar() {
  const zh = useContext(ReaderChinese)
  return (
    <div className="reader-toolbar">
      <a className="reader-action" href="#writing"><ArrowLeft size={18} aria-hidden />{zh ? '全部文章' : 'All writing'}</a>
      <CopyButton />
    </div>
  )
}

export function NextArticle({ post }: { post: BlogPost }) {
  const zh = useContext(ReaderChinese)
  const index = blogData.findIndex(item => item.id === post.id)
  const next = blogData[(index + blogData.length - 1) % blogData.length]
  if (next.id === post.id) return null
  return (
    <a className="reader-next" href={articleHash(next)}>
      <span>{zh ? '下一篇' : 'Next article'} <ArrowRight aria-hidden size={20} /></span>
      <span lang={zh ? 'zh-CN' : 'en'}>{zh ? next.titleZh : next.title}</span>
    </a>
  )
}
