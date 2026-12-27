'use strict';
// Short, independent tutorial case at the record shop before the main case.
{
const f={albums:[['夜航','017'],['回家','028']],get signed(){return this.albums[1][1]},recipient:'阿欣'};
cases.quick={
  facts:f,
 title:'拎錯嘅唱片',location:'夜曲唱片',room:'收銀處',
 hook:'一張留起嘅唱片唔見咗。三句口供，三件證物，搵返佢。',
 intro:`客人訂咗《${f.albums[1][0]}》，唯一一張現貨唔見咗。今日得一個人簽收過唱片。`,
 question:`邊個拎錯咗《${f.albums[1][0]}》？`,
 people:[
  {name:'森叔',role:'唱片舖老闆',lines:[`我留咗《${f.albums[1][0]}》畀客人。`],miss:'先對吓唱片同收據。'},
  {name:`${f.recipient}`,role:'唱片收藏家',lines:[`我嚟拎《${f.albums[0][0]}》，簽收嗰張係 ${f.albums[0][1]} 號。`],miss:'我講緊自己簽收嗰張。'},
  {name:'樂仔',role:'幫手執舖',lines:['我淨係執枱，冇買唱片。'],miss:'有冇我取貨嘅記錄？'}
 ],
 places:[{name:'收銀枱',scene:'撳微光查看店規、收據同唱片編號。',items:['policy','receipt','albums']}],
 items:{
  policy:{title:'取貨店規',kind:'本店守則',body:'職員掃描唱片封套上嘅編號，收據自動列印。取貨人親自簽收，當面拎走掃過嗰張，唔可以調換。'},
  receipt:{title:'取貨收據',kind:'今日 · 已簽收',body:`取貨人：${f.recipient}　\n唱片編號：${f.signed}`},
  albums:{title:'唱片目錄',kind:'唱片架 · 唯一編號',body:`《${f.albums[0][0]}》${f.albums[0][1]}　\n《${f.albums[1][0]}》${f.albums[1][1]}`}
 },
 challenges:[{id:'wrong-record',line:'1:0',pair:['receipt'],verify:['receipt'],
  guide:'核實當事人簽收嘅編號。',gap:'知道唱片叫咩名、點樣取貨，都未證實佢簽收過邊個編號。',
  why:`你話自己簽收 ${f.albums[0][1]} 號，點解簽名旁邊寫住 ${f.signed}？`,
  responses:[[1,'真係我簽嘅。我淨係顧住簽名，冇睇清楚個號碼。']]}],
 required:['wrong-record'],need:'有人講過自己簽收咗邊個編號。對一對本人嘅取貨紀錄。',
 events:[],orderHint:'先睇編號，再對收據。',culprit:1,
 wrong:['森叔留起咗唱片。睇吓實際邊個簽收。','','樂仔冇取貨紀錄。再對收據。'],
 proof:['receipt','albums'],proofPrompt:'一件證明邊個簽收，另一件證明佢拎走邊張唱片。',
 gaps:{receipt:'要知道邊個簽收、拎走邊個編號。',albums:'要知道編號對應邊張唱片。'},
 bonds:['熟客','一齊執舖','認識多年'],timeline:[`留起《${f.albums[1][0]}》`,'簽收唱片','執枱'],
 suspectHints:[`邊個講過自己簽收嗰張係幾多號？點樣查到佢有冇記錯？`],
 reveal:[['編號出賣咗佢',`${f.recipient}簽收 ${f.signed} 號唱片。${f.signed} 係《${f.albums[1][0]}》，唔係《${f.albums[0][0]}》。`],['只係拎錯',`${f.recipient}打開個袋，拎返張唱片畀森叔。「我想買嘅明明係《${f.albums[0][0]}》，下次一定睇清楚先簽。」`]],
 epilogue:'森叔笑住話：「今次請你飲汽水，下次記得睇封套呀。」'
};
}
