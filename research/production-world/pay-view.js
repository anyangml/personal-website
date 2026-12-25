// The story lens has a single spending base. Inflows, direct transfers and
// benchmark earnings are separate measures. Only disjoint uses share a band.
const payView=(()=>{
  const {t,tr,name,fmt}=econView
  const amountOptions=[10,100,1000]
  let price=100,metric='in',selected=-1,timer=null,active=null
  const factor=()=>price/100
  const num=x=>x==null?'—':x!==0&&Math.abs(x)<.005?(x<0?'−':'')+'＜0.01':x.toFixed(2).replace(/\.00$/,'').replace(/^-/, '−')
  const cash=x=>num(x==null?null:x*factor())
  const stageName=(d,s)=>s.names?name(s.names):tr(payModel.profile(d.r,s.node))+(s.tradeService?t('·服务费',' · fee'):'')
  const ioTitle=i=>name(payModel.mapGroup(i))
  const shade=i=>['#c88029','#157368','#4673a3','#9a6794','#407b91','#ac5543','#628850','#ae8161'][i%8]
  const source=(url,text)=>'<a href="'+url+'" class="ecSrc" target="_blank" rel="noopener noreferrer">'+text+' ↗</a>'
  const linkIO=()=>source(payIO.xlsx,t('国家统计局 · 2023 全国投入产出表（211 部门）','NBS · 2023 input–output table, 211 groups'))
  const note=text=>'<p class="ecNote">'+text+'</p>'
  const press=(k,n,label,cls='',attr='')=>'<button class="'+cls+'" data-'+k+'="'+n+'" '+attr+'>'+label+'</button>'
  function kind(d){
    return ({fee:t('服务费','Service fee'),budget:t('项目预算','Budget'),sale:t('消费','Purchase'),purchase:t('采购','Order'),trade:t('购入','Purchase')})[d.kind]
  }
  function bar(list){
    // CSS leaves free space when the sum of flex-grow values is below one.
    // Use positive shares, so tiny upstream receipts also fill the band.
    const total=list.reduce((sum,[,x])=>sum+Math.max(0,x),0)
    return '<div class="payBand" aria-hidden="true">'+list.map(([,x,color])=>x>0?'<i style="flex:'+(100*x/total)+';background:'+color+'"></i>':'').join('')+'</div>'
  }
  function pairs(list){
    return bar(list)+list.map(([label,x,color,stage])=>{
      const inside='<i style="background:'+color+'"></i><span>'+label+'</span><b>'+cash(x)+'</b>'
      return stage?press('ec-bill',stage.idx,inside+'<span aria-hidden="true">›</span>','payPair'):'<div class="payPair">'+inside+'</div>'
    }).join('')
  }
  function split(d){
    if(!d.through)return note(t('国际组织没有对应的国内投入产出部门，只能举例说明付款双方，分项金额未知。','International organisations are outside the table. Only the illustrative payer and recipient are known.'))
    const labels=[t('劳动者报酬','Labour compensation'),t('生产税净额','Net production taxes'),t('折旧','Depreciation'),t('营业盈余','Operating surplus')]
    const colors=['#167464','#9960a0','#4e8eb9','#d5852c']
    const {totals,sectors}=d.through
    // Reconcile displayed cents by assigning rounding dust to the largest
    // positive component. Full precision is used for all subsequent math.
    const cents=totals.map(v=>Math.round(v*price))
    cents[cents.indexOf(Math.max(...cents))]+=price*100-cents.reduce((a,b)=>a+b)
    const list=labels.map((n,i)=>[n,cents[i]/price,colors[i]])
    const suppliers=sectors.slice(0,6).map(s=>[ioTitle(s.index),s.sum,'#287764'])
    suppliers.push([t('其余部门合计','Other groups'),sectors.slice(6).reduce((n,s)=>n+s.sum,0),'#99aca6'])
    return '<section class="payTotal"><h3>'+t('一路追到最后','Across every tier')+'<small> = ¥'+price+'</small></h3>'+
      note(t('把每一层的采购继续拆开，直到没有重复的货款。','Unpack purchases at every tier so each yuan counts once.'))+pairs(list)+
      note(t('营业盈余与企业净利润口径不同。','Operating surplus differs from corporate net profit.')+(totals.some(v=>v<0)?t(' 负数单列，色带只画正项。',' Band compares positive values only.') :''))+
      '<details><summary>'+t('哪些部门创造了这些增加值？','Where is value added?')+'</summary>'+pairs(suppliers)+'</details>'+
      '<details><summary>'+t('计算口径与原始表格','Method and source table')+'</summary>'+
      note(t('按中国 2023 年生产者价格表逐层展开采购，含进口并假定与国内同类投入结构相同，不能判断收益所在国家。批零先扣除进货，只有差价代表流通服务。零售价按等额营业收入近似，未单拆增值税。','Apply the 2023 Chinese producer-price input mix at each tier, including to imports. This cannot locate earnings geographically. Only trade margins represent distribution services. Treat spending as equivalent revenue without a separate VAT calculation.'))+
      linkIO()+'</details></section>'
  }
  function company(s){
    if(!s.firms.length)return ''
    const b=f=>'<div class="payFirm">'+source(f.source,t(f.zh,f.en)+' · '+f.period)+'<b class="'+(f.net<0?'ecLoss':'')+'">'+num(100*f.net/f.revenue)+'%</b></div>'+
      '<small>'+name(f.scope)+' · '+(f.measure==='parent'?t('归母净利润','Parent earnings'):t('净利润','Net profit'))+' '+fmt(f.net)+' / '+t('营收','Revenue')+' '+fmt(f.revenue)+' ('+f.unit+')</small>'
    return '<section class="payReal"><strong>'+t('真实公司对照 · 净利率','Reported company net margins')+'</strong>'+
      s.firms.map(b).join('')+note(t('取自公司全年披露，仅作行业对照，不代表本单交易双方或这单的净利。','Company-wide filings for comparison. No supplier relationship or profit on this sale is implied.'))+'</section>'
  }
  function benchmark(s){
    if(!s.rate)return note(s.budget?t('公共经费不计算企业利润。','No commercial profit on public budgets.'):t('缺少可比的税前利润率，暂不推算。','No comparable pre-tax margin is available.'))
    const a=s.rate
    return '<div class="payRate"><div><strong>'+t('税前损益参考','Pre-tax result')+'</strong><b class="'+(s.earnings<0?'ecLoss':'')+'">'+cash(s.earnings)+'</b></div>'+
      '<small>'+cash(s.amount)+' × '+num(a.profit/a.rev*100)+'% · '+name(a.names)+'</small>'+
      source(a.source,name(a.scope)+' · '+t('利润总额 / 营收','Pre-tax profit / revenue'))+'</div>'
  }
  function detail(d,s){
    const rows=s.children.map(c=>[stageName(d,c),c.amount,shade(c.idx),c])
    let h='<div class="payStep">'+press('pay-step','all',t('‹ 全部收款方','‹ All recipients'))+'<span>'+(s.idx+1)+' / '+d.stages.length+'</span>'+
      (d.stages.length===1?'':press('pay-step','next',s.idx===d.stages.length-1?t('从头看 ↻','Restart ↻'):t('下一笔 ›','Next ›')))+'</div>'
    h+='<div class="payReceipt"><div class="payWho">'+stageName(d,s.parent)+' → <b>'+stageName(d,s)+'</b></div><div class="payCompare"><div><small>'+(s.budget?t('收到预算','Budget in'):t('本次收款','Received'))+'</small><strong>¥'+cash(s.amount)+'</strong></div>'+(s.budget?'':'<div><small>'+t('税前损益参考','Pre-tax estimate')+'</small><strong class="'+(s.earnings<0?'ecLoss':'')+'">'+(s.earnings==null?'—':'¥'+cash(s.earnings))+'</strong></div>')+'</div>'
    if(s.group>=0&&d.r!=='gb6242'){
      const extra=s.other.reduce((v,row)=>v+row.amount,0)
      if(extra>0)rows.push([t('其他采购','Remaining inputs'),extra,'#9caba4'])
      rows.push([t('本环节增加值','Value added here'),s.parts.reduce((v,x)=>v+x,0),'#d6903b'])
      h+=pairs(rows)
      const more=s.other.slice(0,5).map(row=>[ioTitle(row.index),row.amount,'#6d9387'])
      if(more.length)h+='<details><summary>'+t('其他采购中，哪些占得多？','Largest remaining inputs')+'</summary>'+pairs(more)+'</details>'
      h+=note(t('增加值含报酬、生产税净额、折旧和营业盈余。','Value added includes pay, net production taxes, depreciation and operating surplus.'))
    }
    h+='</div>'+benchmark(s)+company(s)
    if(s.origin!==d.r)h+=note(t('这笔钱继续沿「','This leg follows the ')+tr(libraryByRoute.get(s.origin).name)+t('」路线的同一处供应商向上游追踪。',' chain at the same supplier.'))
    if(s.tradeService)h+=note(t('这里仅估算分销服务，未将经销的商品货值当作服务费。','This is the distribution service only. It excludes the value of the goods handled.'))
    if(s.names)h+=note(t('虚线框代表统计部门，金额只作行业投入参考，无法确定合同对象。','A dashed group is an industry input benchmark. Its actual vendor is unknown.'))
    if(s.via==='io')h+=note(t('收款按「','Receipt uses ')+ioTitle(s.parent.group)+t('」向「',' purchases from ')+ioTitle(s.group)+t('」的整组投入估算。',' as a whole.')+(s.shared>1?t(' 同组的 '+s.shared+' 个代表均分。',' Shared equally across '+s.shared+' examples.'):''))
    if(s.via==='stock')h+=note(t('进价以销售渠道的营业成本率近似，实际合同价未知。','Purchase price uses the seller’s cost-to-revenue ratio. Contract terms are unknown.'))+source(s.parent.rate.source,name(s.parent.rate.names)+' · '+name(s.parent.rate.scope))
    if(s.stock)h+=note(t('进货后差价约 ','Trade margin ≈ ')+cash(s.base)+t(' 元，用于覆盖运营和损益。',' CNY for operations and profit or loss.'))
    return h
  }
  function render(r){
    const d=payModel.build(r),s=active?.doc===d?d.stages[selected]:null
    const row=a=>press('ec-bill',a.idx,
      '<span style="--depth:'+a.depth+';--swatch:'+shade(a.idx)+'" title="'+stageName(d,a.parent)+' → '+stageName(d,a)+'">'+stageName(d,a)+'</span>'+
      '<b>'+cash(a.amount)+'</b><b class="'+(a.earnings==null?'payNA':a.earnings<0?'ecLoss':'')+'">'+cash(a.earnings)+'</b>','payRow')
    const picks=amountOptions.map(n=>press('pay-price',n,'¥'+n,'','aria-pressed="'+(price===n)+'"')).join('')
    const warning=d.kind==='budget'?t('预算推演 · 公共经费不算企业利润','Budget example · no commercial margin'):t('行业推演 · 单笔实际利润未知','Modelled · actual deal profit unknown')
    let h='<section class="payPanel" data-metric="'+metric+'"><div class="payPrice"><strong>'+kind(d)+t('金额','')+'</strong><div>'+picks+'</div></div>'+
      '<div class="payWarning">'+warning+'</div>'
    if(s)h+=detail(d,s)
    else{
      h+='<div class="payStart"><span>'+stageName(d,d.buyer)+'</span> → <b>'+stageName(d,d.stages[0])+'</b><strong>¥'+price+'</strong></div>'+
        '<div class="payHead"><span>'+t('点一站拆开看','Select a recipient')+'</span><span>'+t('收款','Received')+'</span><span>'+t('税前损益','Pre-tax')+'</span></div>'+
        d.stages.map(row).join('')+
        note(d.kind==='budget'?name(d.note):t('同一笔钱会多次转手，收款不能相加。损益按各自行业利润率折算，缺数据用 — 表示。','A payment can change hands repeatedly. Never add receipts. Pre-tax results use industry margins. A dash means unavailable.'))
    }
    if(d.r==='gb6242')h+=note(t('只追踪平台向配送站付的运费。统计表将配送并入餐饮，下方按餐饮大类参考，无法拆出这次送餐的实际成本。','Only the platform fee to the delivery station is shown. Delivery is grouped with catering. The category mix below cannot identify the cost of this trip.'))
    if(!s&&d.stages.some(a=>a.names))h+=note(t('虚线框中的部门显示典型投入，具体供应商未知。','Dashed groups show typical inputs without a known supplier.'))
    if(!s&&d.stages.some(a=>a.shared>1))h+=note(t('同组采购缺少拆分数据，示例按参与者均分。','When several suppliers share a category, we assume equal amounts.'))
    if(!d.through)return h+split(d)+'</section>'
    h+='<details class="payMethod"><summary>'+t('付款假设与数据出处','Payment assumptions and sources')+'</summary>'+
      note(name(d.note)||tr(d.note[0]))+
      (d.through?note(t('将支出近似为不单拆增值税的营业收入。用批零营业成本率近似进价，差价按流通服务分解。其余按 2023 年投入产出表的直接采购比例测算，图中每站代表整个投入部门，同组多站均分。','Treat spending as revenue without separately modelling VAT. Resale costs proxy stock prices. Apply distribution coefficients to the margin only. A stop represents a whole 2023 input group, split equally if repeated.'))+linkIO():'')+
      note(t('税前损益是收款乘行业利润总额占营收比，单独对照，不从增加值再扣。各行业的年份和范围见原表。','Multiply receipts by the industry pre-tax margin. This separate comparison is never deducted again from value added. See each source for coverage.'))+
      [...new Set(d.stages.map(a=>a.rate).filter(Boolean).map(a=>a.source))].map(url=>{
        const a=d.stages.find(s=>s.rate?.source===url).rate
        return source(url,name(a.scope)+' · '+name(a.names))
      }).join('')+'</details>'+split(d)+'</section>'
    return h
  }
  function stop(){if(timer){clearTimeout(timer);dirty=true}timer=null}
  function bind(value){
    stop()
    if(!value||value.doc!==active?.doc)selected=-1
    if(value&&!value.doc.stages.some(s=>s.rate))metric='in'
    active=value
    if(active&&focusId)selected=active.stops.get(focusId)?.idx??-1
  }
  function legend(){
    const segment=(id,label)=>press('pay-metric',id,label,'','aria-pressed="'+(metric===id)+'"')
    const d=active?.doc,earn=d?.stages.some(s=>s.rate)
    return '<span>'+t('推演','Model')+' ¥'+price+'</span><span class="payKey">'+t('金线为付款','Gold = payments')+'</span>'+
      (earn?'<div>'+segment('in',t('收款','Receipts'))+segment('gain',t('税前损益','Pre-tax'))+'</div>':'')+
      (d?.stages.length>1?press('pay-step','play',timer?t('Ⅱ 暂停','Ⅱ Pause'):t('▶ 跟着钱走','▶ Follow money')):'')+(selected<0?'':press('pay-step','all',t('总览','All')))
  }
  function update(){
    econMap.panel()
    dirty=true
  }
  function next(starting=false){
    if(!active||selected>=active.doc.stages.length-1){stop();if(active)update();return}
    selected++
    city.framePayments(starting?null:active.payments[selected])
    timer=setTimeout(next,3600)
    update()
  }
  function pressAction(data){
    if(!active)return
    const was=timer
    stop()
    if(data.payStep==='play'&&!was){
      if(selected===active.doc.stages.length-1)selected=-1
      next(true);return
    }
    if(data.payStep==='all')selected=-1
    if(data.payStep==='next')selected=(selected+1)%active.doc.stages.length
    if(data.payMetric)metric=data.payMetric
    if(data.payPrice&&amountOptions.includes(+data.payPrice))price=+data.payPrice
    if(data.ecBill!=null)selected=+data.ecBill===selected?-1:+data.ecBill
    if(data.payStep==='all'||data.payStep==='next'||data.ecBill!=null)city.framePayments(active.payments[selected])
    update()
  }
  function restore(s){
    price=amountOptions.includes(s?.price)?s.price:100
    metric=s?.metric==='gain'?'gain':'in'
  }
  const params=()=> (price===100?'':'&amount='+price)+(metric==='gain'?'&labels=gain':'')
  return {bind,render,legend,stop,params,restore,state:()=>({price,metric}),press:pressAction,stageName,cash,shade,selected:()=>selected,metric:()=>metric,current:()=>active}
})()
