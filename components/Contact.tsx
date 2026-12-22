import { useEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react'

import { MotionButton, type MotionProps } from './MotionButton'
import { Dialogue } from './Dialogue'
import './interviews.css'

export const email = 'anyangpeng.nu@gmail.com'
export const linkedIn = 'https://www.linkedin.com/in/anyangpeng/'
const gitHub = 'https://github.com/anyangml'
export const scholar = 'https://scholar.google.com/citations?user=pDRtjREAAAAJ&hl=en&sortby=pubdate'

export function Socials({ zh }: { zh: boolean }) {
  return <div className="socials">
    <a href={linkedIn} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin /></a>
    <a href={gitHub} target="_blank" rel="noreferrer" aria-label="GitHub"><Github /></a>
    <a href={'mailto:' + email} aria-label={zh ? '发邮件' : 'Email'}><Mail /></a>
  </div>
}

const topics = [
  {
    name: ['Founders', '创业者'],
    question: ['How did you close your first AI deal?', 'AI 创业的第一单，你是怎么拿下的？'],
    detail: ['I’d love to hear what happened between the first demo and the day your customer signed.',
      '从第一次给客户演示，到对方决定签约，中间发生了什么？我想听你讲讲这段经历。'],
  },
  {
    name: ['Investors', '投资人'],
    question: ['What changed your mind about a deal?', '哪次客户访谈改变了你的投资判断？'],
    detail: ['What did a startup’s customers tell you that you couldn’t see in the pitch deck?',
      '和一家 AI 公司的客户聊过后，你听到了哪些在商业计划书里看不到的细节？'],
  },
  {
    name: ['Growth & marketing', '增长与市场'],
    question: ['How did you win the next ten customers?', '接下来的十位客户，是从哪儿来的？'],
    detail: ['Which channel first brought in paying customers from outside your network?',
      '熟人推荐之外，哪个渠道最先带来了付费客户？你们又是怎么发现它的？'],
  },
]

export function Interviews({ zh, ...motion }: MotionProps & { zh: boolean }) {
  const [selected, setSelected] = useState(0)
  const lang = Number(zh)
  return <section id="interviews" aria-labelledby="series">
    <div className="wrap interview-layout">
      <h2 id="series" lang="en">
        <svg viewBox="0 0 44 32" fill="none" aria-hidden="true">
          {[7, 18, 28, 17, 9, 21, 13, 5].map((h, i) =>
            <path key={i} stroke="currentColor" strokeWidth="3" strokeLinecap="round"
              d={'M' + (3 + i * 5.4) + ' ' + (16 - h / 2) + 'v' + h} />)}
        </svg>
        Beyond the Model
      </h2>
      <div className="model-scene">
        <Dialogue paused={motion.paused} topic={selected} />
      </div>
      <div className="topics">
        <div role="tablist" aria-label={zh ? '访谈话题' : 'Interview questions'} onKeyDown={event => {
          const keys: Record<string, number> = {
            ArrowRight: (selected + 1) % topics.length,
            ArrowLeft: (selected + topics.length - 1) % topics.length,
            Home: 0,
            End: topics.length - 1,
          }
          const next = keys[event.key]
          if (next == null) return
          event.preventDefault()
          document.getElementById('role-' + next)?.focus()
        }}>
          {topics.map((topic, i) => (
            <button key={topic.name[0]} id={'role-' + i} role="tab" aria-selected={selected === i}
              aria-controls={'topic-' + i} tabIndex={selected === i ? 0 : -1}
              onFocus={() => setSelected(i)} onClick={() => setSelected(i)}>
              {topic.name[lang]}
            </button>
          ))}
        </div>
        {topics.map((topic, i) => {
          const subject = (zh ? '访谈意向' : 'Interview enquiry') + ' · ' + topic.name[lang] + ' — ' + topic.question[lang]
          return <div key={topic.name[0]} className="question" role="tabpanel"
            aria-hidden={selected !== i} inert={selected !== i}
            id={'topic-' + i} aria-labelledby={'role-' + i}>
            <h3>{topic.question[lang]}</h3>
            <p>{topic.detail[lang]}</p>
            <a href={'mailto:' + email + '?subject=' + encodeURIComponent(subject)}>
              {zh ? '参与访谈' : 'Share your story'} <ArrowUpRight size={19} aria-hidden />
            </a>
          </div>
        })}
      </div>
      <MotionButton zh={zh} {...motion} />
    </div>
  </section>
}

export function Contact({ zh }: { zh: boolean }) {
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!status) return
    const id = window.setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(id)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById('address')!)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      setStatus('manual')
    }
  }
  return <footer id="contact">
    <div className="wrap colophon">
      <div className="email-line">
        <a href={'mailto:' + email} id="address">{email}</a>
        <button onClick={copy} aria-label={zh ? '复制邮箱' : 'Copy email address'} title={zh ? '复制邮箱' : 'Copy email address'}>
          {status === 'copied' ? <Check size={18}/> : <Copy size={18}/>}
        </button>
        <span role="status">{status === 'copied' ? (zh ? '已复制' : 'Copied') : status ? (zh ? '请选择并复制' : 'Select and copy') : ''}</span>
      </div>
      <nav aria-label={zh ? '其他平台' : 'Elsewhere'}>
        <a href={linkedIn} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden/></a>
        <a href={gitHub} target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden/></a>
        <a href={scholar} target="_blank" rel="noreferrer">Google Scholar <ArrowUpRight aria-hidden/></a>
      </nav>
      <a className="return" href="#top" aria-label={zh ? '回到顶部' : 'Back to top'}><ArrowUp size={21} aria-hidden /></a>
    </div>
  </footer>
}
