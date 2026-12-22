import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Plus, Search, X } from 'lucide-react'
import { EDUCATION, EXPERIENCE, PUBLICATIONS, type Publication } from '../data/profileData'
import { educationZh, experienceZh, updatesZh } from '../data/backgroundZh'
import { research } from '../data/research'
import { updatesData } from '../data/updates'
import { scholar } from './Contact'
import './portfolio.css'

type Language = { zh: boolean }
const paperLimit = 4
const preprints = PUBLICATIONS.filter(item => item.journal === 'Preprint').length
const journalArticles = PUBLICATIONS.length - preprints

const chapters = [
  ['about', 'About me', '关于我'],
  ['experience', 'Experience', '工作经历'],
  ['education', 'Education', '教育背景'],
  ['research', 'Research', '研究项目'],
  ['publications', 'Publications', '论文'],
]

function ChapterNav({ zh }: Language) {
  const [active, setActive] = useState('about')
  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id)!)
    const track = () => {
      const line = Math.max(148, window.innerHeight * .28)
      const current = sections.filter(section => section.getBoundingClientRect().top <= line).pop()
      setActive(current?.id ?? 'about')
    }
    track()
    const observer = new ResizeObserver(track)
    observer.observe(sections[0])
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])

  return (
    <nav className="cv-nav" aria-label={zh ? '关于我，章节导航' : 'About me sections'}>
      {chapters.map(([id, en, cn]) => (
        <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{zh ? cn : en}</a>
      ))}
    </nav>
  )
}

function History({ zh }: Language) {
  return <>
    <section className="cv-section" id="experience">
      <h2>{zh ? '工作经历' : 'Experience'}</h2>
      {EXPERIENCE.map(job => {
        const entry = zh ? experienceZh[job.id] ?? job : job
        return (
          <details key={job.id} className="cv-item">
            <summary>
              <span className="cv-org">{entry.company}</span>
              <span className="cv-date">{entry.period.replace(' - ', ' – ')}</span>
              <span className="cv-position">{entry.role}</span>
              <span className="cv-place">{entry.description}</span>
              <Plus size={20} strokeWidth={1.6} aria-hidden />
            </summary>
            <ul className="cv-tasks">
              {entry.achievements.map(text => <li key={text}>{text}</li>)}
            </ul>
          </details>
        )
      })}
    </section>
    <section className="cv-section" id="education">
      <h2>{zh ? '教育背景' : 'Education'}</h2>
      {EDUCATION.map(edu => {
        const entry = zh ? educationZh[edu.school] ?? edu : edu
        return (
          <div key={edu.school} className="cv-item cv-school">
            <h3 className="cv-org">{entry.school}</h3>
            <span className="cv-date">{edu.year.replace(' - ', ' – ')}</span>
            <span className="cv-position">{entry.degree}</span>
            <span className="cv-place">{entry.details}</span>
          </div>
        )
      })}
    </section>
  </>
}

function localDate(date: string, zh: boolean) {
  if (!zh) return date
  const [month, year] = date.split(' ')
  const number = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(month.slice(0, 3)) + 1
  return number ? year + ' 年 ' + number + ' 月' : date
}

function Research({ zh }: Language) {
  return (
    <section className="cv-section" id="research">
      <h2>{zh ? '研究项目' : 'Research'}</h2>
      {research.map(project => (
        <div className="cv-item cv-project" key={project.name}>
          <h3 className="cv-org" lang="en">{project.name}</h3>
          <a target="_blank" rel="noreferrer" href={project.publication.link}
            aria-label={zh ? '阅读 ' + project.name + ' 论文' : 'Read the ' + project.name + ' paper'}>
            {zh ? '阅读论文' : 'Read paper'}<ArrowUpRight size={16} aria-hidden />
          </a>
          <p>{zh ? project.descriptionZh : project.description}</p>
        </div>
      ))}
      <h3 className="cv-updates">{zh ? '动态' : 'Updates'}</h3>
      {updatesData.map(update => {
        const item = zh ? updatesZh[update.id] ?? update : update
        return (
          <details className="cv-item cv-update" key={update.id}>
            <summary>
              <time className="cv-date">{localDate(update.date, zh)}</time>
              <span>{item.title}</span>
              <Plus size={18} strokeWidth={1.6} aria-hidden />
            </summary>
            <div className="cv-news">
              <p dangerouslySetInnerHTML={{ __html: item.description }} />
              {update.image && <img src={update.image} loading="lazy" alt={item.title} />}
            </div>
          </details>
        )
      })}
    </section>
  )
}

function Paper({ item, zh }: Language & { item: Publication }) {
  const [all, setAll] = useState(false)
  const long = item.authors.length > 4
  const position = item.authors.indexOf('Anyang Peng')
  const authors = !all && long ? item.authors.slice(0, 3) : item.authors
  return (
    <li className="cv-item cv-paper">
      <a target="_blank" rel="noreferrer" href={item.link} lang="en">
        {item.title}<ArrowUpRight size={20} strokeWidth={1.7} aria-hidden />
      </a>
      <div className="cv-authors">
        <span lang="en">
          {authors.map((author, i) => (
            <span key={i}>{i > 0 && ', '}{author === 'Anyang Peng' ? <strong>{author}</strong> : author.trim()}</span>
          ))}
          {!all && long && position >= 3 && <>{position === 3 ? ', ' : ', …, '}<strong>Anyang Peng</strong></>}
          {!all && long && position !== item.authors.length - 1 && ', …'}
        </span>
        {long && <button aria-expanded={all} onClick={() => setAll(!all)}>
          {all
            ? (zh ? '收起' : 'Show fewer')
            : (zh ? '全部 ' + item.authors.length + ' 位作者' : 'All ' + item.authors.length + ' authors')}
        </button>}
      </div>
      <div className="cv-citation">
        <time>{localDate(item.date, zh)}</time>
        <span>{zh && item.journal === 'Preprint' ? '预印本' : item.journal.trim()}</span>
      </div>
    </li>
  )
}

function Publications({ zh }: Language) {
  const [all, setAll] = useState(false)
  const [search, setSearch] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const query = search.trim().toLowerCase()
  const papers = query ? PUBLICATIONS.filter(paper =>
    [paper.title, paper.project, paper.journal, paper.date, paper.link, ...paper.authors, paper.journal === 'Preprint' ? '预印本' : '']
      .join(' ').toLowerCase().includes(query)
  ) : all ? PUBLICATIONS : PUBLICATIONS.slice(0, paperLimit)

  return (
    <section id="publications" className="cv-section">
      <div className="cv-papers-head">
        <h2>{zh ? '论文' : 'Publications'}</h2>
        <div className="cv-search">
          <Search size={17} aria-hidden />
          <input ref={input} type="text" placeholder={zh ? '搜索全部论文' : 'Search all papers'} value={search}
            aria-label={zh ? '按标题、年份、期刊或作者搜索全部论文' : 'Search all papers by title, year, journal or author'}
            onChange={e => setSearch(e.target.value)} />
          {search && <button aria-label={zh ? '清空搜索' : 'Clear search'} onClick={() => {
            setSearch('')
            input.current?.focus()
          }}><X size={18} /></button>}
        </div>
      </div>
      <div className="cv-publication-summary">
        <span>{zh
          ? journalArticles + ' 篇期刊论文 · ' + preprints + ' 篇预印本'
          : journalArticles + ' journal articles · ' + preprints + ' preprints'}</span>
        <a href={scholar} target="_blank" rel="noreferrer">Google Scholar <ArrowUpRight size={16} aria-hidden /></a>
      </div>
      <ul id="cv-papers">{papers.map(item => <Paper key={item.link} item={item} zh={zh} />)}</ul>
      <p role="status" className="cv-results">
        {query && (papers.length
          ? (zh ? '找到 ' + papers.length + ' 篇论文' : papers.length + (papers.length === 1 ? ' result' : ' results'))
          : (zh ? '没有匹配的论文，试试其他标题、作者或年份。' : 'No matching papers. Try a title, author or year.'))}
      </p>
      {!query && <button className="cv-more" aria-controls="cv-papers" aria-expanded={all} onClick={event => {
        setAll(!all)
        if (event.detail === 0) requestAnimationFrame(() => {
          const target = all ? input.current : document.querySelectorAll<HTMLAnchorElement>('#cv-papers a')[paperLimit]
          target?.focus({ preventScroll: all })
        })
        if (all) document.getElementById('publications')?.scrollIntoView()
      }}>
        {all
          ? (zh ? '收起' : 'Show fewer')
          : (zh ? '查看全部 ' + PUBLICATIONS.length + ' 篇论文' : 'View all ' + PUBLICATIONS.length + ' papers')}
        <ChevronDown size={17} aria-hidden />
      </button>}
    </section>
  )
}

export function Background({ zh }: Language) {
  return (
    <div className="wrap cv" id="about" lang={zh ? 'zh-CN' : 'en'}>
      <ChapterNav zh={zh} />
      <div className="cv-body">
        <div className="cv-intro" data-enter>
          <h1>{zh ? '关于我' : 'About me'}</h1>
          {zh ? <>
            <p>我叫彭安洋，在美国西北大学读化学工程博士时研究催化剂。后来在加拿大的 Validere，我用机器学习预测不同原油混合后的蒸馏曲线。现在我在北京研究 AI，关注如何用模型描述材料中原子之间的相互作用。</p>
            <p>做原油调和模型时，预测得准不准可以用数据回答。还有一个问题，我想听听买方的答案。预测更准了，炼厂会因此改变采购计划吗？</p>
            <p>我正在探索早期投资和商务拓展，也想通过访谈，认识那些亲手把技术带到市场的人。我会把从中学到的东西写下来。<a href="#contact">欢迎来聊聊。</a></p>
          </> : <>
            <p>I’m Anyang Peng. I studied catalysts during my PhD in chemical engineering at Northwestern. At Validere in Canada, I used machine learning to predict how blends of crude oil would behave in a refinery. Today I work on AI models of how atoms interact in materials.</p>
            <p>With the oil blending models, I could measure how accurate a prediction was. The question I’d like to ask a buyer is whether a better forecast would change which crude the refinery bought.</p>
            <p>I’m exploring early-stage investing and business development. I want to interview people who have brought new technology to market and write about what I learn. <a href="#contact">Get in touch.</a></p>
          </>}
        </div>
        <History zh={zh} />
        <Research zh={zh} />
        <Publications zh={zh} />
      </div>
    </div>
  )
}
