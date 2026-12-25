// Miniatures use plain fills, so any number of the same SVG can share a page.
function productArt(id, size=52) {
  const px=Number.isFinite(+size) && +size>0 ? +size : 52
  const p=(fill,d)=>'<path fill="#'+fill+'" d="'+d+'"/>'
  const e=(fill,x,y,rx,ry=rx)=>'<ellipse fill="#'+fill+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"/>'
  const g=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>'
  const ice='fffef1',navy='1e3851',sky='78daf6',blue='2172cf',gold='ffbb39',green='268e7b'
  let art='', width=26, contact=69
  switch(id){
    case 'milk':
      art=p('86a6bf','M14 21 32 15 65 21 65 63 48 73 14 65Z')
        +p(ice,'M15 22 48 28 48 72 15 64Z')
        +p('c1d9e5','M48 28 64 21 64 63 48 72Z')
        +p(blue,'M15 51Q23 48 31 54T48 56V72L15 64Z')
        +p('1550a1','M48 56Q59 57 64 48V63L48 72Z')
        +p('378be7','M15 59 48 66V72L15 64Z')
        +p('8fc9f7','M15 22 23 8 56 13 48 28Z')
        +p('388be3','M15 22 24 10 55 15 48 28Z')
        +p('114c99','M48 28 56 13 64 21Z')
        +p('9dd9ff','M51 25 56 18 61 21Z')
        +p('1a62bb','M23 4 56 9V15L23 10Z')
        +p('2065b9','M31 29C27 34 23 37 23 42A8 8 0 0 0 39 44Q39 39 31 29Z')
        +p('58c3f8','M26 39Q24 46 31 47C26 49 22 43 26 39Z')
        +p('cae1f2','M30 14H42V18Q40 23 33 21L30 19Z')
        +e(ice,36,15.5,6.5,3.5)
        +p('87a6be','M52 34 61 30V32L52 36ZM52 39 61 35V37L52 41ZM52 44 59 41V43L52 46Z')
      break
    case 'phone':
      width=22;contact=71
      art=p('45617f','M26 5 58 10Q68 11 66 20L57 67Q56 75 47 74L17 67Q10 66 12 57L20 11Q21 5 26 5')
        +p('7397b3','M62 14 66 16 57 68 52 71Z')
        +p(navy,'M26 4 57 9Q64 10 63 17L54 64Q53 71 46 70L17 64Q11 63 12 57L20 10Q21 4 26 4Z')
        +p('518aef','M26 8 56 13Q60 13 59 18L51 62Q50 67 46 66L18 61Q15 61 16 56L24 12Q24 8 26 8Z')
        +p(sky,'M20 34Q35 18 58 26L51 62Q50 67 46 66L18 61Q15 61 16 56Z')
        +p('2dbbc3','M16 56Q28 28 57 31L51 62Q50 67 46 66L18 61Q15 61 16 56')
        +p('186fc3','M19 61Q29 41 56 38L51 62Q50 67 46 66Z')
        +p('254ba0','M27 62Q36 51 54 48L51 62Q50 67 46 66Z')
        +p(navy,'M33 9 49 11 47 15 35 13Z')
        +p(ice,'M28 59 39 61 39 62.5 28 60.5Z')
        +p('aac2da','M63 25 65 25 63 36 61 36Z')
      break
    case 'shirt':
      art=p('b84d23','M7 34 19 17 32 10 51 10 66 18 76 35 72 40 60 46 58 43 57 67 51 71 21 65 20 41 16 43 6 37Z')
        +p('ef6f22','M5 34 18 16 31 9 50 9 64 17 74 33 61 41 56 35 54 67 19 62 20 37 17 40Z')
        +p('ff9c35','M5 34 18 16 31 9 50 9 63 17 69 27 56 35 52 62 21 57 20 37 17 40Z')
        +p('ffbc54','M18 16 30 10 36 21 20 37Z')
        +p('f17c25','M62 17 56 35 49 48 55 20Z')
        +p('f27023','M28 9Q38 30 52 10L49 9Z')
        +p('ffe0a7','M29 9Q38 27 51 10L48 9Z')
        +p('be4b24','M32 9Q39 20 48 9Q42 6 32 9')
        +p('f07521','M40 30 51 31 50 39 45 42 39 38Z')
        +p('ffce70','M40 29 51 30 51 33 40 32Z')
        +p('ffe3ac','M6 32 18 38 17 40 5 34ZM60 39 73 31 74 33 61 41ZM20 57 54 62 54 64 20 59Z')
      break
    case 'car':{
      width=30;contact=65
      const tire=(x,y)=>g('translate('+x+' '+y+')',e(navy,-2,0,8,10)+e('2c4559',0,0,7,10)+e('bdd8e2',0,0,4.4,6.3)+e('52738c',0,0,2,3))
      art=e(navy,16,53,7,10)
        +p('842932','M5 39 13 29 57 23 75 29V51L35 69 5 61Z')
        +p('dc3c32','M5 39 22 30 34 17 54 13 68 17 75 28 75 47 35 65 5 58Z')
        +p('ff7851','M5 39 22 30 34 17 54 13 68 17 53 21 39 35 34 46Z')
        +p('ff573d','M5 39 23 30 47 36 34 46Z')
        +p(navy,'M23 30 34 18 53 21 44 35Z')
        +p('71bfdd','M26 29 35 20 49 22 43 32Z')
        +p('d2f0f2','M35 20 42 21 32 30 26 29Z')
        +p(navy,'M47 35 55 22 67 19 72 27Z')
        +p('6bbde3','M51 32 56 23 59 22 61 29ZM62 22 66 21 70 26 63 28Z')
        +p('f55942','M36 46 74 31 74 36 36 51Z')
        +p('fff0bf','M6 43 14 45V50L6 48ZM25 47 34 48V54L25 52Z')
        +p(navy,'M15 50 24 52 23 56 15 54ZM5 55 34 62V66L5 59Z')
        +p(ice,'M14 56 25 58 25 61 14 59Z')
        +p('752a34','M55 36 60 34V36L55 38Z')
        +tire(42,58)+tire(67,46)
      break
    }
    case 'book':{
      width=30;contact=68
      function volume(x,y,c,shade){
        return g('translate('+x+' '+y+')',p(shade,'M6 14 33 1 72 12V25L45 39 6 27Z')
          +p(c,'M6 14 33 1 72 12 45 26Z')
          +p('eed8a9','M9 17 44 27 44 36 9 25Z')
          +p(ice,'M9 17 44 27V32L9 22Z')
          +p('fff2c9','M45 27 69 15V23L45 36Z')
          +p('f6d16f','M11 12 50 23 48 24 9 13Z')
          +p(c,'M8 24 45 35V38L8 27Z'))
      }
      art=volume(-2,33,blue,'153569')+volume(1,20,green,'15624d')+volume(-1,6,'ec503f','b53135')
        +p('ffb350','M30 14 50 19 44 22 24 17Z')
        +p('ef5542','M18 44 25 46 25 56 21 52 18 54Z')
      break
    }
    case 'rice':{
      contact=69;width=23
      art=e('15598b',40,65,17,6)+e('dde8ea',40,63,16,5)
        +p('15659d','M6 35Q10 66 40 67Q70 66 74 35Z')
        +p('248ac0','M6 35Q10 64 39 65Q55 64 62 35Z')
        +e('dde8ea',40,35,34.5,13)
        +e('a6c8d6',40,35,31,10)
        +p('d27833','M46 33 60 4 65 6 48 34ZM51 34 72 9 76 12 53 35Z')
        +p('dec9a4','M11 34Q10 24 21 22Q27 12 38 15Q49 12 54 19Q64 18 68 30L66 34Z')
      for(const [x,y,r] of [[22,30,10],[33,25,12],[43,25,11],[55,29,11],[62,35,7],[20,35,9],[33,35,11],[47,35,11],[56,35,9]])art+=e(ice,x,y,r,r*.768)
      art+=p('e2d6b5','M22 33 28 32 28 34 23 35ZM35 23 39 21 40 23 36 25ZM49 30 54 32 53 34 48 32ZM36 38 41 36 42 38 37 40Z')
        +p('9ceadc','M11 46Q38 61 70 46L68 50Q39 64 13 50Z')
      break
    }
    case 'home':
      width=29
      art=p('b37849','M12 34 40 14 69 35V60L40 72 12 62Z')
        +p('ffe5ac','M12 33 28 13 43 35V71L12 61Z')
        +p('f5bb72','M43 34 69 28V60L43 71Z')
        +p('a32b31','M4 35 26 7 54 4 76 30 44 41 26 17 8 41Z')
        +p('f35538','M26 7 54 4 76 30 45 37Z')
        +p('ff8963','M4 35 26 7 45 37 42 38 26 14 9 38Z')
        +p('b5372d','M52 17V7L60 6V22Z')
        +p('fd9460','M46 8 52 7V17L46 12Z')
        +p('96442e','M46 8 54 6 60 6 52 9Z')
        +p(green,'M23 42 34 45 34 68 23 64Z')
        +e(gold,31,54,1.6)+e('b56032',27,32,5)+e(sky,27,32,3.4)
        +p(ice,'M48 43 65 37V52L48 58Z')+p('408ca8','M50 44 55 42V54L50 56ZM57 41 63 39V50L57 53Z')
        +e('3b9760',13,57,8,10)+e('8ac64c',9,57,5,6)+e('358e59',67,57,8,10)+e('8ac64c',63,58,5,6)
      break
    case 'power':
      width=15;contact=72
      art=p('df8a1e','M27 54Q27 49 21 43A24 24 0 1 1 59 43Q53 49 53 54Z')
        +p('ffc43d','M27 54Q27 49 21 43A24 24 0 0 1 39 5C63 9 64 31 53 41L46 54Z')
        +e('ffdb55',36,28,18,20)
        +p('fff4ab','M21 27Q20 13 35 11L32 15Q26 17 25 26Z')
        +p(navy,'M27 52H53V62L45 71H35L27 62Z')
        +p('617a90','M27 52H53V62L48 66H32L27 62Z')
        +p('abcbd2','M27 54H53V57H27ZM28 60H52V63H28Z')
        +p('ee621b','M48 9 27 33H38L33 51 55 24H43Z')
        +p('ff8340','M48 9 27 33H32L42 25Z')
      break
    case 'cross':{
      width=29;contact=66
      const pad=p('b27a30','M0 0 4 2V8L0 6Z')+p('de932f','M4 2 14 -3V3L4 8Z')+p('ffd977','M0 0 10 -5 14 -3 4 2Z')
      for(let i=0;i<5;i++)for(const left of [true,false]){
        const pins=g('translate('+(3+i*6.5)+' '+(45+i*3.5)+')',pad)
          +g('translate('+(3+i*6.5)+' '+(25-i*3.5)+')',p('b27a30','M0 0 10 5V12L0 7Z')+p('ffd977','M0 0 4 -2 14 3 10 5Z'))
        art+=left?pins:g('translate(80 0) scale(-1 1)',pins)
      }
      art+=p('162d47','M8 32 40 15 72 32V47L40 65 8 47Z')
        +p('3c5272','M8 32 40 15 72 32 40 50Z')
        +p('1d6d79','M8 33 40 51V64L8 46Z')
        +p('eda934','M19 31 40 20 61 31V35L40 46 19 35Z')
        +p('ffde82','M19 31 40 20 61 31 40 42Z')
        +p('4587c4','M26 30 40 23 54 30 40 38Z')
        +p('80dfe0','M26 30 40 23 46 26 32 33Z')
      break
    }
    case 'trade':{
      width=31;contact=65
      art=p('4199b4','M4 60 39 53 77 56 55 70 22 72Z')
        +p(navy,'M4 42 63 30 76 40 67 58 24 68 10 61Z')
        +p('4189a7','M4 42 63 30 76 40 26 53Z')
        +p('2877b1','M4 42 26 53 24 68 10 61Z')
        +p('e9553d','M8 55 25 62 70 53 67 59 24 69 10 62Z')
        +p(ice,'M9 15 26 12 36 17 35 38 20 41 9 35Z')
        +p('a4c8ce','M20 20 36 17 35 38 20 41Z')
        +p(blue,'M7 14 25 10 38 16 20 20Z')
        +p(navy,'M10 19 19 23V27L10 23ZM21 23 34 20V24L21 27Z')
        +p('e45230','M14 14V6L21 5V13Z')
      for(const [x,y,c,k] of [[32,31,'ffc345','b96b29'],[47,28,'1c9d8b','146b65'],[60,32,'f6ac37','c86e25'],[40,17,'e95938','a43828'],[24,34,'368cd3','2365ad']]){
        art+=g('translate('+x+' '+y+')',p(c,'M0 2 10 0 15 3V14L5 16 0 13Z')+p(k,'M0 2 5 5V16L0 13Z')+p('ffe6b9','M0 2 10 0 15 3 5 5Z'))
      }
      art+=p('ffefd9','M27 51 76 39 75 42 26 54Z')
      break
    }
    default:return ''
  }
  let shadow=''
  for(let i=0;i<4;i++)shadow+='<ellipse fill="#183e4a" opacity=".065" cx="40" cy="'+contact+'" rx="'+(width-2*i)+'" ry="'+(5.5-i)+'"/>'
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="'+px+'" height="'+px+'" aria-hidden="true" focusable="false">'+shadow+art+'</svg>'
}

// When a producer makes several goods, show the actual product on its card.
function itemArt(id,size){
  const item=libraryByRoute.get(id)
  if(!item?.model)return productArt(id,size)
  const lot=cityPlan.center(id)
  const image=miniatures[lot?siteKey(lot):item.model]
  const goods=retailIcon(id,size)||(/^(gb1819|gb3812|gb3841|gb3973)(-\d+)?$/.test(id)&&industryIcon(item.name,size))
  if(goods)return goods
  if(!image)return icon('branch',size*.55)
  return '<img class="libArt" width="'+size+'" height="'+size+'" src="'+image+'" loading="lazy" alt="">'
}
