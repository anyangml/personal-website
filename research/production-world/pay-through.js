// A teaching counterfactual under the *competitive* Chinese IO table.
// Purchases include imports. At every tier we apply the same product-group
// recipe, even to imports. This cannot identify where value actually accrues
// geographically, or how much profit a specific company kept.
//
// Basket entries are producer-price demands, with any retail/wholesale
// services entered separately at their margin. No retail turnover here.
const payThrough=(()=>{
  const {matrix,total}=payIO,n=total.length
  const vector=()=>new Float64Array(n)
  const add=(out,column,scale)=>{
    for(let i=0;i<n;i++)out[i]+=scale*column[i]
  }
  // Store columns so that the supplier vector of buyer j is A[j].
  // Block iteration: (I+A)(I+A²)(I+A⁴)… includes successive tiers once.
  // Validate that all remaining purchases converge to zero in the 1-norm.
  const steps=[],basis=new Map()
  function prepare(){
    let a=total.map((v,j)=>Float64Array.from({length:n},(_,i)=>matrix[i][j]/v))
    for(let k=0;k<16;k++){
      const bound=Math.max(...a.map(col=>col.reduce((s,x)=>s+Math.abs(x),0)))
      if(bound<1e-13)return
      if(!(bound<1))throw new Error('Non-contracting IO requirements')
      steps.push(a)
      a=a.map(col=>{
        const next=vector()
        for(let j=0;j<n;j++)if(col[j])add(next,a[j],col[j])
        return next
      })
    }
    throw new Error('IO requirements failed to converge')
  }
  function requirements(index){
    if(basis.has(index))return basis.get(index)
    if(!steps.length)prepare()
    let x=vector()
    x[index]=1
    for(const a of steps){
      const next=x.slice()
      for(let j=0;j<n;j++)if(x[j])add(next,a[j],x[j])
      x=next
    }
    basis.set(index,x)
    return x
  }
  return basket=>{
    const gross=vector(),totals=[0,0,0,0]
    for(const {index,amount} of basket){
      if(!Number.isInteger(index)||index<0||index>=n||!Number.isFinite(amount))throw new RangeError('Invalid IO basket entry')
      if(amount)add(gross,requirements(index),amount)
    }
    const sectors=[]
    for(let index=0;index<n;index++){
      if(gross[index]===0)continue
      const scale=gross[index]/total[index]
      const parts=totals.map((_,j)=>matrix[n+j][index]*scale)
      let sum=0
      for(let j=0;j<4;j++){totals[j]+=parts[j];sum+=parts[j]}
      sectors.push({index,parts,sum})
    }
    sectors.sort((a,b)=>b.sum-a.sum||a.index-b.index)
    return {totals,sectors}
  }
})()
