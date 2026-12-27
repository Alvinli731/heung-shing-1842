'use strict';
// node .github/qa/deductions.cjs  OR  cd .github/qa && node deductions.cjs
// Eight authored constraint models. This is deliberately separate from logic.cjs:
// no judge(), end scenes, testimony admissions or answer fields in the model inputs.
// The observations below encode a human reading of the public exhibits. They are
// regression checks on those premises, not NLP, a general proof of fairness, a
// claim that no other evidence supports an inference, or checks on future artwork.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.argv.slice(2).find(a=>!a.startsWith('--')) || path.join(__dirname,'../..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const scripts = [...read('index.html').matchAll(/<script defer src="([\w-]+\.js)/g)].map(m=>m[1]);
assert(scripts.includes('world.js'));
const cases = vm.runInNewContext(['const cases=Object.create(null)',...scripts.slice(0,scripts.indexOf('world.js')+1).map(read),'cases'].join('\n;\n'),{});
const single = (list,description)=>{
 assert.equal(list.length,1,description+' — '+JSON.stringify(list));
 return list[0];
};
const parse = (s,re)=>{
 const m = re.exec(s);
 assert(m,'missing observation '+re+' in '+s);
 return m.slice(1);
};
const time = s=>parse(s,/(\d\d:\d\d)/)[0];
// Select documents by what they actually establish, not their ID. Each role
// must be supported by one discoverable document. Keep the ID only for checking
// the two final document roles against the answer at the very end.
function observe(c) {
 const people = Array.from(c.people,p=>p.name);
 const docs = Array.from(c.places).flatMap(p=>Array.from(p.items,id=>{
  const {kind,body,extra=''} = c.items[id];
  return {id,text:[kind,body,extra].join('\n')};
 }));
 function find(...terms){
  return single(docs.filter(d=>terms.every(t=>d.text.includes(t))),terms.join(' + '));
 }
 return {people,find,f:c.facts,intro:c.intro};
}
const permutations = a=>a.length===0?[[]]:a.flatMap(x=>permutations(a.filter(y=>y!==x)).map(rest=>[x,...rest]));
// Where an action has no clock time, use only the observed precedence pairs.
// Try every ordering instead of sorting by the answer's event indices.
function causal(labels,edges){
 const paths=permutations(Object.keys(labels)).filter(order=>
  edges.every(([a,b])=>order.indexOf(a)<order.indexOf(b)));
 return single(paths,'compatible event order').map(x=>labels[x]);
}
function timed(observations){
 const times=Object.keys(observations).sort();
 assert.equal(times.length,4,'distinct event times');
 return times.map(t=>observations[t]);
}
const models = {
 press({find,people,f}){
  find('各色油墨都一樣','後印嗰層會完全遮住底色');
  const ticket=find(f.stamp,'兩處交點');
  const edges=[...ticket.text.matchAll(/(紅圈|黑框|藍浪)遮住(?:同一個)?(紅圈|黑框|藍浪)/g)];
  assert.equal(edges.length,2);
  const order=single(permutations(['紅圈','黑框','藍浪']).filter(seq=>
   edges.every(([,above,below])=>seq.indexOf(above)>seq.indexOf(below))),'ink order');
  const transfer=find('傳到','每人只印一下','冇換位','乾透');
  const portrait=find('第一張白紙落枱前','冇換位');
  const route=parse(transfer.text,/白紙由(.+?)傳到(.+?)，再到(.+?)。/);
  const seats=Object.fromEntries(people.map(n=>[n,parse(portrait.text,new RegExp('(\\S+)　'+n))[0]]));
  const traces=people.map(n=>order[route.indexOf(seats[n])]);
  return {traces,target:'紅圈',proof:[transfer,portrait],events:order.map(k=>
   ({紅圈:'蓋上紅色「'+f.stamp+'」章',黑框:'印上黑框',藍浪:'印上藍浪'})[k])};
 },
 market({find,people,f,intro}){
  assert(intro.includes('原罐連蓋冇換過') && intro.includes('兩個磅都準'));
  const sale=find('自動出票','瑤柱');
  const legend=find(f.netMark+' 已扣罐重',f.grossMark+' 未扣罐重');
  const [tare,unit]=parse(legend.text,/空罐連蓋重 (\d+) 兩。1 斤等於 (\d+) 兩/).map(Number);
  const [symbol,jin]=parse(sale.text,/瑤柱\s+(\S+) (\d+) 斤/);
  assert([f.netMark,f.grossMark].includes(symbol));
  const first=unit*Number(jin)+(symbol===f.netMark?tare:0);
  const recheck=find('罐連蓋及瑤柱合重','未扣罐重');
  const second=Number(parse(recheck.text,/合重\s+(\d+) 兩/)[0]);
  const arrival=find('客人屋企門口','剪開禮袋絲帶','瑤柱淨重');
  const [net,total]=parse(arrival.text,/淨重 (\d+) 兩，連罐共 (\d+) 兩/).map(Number);
  assert.equal(net+tare,total);
  assert(first>second && second===total,'loss occurs before delivery');
  assert(time(sale.text)<time(recheck.text) && time(recheck.text)<time(arrival.text));
  const film=find(time(sale.text)+' 出票至 '+time(recheck.text),'覆磅後先綁好禮袋交畀送貨員','冇跌漏');
  const operator=parse(film.text,/得(.+?)一個掂過罐同貨/)[0];
  const seller=parse(sale.text,/· (.+?)經手/)[0];
  const courier=parse(arrival.text,/\n(.+?)應客人要求/)[0];
  assert.equal(new Set([seller,operator,courier]).size,3);
  const traces=people.map(n=>({[seller]:'原磅足重',[operator]:'短少期間獨自經手',[courier]:'短少後接手'})[n]);
  return {traces,target:'短少期間獨自經手',proof:[recheck,film],
   events:causal({ribbon:'客人門口剪開絲帶',slip:'原磅印出小票',bag:'綁好禮袋交畀送貨員',weigh:'裸罐連蓋覆磅'},
    [['weigh','bag'],['slip','weigh'],['bag','ribbon']]),reason:first+'→'+second+'→'+total+'兩'};
 },
 tram({find,f,people}){
  const start=find('雲吞舖門口',f.words,'畫面上方正中');
  const next=find('鏡頭正對髮廊',f.words,'畫面上方正中','冇剪接','冇郁過');
  const glass=find('全車唯一一張',f.words,'玻璃內側','拍攝位先貼得到');
  const roster=find('入座前全部玻璃冇字','全程看守','到頂','只得本人');
  const target=parse(glass.text,/貼實喺(.+?)窗玻璃/)[0];
  return {target,proof:[glass,roster],traces:people.map(n=>parse(roster.text,new RegExp('(\\S+)窗　'+n))[0]),
   events:timed({[time(roster.text)]:'車掌清窗後安排入座',[time(start.text)]:'直播經過雲吞舖',
    [time(next.text)]:'直播經過髮廊',[time(glass.text)]:'車掌驗窗影相'})};
 },
 stage({people,find}){
  const red=find('將真釵','正面外露嘅紅絨托','暗格搵返同一支真釵','冇斷過','拆唔出');
  const white=find('白絨空托','首次開盒');
  const wood=find('兩柄定稿','換唔到位');
  const carvings=Object.fromEntries([...wood.text.matchAll(/有(.+?)嘅係([龍鳳])/g)].map(m=>[m[1],m[2]]));
  const release=find('紅托先會滑入暗格','白托補上','冇其他啟動方法','碰撞都唔會觸發');
  const target=parse(release.text,/捏實(.)柄底兩粒凹掣/)[0];
  assert.notEqual(target,parse(release.text,/，(.)柄冇掣/)[0]);
  const [start,finish]=[...red.text.matchAll(/\d\d:\d\d/g)].map(m=>m[0]);
  const film=find(start+' 閂蓋直到 '+time(white.text)+' 開蓋','冇換手','冇其他人接觸');
  const traces=people.map(n=>film.text.includes(n+'只掂過頂蓋')?'頂蓋':
   carvings[parse(film.text,new RegExp(n+'雙手握住有(.+?)嗰邊'))[0]]);
  return {traces,target,proof:[release,film],events:timed({[start]:'金釵扣上紅絨托，閂蓋',[time(film.text)]:'兩個徒弟抬盒上台',
   [time(white.text)]:'開盒見白絨空托',[finish]:'主辦喺暗格搵返真釵'})};
 },
 pitch({find,people,f,intro}){
  assert(intro.includes('得一支發到光'));
  const front=find(f.shot,'面向後靶','只感應到一點光','正中，喺中線上');
  const rear=find(time(front.text),'面向後靶','唯一命中位置');
  const rail=find('槍口固定一排','排成一直線','穿幕唔會轉彎');
  const seats=find('全程各自用自己嗰支','認領');
  const [from,to]=parse(seats.text,/(\d\d:\d\d)–(\d\d:\d\d)/);
  // A straight ray passes through x=0. The muzzle and the hit must be
  // on opposite sides, independent of the distance between planes.
  const side=parse(rear.text,/([左右])邊一列/)[0];
  const target=side==='右'?'左':'右';
  const traces=people.map(n=>parse(seats.text,new RegExp('(左|右|中)(?:間支)?槍　'+n))[0]);
  return {traces,target,proof:[rail,seats],events:timed({[time(rail.text)]:'裁判校好光槍',[from]:'三個人就位',
   [time(rear.text)]:'後靶亮起光點',[to]:'第一個人舉手認領'}),reason:'穿中線到'+side};
 },
 reef({find,people}){
  find('西堤入貨','東灘再入貨','途中冇卸過','磅全艙垃圾淨重');
  const weights=find('西堤','東灘','公斤');
  const [first,w,second,e]=parse(weights.text,/(\d\d:\d\d)　西堤　(\d+) 公斤\n(\d\d:\d\d)　東灘　(\d+) 公斤/);
  const sponsor=find('申報總數','預印');
  const quantity=Number(parse(sponsor.text,/申報總數　(\d+)/)[0]);
  assert(quantity>Number(e) && quantity===Number(w)+Number(e));
  const carbon=find('白聯　總數留空','粉聯　總數 '+quantity,'由上至下係白、黃、粉','印晒落下面','冇塗改');
  const film=find('總數欄全空','依次單獨埋枱','只寫最面嗰聯','收走即封存');
  const layers=['白','黃','粉'];
  const turns=[...film.text.matchAll(/(\d\d:\d\d)　(.+?)(?:撕走|收起)([白黃粉])聯/g)];
  assert.deepEqual(turns.map(m=>m[3]),layers);
  const [a,b,d]=turns.map(m=>m[1]);
  assert(first<second && second<a && a<b && b<d);
  // Simulate a fresh number written on the current top page and copied down.
  assert.deepEqual(turns.map(m=>m[2]).sort(),people.slice().sort());
  const traces=people.map(n=>layers.slice(turns.findIndex(m=>m[2]===n)).join(''));
  const target=layers.filter(k=>k==='黃'?sponsor.text.includes('申報總數　'+quantity):
   carbon.text.includes(k+'聯　總數 '+quantity)).join('');
  assert.equal(target[0],'黃');
  return {traces,target,proof:[carbon,film],events:causal(
   {write:'總數寫落申報表',east:'東灘裝貨過磅',white:'白聯離開枱面',west:'西堤裝貨過磅'},
   [['white','write'],['west','east'],['east','white']]),
   reason:'全艙 '+e+' 公斤，申報 '+quantity+'，落筆會印到'};
 },
 kiln({find,people,f}){
  const close=find(f.word,'透明釉完整蓋過每一筆','最面嗰層冇墨');
  find('落筆即顯色','先寫後上釉','出窰後補寫','滲唔入去');
  const log=find('內壁環拍全白','機器自動封釉','拆箱前無人接觸');
  const [from,to,who]=parse(log.text,/(\d\d:\d\d)–(\d\d:\d\d)　只有(.+?)接觸隻碗/);
  assert(from<to && log.text.includes(from+'　') && log.text.includes(to+'　機器自動封釉'));
  assert(log.text.includes('昨日') && close.text.includes('今日'));
  const donor=parse(log.text,/　(.+?)交碗，內壁/)[0];
  assert.notEqual(who,donor);
  const traces=people.map(n=>n===who?'空白至封釉期間':n===donor?'交出時仍白':'釉已封好');
  return {traces,target:'空白至封釉期間',proof:[close,log],
   events:causal({open:'義賣廳拆箱',write:'有人寫低四個字',white:donor+'交出白碗',glaze:'透明釉封住碗身'},
    [['glaze','open'],['white','write'],['write','glaze']])};
 },
 broth({find,people}){
  const draft=find('試位用','正式配對以即場抽籤為準');
  const draw=find('三店聯署正本','按籤注湯');
  const before=find('揭牌一刻','金帶扣實雙耳煲','各款煲得一隻','一次性扣');
  const after=find('轉枱後','金帶仍扣雙耳煲','金帶同三個封條都完整');
  const winner=s=>parse(s,/雙耳　(..)/)[0];
  const placard=s=>parse(s,/牌寫(..)/)[0];
  assert.notEqual(winner(draft.text),winner(draw.text));
  assert.equal(winner(draw.text),placard(before.text));
  assert.notEqual(placard(before.text),placard(after.text));
  assert(after.text.includes('單耳掛'+placard(before.text)));
  assert(before.text.includes('單耳掛'+placard(after.text)));
  const clip=find('唯一一次移牌','互換雙耳同單耳兩牌','袖口、手臂至圍裙全程連住');
  const group=find('工作服核對','冇換過衫');
  const target=parse(clip.text,/(格仔袖|淨色袖)隻手.*?自己圍裙嘅(方底袋|圓底袋)/).join('、');
  const traces=people.map(n=>parse(group.text,new RegExp(n+'　([^\\n]+)'))[0]);
  const swap=parse(clip.text,/(\d\d:\d\d)　唯一一次移牌/)[0];
  return {traces,target,proof:[clip,group],events:timed({[time(draw.text)]:'三店簽妥正式籤紙',[time(before.text)]:'冠軍揭牌留低即影相',
   [swap]:'有人互換兩塊店牌',[time(after.text)]:'記者拍下轉枱後嘅配對'}),reason:placard(before.text)+'→'+placard(after.text)};
 }
};
function verify(id,c,log=true){
 const model=models[id],input=observe(c);
 const {traces,target,proof,events,reason=''}=model(input);
 assert.equal(traces.length,3);
 assert(traces.every(Boolean),id+' missing trait');
 const matches=input.people.filter((_,i)=>traces[i]===target);
 const name=single(matches,id+' compatible person');
 // Control for accidentally selecting a person's fixed array position.
 const reversed={...input,people:input.people.slice().reverse()};
 const again=model(reversed);
 assert.deepEqual(again.traces.slice().reverse(),traces,id+' must be independent of suspect ordering');
 const ids=proof.map(x=>x.id).sort();
 assert.equal(new Set(ids).size,2,id+' needs two distinct evidence roles');
 // Only here read the game's intended solution. Use ordinary arrays because
 // case scripts and this checker live in different VM realms.
 assert.equal(c.people[c.culprit].name,name,id+' person');
 assert.deepEqual(Array.from(c.events),events,id+' event order');
 assert.deepEqual(Array.from(c.proof).sort(),ids,id+' evidence');
 if(log)console.log('PASS',id,c.title,reason,input.people.map((n,i)=>n+'='+traces[i]+(traces[i]===target?'✓':'×')).join(' / '),ids.join('+'),events.join(' → '));
}
// Sufficient *direct documentation* for the exact words being challenged.
// Each row is [a phrase from the witness, one detector per independent fact].
// The detectors operate on the evidence captions and text, not IDs or q.pair.
// A detector can match multiple exhibits (e.g. two ways to date the ribbon).
const interviewFacts = {
 press:[
  ['紅章梗係最後', /黑框遮住同一個紅圈/]
 ],
 tram:[
  ['過咗雲吞舖', /鏡頭正對髮廊。「月底結業」仍喺/]
 ],
 pitch:[
  ['後面個靶着正中間', /唯一命中位置\s+右邊一列，中間嗰格/]
 ],
 kiln:[
  ['行字梗係喺釉面', /透明釉完整蓋過每一筆，最面嗰層冇墨/]
 ],
 stage:[
  ['塊絨明明同色', /將真釵放喺正面外露嘅紅絨托/, /首次開盒[\s\S]*正面露出白絨空托/],
  ['雕龍嗰個柄都係我揸', /三條長尾羽嘅係鳳/, /明皓雙手握住有三條長尾羽嗰邊/]
 ],
 market:[
  ['一斤係連罐', /瑤柱\s+◆ 1 斤/, /◆ 已扣罐重/],
  ['剪開條帶之後', /10:04[\s\S]*合重\s+16 兩/, /10:20[\s\S]*剪開禮袋絲帶|10:04 覆磅[\s\S]*覆磅後先綁好禮袋/]
 ],
 reef:[
  ['夠四十公斤', /西堤\s+18 公斤[\s\S]*東灘\s+30 公斤/, /途中冇卸過[\s\S]*磅全艙垃圾淨重/],
  ['白聯同贊助商收到嘅黃聯', /贊助商黃聯[\s\S]*申報總數\s+48 公斤/, /白聯\s+總數留空/]
 ],
 broth:[
  ['同今日簽嗰張一樣', /試位用[\s\S]*雙耳\s+月記/, /三店聯署正本[\s\S]*雙耳\s+榕記/],
  ['金帶煲掛住嘅都係同一間舖', /揭牌一刻[\s\S]*金帶扣實雙耳煲，牌寫榕記/, /轉枱後[\s\S]*金帶仍扣雙耳煲，牌寫月記/],
  ['袖口同個袋都同麥生一樣', /格仔袖隻手.*方底袋/, /麥生\s+格仔袖、圓底袋/]
 ]
};
function checkInterviews(id,c){
 const docs=Object.entries(c.items).map(([key,item])=>({
  key,text:[item.title,item.kind,item.body,item.extra].join('\n')
 }));
 const hypotheses = interviewFacts[id];
 assert.equal(hypotheses.length,c.challenges.length);
 const signature=keys=>[...keys].sort().join('+');
 for(const [i,[phrase,...tests]] of hypotheses.entries()){
  const q=c.challenges[i], [person,index]=q.line.split(':');
  const prior=c.challenges.slice(0,i).find(x=>x.id===person);
  const testimony=prior?prior.responses[index][1]:c.people[person].lines[index];
  const label=id+' '+q.id;
  assert(testimony.includes(phrase),label+' witness line changed');
  const establishes=selection=>{
   const shown=tests.map(test=>selection.some(d=>test.test(d.text)));
   // A single recorded exchange plus a photograph of the two distinct
   // nameplates also proves that the double-handled pot changed labels.
   if(id==='broth'&&q.id==='spin'&&shown.some(Boolean)
      &&selection.some(d=>/唯一一次移牌.*互換雙耳同單耳兩牌/.test(d.text)))return true;
   return shown.every(Boolean);
  };
  const minimal=[];
  for(let mask=1;mask<2**docs.length;mask++){
   const selected=docs.filter((_,n)=>mask & (1<<n));
   if(!establishes(selected))continue;
   if(selected.some(d=>establishes(selected.filter(x=>x!==d))))continue;
   minimal.push(signature(selected.map(x=>x.key)));
   // Erase each contributor in the minimum set; the rest must lack a fact.
   for(const d of selected){
    const without=selected.map(x=>x===d?{text:''}:x);
    assert(!establishes(without),label+' redundant exhibit '+d.key);
   }
  }
  assert.deepEqual(minimal.sort(),[q.pair,...(q.alternatives||[])].map(signature).sort(),label+' missing or excessive demands');
 }
}
for(const id of Object.keys(models)) checkInterviews(id,cases[id]);
for(const id of Object.keys(models)) verify(id,cases[id]);
console.log('PASS',Object.keys(models).length,'hand-modelled cases, 13 interview claims and all minimal direct evidence sets. Premises and evidence roles require human review after edits.');

// Optional sensitivity checks: node .github/qa/deductions.cjs --negative
// Mutate one displayed fact per case in a throwaway clone. Either a missing
// premise, a non-unique inference or a different answer must cause a failure.
if(process.argv.includes('--negative')){
 const probes={
  pitch:['target','右邊','左邊'],
  reef:['copies','留空','48 公斤'],
  broth:['uniform','圓底袋','方底袋'],
  market:['gross','16','20'],
  tram:['glass','月牙','太陽'],
  kiln:['shift','阿澈','芷芬'],
  stage:['catch','捏實龍柄','捏實鳳柄'],
  press:['ticket','黑框遮住同一個紅圈','紅圈遮住黑框']
 };
 assert.equal(Object.keys(probes).length,Object.keys(models).length);
 for(const [id,[key,oldText,replacement]] of Object.entries(probes)){
  const clone=JSON.parse(JSON.stringify(cases[id]));
  const exhibit=clone.items[key];
  assert(exhibit.body.includes(oldText),id+' control needs revision');
  exhibit.body=exhibit.body.replace(oldText,replacement);
  assert.throws(()=>verify(id,clone,false),{code:'ERR_ASSERTION'},id+' mutation went undetected');
  console.log('DETECTED',id,key,oldText,'→',replacement);
 }
}
