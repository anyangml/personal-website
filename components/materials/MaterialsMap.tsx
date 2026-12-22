import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown, Columns2, History, Search, X } from 'lucide-react'
import type { BlogPost } from '../../data/blogData'
import { getResourcePath } from '../../utils/pathUtils'
import { NextArticle, ReaderChinese, ReaderToolbar } from '../ReaderControls'
import { companies, groups, lookup, sectors, studies, type Company } from './research'
import { Panels, Pick, type View } from './Panels'
import lattice from './lattice.svg'
import './map.css'

const normalize = (value: string) => value.normalize('NFKD').toLowerCase().replace(/[\p{M}\p{P}\s]/gu, '')
const index = companies.map(c => normalize([
  c.name, ...c.aliases, c.place, sectors[c.id] ?? '', c.product, c.mode, c.buyer, c.partner, c.progress,
  ...c.links.flatMap(link => [lookup.get(link.id)!.name, link.role]), groups[c.group].title,
].join(' ')))
const regions = ['All', 'China', 'Outside China']
const suppliers = [1, 2, 3, 4, 5]
const all = groups.map((_, i) => i)
const illustrations = getResourcePath('/static/images/essays/materials-key.svg')
const shortNames: Record<number, string> = {
  19: 'Citrine', 42: 'Daina', 54: 'Chuangcai', 63: 'DAMO', 67: 'DeepMind',
  69: 'Meta', 72: 'Xiaomi', 75: 'GCL', 76: 'Baosteel', 78: 'Toyota TRI',
}

function Examples({ group, list, region, open }: {
  group: number, list: Company[], region: number, open: (id: number) => void
}) {
  const names = groups[group].examples
  const shortlist = [...list].sort((a, b) => {
    const rank = (c: Company) => names.includes(c.id) ? names.indexOf(c.id) : Infinity
    return rank(a) - rank(b)
  })
  const link = (c: Company) => <button key={c.id} onClick={() => open(c.id)} aria-haspopup="dialog"
    aria-label={'View ' + c.name}>{shortNames[c.id] ?? c.name}</button>
  if (!suppliers.includes(group)) return <div className="map-sectors">
    {shortlist.slice(0, 5).map(c => <div key={c.id}><small>{sectors[c.id]}</small>{link(c)}</div>)}
  </div>
  return <div className="map-examples">
    {(region ? [region] : [1, 2]).map(r => {
      const sample = shortlist.filter(c => c.region === r).slice(0, region ? 3 : 2)
      return <div key={r}><small>{regions[r]}</small>{sample.length ? sample.map(link) : '—'}</div>
    })}
  </div>
}

export default function MaterialsMap({ post, zh }: { post: BlogPost, zh: boolean }) {
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState(0)
  const [expanded, setExpanded] = useState<number[]>([])
  const [selection, setSelection] = useState<number[]>([])
  const [views, setViews] = useState<View[]>([])
  const search = useRef<HTMLInputElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  const tokens = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const results = companies.filter((_, i) => tokens.every(t => index[i].includes(t)))
  const filtered = region ? results.filter(c => c.region === region) : results
  const grouped = groups.map((_, i) => filtered.filter(c => c.group === i))

  function open(view: View) {
    // A link back to an open profile should return to its saved reading position.
    setViews(stack => stack.includes(view) ? stack.slice(0, stack.indexOf(view) + 1) : [...stack, view])
  }
  function pick(id: number) {
    setSelection(ids => ids.includes(id) ? ids.filter(i => i !== id) : ids.length < 3 ? [...ids, id] : ids)
  }
  const compare = { selection, pick }
  function count(ids: number[]) { return ids.reduce((n, id) => n + grouped[id].length, 0) }
  function isOpen(ids: number[]) { return ids.every(id => !grouped[id].length || expanded.includes(id)) }
  function toggle(ids: number[]) {
    const active = ids.filter(i => grouped[i].length)
    const collapse = isOpen(ids)
    setExpanded(collapse ? expanded.filter(i => !active.includes(i)) : Array.from(new Set([...expanded, ...active])))
    if (!collapse && ids !== all) {
      const first = document.getElementById('expand-role-' + active[0])
      if (first && first.getBoundingClientRect().top > innerHeight * .42) first.scrollIntoView({ block: 'start' })
    }
  }
  function scrollToTools() {
    const el = toolbar.current!
    if (el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).top) + 1) {
      el.parentElement!.scrollIntoView({ behavior: 'instant' })
    }
  }
  function update(value: string) {
    setQuery(value)
    scrollToTools()
  }
  function reset() { update(''); setRegion(0); search.current?.focus({ preventScroll: true }) }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key !== '/' || event.altKey || event.metaKey || event.ctrlKey || event.isComposing ||
        document.querySelector('dialog[open]') || event.target instanceof HTMLInputElement) return
      event.preventDefault()
      search.current?.focus()
      search.current?.select()
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])

  function companyRow(c: Company, showRole = false) {
    return <div className="map-company" key={c.id}>
      <button className="map-open" aria-haspopup="dialog" onClick={() => open(c.id)}>
        <span><b>{c.name}</b> <small>{c.place}{showRole && ' · ' + groups[c.group].title}</small></span>
        <span>{c.product}</span><ChevronRight size={18} aria-hidden />
      </button>
      <Pick {...compare} company={c} />
    </div>
  }
  function branch(id: number) {
    const group = groups[id]
    const items = grouped[id]
    if (!items.length) return null
    const active = expanded.includes(id)
    return <div key={id} className={'map-row ' + (id === 0 || id === 6 ? 'map-edge' : 'map-leaf')}>
      <div className="map-row-head">
        <button className="map-trigger" aria-expanded={active} aria-controls={'role-' + id}
          onClick={() => toggle([id])} id={'expand-role-' + id}>
          <ChevronDown size={18} aria-hidden />
          {group.icon != null && <svg className="map-sketch" aria-hidden><use href={illustrations + '#pic' + group.icon}/></svg>}
          <span className="map-row-title">{group.title} <small>{items.length}</small></span>
          <span className="map-offer">{group.offer}</span>
        </button>
        <Examples group={id} list={items} region={region} open={open}/>
      </div>
      <div className="map-rows" id={'role-' + id} hidden={!active}>
        {active && <>
          <div className="map-explainer">
            <div><strong>{group.focus}</strong><p>{group.description}</p></div>
            <div><strong>What to ask</strong><p>{group.question}</p></div>
          </div>
          {items.map(c => companyRow(c))}
          <button className="map-fold" onClick={() => {
            toggle([id])
            const trigger = document.getElementById('expand-role-' + id)!
            trigger.focus({ preventScroll: true })
            trigger.scrollIntoView({ block: 'start', behavior: 'instant' })
          }}>Collapse {group.title.toLowerCase()} <ArrowUp size={16} /></button>
        </>}
      </div>
    </div>
  }

  function segment(label: string, ids: number[]) {
    if (!count(ids)) return null
    return <div className="map-segment">
      <button aria-expanded={isOpen(ids)} onClick={() => toggle(ids)} className="map-parent">
        <span>{label} <small>{count(ids)}</small><ChevronDown size={16}/></span>
      </button>
      <div>{ids.map(branch)}</div>
    </div>
  }

  return <ReaderChinese.Provider value={zh}>
    <article className="reader atlas">
      <ReaderToolbar />
      <div lang="en">
        <header className="map-title">
          <div>
            <h1>{post.title}</h1>
            <p>What do companies pay for when they bring AI into the lab? I mapped 80 companies and research teams by what they deliver, from a prediction to a finished part.</p>
            <div className="map-byline">Anyang Peng <span>·</span> <time dateTime="2026-12-22">{post.date}</time>
              <button aria-haspopup="dialog" onClick={() => open('notes')}>Methodology</button></div>
          </div>
          <img src={lattice} width="630" height="532" alt="" />
        </header>
        <div className="map-workspace">
          <div className="map-tools" ref={toolbar}>
            <div className="map-search">
              <Search size={18} aria-hidden/>
              <input ref={search} aria-label="Search companies, products or partners" placeholder="Search the map"
                value={query} onChange={e => update(e.currentTarget.value)} onKeyDown={e => {
                  if (e.key === 'Escape' && !e.nativeEvent.isComposing) update('')
                }} />
              {query ? <button aria-label="Clear search" onClick={() => { update(''); search.current?.focus() }}><X size={16}/></button> : <kbd>/</kbd>}
            </div>
            <div className="map-areas" role="group" aria-label="Region">
              {regions.map((title, i) => <button key={title} aria-pressed={i === region} onClick={() => {
                setRegion(i)
                scrollToTools()
              }}>{title} <span>{i ? results.filter(c => c.region === i).length : results.length}</span></button>)}
            </div>
            <button className="map-updates" onClick={() => open('updates')} aria-haspopup="dialog"><History size={17}/>Updates</button>
            <button className="map-compare" onClick={() => open('compare')} aria-haspopup="dialog"><Columns2 size={16}/>Compare <b>{selection.length}</b></button>
          </div>
          <div className="map-count">
            <span role="status">{filtered.length} {filtered.length === 1 ? 'organization' : 'organizations'}</span>
            {(query || region !== 0) && <button onClick={reset}>Reset filters</button>}
            {!!filtered.length && !tokens.length && <button aria-expanded={isOpen(all)} onClick={() => toggle(all)}>
              {isOpen(all) ? <><ChevronsDownUp size={16}/>Collapse all</> : <><ChevronsUpDown size={16}/>Expand all</>}
            </button>}
          </div>
          {!filtered.length && <div className="map-empty"><h2>No matches</h2><p>Try “battery”, “alloy” or a company name in English or Chinese.</p>
            <button onClick={reset}>Show all organizations</button></div>}
          {tokens.length ? <div className="map-rows map-results">{filtered.map(c => companyRow(c, true))}</div> : <>
            {branch(0)}
            {!!count([0]) && !!count(suppliers) && <div className="map-flow">
              <span><ArrowDown size={19}/>Requirements</span><span><ArrowUp size={19}/>Tools, research and products</span>
            </div>}
            {!!count(suppliers) && <div className="map-supply">
              <button className="map-supplier" onClick={() => toggle(suppliers)} aria-expanded={isOpen(suppliers)}>
                <span>Specialist suppliers <small>{count(suppliers)}</small></span>
                <span>{isOpen(suppliers) ? 'Collapse' : 'Expand'} suppliers <ChevronDown size={17}/></span>
              </button>
              {segment('R&D capabilities', [1, 2, 3])}
              {segment('Products & services', [4, 5])}
            </div>}
            {!!count([6]) && !!count([0, ...suppliers]) && <div className="map-flow">
              <span><ArrowUp size={19}/>Computing, models and development tools</span>
            </div>}
            {branch(6)}
          </>}
          <p className="map-note">Each organization appears once, under its primary role. Counts reflect this sample and do not measure market share.</p>
        </div>
        <section className="map-studies">
          <h2>Four cases to explore</h2>
          <div>{Object.entries(studies).map(([id, study]) =>
            <button key={id} aria-haspopup="dialog" onClick={() => open(Number(id))}>
              <strong>{lookup.get(Number(id))!.name}</strong>{study.title}<ArrowUpRight size={18}/>
            </button>)}</div>
        </section>
        <Panels {...compare} views={views} open={open} filtered={filtered}
          pop={() => setViews(s => s.slice(0, -1))} clear={() => setSelection([])} />
      </div>
      <NextArticle post={post} />
    </article>
  </ReaderChinese.Provider>
}
