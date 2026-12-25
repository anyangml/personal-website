// Exercise all bilingual reports, including joined facilities and contracts.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert,URLSearchParams})
vm.runInContext(`const boxScene={dataset:{},classList:{contains(){return false}}},document={documentElement:{style:{setProperty(){}}},getElementById:()=>({addEventListener(){},classList:{toggle(){}}}),querySelectorAll(){return []}}`,ctx)
for(const name of [
  'en-classification','en-context','en-examples','en-library','en-stories','en-detail','en-ui','language',
  'industries','gb-detail','content','network','examples','products','atlas','product-art','industry-icons','retail-icons',
  'library-materials','library-industry','library-services','library-components','library-extra','library-data',
  'catalog','joins','flow-types','expansion','paths','geography','site-plan','retail-plan','city-plan','site-context','site-book','site-view','site-art','library-thumbs',
  'econ-tables','econ-industry','econ-other','econ-players','econ-profiles','econ-data','econ-view','pay-io','pay-through','pay-fine','pay-margins','pay-firms','pay-services','pay-rates','pay-model','pay-view','pay-map','econ-map'
]){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext(`
let page='world',key='',division='',g
const reportRoute=()=>route,short=c=>shortNames[+c-1],facilityName=k=>facilities[k].name
const chainMap={get:()=>g}
let framed
const city={framePayments:leg=>{framed=leg}}
language.indexNotes()
// Drop large thumbnail data URIs for panel tests. Artwork is covered by verify-city.cjs.
for(const id of Object.keys(miniatures))miniatures[id]='thumb'
`,ctx)
vm.runInContext('('+run.toString()+')()',ctx,{filename:'econ-checks.js'})
function run(){
  const d=econData
  for(const k of 'ABCDEFGHIJKL'){
    const a=d.suppliers(k);assert.equal(a.length,3)
    assert(a.every(b=>b.k!==k&&b.amount>0&&b.fraction>0&&b.fraction<1))
  }
  const {matrix,inputs,total,value,outputs}=econTables
  const close=(a,b,m=.5)=>assert(Math.abs(a-b)<m,a+' != '+b)
  const sum=a=>a.reduce((s,n)=>s+n,0)
  for(const [i,r] of matrix.entries())close(sum(r),outputs[i])
  for(const i of total.keys()){
    const col=matrix.map(r=>r[i])
    close(sum(col.slice(0,20)),inputs[i])
    close(sum(col),total[i])
  }
  for(const [i,gdp] of [1034867.6,1173823,1234029.4,1294271.7].entries())close(sum(value.map(r=>r[i])),gdp)
  assert.equal(d.accounts.length,41)
  close(sum(d.accounts.map(r=>r.profit)),74310.5)
  for(const a of d.accounts)assert(a.rev>0&&a.cost>0&&d.sources[a.src])
  for(const [k,s] of Object.entries(d.sources))assert(s[0]&&s[1]&&/^https?:\/\//.test(s[2]),k)
  for(const [k,v] of Object.entries(d.volumes))assert(libraryByRoute.has(k)&&d.sources[v[6]]&&['direct','context'].includes(v[7])&&Number.isFinite(v[2]),k)
  for(const [k,v] of Object.entries(d.sales))assert(libraryByRoute.has(k)&&d.sources[v[4]]&&Number.isFinite(v[2]),k)
  let n=0
  for(const p of playerReports){
    assert(d.sources[p.source]&&p.scope[0]&&p.scope[1],p.source)
    if(p.cr)assert(p.cr[0]>0&&p.cr[1]>0&&p.cr[1]<=100,p.source)
    assert(sum(p.firms.map(f=>f[2]||0))<=100.5)
    for(const id of p.ids){n++;assert(libraryByRoute.has(id),id)}
  }
  assert.equal(d.reports.size,n)
  for(let j=0;j<payIO.total.length;j++){
    close(sum(payIO.matrix.map(row=>row[j])),payIO.total[j],.05)
    close(sum(payThrough([{index:j,amount:100}]).totals),100,1e-6)
  }
  for(const f of payFirms)assert(f.revenue>0&&Number.isFinite(f.net)&&f.scope.length===2&&f.source.startsWith('https://'))
  let panels=0,receipts=0
  const check=(where)=>{
    for(const mode of ['size','profit','power']){
      econMap.restore({mode})
      const html=econView.render(mode).replace(/data:image[^"']+/g,'')
      assert(html&&!/NaN|undefined|Infinity|\[object Object\]/.test(html),where+' / '+mode+html.match(/.{0,35}(NaN|undefined|Infinity|\[object Object\]).{0,35}/)?.[0])
      panels++
    }
  }
  for(const lang of ['zh','en']){
    language.set(lang)
    page='world';key='';division='';focusId='';check('world')
    for(const [k,,list] of divisions){
      key=k;page='sector';division='';check(k)
      for(const l of list){
        division=l.slice(0,2);page='division'
        assert(econProfiles(division),division)
        check(division)
      }
    }
    page='story';division=''
    for(const i of libraryItems){
      route=i.id;key=i.line[0];g=assembleChains(route,[]);focusId=''
      check(route)
      {
        econMap.restore({mode:'profit'});econMap.render()
        const {contract,payments}=econMap.settlement()
        assert.equal(contract,route)
        for(const p of payments){assert(p.label&&p.b&&p.a,route+' '+p.label)}
        const {doc,stops,extraLots}=payView.current()
        assert.equal(stops.size,payments.length+1)
        for(const [id,lot] of extraLots)assert(lot&&miniatures[siteKey(lot)],route+' '+id)
        assert.equal(doc.stages[0].amount,100)
        if(doc.through){
          close(sum(doc.basket.map(b=>b.amount)),100,1e-6)
          close(sum(doc.through.totals),100,1e-6)
          close(sum(doc.through.sectors.map(s=>s.sum)),100,1e-6)
        }else assert.equal(route,'gb9700')
        for(const s of doc.stages){
          const e=payments[s.idx]
          assert(stops.get(e.a)===s.parent&&stops.get(e.b)===s&&s.amount>0,route+' '+s.node)
          assert(s.node.startsWith('@')||g.members.has(e.b)||extraLots.has(e.b),s.node)
          if(s.group>=0)close(s.paid+sum(s.parts)+sum(s.other.map(b=>b.amount)),s.amount,1e-6)
          if(s.rate){
            assert(!s.budget&&!s.tradeService&&s.rate.rev>0&&s.rate.source.startsWith('https://'),s.node)
            close(s.earnings,s.amount*s.rate.profit/s.rate.rev,1e-8)
          }else assert.equal(s.earnings,null)
          payView.press({ecBill:s.idx})
          assert.equal(framed,e)
          const html=payView.render(route)
          for(const [,band] of html.matchAll(/<div class="payBand"[^>]*>(.*?)<\/div>/g)){
            const weights=[...band.matchAll(/style="flex:([^;]+)/g)].map(m=>Number(m[1]))
            if(weights.length)close(sum(weights),100,1e-6)
          }
          const invoice=html.replace(/<[^>]+>/g,' ')
          assert(!/undefined|NaN|Infinity|\[object Object\]/.test(invoice),route)
          if(lang==='en')assert(!/[一-龥]/.test(invoice),route)
          receipts++
        }
        payView.press({payStep:'all'})
        assert.equal(framed,undefined)
        if(route==='milk'){
          assert(payments.some(e=>e.a==='market'&&e.b==='dairy'))
          assert(payments.some(e=>e.a==='dairy'&&e.b==='truck'))
          assert(!payments.some(e=>e.b==='bakery'||e.b==='milker'))
          close(doc.byNode.get('dairy').amount,100*8241/9867.7,.0001)
          assert.equal(doc.byNode.get('pasture').earnings,null)
        }
        if(route==='trade')assert.equal(doc.stages[0].node,'ship')
        if(route==='car')assert(doc.stages[0].earnings<0)
        if(route==='gb1411')assert(extraLots.size>0)
        if(route==='gb9700')assert(!doc.stages[0].rate&&!doc.through)
      }
      for(const p of g.points){
        focusId=p.id
        const c=econView.context()
        if(c.id)assert(geography.at(route,p.id).products.includes(c.id))
        check(route+'/'+focusId)
      }
    }
    page='site'
    for(const rec of siteBook.values()){
      key=rec.lot.key;division=rec.lot.code;siteView.restore({id:rec.id})
      check(rec.id)
    }
  }
  const coverage=f=>libraryItems.filter(({id})=>f(id)).length
  const docs=libraryItems.map(i=>payModel.build(i.id))
  console.log({panels,receipts,allTiers:docs.filter(d=>d.through).length,
    hasProfit:docs.filter(d=>d.stages.some(s=>s.rate)).length,
    allProfit:docs.filter(d=>d.stages.every(s=>s.rate)).length,
    firmReports:docs.filter(d=>d.stages.some(s=>s.firms.length)).length,
    extraUpstream:docs.filter(d=>d.stages.some(s=>s.origin!==d.r)).length,sources:new Set(Object.values(d.sources).map(s=>s[2])).size,
    scale:coverage(i=>d.volumes[i]||d.sales[i]),direct:coverage(i=>d.volumes[i]?.[7]==='direct'||d.sales[i]&&!d.sales[i][5]),
    sales:Object.keys(d.sales).length,volume:Object.keys(d.volumes).length,
    growth:coverage(i=>d.volumes[i]?.[5]!=null||d.sales[i]?.[3]!=null),
    profit:coverage(i=>d.ledger.has(libraryByRoute.get(i).line[1])),
    firms:d.reports.size,share:coverage(i=>d.reports.get(i)?.cr||d.reports.get(i)?.firms.some(f=>f[2]!=null)),
    concentration:coverage(i=>d.reports.get(i)?.cr)})
}
