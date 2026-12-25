// A product can have many inputs and users. The tree files each route once,
// by its central activity. Searches also find the other stops on the route.
function libraryJump(code){
  const matches=examplesByCode(code)
  if(!matches.length)return ''
  return '<button class="libJump" data-library="'+code+'">'+icon('branch',17)+'<span>查看'+(code?'本类':'全部')+' '+matches.length+' 条供应链</span>'+icon('arrow',17)+'</button>'
}
const library=(()=>{
  const dialog=$('trips'),input=$('libInput'),grid=$('libCards'),tree=$('libTreeRows')
  const phone=matchMedia('(max-width: 720px)')
  const featured=['milk','gb3973','gb6232','phone','gb0311','gb3841','gb1411','car','gb2911','gb6450','gb5432','gb4416','gb0321','gb6520','gb3911','gb6239','gb3982','gb3670','gb0151','gb6020']
  const featuredOrder=new Map(featured.map((id,i)=>[id,i]))
  const initial=[...libraryItems].sort((a,b)=>(featuredOrder.get(a.id)??100)-(featuredOrder.get(b.id)??100)||a.code.localeCompare(b.code))
  const expanded=new Set()
  let scope='',found=[],shown=[],query='',seen=false,settlement=false
  let links=null,verified=false,lastLens=''
  const intro=$('libTotal'),foot=dialog.querySelector('.libFoot'),footText=foot.textContent
  const placeholder=input.placeholder
  function linkMode(on){
    links=on&&chainMap.active()?chainPaths(chainMap.get().routes):null
    $('libTitle').textContent=links?'找联系':'品类库'
    intro.textContent=links?'接到「'+networkName(route)+'」'+(chainMap.count()?'等 '+(chainMap.count()+1)+' 条路线':''):'20 门类 · 97 大类 · '+libraryItems.length+' 条路线'
    input.placeholder=links?'想把哪个品类接到图上？':placeholder
    foot.textContent=links?'圆点串起沿途的品类。点选后一起展开，交付方向看图中箭头。':footText
  }
  const dataCount=(code)=>found.reduce((n,x)=>n+Number(!code||x.line.includes(code)),0)
  const known=code=>byCode.has(code)&&examplesByCode(code).length>0
  const heading=code=>code?itemName(code):'全部品类'
  const crumb=(code,title)=>'<button data-jump-scope="'+code+'">'+title+'</button>'
  function treeRow(code,depth){
    const count=dataCount(code)
    if(!count&&!(scope&&trail(scope).includes(code)))return ''
    const branch=!!code&&children.has(code),open=branch&&expanded.has(code)
    const selected=scope===code?' aria-current="true"':''
    const desc=code?byCode.get(code).name:'全部品类'
    const state=branch?' aria-expanded="'+open+'"':''
    const nested=open?children.get(code).map(k=>treeRow(k,depth+1)).join(''):''
    const mark=code?'<b>'+code+'</b>':icon('branch',17)
    return '<button class="libRow" data-scope="'+code+'" style="--level:'+depth+'"'+selected+state+'>'+
      '<span class="twirl">'+(branch?icon('next',14):'')+'</span>'+mark+'<span class="libBranch">'+desc+
      '</span><small>'+count+'</small></button>'+nested
  }
  function pathHTML(){
    return [crumb('','全部品类'),...trail(scope).map(k=>crumb(k,heading(k)))].join(icon('next',12))
  }
  function card(item){
    const {id,name,line,diagram,code}=item,activity=byCode.get(code).name
    if(links){
      const path=links.get(id)
      if(!path)return ''
      const stages=path.length?[path[0].from,...path.map(s=>s.route)]:[id]
      const pictures=stages.map(r=>itemArt(r,27)).join('<i></i>')
      const title=stages.map(networkName).join(' · ')
      const text=path.length===0?'已在图中':path.length===1?'直接展开':'展开 '+path.length+' 条'
      const via=path.length===1?'从'+facilityName(path[0].via)+'接入':path.length?'途经'+stages.slice(1,-1).map(networkName).join('、'):'点击定位'
      return '<button class="libCard" data-connect="'+id+'" title="'+title+'">'+
        '<span class="libPicture" data-section="'+line[0]+'">'+itemArt(id,72)+'</span>'+
        '<span class="libCopy"><span class="libCardTitle"><strong>'+name+'</strong><em class="libMatch">'+text+'</em></span>'+
        '<span class="linkPreview" aria-hidden="true">'+pictures+'</span><span class="libActivity">'+via+'</span></span>'+icon(path.length?'plus':'target',16)+'</button>'
    }
    const needle=normalizeQuery(query)
    const contains=s=>normalizeQuery(s).includes(needle)||normalizeQuery(language.text(s)).includes(needle)
    const primary=contains(item.name)||normalizeQuery(item.aliases).includes(needle)
    const part=needle&&!primary&&!contains(activity)&&
      [...diagram.points.map(p=>facilities[p.id].name),...diagram.edges.map(e=>e.label)].find(contains)
    const report=econData.reports.get(id),kind=econMap.state().mode
    const measure=kind==='power'?report?.cr?'CR'+report.cr[0]:report?'企业案例':'壁垒分析':kind==='profit'?(payServices[id]?.kind==='budget'?econView.t('预算推演','Budget'):econView.t('付款推演','Payment')):kind==='size'?econData.sales[id]&&!econData.sales[id][5]?'品类金额':econData.volumes[id]?.[7]==='direct'?'品类指标':econData.sales[id]||econData.volumes[id]?'相关指标':'行业参考':''
    const tag=measure?'<em class="ecTag">'+measure+'</em>':part?'<em class="libMatch">'+part+'</em>':products[id].contract?'<em>'+econView.t('附合同图','Contract map')+'</em>':item.level==='topic'?'<em>跨行业</em>':''
    const main=diagram.main.map(n=>facilities[n].name)
    const stops=main.slice(0,3)
    const trailText=stops.map(s=>'<span>'+s+'</span>').join(icon('arrow',13))
    let target=''
    if(needle&&!primary){
      const i=diagram.edges.findIndex(e=>contains(e.label))
      const site=diagram.points.find(p=>contains(facilities[p.id].name))
      if(i>=0)target='~'+i
      else if(site)target=site.id
    }
    if(kind==='profit')target=''
    return '<button class="libCard" data-route="'+id+'" data-match="'+target+'" title="'+line.map(itemName).join(' › ')+'">'+
      '<span class="libPicture" data-section="'+line[0]+'">'+itemArt(id,72)+'</span>'+
      '<span class="libCopy"><span class="libCardTitle"><strong>'+name+'</strong>'+tag+'</span>'+
      '<span class="libActivity">'+code+' · '+activity+'</span><span class="libStops">'+trailText+'</span></span>'+icon('next',16)+'</button>'
  }
  function toggleTree(show){
    dialog.classList.toggle('chooseBranch',show)
    $('libToggle').setAttribute('aria-expanded',String(show))
  }
  function updateURL(){
    const params=new URLSearchParams()
    if(query)params.set('q',query)
    if(scope)params.set('code',scope)
    if(verified)params.set('data','1')
    if(settlement)params.set('pay','1')
    const tail=params.toString()
    visits.libraryChanged(econMap.hash('#library'+(tail?'?'+tail:'')))
  }
  function render(){
    query=input.value.trim()
    found=query?searchLibrary(query):initial
    if(scope&&!dataCount(scope))scope=''
    if(settlement)found=found.filter(r=>econMap.state().mode==='profit'?payModel.build(r.id).stages.some(s=>s.firms.length):products[r.id].contract)
    const lens=econMap.state().mode
    if(verified&&!links)found=found.filter(({id,line})=>lens==='power'?!!econData.reports.get(id)?.cr:lens==='profit'?payModel.build(id).stages.every(s=>s.rate):lens==='size'?econData.volumes[id]?.[7]==='direct'||econData.sales[id]&&!econData.sales[id][5]:true)
    shown=scope?found.filter(r=>r.line.includes(scope)):found
    if(links&&!query)shown=[...shown].sort((a,b)=>(links.get(a.id)?.length||999)-(links.get(b.id)?.length||999))
    tree.innerHTML=treeRow('',0)+children.get('').map(k=>treeRow(k,0)).join('')||'<p>暂无匹配行业</p>'
    $('libClear').hidden=!input.value
    $('libReset').hidden=!query&&!scope&&!settlement&&!verified&&!expanded.size
    $('libPath').innerHTML=pathHTML()
    $('libCount').textContent=shown.length+' 条路线'
    $('libApply').textContent='查看 '+shown.length+' 条路线'
    const hint=$('libSuggestions')
    const chip=q=>'<button data-query="'+q+'">'+q+'</button>'
    const dataFilter=econMap.active()?'<button id="libMeasures" aria-pressed="'+verified+'">'+({size:'只看品类数据',power:'只看集中度',profit:econView.t('各站有损益参考','Margins at all stops')})[lens]+'</button>':''
    const pay='<button id="libPay" aria-pressed="'+settlement+'">'+(lens==='profit'?econView.t('有公司财报','Company data'):econView.t('附合同图','Contract map'))+'</button>'
    const mode=chainMap.active()?'<button id="linkMode" aria-pressed="'+!!links+'">'+icon('branch',14)+(links?'接到当前图':'找联系')+'</button>':''
    hint.innerHTML=mode+(scope?'<button data-catalog-scope="'+scope+'">'+icon('tree',14)+'查国标归属</button>':query?
      '<button data-catalog-query="1">'+icon('tree',14)+'在行业目录里查</button>':
      '<span>试试</span>'+['芯片','汽车零件','牛奶','咖啡'].map(chip).join(''))+(links?'<button id="libSolo">单独查看</button>':dataFilter+(lens==='base'||lens==='profit'?pay:''))
    const sites=links||settlement||verified?[]:searchSites(query,scope)
    const nearby=sites.length?'<section class="libPlaces"><span>直达场所</span>'+sites.map(({rec,line})=>
      '<button data-address="'+rec.id+'" data-output="'+(line?.id||'all')+'">'+siteView.model(rec,32)+
      '<span>'+rec.name+(line?'<small>'+line.title+'</small>':'')+'</span>'+icon('next',14)+'</button>').join('')+'</section>':''
    if(shown.length)grid.innerHTML=nearby+shown.map(card).join('')
    else{
      const code=normalizeQuery(query)
      const exact=byCode.has(code)&&code.length>=3
      const heading=exact?itemName(code):'暂时没有匹配的供应链'
      const message=settlement?(lens==='profit'?econView.t('取消财报筛选，查看全部路线。','Clear the company filter to see all routes.'):econView.t('取消合同图筛选，查看全部路线。','Clear the contract filter to see all routes.')):exact?
        '这个行业暂时没有单独的路线。可以先看看同一大类中的其他产品。':
        '试试更短的品名，或在完整行业目录里查行业名称和代码。'
      const resetLink=exact&&!settlement?'<button data-library="'+code.slice(0,2)+'">浏览同一大类</button>':
        '<button data-reset-lib="">浏览全部品类</button>'
      grid.innerHTML=nearby+'<div class="libEmpty">'+icon('search',34)+'<h3>'+heading+'</h3><p>'+message+
        '</p>'+resetLink+'<button data-catalog-query="1">查行业目录'+icon('arrow',14)+'</button></div>'
    }
    $('libPath').scrollLeft=$('libPath').scrollWidth
    grid.scrollTop=0
    updateURL()
  }
  function reveal(code,focus=false){
    const row=tree.querySelector('[data-scope="'+code+'"]')
    if(!row)return
    if(focus)row.focus({preventScroll:true})
    const rect=row.getBoundingClientRect(),bounds=tree.getBoundingClientRect()
    if(rect.top<bounds.top||rect.bottom>bounds.bottom-45)tree.scrollTop+=rect.top-bounds.top-40
  }
  function reset(code='',value='',pay=false){
    scope=known(code)?code:''
    if(!scope&&code&&byCode.has(code)&&!value)value=code
    verified=false
    settlement=pay
    input.value=value.slice(0,80)
    expanded.clear()
    for(const k of trail(scope))if(children.has(k))expanded.add(k)
    toggleTree(false)
    tree.scrollTop=0
    render()
    if(scope)reveal(scope)
  }
  function open(code,value='',pay=false,connect=false,measures=false){
    if(!econMap.active()||connect||lastLens!==econMap.state().mode)verified=false
    if(lastLens&&lastLens!==econMap.state().mode)settlement=false
    lastLens=econMap.state().mode
    if(!dialog.open)visits.before()
    stopJourney()
    payView.stop()
    linkMode(connect||dialog.open&&!!links)
    if(catalog.open)catalog.close()
    if(!dialog.open){
      if(phone.matches)$('endTrips').setAttribute('autofocus','')
      else $('endTrips').removeAttribute('autofocus')
      dialog.showModal()
    }
    if(code!==undefined||!seen)reset(code,value,pay)
    else{
      const top=grid.scrollTop,left=tree.scrollTop
      toggleTree(false);render()
      grid.scrollTop=top;tree.scrollTop=left
    }
    if(measures&&econMap.active()){verified=true;render()}
    seen=true
    if(!phone.matches){input.focus({preventScroll:true});input.select()}
    else $('endTrips').focus({preventScroll:true})
  }
  function change(){
    scope=''
    expanded.clear()
    tree.scrollTop=0
    toggleTree(false)
    render()
  }
  function init(){
    $('libTotal').textContent='20 门类 · 97 大类 · '+libraryItems.length+' 条路线'
    input.addEventListener('input',change)
    input.addEventListener('keydown',e=>{
      if(e.isComposing)return
      if(e.key==='Enter'){e.preventDefault();(grid.querySelector('.libCard')||grid.querySelector('[data-address]'))?.click()}
      if(e.key==='ArrowDown'){e.preventDefault();grid.querySelector('button')?.focus()}
    })
    dialog.addEventListener('close',()=>{
      if(location.hash.startsWith('#library')&&!dialog.open){
        visits.closed()
      }
    })
    dialog.addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      const d=b.dataset
      if(d.address){
        visits.before()
        dialog.close()
        if(shopView.valid(d.address))shopView.open(d.address)
        else siteView.open(d.address,d.output)
      }else if(d.connect&&links){
        chainMap.connect(links.get(d.connect),d.connect)
      }else if(b.id==='linkMode'||b.id==='libSolo'){
        linkMode(!links)
        verified=false;settlement=false
        render()
      }else if('scope'in d||'jumpScope'in d){
        const code=d.scope??d.jumpScope
        if('scope'in d&&scope===code&&expanded.has(code))expanded.delete(code)
        else if(children.has(code)&&code)expanded.add(code)
        scope=code
        if(!code)expanded.clear()
        for(const k of trail(code).slice(0,-1))expanded.add(k)
        render()
        reveal(code,'scope'in d&&e.detail===0)
        if(!children.has(code)||!code)toggleTree(false)
      }else if('catalogScope'in d||'catalogQuery'in d){
        dialog.close()
        openDirectory(d.catalogScope||'')
        if(d.catalogQuery&&query){
          $('lookup').value=query
          $('lookup').dispatchEvent(new Event('input'))
        }
      }else if('query'in d||b.id==='libClear'){
        input.value=d.query?(language.english()?language.text(d.query):d.query):''
        change()
        input.focus()
      }else if(b.id==='libMeasures'){
        verified=!verified;settlement=false
        render()
      }else if(b.id==='libPay'){
        verified=false
        settlement=!settlement
        render()
      }else if(b.id==='libToggle'){
        toggleTree(true)
        reveal(scope)
      }else if(b.id==='libApply')toggleTree(false)
      else if(b.id==='libReset'||'resetLib'in d)reset()
    })
  }
  function save(){return {scope,query,settlement,verified,connect:!!links,expanded:[...expanded],scroll:grid.scrollTop,tree:tree.scrollTop}}
  function restore(data){
    open(data.scope,data.query,data.settlement,data.connect,data.verified)
    expanded.clear()
    for(const key of data.expanded)expanded.add(key)
    render()
    grid.scrollTop=data.scroll;tree.scrollTop=data.tree
  }
  return {open,init,save,restore}
})()
const openLibrary=library.open
