'use strict';
// node .github/qa/matrix.cjs > matrix.md  (author-only spoilers)
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..');
const read=k=>fs.readFileSync(path.join(root,k),'utf8');
const files=Array.from(read('index.html').matchAll(/<script defer src="([\w-]+\.js)/g),m=>m[1]);
const {world,cases}=vm.runInNewContext(['const cases={}',...files.slice(0,files.indexOf('world.js')+1).map(read),'({world,cases})'].join('\n;\n'));
const ids=Object.keys(cases).sort((a,b)=>world[a].stars-world[b].stars);
const out=console.log;
const pending={
 quick:'保留 017 ／ 028 前置零及本人簽收，無需重畫。',
 buns:'保留 17 號單，單價及簽名以點開後文字為準。',
 bus:'手機減反光。補 22:58、23:00 站鐘片段，保留四分鐘時差。',
 bloom:'兩通電話係謄本，補畫要分開 11:15 黃花及 11:16 粉紅花。',
 photo:'保留右塔相紙及左塔預覽，唔好反轉已正確嘅圖。',
 laundry:'補衫袖左右對照，胸鈕唔當袖鈕。',
 court:'接待鈴底規則、會員寄存卡可做近鏡，保留本人認證。',
 kite:'對講機係謄本。箭咀指東，風向西吹，報位同飛行要分開。',
 tape:'保留三道門原文，對照樣本同本人腕匙分開，語音仍屬試聽。',
 school:'保留 R17 進度 63/120。試咪只係抄錄，補聲或波形要按段落。',
 tea:'欠本人右腕近照、拆雙喜圖。只翻轉鏡框內範圍，備忘明訂 15:10。',
 cinema:'補右上缺角、金線連續繡花及 37 號紙纖維，片段由交紙至開簾。',
 estate:'補 18:01 三入口同框，黃梯 F 閘封條不可缺。對講機只得抄錄。',
 light:'補托板、吊袋受力前後及 A/C/B 真實佩戴相。鼓聲唔等於綵排片。',
 ferry:'補雙廊分隔、孫仔視像西廊牌，細眼在鐘響時先閃紅。',
 press:'合照仍係座位圖，補三人正面同三個工作位。保留黑壓紅、紅壓藍。',
 tram:'原片係兩幅圖解，兩間舖要換景，字貼大小同位置不變。',
 pitch:'圓形道具易同九格命中屏混淆。改為明確嘅陳列品或移除。',
 kiln:'補碗內壁封釉反光及兩塊試片特寫，現有向量圖保留。',
 stage:'封面欠兩端手柄。連拍現為手位示意，需畫兩彎鬚、三直羽。',
 market:'封面禮罐改為同場景一致銀罐橙蓋，直播同剪帶片目前得摘要。',
 reef:'補白聯留空、黃粉複寫壓痕，交接片段唔可以睇到筆跡。',
 broth:'封面分清雙耳、單耳、無耳，另補工作服相同解扣動作。'
};
out('# 香城私家偵探 · 23 案推理及圖文稽核\n\n**作者用，含全部答案。** 遊戲唔載入呢份文件。以下先列最低質疑件數、結案要求同待做工作，再逐句列出已接受嘅所有配法。最後三份附表記錄每案時序、人物排除、替代答案及逐件圖文核對。');
out('\n## 結案與下一輪製作清單\n\n一星 11 句全部單件。二星 8 句中 7 句單件，寄存腕匙要兩件核實。兩星半 6 句各需兩件。三星以上 23 句用雙件。每句重複失敗只重示原因，另選證物即可再問。每案最終指控要兩件，建立喺先前已核實嘅事實之上。');
out('\n現有場景、證物圖解、文字記錄同動畫分鏡各自用途唔同。標作「補」嘅相片、錄音、錄影同特寫仍未製成。今輪冇生成新圖或新聲音。\n');
out('| 案件 | 星級 | 質疑件數（逐句） | 結案對象 | 結案雙證 | 現況及下一步 |\n|---|---:|---|---|---|---|');
for(const id of ids){
 const c=cases[id];
 if(!pending[id])throw Error(id);
 out('| '+[c.title,world[id].stars,c.challenges.map(q=>q.pair.length).join('、'),c.people[c.culprit].name+(c.choice?' ／ '+c.choice.answer+' 號':''),c.proof.map(k=>c.items[k].title).join(' ＋ '),pending[id]].join(' | ')+' |');
}
out('\n## 逐句質疑對照\n');
for(const id of ids){
 const c=cases[id];
 out('### '+c.title+' · '+id+'\n\n'+c.question+' '+c.proofPrompt+'\n');
 out('| 原話 | 可用證物 | 介面引導 | 錯配原因 |\n|---|---|---|---|');
 for(const q of c.challenges){
  const [who,i]=q.line.split(':'),old=c.challenges.find(ch=>ch.id===who);
  const [n,line]=old?old.responses[i]:[+who,c.people[who].lines[i]];
  const routes=[q.pair,...(q.alternatives||[])].map(set=>set.map(k=>c.items[k].title).join(' ＋ ')).join(' 或 ');
  out('| '+[c.people[n].name+'「'+line+'」',routes,q.guide,q.gap].join(' | ')+' |');
 }
 out('');
}
for(const group of ['rookie','original','new'])out(read('.github/qa/'+group+'-audit.md').trim()+'\n');
