// A single assumed order, priced in units of 100. Never invert the whole
// physical graph: a port may handle cargo without buying it. For a named
// purchase the corresponding IO *group* is represented by that payment.
// A repeated group is charged once and split between its representatives.
const payModel=(()=>{
  const io=payIO,N=io.codes.length
  const mapGroup=i=>[io.names[i],io.namesEn[i]]
  const person=['消费者','Customer']
  const spec=(payer,first,links,stock=[],kind='sale',note)=>({payer,first,links,stock,kind,note})
  const stories={
    milk:spec(person,'market',{market:['dairy','grid'],dairy:['pasture','packing','truck'],pasture:['feed']},['market']),
    phone:spec('customer','mobileShop',{mobileShop:['design'],design:['fab','display','battery','assembly']},['mobileShop'],'sale',
      ['门店向品牌进货。品牌按通信终端行业建模，屏幕和芯片同属电子器件，假设各占该组一半。装配用本部门采购近似。','The store buys from the brand. Use terminal manufacturing for the brand. Split electronic devices equally between display and chip, and use same-group inputs for assembly.']),
    car:spec('customer','dealer',{dealer:['auto'],auto:['motor','battery','tires','fab'],motor:['copper']},['dealer']),
    shirt:spec('customer','apparel',{apparel:['sewing'],sewing:['knit'],knit:['fiber','grid'],fiber:['resin'],resin:['oil']},['apparel']),
    rice:spec('kitchen','market',{market:['grain','grid'],grain:['mill'],mill:['paddy'],paddy:['harvest']},['market','grain'],'sale',
      ['超市经过批发商采购大米，米糠是另一笔生意。这里只跟踪米款。','The store buys rice via a wholesaler. Bran is a separate sale.']),
    book:spec('customer','bookshop',{bookshop:['publisher'],publisher:['press'],press:['paper','grid'],paper:['timber']},['bookshop']),
    home:spec('developer','build',{build:['cement','windows'],cement:['stone']},[],'purchase',
      ['起点是开发商支付的住宅施工款。房价还含土地、融资等，不能用工程款推算房价。','Start with the developer’s construction payment. Land, financing and other components of a home price are outside this bill.']),
    power:spec('resident','grid',{grid:['thermal','wind'],thermal:['coal']},[],'sale',
      ['住户付电费。火电厂与风电场分别代表火力热电和其他发电两组，电网投资另计。','The household pays for power. Thermal and wind plants represent thermal/CHP and all other generation. Grid investment is separate.']),
    cross:spec('ctrl','fab',{fab:['design']},[],'purchase',['以控制器厂采购芯片为例，假设芯片厂另外购买设计服务。','The controller maker buys chips. Assume the chip maker contracts design services.']),
    trade:spec('assembly','ship',{ship:['harbor','destination','truckAgent']},[],'fee',
      ['假设手机厂向承运人支付全程运费。两港平分水运辅助等同组投入，货值另计。','The phone maker pays freight to the carrier. The ports share same-group water transport inputs equally. Cargo value is excluded.'])
  }
  // Two main input slots per overview. Exclude capital goods, owner-supplied
  // information, wastewater delivered for treatment, and other customers.
  const noFirst=new Set('0241 0512 0513 0916 1011 1030 1120 1200 4415 4413 4416 4620'.split(' '))
  const noSide=new Set('0311 0610 0711 0721 0810 1200 1312 1340 1711 1772 1819 2011 2311 2511 2822 2926 2922 3011 3071 3130 3252 3451 3525 3670 3660 3982 4210 4415 4413 4416 4430 4620 4813 3985 3973-2 3453 3620 1439 1431 1819-3'.split(' '))
  function plan(r){
    if(stories[r])return stories[r]
    const pts=libraryByRoute.get(r).diagram.points.map(p=>p.id)
    const [a,b,c,h]=pts,s=payServices[r]
    if(s){
      const root=pts[s.root??1],payer=Array.isArray(s.payer)?s.payer:pts[s.payer]
      const inputs=[...(s.stock==null?[]:[s.stock]),...s.inputs].map(i=>pts[i])
      return spec(payer,root,{[root]:inputs},s.stock==null?[]:[root],s.kind,s.note)
    }
    const id=r.slice(2),inputs=[]
    if(!noFirst.has(id))inputs.push(a)
    if(!noSide.has(id))inputs.push(h)
    if(facilities[c].code.startsWith('52')){
      return spec(person,c,{[c]:[b],[b]:inputs},[c],'sale',
        ['顾客向门店付款，门店向生产方进货。只追踪本次购买。','The shopper pays the store, which buys from the producer. Follow this order only.'])
    }
    return spec(c,b,{[b]:inputs},[],facilities[c].code?'purchase':'sale',
      ['按直接买卖举例，生产方收款后采购当期投入。其他客户和长期设备另计。','Assume a direct purchase from the producer. Other customers and long-lived equipment are separate.'])
  }
  function codeFor(r,n){
    if(r==='phone'&&n==='design')return '3922'
    return ({resin:'2651',copper:'3251',auto:'3612',motor:'3812',tires:'2911',fiber:'2822',sewing:'1821',mill:'1311',harvest:'0512',paper:'2221',press:'2311',publisher:'8621',stone:'1011',cement:'3011',build:'4710',windows:'3312',coal:'0610',thermal:'4411',wind:'4415'})[n]||facilities[n].code
  }
  const profile=(r,n)=>r==='phone'&&n==='design'?'手机品牌':facilities[n].name
  function firms(r,n,code){
    const name=profile(r,n)
    return payFirms.filter(f=>f.match.includes(name)||code.length===4&&f.codes.includes(code)).filter(f=>{
      if(r==='phone'&&n==='design')return f.match.includes(name)
      if(f.zh==='宁德时代'&&(r==='phone'||r==='gb3841-2'))return false
      if(f.zh==='德赛电池'&&r==='car')return false
      return true
    })
  }
  // A supplier that is the unique centre of another reviewed chain at this
  // exact address can carry the order one step further. Never cross between
  // sites just because their activities look alike. Keep siblings separate.
  function extend(r,def){
    const added=new Map()
    if(!products[r].basic)return added
    const used=new Set(libraryByRoute.get(r).diagram.points.map(p=>cityPlan.point(r,p.id)))
    for(const parent of Object.keys(def.links)){
      for(const n of def.links[parent]){
        if(def.links[n]||/^5[12]/.test(codeFor(r,n)))continue
        const place=geography.at(r,n)
        if(place.products.length!==1)continue
        const next=place.products[0],p=plan(next)
        const origin=Object.keys(p.links).find(k=>geography.at(next,k)===place&&codeFor(next,k)===codeFor(r,n))
        if(!origin||next===r||p.stock.includes(origin)||p.kind==='budget')continue
        const more=[]
        for(const child of p.links[origin]){
          const site=cityPlan.point(next,child)
          if(!site||used.has(site)||added.has(child)||added.size>=2)continue
          if(codeFor(next,child)!==codeFor(r,child))continue
          const j=io.index(codeFor(r,n)),i=io.index(codeFor(next,child))
          if(i<0||j<0||io.matrix[i][j]<=0)continue
          used.add(site);added.set(child,next);more.push(child)
        }
        if(more.length)def.links[n]=more
      }
    }
    return added
  }
  const cache=new Map()
  function build(r){
    if(cache.has(r))return cache.get(r)
    const def=plan(r),stages=[],basket=[],byNode=new Map(),external=Array.isArray(def.payer)
    const extras=extend(r,def)
    const note=def.note||[products[r].contract,'']
    const buyer={node:external?'@buyer':def.payer,names:external?def.payer:null,amount:100,idx:-1}
    const index=n=>io.index(codeFor(r,n))
    function visit(node,amount,parent,depth,inBasket,via,shared=1,synthetic=-1){
      const idx=stages.length,group=synthetic>=0?synthetic:index(node)
      const code=synthetic>=0?'':codeFor(r,node)
      const stock=def.stock.includes(node)
      const budget=def.kind==='budget'&&!depth
      // Trade rows in an IO table capture services only. A revenue margin
      // would have a different denominator from that commission.
      const tradeService=!stock&&via==='io'&&/^5[12]/.test(code)
      const rate=budget||tradeService||!code?null:payRates.get(code)
      const earnings=rate?amount*rate.profit/rate.rev:null
      const stockAmt=stock?amount*rate.cost/rate.rev:0
      const base=amount-stockAmt
      const children=[],other=[],parts=group<0?[]:io.matrix.slice(N).map(row=>base*row[group]/io.total[group])
      const s={node,idx,origin:extras.get(node)||r,amount,depth,parent,group,code,stock,stockAmt,base,rate,earnings,tradeService,via,shared,children,other,parts,budget,
        names:synthetic>=0?mapGroup(group):null,firms:synthetic>=0||budget?[]:firms(r,node,code)}
      stages.push(s);byNode.set(node,s)
      if(inBasket&&group>=0)basket.push({index:group,amount:base})
      const targets=def.links[node]||[]
      const buckets=new Map()
      for(const t of targets.slice(stock?1:0)){
        const row=index(t)
        if(row<0||group<0)continue
        if(!buckets.has(row))buckets.set(row,[])
        buckets.get(row).push(t)
      }
      const outgoing=[]
      if(stock)outgoing.push({node:targets[0],amount:stockAmt,via:'stock'})
      if(group>=0){
        for(let i=0;i<N;i++){
          const sum=io.matrix[i][group]*base/io.total[group]
          if(!sum)continue
          const links=buckets.get(i)
          if(!links||sum<=0){other.push({index:i,amount:sum});continue}
          for(const t of links)outgoing.push({node:t,amount:sum/links.length,via:'io',shared:links.length})
        }
        other.sort((a,b)=>b.amount-a.amount)
        // When a diagram only depicts capital equipment, show sector-level
        // suppliers instead of assigning current cash flows to the equipment.
        if(!depth&&!stock&&!outgoing.length&&r.startsWith('gb')&&r!=='gb6242'){
          for(const o of other.slice(0,2)){
            if(o.amount<=0)continue
            outgoing.push({node:'@io'+o.index,amount:o.amount,via:'io',synthetic:o.index})
            other.shift()
          }
        }
      }
      outgoing.sort((a,b)=>b.amount-a.amount)
      for(const item of outgoing){
        children.push(visit(item.node,item.amount,s,depth+1,inBasket&&item.via==='stock',item.via,item.shared,item.synthetic))
      }
      s.paid=children.reduce((a,b)=>a+b.amount,0)
      s.rest=amount-s.paid
      return s
    }
    visit(def.first,100,buyer,0,true,'order')
    const result={r,buyer,stages,byNode,note,kind:def.kind,basket,through:basket.length?payThrough(basket):null}
    cache.set(r,result)
    return result
  }
  function attach(r,g){
    const doc=build(r)
    const at=n=>g.pointId(doc.byNode.get(n)?.origin||r,n)||n
    const payments=doc.stages.map(s=>({payer:s.parent.node,payee:s.node,a:at(s.parent.node),b:at(s.node),
      pricing:true,routes:[r],index:s.idx,amount:s.amount,label:s.amount.toFixed(2),role:'main'}))
    const stops=new Map([[at(doc.buyer.node),doc.buyer],...doc.stages.map(s=>[at(s.node),s])])
    const extraLots=new Map([...stops].filter(([,s])=>s.origin&&s.origin!==r).map(([id,s])=>[id,cityPlan.point(s.origin,s.node)]))
    return {doc,payments,stops,extraLots}
  }
  return {build,attach,profile,mapGroup}
})()
