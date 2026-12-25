// Run node verify-flow-types.cjs to test every route, including the optional money views.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path')
const assert=require('node:assert/strict')
const ctx=vm.createContext({console,assert})
for(const script of ['industries','gb-detail','content','network','examples','products',
  'library-materials','library-industry','library-services','library-components','library-extra',
  'library-data','product-art','cargo-art','flow-types']){
  const filename=script+'.js'
  vm.runInContext(fs.readFileSync(path.join(__dirname,filename),'utf8'),ctx,{filename})
}
vm.runInContext('('+verify.toString()+')()',ctx)

function verify(){
  const counts={goods:0,service:0,equipment:0,payment:0},forms=new Set(),edges=[]
  let cash=0,notes=0
  function check(e,route){
    const kind=transferType(e),note=transferNote(e),svg=transferGlyph(e)
    const where=[route,e.a,e.label,e.b].join(' ')
    assert(Object.hasOwn(counts,kind),where)
    assert.equal(typeof note,'string',where)
    assert(!/undefined|null|[<>]/.test(note)&&note.length<=72,where+' '+note)
    assert.match(svg,/^<(path|circle|g|ellipse)\b/,where)
    assert(!/undefined|NaN|Infinity|<svg|href|style=|<script|<text|id=|<animate/i.test(svg),where)
    assert.equal((svg.match(/<g\b/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,where)
    assert.equal(transferGlyph(e),svg,where+' unstable')
    if(kind==='payment')assert.equal(svg,cargoArt('¥'),where)
    forms.add(svg)
    return kind
  }
  for(const item of libraryItems){
    for(const source of item.diagram.edges){
      const e=Object.freeze({...source})
      counts[check(e,item.id)]++
      edges.push(e)
      if(transferNote(e))notes++
    }
  }
  for(const id of staples)for(const e of graphFor(id,true).edges){
    assert.equal(check(e,id),'payment',id+' '+e.label)
    cash++
  }
  function expect(kind,labels){
    for(const label of labels.split(' ')){
      const found=edges.filter(e=>e.label===label)
      assert(found.length,'missing '+label)
      for(const e of found)assert.equal(transferType(e),kind,label)
    }
  }
  expect('goods','盒装奶 冷链到店 交房 陆运到店 装船 卸货 饲草 鲜奶茶 图书 课本 水泥 牵引电机 船用主机 车载冷机 伺服电机 屏幕样品 太阳镜 奶盒')
  expect('service','冷藏到店 鲜奶配送 低温配送 机收服务 矿石外运 机械收割 检测报告 设计图 挖掘机租用 设备接线 设备检修 设备用电 仪器校准 付款回单 支付服务 结算服务 摄影设备 机组检修')
  expect('equipment','冷藏车 挤奶机 选矿设备 采伐机械 成套电梯 车床 挖掘机 焊接机械臂 测试服务器 变压器')
  expect('payment','贷款')
  // Identically named products play different roles at their respective users.
  for(const label of ['压缩机','控制器','洗衣机']){
    const types=edges.filter(e=>e.label===label).map(transferType)
    assert(types.includes('goods')&&types.includes('equipment'),label)
  }
  for(const e of edges.filter(e=>['冷链到店','鲜奶配送','冷藏到店','盒装奶','冷藏运输','设备使用权','设计图'].includes(e.label))){
    assert(transferNote(e).length>8,e.label)
  }
  assert(transferGlyph({label:'其他货物'}))
  assert(forms.size>=50)
  console.log(libraryItems.length,'routes,',edges.length,'deliveries',counts,cash,'cash edges,',forms.size,'glyphs,',notes,'notes')
}
