// Run in the head, before any labels, layout measurements or 3D setup.
const atlasLocale=(()=>{
  const root=document.documentElement
  const storage=root.dataset.languageKey||'production-world.language'
  const valid=value=>value==='en'||value==='zh'
  const explicit=new URLSearchParams(location.search).get('lang')
  let saved
  try{saved=localStorage.getItem(storage)}catch{}
  const initial=valid(explicit)?explicit:valid(saved)?saved:root.dataset.defaultLang||'zh'
  const title=document.title
  root.lang=initial==='en'?'en':'zh-CN'
  if(initial==='en'){
    document.title='Where Things Come From · 3D industry atlas'
    root.setAttribute('data-localizing','')
    // An initialization error must not leave the page hidden.
    addEventListener('load',()=>root.removeAttribute('data-localizing'),{once:true})
  }
  return {initial,storage,title}
})()
