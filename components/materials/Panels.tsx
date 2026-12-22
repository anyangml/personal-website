import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, Plus, X } from 'lucide-react'
import { companies, groups, lookup, studies, type Company } from './research'

export type View = number | 'compare' | 'updates' | 'notes'
type Open = (view: View) => void
type Selection = { selection: number[], pick: (id: number) => void }
type PanelProps = Selection & { views: View[], open: Open, pop: () => void, clear: () => void, filtered: Company[] }
const limit = 3

export function Pick({ company, selection, pick, full }: Selection & { company: Company, full?: boolean }) {
  const selected = selection.includes(company.id)
  const disabled = !selected && selection.length >= limit
  const label = selected ? 'Remove from comparison' : disabled ? 'Comparison full' : 'Add to comparison'
  return <button className="map-pick" onClick={() => pick(company.id)} aria-pressed={selected}
    aria-label={label + ' · ' + company.name} title={label} disabled={disabled}>
    {selected ? <Check size={17} /> : <Plus size={17} />}
    {full && (selected ? 'Remove' : disabled ? 'Full' : 'Add to compare')}
  </button>
}

function External({ url, children }: { url: string, children: ReactNode }) {
  return <a href={url} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={15} aria-hidden /></a>
}
function References({ company }: { company: Company }) {
  return <details className="map-refs">
    <summary>Sources ({company.refs.length})</summary>
    {company.refs.map(({ label, date, url }, i) => <External key={i} url={url}>
      <span>{label} <small>{date}</small></span>
    </External>)}
  </details>
}
function Scale({ company, full }: { company: Company, full?: boolean }) {
  const { type, scope, amount, date, url } = company.scale
  const missing = type === 'Undisclosed'
  return <>
    <External url={url}>{missing ? scope : type + ' · ' + scope} · {date}</External>
    <p>{amount}</p>
    {full && <small>{type === 'Annual revenue'
      ? 'This figure covers the reporting entity above. Its AI materials revenue cannot be inferred from the total.'
      : missing ? 'The available disclosures do not provide a comparable amount for a single round.'
      : 'Historical financing only. The company may have raised additional rounds since this disclosure.'}</small>}
  </>
}

const overview = [['Product', 'product'], ['Business model', 'mode'], ['Customers', 'buyer'], ['Team', 'team']] as const
const evidence = [['Partnerships', 'partner'], ['Progress', 'progress'], ['Open questions', 'limit']] as const
const assessment = [['Potential edge', 'barrier'], ['Key risk', 'risk'], ['What to check', 'check']] as const
type Field = typeof overview[number] | typeof evidence[number] | typeof assessment[number]

function Description({ company, fields }: { company: Company, fields: readonly Field[] }) {
  return <dl>{fields.map(([name, key]) => <div key={key}><dt>{name}</dt><dd>{company[key]}</dd></div>)}</dl>
}

function Profile({ company: c, open }: { company: Company, open: Open }) {
  const study = studies[c.id]
  const original = c.aliases[0]?.match(/[\p{Script=Han}]+/u)?.[0]
  return <>
    <h2>{c.name}</h2>
    <p className="map-profile-meta">{original && <><span lang="zh-CN">{original}</span> · </>}{c.place} · {groups[c.group].title}</p>
    <Description company={c} fields={overview}/>
    <h3>Reported activity <time>{c.date}</time></h3>
    <Description company={c} fields={evidence}/>
    <References company={c}/>
    {study && <div className="map-case">
      <h3>{study.title}</h3>
      <dl>{study.roles.map(([label, role, id]) => <div key={label}>
        <dt>{id ? <button onClick={() => open(id)}>{label} <ChevronRight size={14}/></button> : label}</dt>
        <dd>{role}</dd></div>)}</dl>
      <p>{study.takeaway}</p>
      {study.sources.map(([label, url]) => <External key={url} url={url}>{label}</External>)}
    </div>}
    {!!c.links.length && <>
      <h3>Related organizations</h3>
      {c.links.map(link => <button className="map-related" key={link.id} onClick={() => open(link.id)}>
        <span><b>{lookup.get(link.id)!.name}</b>{link.role}</span><ChevronRight size={16}/></button>)}
    </>}
    <h3>Financial context</h3>
    <Scale company={c} full/>
    {!!c.sources.length && <details className="map-refs">
      <summary>Background sources ({c.sources.length})</summary>
      {c.sources.map((url, index) => {
        const { hostname, hash } = new URL(url)
        return <External key={index} url={url}>
          {index + 1}. {hostname.replace(/^www\./, '')}{hash.startsWith('#page=') && ' · p. ' + hash.slice(6)}
        </External>
      })}
    </details>}
    <h3>Research notes</h3>
    <Description company={c} fields={assessment}/>
  </>
}

function Comparison({ selection, pick, clear }: Selection & { clear: () => void }) {
  const selected = selection.map(id => lookup.get(id)!)
  const fields: [string, (company: Company) => ReactNode][] = []
  function include(items: readonly Field[]) {
    for (const [label, key] of items) fields.push([label, c => c[key]])
  }
  fields.push(['Role', c => groups[c.group].title])
  include(overview)
  include(evidence)
  fields.push(['Sources', c => <>{c.date}<References company={c}/></>], ['Financial context', c => <Scale company={c}/>])
  include(assessment)

  return <>
    <div className="map-options">
      <span>{selected.length} of {limit}</span>
      {selected.length < limit && <select aria-label="Add an organization" value="" onChange={e => pick(Number(e.target.value))}>
        <option value="" disabled>Add an organization</option>
        {groups.map((group, id) => <optgroup label={group.title} key={id}>
          {companies.filter(c => c.group === id && !selection.includes(c.id)).map(c =>
            <option value={c.id} key={c.id}>{c.name} · {c.place}</option>)}
        </optgroup>)}
      </select>}
      {selected.length > 0 && <button onClick={clear}>Clear all</button>}
    </div>
    {selected.length ? <>
      <div className="map-table" tabIndex={0} role="region" aria-label="Comparison table">
        <table style={{ minWidth: 108 + 222 * selected.length }}>
          <thead><tr><th scope="col">Compare</th>{selected.map(c => <th scope="col" key={c.id}>
            <div><span>{c.name}<small>{c.place}</small></span>
              <button aria-label={'Remove ' + c.name} onClick={() => pick(c.id)}><X size={17}/></button></div>
          </th>)}</tr></thead>
          <tbody>{fields.map(([title, value]) => <tr key={title}>
            <th scope="row">{title}</th>{selected.map(c => <td key={c.id}>{value(c)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="map-disclaimer">Group revenue, financing rounds and AI materials sales measure different things. Compare each figure in its own context.</p>
    </> : <div className="map-empty"><h2>Compare up to three organizations</h2><p>Choose one above or use the + beside a company in the map.</p></div>}
  </>
}

function Updates({ filtered, open }: { filtered: Company[], open: Open }) {
  const [period, setPeriod] = useState('all')
  const list = filtered.filter(c => {
    if (period === 'dec') return c.date.startsWith('2026-12')
    if (period === 'q4') return c.date >= '2026-10'
    if (period === 'early') return c.date < '2026-07'
    return true
  }).sort((a, b) => b.date.localeCompare(a.date) || a.id - b.id)
  return <>
    <div className="map-options">
      <select aria-label="Filter by source date" value={period} onChange={e => setPeriod(e.target.value)}>
        <option value="all">All source dates</option>
        <option value="dec">December 2026</option>
        <option value="q4">Q4 2026</option>
        <option value="early">Before July 2026</option>
      </select>
      <span role="status">{list.length} {list.length === 1 ? 'result' : 'results'}</span>
    </div>
    <div className="map-scroll" key={period}>
      <p>Through December 22, 2026, sorted by the source date used for each profile. Search and region filters from the map apply.</p>
      {!list.length && <p className="map-empty">No updates match. Change the date range or reset the map filters.</p>}
      {list.map(c => <button key={c.id} className="map-event" onClick={() => open(c.id)}>
        <span><time>{c.date}</time><b>{c.name}</b><small>{groups[c.group].title}</small></span>
        <span>{c.progress}<small>{c.limit}</small></span>
        <ChevronRight size={18}/>
      </button>)}
    </div>
  </>
}

function Notes() {
  return <div className="map-scroll">
    <h3>Who is in the map?</h3>
    <p>I grouped 80 companies and research teams by their primary role. Nine define the industrial problem or run research in-house. Another 62 supply specialist products or services, and nine develop technologies that other teams can use across projects. Many operate in several roles. Each appears once.</p>
    <h3>What does the customer receive?</h3>
    <p>Simulation, research software and lab services help customers run their own R&D. Contract research delivers an agreed result. Materials suppliers develop their own products or license technology. Some products are still in development.</p>
    <h3>How to read the figures</h3>
    <p>I list organizations with annual revenue first within each category, followed by individual funding rounds, then mixed financing and incomplete disclosures. The order reflects available data. A parent company’s sales tell us little about revenue from AI for materials. A partnership announcement alone cannot establish a sale.</p>
    <h3>Dates and sources</h3>
    <p>This is a snapshot as of December 22, 2026. The date on each profile tracks a source or reporting period and may lag the event. Undated pages supply background. An older source may miss later developments.</p>
    <p>The review grouped sources by business activity, included a second review and checked relationships, dates and amounts across profiles. Reprints can repeat a single claim. The map links a subset of documented relationships within the sample.</p>
    <h3>Scope and judgment</h3>
    <p>Team details and historical financial figures come from the underlying research and were not all independently rechecked. Potential advantages, risks and follow-up questions are my assessments. Some English names are transliterations. You can also search by Chinese company name.</p>
  </div>
}

const titles = { compare: 'Compare organizations', updates: 'Company updates', notes: 'Methodology' }
function Modal({ view, previous, pop, children }: { view: View, previous?: View, pop: () => void, children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const profile = typeof view === 'number'
  const title = profile ? lookup.get(view)!.name : titles[view]
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog ref={dialog} aria-label={title} className={'map-dialog ' + (profile ? 'profile' : view)}
    onCancel={e => { e.preventDefault(); pop() }} onClick={e => {
      if (e.target !== e.currentTarget) return
      const box = e.currentTarget.getBoundingClientRect()
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) pop()
    }}>
    <div className="map-panel-bar">
      {profile ? <button onClick={pop}><ArrowLeft size={17}/>
        {previous === 'updates' ? 'Back to updates' : previous ? 'Previous profile' : 'Back to map'}
      </button> : <h2>{title}</h2>}
      <button aria-label={'Close ' + title} onClick={pop}><X size={21}/></button>
    </div>
    {children}
  </dialog>
}

export function Panels({ views, open, pop, filtered, selection, pick, clear }: PanelProps) {
  return views.map((view, i) => <Modal key={view} view={view} previous={views[i - 1]} pop={pop}>
    {view === 'notes' ? <Notes/> : view === 'updates' ? <Updates filtered={filtered} open={open}/> :
      view === 'compare' ? <Comparison selection={selection} pick={pick} clear={clear}/> : <>
        <div className="map-scroll"><Profile company={lookup.get(view)!} open={open}/></div>
        <div className="map-options">
          <Pick company={lookup.get(view)!} selection={selection} pick={pick} full/>
          <button className="map-compare" onClick={() => open('compare')}>Compare {selection.length}/{limit}</button>
        </div>
      </>}
  </Modal>)
}
