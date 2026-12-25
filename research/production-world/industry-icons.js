// Match the item being handed over. A conveyor motor, for example, is not
// the same object as the cable supplying it, or electricity flowing through it.
const industryIcon=(()=>{
  const paths=[]
  const p=(c,d)=>'<path fill="#'+c+'" d="'+d+'"/>'
  const e=(c,x,y,r,h=r)=>'<ellipse fill="#'+c+'" cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"/>'
  const b=(c,x,y,w,h,r=1)=>'<rect fill="#'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'
  const line=(c,d,w=2.4)=>'<path d="'+d+'" fill="none" stroke="#'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"/>'
  const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
  const at=(x,y,k,s)=>g('translate('+x+' '+y+') scale('+k+')',s)
  const n=(num,shape)=>Array.from({length:num},(_,i)=>shape(i)).join('')
  const ink='223d57',navy='175783',blue='238ada',sky='77dafa',aqua='00aaad',teal='137972',leaf='52ae41',lime='bcdf52'
  const milk='fffffb',snow='e9f7fc',silver='c2dce7',steel='789bb1',salt='9bbccf',amber='f7a024',yellow='ffcd35',lemon='fff0a7'
  const copper='cc5e29',orange='fa7329',red='e84a41',berry='b32d44',sand='f4c476',wood='af6633',grape='8058c6'
  function draw(test,s,w=22){
    paths.push([test,'<g opacity=".13">'+e(ink,33,55,w,4)+'</g>'+s])
  }
  // Reusable volumetric forms. The front face is centered on (0,0).
  const drop=p(blue,'M0-15Q-10-3-10 3A10 10 0 0 0 10 3Q10-3 0-15Z')+
    p(sky,'M0-13Q-13 4-4 8Q-7 3 0-13Z')+e(milk,-4,4,2)
  const bolt=p(yellow,'M0-17H11L3-4H13L-7 18-2 3H-12Z')+p(lemon,'M1-15H6L-6 1H-9Z')
  const barrel=(x,y,k,c,d,l)=>at(x,y,k,b(d,-18,-18,36,36)+e(d,0,18,18,6)+p(c,'M-18-18H8V23Q-17 24-18 18Z')+
    e(l,0,-18,18,6)+e(c,0,-18,14,4)+line(l,'M-14-13V14',2.5))
  const tin=barrel(31,34,1,silver,steel,milk)
  const steelLid=e(ink,31,17,13,4.4)+e(milk,31,19,12,3.2)
  draw(/^(?:冷藏)?生乳$|^原奶$/,line(ink,'M13 35V18C13 1 49 1 49 18V35',3.6)+tin+steelLid+
    b(steel,8,29,7,8,2)+b(steel,48,29,7,8,2)+at(33,40,.9,drop))
  draw(/^挤奶(?:机|设备)$/,line(ink,'M21 23Q20 9 36 9Q47 9 47 21M11 50H53',4)+
    barrel(22,35,.63,silver,steel,milk)+b(blue,10,18,24,6,2)+at(22,36,.56,drop)+
    b(teal,38,24,19,14,4)+line(ink,'M44 37V48M51 37V48',3)+
    e(ink,16,52,7)+e(steel,16,52,3)+e(ink,48,52,7)+e(steel,48,52,3))
  draw(/^酸奶杯$/,p(steel,'M10 13H54L48 51Q33 60 16 51Z')+p(snow,'M10 13H46L42 52Q30 57 16 51Z')+
    e(silver,32,13,24,8)+e(steel,32,13,19,6)+e(snow,33,15,16,3)+p(grape,'M13 29Q34 37 51 29L50 39Q34 47 14 39Z'))
  draw(/^奶粉罐$/,barrel(32,33,1,sand,amber,lemon)+b(silver,14,17,36,21)+b(milk,14,17,27,21)+
    e(snow,32,17,18,6)+e(ink,32,17,15,5)+e(steel,33,19,13,3)+at(32,33,.62,drop))
  draw(/输奶软管|给水管|输水管|钢管|包装软管/,p(steel,'M6 29 31 10Q52 0 58 30L38 51Z')+
    p(silver,'M6 29 31 10Q45 4 53 16L26 42Z')+line(milk,'M13 29 36 12',3)+e(snow,23,39,19)+e(navy,23,39,15)+e(steel,29,36,9))
  draw(/^(?:稀|鲜|动物|烘焙用)?奶油$|^乳脂$/,p(navy,'M7 34H57Q54 55 32 56Q11 55 7 34')+
    p(blue,'M7 34H45Q46 55 30 56Q11 54 7 34')+e(sky,32,34,25,8)+e(ink,32,34,22,6)+
    p(sand,'M13 36Q10 29 21 26Q18 21 29 17Q37 13 33 6Q50 12 44 24Q55 29 51 36Q38 45 13 36Z')+
    p('fff3c8','M13 36Q10 29 21 26Q18 20 30 16Q36 14 33 6Q44 13 40 19Q37 25 22 26Q34 27 44 24Q51 35 13 36')+
    line(milk,'M17 32L30 30M25 22Q34 20 36 17',3))
  draw(/^(?:空|印刷)?奶盒$|^牛奶纸盒$/,p(steel,'M14 22 7 9 27 5 35 17 48 11 57 21 50 28 49 51 35 58 14 54Z')+
    p(silver,'M14 22 7 9 27 5 35 17ZM35 28 50 21V51L35 58Z')+p(ink,'M14 22 31 15 50 21 35 30Z')+
    p(snow,'M14 22 35 28V58L14 54ZM35 28 50 21 59 29 43 37Z')+p(blue,'M14 46 35 50V58L14 54Z')+
    p('5594c1','M14 22 35 28 27 37 6 30Z')+line(milk,'M14 22 35 28 50 21'))
  const van=b(ink,4,38,56,11,3)+p(blue,'M39 24H51L60 35V44H39Z')+p(sky,'M43 27H50L56 35H43Z')+
    b(amber,54,39,6,4)+b(salt,3,13,37,31,2)+b(snow,3,12,34,29,2)+b(aqua,3,38,34,5)+
    [14,49].map(x=>e(ink,x,48,8)+e(steel,x,48,4)+e(milk,x,47,2)).join('')
  const flake=n(6,i=>g('rotate('+i*60+')',line(blue,'M0 0V-10M-3-8 0-5 3-8',2.2)))
  draw(/冷链|冷藏车|冷藏运输|低温配送|鲜奶配送|冷藏到店/,van+at(20,25,1,flake),26)
  draw(/冷冻保管|生鲜保管|冷库|低温仓储/,b(navy,9,9,46,48,4)+b(silver,9,6,41,49,4)+b(snow,13,10,32,41,2)+b(blue,40,31,3,11)+at(27,27,1.1,flake))
  // Crops and agricultural inputs.
  const sprig=line(wood,'M23 56 37 9',3)+n(4,i=>at(28+i*2.35,41-i*8,1-i*.05,
    p(amber,'M0 3Q-16 2-12-12Q0-8 0 3')+p(yellow,'M0 3Q1-10 15-9Q13 4 0 3')+
    line(lemon,'M-8-7-5-4M6-3 11-6',2)))+p(yellow,'M35 14Q29 7 41 2Q44 13 35 14')
  draw(/^(小麦|酿造大麦|大麦|高粱|稻谷|麦种)$/,at(-5,8,.86,g('rotate(-19 24 52)',sprig))+at(8,1,1,sprig))
  const corn=b(amber,19,6,26,44,12)+n(6,i=>n(3,j=>b(j===2?yellow:'ffdf53',21+7.5*j,10+5.8*i,6.6,5,2)))+
    p(teal,'M31 59Q12 50 9 20Q22 23 31 41Q37 29 55 23Q50 53 31 59')+
    p(leaf,'M31 59Q17 44 9 20Q30 31 31 52Q41 31 55 23Q45 50 31 59')
  draw(/^玉米(?:粒|种)?$/,g('rotate(23 32 32)',corn))
  const bean=(x,y,s)=>at(x,y,s,e(wood,0,0,10,9)+e(yellow,-1,-2,9,8)+e(lemon,-4,-5,3,2)+line(wood,'M4-1 4 2',2))
  draw(/^(食用|油用)?大豆(?:种子)?$|^黄豆$/,p(teal,'M7 43Q8 8 57 8Q49 44 7 43')+
    p(leaf,'M8 40Q10 14 57 8Q34 36 8 40')+bean(19,33,.91)+bean(32,23,.91)+bean(46,16,.86)+bean(30,47,1)+bean(48,43,.98))
  draw(/牧草|饲草|干草捆/,p(teal,'M4 25 42 16 61 26 58 48 18 55 3 46Z')+p(leaf,'M3 25 18 32 58 23V47L18 55 3 46Z')+
    p(lime,'M3 25 43 16 58 23 18 32Z')+line(teal,'M18 34V53M6 33 14 37M6 40 14 44')+
    line(lemon,'M16 22 30 29V53M31 19 46 25V49',4)+line(lime,'M21 46 55 39M21 36 55 29'))
  const sack=p(wood,'M16 6Q32 11 48 6L42 19Q57 49 50 55Q32 60 12 55Q8 48 21 19Z')+
    p(sand,'M16 6 42 12 39 19Q53 54 39 55H12Q7 45 21 19Z')+b(copper,18,15,27,6,2)+line(lemon,'M18 42 22 29',3)
  draw(/饲料|米糠|麦麸|豆粕|宠物粮/,sack+e(milk,32,37,11)+at(23,27,.34,sprig)+bean(46,53,.58)+bean(55,48,.52))
  draw(/小麦粉|面包用粉|饺子粉|面粉|白砂糖|食盐|原盐/,sack+e(snow,41,49,17,7)+e(milk,41,45,11,7)+b(blue,17,27,27,7,2))
  const greens=at(20,31,1,p(teal,'M0 8Q-20-3-15-19Q-4-17 0-8Q8-19 18-15Q18 2 0 8')+e(leaf,1,-9,11,14)+line(lime,'M1 6 1-15M1-2-8-10M1-4 9-11'))+
    e(red,40,30,13)+e(orange,37,28,9)+p(teal,'M38 22 29 15 40 17 47 10 46 21Z')+
    p(wood,'M5 31 58 34 55 53 11 56Z')+p(sand,'M5 31 42 34 41 54 11 56Z')+line(wood,'M9 42 42 43',3)
  draw(/蔬菜|鲜菜|鲜番茄|加工番茄|配齐的菜品/,greens)
  // Bulk materials and utility networks.
  draw(/^(?:原油|汽油|柴油|车用汽油|车用柴油|航空煤油)$/,barrel(32,32,1.11,ink,'10293f',steel)+
    line(amber,'M12 19Q32 28 52 19M12 44Q32 53 52 44',4)+e(salt,39,11,4,2)+p(yellow,'M32 25Q15 44 32 45Q49 44 32 25'))
  draw(/天然气|燃气$|供热蒸汽|供暖$/,p(orange,'M31 4Q54 20 51 38Q59 32 54 24Q69 48 37 58Q3 59 8 29Q12 34 16 35Q10 22 31 4')+
    p(yellow,'M31 21Q33 34 41 35Q57 46 34 57Q16 56 17 42Q18 32 31 21')+p(lemon,'M29 37Q47 54 32 58Q20 55 29 37'))
  const rock=(x,y,s,c,d,l)=>at(x,y,s,p(d,'M-13-2-6-11 7-10 14 0 7 10-10 9Z')+p(c,'M-13-2 3-2 7 10-10 9Z')+p(l,'M-13-2-6-11 7-10 3-2Z'))
  const ore=(...c)=>rock(32,21,1.18,...c)+rock(18,39,1.06,...c)+rock(46,38,1.06,...c)+rock(32,48,.98,...c)
  draw(/^(原煤|燃煤|洗选煤|煤炭|煤)$/,ore('3c4c60','172938','748599'))
  draw(/^(铁矿石|铁精矿|铜矿石|铜精矿|铝土矿|矿石)$/,ore(copper,'813d2d','ea9a5e'))
  draw(/石灰石|石英砂|陶瓷土|陶土/,ore(silver,steel,snow))
  draw(/^原水$|矿泉水原水|自来水|生活用水|绿化用水|清扫用水|清水/,e(sky,32,51,23,5)+e(milk,32,50,17,3)+at(32,29,1.65,drop))
  draw(/^(?:.*用电|上网电量|供电|风电|电力|电网|楼内配电|车辆充电|车辆补电)$/,
    line(ink,'M10 55 21 8 32 55M13 43 26 27 17 18M29 43 17 27 25 18M6 17H36M4 29H37',3.4)+
    line(blue,'M7 18V22M34 18V22M5 30V34M36 30V34',3.6)+at(43,34,1.42,bolt))
  const coil=(c,d,l)=>p(d,'M8 39V27L27 10Q52 2 58 30L56 38 36 53Z')+
    p(c,'M8 28 27 10Q46 4 54 20L34 36Z')+p(l,'M15 22 32 9Q40 9 45 12L24 29Z')+
    e(l,23,37,19,19)+e(c,23,37,16)+e(d,23,37,11)+e(ink,23,37,8)+e(l,25,39,4)+p(c,'M36 54H57V58H22Z')
  draw(/钢板|钢材|钢卷|钢片|电工钢|齿轮钢|模具钢|^钢坯$|^废钢$|钢轨/,coil(steel,navy,silver))
  draw(/塑料膜|大棚膜|包装膜|保鲜膜|薄膜卷|包装薄膜/,coil(sky,blue,milk))
  draw(/铜线|绕组线|电缆|电线|信号线|光纤|光缆/,coil('ed7936','a6401c',sand))
  const ingot=(x,y,c,d,l)=>at(x,y,1,p(c,'M0 13 30 0 45 2 48 11 18 25 0 23Z')+p(l,'M0 13 30 0 45 2 16 15Z')+p(d,'M16 15 45 2 48 11 18 25Z'))
  draw(/铝合金|铝板|铝材|型材|边框|铝箔/,ingot(10,32,silver,steel,snow)+ingot(4,20,silver,navy,milk)+ingot(9,8,silver,steel,snow))
  draw(/铜材|精炼铜|铜杆|铜管/,ingot(10,32,orange,wood,sand)+ingot(4,20,orange,copper,lemon)+ingot(9,8,orange,wood,sand))
  draw(/树脂|塑料粒|聚酯|聚乙烯|聚丙烯|聚醚原料|再生瓶片/,n(4,i=>n(i+2,j=>at(32+(j-(1+i)/2)*10,15+11*i,.9,
    b([blue,teal,grape,navy][i],-5,-4,10,9,2)+e([sky,lime,'c79bf8',aqua][i],0,-4,5,3)+line(snow,'M-3-1V2',1.4)))))
  // Distinguish products of the same plant in the line selector.
  draw(/生蚝|牡蛎/,p(ink,'M8 30Q7 18 17 17L29 6Q42 1 51 12L57 28Q62 45 44 53Q18 63 9 44Z')+
    p(silver,'M10 28L18 18L30 8Q43 4 51 15L55 28Q55 43 42 50Q19 58 11 43Z')+
    p(milk,'M15 29Q29 7 43 16C63 34 37 54 20 46Q11 39 15 29Z')+e(sand,32,33,13,11)+e(wood,37,32,6,6)+e(lemon,28,30,7,5))
  draw(/草鱼|活鱼/,p(teal,'M39 32 59 17 55 33 59 47Z')+p(leaf,'M21 20 37 9 39 24Z')+e(teal,26,32,23,14)+
    p(sky,'M4 34Q23 52 48 32Q34 58 9 41Z')+e(milk,12,30,4)+e(ink,12,30,2.5)+line(lime,'M20 23Q27 31 20 39M30 27L38 32L30 36'))
  draw(/金属框墨镜|太阳镜|眼镜$/,line(ink,'M6 24L20 9M58 24L44 9M24 29Q32 24 39 29',4)+
    n(2,i=>at(i?46:17,32,1,e(yellow,0,0,15,13)+e(ink,0,0,12,10)+line(sky,'M-5 -5L2 3',3))))
  draw(/牛仔裤|成品长裤/,p(navy,'M13 5H51L57 56 37 59 31 23 26 59 6 56Z')+p(blue,'M15 10H47L51 54 40 55 32 18H28L22 55 10 54Z')+
    line(sand,'M13 12H50M14 21Q24 21 24 12M39 12Q40 21 50 21M9 51L22 53M40 53L52 51',2)+e(yellow,31,9,2.5))
  draw(/棉衬衫|制服衬衫|成衣$/,p(blue,'M20 6L7 12 2 50 13 51 18 25V58H46V25L51 51 62 49 56 12 42 6Z')+
    p(sky,'M20 6H42L45 57H19Z')+p(milk,'M21 5H42L41 21 31 13 22 22Z')+line(navy,'M31 14V55M36 25H42')+n(4,i=>e(milk,32,23+i*8,1.5)))
  draw(/汽车驱动电机|轮毂电机/,b(steel,15,22,40,27,4)+b(orange,23,10,26,12,3)+b(ink,43,18,16,35,4)+
    e(ink,21,34,17,20)+e(silver,21,34,14,17)+n(8,i=>g('rotate('+i*45+' 21 34)',b(copper,19,20,5,8,2)))+
    e(navy,21,34,7,8)+b(snow,4,30,18,7,3)+line(orange,'M51 13V6H43',4))
  draw(/存储芯片|内存颗粒|闪存颗粒/,b(teal,3,12,58,38,3)+b(leaf,4,13,56,33,2)+n(4,i=>b(ink,7+i*13,18,11,21,1.5)+b(steel,9+i*13,20,7,2))+
    n(12,i=>b(yellow,6+i*4.4,43,3,9,.4))+b(ink,28,48,4,5))
  draw(/手机电池|替换电池/,b(ink,30,3,13,12)+b(amber,33,3,6,12)+b(steel,14,10,38,48,4)+b(ink,11,9,38,46,4)+
    b(leaf,14,13,32,29,2)+at(31,27,.67,bolt)+line(silver,'M16 46H44M16 50H31',2))
  // Mechanical systems, controls and electronics.
  const motor=b(ink,12,46,43,8)+b(blue,14,16,43,31,5)+b(navy,49,16,9,32,4)+b(sky,23,11,22,9,2)+
    n(4,i=>b(i?navy:sky,24,21+6*i,26,3))+e(steel,18,33,15,17)+e(silver,16,32,14,16)+e(navy,16,32,10,12)+b(steel,3,28,15,9,4)+b(snow,5,28,11,3)
  draw(/电机$|电动机$|压缩机$|发电机$|减速器$/,motor)
  draw(/泵$/,b(ink,10,48,44,6)+b(aqua,31,9,13,34)+b(teal,26,7,23,6)+b(blue,29,23,30,22,4)+
    n(3,i=>b(navy,44+i*5,24,2,20))+e(teal,26,35,18)+e(aqua,23,34,17)+e(ink,20,34,10)+e(silver,18,34,8)+e(navy,17,34,5))
  draw(/轴承$|密封件$|制动盘$/,e(navy,34,34,25)+e(steel,31,30,25)+e(ink,31,30,21)+
    n(10,i=>g('rotate('+36*i+' 31 30)',e(silver,31,13,4)+e(milk,30,12,1.7)))+e(salt,31,30,13)+e(ink,31,30,9)+e(snow,31,30,6))
  const board=b(teal,6,10,52,46,4)+b('22a981',6,7,52,45,4)+n(6,i=>b(yellow,11+5*i,47,3,7))
  draw(/电路板$|主板$|基板$|覆铜板$/,board+line(lime,'M11 33H20V17H45M15 42H40V34H47M13 13V27')+
    b(ink,17,17,20,20,2)+b(steel,20,20,14,14)+n(3,i=>b(ink,42,13+8*i,10,5))+e(snow,49,43,3))
  draw(/芯片$|处理器$|移动内存|内存颗粒|闪存颗粒/,n(4,i=>g('rotate('+90*i+' 32 32)',n(5,j=>b(amber,16+7*j,5,4,12))))+
    b(ink,12,12,40,40,5)+b(navy,16,15,31,32,4)+b(blue,20,19,24,24,3)+p(sky,'M20 36V19H43Z')+b('aeeaff',26,25,12,12)+e(milk,17,46,2))
  draw(/传感器$|温度探头|热敏电阻/,b(ink,7,39,50,13,3)+b(aqua,7,33,50,13,3)+e(navy,32,31,10)+e(sky,32,30,6)+
    line(blue,'M19 23Q32 10 45 23M11 16Q32-5 53 16',4)+e(milk,30,28,2)+e(yellow,13,39,2))
  draw(/控制器$|工控系统|数控系统|配电箱/,b(ink,9,14,49,40,4)+b(steel,5,10,49,42,4)+b(silver,5,10,47,38,4)+b(navy,10,15,29,22,2)+
    line(sky,'M13 27H18L22 21 26 31 30 24H35',2.2)+e(red,45,21,4)+e(leaf,45,32,4)+n(6,i=>b(ink,11+i*6,41,4,4)))
  draw(/电池(?:包|组)?$|锂电池$/,b(ink,18,6,8,8)+b(red,39,6,8,8)+b(ink,9,12,49,43,4)+b(teal,9,13,42,40,3)+b(lime,8,12,45,9,3)+
    b(sky,13,25,3,23)+at(33,36,.86,bolt))
  draw(/硅片$|^晶圆$|电子级硅料/,e(navy,32,35,27,22)+e(grape,32,31,27,22)+p(blue,'M8 21Q22 4 44 12L22 51Q3 44 5 29Z')+
    line('9eddf9','M15 15V47M25 10V52M36 10V52M47 13V48M8 21H56M6 31H58M9 41H55',1.8)+p(sky,'M16 17H24V23H16ZM37 32H46V40H37Z'))
  const screen=b(ink,27,39,11,13)+b(steel,15,51,34,5,2)+b(ink,4,10,56,36,4)+b(blue,8,14,48,27,2)+p(sky,'M8 14H41L19 41H8Z')
  draw(/屏幕|显示屏|电视机|电视面板|开发电脑|办公电脑|笔记本电脑|工作站/,screen)
  draw(/软件$|系统$|预装授权|自助点单|交易终端|芯片版图|芯片设计|^设计图$/,screen+b(navy,12,19,40,18,2)+line(milk,'M24 24 18 28 24 32M40 24 46 28 40 32M34 22 30 34',2.6))
  draw(/服务器|数据|算力|计算资源|测试环境|网络连接|网络专线|移动联网|通话上网/,n(3,i=>at(9,9+i*16,1,
    b(ink,0,0,46,15,3)+b(blue,0,0,41,12,2)+line(sky,'M6 5H22M6 9H22',1.7)+e(lime,34,6,2.5))))
  // Delivery, settlement and documents.
  const parcel=p(wood,'M5 20 31 8 59 17 57 46 32 58 6 49Z')+p('dc964a','M5 20 32 29V58L6 49Z')+p(sand,'M5 20 31 8 59 17 32 29Z')+
    p(lemon,'M15 15 22 12 48 22V32L42 35V25Z')+p(milk,'M11 29 25 33V43L11 39Z')+line(ink,'M15 33 15 37M19 34 19 38M22 35 22 39',1.6)
  draw(/纸箱|纸盒|包裹|快递|寄递|水果箱|茶盒|饮料外箱|分批供货|分销/,parcel)
  draw(/短途运输|送货运力|陆运到店|成衣外运|联运交付/,van+at(8,14,.37,parcel))
  draw(/结算|支付|收款|款$|费$|贷款|到账记录|付款回单|还本付息/,b(navy,4,10,47,32,5)+b(blue,4,10,47,27,5)+b(ink,4,16,47,7)+b(sky,11,28,18,4,2)+e(amber,44,43,16)+
    e(yellow,42,40,15)+e(amber,42,40,10)+line(milk,'M36 40 40 44 48 35',3.4))
  draw(/纸张|原纸$|书写纸$|箱板纸$|印刷纸$|书页|书稿|定稿|剧本|报告|单据|资料|订单|记录|协作安排|协商建议|居民意见|议事安排/,p(navy,'M11 12 53 8V53L11 59Z')+p(silver,'M7 10 50 6V49L7 55Z')+
    p(milk,'M12 5H39L50 17V49H12Z')+p(sky,'M39 5V17H50Z')+line(blue,'M18 20H34M18 27H43M18 34H43M18 41H32',3))
  draw(/书$|图书借阅|课本|小学课程/,p(navy,'M4 16 31 9 60 15V53L32 57 4 53Z')+p(snow,'M6 10Q19 6 32 15Q44 6 58 10V47Q45 43 32 52Q19 43 6 47Z')+
    line(salt,'M32 15V52M12 19 25 22M12 26 25 29M12 33 23 36M51 18 39 21M51 25 39 28M51 32 39 35'))
  return function industryIcon(label,size=36){
    if(typeof label!=='string')return ''
    const name=label.trim()
    const item=paths.find(([test])=>test.test(name))
    if(!item)return ''
    const s=Number.isFinite(+size)&&+size>0?+size:36
    return '<svg xmlns="http://www.w3.org/2000/svg" class="industryIcon" aria-hidden="true" focusable="false" width="'+s+'" height="'+s+'" viewBox="0 0 64 64">'+item[1]+'</svg>'
  }
})()
