'use strict';
// Usage: node logic.cjs ../..
// Exhaustively execute the shipped judge() with isolated in-memory state.
// This validates program acceptance, not the literary fairness of the clues.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.argv[2] || '../..';
const source = name => fs.readFileSync(path.join(root,name),'utf8');
const html = source('index.html');
const bundle = [...html.matchAll(/<script defer src="([\w-]+\.js)/g)].map(x=>x[1]);
const author = ['const cases=Object.create(null);', ...bundle.slice(0,bundle.indexOf('world.js')+1).map(source)].join('\n;\n');
const engine = source('investigation.js');
const section = (a,b) => {
 const i=engine.indexOf(a),j=engine.indexOf(b,i+1);
 assert(i>=0 && j>i,'Could not isolate '+a+' to '+b);
 return engine.slice(i,j);
};
const scoring = section('function needed(', 'function ask(')+'\n'+section('function successGrade(', 'function answer(')+'\n'+section('function judge(', "document.addEventListener('click'");
const test = `
const prefs={role:'f'};
const syncRegions=()=>{},speak=()=>{},join=(a,f)=>a.map(f).join('');
let s,game,id;
function jump(tab){s.tab=tab}
function run(key, order, suspect, proof, choice, failed=0, hints=0, record=null){
 id=key;game=cases[id];s={order,suspect,proof,choice,failed,hints,record};
 judge();
 return s;
}
({cases,world,run,slips,probe(key,ref,selected){
 id=key;game=cases[key];
 return [needed(ref),matchInterview(ref,selected)?.id];
}})`;
const {cases,world,run,slips,probe}=vm.runInNewContext([author,scoring,test].join('\n;\n'),{});
function* permutations(seq) {
 if(seq.length===0){yield [];return}
 for(const x of seq)for(const tail of permutations(seq.filter(y=>y!==x)))yield [x,...tail];
}
assert.equal(Object.keys(cases).length,23);
let combos=0, questionCount=0, pairCount=0, allItems=0, targets=0, totalFrames=0;
for(const [key,c] of Object.entries(cases)){
 const w=world[key],items=Object.keys(c.items),spots=c.places.flatMap(place=>place.items);
 const keys=Array.from(new Set(spots.map(k=>Object.hasOwn(slips,k)?'notes':k)));
 assert.equal(keys.length,items.length,key+' item count');
 assert.equal(c.people.length,3);
 if(w.props){
  assert(!w.skill&&!w.tutorial&&w.zone!=='rookie');
  assert.equal(w.backdrops.length,2);
  assert.equal(w.castNotes.length,3);
  assert.equal(w.cast[2],4);
  assert.equal(w.poster,key+'-poster');
  assert.equal(c.challenges.length,({2:1,2.5:2,3:3})[w.stars],key+' depth');
  assert.equal(items.length,({2:4,2.5:5,3:6})[w.stars]);
  assert(items.every(k=>w.props[k]&&w.props[k].length<=5),key+' prop names');
  assert(new Set(c.events).size===c.events.length&&c.events.length>=3);
  assert.equal(c.timeline.length,3);
  assert.equal(c.bonds.length,3);
  assert(c.challenges.every(q=>c.required.includes(q.id)));
  assert(c.proofPrompt&&c.need&&c.orderHint&&c.suspectHints.length);
  assert(c.wrong.every((t,i)=>i===c.culprit||t));
  assert(c.people.every(p=>p.miss&&p.lines.length>0));
 }
 assert.equal(c.reveal.length,w.frames.length);
 assert.equal(c.places.length,w.rooms.length);
 for(const [i,p] of c.places.entries())assert.equal(w.rooms[i].length,p.items.length,key+' hotspot count');
 assert(items.every(k=>keys.includes(k)),key+' all items discoverable');
 assert(w.frames.every(k=>keys.includes(k)||spots.includes(k)),key+' all storyboard frames have evidence');
 assert(items.every(k=>c.items[k].title&&c.items[k].body&&c.items[k].kind),key+' exhibits populated');
 const lines=new Set(c.people.flatMap(({lines},i)=>lines.map((v,j)=>i+':'+j)));
 const done=new Set(), accepts=new Set();
 const validate=(pair,n=2)=>assert(pair.length===n&&new Set(pair).size===n&&pair.every(k=>keys.includes(k)),key+' invalid pair '+pair);
 for(const q of c.challenges){
  assert(!done.has(q.id),key+' duplicate challenge');
  assert(lines.has(q.line),key+' unreachable challenge '+q.id);
  for(const pair of [q.pair,...(q.alternatives||[])]){
   assert(q.guide&&q.gap,key+' missing prompt or diagnosis '+q.id);
   assert([1,2].includes(q.pair.length));
   if(w.stars===1)assert.equal(q.pair.length,1);
   if(w.stars===2&&q.pair.length===2)assert.equal(key+'/'+q.id,'tape/deposit');
   if(w.stars===2.5)assert.equal(q.pair.length,2);
   validate(pair,q.pair.length);
   const route=[q.line,...[...pair].sort()].join('|');
   assert(!accepts.has(route),key+' conflicting interview '+route);
   accepts.add(route);
  }
  for(const [i,[who,line]] of q.responses.entries()){
   assert(c.people[who]&&line,key+' response');
   lines.add(q.id+':'+i);
  }
  done.add(q.id);
 }
 assert(c.required.every(x=>done.has(x)),key+' unreachable required question');
 const routes=[c.proof,...(c.proofAlternatives||[])];
 for(const proof of routes)validate(proof);
 const equivalents={buns:'bag|book',school:'key|video',photo:'book|screen'};
 assert.deepEqual(Array.from(routes.slice(1),r=>[...r].sort().join('|')),equivalents[key]?[equivalents[key]]:[]);
 assert(c.proof.every(k=>c.gaps[k]),key+' missing diagnostic');
 const proofs=items.flatMap((a,i)=>items.slice(i+1).map(b=>[a,b]));
 // Test the actual matcher against every line, including responses and decoys.
 const options=[[],...items.map(k=>[k]),...items.flatMap(a=>items.map(b=>[a,b]))];
 let interviewTests=0;
 for(const ref of lines)for(const selected of options){
  const [count,match]=probe(key,ref,selected);
  const expected=accepts.has([ref,...[...selected].sort()].join('|'));
  assert.equal(!!match,expected,key+' '+ref+' '+selected);
  if(match)assert.equal(count,selected.length);
  interviewTests++;
 }
 const single=c.challenges.filter(q=>q.pair.length===1).length;
 const correct=c.events.map((_,i)=>i);
 const choices=c.choice?.options||[null];
 let solutions=0,attempts=0;
 for(const order of permutations(correct))for(const suspect of c.people.keys())for(const proof of proofs)for(const choice of choices){
  const result=run(key,order,suspect,proof,choice);
  attempts++;
  if(result.tab==='end'){
   solutions++;
   assert.equal(result.record.score,'S');
   assert.equal(suspect,c.culprit);
   assert.deepEqual(order,[...correct]);
   assert(routes.some(r=>r.every(k=>proof.includes(k))));
   if(key==='tape')assert.equal(choice,24);
  }else{
   assert.equal(result.tab,'fail');
   assert(result.reason&&!result.reason.includes('undefined'),key+' missing feedback');
  }
 }
 assert.equal(solutions,routes.length,key+' solution count');
 let best=null;
 for(const [failed,hints,score] of [[0,0,'S'],[1,0,'B'],[0,1,'A'],[1,1,'C']]){
  const r=run(key,correct,c.culprit,[...c.proof].reverse(),c.choice?.answer??null,failed,hints,best);
  assert.equal(r.record.score,score);
  assert.equal(r.record.grade,'S');
  best=r.record;
 }
 assert.equal(best.wins,4);
 combos+=attempts;questionCount+=done.size;pairCount+=accepts.size;
 allItems+=items.length;targets+=spots.length;totalFrames+=w.frames.length;
 console.log(key,JSON.stringify({items:items.length,hotspots:spots.length,questions:done.size,single,interviewTests,validInterviewPairs:accepts.size,attempts,solutions,grades:'SABC'}));
}
console.log('PASS',JSON.stringify({combos,questionCount,pairCount,allItems,targets,totalFrames}));
