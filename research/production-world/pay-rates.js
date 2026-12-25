// 2024 China Statistical Yearbook (2025 edition), yuan 100m. Revenue,
// operating cost, total profit. Prefixes follow the statistical line, and
// fall back to a broader row only when that finer row isn't published here.
const payRates=(()=>{
  const base='https://www.stats.gov.cn/sj/ndsj/2025/html/C'
  const trade={
    51:['批发','Wholesale',1059587.1,1009416.8,18096],
    511:['农林牧渔产品批发','Agricultural wholesale',33179.1,32305.5,193.5],
    512:['食品、饮料及烟草制品批发','Food, beverages and tobacco wholesale',87377.8,74847.7,4988.3],
    5121:['米面制品及食用油批发','Grains and oils wholesale',13896.3,13328,120.4],
    513:['纺织、服装及家庭用品批发','Textiles, apparel and household wholesale',67945.2,60527.7,1915.6],
    52:['零售','Retail',161160.4,140518.6,1935.8],
    521:['综合零售','General retail',19805.4,16101.1,346.8],
    5211:['百货零售','Department stores',8587.2,6797.8,313.7],
    5212:['超级市场零售','Supermarkets',9867.7,8241,21.2],
    522:['食品、饮料及烟草制品专门零售','Food, beverage and tobacco shops',7423.5,6206.7,280.1],
    523:['纺织、服装及日用品专门零售','Textile, clothing and household shops',7923.4,4927,426.3],
    5232:['服装零售','Clothing stores',4551,2761.1,174.2],
    524:['文化、体育用品及器材专门零售','Cultural and sports goods stores',4283.7,3300.3,216.1],
    5242:['体育用品及器材零售','Sports goods stores',319.2,198.2,31.6],
    5243:['图书、报刊零售','Book and periodical stores',1526.1,1138.1,110.1],
    525:['医药及医疗器材专门零售','Pharmacies and medical stores',5881.8,4613.3,73.2],
    526:['车辆、配件与动力销售','Vehicles, parts and fuel',75009.9,70010.8,68],
    5261:['汽车新车零售','New car dealers',50429.4,47572.6,-345.3],
    5265:['机动车燃油零售','Motor fuel retail',22408.7,20461.9,399.6],
    527:['家电及电子产品专门零售','Appliance and electronics stores',9118.4,8133.1,126.9],
    5272:['日用家电零售','Home appliance stores',3398.2,3020.6,47.5],
    5273:['计算机、软件及辅助设备零售','Computer and software retail',1690,1486.7,39.9],
    5274:['通信设备零售','Communications equipment retail',2682.4,2450.6,13.2],
    528:['五金、家具及室内装饰材料专门零售','Hardware and furniture stores',1997.4,1618.2,41.5],
    529:['货摊、无店铺及其他零售','Stalls, non-store and other retail',29716.9,25608.1,356.9],
    5292:['互联网零售','Online retail',28812.4,24892.4,323.2],
    61:['住宿业','Accommodation',5397.7,2711.9,-320.2],
    611:['旅游饭店','Tourist hotels',3400.7,1633,-231.8],
    613:['民宿服务','Homestays',44.3,27.6,-1.3],
    62:['餐饮业','Food service',11357.9,6676.6,288.8],
    621:['正餐服务','Full service restaurants',7300.2,4323.1,82.4],
    622:['快餐服务','Fast food',1964.8,1065.6,85],
    623:['饮料及冷饮服务','Beverage service',810.2,396.4,29.8],
    624:['餐饮配送及外卖送餐服务','Meal delivery',692.2,543.1,4.2]
  }
  const extra={
    '8621':['图书出版','Book publishing',1160.6,214.23,econData.sources.oBook[2],'中国 2024 · 图书出版','China 2024 · Book publishing'],
    '1512':['白酒规上企业','Baijiu',7963.84,2508.65,econData.sources.spirits24[2],'中国 2024 · 规模以上','China 2024 · Above threshold'],
    ...payMargins
  }
  const building=['建筑业整体','Construction, all types',281000,8326,'https://www.stats.gov.cn/sj/sjjd/202409/t20240911_1956382.html','国家统计局 · 2023 全国建筑业概数','NBS · 2023 construction companies, rounded']
  function get(code){
    if(!code)return null
    const div=code.slice(0,2)
    const ext=payFine[code]||extra[code]||extra[code.slice(0,3)]||extra[div]||(+div>=47&&+div<=50?building:null)
    if(ext){
      const [zh,en,rev,profit,source,s,e]=ext
      return {names:[zh,en],rev,profit,scope:[s,e],source}
    }
    const a=econData.ledger.get(div)
    if(a)return {names:[industryNames[div],languageText(industryNames[div])],rev:a.rev,profit:a.profit,source:econData.sources[a.src][2],scope:['中国 2024 · 规模以上工业','China 2024 · Industrial firms above threshold']}
    const stat=trade[code]||trade[code.slice(0,3)]||trade[div]
    if(!stat)return null
    const [zh,en,rev,cost,profit]=stat,table=({51:'15-02',52:'15-04',61:'17-02',62:'17-04'})[div]
    return {names:[zh,en],rev,cost,profit,source:base+table+'.jpg',scope:['中国 2024 · 限额以上 · 表 '+table,'China 2024 · Above threshold · '+table]}
  }
  const languageText=s=>typeof language==='undefined'?s:language.text(s)
  return {get}
})()
