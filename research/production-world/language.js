// Keep the graph, codes, model choices and Chinese search terms stable.
// Only presentation strings and layout measurements use the current language.
const language=(()=>{
  const words=Object.assign(Object.create(null),enClassification,enContext,enExamples,enLibrary,enStories,enDetail,enUI)
  const cn=/[\u3400-\u9fff。]/
  const countWords={
    '个门类':'sector','门类':'sector','大类':'division','个大类':'division','中类':'group','小类':'class',
    '个场所':'site','处场景':'site','处零售场景':'store','条路线':'chain','条相关路线':'related chain',
    '项投入':'input','项交付':'delivery','个来源':'supplier','个去向':'recipient','条示例':'example',
    '种商品':'product','条运营路线':'store service','个生活例子':'example','条供应链':'supply chain',
    '条连接':'link','项结果':'result','种':'item','条':'chain','项':'item'
  }
  const count=(n,unit)=>n+' '+(+n===1?unit:unit==='delivery'?'deliveries':unit==='class'?'classes':unit+'s')
  const prefix={
    '走进':'Visit','逛逛':'Explore','刚去过':'Last visit','刚逛过':'Last visit','返回':'Back to','回到':'Back to',
    '单独查看':'View','在行业地图中查看':'Find on map','查看':'View','定位':'Locate','去看':'Visit',
    '去地图看':'Find on map','查国标归属':'GB/T code','国标全称':'GB/T name','示例小类':'Example class',
    '途经':'Via','来自':'From','交给':'To','在这里展开':'Expand','展开':'Expand',
    '另有':'More links','本街区全部场所':'All sites','其他相关供应链':'Related chains',
    '在行业地图中查看':'View on map','该大类的代表场景为':'Example','放大看':'Explore'
  }
  const memo=new Map()
  function phrase(s){
    if(s.startsWith('› '))return '› '+text(s.slice(2))
    if(s.includes(' › '))return s.split(' › ').map(text).join(' › ')
    const coded=s.match(/^([A-T]|\d{2,4}) (.+)$/)
    if(coded&&enClassification[coded[2]])return coded[1]+' '+enClassification[coded[2]]
    if(s.endsWith(' ↗'))return text(s.slice(0,-2))+' ↗'
    if(/^查看.+供应链$/.test(s)&&!/\d/.test(s))return 'Trace '+text(s.slice(2,-3))
    let m
    if((m=s.match(/^查看(本类|全部) (\d+) 条供应链$/)))return 'Explore '+count(m[2],'supply chain')
    if((m=s.match(/^打开品类库的 (\d+) 条相关路线$/)))return 'Explore '+count(m[1],'related chain')
    if((m=s.match(/^下辖 (\d+) 个大类$/)))return count(m[1],'division')
    if((m=s.match(/^涉及 (\d+) 条供应链$/)))return count(m[1],'chain')
    if((m=s.match(/^(\d[\d,]*) *(.*)$/))&&countWords[m[2]])return count(m[1],countWords[m[2]])
    if((m=s.match(/^查看全部 *(\d+) *项$/)))return 'See all '+m[1]+' items'
    if(!s.includes(' · ')&&(m=s.match(/^(.+) (\d+\/\d+|\d+)$/)))return text(m[1])+' '+m[2]
    if((m=s.match(/^(.+)，已显示(\d+)张招牌，查看全部(\d+)项$/)))return text(m[1])+', '+m[2]+' shown. See all '+m[3]+' items'
    if((m=s.match(/^看(.+)生产线$/)))return 'Show '+text(m[1])+' line'
    if((m=s.match(/^(.+) 门类的跨行业例子$/)))return 'A link from sector '+m[1]
    if((m=s.match(/^这条路线没有单列投入。下方是(.+)在其他路线中用到的投入。$/)))return 'Inputs for this product are unknown. Other chains at '+text(m[1])+' use these inputs.'
    if(s.includes('　')&&!s.includes('　→　')&&!s.includes('　/　'))return s.split('　').map(text).join(' · ')
    if((m=s.match(/^(.+)向(.+?)(提供|交付)(.+?)。(.*)$/)))return text(m[1])+' supplies '+text(m[4])+' to '+text(m[2])+'. '+text(m[5])
    if((m=s.match(/^(.+)从(.+)获得(.+)。$/)))return text(m[1])+' receives '+text(m[3])+' from '+text(m[2])+'.'
    if((m=s.match(/^(.+)支付(.+)，收款方是(.+)。$/)))return text(m[1])+' pays '+text(m[2])+' to '+text(m[3])+'.'
    if((m=s.match(/^这一对场所在图中交付过(.+)。$/)))return 'Deliveries between these sites include '+text(m[1])+'.'
    if((m=s.match(/^从(.+)展开(.+)$/)))return 'Expand '+text(m[2])+' at '+text(m[1])
    if((m=s.match(/^从(.+)接入$/)))return 'Via '+text(m[1])
    if((m=s.match(/^高亮(.+)与(.+)之间的联系$/)))return 'Highlight links between '+text(m[1])+' and '+text(m[2])
    if((m=s.match(/^(.+)提供(.+)$/)))return text(m[1])+' supplies '+text(m[2])
    if((m=s.match(/^(.+)等(\d+)项$/)))return text(m[1])+' +'+(+m[2]-1)
    if((m=s.match(/^(.+) 等 (\d+) 项$/)))return text(m[1])+' +'+(+m[2]-1)
    if((m=s.match(/^接到「(.+)」(等 (\d+) 条路线)?$/)))return 'Connect to '+text(m[1])+(m[3]?' +'+(+m[3]-1):'')
    if((m=s.match(/^单独查看(.+)的交易$/)))return 'Transactions for '+text(m[1])
    if((m=s.match(/^可能波及 (\d+) 个环节$/)))return count(m[1],'step')+' at risk'
    if((m=s.match(/^展开 (\d+) 条$/)))return 'Add '+m[1]
    if((m=s.match(/^(.+)断供$/)))return text(m[1])+' stopped'
    if((m=s.match(/^(.+)内部$/)))return 'Within '+text(m[1])
    if((m=s.match(/^(.+)（(\d+)）$/)))return text(m[1])+' ('+m[2]+')'
    if(s.endsWith(' 等'))return text(s.slice(0,-2))+'…'
    if(s.endsWith('等'))return text(s.slice(0,-1))+'…'
    for(const sep of [' · ',' › ','　/　',' → ','　→　','、','。']){
      if(s.includes(sep)){
        const parts=s.split(sep)
        if(sep==='。'&&parts.at(-1)==='')parts.pop()
        if(parts.length>1)return parts.map(text).join(sep==='、'?', ':sep==='。'?' ':sep)
      }
    }
    if((m=s.match(/^([A-T]|\d{2,4}) (.+)$/)))return m[1]+' '+(enClassification[m[2]]||text(m[2]))
    if((m=s.match(/^(\d+(?:\.\d+)?) 元$/)))return 'CNY '+m[1]
    for(const [key,en] of Object.entries(prefix))if(s.startsWith(key))return en+' '+text(s.slice(key.length).trim())
    return s
  }
  function text(s){
    if(!s||!cn.test(s))return s
    const key=s.trim()
    if(words[key])return words[key]
    if(memo.has(key))return memo.get(key)
    const out=phrase(key)
    if(memo.size<16000)memo.set(key,out)
    return out
  }
  // Index generated explanations once so switching languages is reversible
  // even while a transfer is selected or a journey is playing.
  function indexNotes(){
    for(const item of libraryItems)for(const e of item.diagram.edges){
      const zh=transferNote(e),en=enTransferNote(e,text)
      if(zh&&en)words[zh]=en
    }
    memo.clear()
  }
  let current=typeof atlasLocale==='undefined'?'zh':atlasLocale.initial
  const english=()=>current==='en'
  const widths=new Map()
  let measure
  function units(s){
    if(!english()||!s)return s?.length||0
    const label=text(s)
    if(widths.has(label))return widths.get(label)
    if(!measure&&typeof document!=='undefined'){
      measure=document.createElement('canvas').getContext('2d')
      if(measure)measure.font='650 100px '+getComputedStyle(document.body).fontFamily
    }
    const width=(measure?.measureText(label)?.width/100||label.length*.58)+.36
    widths.set(label,width)
    return width
  }
  return {text,english,units,indexNotes,set:lang=>{current=lang}}
})()
