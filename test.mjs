import {test} from 'node:test'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
import {meta,run} from './engine.mjs'
import {csv} from './util.mjs'

test('CSV quoting and malformed input',()=>{
 assert.deepEqual(csv('a,b\r\n1,"a,b"'),[{a:'1',b:'a,b'}])
 assert.throws(()=>csv('a,b\n"no'))
})
test('HTTP, origin protection, sample, history and erasure',async t=>{
 const s=await serve(0,true)
 t.after(()=>s.close())
 const url='http://127.0.0.1:'+s.address().port
 const page=await (await fetch(url)).text()
 const token=page.match(/name="session" content="(\w+)"/)[1]
 const request=(path,method='GET',data,headers={})=>fetch(url+'/api/'+path,{method,headers:{'x-session':token,'Content-Type':'application/json',...headers},body:JSON.stringify(data)})
 assert.equal((await fetch(url+'/api/history')).status,403)
 assert.equal((await request('run','POST',{}, {origin:'http://elsewhere.test'})).status,403)
 assert.equal((await request('run','POST',null)).status,400)
 const r=await request('run','POST',sample),out=await r.json()
 assert.equal(r.status,200,out.error)
 assert.ok(out.title)
 if(meta.persist!==false){
   const rows=await(await request('history')).json()
   assert.equal(rows[0].id,out.id)
   assert.equal((await(await request('history/'+out.id)).json()).title,out.title)
   assert.equal((await request('history/'+out.id,'DELETE')).status,200)
   assert.equal((await request('history/'+out.id)).status,404)
 }else assert.deepEqual(await(await request('history')).json(),[])
})
const sample={"features":"sessions,errors,latency","target":"converted","csv":"sessions,errors,latency,converted\n0,0,100,0\n1,2,141,0\n2,4,182,0\n3,1,223,0\n4,3,264,0\n5,0,305,0\n6,2,346,0\n7,4,387,0\n8,1,428,1\n9,3,469,1\n10,0,510,1\n11,2,551,1\n0,4,592,0\n1,1,633,0\n2,3,124,0\n3,0,165,1\n4,2,206,0\n5,4,247,0\n6,1,288,1\n7,3,329,1\n8,0,370,1\n9,2,411,1\n10,4,452,1\n11,1,493,1\n0,3,534,0\n1,0,575,0\n2,2,616,0\n3,4,107,0\n4,1,148,1\n5,3,189,0\n6,0,230,1\n7,2,271,1\n8,4,312,1\n9,1,353,1\n10,3,394,1\n11,0,435,1\n0,2,476,0\n1,4,517,0\n2,1,558,0\n3,3,599,0\n4,0,640,0\n5,2,131,1\n6,4,172,0\n7,1,213,1\n8,3,254,1\n9,0,295,1\n10,2,336,1\n11,4,377,1\n0,1,418,0\n1,3,459,0\n2,0,500,0\n3,2,541,0\n4,4,582,0\n5,1,623,0\n6,3,114,0\n7,0,155,1\n8,2,196,1\n9,4,237,1\n10,1,278,1\n11,3,319,1\n0,0,360,0\n1,2,401,0\n2,4,442,0\n3,1,483,0\n4,3,524,0\n5,0,565,1\n6,2,606,0\n7,4,647,0\n8,1,138,1\n9,3,179,1\n10,0,220,1\n11,2,261,1\n0,4,302,0\n1,1,343,0\n2,3,384,0\n3,0,425,0\n4,2,466,0\n5,4,507,0\n6,1,548,1\n7,3,589,0\n8,0,630,1\n9,2,121,1\n10,4,162,1\n11,1,203,1\n0,3,244,0\n1,0,285,0\n2,2,326,0\n3,4,367,0\n4,1,408,0\n5,3,449,0\n6,0,490,1\n7,2,531,1\n8,4,572,0\n9,1,613,1\n10,3,104,1\n11,0,145,1\n0,2,186,0\n1,4,227,0\n2,1,268,0\n3,3,309,0"}
test('learned directions and reproducible split',()=>{const r=run(sample);assert.ok(r.w[1]>0&&r.w[2]<0&&r.w[3]<0);assert.ok(r.accuracy>=.7);assert.deepEqual(r,run(sample))})
test('prevents direct target leakage',()=>assert.throws(()=>run({...sample,features:'converted'})))
