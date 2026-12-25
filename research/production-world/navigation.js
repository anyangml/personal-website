// One browser entry per change of place, with the exact selected branch,
// reading mode and local camera retained on the entry we leave.
const visits=(()=>{
  let depth=0,restoring=false,ready=false,libraryActive=false
  const url=hash=>location.pathname+location.search+hash
  function sceneHash(){
    if(page==='shop')return shopView.hash()
    if(page==='site')return siteView.hash()
    if(page!=='story')return page==='world'?'':'#map/'+(page==='edge'?'edge/'+relation.id:page+'/'+(division||key))
    return '#'+route+chainMap.hash()
  }
  function record(push=false,hash=econMap.hash(sceneHash())){
    if(restoring||!ready)return
    const snap={atlas:2,depth:depth+(push?1:0),page,key,division,edge:relation?.id,filter,direction,
      route,view,focusId,eventId,part,scroll:$('article').scrollTop,expanded:chainMap.save(),lib:libraryActive,
      list:libraryActive?library.save():null,eco:econMap.state(),ecoScroll:$('ecScroll')?.scrollTop||0,city:city.save(),shop:shopView.save(),site:siteView.save(),hash}
    try{
      history[push?'pushState':'replaceState'](snap,'',url(hash))
      depth=snap.depth
    }catch{
      try{history[push?'pushState':'replaceState'](snap,'');depth=snap.depth}catch{}
    }
  }
  function update(){
    if(!libraryActive)record()
    else record(false,location.hash)
  }
  function before(){
    if(!restoring&&(!libraryActive||$('trips').open))update()
  }
  function next(){
    libraryActive=false
    record(true)
  }
  function libraryChanged(hash){
    const fresh=!libraryActive
    libraryActive=true
    record(fresh,hash)
  }
  function closed(){
    if(!libraryActive||restoring)return
    libraryActive=false
    if(catalog.open){record();return}
    if(depth&&history.state?.lib)history.back()
    else record()
  }
  function back(){
    if(depth>0&&history.state?.atlas===2)history.back()
    else if(page==='story'&&chainMap.count())chainMap.trim(chainMap.count()-1)
    else if(page!=='world')go('world')
  }
  function restore(snapshot){
    restoring=true
    stopJourney()
    for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
    depth=snapshot.depth
    ;({page,key,division,filter,direction,route,view,focusId,eventId,part}=snapshot)
    relation=flows[snapshot.edge]||null
    chainMap.restore(snapshot.expanded)
    econMap.restore(snapshot.eco)
    city.restore(snapshot.city)
    shopView.restore(snapshot.shop)
    siteView.restore(snapshot.site)
    libraryActive=!!snapshot.lib
    refresh()
    $('article').scrollTop=snapshot.scroll||0
    if(econMap.active())$('ecScroll').scrollTop=snapshot.ecoScroll||0
    if(snapshot.lib)library.restore(snapshot.list)
    restoring=false
  }
  function follow(){
    const request=location.hash.slice(1),[head,query='']=request.split('?')
    const params=new URLSearchParams(query)
    econMap.load(params)
    restoring=true;libraryActive=false;depth=0
    if($('trips').open)$('trips').close()
    if(head==='library'){
      if(boxScene.dataset.lens!==econMap.state().mode)refresh(true)
      openLibrary(params.get('code')||'',params.get('q')||'',params.get('pay')==='1',false,params.get('data')==='1')
      libraryActive=true
    }else if(Object.hasOwn(products,head)){
      selectRoute(head)
      chainMap.loadHash(params)
      refresh()
      if(focusId&&chainMap.count()&&!city.active()){chainMap.jumpToFocus();showProductGraph()}
    }else if(head.startsWith('map/')){
      const [,type,id,aisle,mode]=head.split('/')
      if(type==='site'&&siteBook.has(id))siteView.open(id,aisle,mode==='map')
      else if(type==='shop'&&shopView.valid(id))shopView.open(id,aisle)
      else if(type==='edge'&&flows[+id])go('edge',flows[+id].a,'',flows[+id])
      else if(type==='division'&&divisionCases[id])locate(id)
      else if(['sector','district'].includes(type)&&Object.hasOwn(regions,id))go(type,id)
      else go('world')
    }else if(page!=='world'||boxScene.dataset.lens!==econMap.state().mode)go('world')
    restoring=false;ready=true;update()
  }
  function start(){
    if(history.state?.atlas===2&&history.state.hash===location.hash){ready=true;restore(history.state)}
    else follow()
    addEventListener('popstate',e=>{if(e.state?.atlas===2)restore(e.state);else follow()})
    addEventListener('hashchange',()=>{if(history.state?.hash!==location.hash)follow()})
    addEventListener('pagehide',update)
    document.addEventListener('click',()=>{if(!libraryActive&&page==='story')update()})
  }
  return {start,before,next,update,back,libraryChanged,closed,depth:()=>depth}
})()
