// Run from the QA folder. Redirect stdout to the private handoff document.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const read=k=>fs.readFileSync(path.join(root,k),'utf8');
const list=[...read('index.html').matchAll(/<script defer src="([\w-]+\.js)/g)].map(m=>m[1]);
const {cases,world}=vm.runInNewContext(['const cases=Object.create(null)',...list.slice(0,list.indexOf('world.js')+1).map(read),'({cases,world})'].join('\n;\n'));
const out=console.log;
const groups=['kowloon','island','north','isles'];
const all=Object.keys(cases).filter(k=>world[k].props).sort((k,l)=>groups.indexOf(world[k].zone)-groups.indexOf(world[l].zone)||world[k].stars-world[l].stars);
const text=s=>String(s).replaceAll('\n','<br>').replaceAll('|','&#124;');
const art={press:'檢色枱上嘅三色印台，戲飛背面向上',stage:'錦盒閂實，台邊竹棚同布幕',tram:'電車窗框同雲吞舖熱氣，唔見字貼',market:'海味舖磅枱、銀罐、酒紅禮袋，唔出數字',pitch:'光槍攤位遠景，所有靶未亮',broth:'宴會廳三隻煲，牌仲蓋住，冇金帶',kiln:'海浪碗側面，唔見內壁',reef:'艇棚繫住一隻艇，冇磅單數字'};
out(`# 香城私家偵探 · 第二輪製作冊
**內部使用，包含完整解答。** 資產對照以現行分支檔名及座標為準。繪圖指引及作者底稿保留初稿構想，實際構圖以附圖為準。正文用劇本自動排出，尾附按案撰寫的真相、口供核對及繪圖細節。時間為設計估計。

## 共用規格

- 首頁保持四區及原有八宗入門委託。新增八張正式委託封面，每張方圖套用於 2:1 橫幅，重點在中央 40%，兼容窄列表、案情橫幅及失敗頁灰階裁切。唔可畫出答案、證物數值或嫌疑人犯案。
- 各案兩個現場，上下拼成一張方形 WebP，上方第一現場、下方第二現場。下表由左至右，座標依序為中心 X、Y、闊、高，按單一現場百分比計。場景底圖先留物件位置，成圖必須有對應物件。大件物件切勿跨進隔壁熱點，點擊區最少 44 × 44 CSS px。近鏡、記事簿及分鏡使用同一證物識別碼。
- 每案三人同場。交付正面半身頭像，一行三格，排列跟人物表，圓裁保留眼睛、髮型、眼鏡等。事件照中要保持衣着與手勢一致。沿用兩位主角指證、結案及失敗流程，唔需要新主角、影片或聲音。
- 證物近鏡建議 1200 × 600 原畫或向量示意。原畫唔生成文字。使用現有 exhibit 文字層，標題在彈窗頂列，來源與時刻在上帶，正文在圖下，補充在「仔細查閱」。按表逐字保留所有符號和換行。需要定位嘅字另用同一資料欄疊到圖中，避免複製一份死字。窄屏文字可換行、可放大，數字唔好縮成底圖細字。
- 重現真相每幕指定證物來源，首行標題，次行字幕。每個位置以玩家未結案前已經睇到嘅事實作準，唔可由揭曉新增必要條件。劇情影片及證人口述均以文字紀錄代表。片段重建用靜態分格；今輪未製作影像或配音。
- 以 sets.js 設定場景、人物及圖層，以 plates.js 繪圖。核對線索文字、構圖、熱點、筆記縮圖、揭曉裁圖及兩種主角，再重跑全部測試。所有新案驗收完先考慮合併。`);
for(const k of all){
 const c=cases[k],w=world[k],pair=keys=>keys.map(x=>c.items[x].title).join(' ＋ ');
 out(`\n## 《${c.title}》 · ${k} · ${w.district} · ${w.stars} 星 · ${w.duration} 分鐘\n\n檔案 art/${w.poster}.webp、art/${k}-rooms.webp、art/${w.cast[0]}.webp 第 ${w.cast[1]+1} 行。原構圖方向為${art[k]}。\n\n${c.hook}\n\n**${c.location} · ${c.room}**　${c.intro}\n`);
 out('| 人物 | 頭像及服裝 | 開場口供 |\n|---|---|---|');
 c.people.forEach((p,i)=>out(`| ${p.name} · ${p.role} | ${w.castNotes[i]} | ${p.lines.join('<br>')} |`));
 for(const [i,p] of c.places.entries()){
  out(`\n### ${p.name}\n\n${w.backdrops[i]}\n\n場景提示「${p.scene}」\n\n| 熱點及範圍 % | 標題及來源 | 正文 | 展開文字 |\n|---|---|---|---|`);
  p.items.forEach((key,j)=>{
   const a=c.items[key];
   out(`| ${key} · ${w.props[key]}<br>${w.rooms[i][j].join(' / ')} | ${a.title}<br>${a.kind} | ${text(a.body)} | ${text(a.extra||'—')} |`);
  });
 }
 out('\n### 口供與證據鏈\n');
 for(const [i,q] of c.challenges.entries()){
  const [who,l]=q.line.split(':'),src=c.challenges.find(t=>t.id===who);
  const [n,line]=src?src.responses[l]:[Number(who),c.people[who].lines[l]];
  out(`${i+1}. ${c.people[n].name}「${line}」 → ${[q.pair,...(q.alternatives||[])].map(pair).join(' 或 ')}。追問「${q.why}」\n`);
  q.responses.forEach(([p,t])=>out(`   - ${c.people[p].name}「${t}」`));out('');
 }
 out(`正序為${c.events.join(' → ')}。\n\n${c.question} **${c.people[c.culprit].name}**。\n\n${c.proofPrompt} **${pair(c.proof)}**。\n\n### 分鏡及字幕\n`);
 c.reveal.forEach(([h,t],i)=>out(`${i+1}. ${w.frames[i]} · **${h}**　${t}`));
 out('\n後記　'+c.epilogue);
}
out('\n# 作者底稿 · 口供真偽、排除理由及逐件畫面禁忌\n');
for(const file of ['harbourside','arcades','bays','workshops'])out(read('.github/qa/'+file+'.md'));
