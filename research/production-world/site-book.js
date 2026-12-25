// Build the view *from* the reviewed graph, never infer a trade because two
// codes are alike. Each row retains the precise route members behind it.
function buildSiteBook(plan,transactions){
  const book=new Map()
  const rank=new Map(libraryItems.map((item,i)=>[item.id,i]))
  const order=rs=>[...new Set(rs)].sort((a,b)=>rank.get(a)-rank.get(b))
  const dairy={
    '冷藏鲜奶':['milk','milk'],'酸奶':['yogurt','gb1441'],'奶酪':['cheese','gb1449'],
    '奶粉':['powder','gb1442'],'奶油':['cream','milk']
  }
  function typeFor(lot,p,e){
    const x=e.label
    if(lot.model==='dairyWorks'){
      if(x==='奶油')return '奶油'
      return ({'1442':'奶粉','1449':'奶酪'})[p.code]||(p.name==='酸奶厂'?'酸奶':'冷藏鲜奶')
    }
    if(p.code==='2511')return x.replace(/^车用/,'')
    if(p.code==='3812'&&x==='驱动电机')return p.id==='motor'?'汽车驱动电机':'工业驱动电机'
    if(p.code==='3973'){
      if(p.name==='存储芯片厂')return '存储芯片'
      if(/手机|处理器/.test(x))return '处理器'
      if(x==='芯片')return '控制芯片'
    }
    if(p.code==='4420'){
      if(/冷/.test(x))return '冷藏用电'
      if(/生产|抽水|泵站|设备/.test(x))return '生产用电'
    }
    if(p.code==='3841'&&p.id==='battery'&&x==='电池')return '手机电池'
    if(p.code==='3922'&&x==='整机')return '智能手机'
    if(p.code==='1441')return x
    if(p.code==='2239'&&/卷纸/.test(x))return '卷纸'
    if(p.code==='2239'&&/抽纸/.test(x))return '抽纸'
    if(p.code==='1419'&&/饼干/.test(x))return '饼干'
    return x
  }
  for(const lot of plan.lots.values()){
    const codes=[...new Set(lot.places.map(p=>p.code).filter(Boolean))].sort()
    const routes=order(lot.places.flatMap(p=>p.sites.map(s=>s.route)))
    book.set(lot.place.id,{lot,id:lot.place.id,name:lot.name,codes,routes,inward:[],outward:[],lines:[]})
  }
  transactions.forEach((e,index)=>{
    const a=book.get(plan.byPlace.get(e.a).place.id),b=book.get(plan.byPlace.get(e.b).place.id)
    const from=geography.byId.get(e.a),to=geography.byId.get(e.b)
    const kind=transferType(e.source||e)
    const label=e.label,product=typeFor(a.lot,from,e)
    const row={index,kind,label,product,routes:order(e.bridge?[...e.routes,e.bridge.route]:e.routes)}
    a.outward.push({...row,peer:b.id,own:from.id,other:to.id})
    b.inward.push({...row,peer:a.id,own:to.id,other:from.id})
  })
  // A repeated handoff (such as raw milk from the same farm going to four
  // production lines) needs only one arrow in the all-products view.
  function compact(rows){
    const groups=new Map()
    for(const row of rows){
      const key=[row.kind,row.peer,row.label].join('/')
      if(!groups.has(key))groups.set(key,{...row,records:[]})
      groups.get(key).records.push(row)
    }
    return [...groups.values()].map(g=>({...g,routes:order(g.records.flatMap(r=>r.routes))}))
  }
  for(const rec of book.values()){
    const {lot,inward,outward}=rec
    const producing=outward.length>0
    const groups=new Map()
    for(const row of producing?outward:inward){
      const title=producing?row.product:row.label
      if(!groups.has(title))groups.set(title,[])
      groups.get(title).push(row)
    }
    let i=0
    for(const [title,rows] of groups){
      const special=lot.model==='dairyWorks'&&dairy[title]
      const members=new Set(rows.map(r=>r.own))
      const exact=order(rows.flatMap(r=>r.routes))
      const codes=[...new Set([...members].map(m=>geography.byId.get(m).code).filter(Boolean))]
      // Cream is a co-product of milk separation. The cartons and retail
      // delivery of bottled milk are not inputs to the cream.
      const ins=producing?inward.filter(r=>members.has(r.own)&&
        (special?.[0]!=='cream'||r.label==='生乳')):rows
      const outs=producing?rows:[]
      const selected=special?special[1]:lot.products.find(r=>r!=='cross'&&exact.includes(r))||exact.find(r=>r!=='cross')||exact[0]
      rec.lines.push({id:special?special[0]:'p'+(++i),title,selected,codes,
        kind:rows[0].kind,ins:compact(ins),outs:compact(outs),exact,
        routes:[...new Set([selected,...exact,...order(ins.flatMap(r=>r.routes))])]})
    }
    const lineOrder=Object.keys(dairy)
    if(lot.model==='dairyWorks')rec.lines.sort((a,b)=>lineOrder.indexOf(a.title)-lineOrder.indexOf(b.title))
    else rec.lines.sort((a,b)=>Number(lot.products.includes(b.selected))-Number(lot.products.includes(a.selected))||b.outs.length-a.outs.length)
    rec.all={id:'all',title:'全部',codes:rec.codes,ins:compact(inward),outs:compact(outward),
      routes:[...new Set([...lot.products,...rec.routes,...[...inward,...outward].flatMap(r=>r.routes)])]}
    rec.all.selected=rec.all.routes.find(r=>r!=='cross')||rec.all.routes[0]
    // Start with one example of each product on the limited space around
    // the building. Prefer a new recipient to a second trip to the same one.
    const picked=[],destinations=new Set()
    for(const l of rec.lines){
      const options=rec.all.outs.filter(r=>r.product===l.title)
      const recipient=options.find(r=>!destinations.has(r.peer)&&plan.lots.get(r.peer).key!=='G')||
        options.find(r=>!destinations.has(r.peer))||options[0]
      if(recipient){picked.push(recipient);destinations.add(recipient.peer)}
    }
    rec.all.outs=[...picked,...rec.all.outs.filter(r=>!picked.includes(r))]
  }
  return book
}
const siteBook=buildSiteBook(cityPlan,geography.transactions)
