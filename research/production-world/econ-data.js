// All observations retain their original boundaries. The same benchmark may
// appear at multiple addresses. Never aggregate across those addresses.
const econData=(()=>{
  const {value,real24,matrix,inputs,total}=econTables
  const sources={...econTables.sources,...industrySources,...otherSources,...playerSources,
    census:['国家统计局 · 五经普表 2-2','NBS · Fifth Economic Census, table 2-2','https://www.stats.gov.cn/sj/zxfb/202412/t20241226_1957897.html'],
    avc:['奥维云网 · 2024 家电零售推总','AVC · 2024 appliance retail estimates','https://pdf.dfcfw.com/pdf/H3_AP202504271663154597_1.pdf#page=11'],
    robot:['科沃斯 2024 年报 · 引奥维云网','Ecovacs 2024 report · AVC','https://static.cninfo.com.cn/finalpage/2025-04-26/1223323879.PDF#page=13'],
    nppa:['国家新闻出版署 · 2024 图书零售','NPPA · Book retail in 2024','https://www.nppa.gov.cn/xxfb/ywdt/202501/t20250110_881307.html'],
    teaMarket:['弗若斯特沙利文 · 现制茶饮','Frost & Sullivan · Freshly made tea','https://img.frostchina.com/attachment/17601120/435VnysvuThVrMDxDJFj1B.pdf#page=13']}
  const sales={
    ...industrialSales,
    milk:['低温鲜奶市场估算','Chilled fresh milk market estimate',418,null,'chilled'],
    gb3851:['冰箱零售额估算','Refrigerator retail estimate',1434,7.6,'avc'],
    gb3852:['空调零售额估算','AC retail estimate',2071,-2.1,'avc'],
    gb3855:['洗衣机零售额估算','Washing machine retail estimate',1004,7.6,'avc'],
    gb3951:['彩电零售额估算','Colour TV retail estimate',1271,15.7,'avc'],
    gb3964:['扫地机器人零售额估算','Robot vacuum retail estimate',193.6,41.1,'robot'],
    book:['图书零售码洋（按定价）','Books at list price',1129,null,'nppa','context'],
    gb6239:['现制茶饮市场（含其他茶饮）','Fresh tea drinks incl. other teas',3043,null,'teaMarket','context']
  }
  const volumes={...industrialVolumes,...otherVolumes}
  const reports=new Map()
  for(const r of playerReports)for(const id of r.ids)reports.set(id,r)
  const census=[27.2,5.2,404.9,13.6,272.2,1019.7,93.9,71.2,169.6,10.8,104.2,460.9,211.8,22.3,90.2,81.8,33.7,81.7,152.1]
  const sectors=[...'ABCDEFGHIJKLMNOPQRS']
  const rows=sectors.map((k,i)=>({k,v:value[i],e:census[i]}))
  const names=[
    ['农林牧渔产品和服务','Agricultural goods and services'],['采掘产品','Mining products'],
    ['食品和烟草','Food and tobacco'],['纺织服装鞋皮羽绒','Textiles, clothing and leather'],
    ['木材家具、纸印文教','Wood, furniture, paper and print'],['炼油、炼焦和化工','Refining, coke and chemicals'],
    ['非金属矿物制品','Non-metallic minerals'],['金属冶炼加工及制品','Metals and metal products'],
    ['机械、运输和电子电气设备等','Machinery, transport and electronics'],['其他制造产品','Other manufactured products'],
    ['电热气水','Utilities'],['建筑','Construction'],['批发和零售','Wholesale and retail'],
    ['交通仓储邮政','Transport, storage and post'],['住宿和餐饮','Accommodation and food'],
    ['信息软件技术服务','IT and communications'],['金融','Finance'],['房地产','Real estate'],
    ['租赁和商务服务','Leasing and business services'],['其他服务（多门类合计）','Other services (combined)']]
  const keys='ABCCCCCCCCDEFGHIJKLM'
  const sum=a=>a.reduce((a,b)=>a+b,0)
  const indices=k=>k==='C'?[2,3,4,5,6,7,8,9]:k>='M'&&k<='S'?[19]:keys.includes(k)?[keys.indexOf(k)]:[]
  function io(k,code){
    if(!k||k==='life'||k==='T')return null
    const c=+code
    const list=k==='C'&&c>=13&&c<=43?[c<=16?2:c<=19?3:c<=24?4:c<=29?5:c===30?6:c<=33?7:c<=40?8:9]:indices(k)
    if(!list.length)return null
    const read=r=>sum(list.map(j=>r[j]))
    const gross=read(total),parts=[read(inputs),...matrix.slice(20).map(read)]
    const buys=matrix.slice(0,20).map((r,i)=>({i,k:keys[i],amount:read(r)})).sort((a,b)=>b.amount-a.amount)
    return {list,gross,parts,buys,ratio:100*parts[4]/gross,group:list.length===1?list[0]:-1}
  }
  // An IO product group and a section are not the same thing. In particular
  // M–S can only be represented by a *shared* services benchmark.
  // Combine the eight manufacturing supply rows before ranking. There is no
  // one-to-one map address for the joint "other services" row.
  function suppliers(k){
    if(!k||k>'L')return []
    const col=io(k)
    return sectors.slice(0,12).filter(x=>x!==k).map(x=>{
      const amount=sum(col.buys.filter(b=>b.k===x).map(b=>b.amount))
      return {k:x,amount,fraction:amount/col.parts[0]}
    }).sort((a,b)=>b.amount-a.amount).slice(0,3)
  }
  const overview=rows.map(r=>({...r,io:io(r.k)}))
  const accounts=Object.entries(industryAccounts).map(([code,[rev,growth,cost,profit,src]])=>({code,rev,growth,cost,profit,src,margin:profit/rev*100}))
  const ledger=new Map(accounts.map(a=>[a.code,a]))
  return {sources,volumes,sales,reports,accounts,ledger,names,keys,overview,io,real24,suppliers}
})()
