// Screen coordinates in CSS pixels. Inputs and outputs use full sizes and
// centres. Never move the projected sites, only their labels.
function arrangeCallouts(items,rect,obstacles=[]){
  const labels=new Map(),lines=[],blocks=[]
  const width=rect.right-rect.left,height=rect.bottom-rect.top
  // Bound the work even if the caller projects a fully expanded network.
  // Stable priority ties follow the original route order.
  const sites=items.filter(a=>a.w>0&&a.h>0&&a.w<=width&&a.h<=height&&
    a.x>=rect.left-a.w&&a.x<=rect.right+a.w&&a.y>=rect.top-a.h*2&&a.y<=rect.bottom+a.h*2)
    .sort((a,b)=>(b.priority||0)-(a.priority||0)).slice(0,40)
  function reserve(x,y,u,v){
    blocks.push({left:x-u,right:x+u,top:y-v,bottom:y+v})
  }
  // Sites less than two pixels apart share one dot for placement. This keeps
  // the individual labels stable as a tightly packed block comes into view.
  const dots=[]
  for(const [i,a] of sites.entries()){
    const dot=dots.find(p=>Math.abs(a.x-p.x)<=2&&Math.abs(a.y-p.y)<=2)
    if(dot)sites[i]={...a,x:dot.x,y:dot.y}
    else{dots.push(a);reserve(a.x,a.y,8,8)}
  }
  for(const b of obstacles)reserve(b.x,b.y,b.w/2+4,b.h/2+4)

  // A leader ends at the midpoint of the facing edge. Test both screen axes
  // and the normal to the line to detect a segment passing under a label.
  function covers(x,y,u,v,a,b,dx,dy){
    return Math.abs(x-a-dx/2)<u+Math.abs(dx)/2 &&
      Math.abs(y-b-dy/2)<v+Math.abs(dy)/2 &&
      Math.abs((x-a)*dy-(y-b)*dx)<u*Math.abs(dy)+v*Math.abs(dx)
  }
  for(const a of sites){
    const {w,h}=a,u=w/2,v=h/2
    const left=rect.left+u,right=rect.right-u,top=rect.top+v,bottom=rect.bottom-v
    const reach=Math.max(w*2.5,h*8)
    let best=null,cost=Infinity
    function consider(x,y){
      const sx=x-a.x,sy=y-a.y,side=Math.abs(sx)>=u
      const dx=side?sx-Math.sign(sx)*u:sx,dy=side?sy:sy-Math.sign(sy)*v
      const distance=Math.sqrt(dx*dx+dy*dy)
      if(distance>reach)return
      // Prefer two short columns flanking a cluster. Bucket the cost so small
      // camera movements don't flip otherwise equivalent left/right choices.
      let score=Math.round(distance/4)*4+(side?0:20)
      if(score>=cost)return
      for(const b of obstacles){
        if((Math.abs(a.x-b.x)>b.w/2||Math.abs(a.y-b.y)>b.h/2)&&
          covers(b.x,b.y,b.w/2,b.h/2,a.x,a.y,dx,dy))score+=90
      }
      if(score>=cost)return
      for(const l of lines){
        const p=l.box
        if(covers(p.x,p.y,p.w/2-1,p.h/2-1,a.x,a.y,dx,dy)||
          covers(x,y,u-1,v-1,l.x,l.y,l.dx,l.dy))score+=90
        // Proper crossings only. Ignore the first few pixels inside each dot.
        const ax=l.x-a.x,ay=l.y-a.y,det=dx*l.dy-dy*l.dx
        if(det){
          const t=(ax*l.dy-ay*l.dx)/det,s=(ax*dy-ay*dx)/det
          if(t<1&&s<1&&t*distance>4&&s*l.length>4)score+=45
        }
        if(score>=cost)return
      }
      cost=score
      best={box:{x,y,w,h},x:a.x,y:a.y,dx,dy,length:distance}
    }

    // At a fixed x, the occupied y intervals are already in order. Inspect
    // the closest point in each free interval, including the screen edges.
    blocks.sort((p,q)=>p.top-q.top)
    const seen=new Set()
    function column(cx){
      const x=Math.max(left,Math.min(right,cx))
      if(seen.has(x)||Math.abs(x-a.x)>u+Math.min(reach,cost+2))return
      seen.add(x)
      let start=top
      for(const b of blocks){
        if(x+u<=b.left+1e-6||x-u>=b.right-1e-6||b.bottom+v<=start)continue
        const end=Math.min(bottom,b.top-v)
        if(start<=end)consider(x,Math.max(start,Math.min(a.y,end)))
        start=b.bottom+v
        if(start>bottom)return
      }
      consider(x,Math.max(start,Math.min(a.y,bottom)))
    }
    column(a.x+u+8)
    if(cost>8)column(a.x-u-8)
    if(cost>8){
      column(a.x)
      for(const b of blocks){
        column(b.right+u)
        column(b.left-u)
      }
    }
    if(!best)continue
    labels.set(a.id,best.box)
    lines.push(best)
    reserve(best.box.x,best.box.y,u+4,v+4)
  }
  return labels
}
