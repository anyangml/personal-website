// Localize only rendered labels. Preserve the source on each node so the
// language can change in a modal, during a journey, or on an expanded map
// without rebuilding any of those views or changing identifiers and inputs.
;(()=>{
  const root=document.documentElement
  const original=new WeakMap()
  const attributes=['aria-label','title','placeholder','alt']
  const switches=[...document.querySelectorAll('[data-language]')]
  const numeric={'4,091':'40.91','426.59':'42.659','12.5':'1.25','万吨':'million metric tons','亿磅':'billion lb','亿部':'billion phones'}
  const title=atlasLocale.title
  language.indexNotes()
  function render(node,key,value){
    if(!value)return
    const en=language.english()
    const record=original.get(node)
    const prev=record?.[key]
    const same=prev&&value===prev.rendered
    if(same&&en===prev.en)return
    const raw=same?prev.raw:value
    if(!en&&!prev)return
    const source=raw.trim()
    if(!source)return
    const number=!key&&(node.parentElement?.classList.contains('number')||node.parentElement?.parentElement?.classList.contains('number'))
    if(!number&&!/[\u3400-\u9fff。]/.test(source))return
    let translated=raw
    if(en){
      const text=number&&numeric[source]||language.text(source)
      translated=raw.replace(source,()=>text)
      if(source.endsWith('查阅')||source.endsWith('使用')&&node.nextSibling?.nodeName==='A')translated+=' '
    }
    if(value===translated&&!prev)return
    const data=record||Object.create(null)
    data[key]={raw,rendered:translated,en}
    original.set(node,data)
    if(translated!==value){
      if(key)node.setAttribute(key,translated)
      else node.data=translated
    }
  }
  function walk(node){
    if(node.nodeType===3){render(node,'',node.data);return}
    if(node.nodeType!==1||['SCRIPT','STYLE'].includes(node.nodeName))return
    if(node.hasAttribute('data-language')||node.id==='tethers')return
    if(node.hasAttributes())for(const key of attributes)if(node.hasAttribute(key))render(node,key,node.getAttribute(key))
    for(let c=node.firstChild;c;c=c.nextSibling)walk(c)
  }
  const observer=new MutationObserver(records=>{
    if(!language.english())return
    for(const r of records){
      if(r.type==='attributes')render(r.target,r.attributeName,r.target.getAttribute(r.attributeName))
      else if(r.type==='characterData')render(r.target,'',r.target.data)
      else for(const node of r.addedNodes)walk(node)
    }
    if(records.some(r=>r.target.id==='siteDock'))updateRail()
  })
  function updateRail(){
    const rail=$('siteLines'),dock=$('siteDock')
    if(!rail||dock.hidden)return
    const list=rail.querySelector('[aria-pressed="true"]')
    dock.classList.remove('overflow')
    dock.classList.toggle('overflow',rail.scrollWidth>rail.clientWidth+2)
    if(list){
      if(list.offsetLeft<rail.scrollLeft)rail.scrollLeft=list.offsetLeft
      else if(list.offsetLeft+list.offsetWidth>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=list.offsetLeft+list.offsetWidth-rail.clientWidth
    }
  }
  function apply(){
    observer.disconnect()
    const en=language.english()
    root.lang=en?'en':'zh-CN'
    document.title=en?language.text(title):title
    for(const link of document.querySelectorAll('a[data-language-link]')){
      const url=new URL(link.href)
      url.searchParams.set('lang',en?'en':'zh')
      link.href=url.href
    }
    for(const b of switches){
      b.textContent=en?'中文':'EN'
      b.title=b.ariaLabel=en?'切换到中文':'Switch to English'
      b.lang=en?'zh-CN':'en'
    }
    econMap.render(true)
    walk(document.body)
    if(en)observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attributes})
    updateRail()
    // Keep current camera, expanded branches, search, focus and scroll position.
    dirty=true
    if(world&&city.overview())displayMarkers()
    if(page==='story'&&!city.active())showProductGraph()
  }
  function reflectURL(){
    const url=new URL(location.href)
    url.searchParams.set('lang',language.english()?'en':'zh')
    try{history.replaceState(history.state,'',url.href)}catch{}
  }
  for(const b of switches)b.addEventListener('click',()=>{
    language.set(language.english()?'zh':'en')
    try{localStorage.setItem(atlasLocale.storage,language.english()?'en':'zh')}catch{}
    reflectURL()
    apply()
  })
  addEventListener('resize',updateRail)
  // Older in-tab history entries may predate a language change.
  addEventListener('popstate',reflectURL)
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.key!=='/'||document.querySelector('dialog[open]')||e.target.matches('input,textarea,[contenteditable]'))return
    e.preventDefault()
    openLibrary()
  })
  apply()
  root.removeAttribute('data-localizing')
})()
