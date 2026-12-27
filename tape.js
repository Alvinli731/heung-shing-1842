const slips={
 d17:'錄音帶唔喺 17 號櫃。',
 d24:'錄音帶喺 17 號櫃。',
 d36:'錄音帶唔喺 24 號櫃。'
};
const tapeLines=['uncle','fan','kid'].map(id=>[voices[id+'1'],voices[id+'2']]);
{
const f={deposit:'22:10',code:'M1',stamps:['方','星','半月'],issue:'21:00',notice:'22:00'};
cases.tape={
  facts:f,
 title:'尾班車之後',location:'夜曲唱片',room:'試音室',
 hook:'尾班車走咗，舊唱片舖仲未落閘。一盒母帶唔見咗，三道櫃門各多咗張便條。',
 intro:`石硤尾，凌晨零時十五分。聽朝交吉嘅夜曲唱片報失唯一一盒演唱會母帶 ${f.code}。今晚舖頭得呢三個人。試音室仲播緊舊歌，先聽吓佢哋點講。`,
 question:'邊個親手收埋母帶？',
 choice:{title:'母帶喺邊一格？',options:[17,24,36],answer:24,hint:'逐個櫃代入。17 同 24 嗰兩張永遠一真一假，第三張仲可唔可以係真？'},
 people:[
  {name:'森叔',role:'唱片舖老闆',lines:tapeLines[0],miss:'呢度睇唔出森叔講錯咗邊樣。'},
  {name:'阿欣',role:'唱片收藏家',lines:tapeLines[1],miss:'留意阿欣分別講過櫃門同自己買嘅嘢。'},
  {name:'樂仔',role:'幫手執舖',lines:tapeLines[2],miss:'要分清楚櫃門嘅位置同用過櫃嘅人。'}
 ],
 places:[
  {name:'寄存區',scene:'逐道櫃門撳入去，抄齊三張便條。',items:Object.keys(slips)},
  {name:'收銀枱',scene:'枱面留低幾樣嘢，連店規背面都要睇。',items:['rules','ticket','keys']}
 ],
 items:{
  notes:{title:'三張便條',kind:'寄存機自動出紙',body:Object.entries(slips).map(([k,v])=>`${k.slice(1)} 號櫃　「${v}」`).join('\n')},
  rules:{title:'店規背頁',kind:'舊式寄存遊戲',body:'遊戲只用呢三個櫃，共放一盒帶。入帶後自動上鎖，機器印出三張便條，必定一真兩假。',extra:'呢條規則只適用於櫃門上三張便條。人物口供要另行查證。三條個人匙都可以揀任一格，印記只認匙，唔認櫃。'},
  ticket:{title:'粉紅寄存紙',kind:`全晚唯一一筆 · ${f.deposit}`,body:`${f.code} 存入，右邊有${f.stamps[2]}形缺口。之後三道櫃門都冇開過。`,extra:'掃描器讀取帶盒編號，入帶者須親手用腕匙按實感應位，機器即場打出對應匙印。'},
  keys:{title:'派匙簿',kind:`收銀枱 · ${f.issue} 清空三櫃再派匙`,body:`森叔領${f.stamps[0]}印，阿欣領${f.stamps[1]}印，樂仔領${f.stamps[2]}印。三條匙只認本人指紋，報失時腕帶封口完整。`,extra:`枱上三條係對照樣本，冇感應晶片。腕匙一直扣喺本人手腕。${f.notice} 森叔喺簿尾寫低「聽朝全舖清貨」，即場通知兩人。`}
 },
 challenges:[
  {id:'contrary',guide:'佢話兩句都係假。對返嗰兩句原文。',gap:'知道有幾多句真，未證明佢估嗰兩句可唔可以一齊假。',line:'1:0',pair:['notes'],verify:['notes'],why:'17 同 24 呢兩張，一張話喺，一張話唔喺。',responses:[[1,voices.fan3]],audio:'fan3'},
  {id:'deposit',guide:'先查用過邊條匙，再查條匙屬於邊個。',gap:'櫃號同用匙嘅人係兩回事。要將今次用匙嘅紀錄對返本人。',line:'2:0',pair:['ticket','keys'],verify:['keys','ticket'],why:`寄存紙嘅${f.stamps[2]}印，對得上你嗰條腕匙。`,responses:[[2,voices.kid3]],audio:'kid3'}
 ],
 required:['contrary','deposit'],need:'有人估錯咗便條嘅真假，仲有人講過自己有冇用櫃。分開問清楚。',
 events:['三櫃清空，派發腕匙','森叔宣布清貨',`母帶 ${f.code} 入櫃`,'森叔報失母帶'],
 orderHint:'派匙簿有兩個時間。再比對寄存紙同凌晨報失嘅時間。',
 culprit:2,wrong:['老闆有匙，但佢嗰條會打出咩形狀？','估錯咗便條嘅真假，唔代表用過嗰條匙。',''],
 proof:['ticket','keys'],proofPrompt:'邊兩件實物可以證明邊個寄存？',
 gaps:{ticket:'要有入帶嗰刻機器打出嘅匙印，先知邊條匙用過。',keys:'知道匙印都要證明條匙扣住邊個，期間有冇轉手。'},
 bonds:['留起首版畀熟客','都鍾意聽舊現場錄音','睇住樂仔大'],
 timeline:[`${f.notice} 宣布清貨`,`${f.issue} 領取${f.stamps[1]}印匙`,`${f.issue} 領取${f.stamps[2]}匙`],
 suspectHints:['有人話兩張便條都係假。試吓將嗰兩句擺埋一齊讀。','寄存紙個缺口係匙印。對照派匙簿，再問嗰個話冇用櫃嘅人。'],
 reveal:[
  ['只限三張紙','一真兩假只限機器印嘅便條。17 話「唔喺 17」，24 話「喺 17」，互相矛盾，無論盒帶喺邊，已經用晒唯一一句真話。'],
  ['第三張必假','36 話「唔喺 24」必定係假，母帶喺 24 號櫃。放喺 17 會得出假、真、真，放喺 36 會得出真、假、真。只有 24 係真、假、假。'],
  ['櫃門冇講邊個',`${f.deposit} 寄存紙記低 ${f.code} 同${f.stamps[2]}印。森叔係${f.stamps[0]}印，阿欣係${f.stamps[1]}印。得樂仔條匙係${f.stamps[2]}，仲要本人指紋先用得。阿欣估錯，冇收埋盒帶。`],
  ['最後一首歌','森叔打開 24 號櫃。盒上寫住樂仔媽媽第一次登台嘅日子。清貨消息一出，樂仔就決定將母帶留低。']
 ],
 epilogue:'唱針抬起，卡式機咔一聲。捲帶慢慢轉，台下有人嗌安歌。今次，森叔喺帶盒貼咗張新紙仔。「非賣品」。'
};
}
