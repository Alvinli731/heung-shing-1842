'use strict';
// Hand-authored models for the earlier seven cases. No access to the judge,
// the hidden facts or the solution until after the deductions. Test the actual
// visible statements, including the video unlocked by interviewing 玉姐.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const root=process.argv.slice(2).find(a=>!a.startsWith('--')) || path.join(__dirname,'../..');
const names=['tape','tea','school','cinema','estate','light','ferry'];
const code=['voices',...names].map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8'));
const cases=JSON.parse(JSON.stringify(vm.runInNewContext(['const cases={}',...code,'cases'].join('\n;\n'))));
const one=arr=>{assert.equal(arr.length,1,JSON.stringify(arr));return arr[0]};
const get=(text,re)=>{const match=text.match(re);assert(match,String(re));return match[1]};
const sec=t=>{const [h,m,s=0]=t.split(':').map(Number);return h*3600+m*60+s};
const chronology=(times,labels)=>{
 assert(times.every((t,i)=>i===0||t>times[i-1]),times.join(','));
 return labels;
};
const models={
 tape(d,people){
  const notes=d.notes.split('\n').slice(2).filter(Boolean);
  const labels=notes.map(n=>Number(get(n,/^(\d+) 號/)));
  assert(d.rules.includes('一真兩假')&&d.rules.includes('只適用於櫃門上三張便條'));
  const locker=one(labels.filter(x=>notes.filter(n=>{
    const target=Number(get(n,/喺 (\d+) 號/));return n.includes('唔喺')?x!==target:x===target;
  }).length===1));
  const seal=get(d.ticket,/有(.+?)形缺口/);
  assert(d.keys.includes('只認本人指紋')&&d.keys.includes('封口完整'));
  const who=one(people.filter(n=>d.keys.includes(n+'領'+seal+'印')));
  const times=[get(d.keys,/(\d+:\d+) 清空/),get(d.keys,/(\d+:\d+) 森叔/),get(d.ticket,/(\d+:\d+)/)].map(sec);
  return [who,['ticket','keys'],chronology([...times,86400+900],['三櫃清空，派發腕匙','森叔宣布清貨','母帶 M1 入櫃','森叔報失母帶']),locker];
 },
 tea(d,people){
  assert(d.cam.includes('掌心向鏡頭')&&d.cam.includes('藍帶')&&d.cam.includes('「福」'));
  assert(d.mirror.includes('透過卡位嗰塊平面鏡')&&d.phone.includes('封口全部完好'));
  const thumb=get(d.cam,/拇指喺畫面(.)邊/);
  const side=thumb==='左'?'右':'左';
  const who=one(people.filter(n=>new RegExp(n+'[^，。]*'+side+'腕').test(d.phone)));
  assert(d.jar.includes('三點十分準時放入樽')&&d.jar.includes('「福」'));
  const times=[get(d.phone,/(\d+:\d+) 合照/),get(d.phone,/(\d+:\d+) 東叔/),'15:10',get(d.cam,/(\d+:\d+)/)].map(sec);
  return [who,['cam','phone'],chronology(times,['三個人戴住手帶影合照','有人拆開找續錢嗰封利是','退休禮放入玻璃樽','有人伸手拎走退休禮'])];
 },
 school(d,people){
  const at=get(d.play,/(\d+:\d+:\d+)　輸出/);
  const mode=get(d.play,/啟動碼：(\w+)/);
  assert(d.video.includes(at)&&d.splice.includes(mode+' 只限親手按')&&d.key.includes('唯一出入口，冇人出入'));
  assert(sec(get(d.key,/(\d+:\d+) 清場/))<sec(at)&&sec(at)<sec(get(d.key,/(\d+:\d+) 嘉敏出嚟/)));
  assert(d.voice.includes('海報')&&d.splice.includes('01:06–01:08')&&d.play.includes('4 秒'));
  const who=one(people.filter(n=>d.key.includes('只留'+n)));
  const times=[get(d.score,/(\d+:\d+) 批示/),get(d.splice,/(\d+:\d+) 儲存/),at,get(d.splice,/(\d+:\d+) 上載/)].map(sec);
  return [who,['play','key'],chronology(times,['校方決定照頒，押後覆核','兩段試咪拼成嘅新檔案儲存完成','全校喇叭播出「認錯」','六秒短片傳到班群組'])];
 },
 cinema(d,people){
  assert(d.photo.includes('半朵金線繡花')&&d.print.includes('純紅色填滿')&&d.film.includes('冇轉手')&&d.film.includes('開簾後冇人再掂過'));
  const ticket=get(d.edge,/只有 (\d+) 號/);
  const who=one(people.filter(n=>d.film.includes(ticket+' 號票尾，'+n+'接過')));
  assert(d.sale.includes(get(d.pay,/編號 (\w+)/)));
  assert(sec(get(d.pay,/(\d+:\d+)　交易完成/))<sec(get(d.gold,/(\d+:\d+)　原畫夾好/)));
  assert(/掛好後.*先後.*票尾.*入咗簾.*最後一次閃燈/.test(d.film));
  return [who,['edge','film'],['賣家收到紀念版訂金','畫師將原畫夾好喺影相位','最後一位員工領取紀念版','有人用紀念版換走原畫']];
 },
 estate(d,people){
  assert(d.mail.includes('只可以由背門拎走')&&d.mail.includes('東廊')&&d.shutter.includes('冇斷過'));
  assert(d.plan.includes('要過 F 閘')&&d.cam.includes('冇其他人入去'));
  const location=get(d.plan,/。(.+?)位係青梯，直達東廊/);
  const who=one(people.filter(n=>d.cam.includes(n+'踏上'+location)));
  const times=[get(d.shutter,/(\d+:\d+) 落閘/),get(d.radio,/(\d+:\d+)「聯署/),get(d.cam,/(\d+:\d+) 明仔/),get(d.radio,/(\d+:\d+)「等陣/),get(d.cam,/(\d+:\d+) 先各自/),get(d.shutter,/(\d+:\d+) 檢查/)].map(sec);
  return [who,['plan','cam'],chronology(times,['工程人員落閘貼封條','保安望到聯署信跌到箱底','三個人分頭行入通道','有人打開背門取信'])];
 },
 light(d,people){
  const update=sec(get(d.panel,/(\d+:\d+:\d+) 復光/));
  const pulled=update-Number(get(d.plan,/慢 (\d+) 秒/));
  const mass=Number(get(d.rabbit,/榜上 (\d+) 克/))-Number(get(d.rabbit,/數到 (\d+) 粒/))*Number(get(d.rabbit,/實測 (\d+) 克/));
  assert.equal(mass,Number(get(d.cord,/實重 (\d+) 克/)));
  assert(d.panel.includes('鎖定 D 模式')&&d.plan.includes('只可喺房內用手拉')&&d.phone.includes('三條都完整'));
  const visits=Array.from(d.laptop.matchAll(/([ABC])　([\d:]+) – ([\d:]+)/g));
  const card=one(visits.filter(([,k,start,end])=>sec(start)<pulled&&pulled<sec(end)))[1];
  const who=one(people.filter(n=>d.phone.includes(n+'扣住 '+card)));
  const times=[sec(get(d.box,/(\d+:\d+) 家朗/)),sec(get(d.phone,/(\d+:\d+) 三人/)),sec(get(d.rabbit,/(\d+:\d+) 封口/)),pulled,sec(get(d.panel,/(\d+:\d+:\d+) 熄燈/)),update];
  return [who,['laptop','phone'],chronology(times,['技工簽領校磅袋','主辦方扣實三人嘅工作證','兔燈封票，停止收珠','有人拉開滑閂，吊袋加重','舞台熄燈十秒','復光，大榜跳至 650 克'])];
 },
 ferry(d,people,video){
  assert(d.gate.includes('東、西廊各入一人')&&d.gate.includes('中間唔通')&&d.gate.includes('喺閘外')&&d.key.includes('封帶完好'));
  const eye=get(video,/淨係(.)海豚隻眼閃紅光/);
  const route=get(d.panel,new RegExp('(.)廊手柄 → '+eye+'海豚眼'));
  const owner=get(d.key,/交畀(..)。/);
  assert(d.key.includes('唯一一條')&&d.gate.includes('東閘用匙開過一次'));
  const observer=get(video,/^（孫仔錄低嘅視像冇剪接。(..)身後/);
  const who=one(people.filter(n=>n!==owner&&(n===observer)===video.includes('身後係'+route+'廊牌')));
  const times=[get(d.note,/(\d+:\d+) 阿媽/),get(d.gate,/(\d+:\d+) 東、西/),get(d.log,/(\d+:\d+) 解開/),get(d.log,/(\d+:\d+) 緊急鐘/),get(d.gate,/直至 (\d+:\d+)/),get(d.log,/(\d+:\d+) 接獲/)].map(sec);
  assert(d.log.includes('鐘響，叫船員綁返好'));
  return [who,['panel','gate'],chronology(times,['船員解開船頭纜','送客廊響起緊急鐘','船員綁返好條纜，搜索水面','船長收到大風停航令'])];
 }
};
for(const k of names){
 const c=cases[k],people=c.people.map(p=>p.name);
 const docs=Object.fromEntries(Object.entries(c.items).map(([id,a])=>[id,[a.title,a.kind,a.body,a.extra].join('\n')]));
 const video=k==='ferry'?c.challenges.find(q=>q.id==='eye').responses[1][1]:'';
 const solve=d=>models[k](d,people,video);
 const [who,proof,events,locker]=solve(docs);
 assert.equal(who,c.people[c.culprit].name);
 assert.equal(who,models[k](docs,[...people].reverse(),video)[0]);
 assert.deepEqual(events,c.events);
 assert.deepEqual(proof.sort(),[...c.proof].sort());
 assert.equal(locker,c.choice?.answer);
 // Each final proof supplies one of the requested roles; other supporting
 // premises may already be established via mandatory interviews.
 for(const item of proof)assert.throws(()=>solve({...docs,[item]:''}),assert.AssertionError);
 console.log('PASS',k,who,proof.join('+'),locker||'',events.join(' → '));
}
