// Lenses are orthogonal to the selected place, branch and camera. On the
// overview, columns use common units. At street level only same-series
// industrial divisions share bars. No municipal location has invented sales.
const econMap=(()=>{
  const d=econData,{t,fmt,tr,percent,currency}=econView
  const tones={base:'#135f51',size:'#16649c',profit:'#96501b',power:'#68449a'}
  const accents={size:'#219bde',profit:'#ffad32',power:'#966ad0'}
  const icons={
    base:'M3 7l9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',
    size:'M4 19V9h3v10zM11 19V5h3v14zM18 19V2h3v17z',
    profit:'M12 2a10 10 0 1 0 10 10H12ZM16 2v6h6q-1-5-6-6Z',
    power:'M3 6l5 5 4-8 4 8 5-5-2 11H5zM5 21h14'
  }
  let contract='',payments=[],industrial=false
  let mode='base',year=3,scaleRate=false
  const active=()=>mode!=='base'
  const state=()=>({mode,year,scaleRate,pay:payView.state()})
  function restore(s){
    mode=Object.hasOwn(tones,s?.mode)?s.mode:'base'
    year=[0,1,2,3].includes(s?.year)?s.year:3
    scaleRate=!!s?.scaleRate&&year!==0
    payView.restore(s?.pay)
  }
  const hash=h=>!active()?h:(h||'#map/world')+(h.includes('?')?'&':'?')+'lens='+mode+(mode==='size'?'&year='+(2020+year)+(scaleRate?'&metric=growth':''):mode==='profit'?payView.params():'')
  function load(p){restore({mode:p.get('lens'),year:Number(p.get('year'))-2020,scaleRate:p.get('metric')==='growth',pay:{price:Number(p.get('amount')),metric:p.get('labels')}})}
  const rate=r=>year?100*(r.v[year]/r.v[year-1]-1):0
  function metric(k,code,id){
    const r=d.overview[k.charCodeAt(0)-65]
    if(!r)return
    const account=d.ledger.get(code)
    if(code){
      if(mode==='power'){
        const p=econProfiles(code,id)
        return p?{label:p[+language.english()]}:null
      }
      if(!account)return null
      if(mode==='profit')return {label:percent(account.margin),amount:account.margin/35}
      if(mode==='size')return {label:scaleRate?econView.fmt(account.growth)+'%':currency(account.rev),amount:scaleRate?account.growth/25:account.rev/170000}
    }
    if(mode==='size')return {label:scaleRate?fmt(rate(r),1)+'%':currency(r.v[year]),amount:scaleRate?rate(r)/60:r.v[year]/325000}
    if(mode==='profit')return k>'L'?{label:t('合并统计','Grouped')}:{label:percent(r.io.ratio),amount:r.io.ratio/50}
    if(mode==='power')return {label:language.english()?fmt(r.e*10)+'k':fmt(r.e)+'万',amount:r.e/1020}
  }
  function badge(k,code='',id=''){
    if(!active())return ''
    const m=metric(k,code,id)
    if(!m)return code?'':'<small class="ecMark">—</small>'
    return '<small class="ecMark'+(m.amount<0?' ecNegative':'')+'">'+m.label+'</small>'
  }
  function contextLabel(lot,main){
    if(!active()||lot.key==='life')return ''
    const id=main?reportRoute():lot.products[0]
    const m=metric(lot.key,lot.code,id)
    if(!m)return ''
    return (mode==='power'?'':t('行业 ','Div. ')+lot.code+' · ')+m.label
  }
  // Only draw money where a settlement graph identifies the payer, payee
  // and subject. Freight custody and payment are separate relationships.
  function settlements(){
    contract='';payments=[];industrial=false
    if(page!=='story'||!active()){payView.bind(null);return}
    const g=chainMap.get()
    industrial=g.points.some(p=>d.ledger.has(facilities[p.id].code.slice(0,2)))
    if(mode!=='profit'){payView.bind(null);return}
    contract=reportRoute()
    const attached=payModel.attach(contract,g)
    payView.bind(attached)
    payments=attached.payments
  }
  function subtitle(){
    if(page==='site'||page==='shop')return t('箭头表示交付 · 面板随所选业务更新','Arrows show deliveries · Select a line for data')
    if(page==='division'&&boxScene.classList.contains('downTown'))return t('选择场所查看行业或产品数据','Choose a site for product or industry data')
    if(page==='story'||boxScene.classList.contains('downTown')){
      if(mode==='power')return t('招牌提示进入壁垒 · 教学分析','Labels suggest entry barriers')
      if(page==='story'&&!industrial||page!=='story'&&!(key>='B'&&key<='D')&&page!=='world')return t('点击场所看行业参考','Select a site for its benchmark')
      const a=t('仅工业招牌 · 2024 规上','Industrial tags only · 2024')
      if(mode==='profit')return a+t('营收利润率',' pre-tax margin')
      return a+(scaleRate?t('营收同比',' revenue growth'):t('营收',' revenue'))
    }
    if(mode==='size')return (2020+year)+t(' 中国 · ',' China · ')+(scaleRate?t('增加值名义同比','Nominal growth'):t('现价增加值（元）','Value added (CNY)'))
    if(mode==='profit'&&page==='sector'&&key<='L')return t('金线指向采购来源 · 招牌为营业盈余占比','Gold points to suppliers · Tags show surplus / input')
    if(mode==='profit')return t('2023 中国 · 营业盈余占总投入','China 2023 · Surplus / input')
    return t('2023 中国 · 法人单位数（非市占率）','China 2023 · Legal units, not shares')
  }
  function controls(){
    const desc=subtitle()
    let content='<span>'+desc+'</span>'
    if(mode==='size'){
      const far=!['story','site','shop'].includes(page)&&!boxScene.classList.contains('downTown')
      if(far)content+='<div>'+[0,1,2,3].map(i=>'<button data-eco-year="'+i+'" aria-pressed="'+(i===year)+'" '+(scaleRate&&!i?'disabled':'')+'>'+(2020+i)+'</button>').join('')+'</div>'
      if(far||(page==='story'?industrial:key>='B'&&key<='D'&&page==='district'))content+='<button data-eco-growth="1" aria-pressed="'+scaleRate+'">'+(scaleRate?t('看金额','Amount'):t('看增长','Growth'))+'</button>'
    }
    if(mode==='profit'&&page==='story')content=payView.legend()
    const el=$('ecLegend')
    if(el.__markup!==content){el.innerHTML=content;el.__markup=content}
  }
  function panel(keep=false){
    if(!active())return
    const top=keep?$('ecScroll')?.scrollTop||0:0
    $('ecReport').innerHTML=econView.render(mode)
    $('ecScroll').scrollTop=top
  }
  function render(keep=false){
    const on=active()
    const titles={base:t('生产','Supply'),size:t('规模','Scale'),profit:t('分配','Costs'),power:t('竞争','Rivals')}
    document.documentElement.style.setProperty('--ec',tones[mode])
    boxScene.dataset.lens=mode
    const nav=$('ecModes')
    nav.innerHTML=Object.keys(tones).map(m=>'<button data-lens="'+m+'" aria-pressed="'+(mode===m)+'" style="--tone:'+tones[m]+'"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+icons[m]+'"/></svg>'+titles[m]+'</button>').join('')
    $('ecReport').hidden=$('ecLegend').hidden=!on
    $('panel').classList.toggle('ecActive',on)
    settlements()
    if(on){
      $('panel').hidden=false
      controls()
      panel(keep)
    }
  }
  function press(data){
    if(data.ecBill!=null||data.payStep||data.payPrice||data.payMetric){
      payView.press(data);return
    }
    if(data.lens){
      if(!Object.hasOwn(tones,data.lens)||data.lens===mode&&!(mode==='base'&&page==='story'&&(view!=='chain'||city.graphMode())))return
      visits.before()
      stopJourney()
      if(!(data.lens==='profit'&&page==='story'&&focusId))city.keepView()
      mode=data.lens
      if(mode==='profit'&&page==='story')focusId=''
      if(page==='story'&&(view!=='chain'||city.graphMode())){
        view='chain';focusId='';city.setMode('world')
      }
      refresh()
      visits.next()
    }else if(data.ecoYear||data.ecoGrowth){
      if(data.ecoYear)year=Number(data.ecoYear)
      else{scaleRate=!scaleRate;if(scaleRate&&!year)year=1}
      controls()
      panel(true)
      if(city.overview())displayMarkers()
      dirty=true;visits.update()
    }else if(data.mode||data.walk||data.case)mode='base'
  }
  const bars=new Map()
  let layer,shape
  const materials={}
  function column(k,code,plot){
    const m=metric(k,code)
    if(!m?.amount||m.amount<0)return
    const id=code||k
    let bar=bars.get(id)
    const color=m.amount<0?'#ef6348':accents[mode]
    materials[color]??=new T.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.23})
    if(!bar){
      bar=new T.Mesh(shape,materials[color]);layer.add(bar);bars.set(id,bar)
    }
    bar.material=materials[color]
    const w=Math.min(plot.w*.115,plot.d*.145)
    const h=Math.min(1,Math.abs(m.amount))*(code?1.36:8.15)*.74
    bar.scale.set(w,h,w)
    bar.position.set(plot.x-plot.w*.37,.18+h/2,plot.z-plot.d*.16)
    bar.visible=true
  }
  let wires='',targets=[]
  function purchases(far){
    const from=mode==='profit'&&page==='sector'&&key<='L'&&far?key:''
    if(from!==wires){
      wires=from;targets=d.suppliers(from)
      if(!from)$('tethers').innerHTML=''
    }
    if(!from)return
    const pt=k=>{const s=cityPlan.sectors.get(k);return project(s.x,1.5,s.z)}
    const a=pt(from)
    // Only the three largest cross-sector purchases with an unambiguous
    // address. These flows are input values, not observed payment transfers.
    const html=targets.map(({k,fraction},j)=>{
      const b=pt(k),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
      const trim=Math.min(len*.23,40),x=a.x+dx*trim/len,y=a.y+dy*trim/len
      const end=b.x-dx*trim/len,bottom=b.y-dy*trim/len
      const cx=(x+end)/2-dy*.18,cy=(y+bottom)/2+dx*.18
      const path='M'+x+' '+y+' Q'+cx+' '+cy+' '+end+' '+bottom
      const angle=Math.atan2(bottom-cy,end-cx)*180/Math.PI
      const w=2+fraction*13
      return '<path d="'+path+'" fill="none" stroke="#fff" stroke-width="'+(w+3)+'"/><path d="'+path+'" fill="none" stroke="#af5c19" stroke-width="'+w+'"/><path d="M3 0L-10 -6L-8 0L-10 6Z" fill="#a6530e" stroke="white" transform="translate('+end+' '+bottom+') rotate('+angle+')"/>'+
        (reduced.matches?'':'<circle r="5" fill="#ffcf52" stroke="#935805"><animateMotion path="'+path+'" dur="3s" begin="-'+j+'s" repeatCount="indefinite"/></circle>')
    }).join('')
    if($('tethers').__ec!==html||!$('tethers').firstChild){$('tethers').innerHTML=html;$('tethers').__ec=html}
  }
  function paint(far,span){
    purchases(far)
    if(layer)layer.visible=false
    if(!active())return
    controls()
    if(page==='story'||page==='site'||page==='shop')return
    if(!layer){layer=new T.Group();scene.add(layer);shape=new T.BoxGeometry(1,1,1)}
    layer.visible=true
    for(const b of bars.values())b.visible=false
    if(far){
      for(const k of Object.keys(regions))column(k,'',cityPlan.sectors.get(k))
    }else if(mode!=='power'){
      for(const code of d.ledger.keys()){
        const b=cityPlan.blocks.get(code)
        if(span>=Math.min(11.55,b.size*3.04))column(b.key,code,b)
      }
    }
  }
  const settlement=()=>({contract,payments,bill:payView.selected()})
  return {render,active,badge,contextLabel,state,load,hash,restore,press,paint,panel,settlement,year:()=>year,rate,rates:()=>scaleRate}
})()
