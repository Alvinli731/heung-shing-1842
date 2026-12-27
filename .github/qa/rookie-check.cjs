'use strict';
// Independent reader for all eight one-star mysteries. No key, culprit, proof,
// reveal, hidden facts or admission used to infer the ending. Evidence roles
// and word patterns encode a human reading of the HK Cantonese script.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const root=process.argv.slice(2).find(a=>!a.startsWith('--')) || path.join(__dirname,'../..');
const read=k=>fs.readFileSync(path.join(root,k),'utf8');
const cases=JSON.parse(JSON.stringify(vm.runInNewContext(
 ['const cases={}',...['quick.js','beginners.js','commissions.js'].map(read),'cases'].join('\n;\n'))));
const one=(xs,label)=>{assert.equal(xs.length,1,label+' '+JSON.stringify(xs));return xs[0];};
function fields(text,re){
 const m=re.exec(text);
 assert(m,'expected '+re+' in '+text);
 return m.slice(1);
}
const first=(text,re)=>fields(text,re)[0];
const hhmm=text=>first(text,/(\d\d:\d\d)/);
const mins=t=>{const [h,m]=t.split(':').map(Number);return 60*h+m;};
const order=(...rows)=>{
 const times=rows.map(([t])=>mins(t));
 assert.equal(new Set(times).size,rows.length,'ambiguous event time');
 return rows.sort((a,b)=>mins(a[0])-mins(b[0])).map(([,label])=>label);
};
const digits=n=>'零一兩三四五六七八九'.indexOf(n);
function observe(c){
 const people=c.people.map(p=>p.name);
 const docs=c.places.flatMap(l=>l.items.map(id=>{
  const {title,kind,body,extra=''}=c.items[id];
  return {id,text:[title,kind,body,extra].join('\n')};
 }));
 // Include statements made during an exchange so that a follow-up can
 // contradict them. The ending checks below do not infer from any confession.
 const lines=c.people.flatMap((p,i)=>p.lines.map((text,j)=>({ref:i+':'+j,name:p.name,text})));
 for(const q of c.challenges)q.responses.forEach(([i,text],j)=>lines.push({ref:q.id+':'+j,name:people[i],text}));
 const claim=re=>one(lines.filter(l=>re.test(l.text)),String(re));
 const has=(doc,terms)=>terms.every(t=>doc.text.includes(t));
 const doc=(...terms)=>one(docs.filter(d=>has(d,terms)),terms.join(' / '));
 return {people,docs,claim,doc,has,intro:c.intro,question:c.question};
}
const models={
 quick({intro,question,people,doc,claim}){
  assert(intro.includes('唯一一張現貨')&&intro.includes('得一個人簽收'));
  doc('職員掃描','自動列印','親自簽收','唔可以調換');
  const receipt=doc('已簽收','取貨人','唱片編號'),albums=doc('唯一編號');
  const [who,num]=fields(receipt.text,/取貨人：(\S+)\s+唱片編號：(\d+)/);
  const album=first(question,/《(.*?)》/);
  const rows=[...albums.text.matchAll(/《(.+?)》(\d+)/g)];
  assert.equal(one(rows.filter(m=>m[2]===num),'record number')[1],album);
  const q=claim(/簽收嗰張係/);
  assert.equal(q.name,who);
  assert.notEqual(first(q.text,/係 (\d+) 號/),num);
  return {matches:people.filter(n=>n===who),proof:[receipt,albums],events:[],questions:[[q,receipt]]};
 },
 buns({people,question,doc,claim}){
  const till=doc('已付','菠蘿包'),bag=doc('自取應裝','出袋點算'),book=doc('簽名','寄存','顧客親自提出','唔可以代簽');
  assert.equal(new Set([till,bag,book].map(d=>first(d.text,/(\d+) 號單/))).size,1);
  const [paid,unit,cost]=fields(till.text,/(\d+) 個 × \$(\d+)\s+已付　\$(\d+)/).map(Number);
  const [want,count]=fields(bag.text,/應裝　(\d+) 個\s+出袋點算　(\d+) 個/).map(Number);
  const kept=Number(first(book.text,/寄存 (\d+) 個/));
  assert.equal(paid,digits(first(question,/第(.)個/)));
  assert.equal(paid*unit,cost);assert.equal(count,want);assert.equal(paid,want+kept);
  const q=claim(/貼紙明明/);
  assert.notEqual(digits(first(q.text,/裝(.)個/)),want);
  const signer=first(book.text,/本人簽名　(\S+)/);
  return {matches:people.filter(n=>n===signer),proof:[till,book],questions:[[q,bag]],events:order(
   [hhmm(till.text),'收銀機印出付款單'],[hhmm(book.text),'有人簽名寄存麵包'],[hhmm(bag.text),'紙袋點算完成'])};
 },
 bus({people,doc,claim}){
  const phone=doc('相片 A','網絡自動對時','車門拍卡'),clock=doc('相片 A','錄影時間跟站鐘','全晚同步','冇調過');
  const board=doc('車門拍卡','每段時間車廂都只得'),cam=doc('站鐘時間','紅遮放上架');
  const q=claim(/部電話寫住/),q2=claim(/拍卡返上車嗰陣/);
  assert(phone.text.includes(q.name+'手機'));
  assert.notEqual(hhmm(phone.text),hhmm(q.text));
  const delta=mins(hhmm(clock.text))-mins(hhmm(phone.text));
  const [park,put]=fields(cam.text,/(\d\d:\d\d)　尾班車返站[^\n]+\n(\d\d:\d\d)　車入面/);
  const visits=people.map(name=>{
   const [from,to]=fields(board.text,new RegExp('(\\d\\d:\\d\\d)–(\\d\\d:\\d\\d)　'+name));
   return {name,from:mins(from),to:mins(to)};
  }).sort((a,b)=>a.from-b.from);
  assert(visits.every((v,i)=>v.from<v.to&&(!i||v.from>=visits[i-1].to)));
  assert(mins(park)-delta<=visits[0].from);
  assert(q2.text.includes('過咗十一點')&&visits.find(v=>v.name===q2.name).from<23*60);
  const t=mins(put)-delta;
  assert(visits.every(v=>v.from!==t&&v.to!==t),'ambiguous boundary minute');
  assert(mins(hhmm(phone.text))<mins(park)-delta&&mins(park)<mins(put));
  return {matches:visits.filter(v=>v.from<t&&v.to>t).map(v=>v.name),proof:[cam,board],questions:[[q,phone],[q2,board]],
   events:['站長影低站鐘','尾班車返站','紅遮放上行李架']};
 },
 bloom({people,doc,claim,intro}){
  assert(intro.includes('一對仔女')&&intro.includes('每人一個電話'));
  const phone=doc('兩段原話','老師嗰束','等埋細佬'),card=doc('家姐','細佬','聯名'),orderDoc=doc('今日全部訂單');
  const [sister,brother]=fields(card.text,/家姐(\S+?)、細佬(\S+?)，/);
  const [stop,go,flower]=fields(phone.text,/(\d\d:\d\d)「媽，老師嗰束唔好跟車住，等埋細佬[^\n]+\n(\d\d:\d\d)「阿媽，(.+?)照送啦/);
  assert(orderDoc.text.includes(flower+'　街坊新舖'));
  const q=claim(/兩束都照送/);
  assert.equal(q.name,brother);assert(!phone.text.includes('兩束都照送'));
  return {matches:people.filter(n=>[sister,brother].includes(n)&&n!==brother),proof:[phone,card],questions:[[q,phone]],
   events:order([hhmm(orderDoc.text),'芬姨接齊兩張訂單'],[stop,'有人叫停老師嗰束跟車'],[go,'有人確認'+flower+'照送'])};
 },
 photo({people,doc,claim}){
  const output=doc('已印 1 張','讀取今次登記嘅原檔','冇翻轉'),preview=doc('鏡像已開','唔改相機原檔');
  const book=doc('原檔構圖紀錄','當場逐張','簽名'),paper=doc('海景相 · 正面');
  const q=claim(/印相機用咗左右反轉/);
  const traits=first(paper.text,/(\d+ 隻船，[有冇]風箏，燈塔喺[左右]邊)/);
  return {matches:people.filter(n=>book.text.includes(n+'　'+traits)),proof:[paper,book],questions:[[q,output]],
   events:order([hhmm(book.text),'三張原檔登記入簿'],[hhmm(preview.text),'電腦開咗鏡像預覽'],[hhmm(output.text),'印相機印出海景相'])};
 },
 laundry({people,doc,claim}){
  const log=doc('左袖指定款式','右袖原鈕'),sewn=doc('全部依收衫簿施工','右袖冇改過'),shirt=doc('左袖補針','右袖原鈕');
  const [left,right]=fields(shirt.text,/左袖補針　(\S+)\s+右袖原鈕　(\S+)/);
  const q=claim(/工場做完點過數/);
  const expected=digits(first(q.text,/得(.)件/));
  assert(q.text.includes(left));
  const actual=Number(first(sewn.text,new RegExp(left+' (\\d+) 件')));
  assert.notEqual(actual,expected);
  assert.equal(people.filter(n=>log.text.includes(n+'　'+left)).length,actual);
  return {matches:people.filter(n=>log.text.includes(n+'　'+left+'　'+right)),proof:[shirt,log],questions:[[q,sewn]],
   events:order([hhmm(log.text),'收低三件恤衫登記款式'],[hhmm(sewn.text),'補好三個左袖口'],[hhmm(shirt.text),'工場送返其中一件'])};
 },
 court({people,doc,claim}){
  const check=doc('全組已簽到','生效'),rule=doc('夠鐘未簽齊先會自動放枱','親自確認退枱'),members=doc('會員相','私人會籍');
  const cancel=doc('本人即時人面認證通過','手動確認退枱','覆核無誤');
  const q=claim(/先簽齊到/),q2=claim(/我個會籍係/);
  assert(mins(hhmm(check.text))<mins(hhmm(q.text)));
  assert(mins(hhmm(check.text))<mins(hhmm(rule.text)));
  const account=n=>first(members.text,new RegExp('(.)會籍　'+n));
  assert.equal(new Set(people.map(account)).size,people.length);
  assert.notEqual(first(q2.text,/我個會籍係(.)/),account(q2.name));
  const used=first(cancel.text,/(.)會籍　本人/);
  return {matches:people.filter(n=>account(n)===used),proof:[members,cancel],questions:[[q,check],[q2,members]],
   events:order([hhmm(check.text),'全組簽到生效'],[hhmm(members.text),'隊員代全組掛拍'],[hhmm(cancel.text),'波枱轉畀候補'])};
 },
 kite({people,doc,claim}){
  const mark=doc('箭頭指住風嘅來處','實際由'),map=doc('順風直線飛','唔可以轉彎','親手放線','冇遙控');
  const voices=doc('逐一報到','全程冇換位'),flight=doc('唯一一轉','白鳥通過圓心');
  const [from,to]=fields(mark.text,/實際由(.)吹向(.)/);
  const q=claim(/陣風咪吹去/),q2=claim(/我報嘅位係/);
  assert.equal(from,first(flight.text,/箭咀一直指(.)/));
  assert.equal(from,first(q.text,/箭咀指(.)/));
  assert.notEqual(to,first(q.text,/吹去(.)/));
  const coords={東:[1,0],西:[-1,0],北:[0,1],南:[0,-1]};
  const site=n=>first(voices.text,new RegExp('(.)架　'+n));
  assert.notEqual(site(q2.name),first(q2.text,/報嘅位係(.)/));
  const places=first(map.text,/([東西南北、]+)三架同圓心等距/).split('、');
  assert.deepEqual(people.map(site).sort(),places.sort());
  const [fan,pass,land]=[...flight.text.matchAll(/(\d\d:\d\d)　/g)].map(m=>m[1]);
  return {matches:people.filter(n=>coords[site(n)].every((x,i)=>x+coords[to][i]===0)),proof:[map,voices],questions:[[q,mark],[q2,voices]],
   events:order([hhmm(voices.text),'三個人報位'],[fan,'開風機'],[pass,'白鳥通過圓心'],[land,'白鳥落地'])};
 }
};
function verify(id,c){
 const view=observe(c),solve=models[id];
 const {matches,events,proof,questions}=solve(view);
 const winner=one(matches,id+' candidates');
 assert.deepEqual(solve({...view,people:view.people.slice().reverse()}).matches,matches);
 // Only consult the keyed solution after computing a result independently.
 assert.equal(c.people[c.culprit].name,winner);
 assert.deepEqual(c.events,events);
 assert.deepEqual(c.proof.slice().sort(),proof.map(d=>d.id).sort());
 assert.equal(questions.length,c.challenges.length);
 for(const [line,doc] of questions){
  const ch=one(c.challenges.filter(q=>q.line===line.ref),id+' line '+line.ref);
  assert(c.required.includes(ch.id));
  assert.deepEqual(ch.pair,[doc.id]);
  assert.deepEqual(ch.verify,[doc.id]);
  assert(!ch.alternatives?.length&&ch.guide&&ch.gap);
 }
 return [winner,proof.map(d=>d.id).join('+'),questions.map(([l,d])=>l.ref+'='+d.id).join(' ')];
}
assert.deepEqual(Object.keys(models).sort(),Object.keys(cases).sort());
for(const [id,c] of Object.entries(cases))console.log('PASS',id,...verify(id,c));
if(process.argv.includes('--negative')){
 // Negative controls change displayed text in disposable copies only.
 const probes={
  quick:['receipt','028','017'],buns:['bag','應裝　5','應裝　6'],bus:['phone','22:50','22:52'],
  bloom:['card','家姐可晴、細佬阿康','家姐阿康、細佬可晴'],photo:['book','燈塔喺左邊','燈塔喺右邊'],
  laundry:['book','月牙紋　圓鈕','月牙紋　方鈕'],court:['phone','甲會籍','乙會籍'],kite:['radio','東架　曼老師','西架　曼老師']
 };
 for(const [id,[key,word,replacement]] of Object.entries(probes)){
  const c=structuredClone(cases[id]),d=c.items[key];
  assert(d.body.includes(word));
  d.body=d.body.replace(word,replacement);
  assert.throws(()=>verify(id,c),{code:'ERR_ASSERTION'},id+' changed clue undetected');
  console.log('DETECTED',id,key,word,'→',replacement);
 }
}
