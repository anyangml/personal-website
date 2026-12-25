// The surrounding map supplies the travelling marker. All marks fit a 20 × 20 cell.
function cargoArt(label) {
  const path=(c,d)=>'<path fill="#'+c+'" d="'+d+'"/>'
  const circle=(c,x,y,r)=>'<circle fill="#'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
  const ink='223e59',blue='287acf',sky='79d8ec',mint='239d75',cream='fff9db',gold='ffb22e',orange='e66028'
  const product=id=>'<g transform="translate(-10 -10) scale(.25)">'+productArt(id).replace(/<\/?svg[^>]*>/g,'')+'</g>'
  const bolt=path('d56b16','M1-9-7 2H-1L-3 9 8-2H2L5-9Z')+path('ffc022','M1-9-7 1H0L-3 9 6-1H1L5-9Z')
  switch(label){
    case '¥':case '贷款':
      return circle('c7760d',0,0,9)+circle('ffcb3c',0,-.5,7.6)+path('904300','M-5-5H-2L0-2 2-5H5L2-1H4V.6H1.2V2H4V3.5H1.2V6H-1.2V3.5H-4V2H-1.2V.6H-4V-1H-2Z')
    case '牧草':
      return path('247c40','M-4 7Q-5 0-9-5Q-4-4-2 0Q-4-5 1-9Q3-5 2 1Q5-5 9-5Q5 2 4 7Z')+path('70bc36','M-1 7-7-8Q-2-6 0 0Q2-7 6-8L2 7Z')+path(gold,'M-5 2H5V5H-5Z')
    case '生乳':case '原油':
      return path(label==='生乳'?blue:ink,'M0-9C-3-5-7-1-7 2A7 7 0 1 0 7 2C7-1 3-5 0-9Z')+path('e2fdff','M0-6C-3-1-8 3-1 6Q-4 3 0-6Z')
    case '奶盒':case '鲜奶':case '盒装奶':return product('milk')
    case '冷链到店':case '陆运到店':case '冷链配送':case '分销':case '机收服务':
      return path(label==='冷链到店'||label==='冷链配送'?blue:mint,'M-9-6H2V4H-9Z')+path(gold,'M3-3H7L9 0V4H3Z')+path(ink,'M4-2H6L8 1H4Z')+circle(ink,-5,5,2.3)+circle(ink,6,5,2.3)+path(cream,'M-7-3H0V-1H-7Z')
    case '奶油':return path('f6a023','M-8-2 2-6 8-3V3L-2 7-8 4Z')+path('ffdb68','M-8-2 2-6 8-3-2 1Z')
    case '挤奶机':case '控制器':case '变压器':case '装配':
      return path(ink,'M-8-6H8V6H-8Z')+path(sky,'M-6-4H1V0H-6Z')+circle(gold,4,-2,1.6)+path('9cafbe','M-6 2H6V4H-6Z')
    case '处理器':case '芯片':case '车用芯片':case '手机芯片':
      return path('c89126','M-5-9H-3V9H-5ZM-1-9H1V9H-1ZM3-9H5V9H3ZM-9-5H9V-3H-9ZM-9-1H9V1H-9ZM-9 3H9V5H-9Z')+path(ink,'M-7-7H7V7H-7Z')+path(sky,'M-4-4H4V4H-4Z')
    case '设计':case '芯片设计':
      return path(blue,'M-8-7H8V7H-8Z')+path(cream,'M-5-4H1V2H-5ZM2-2H6V0H2ZM-1 3H4V5H-1Z')+circle(blue,-2,-1,1.5)
    case '整机':case '手机':return product('phone')
    case '屏幕':case '门窗':
      return path(ink,'M-8-7H8V7H-8Z')+path(sky,'M-6-5H6V5H-6Z')+path('d7f6fd','M-6-5H3L-6 4Z')
    case '电池':case '电池包':
      return path(ink,'M-3-9H3V-7H6V8H-6V-7H-3Z')+path(mint,'M-4-5H4V6H-4Z')+path(cream,'M0-4-3 1H0L-1 5 3-1H1L2-4Z')
    case '轮胎':return circle(ink,0,0,8.5)+circle('b3cbdb',0,0,4.7)+circle(ink,0,0,2)
    case '铜材':case '木片':
      return path('994023','M-8-4 1-8 8-5V0L-1 4-8 1ZM-8 3-1 5 8 2V5L-1 9-8 6Z')+path('e9924a','M-8-4 1-8 8-5-1-1ZM-8 2-1 4 8 0V2L-1 6-8 4Z')
    case '驱动电机':
      return path(ink,'M-9-2H9V2H-9ZM-7-6H4V6H-7Z')+circle('5b9da9',3,0,6)+circle('ffc061',3,0,3)+path('9fcbd2','M-6-4H-3V4H-6Z')
    case '新车':case '交车':return product('car')
    case '聚酯':
      return circle(blue,0,-4,4)+circle('57bfce',-4,3,4)+circle('6156b5',4,3,4)
    case '涤纶丝':
      return path('a64022','M-7-8H7V-5H-7ZM-7 5H7V8H-7Z')+path(orange,'M-5-5H5V5H-5Z')+path('ffcc65','M-5-2 5-5V-3L-5 0ZM-5 2 5-1V1L-5 4Z')
    case '针织布':
      return path('b1392f','M-8-5H8V6H-8Z')+path(orange,'M-8-5 6-7 8 1-6 3Z')+path('ffe08d','M-7-2 7-4V-2L-7 0Z')
    case '成衣':case '运动衫':return product('shirt')
    case '稻谷':case '米糠':
      return path('c77b1e','M-1-6H1V9H-1Z')+path('f0a421','M0-9Q5-5 0-2Q-5-5 0-9ZM0 2Q-7 2-7-5Q0-5 0 2Q0-5 7-5Q7 2 0 2ZM0 8Q-7 8-7 1Q0 1 0 8Q0 1 7 1Q7 8 0 8Z')
    case '袋装米':case '水泥':
      return path(label==='水泥'?'6d8192':'d3933a','M-6-8H6L5-5Q9 3 6 8H-6Q-9 3-5-5Z')+path(cream,'M-5-3H5V4H-5Z')+circle(mint,0,0,2.3)
    case '大米':return product('rice')
    case '印刷纸':case '检测报告':case '设计图':case '定稿':case '订舱':
      return path(blue,'M-7-8H4L7-5V9H-7Z')+path('e2f6ff','M-5-6H3L5-4V7H-5Z')+path(ink,'M-3-2H3V0H-3ZM-3 2H2V4H-3Z')
    case '图书':case '成书':return product('book')
    case '石灰石':case '燃煤':
      return path(label==='燃煤'?'213042':'718493','M-9 3-5-5 1-8 8-3 9 3 4 7-5 7Z')+path(label==='燃煤'?'4e6273':'b1c7d1','M-9 3-5-5 1-8 5-2-1 3Z')
    case '竣工移交':case '交房':return product('home')
    case '用电':case '供电':case '电力':case '冷柜用电':case '风电':case '上网电量':return bolt
    case '装船':case '卸货':return product('trade')
    default:return ''
  }
}
