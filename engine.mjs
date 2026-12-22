import {check,value,csv,rng,localModel} from './util.mjs'
export const meta={"name":"DecisionLens","port":4320,"persist":true,"assets":[]}
export const sigmoid=s=>1/(1+Math.exp(-s))
export function run(d){
 const all=csv(d.csv),features=String(d.features||'').split(',').map(s=>s.trim()),label=d.target
 check(features.length<=15&&features.every(Boolean)&&features.length===new Set(features).size&&!features.includes(label),'Choose up to 15 distinct features excluding the label')
 check(all.length>=10&&all.length*features.length<=150000,'Use 10+ rows and up to 150,000 feature values')
 const rows=all.map(x=>{
  check(['0','1'].includes(x[label]),'Target must contain 0 and 1')
  return {y:+x[label],x:features.map(k=>value(x[k],-1e9,1e9,k))}
 })
 const random=rng(376)
 for(let i=rows.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}
 const train=[],hold=[]
 for(const y of [0,1]){
  const group=rows.filter(r=>r.y===y)
  check(group.length>=2,'Need at least two rows in each class')
  const cut=Math.max(1,Math.floor(group.length/5))
  hold.push(...group.slice(0,cut));train.push(...group.slice(cut))
 }
 const info=features.map((name,j)=>{
  const v=train.map(r=>r.x[j]),mean=v.reduce((a,b)=>a+b)/v.length
  const sd=Math.sqrt(v.reduce((s,x)=>s+(x-mean)**2,0)/v.length)
  check(sd>1e-9,'No training variation in '+name)
  return {name,mean,sd,min:Math.min(...v),max:Math.max(...v)}
 })
 for(const r of rows)r.z=[1,...r.x.map((x,i)=>(x-info[i].mean)/info[i].sd)]
 const w=new Array(features.length+1).fill(0)
 const predict=r=>sigmoid(w.reduce((s,b,j)=>s+b*r.z[j],0))
 for(let t=0;t<240;t++){
  const g=w.map(()=>0)
  for(const r of train){
   const residual=predict(r)-r.y
   for(let j=0;j<w.length;j++)g[j]+=residual*r.z[j]
  }
  for(let j=0;j<w.length;j++)w[j]-=0.2*(g[j]/train.length+(j?0.02*w[j]:0))
 }
 const correct=hold.filter(r=>Number(predict(r)>=.5)===r.y).length
 return {title:label+' / '+all.length+' rows',info,w,train:train.length,hold:hold.length,accuracy:correct/hold.length,examples:hold.slice(0,20).map(r=>({x:r.x,y:r.y,p:predict(r)}))}
}
