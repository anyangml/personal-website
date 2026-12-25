// Build the reading panel separately from the map. Data, labels and sources
// resolve from the same section, division and (when known) exact route.
const econView=(()=>{
  const d=econData
  const en=()=>language.english(),t=(zh,eng)=>en()?eng:zh
  const tr=s=>en()?language.text(s):s
  const name=pair=>pair[+en()]
  const fmt=(n,digits=2)=>n.toLocaleString('en-US',{maximumFractionDigits:digits})
  const currency=n=>en()?n>=1e4?'¥'+fmt(n/1e4,2)+'tn':'¥'+fmt(n/10,2)+'bn':n>=1e4?fmt(n/1e4,2)+' 万亿':fmt(n,1)+' 亿'
  const pct=n=>(n>0?'+':'')+fmt(n,2)+'%'
  const percent=n=>fmt(n,2)+'%'
  const trend=n=>n==null?'':'<em class="ecTrend '+(n<0?'fall':'')+'">'+pct(n)+' '+t('同比','YoY')+'</em>'
  const note=s=>'<p class="ecNote">'+s+'</p>'
  const sub=s=>'<h3>'+s+'</h3>'
  const cap=s=>'<div class="ecCap">'+s+'</div>'
  const source=key=>{
    const s=d.sources[key]
    return '<a class="ecSrc" href="'+s[2]+'" target="_blank" rel="noopener noreferrer">'+name(s)+' ↗</a>'
  }
  const card=(s,cls='')=>'<section class="ecCard '+cls+'">'+s+'</section>'
  const hero=(x,y='',z='')=>'<div class="ecNum"><b>'+x+'</b><small>'+y+'</small>'+z+'</div>'
  const button=(attr,val,html,style='ecLink')=>'<button class="'+style+'" data-'+attr+'="'+val+'">'+html+icon('next',14)+'</button>'
  const label=id=>tr(libraryByRoute.get(id).name)
  const divisionName=code=>code+' '+tr(short(code))
  const section=k=>k+' '+tr(regions[k][2])
  const ioName=io=>io.group<0?section('C'):name(d.names[io.group])
  const context=()=>{
    let k=key,code=division,id='',subject='',fac='',edge=null
    const r=page==='story'?reportRoute():''
    if(page==='story'){
      const g=chainMap.get()
      if(focusId.startsWith('~'))edge=g.edges[+focusId.slice(1)]
      fac=edge?.a||focusId
      if(fac&&g.members.has(fac)){
        const point=g.members.get(fac)[0],lot=cityPlan.point(point.route,point.node)
        k=lot.key;code=lot.code;subject=tr(facilityName(fac))
        const place=geography.at(point.route,point.node)
        const choices=place.products.filter(i=>libraryByRoute.get(i).code===facilities[fac].code)
        id=choices.includes(r)?r:choices.length===1?choices[0]:''
      }else id=r
    }else if(page==='site'){
      const rec=siteView.current(),line=siteView.line()
      subject=tr(rec.name)
      if(rec.lot.products.includes(line.selected)&&line.id!=='cream')id=line.selected
      if(line.id==='all'&&rec.lot.products.length!==1)id=''
    }else if(page==='shop'){
      const lot=shopView.current(),p=shopView.save().preview
      id=p&&libraryByRoute.has(p)?p:lot.products.length===1?lot.products[0]:''
      subject=tr(lot.name)
    }else if(page==='edge'){code=relation.from;k=relation.a}
    if(id){[k,code]=libraryByRoute.get(id).line}
    return {k,code,id,r,fac,edge,subject}
  }
  const palette=['#157561','#e4a441','#7d70b6','#5c97bd','#d67450','#7c938b','#3665a3']
  const stack=(segments,colors=palette)=>{
    const total=segments.reduce((s,n)=>s+Math.max(n,0),0)
    return '<div class="ecStack" aria-hidden="true">'+segments.map((v,i)=>v>0?'<i style="width:'+100*v/total+'%;background:'+colors[i%colors.length]+'"></i>':'').join('')+'</div>'
  }
  function row(caption,number,fraction,attr='',active=false,colour='var(--ec)'){
    const tag=attr?'button':'div'
    return '<'+tag+' '+attr+' class="ecBarRow'+(active?' chosen':'')+'"><span>'+caption+'</span><i><b style="background:'+colour+';width:'+Math.min(100,Math.max(0,fraction)*100)+'%"></b></i><strong>'+number+'</strong></'+tag+'>'
  }
  const breakdown=(names,amounts,precision=2)=>stack(amounts)+names.map((x,i)=>'<div class="ecPart"><i style="background:'+palette[i]+'"></i><span>'+x+'</span><b class="'+(amounts[i]<0?'ecLoss':'')+'">'+fmt(amounts[i],precision)+'</b></div>').join('')
  const badge=s=>'<span class="ecBadge">'+s+'</span>'
  function moreProducts(code,current='',mode){
    let list=examplesByCode(code).filter(i=>i.id!==current)
    const priority=i=>mode==='power'?(d.reports.get(i.id)?.cr?3:d.reports.has(i.id)?2:0):mode==='size'?(d.sales[i.id]?3:d.volumes[i.id]?.[7]==='direct'?2:d.volumes[i.id]?1:0):+(!!breakdowns[i.id])
    list.sort((a,b)=>priority(b)-priority(a))
    if(!list.length)return ''
    return sub(t('顺着品类看','Explore chains'))+'<div class="ecGrid">'+list.slice(0,6).map(i=>'<button data-route="'+i.id+'">'+itemArt(i.id,32)+'<span>'+label(i.id)+'</span></button>').join('')+'</div>'+button('library',code,t('打开品类库','Explore the library'))
  }
  function sectorChart(k){
    const cur=d.overview.find(r=>r.k===k)
    if(!cur)return ''
    const {v}=cur,yr=econMap.year()
    const bars=v.map((n,i)=>'<div class="'+(i===yr?'ecPick':'')+'"><b>'+fmt(n/10000,2)+'</b><i style="height:'+Math.round(n/Math.max(...v)*52)+'px"></i><span>'+(2020+i)+'</span></div>').join('')
    let h=cap(t('中国 · 门类增加值 · 现价','China · Sector value added · Current prices'))+sub(section(k)+' · '+(2020+yr))+hero(currency(v[yr]),'',yr?trend(100*(v[yr]/v[yr-1]-1)):'')+
      '<div class="ecSpark">'+bars+'</div>'+note(t('柱高为各年增加值，单位万亿元。现价变化包含价格影响。','Trillion CNY each year. Nominal changes include price effects.'))+source('value')
    if(d.real24[k]){
      const [n,g]=d.real24[k]
      h+=sub('2024 · '+currency(n))+note(t('扣除价格因素后同比 ','Real year-on-year growth ')+pct(g))+source('gdp')
    }
    return card(h)
  }
  function compare(k,mode,selectedCode){
    const isSize=mode==='size',isMoney=mode==='profit',yr=econMap.year(),growth=isSize&&econMap.rates()
    const ranking=d.overview.filter(r=>!isMoney||r.k<'M').map(r=>({k:r.k,x:isSize?growth?econMap.rate(r):r.v[yr]:isMoney?r.io.ratio:r.e})).sort((a,b)=>b.x-a.x)
    const display=x=>isSize?growth?pct(x):currency(x):isMoney?percent(x):en()?fmt(x*10)+'k':fmt(x)+' 万'
    return sub(isSize?(2020+yr)+' · '+(growth?t('增加值名义增长','Nominal growth'):t('跨行业增加值','Value added by sector')):isMoney?t('营业盈余占总投入 · 2023','Operating surplus / total input · 2023'):t('法人单位数 · 2023 年末','Legal units · End of 2023'))+
      note(isSize?t('同一现价口径，点行业查看四年变化。','Current prices. Select any sector for its four-year history.'):isMoney?t('按投入产出部门近似对应。制造业合并 8 列，其他服务见各门类的共用数据。','Approximate IO groups. Manufacturing combines eight columns. Other services share a benchmark.'):t('单位数不能推算市场份额。A 仅含专业辅助活动及兼营二三产业的法人。','Unit counts do not measure shares. A only includes auxiliary or diversified entities.'))+
      '<div class="ecRanking">'+ranking.map(r=>row(section(r.k),display(r.x),r.x/ranking[0].x,'data-sector="'+r.k+'"',r.k===k,r.x<0?'#bf5041':'var(--ec)')).join('')+'</div>'+source(isSize?'value':isMoney?'io':'census')
  }
  function accounts(code,mode,all=false){
    const a=d.ledger.get(code),profit=mode==='profit'
    if(!a&&!all)return ''
    const metric=i=>profit?i.margin:i.rev
    const rank=d.accounts.slice().sort((a,b)=>metric(b)-metric(a))
    const top=metric(rank[0])
    let h=''
    if(a){
      const r=a.cost/a.rev*100
      h+=cap(t('中国 2024 · 规上工业大类参考','China 2024 · Large industrial firms'))+sub(tr(industryNames[code]))
      h+=profit?hero(percent(a.margin),t('营收利润率','pre-tax margin'))+
        note(t('每 100 元营业收入的构成（元）','Per ¥100 of operating revenue'))+
        breakdown([t('营业成本','Operating costs'),t('其余净支出（倒算）','Other net charges (residual)'),t('利润总额','Pre-tax profit')],[r,100-r-a.margin,a.margin])+
        note(t('利润总额 ÷ 营业收入。其余项含期间费用、税金和其他净损益。','Pre-tax profit divided by revenue. Residual includes expenses, levies and other gains or losses.'))+
        (a.margin<0?note(t('亏损用负数列出，色带仅展示正项的相对大小。','Loss shown below zero. The band compares positive items only.')):''):
        hero(currency(a.rev),t('营业收入','revenue'),trend(a.growth))
      h+=note(t('年主营业务收入至少 2,000 万元的工业法人。大类数据不能代替单品或单家企业。','Industrial legal entities with at least ¥20m in core annual revenue. A division benchmark, not a product or company figure.'))+source(a.src)
      h=card(h)
    }
    const title=profit?t('41 个工业大类 · 营收利润率','41 industrial divisions · Pre-tax margin'):t('41 个工业大类 · 营业收入','41 industrial divisions · Revenue')
    const fmtRow=r=>row(divisionName(r.code),profit?percent(r.margin):currency(r.rev),metric(r)/top,'data-locate="'+r.code+'"',r===a,metric(r)<0?'#bf5041':'var(--ec)')
    const idx=rank.indexOf(a)
    const sample=a?[...new Set([rank[0],rank[Math.max(0,idx-1)],a,rank[Math.min(rank.length-1,idx+1)],rank.at(-1)])]:rank.slice(0,4)
    return h+sub(title)+cap(t('中国 2024 · 规上企业','China 2024 · Above threshold'))+sample.map(fmtRow).join('')+
      '<details><summary>'+t('全部排名','Full ranking')+'</summary>'+rank.map(fmtRow).join('')+source(rank[0].src)+'</details>'
  }
  function scale(c){
    const {id,k,code}=c
    let h=''
    const sale=d.sales[id],vol=d.volumes[id]
    const stat=(direct,desc,v,u,g,s)=>card(cap(t('中国 2024','China 2024')+' · '+(direct?t('品类数据','Product data'):t('相关指标 · 范围不同','Related measure · different scope')))+sub(desc)+hero(v,u,trend(g))+source(s),'ecFocus')
    if(sale)h+=stat(!sale[5],name(sale),fmt(sale[2]/(en()?10:1)),t('亿元','bn CNY'),sale[3],sale[4])
    if(sale?.[4]==='avc'){
      const matches=Object.keys(d.sales).filter(q=>d.sales[q][4]==='avc').sort((a,b)=>d.sales[b][2]-d.sales[a][2])
      h+=sub(t('同口径比较 · 家电零售额','Comparable retail estimates'))+matches.map(q=>row(label(q),currency(d.sales[q][2]),d.sales[q][2]/d.sales[matches[0]][2],'data-route="'+q+'"',id===q)).join('')
    }
    if(vol)h+=stat(vol[7]==='direct',name(vol),fmt(vol[2],5),vol[en()?4:3],vol[5],vol[6])
    if(id&&!sale&&!vol)h+=note(t('暂缺这个品类的可靠规模，以下为所属行业。','No verified size for this product yet. Industry benchmarks follow.'))
    if(id&&vol&&!sale&&!vol[3].includes('元'))h+=note(t('产量、存量或服务量各有口径，不能直接当作零售额。','Use the measure above as labelled. Output, stock and activity are distinct from retail sales.'))
    if(d.ledger.has(code))h+=accounts(code,'size')
    if(!id&&code)h+=moreProducts(code,id,'size')
    if(k&&k!=='life')h+=sectorChart(k)
    if(!code)h+=compare(k,'size')
    return h
  }
  function split(k,code){
    const io=d.io(k,code)
    if(!io)return ''
    const names=[t('中间投入','Purchased inputs'),t('劳动者报酬','Labour compensation'),t('生产税净额','Net production taxes'),t('固定资产折旧','Depreciation'),t('营业盈余','Operating surplus')]
    return card(cap(t('中国 2023 · 投入产出部门参考','China 2023 · IO group benchmark'))+sub(ioName(io))+
      note(t('每 100 元总投入如何分配（元）','Where ¥100 of total input goes'))+
      breakdown(names,io.parts.map(n=>100*n/io.gross))+
      note(t('营业盈余是国民核算指标，和企业净利润口径不同。','Operating surplus in national accounts differs from corporate net income.')+(io.parts[2]<0?t(' 补贴超过生产税，负数单列，色带只比较正项。',' Subsidies exceed taxes. The band compares positive items only.'):''))
      +sub(t('采购主要花在哪里？','Where do purchases go?'))+
      note(t('占中间投入的比例，含同部门采购。','Shares of intermediate inputs, including own-group purchases.'))+
      io.buys.slice(0,5).map(b=>row(name(d.names[b.i]),percent(b.amount/io.parts[0]*100),b.amount/io.parts[0])).join('')+source('io'))
  }
  function onChain(c){
    if(!c.r||c.fac)return ''
    const g=chainMap.get(),seen=new Map()
    for(const id of g.layers.find(l=>l.route===c.r)?.ids||[]){
      const code=facilities[id].code.slice(0,2)
      if(d.ledger.has(code)&&!seen.has(code))seen.set(code,id)
    }
    if(seen.size<2)return ''
    const list=[...seen.keys()].map(code=>d.ledger.get(code)).sort((a,b)=>b.margin-a.margin)
    return sub(t('这条链上，哪些行业利润率高？','Margins along this chain'))+
      cap(t('2024 规上工业 · 按大类合并','China 2024 · Industrial divisions'))+
      list.map(a=>row(divisionName(a.code),percent(a.margin),a.margin/Math.max(1,list[0].margin),'data-fac="'+seen.get(a.code)+'"',a.code===c.code)).join('')+
      note(t('点一行去看代表场所。各行分母是各行业自己的营收，不能加成一件产品的利润。','Select a row to visit a site. Each margin uses its own industry revenue. These shares cannot be added.'))+source(list[0].src)
  }
  function profit(c){
    const {id,k,code}=c,p=econProfiles(code,id),a=d.ledger.get(code)
    let h=''
    if(c.r)h+=payView.render(c.r)
    if(p)h+=cap(t('成本线索 · 教学分析','Cost drivers · Interpretation'))+sub(p[en()?3:2])
    const example=({
      gb1512:['白酒规上企业','Above-threshold baijiu producers',7963.84,2508.65,'spirits24'],
      book:['图书出版','Book publishing',1160.60,214.23,'oBook'],
      gb8621:['图书出版','Book publishing',1160.60,214.23,'oBook'],
      gb7291:['填报旅行社 · 各项业务','Reporting travel agencies, all activities',5657.7,37.8,'oTour']
    })[id]
    if(example){
      const [,,revenue,profit,src]=example
      h+=card(cap(t('中国 2024 · 行业实例','China 2024 · Industry example'))+sub(name(example))+hero(percent(profit*100/revenue),id==='gb7291'?t('营业利润率','operating margin'):t('营收利润率','pre-tax margin'))+
        note(t('营业收入 ','Revenue ')+currency(revenue)+' · '+(id==='gb7291'?t('营业利润 ','operating profit '):t('利润总额 ','pre-tax profit '))+currency(profit))+source(src))
    }
    if(breakdowns[id]){
      const b=breakdowns[id]
      const amount=b.items.map(x=>x[1]),total=amount.reduce((a,b)=>a+b)
      const unit=id==='milk'?'USD':'CNY'
      h+=card(cap(t('独立案例 · 售价分解','Case study · Retail price split'))+sub(tr(b.title))+
        note(tr(b.label))+hero(fmt(total,4),unit)+breakdown(b.items.map(x=>tr(x[0])),amount,4)+note(tr(b.foot))+refs(b.source))
    }
    if(page==='sector'&&k<='L'){
      h+=card(cap(t('2023 · 金线指向采购来源','2023 · Gold lines point to suppliers'))+sub(t('向哪些行业采购？','Top outside suppliers'))+
        d.suppliers(k).map(b=>row(section(b.k),currency(b.amount),b.fraction,'data-sector="'+b.k+'"')).join('')+
        note(t('线宽和条长随占中间投入的比重增加。取可单独定位的前三个外部门类，排除本门类和合并的其他服务。','Widths and bars track input shares. Top three mapped external sectors, excluding own sector and grouped services.'))+source('io'),'ecFocus')
    }
    h+=onChain(c)
    if(!a)h+=split(k,code)
    if(a)h+=accounts(code,'profit')+split(k,code)
    if(!code)h+=compare(k,'profit')
    return h
  }
  function firms(id){
    const p=d.reports.get(id)
    if(!p)return ''
    const {firms,cr,scope}=p
    let h=cap(t('竞争样本 · 注意市场边界','Market snapshot · Check the scope'))+sub(name(scope))
    if(cr){
      const [n,v]=cr
      h+='<div class="ecPieRow"><div class="ecPie" style="--share:'+v+'%"><b>'+percent(v)+'</b></div><div><strong>CR'+n+'</strong>'+note(t('前 '+n+' 家合计约占','Approximate share of the top '+n))+'</div></div>'
    }
    if(firms.length){
      h+=cap(t('报告涉及的企业或品牌','Firms or brands in the report'))
      h+=firms.map(f=>f[2]==null?badge(name(f)):row(name(f),percent(f[2]),f[2]/100)).join('')
    }
    h+=note(cr?t('部分合计按已公布份额相加，可能有取整差异。','Some totals sum rounded shares.'):t('企业示例，不推算集中度。','Examples only. No concentration inferred.'))+source(p.source)
    return card(h,'ecFocus')
  }
  function sampleLinks(k,code,id){
    const ids=examplesByCode(code||k||'').map(i=>i.id).filter(i=>d.reports.has(i)&&i!==id)
    const pool=ids.length?ids:[...d.reports.keys()].filter(x=>x!==id)
    const seen=new Set()
    const list=pool.filter(i=>{const r=d.reports.get(i);if(!r.cr||seen.has(r))return false;seen.add(r);return true})
    if(!list.length||k&&!ids.length)return ''
    const reflink=i=>button('route',i,itemArt(i,28)+'<span>'+label(i)+'<small>'+name(d.reports.get(i).scope)+'</small></span><b>CR'+d.reports.get(i).cr[0]+'</b>','ecSample')
    return sub(ids.length?t('有集中度数据的品类','Concentration data'):t('其他行业的集中度案例','Cases in other sectors'))+list.slice(0,5).map(reflink).join('')+(list.length>5?'<details><summary>'+t('更多案例','More cases')+'</summary>'+list.slice(5).map(reflink).join('')+'</details>':'')
  }
  function power(c){
    const {k,code,id}=c,p=econProfiles(code,id)
    let h=firms(id)
    if(p){
      h+=card(cap(t('进入壁垒 · 教学分析','Entry barriers · Interpretation'))+sub(p[+en()])+note(p[en()?5:4]))
      if(!d.reports.has(id)&&id)h+=note(t('尚未收录可核实的份额。图上的壁垒是观察角度，不给企业打分。','No verified shares here. Map labels suggest factors to investigate, not firm ratings.'))
    }
    h+=sampleLinks(k,code,id)
    if(!code)h+=compare(k,'power')
    return h
  }
  function render(mode){
    const c=context(),{k,code,id,r,fac,edge,subject}=c
    const title=subject||(id?label(id):code?divisionName(code):k?section(k):({size:t('行业有多大？','How big is each sector?'),power:t('谁在竞争？','Who competes?'),profit:t('钱花在哪里？','Where does the money go?')})[mode])
    const head=({size:t('规模与增长','Scale and growth'),profit:t('成本与分配','Costs and distribution'),power:t('竞争格局','Competition')})[mode]
    let h=''
    if(fac)h+=button('unfocus','1',t('回到整条路线','Entire chain')+' · '+label(r))
    if(edge)h+=note(tr(facilityName(edge.a))+' → '+tr(facilityName(edge.b))+' · '+tr(edge.label)+' · '+t('下方看提供方','Supplier shown below'))
    if((page==='site'||page==='shop')&&division!=='life')h+=button('locate',division,t('返回街区','Back to district')+' · '+divisionName(division))
    if(id&&mode==='profit'&&page!=='story')h+=button('route',id,t('跟着钱走','Follow money')+' · '+label(id))
    if(id&&subject)h+=cap(t('相关品类','Related product')+' · '+label(id))
    if(k&&k!=='life'&&!code)h+=page==='district'?'<div class="ecGrid">'+children.get(k).map(div=>'<button data-locate="'+div+'">'+divisionName(div)+'</button>').join('')+'</div>':button('district',k,t('进入街区看品类','Explore divisions')+' · '+children.get(k).length)
    if(!k){
      if(mode==='profit')h+='<div class="paySamples">'+sub(t('花 100 元，谁收到了钱？','Who receives your ¥100?'))+'<div class="ecGrid">'+['milk','phone','car','gb6232'].map(i=>'<button data-route="'+i+'">'+itemArt(i,30)+'<span>'+label(i)+'</span></button>').join('')+'</div></div>'
      h+=button('library','',mode==='size'?t('按品类找数据','Browse product data'):mode==='profit'?t('看全部 252 条付款路径','All 252 payment paths'):t('按品类找企业与份额','Find companies and shares'))
      if(mode==='size')h+=card(cap((2020+econMap.year())+t(' 中国 · 19 个国内门类',' China · 19 domestic sectors'))+hero(['103.49','117.38','123.40','129.43'][econMap.year()],t('万亿元 GDP','tn CNY GDP'))+note(t('按增加值比较，避免把上游原料和成品重复加总。选一栋建筑看变化。','Value added avoids counting inputs twice. Select a landmark for the trend.'))+source('value'),'ecFocus')
      if(mode==='profit')h+=card(cap(t('中国 2023 · 投入产出表','China 2023 · Input–output table'))+sub(t('每 100 元总投入','Per ¥100 of total input'))+breakdown([t('中间投入','Intermediate inputs'),t('劳动者报酬','Labour'),t('生产税净额','Net production taxes'),t('折旧','Depreciation'),t('营业盈余','Operating surplus')],[2080497,687230.1,106187.2,195362.6,312185.2].map(x=>100*x/3381462.2))+note(t('点行业看主要采购。营业盈余不同于净利润。','Select a sector for purchases. Operating surplus differs from net income.'))+source('io'),'ecFocus')
      if(mode==='power')h+=note(t('挑一个品类看头部份额。CR5 指同一市场前五名的份额合计，比较前要看统计范围。','Choose a product. CR5 adds the top five shares in the same market. Check scope before comparing.'))
    }
    if(k==='T'||k==='life')h+=note(k==='T'?t('国际组织未列入国内行业核算。','International organisations are outside this domestic breakdown.'):t('这里是消费端。返回产品查看生产行业。','This is the consumer end. Return to the product for its industry figures.'))
    if(k!=='life')h+=({size:scale,profit,power})[mode](c)
    else if(r&&mode==='profit')h+=payView.render(r)
    if(mode!=='power'&&(!k||k==='C'&&!code))h+=accounts('',mode,true)
    if(id&&page!=='story'&&mode!=='profit')h+=button('route',id,t('在地图看供应链','Trace on map')+' · '+label(id))
    if(k!=='life'&&!(mode==='size'&&code&&!id))h+=moreProducts(code||k,id,mode)
    if(page==='story'&&!fac)h+=button('lens','base',t('看生产关系','View deliveries'))
    return '<div class="ecTop"><div>'+cap(head)+'<h2>'+title+'</h2></div><button data-lens="base" aria-label="'+t('退出观察模式','Exit lens')+'">'+icon('x')+'</button></div><div id="ecScroll">'+h+'</div>'
  }
  return {render,context,t,fmt,tr,name,currency,percent,section}
})()
