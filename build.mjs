import fs from 'node:fs';
import assert from 'node:assert/strict';
const raw=['logic','numbers','words'].flatMap(k=>JSON.parse(fs.readFileSync('content/'+k+'.json','utf8')));
const expected={rebus:15,logic:20,riddle:15,trick:15,math:20,pattern:15};
assert.equal(raw.length,100);
assert.equal(new Set(raw.map(t=>t.title)).size,100);
const buckets=Object.keys(expected).map(cat=>{
 const list=raw.filter(t=>t.cat===cat);
 assert.equal(list.length,expected[cat]);
 return list.map((t,i)=>{
  for(let k of ['title','q','hint','why','url','source','basis'])assert.ok(t[k]?.trim(),t.title);
  assert.ok([1,2,3].includes(t.level));
  assert.equal(new Set(t.answers).size,4);
  assert.equal(t.answers.length,4);
  assert.ok(/^https?:/.test(new URL(t.url).protocol));
  for(let v of Object.values(t).flat())assert.ok(!/[<>]/.test(String(v)),String(v));
  return {...t,id:cat+(i+1)}
 })
});
let all=[];
for(let i=0;i<20;i++)for(let items of buckets)if(items[i])all.push(items[i]);
all.sort((a,b)=>a.level-b.level);
fs.writeFileSync('docs/data.js','const tasks='+JSON.stringify(all)+';\n');
console.log(all.length,'tasks,',new Set(all.map(t=>t.url.split('#')[0])).size,'source URLs');
