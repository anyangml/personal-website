const byCode=new Map(), children=new Map(), catalog=$('catalog')
function register(code,name,parent,place){
  byCode.set(code,{name,parent,place})
  if(!children.has(parent))children.set(parent,[])
  children.get(parent).push(code)
}
for(const [letter,label,groups] of divisions){
  register(letter,label,'')
  for(const value of groups)register(value.slice(0,2),value.slice(3),letter)
}
const places=Object.fromEntries(Object.entries(gbPaths).map(([k,v])=>[v[2].split(' ')[0],k]))
for(const code of Object.keys(gbDetail).sort())register(code,gbDetail[code],code.slice(0,-1),places[code])
const alias={feed:'牧草 饲草 牧场',pasture:'鲜奶 牛奶 牧场 奶牛',dairy:'鲜奶 牛奶 巴氏奶 乳品厂',fab:'芯片 晶圆 半导体',design:'芯片 晶圆 半导体',display:'显示屏 屏幕 手机',assembly:'手机 智能手机 智能机',truck:'冷链 鲜奶',market:'零售 超市',mobileShop:'手机 零售 专卖店',ctrl:'控制器 自动化 PLC',ship:'海运 货轮',harbor:'码头'}
function itemName(code){return code+' '+byCode.get(code).name}
function trail(code){
  const seq=[]
  while(code){seq.unshift(code);code=byCode.get(code).parent}
  return seq
}
function entry(code){
  const {name,place}=byCode.get(code)
  return '<button class="entry" data-code="'+code+'"><b>'+code+'</b><span>'+name+'</span>'+(place?'<small>有场景</small>':'')+icon('next',15)+'</button>'
}
function showBranch(code=''){
  const tree=$('tree'),path=trail(code),entryData=byCode.get(code)
  $('lookup').value=''
  $('crumbs').innerHTML='<button data-code="">全部门类</button>'+path.map(k=>' › <button data-code="'+k+'">'+itemName(k)+'</button>').join('')
  let html=''
  if(!code){
    html='<div class="band"><a target="_blank" rel="noopener" href="'+sources.gb[1]+'">GB/T 4754—2017（含第 1 号修改单）↗</a><br>20 门类 · 97 大类 · 473 中类 · 1,382 小类</div>'
  }else{
    const loc=path[1]||code
    const caption=path.length===1?'查看门类与关联':(path.length===2?'进入大类':'查看所属大类')+' · '+loc+' '+shortNames[+loc-1]
    html+='<button class="find" data-locate="'+loc+'">'+caption+icon('arrow',17)+'</button>'
    if(path[1]){
      const [tag,spot,good]=divisionCases[loc]
      html+='<small>该大类的代表场景为 '+spot+' · '+good+'（'+tag+'）</small>'
    }
  }
  html+=libraryJump(code)
  if(path.length===4&&examplesByCode(code).length){
    html+=examplesByCode(code).map(r=>linkTo(r.id,'查看路线 · '+r.name)).join('')
  }
  if(path.length===1)html+=connection(code)
  if(children.has(code)){
    const items=children.get(code)
    html+='<div class="sub">'+['门类','大类','中类','小类'][path.length]+' · '+items.length+'</div>'+items.map(entry).join('')
  }else{
    const place=entryData.place
    html+='<h3>'+itemName(code)+'</h3><p>国标小类 · '+itemName(entryData.parent)+'</p>'
    if(place)html+='<p>'+nodes[place][2]+'</p><button class="find" data-go="'+place+'">去地图看'+nodes[place][0]+icon('arrow',17)+'</button>'
    else if(divisionCases[path[1]][0]!==code&&!examplesByCode(code).length)html+='<p>此小类只收录在分类目录中，可进入所属大类查看代表场景。</p>'
    const peers=children.get(entryData.parent).filter(k=>k!==code)
    if(peers.length)html+='<div class="sub">同一中类下的其他活动</div>'+peers.map(entry).join('')
    html+=refs('gb')
  }
  tree.innerHTML=html;tree.scrollTop=0
}
function openDirectory(code=''){
  if(!catalog.open)catalog.showModal()
  $('finder').hidden=false;$('gb').setAttribute('aria-pressed','true');$('gics').setAttribute('aria-pressed','false')
  showBranch(code)
}
function companyLens(){
  $('finder').hidden=true;$('gb').setAttribute('aria-pressed','false');$('gics').setAttribute('aria-pressed','true')
  let html='<h3>同一家公司能做几种生意？</h3><p>一家企业可以同时设计芯片、销售手机和运营软件服务。GICS 按主营业务给公司分配一个子行业，重点看收入，也会参考盈利和市场认知。</p><p>板块 › 行业组 › 行业 › 子行业</p>'
  const examples=[
    ['包装乳制品企业','必需消费品 › 食品、饮料与烟草 › 食品 › 30202030 包装食品与肉类','dairy'],
    ['智能手机制造商','信息技术 › 技术硬件与设备 › 技术硬件、存储与外设 › 45202030 技术硬件、存储与外设','assembly'],
    ['半导体公司','信息技术 › 半导体与半导体设备 › 半导体与半导体设备 › 45301020 半导体','fab']
  ]
  html+=examples.map(([label,code,id])=>'<button class="jump" data-go="'+id+'">'+label+' '+icon('arrow',14)+'<small>'+code+'</small></button>').join('')
  html+='<p>这里用业务类型示意，点击可看相应的生产活动。GICS 与国标的分类对象和目的有差别，代码无法一一换算。</p><h3>11 个板块</h3><p>能源、原材料、工业、非必需消费品、必需消费品、医疗保健、金融、信息技术、通信服务、公用事业、房地产。</p><small>依据 MSCI 2025 年 2 月 GICS 方法文件，中文为说明性翻译。这里没有为具体公司指派官方分类。</small>'+refs('gics')
  $('tree').innerHTML=html;$('tree').scrollTop=0
}
$('lookup').addEventListener('input',e=>{
  const q=e.target.value.trim().normalize('NFKC').toUpperCase()
  if(!q)return showBranch()
  const results=[...byCode.keys()].filter(k=>{
    const label=byCode.get(k).name
    return [itemName(k),alias[byCode.get(k).place]||'',enClassification[label],...(divisionCases[k]?.slice(1,3)||[]).flatMap(s=>[s,language.text(s)])].join(' ').toUpperCase().includes(q)
  })
  results.sort((a,b)=>Number(b===q)-Number(a===q)||Number(!!places[b])-Number(!!places[a])||a.localeCompare(b))
  $('crumbs').innerHTML='<button data-code="">全部门类</button> › '+results.length+' 项结果'
  const cases=searchLibrary(q)
  const seeProducts=cases.length?'<button class="libJump" data-library-search="1">'+icon('branch',16)+'打开品类库的 '+cases.length+' 条相关路线'+icon('arrow',16)+'</button>':''
  $('tree').innerHTML=seeProducts+(results.map(entry).join('')||'<p>行业目录中没有匹配项。可以缩短关键词，或按行业代码查找。</p>')
  $('tree').scrollTop=0
})
$('directory').onclick=()=>openDirectory()
$('gb').onclick=()=>openDirectory()
$('gics').onclick=companyLens
$('exitCatalog').onclick=()=>catalog.close()
catalog.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('code' in b.dataset)showBranch(b.dataset.code)
  if(b.dataset.locate){catalog.close();locate(b.dataset.locate)}
  if(b.dataset.go){catalog.close();selectRoute(mapRoute(b.dataset.go),b.dataset.go)}
})

// Short, hypothetical examples at the section level. These are not transaction records.
const connections={
 A:['C','原奶交到乳品厂，变成鲜奶或奶粉。一个牧场为什么希望附近就有工厂？'],
 B:['C','矿山交付铜矿石，冶炼厂把含铜原料加工为铜材。谁有能力把矿变成电线？'],
 C:['G','工厂交付成品后需要车队和仓库。鲜奶与手机对运输时间的要求有什么差别？'],
 D:['B','以燃煤电厂为例，它需要从煤矿进煤。换成风电后，会减少哪种日常采购？'],
 E:['K','施工单位按合同建造仓库。交付以后，谁负责把仓库出租给物流企业？'],
 F:['A','超市为下一季水果预订货源。丰收时销量没跟上，收购合同里谁承担损失？'],
 G:['J','承运人可以为运输风险投保。保费和发生事故后的赔偿分别流向谁？'],
 H:['F','独立咖啡店向批发商买牛奶。批发商帮小店承担了哪些采购和配送工作？'],
 I:['D','云服务商向客户出售算力，机房需要持续用电。服务器空闲时还有哪些开支？'],
 J:['I','银行把一部分软件开发交给技术公司。客户支付的服务费如何支撑这些支出？'],
 K:['E','开发商聘请施工企业建商业楼，建设期和出租期分别有什么现金流？'],
 L:['H','旅行社向酒店预订一批客房。如果团队取消，谁承担空房成本？'],
 M:['C','检测机构为屏幕厂测量产品性能。工厂为什么愿意为第三方报告付钱？'],
 N:['E','城市公园要修步道和照明。建设工程结束后，园区管理还需采购什么服务？'],
 O:['C','修理店换掉破损的手机屏幕。除了买新机的人，还有谁在为零部件厂创造需求？'],
 P:['R','学校向出版社订阅数字教材。教材按册销售和按年授权，会怎样改变付款方式？'],
 Q:['M','医院委托独立检测机构校准设备。设备买进来之后还会产生哪些长期支出？'],
 R:['L','演出团队把票务和活动组织交给专业机构。门票收入会经过哪些环节？'],
 S:['N','地方公共部门可以购买城市绿化养护服务。享受公园的人和支付合同款的人是谁？'],
 T:['P','国际组织委托大学办培训班。项目的出资方、承办方和学员分别得到什么？']
}
function connection(tag){
  const [dest,question]=connections[tag]
  return '<section class="bridge"><small>'+tag+' 门类的跨行业例子</small><p>'+question+'</p><button data-code="'+dest+'">去看 '+itemName(dest)+' '+icon('arrow',15)+'</button></section>'
}
