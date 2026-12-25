// Run with node verify-language.cjs. Exercise the data and translation layers without the renderer.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
// The first paint must use the caller's language, even with stale or blocked storage.
const markup=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
assert.match(markup,/<head>[^]*?language-start\.js[^]*?<\/head>/)
const start=fs.readFileSync(path.join(__dirname,'language-start.js'),'utf8')
const site={languageKey:'ap-language',defaultLang:'en'}
function checkStart(dataset,search,preferences,expected){
  const attributes=new Set()
  const document={title:'万物从哪来 · 国民经济三维地图',documentElement:{
    dataset,setAttribute:name=>attributes.add(name),removeAttribute:name=>attributes.delete(name)
  }}
  const locale=vm.runInNewContext(start+'\natlasLocale',{
    document,location:{search},URLSearchParams,addEventListener(){},
    localStorage:{getItem:key=>preferences[key]}
  })
  assert.equal(locale.initial,expected)
  assert.equal(document.documentElement.lang,expected==='en'?'en':'zh-CN')
  assert.equal(attributes.has('data-localizing'),expected==='en')
  assert.equal(document.title,expected==='en'?'Where Things Come From · 3D industry atlas':locale.title)
}
checkStart(site,'?lang=en',{'ap-language':'zh'},'en')
checkStart(site,'?lang=zh',{'ap-language':'en'},'zh')
checkStart(site,'',{'ap-language':'zh','production-world.language':'en'},'zh')
checkStart(site,'?lang=unknown',{'production-world.language':'zh'},'en')
checkStart(site,'?lang=zh',null,'zh')
checkStart(site,'',null,'en')
checkStart({},'',{'ap-language':'en'},'zh')
checkStart({},'',{'production-world.language':'en'},'en')

const ctx=vm.createContext({console,assert})
vm.runInContext('const $=()=>({addEventListener(){}})',ctx)
for(const name of [
  'en-classification','en-context','en-examples','en-library','en-stories','en-detail','en-ui','language',
  'industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components','library-extra','library-data',
  'catalog','phonetics','library-search','joins','flow-types','expansion','paths','geography','site-plan','retail-plan','city-plan','site-context','site-book'
]){
  const filename=name+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+checkLanguage.toString()+')()',ctx,{filename:'language-checks.js'})

function checkLanguage(){
  language.indexNotes()
  language.set('en')
  for(const [query,id] of Object.entries({cheese:'gb1449',Yogurt:'gb1441',yoghurt:'gb1441',yogrt:'gb1441','奶酪':'gb1449','suannai':'gb1441',chip:'gb3973','milk powder':'gb1442','mobile phone':'phone','fresh milk supply chain':'milk'})){
    assert.equal(searchLibrary(query)[0]?.id,id,query)
  }
  assert(searchLibrary('1441').some(item=>item.id==='gb1441'))
  assert.notEqual(language.text('盒装奶'),language.text('奶盒'))
  for(const q of ['牛奶','milk','niunai','鲜奶'])assert.equal(searchSites(q)[0]?.line?.id,'milk',q)
  for(const q of ['chip','chips','芯片','semiconductor'])assert.equal(searchSites(q)[0]?.rec.id,'fab',q)
  assert.equal(searchSites('yogurt')[0]?.line?.id,'yogurt')
  assert.equal(searchSites('奶酪')[0]?.line?.id,'cheese')
  assert.equal(searchSites('dairy plant')[0]?.rec.id,'dairy')
  assert.equal(searchSites('社区超市')[0]?.rec.id,'market')
  assert.equal(searchSites('dairy plant','F').length,0)
  const errors=new Map()
  const sources=new Set()
  function check(s,where,expected){
    assert(typeof s==='string'&&s.trim(),where+' missing source text')
    sources.add(s)
    const en=language.text(s)
    if(typeof en!=='string'||!en.trim()||/[\p{Script=Han}。、「」《》：，！？]|\b(?:undefined|NaN)\b/u.test(en)||
      (expected!==undefined&&en!==expected)){
      if(!errors.has(s))errors.set(s,{where,en,expected})
    }
  }

  // Cover names both on their own and as a complete catalog entry.
  const codes=new Map(Object.entries(gbDetail))
  for(const [code,name,children] of divisions){
    codes.set(code,name)
    for(const row of children)codes.set(row.slice(0,2),row.slice(3))
  }
  assert.equal(codes.size,1972)
  for(const [code,name] of codes){
    if(!enClassification[name]?.trim())errors.set(name,{where:'Missing classification '+code})
    check(name,code)
    check(code+' '+name,code,code+' '+enClassification[name])
  }

  check('› 8 项结果','Industry search result count','› 8 results')
  check('F 批发零售 · 5213','Retail site')
  check('查看全部7项','Site signs')
  check('同类业务共用一处示例场景。投入来自相关路线，未列出全部配料或工序。箭头表示交付方向，承运方可能只负责运送。','Site footer')
  let lines=0,labels=0
  assert.equal(siteBook.size,535)
  for(const [id,rec] of siteBook){
    check(rec.name,id)
    lines+=rec.lines.length
    for(const line of [rec.all,...rec.lines]){
      const key=id+'/'+line.id
      check(line.title,key)
      for(const row of [...line.ins,...line.outs]){
        check(row.label,key+' delivery '+row.index)
        labels++
      }
    }
  }

  assert.equal(lines,984)

  // Payment routes can include different sites and labels from the goods routes.
  let transfers=0,notes=0
  assert.equal(libraryItems.length,252)
  for(const {id,name,diagram,line} of libraryItems){
    check(line.map(itemName).join(' › '),id+' industry breadcrumb')
    const route=products[id]
    for(const value of [name,productNames[id],route.title,route.question])check(value,id)
    if(route.contract)check(route.contract,id+' contract')
    for(const graph of staples.includes(id)?[diagram,graphFor(id,true)]:[diagram]){
      for(const {id:key} of graph.points){
        const f=facilities[key]
        check(f.name,id+'/'+key)
        check(f.notes,id+'/'+key+' notes')
        if(productDescriptions[id]?.[key])check(productDescriptions[id][key],id+'/'+key+' description')
      }
      for(const e of graph.edges){
        const key=id+' '+e.a+' → '+e.b
        check(e.label,key)
        const note=transferNote(e)
        if(note){
          check(note,key+' note')
          notes++
        }
        transfers++
      }
    }
  }
  assert.equal(Object.keys(divisionCases).length,97)
  for(const [code,row] of Object.entries(divisionCases)){
    assert.equal(row.length,6)
    for(const field of row.slice(1))check(field,'example '+code)
  }
  assert.equal(flows.length,157)
  for(const {id,label,why} of flows){
    check(label,'flow '+id)
    check(why,'flow '+id)
  }
  let contexts=0
  for(const [id,pair] of Object.entries(siteContext)){
    for(const s of pair)if(s){
      check(s,'site context '+id)
      contexts++
    }
  }
  assert.equal(contexts,220)
  for(const [s,{where,en,expected}] of errors)console.error(where,s,'→',en,expected?'(expected '+expected+')':'')
  assert.equal(errors.size,0,'Missing or incorrect English translations')
  console.log('English coverage checks passed',{codes:codes.size,sites:siteBook.size,lines,labels,
    products:libraryItems.length,transfers,notes,examples:Object.keys(divisionCases).length,
    flows:flows.length,contexts,strings:sources.size})
}
