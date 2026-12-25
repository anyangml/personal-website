const $ = id=>document.getElementById(id)
const icons={
  showNames:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hideNames:'M3 3L21 21M9 5Q16 3 22 12L19 16M15 19Q8 21 2 12L5 8M9 10A3 3 0 0 0 14 15',
  house:'M3 11 12 3 21 11M5 10v11h5v-7h4v7h5V10',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
  branch:'M4 5h6c4 0 4 14 8 14h3m-4-4 4 4-4 4M4 19h5c4 0 5-14 9-14h3m-4-4 4 4-4 4',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2m4 17h2',
  milk:'M5 8h11v14H5zm11 0 3-4h-11L5 8m11 14 3-4V4m-11 0V2h11v2M5 15q3-4 6 0t5 0',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
  mouse:'M5 10a7 7 0 0 1 14 0v5a7 7 0 0 1-14 0zm7-4v4',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M5 5l14 14M5 19 19 5',
  target:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 11v2',
  next:'M9 5l7 7-7 7',arrow:'M4 12h16m-6-6 6 6-6 6',
  tree:'M9 2h6v5H9zM2 17h6v5H2zm14 0h6v5h-6zM12 7v5m-7 5v-5h14v5',
}
function icon(name,size=19){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
let route='all',view='chain',focusId='',eventId='chip',part=0
const refs=(...keys)=>'<div class="source">'+keys.map(key=>'<a href="'+sources[key][1]+'" target="_blank" rel="noopener noreferrer">'+sources[key][0]+' ↗</a>').join('')+'</div>'
const linkTo=(r,str)=>'<button data-route="'+r+'" class="deep">'+str+icon('arrow',17)+'</button>'
const sep='<div class="sep"></div>'
const mapRoute=id=>({feed:'milk',dairy:'milk',pasture:'milk',truck:'milk',market:'milk',mobileShop:'phone',fab:'phone',ctrl:'cross',harbor:'trade',ship:'trade',design:'phone',display:'phone',assembly:'phone'})[id]
function reference(id) {
  if(typeof gbPaths==='undefined'||!gbPaths[id])return ''
  const [code,medium,small]=gbPaths[id]
  const [tag,name,group]=divisions.find(d=>d[2].some(s=>s.startsWith(code+' ')))
  const label=group.find(s=>s.startsWith(code+' '))
  return '<button class="gb" data-gb="'+small.split(' ')[0]+'">'+icon('tree',14)+'<span>'+tag+' '+name+' › '+label+' › '+medium+' › <strong>'+small+'</strong></span></button>'
}
function business(key){
  if(key==='milk')return sep+'<h3>再看一家企业</h3><p>蒙牛 2025 年液态奶收入约 <strong>649.4 亿元</strong>。同年集团毛利率 39.9%，经营利润率 8.0%。广告、销售、管理等开支会影响两者的差距。</p><small>液态奶含多个品类。集团利润率不能代表某一盒鲜奶的利润率。</small>'+refs('mengniu')
  return sep+'<h3>手机能给一家公司带来多少收入？</h3><p>苹果 2025 财年 iPhone 净销售额约 <strong>2,096 亿美元</strong>。年报还披露了产品毛利率 36.8%，这个比例包括电脑和平板等其他产品。</p><small>把这两个数相乘，得不出 iPhone 的毛利。单家公司营收也不能当成全球市场规模。</small>'+refs('apple')
}
function scale(route=reportRoute()){
  if(route==='milk')return '<h3>牛奶产量等于鲜奶销量吗？</h3><div class="number"><b>4,091</b> 万吨</div><div class="scale">2025 年中国牛奶产量</div><p>这个数从牧场端统计。原奶还可能用来生产奶粉、奶酪或酸奶。要估一盒冷藏鲜奶的市场，先从中分出相应的用途。</p>'+refs('cn')+business('milk')+sep+'<div class="number"><b>426.59</b> 亿磅</div><div class="scale">2025 年美国液态奶估计销量</div><p>这是另一个市场的销售口径，包含多种液态奶。地区、单位和产品范围都变了，不能和上面的产量直接比较。</p>'+refs('us')+sep+'<h3>再走一步</h3><p>要算零售额，按同一地区、同一时期的细分产品，用各自的实际销量乘成交均价，再相加。</p>'
  return '<h3>一年有多少新手机进入渠道？</h3><div class="number"><b>12.5</b> 亿部</div><div class="scale">2025 年全球智能手机出货量估计</div><p>按 Omdia 的全年估计，平均每天约有 <strong>342 万部</strong>智能手机出货。全年出货量比上一年增长约 2%。</p>'+refs('omdia')+business('phone')+sep+'<h3>发货和售出之间隔着库存</h3><p>假设一家店月初没有库存，这个月收进 100 部，月末还剩 15 部，没有退货和损耗，那消费者实际买走了 <strong>85 部</strong>。</p><p>要算这家店的销售额，还得知道这 85 部各卖了多少钱。要算利润，还得知道进价与经营费用。</p><small>店铺数字是教学假设，和全球统计分开。</small>'
}
const paint=['#236759','#519e92','#df9947','#7b8cbb','#98628c','#cf6958']
function money(route=reportRoute()){
  const m=breakdowns[route],total=m.items.reduce((s,item)=>s+item[1],0)
  const end=route==='milk'
    ? '<h3>奶价接近，谁的日子更好过？</h3><p>另一份独立调查中，纽约州 129 家牧场按资本回报率分组。2024 年最高与最低组每百磅净奶价只差 0.63 美元，生产总成本却相差 7.39 美元。</p>'+refs('cornell')
    : '<h3>价格更高，毛利也更多吗？</h3><p>同款手机的拆解估计中，屏幕成本为 43 美元，供应商毛利约 3.35 美元。应用处理器成本为 27.50 美元，代工方毛利却约 13.47 美元。</p><small>研究用供应商毛利率估算单件毛利，实际合同价格未公开。</small>'+refs('parts')
  return '<h3>'+m.title+'</h3><p>'+m.label+'</p><div class="bar" aria-hidden="true">'+m.items.map((item,i)=>'<span style="flex:'+item[1]/total+';background:'+paint[i]+'"></span>').join('')+'</div>'+m.items.map(([name,num],i)=>'<button data-part="'+i+'" aria-pressed="'+(part===i)+'" class="part '+(part===i?'selected':'')+'"><i style="background:'+paint[i]+'"></i><span>'+name+'</span><b>'+(route==='milk'?'$'+num.toFixed(4):num+' 元')+'</b></button>').join('')+'<p class="note" aria-live="polite">'+m.items[part][2]+'</p><small>'+m.foot+'</small>'+refs(m.source)+sep+end
}
function shock(){
  const [,node,title,what,then]=shocks[eventId]
  const ids=route==='phone'?['chip','screen']:route==='milk'?['box','power','chip']:['chip','box','power','screen']
  return '<h3>哪里会先受影响？</h3><div id="events">'+ids.map(k=>'<button aria-pressed="'+(eventId===k)+'" data-event="'+k+'">'+shocks[k][0]+'</button>').join('')+'</div>'+sep+'<div aria-live="polite"><h3>'+title+'</h3><p>'+what+'</p><strong>什么会改变结果？</strong><p>'+then+'</p></div><small>假设情景 · 路线表示可能的依赖，未对实际停产日期或价格作预测。</small>'+refs(...(eventId==='chip'?['plc','ti']:eventId==='screen'?['phone']:['dairy','cold']))+linkTo('cross','回到两条产业链的交点')
}
function selectRoute(r,node='',origin=''){
  if(!Object.hasOwn(products,r))return go('world')
  visits.before()
  stopJourney()
  city.reset()
  chainMap.reset();chainMap.setOrigin(origin)
  route=r;view='chain';focusId=node;eventId=r==='milk'?'box':'chip';part=0
  page='story';key=libraryByRoute.get(r).line[0];division='';relation=null
  refresh()
  visits.next()
}
function highlight(){
  if(view==='chain')return focusId
  if(view==='money')return breakdowns[reportRoute()].items[part][3]
  if(view==='shock')return shocks[eventId][1]
  return ''
}
