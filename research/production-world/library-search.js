// Local matching. None of the search terms leave the browser.
function normalizeQuery(value){
  return value.normalize('NFKC').toLowerCase().replace(/ü/g,'v').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,'')
}
const readingFixes=[['行业','hangye','hy'],['银行','yinhang','yh'],['旅行','lvxing','lx'],['铝','lv','l'],['绿','lv','l'],['旅','lv','l'],['女','nv','n'],['滤','lv','l'],['航空','hangkong','hk'],['重庆','chongqing','cq'],['长丝','changsi','cs'],['长途','changtu','ct'],['出行','chuxing','cx'],['行李','xingli','xl'],['音乐','yinyue','yy'],['娱乐','yule','yl'],['重型','zhongxing','zx']]
function spelling(word,initials=false){
  for(const [s,roman,abbr] of readingFixes)word=word.replaceAll(s,initials?abbr:roman)
  return Array.from(word,c=>{const syllable=phonetics[c]||c;return initials?syllable[0]:syllable}).join('')
}
const marketTerms=[
  [/制动盘|汽车座椅|车身|汽车钢板|汽车轮胎|发动机|车灯|刹车|动力电池|汽车零|车载|轮毂|驱动电机/,'汽车零件 汽车配件 汽车零部件 汽配 汽车产业链'],
  [/芯片|晶圆|集成电路|半导体/,'半导体 芯片 半导体芯片 IC chip semiconductor'],
  [/显示屏|手机屏|显示器件|液晶面板|显示面板/,'屏幕 显示器 OLED display'],
  [/手机电池|手机芯片|显示面板|手机扬声器|手机配件|手机零件|手机屏幕|手机配套/,'手机配件 手机零件 手机零部件'],
  [/锂电|锂离子|动力电池/,'电池 锂电池 battery 新能源电池'],
  [/生乳|原奶|冷藏鲜奶|奶酪|巴氏|乳制品|酸奶/,'牛奶 乳品 奶制品 乳制品 dairy milk'],
  [/洗衣机|空调|电视|冰箱|电饭|微波炉|家用电器/,'家电 白色家电 家用电器'],
  [/云计算|云算力|服务器|数据中心/,'云服务 云计算 算力 IDC cloud'],
  [/笔记本电脑|台式电脑|计算机整机/,'电脑 计算机 PC laptop'],
  [/快递|包裹寄递/,'快递 物流 寄件 包裹 电商物流'],
  [/咖啡/,'咖啡 拿铁 美式 coffee latte'],[/民宿|酒店|住宿/,'旅馆 住宿 酒店 宾馆'],
  [/小麦|大豆|玉米|稻谷|大米/,'粮食 农作物'],[/西红柿|番茄/,'西红柿 番茄'],
  [/饮料|汁|饮用水|汽水|牛奶|矿泉水|茶叶/,'饮品 饮料'],[/低温|冷藏|冷链/,'冷链 冷藏 低温'],
  [/轨道|高铁|铁路|动车组/,'火车 铁路'],[/光伏|风力|风电|太阳能/,'可再生能源 新能源 绿电'],
  [/图书|书籍/,'书本 图书 书籍'],[/水泥|玻璃|钢坯|钢筋|门窗|混凝土|瓷砖/,'建材 建筑材料']
]
function termsForItem(item){
  const route=products[item.id]
  const terms=item.name+' '+item.aliases
  const words=[item.name,...item.aliases.split(/\s+/)]
  const aliases={gb1441:['yoghurt','yogurt'],gb1449:['cheese'],gb1442:['powdered milk','milk powder'],milk:['fresh milk','pasteurized milk','dairy milk'],phone:['cell phone','mobile phone','smartphone'],gb3973:['chip','chips','semiconductor','processor','integrated circuit','microchip'],gb3812:['electric motor','motor'],gb6513:['software'],car:['electric vehicle','ev','electric car'],power:['electric power'],book:['book'],shirt:['shirt'],home:['housing','house']}
  const en=typeof language!=='undefined'?language.text:s=>s
  const foreign=[en(item.name),...(aliases[item.id]||[])]
  words.push(...foreign)
  const direct=words.map(normalizeQuery)
  for(const [rule,extra] of marketTerms)if(rule.test(terms))words.push(...extra.split(' '))
  const activity=item.line.map(code=>byCode.get(code).name)
  const places=item.diagram.points.map(p=>facilities[p.id].name)
  const goods=item.diagram.edges.map(e=>e.label)
  const core=[...new Set([item.name,...words,route.title].map(normalizeQuery).filter(Boolean))]
  const termsAlso=[...activity,shortNames[+item.code.slice(0,2)-1],...places,...goods]
  const also=[...new Set([...termsAlso,...termsAlso.map(en),...activity.map(k=>typeof enClassification==='undefined'?k:enClassification[k]||k)].map(normalizeQuery).filter(Boolean))]
  const english=foreign.flatMap(s=>s.split(/[ -]/).concat(s)).map(normalizeQuery).filter(v=>/^[a-z]{4,}$/.test(v))
  const py=core.concat(also.slice(0,5)).filter(s=>/[\u3400-\u9fff]/.test(s))
  return {direct,english,code:item.code,section:item.line[0].toLowerCase(),core,also,py:py.map(s=>spelling(s)),abbr:py.map(s=>spelling(s,true))}
}
const indexedLibrary=libraryItems.map(item=>({item,terms:termsForItem(item)}))
// One edit or adjacent transposition. A single-character query must be literal.
function oneAway(a,b){
  if(Math.abs(a.length-b.length)>1)return false
  if(a.length>b.length)return oneAway(b,a)
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(i===a.length)return true
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1)
  return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
}
function inOrder(term,s){
  if(term.length>=s.length||s.length>term.length*2+1)return false
  let j=0
  for(const ch of s){if(ch===term[j])j++}
  return j===term.length
}
function wordRank(q,record,roman){
  const {direct,core,also,code,section,py,abbr}=record
  if(/^\d+$/.test(q))return code===q?150:code.startsWith(q)?124:0
  if(q.length===1&&/^[a-t]$/.test(q))return section===q?135:0
  if(q===core[0])return 160
  if(direct.includes(q))return 144
  if(core[0].startsWith(q))return 128
  if(core[0].includes(q))return 120
  const partial=q.length>2||!/^[a-z]+$/.test(q)
  if(partial&&direct.some(x=>x.includes(q)))return 113
  if(core.includes(q))return 108
  if(partial&&core.some(x=>x.includes(q)))return 103
  if(/^[a-z0-9]+$/.test(q)){
    if(q.length>=4&&record.english.some(s=>oneAway(q,s)))return 102
    if(also.includes(q))return 94
    if(q.length>=3&&also.some(s=>s.includes(q)))return 78
    if(py[0]===q)return 142
    if(py[0].includes(q)&&q.length>=3)return 133
    if(py.includes(q))return 131
    if(abbr.includes(q))return 118
    if(q.length>=3&&py.some(s=>s.includes(q)))return 98
    if(q.length>=3&&abbr.some(s=>s.startsWith(q)))return 86
    if(q.length>=4&&py.some(x=>oneAway(q,x)))return 58
    return 0
  }
  if(also.includes(q))return 89
  if(also.some(x=>x.includes(q)))return 79
  if(q.length>=2&&core.some(s=>inOrder(q,s)))return 75
  if(q.length>=3&&also.some(s=>inOrder(q,s)))return 54
  if(q.length>=2){
    if(py[0].includes(roman)&&roman.length>=4&&q.length>=2)return 68
    if(py.includes(roman))return 64
    if(q.length===2&&core.some(s=>s===q[1]+q[0]))return 51
    if(q.length>=3&&core.some(s=>s.length>=3&&oneAway(q,s)))return 33
  }
  return 0
}
function searchLibrary(query){
  // Search product phrases such as “牛奶供应链” as well as terse names.
  const phrase=query.normalize('NFKC').trim()
  const plain=phrase.replace(/\s+(?:supply[ -]?chain|suppliers?|industry)$/i,'').replace(/(?:的)?(?:上下游|上游|下游|供应链|产业链)$/,'').trim()||phrase
  const parts=plain.split(/[\s,，、/]+/).map(normalizeQuery).filter(Boolean)
  if(!parts.length)return query.trim()?[]:libraryItems
  const joined=parts.join('')
  const matches=[],readings=parts.map(s=>spelling(s)),roman=parts.length>1?spelling(joined):''
  for(const {item,terms} of indexedLibrary){
    const scores=parts.map((part,i)=>wordRank(part,terms,readings[i]))
    let rank=scores.every(Boolean)?scores.reduce((a,b)=>a+b)/scores.length:0
    if(parts.length>1)rank=Math.max(rank,wordRank(joined,terms,roman))
    if(rank)matches.push({item,rank:rank-(item.level==="topic"?9:0)})
  }
  // Do not swamp an exact two-character match with unrelated one-edit guesses.
  const best=matches.reduce((n,m)=>Math.max(m.rank,n),0)
  return matches.filter(m=>m.rank>35||best<=35).sort((a,b)=>b.rank-a.rank).map(m=>m.item)
}

// The search index knows the product name and the address it is made at.
// Build lazily: the atlas merges repeated buildings after loading the library.
let addressIndex
function searchSites(query,scope=''){
  const q=normalizeQuery(query)
  if(q.length<2||/^\d+$/.test(q))return []
  function names(s){return [normalizeQuery(s),normalizeQuery(language.text(s))]}
  if(!addressIndex){
    const termsById=new Map(indexedLibrary.map(({item,terms})=>[item.id,terms]))
    addressIndex=Array.from(siteBook.values(),rec=>{
      const {lot}=rec
      const namesAtSite=[...new Set(lot.places.flatMap(p=>names(p.name)))]
      const outputs=lot.store?[]:rec.lines.filter(l=>l.outs.length).map(l=>{
        const terms=names(l.title)
        const product=termsById.get(l.selected)
        if(product&&lot.products.includes(l.selected)){
          terms.push(...product.direct,...product.direct.filter(k=>/[一-龥]/.test(k)).map(k=>spelling(k)))
        }
        return {line:l,names:terms}
      })
      return {rec,primary:names(rec.name),other:namesAtSite,outputs}
    })
  }
  const matches=[]
  for(const {rec,primary,other,outputs} of addressIndex){
    if(scope&&!rec.lot.places.some(p=>p.sector===scope||p.code?.startsWith(scope)))continue
    const match=outputs.find(t=>t.names.includes(q))
    const rank=primary.includes(q)?6:other.includes(q)?5:match?4:primary.some(s=>s.includes(q))?3:other.some(s=>s.includes(q))?1:0
    if(rank)matches.push({rec,rank,line:rank===4?match.line:null})
  }
  const exact=matches.some(m=>m.rank>=4)
  return matches.filter(m=>!exact||m.rank>=4).sort((a,b)=>b.rank-a.rank||b.rec.routes.length-a.rec.routes.length).slice(0,3)
}
