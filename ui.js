'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pct=n=>(100*n).toFixed(1)+'%'
function table(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function stats(pairs){return '<div class="stats">'+pairs.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function bar(label,v,note){return '<div class="bar"><span>'+esc(label)+'</span><meter min="0" max="1" value="'+Math.max(0,Math.min(1,Number(v)||0))+'"></meter><b>'+esc(note)+'</b></div>'}
function download(name,data,mime='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:mime}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const err=e=>{$('#error').textContent=e?.message||String(e);$('#error').scrollIntoView({block:'nearest'})}
async function api(data,path='run',method='POST'){
 const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Request failed')
 return body
}
let result
function show(body){
 result=body;$('#error').textContent='';$('#export').hidden=false
 $('#output').innerHTML='';render(body)
 $('#output').classList.remove('reveal');void $('#output').offsetWidth;$('#output').classList.add('reveal')
}
async function submit(data){
 if(document.body.classList.contains('busy'))return
 $('#error').textContent='';document.body.classList.add('busy')
 try{show(await api(data))}catch(e){err(e)}finally{document.body.classList.remove('busy')}
}
function readFile(id,target){
 $(id).onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Choose a smaller file');$(target).value=await f.text();$(target).dispatchEvent(new Event('input'))}catch(error){err(error)}}
}
$('#export').onclick=()=>download(document.title.split(' ')[0]+'.json',JSON.stringify(result,null,2),'application/json')
$('#close').onclick=()=>$('#drawer').close()
async function historyList(){
 const items=await api(undefined,'history','GET')
 $('#jobs').innerHTML=items.map(row=>'<article><small>'+esc(new Date(row.stamp).toLocaleString())+'</small><p>'+esc(row.title)+'</p><div class="line"><button data-open="'+row.id+'">View</button><button class="quiet" data-del="'+row.id+'">Delete</button></div></article>').join('')||'<p>No saved work yet.</p>'
 all('[data-open]').forEach(b=>b.onclick=async()=>{show(await api(undefined,'history/'+b.dataset.open,'GET'));$('#drawer').close()})
 all('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this local result?')){await api(undefined,'history/'+b.dataset.del,'DELETE');await historyList()}})
}
$('#history').onclick=async()=>{await historyList();$('#drawer').showModal()}
window.addEventListener('unhandledrejection',e=>err(e.reason))
window.addEventListener('error',e=>err(e.message))
const sample={"features":"sessions,errors,latency","target":"converted","csv":"sessions,errors,latency,converted\n0,0,100,0\n1,2,141,0\n2,4,182,0\n3,1,223,0\n4,3,264,0\n5,0,305,0\n6,2,346,0\n7,4,387,0\n8,1,428,1\n9,3,469,1\n10,0,510,1\n11,2,551,1\n0,4,592,0\n1,1,633,0\n2,3,124,0\n3,0,165,1\n4,2,206,0\n5,4,247,0\n6,1,288,1\n7,3,329,1\n8,0,370,1\n9,2,411,1\n10,4,452,1\n11,1,493,1\n0,3,534,0\n1,0,575,0\n2,2,616,0\n3,4,107,0\n4,1,148,1\n5,3,189,0\n6,0,230,1\n7,2,271,1\n8,4,312,1\n9,1,353,1\n10,3,394,1\n11,0,435,1\n0,2,476,0\n1,4,517,0\n2,1,558,0\n3,3,599,0\n4,0,640,0\n5,2,131,1\n6,4,172,0\n7,1,213,1\n8,3,254,1\n9,0,295,1\n10,2,336,1\n11,4,377,1\n0,1,418,0\n1,3,459,0\n2,0,500,0\n3,2,541,0\n4,4,582,0\n5,1,623,0\n6,3,114,0\n7,0,155,1\n8,2,196,1\n9,4,237,1\n10,1,278,1\n11,3,319,1\n0,0,360,0\n1,2,401,0\n2,4,442,0\n3,1,483,0\n4,3,524,0\n5,0,565,1\n6,2,606,0\n7,4,647,0\n8,1,138,1\n9,3,179,1\n10,0,220,1\n11,2,261,1\n0,4,302,0\n1,1,343,0\n2,3,384,0\n3,0,425,0\n4,2,466,0\n5,4,507,0\n6,1,548,1\n7,3,589,0\n8,0,630,1\n9,2,121,1\n10,4,162,1\n11,1,203,1\n0,3,244,0\n1,0,285,0\n2,2,326,0\n3,4,367,0\n4,1,408,0\n5,3,449,0\n6,0,490,1\n7,2,531,1\n8,4,572,0\n9,1,613,1\n10,3,104,1\n11,0,145,1\n0,2,186,0\n1,4,227,0\n2,1,268,0\n3,3,309,0"}
readFile('#file','#csv')
$('#fit').onclick=()=>submit(Object.fromEntries(['csv','target','features'].map(k=>[k,$('#'+k).value.trim()])))
$('#reset').onclick=()=>{for(const k of ['csv','target','features'])$('#'+k).value=sample[k];submit({...sample,save:false})}
function render(r){
 $('#output').innerHTML=stats([['Training rows',r.train],['Held out',r.hold],['Test accuracy at 0.5',pct(r.accuracy)]])+'<div class="grid"><aside><h2>Scenario</h2><label>Start with a test case<select id="case">'+r.examples.map((x,i)=>'<option value="'+i+'">Row '+(i+1)+' · observed '+x.y+' · original '+pct(x.p)+'</option>').join('')+'</select></label>'+r.info.map((c,i)=>'<label>'+esc(c.name)+' <output id="o'+i+'"></output><input class="var" type="range" min="'+Math.min(c.min,...r.examples.map(x=>x.x[i]))+'" max="'+Math.max(c.max,...r.examples.map(x=>x.x[i]))+'" step="any"></label>').join('')+'<button id="restore" class="quiet">Restore inputs</button></aside><section><div class="dial"><strong id="score"></strong></div><p id="delta"></p><label>Decision threshold<output id="cut"></output><input id="threshold" type="range" min="1" max="99" value="50"></label><h2>Contributions to log odds</h2><div id="values"></div><p>These effects describe the fitted model. Changing a correlated input may be unrealistic.</p><button id="casefile">Save scenario</button></section></div>'
 const inputs=all('.var'),origin=()=>r.examples[+$('#case').value]
 function update(){
  const v=inputs.map(x=>+x.value)
  const terms=r.info.map((c,i)=>{ $('#o'+i).textContent=v[i].toFixed(3);return [c.name,r.w[i+1]*(v[i]-c.mean)/c.sd]})
  terms.push(['Intercept',r.w[0]])
  const p=1/(1+Math.exp(-terms.reduce((s,t)=>s+t[1],0))),cut=+$('#threshold').value/100
  $('#score').textContent=pct(p);$('.dial').style.background='conic-gradient(var(--a) '+p*360+'deg,var(--wash) 0)'
  $('#cut').textContent=pct(cut)
  $('#delta').textContent='Class '+Number(p>=cut)+' · '+((p-origin().p)*100).toFixed(1)+' pp vs. original'
  const max=Math.max(.01,...terms.map(t=>Math.abs(t[1])))
  $('#values').innerHTML=terms.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,b])=>bar(k,Math.abs(b)/max,(b>=0?'+':'')+b.toFixed(3))).join('')
  $('#casefile').onclick=()=>download('scenario.json',JSON.stringify({features:r.info.map(c=>c.name),values:v,threshold:cut,probability:p,terms},null,2))
 }
 $('#case').onchange=$('#restore').onclick=()=>{inputs.forEach((x,i)=>x.value=origin().x[i]);update()}
 for(const el of [...inputs,$('#threshold')])el.oninput=update
 $('#restore').click()
}
$('#reset').click()
