import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {cpus} from 'node:os';
import {due} from './scheduler.ts';
const bin=process.argv[2];
if(!bin)throw Error('binary required');
const statuses=['scheduled','sending','delivered','failed','dropped'];
let seed=0x20261230;
function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
function child(cmd,args,input){
 const p=spawnSync(cmd,args,{input,encoding:'utf8',timeout:10000,maxBuffer:4*1024*1024});
 if(p.error) throw p.error;
 assert.equal(p.status,0,p.stderr);
 return p.stdout;
}
function optimized(input){
 const out=[];
 for(const j of input.jobs) if(j.status==='scheduled'&&j.dueAt<=input.now)out.push(j.id);
 return {dueIds:out};
}
function summary(a){const sorted=[...a].sort((a,b)=>a-b);const at=p=>Number(sorted[Math.ceil(p*sorted.length)-1].toFixed(4));return {n:a.length,p50_ms:at(.5),p95_ms:at(.95)};}
const output={machine:cpus()[0]?.model,node:process.version,blood:'0.0.26',note:'Cold-process timings include OS spawn, stdin, JSON parse/encode, selection, stdout. Warm Node timings include same input/output and JSON overhead in the existing process; no IPC. Timings for one pure selector only, not full Atlas. 25 sequential, alternating order per case.',rows:[]};
for(const n of [100,1000,10000]){
 const jobs = Array.from({length:n},(_,i)=>({id:'wh_'+i,dueAt:next()%100000,status:statuses[next()%statuses.length]}));
 const input={now:50000,jobs};
 const raw=JSON.stringify(input), expected=JSON.stringify(due(input));
 const variants={
  'node-inline-reference-json':()=>JSON.stringify(due(JSON.parse(raw))),
  'node-inline-optimized-json':()=>JSON.stringify(optimized(JSON.parse(raw))),
  'node-inline-reference-object':()=>JSON.stringify(due(input)),
  'node-cold-mjs':()=>child(process.execPath,['cli-reference.mjs'],raw),
  'blood-cold-native':()=>child(bin,[],raw)
 };
 const records=Object.fromEntries(Object.keys(variants).map(k=>[k,[]]));
 for(const f of Object.values(variants))assert.deepEqual(JSON.parse(f()),JSON.parse(expected));
 for(let i=0;i<25;i++){
  const names=Object.keys(variants);if(i%2)names.reverse();
  for(const name of names){
   const start=performance.now();
   const result=variants[name]();
   const end=performance.now();
   assert.deepEqual(JSON.parse(result),JSON.parse(expected));
   records[name].push(end-start);
  }
 }
 output.rows.push({jobs:n,dueCount:JSON.parse(expected).dueIds.length,inputBytes:Buffer.byteLength(raw),results:Object.fromEntries(Object.entries(records).map(([k,v])=>[k,summary(v)]))});
}
console.log(JSON.stringify(output,null,2));
