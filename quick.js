'use strict';
// Short, independent tutorial case at the record shop before the main case.
{
const f={albums:[['夜航','017'],['回家','028']],get signed(){return this.albums[1][1]},recipient:'阿欣'};
cases.quick={
  facts:f,
 title:'拎錯嘅唱片',location:'夜曲唱片',room:'收銀處',
 hook:'一張留起嘅唱片唔見咗。三句口供，三件證物，搵返佢。',
 intro:`客人訂咗《${f.albums[1][0]}》，但貨架空咗。啱啱得三個人喺舖頭。`,
 question:`邊個拎錯咗《${f.albums[1][0]}》？`,
 people:[
  {name:'森叔',role:'唱片舖老闆',lines:[`我留咗《${f.albums[1][0]}》畀客人。`],miss:'先對吓唱片同收據。'},
  {name:`${f.recipient}`,role:'唱片收藏家',lines:[`我只係攞咗《${f.albums[0][0]}》，冇攞《${f.albums[1][0]}》。`],miss:'我收到嗰張唱片係咩編號？'},
  {name:'樂仔',role:'幫手執舖',lines:['我淨係執枱，冇買唱片。'],miss:'有冇我取貨嘅記錄？'}
 ],
 places:[{name:'收銀枱',scene:'撳微光查看店規、收據同唱片編號。',items:['policy','receipt','albums']}],
 items:{
  policy:{title:'取貨店規',kind:'本店守則',body:'職員掃描唱片封套上嘅編號，收據自動列印。取貨人親自簽收，先可以拎走唱片。'},
  receipt:{title:'取貨收據',kind:'今日 · 已簽收',body:`取貨人：${f.recipient}　\n唱片編號：${f.signed}`},
  albums:{title:'唱片目錄',kind:'唱片架 · 唯一編號',body:`《${f.albums[0][0]}》${f.albums[0][1]}　\n《${f.albums[1][0]}》${f.albums[1][1]}`}
 },
 challenges:[{id:'wrong-record',line:'1:0',pair:['receipt','albums'],verify:['receipt','albums'],why:`張收據印住 ${f.signed}，對返目錄，係邊張唱片？`,responses:[[1,'吓！原來我冇睇清封套，真係拎錯咗。']]}],
 required:['wrong-record'],need:'對比收據同唱片目錄，搵出邊句口供對唔上。',
 events:[],orderHint:'先睇編號，再對收據。',culprit:1,
 wrong:['森叔留起咗唱片。睇吓實際邊個簽收。','','樂仔冇取貨紀錄。再對收據。'],
 proof:['receipt','albums'],proofPrompt:'邊兩件證物可以證明你嘅指控？',
 gaps:{receipt:'要知道邊個簽收、拎走邊個編號。',albums:'要知道編號對應邊張唱片。'},
 bonds:['熟客','一齊執舖','認識多年'],timeline:[`留起《${f.albums[1][0]}》`,'簽收唱片','執枱'],
 suspectHints:[`收據上面嘅 ${f.signed} 係邊張唱片？對一對目錄，睇吓邊句口供唔啱。`],
 reveal:[['編號出賣咗佢',`${f.recipient}簽收 ${f.signed} 號唱片。${f.signed} 係《${f.albums[1][0]}》，唔係《${f.albums[0][0]}》。`],['只係拎錯',`${f.recipient}打開個袋，拎返張唱片畀森叔。原來森叔同${f.recipient}都淨係顧住對編號，冇睇清唱片名。`]],
 epilogue:'森叔笑住話：「今次請你飲汽水，下次記得睇封套呀。」'
};
}
