'use strict';
// Each case owns its evidence. The scene, close-ups, transcript and debrief use the same values.
{
const f={times:['07:40','07:41','07:42'],ticket:'17',quantity:6,price:8,reserved:1,customer:'羅太'};
const take=f.quantity-f.reserved;
const number=`${f.ticket} 號單`;
const count=['零','一','兩','三','四','五','六','七','八','九'];
const paid=count[f.quantity],packed=count[take];
cases.buns={
 facts:f,
 title:`少咗${count[f.reserved]}個菠蘿包`,location:'春雨餅家',room:'餅房門口',
 visual:{district:'佐敦',stars:1,duration:'2–3',skill:'睇清單據',
  pair:['畀咗錢，係咪一定要拎走？','試吓跟住同一張單，由畀錢睇到出袋。'],
  frames:['bag','book'],win:[`第${paid}個包，有人特登留起！`,'對返張單，呢一個包有去處㗎！'],fail:`第${paid}個包仲未有着落`},
 hook:`${f.customer}畀咗${paid}個菠蘿包嘅錢，紙袋得${packed}個。佢反而叫師傅唔使補。`,
 intro:`朝早返工時間，春雨餅家得一爐菠蘿包。郭師傅話要扣小棠錢，${f.customer}一手按住個紙袋。三個人企喺餅房門口，等你查清楚第${paid}個包去咗邊。`,
 question:`邊個親自要求留起第${paid}個包？`,
 people:[
  {name:'郭師傅',role:'烘焙師傅',lines:[`張貼紙明明叫小棠裝${paid}個，佢執漏咗一個。`],miss:'我講緊出袋嗰陣要裝幾多個。'},
  {name:'小棠',role:'店員',lines:['部機叫我入幾多個落袋，我就入幾多個。'],miss:'袋上面嗰張貼紙係部機印㗎。'},
  {name:f.customer,role:'街坊熟客',lines:[`我係畀咗${paid}個嘅錢。張單你哋睇吖。`],miss:'可唔可以唔好喺咁多人面前講？'}
 ],
 places:[{name:'餅店櫃枱',scene:'收銀機仲有張單，紙袋同登記簿就放喺隔籬。',items:['till','bag','book']}],
 items:{
  till:{title:'收銀機單據',style:'receipt',kind:`${f.times[0]} · ${number}`,body:`菠蘿包　${f.quantity} 個 × $${f.price}\n已付　$${f.quantity*f.price}　｜　顧客自取或寄存`},
  bag:{title:'紙袋貼紙',style:'ticket',kind:`${f.times[2]} · ${number}出袋紀錄`,body:`自取應裝　${take} 個\n出袋點算　${take} 個`},
  book:{title:'待用麵包簿',style:'log',kind:`${f.times[1]} · 顧客親筆確認`,body:`${number}　寄存 ${f.reserved} 個，送畀有需要嘅街坊。\n本人簽名　${f.customer}`,extra:'每筆寄存都由顧客親自提出同簽名，店員唔可以代簽。'}
 },
 challenges:[{id:'count',near:{till:'畀錢買幾多，唔一定全部即刻拎走。店員要跟邊個數執袋？',book:'寄存簿解釋咗點解要留包，但師傅話貼紙叫人裝六個。貼紙實際點寫？'},line:'0:0',pair:['bag'],verify:['bag'],
  guide:'核實店員收到嘅裝袋指示。',gap:'付款同寄存各有紀錄，仲未睇到店員接到嘅指示同實際裝袋數量。',
  why:'紙袋上面嘅「應裝」同「點算」兩個數有冇差？',
  responses:[[0,`咦，應裝${packed}個，出袋又係${packed}個。小棠，師傅錯怪咗你。`],[1,'留店嗰個，應該有人簽咗名㗎。']]}],
 required:['count'],need:'先核對執袋有冇出錯，留意邊個將兩個數當成同一樣嘢。',
 events:['收銀機印出付款單','有人簽名寄存麵包','紙袋點算完成'],
 orderHint:'三份紀錄都係同一張單，由最早嗰分鐘開始排。',
 culprit:2,wrong:[`師傅發現袋入面得${packed}個，但係邊個簽名要求留包？`,'小棠跟貼紙裝袋。要求寄存嗰個有冇留名？',''],
 proof:['till','book'],proofAlternatives:[['bag','book']],proofPrompt:'由付款或者出袋紀錄，對返同一張單。邊個親自要求寄存？',
 gaps:{till:`要由付款嗰一刻確認買齊${paid}個嘅係邊張單。`,book:'仲欠要求留包嗰個人嘅親筆簽名。'},
 bonds:['師傅同店員','日日見面','識咗十幾年'],timeline:['出袋後點算',`${f.times[2]} 裝好${packed}個包`,`${f.times[0]} 付款`],
 suspectHints:['買咗幾多，同拎走幾多，一定一樣咩？','睇清楚部機叫店員裝幾多個，同佢入咗幾多個落袋。'],
 reveal:[
  [`${packed}個就啱`,`${number}收${paid}個錢，貼紙只叫小棠裝${packed}個。實數又係${packed}個，冇執漏。`],
  ['留低嘅一份早餐',`同一張單喺麵包簿有${f.customer}親筆簽名。得顧客可以提出寄存，郭師傅同小棠都代唔到。「我以前返早更，都食過人哋留低嘅包㗎。」`]
 ],
 epilogue:`${f.customer}行到門口又回頭。「嗰個趁熱畀人吖，凍咗塊皮就冇咁脆。」`
};
}

{
const f={clock:'22:54',phone:'22:50',cam:'23:00',arrived:'22:58',scheduled:'23:00',
 visits:[['達哥','22:55','22:57'],['阿皓','22:57','22:59'],['美姐','22:59','23:01']]};
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const delta=minutes(f.clock)-minutes(f.phone);
const corrected=t=>new Date((minutes(t)-delta)*60000).toISOString().slice(11,16);
const actual=corrected(f.cam),arrival=corrected(f.arrived);
const [driver,courier,chief]=f.visits;
cases.bus={
 facts:f,
 title:'早到嘅尾班車',location:'青峰小巴站',room:'站長室',
 visual:{district:'旺角',stars:1,duration:'3–4',skill:'校準時間',
  pair:['兩個鐘都行緊，未必同一時間。','先揀一個可靠嘅時間做準。'],
  frames:['clock','cam','board'],win:['個鐘快咗，留遮嗰個走唔甩！','對準時間，嗰分鐘得你喺車上！'],fail:'紅遮仲等緊人嚟認'},
 hook:'尾班小巴早到，行李架多咗把紅遮。三個人入過車廂，個個話唔使落招領簿。',
 intro:`旺角落大雨，青峰線尾班車原定 ${f.scheduled} 返站。司機落車之後，車廂鏡頭影到有人放低紅遮。得三個人先後上過車，依家都喺站長室。`,
 question:'邊個將紅遮放上行李架？',
 people:[
  {name:chief[0],role:'站長',lines:[`我記得部電話寫住，我係 ${f.clock} 影張校時相㗎。`],miss:'我講緊部手機自己記低嘅時間。'},
  {name:driver[0],role:'尾班車司機',lines:['我停好車就落咗去簽到，跟住先返上車。'],miss:'你睇清楚我係第幾個上返去？'},
  {name:courier[0],role:'派件員',lines:['我上去收件嗰陣，紅遮已經喺度。'],miss:'嗰陣仲未到十一點喎。'}
 ],
 places:[{name:'調度枱',scene:'車站用緊兩套報時系統，埋枱睇清楚。',items:['clock','board','cam','phone']}],
 items:{
  clock:{title:'站鐘校時相',style:'memo',kind:'掛鐘旁 · 相片 A 嘅讀數',body:`站鐘　${f.clock}\n錄影時間跟站鐘。兩者全晚同步，步速正常，冇調過。`},
  board:{title:'交更夾板',style:'log',kind:'車門拍卡 · 網絡時間',body:f.visits.map(([name,from,to])=>`${from}–${to}　${name}`).join('\n'),extra:'每段時間車廂都只得紀錄上嗰一個人。'},
  cam:{title:'行李架片段',style:'video',kind:'車廂鏡頭 · 站鐘時間',body:`${f.arrived}　尾班車返站，架上空空如也。\n${f.cam}　車入面有人將紅遮放上架，影唔到面。`},
  phone:{title:'手機相片資料',style:'photo',kind:`${chief[0]}手機 · 相片 A`,body:`拍攝時刻　${f.phone}\n網絡自動對時，同車門拍卡用同一個鐘。`}
 },
 challenges:[
  {id:'sync',line:'0:0',pair:['phone'],verify:['phone'],
   guide:'分清電話記錄嘅時刻同相入面嘅時刻。',gap:'影到嘅時間同撳快門嘅時間未必一樣。我要查電話自動記低嗰個。',
   why:`部電話記低嘅拍攝時間係 ${f.phone}，點解你話係 ${f.clock}？`,
   responses:[[0,'係喎！我將鐘面同部電話嘅時間撈亂咗。睇片記得對返個鐘。'],[1,'我拍卡返上車嗰陣已經過咗十一點，乜都冇留低。']]},
  {id:'drop',near:{cam:'畫面見到把遮，但睇唔到人面。佢話自己幾時拍卡？'},line:'sync:1',pair:['board'],verify:['board'],
   guide:'核實佢返上車拍卡嗰一刻。',gap:'知道車幾點返站，仲未證明邊個幾點拍卡返上車。',
   why:`拍卡紀錄話你 ${driver[1]} 就返上車。嗰陣都未到十一點喎？`,
   responses:[[1,'好啦，我係早咗上車。不過你有冇睇清楚條片係用邊個鐘㗎？']]}
 ],
 required:['sync','drop'],need:'先查拍照時間，再追問插話嗰個人幾點拍卡返上車。',
 events:['站長影低站鐘','尾班車返站','紅遮放上行李架'],
 orderHint:'拍照用手機時間，錄影用站鐘。記得成段片一齊校正。',
 culprit:1,wrong:[`表面睇似撞正${chief[0]}上車。車門紀錄用邊個鐘？`,'',`${courier[0]}係第二個入車廂，佢嗰段時間同校正後嘅片段吻唔吻合？`],
 proof:['cam','board'],proofPrompt:'校準時間後，邊兩件證物可以將放遮嗰一刻對返車入面嗰個人？',
 gaps:{cam:'要知道放低紅遮嗰一刻，鏡頭顯示幾點。',board:'要有嗰刻唯一喺車廂入面嘅人嘅紀錄。'},
 bonds:['站長同司機','同線交件','負責對件'],timeline:[`${f.phone} 拍照`,`${driver[1]} 返上車`,`${courier[1]} 上車收件`],
 suspectHints:['同一張校時相，影到嘅鐘同檔案時間係咪一致？','個站鐘行快咗，片段時間要加定減？追問插話嗰個人。'],
 reveal:[
  [`早咗 ${minutes(f.scheduled)-minutes(arrival)} 分鐘`,`相片 A 喺 ${f.phone} 影，站鐘已經係 ${f.clock}。錄影快 ${delta} 分鐘，小巴 ${arrival} 就返到。`],
  ['放遮嗰一刻',`影片顯示 ${f.cam}，即係拍卡時間 ${actual}。${courier[0]}要到 ${courier[1]} 先上車，${chief[0]}仲遲。`],
  ['留畀下一更',`${actual} 喺車廂嘅得${driver[0]}。「聽朝我老竇揸頭班車，成日唔記得帶遮。公司唔准借架車擺私人物品，我先至唔敢認。」`]
 ],
 epilogue:`${chief[0]}拎起把遮，放入當值櫃。「聽朝我親手交畀佢。你自己點返去呀？」`
};
}

{
const f={time:'11:00',hold:'11:15',send:'11:16',teacher:'黎老師',yellow:'黃向日葵',pink:'粉紅玫瑰',elder:'可晴',younger:'阿康'};
cases.bloom={
 facts:f,
 title:'唔送得嘅花',location:'芝蘭花檔',room:'包花間',
 visual:{district:'太子',stars:1,duration:'3–4',skill:'分清說話對象',
  pair:['同一個「送」字，可以有兩種意思。','兩個電話，先分清楚講緊邊一束。'],
  frames:['bouquet','card'],win:['嗰聲「細佬」，已經話咗畀我知係你！','對返稱呼，打嗰通電話嘅係你！'],fail:'送花車仲喺門口等緊'},
 hook:'花墟送貨車等緊開。隔一分鐘兩個電話，一個叫停，一個話照送。',
 intro:'芬姨今日只接咗兩張送貨單。佢一對仔女打嚟，每人一個電話。老細聽得出都係本人，但同時忙住剪花腳，轉頭就撈亂咗。三個人返到包花間，司機又嚟追單。',
 question:'邊個打電話叫停花店代送老師嗰束花？',
 people:[
  {name:'芬姨',role:'花檔老闆',lines:['兩通電話都係我聽，佢哋兩個一人打咗一次。'],miss:'電話係我接，邊束送去邊要睇單。'},
  {name:f.younger,role:'花檔助手',lines:['我嗰通電話講到明「兩束都照送」㗎。'],miss:'我係講過照送㗎，聽吓我講咩花。'},
  {name:f.elder,role:'訂花人',lines:['老師退休日，梗係要揀佢最鍾意嘅黃色啦。'],miss:'我想送花畀老師，同搵人送有冇分別呀？'}
 ],
 places:[{name:'包花枱',scene:'包裝紙上面仲扣住送貨單。信封外面寫低咗落款。',items:['bouquet','card','phone']}],
 items:{
  bouquet:{title:'花束送貨單',style:'receipt',kind:`${f.time} · 今日全部訂單`,body:`${f.yellow}　${f.teacher}退休禮\n${f.pink}　街坊新舖開張`},
  card:{title:'心意卡信封',style:'memo',kind:`${f.teacher}收 · 信封背面`,body:`「媽，唔該幫我哋寫埋落款。家姐${f.elder}、細佬${f.younger}，聯名敬上。」`},
  phone:{title:'花檔通話紀錄',style:'audio',kind:'電話錄音 · 兩段原話',body:`${f.hold}「媽，老師嗰束唔好跟車住，等埋細佬，我哋自己去。」\n${f.send}「阿媽，${f.pink}照送啦。」`}
 },
 challenges:[{id:'address',line:'1:0',pair:['phone'],verify:['phone'],
  guide:'核實講過「照送」嗰句原話。',gap:'收花人同落款只能確認份禮物畀邊個，未證明電話入面講過乜。',
  why:'你講「照送」嗰陣，講咗「兩束」定係講咗一種花？',
  responses:[[1,`係喎，我淨係講過${f.pink}。我以為師傅會兩束一齊送。`]]}],
 required:['address'],need:'有人記錯咗自己點樣吩咐送花。查清楚佢嘅原話。',
 events:['芬姨接齊兩張訂單','有人叫停老師嗰束跟車',`有人確認${f.pink}照送`],
 orderHint:'睇送貨單嘅開單時間，再跟兩段電話嘅先後排。',
 culprit:2,wrong:['兩通電話都係芬姨接。你搵緊打嚟嗰個。',`${f.younger}話過照送，但佢講緊邊一束？再聽清楚另一段錄音入面嘅稱呼。`,''],
 proof:['phone','card'],proofPrompt:'邊兩件證物可以將叫停嗰通電話用嘅稱呼，對返打電話嗰個人？',
 gaps:{phone:'要聽返邊段錄音叫停送貨，講過咩稱呼。',card:'仲要有姊弟嘅落款資料，分清楚兩個人邊個先係細佬。'},
 bonds:['母子','一齊訂花','母女'],timeline:[`${f.time} 接齊訂單`,`${f.send} 確認開張花束`,'訂咗黃色花束'],
 suspectHints:['想送花畀老師，係咪一定要交畀司機？','最後一個電話有講花嘅顏色。對返張單先。'],
 reveal:[
  ['照送邊一束',`${f.send} ${f.younger}講嘅係${f.pink}，收花嘅係新舖。${f.teacher}嗰束係${f.yellow}。`],
  ['等埋細佬',`${f.hold} 嗰個人叫芬姨做媽，又話等埋細佬。信封寫明${f.younger}係細佬，打嚟嘅只可能係家姐${f.elder}。佢想同細佬親手送畀老師。`]
 ],
 epilogue:`姐弟行到學校門口，${f.teacher}一望就笑。「你兩個又一齊遲到呀？」`
};
}

{
const f={times:['14:00','14:05','14:10'],entries:[
 {name:'周伯',boats:2,kite:true,lighthouse:'left'},
 {name:'穎怡',boats:2,kite:true,lighthouse:'right'},
 {name:'子安',boats:2,kite:false,lighthouse:'right'}
]};
const [mentor,editor,client]=f.entries.map(p=>p.name);
const author=1;
const {name,...picture}=f.entries[author];
const side=p=>p.lighthouse==='left'?'左':'右';
const detail=p=>`${p.boats} 隻船，${p.kite?'有':'冇'}風箏，燈塔喺${side(p)}邊`;
cases.photo={
 facts:f,
 title:'曬相袋入面嘅海',location:'月影照相館',room:'黑房門口',
 visual:{district:'油麻地',stars:1,duration:'3–4',skill:'辨別鏡像',
  pair:['幅相冇名，幅海仲認得出。','由底檔到印出嚟，中間經過邊部機？'],
  frames:['camera','photo'],win:['調轉嘅係畫面，真正嘅作者係你！','對返原檔，呢張相應該署你嘅名！'],fail:'海景相嘅署名仍然留白'},
 hook:'街坊攝影展今晚截稿。一張海景相冇人署名，同枱三個人都影過嗰片海。',
 intro:`${mentor}同兩姊弟去海邊，輪流用同一部相機，每人揀咗一張交相展。三張原檔都登記咗，得一張相印咗出嚟。袋上面個名畀水浸化咗，三個人等緊你幫手。`,
 question:'袋入面張海景相係邊個影？',
 people:[
  {name:mentor,role:'照相館師傅',lines:['我記得今次部印相機用咗左右反轉嚟印。'],miss:'電腦點樣顯示，印相機又讀邊度？'},
  {name:editor,role:'相展編輯',lines:['個名可以遲啲先印，不如留個位畀我細佬啦。'],miss:'冇人認，唔代表幅相冇主人。'},
  {name:client,role:'攝影班學員',lines:[`我嗰張影到 ${f.entries[2].boats} 隻船，呢樣我就記得。`],miss:'淨係數船，分唔分得出呀？'}
 ],
 places:[{name:'曬相枱',scene:'相袋入面張海景相放咗喺枱面。交相簿記住每張相嘅構圖。',items:['camera','photo','book','screen']}],
 items:{
  camera:{title:'相機輸出紀錄',style:'log',kind:`${f.times[2]} · 已印 1 張`,body:'相機直駁印相機，讀取今次登記嘅原檔。等比例全幅輸出，冇翻轉。'},
  photo:{title:'袋入面嘅相',style:'photo',kind:'海景相 · 正面',body:detail(picture)+'。',picture},
  book:{title:'交相簿',style:'log',kind:`${f.times[0]} · 原檔構圖紀錄`,body:f.entries.map(p=>`${p.name}　${detail(p)}`).join('\n'),extra:'三個人當場逐張睇過原檔，簽名作實。'},
  screen:{title:'電腦預覽設定',style:'memo',kind:`${f.times[1]} · 鏡像已開`,body:'呢張就係送印嗰張。只將螢幕預覽左右倒轉，唔改相機原檔。'}
 },
 challenges:[{id:'mirror',near:{screen:'鏡像只係預覽設定。周伯講緊印出嚟嗰一步。',photo:'一張成品睇唔出印之前個方向。搵吓部機實際做過乜。'},line:'0:0',pair:['camera'],verify:['camera'],
  guide:'分清預覽畫面同實際輸出設定。',gap:'預覽同相紙可以唔同方向。仲未查實印嗰陣部機有冇翻轉。',
  why:'今次直駁印相機嗰次輸出，紀錄有冇話反轉？',
  responses:[[0,'原來部印相機直駁相機！咁睇返張相正面，照跟左右就得。']]}],
 required:['mirror'],need:'查清楚邊個將螢幕見到嘅效果，當成曬相嘅效果。',
 events:['三張原檔登記入簿','電腦開咗鏡像預覽','印相機印出海景相'],
 orderHint:'交相簿、電腦同相機都有時間紀錄。',
 culprit:author,wrong:['燈塔喺相嘅邊一面？印出嚟有冇倒轉？','','船數啱。仲有邊樣嘢喺天上面？'],
 proof:['photo','book'],proofAlternatives:[['screen','book']],proofPrompt:'確認冇反轉之後，邊兩件證物可以將畫面特徵連返作者？',
 gaps:{photo:'要睇到袋入面張相嘅完整畫面。',book:'要知道每人交嗰張相有咩特徵。'},
 bonds:['相展拍檔','兩姊弟','師徒'],timeline:[`${f.times[0]} 登記原檔`,'準備相展排版','首次交相參展'],
 suspectHints:['見到倒轉嘅畫面，係咪代表曬出嚟都會反轉？','睇清楚印相機實際讀緊邊部機嘅檔案。'],
 reveal:[
  ['只係預覽',`${f.times[1]} 電腦左右反轉，但係 ${f.times[2]} 部印相機直讀相機。相紙正面就係原檔嘅方向。`],
  ['相中嘅風箏',`張相有${detail(picture)}。${mentor}嗰座塔喺${side(f.entries[0])}，${client}影唔到風箏，淨低${name}。佢諗住讓個位畀第一次參展嘅細佬。`]
 ],
 epilogue:`${mentor}將本場刊攤開。「一個版位，跨兩頁。你兩姊弟一人一邊，印返兩個名啦。」`
};
}

{
const f={times:['09:00','09:20','10:00'],orders:[
 {name:'華姐',stitch:'直線',button:'方鈕'},
 {name:'家明',stitch:'月牙',button:'圓鈕'},
 {name:'標叔',stitch:'月牙',button:'方鈕'}
]};
const owner=2;
const [a,b,c]=f.orders;
const {stitch,button}=f.orders[owner];
f.returned={stitch,button};
cases.laundry={
 facts:f,
 title:'第二隻袖口',location:'好晴洗衣店',room:'熨衫房',
 visual:{district:'紅磡',stars:1,duration:'3–4',skill:'交叉比對',
  pair:['你望過左手，仲有右手呢？','將兩隻袖口嘅特徵記喺同一行。'],
  frames:['box','shirt'],win:['兩邊袖口都啱，件衫係你嘅！','對埋第二隻袖口，得你一個吻合！'],fail:'白恤衫仍然未搵到主人'},
 hook:'三件白恤衫，同一個碼。工場送返一件，偏偏甩咗名牌。兩個人一齊伸手去攞。',
 intro:`${b.name}趕住返工，${c.name}趕住影全家福。兩個都話件白恤衫係自己嘅。${a.name}連自己嗰件都送咗去一齊洗，唔敢亂交衫。`,
 question:'工場送返嚟嗰件白恤衫屬於邊個？',
 people:[
  {name:a.name,role:'改衣師傅',lines:['我補過三個左袖口，總共用咗兩款針紋。'],miss:'心口嗰排鈕，件件都一樣㗎。'},
  {name:b.name,role:'餐廳侍應',lines:[`今朝工場做完點過數，${b.stitch}紋得一件。梗係我嗰件啦。`],miss:'工場張紙有冇數過每款補咗幾件？'},
  {name:c.name,role:'酒樓大廚',lines:[`我件衫右手袖口係${c.button}，我個女幫我縫㗎。`],miss:'右手同左手，兩邊係咪都對得上？'}
 ],
 places:[{name:'改衣枱',scene:'摺好嘅白恤衫可以攤開睇袖口。針線盒底有補衫紀錄，右邊係收衫簿。',items:['shirt','box','book']}],
 items:{
  shirt:{title:'白恤衫袖口',style:'photo',kind:`${f.times[2]} · 工場送返`,body:`左袖補針　${stitch}紋\n右袖原鈕　${button}`,extra:'胸前全部係圓鈕，呢三件都一樣。'},
  box:{title:'補衫紀錄',style:'report',kind:`${f.times[1]} · 同批三件已補`,body:`左袖車線　${[...new Set(f.orders.map(o=>o.stitch))].map(s=>`${s}紋 ${f.orders.filter(o=>o.stitch===s).length} 件`).join('，')}。\n全部依收衫簿施工，右袖冇改過。`},
  book:{title:'收衫簿',style:'log',kind:`${f.times[0]} · 左袖指定款式／右袖原鈕`,body:f.orders.map(o=>`${o.name}　${o.stitch}紋　${o.button}`).join('\n')}
 },
 challenges:[{id:'stitch',near:{book:'呢度係落單時要求嘅款式。佢講緊做完點算嗰次，兩個數係咪一樣？'},line:'1:0',pair:['box'],verify:['box'],
  guide:'查清完工時點過幾件同款。',gap:'落單要求同送返嚟嗰一件，都未話你知工場最後整咗幾件同款。',
  why:`工場補完三件，點算嗰陣有幾件車咗${b.stitch}紋？`,
  responses:[[1,`真係有兩件！我個經理追緊我返去，一見到${b.stitch}就衝咗去拎。`]]}],
 required:['stitch'],need:'有人話自己嗰款針紋獨一無二。核實完工數量。',
 events:['收低三件恤衫登記款式','補好三個左袖口','工場送返其中一件'],
 orderHint:'工場照住收衫簿做，送返嚟嗰件已經補好。',
 culprit:owner,wrong:[`右袖都係${a.button}，左袖個針紋呢？`,`有${b.stitch}紋都未夠。對過右袖粒鈕未？`,''],
 proof:['shirt','book'],proofPrompt:'邊兩件證物可以將兩邊袖口嘅實物特徵，同衫主個名配對？',
 gaps:{shirt:'要知道送返嚟嗰件衫兩邊袖口嘅實況。',book:'要有每位衫主嘅針紋同袖鈕登記。'},
 bonds:['師傅同熟客','同一間酒樓','多年街坊'],timeline:[`${f.times[1]} 完成補衫`,'趕返午市','預約家庭照'],
 suspectHints:['一款針紋可以有幾多人揀？','留意工場做完點算嗰個數。'],
 reveal:[
  ['針紋撞款',`${b.name}同${c.name}都揀${stitch}紋，補衫紀錄確認兩件都車好。${a.name}嗰件係${a.stitch}紋，先排除佢。`],
  ['右手嗰粒鈕',`工場冇改右袖。送返嚟呢件係${button}，${b.name}嗰件係${b.button}，所以件衫係${c.name}嘅。`]
 ],
 epilogue:`${c.name}扣好袖鈕，伸隻手畀個女睇。「你縫嗰粒鈕，差啲要跟人返工呀！」`
};
}

{
const f={times:['18:57','18:58','19:00'],cards:['甲','丙','乙'],names:['威哥','梁教練','佩珊'],number:'三'};
const owner=0;
f.cancelled=f.cards[owner];
const table=f.number+'號枱';
const [manager,coach,player]=f.names;
cases.court={
 facts:f,
 title:'冇人用嘅波枱',location:'同樂球會',room:'球會接待處',
 visual:{district:'深水埗',stars:1,duration:'4–5',skill:'分清自動同人手操作',
  pair:['一張空枱，睇唔出係邊個讓出嚟。','由簽到嗰刻開始，規矩有冇變過？'],
  frames:['bell','phone','bat'],win:['張枱冇過鐘，係你親手退嘅！','認證對得上，退枱嗰個係你！'],fail:'球隊仲等緊一個交代'},
 hook:'波拍掛好，波枱空住。預約時間一到，塊電子牌竟然跳咗去「候補」。',
 intro:`${manager}、${coach}同${player}用私人會籍夾份訂咗${table}練波。到咗鐘，張枱突然畀咗排緊候補嘅一老一嫩。三個人喺接待處對單。`,
 question:`邊個親手退咗${table}？`,
 people:[
  {name:manager,role:'球會看更',lines:[`我個會籍係${f.cards[2]}，查清楚先好話我退枱。`],miss:'要對返邊個會籍過到認證先得。'},
  {name:coach,role:'乒乓球教練',lines:[`我哋過咗 ${f.times[2]} 先簽齊到，我記得㗎。`],miss:'我講緊成組人簽齊到嗰一刻。'},
  {name:player,role:'球隊隊員',lines:['我哋簽晒到，我先掛拍。'],miss:'張表同掛拍條都有時間㗎。'}
 ],
 places:[{name:'接待枱',scene:'球拍底壓住會員資料。手機有預約紀錄，接待鈴底貼住退枱規則。',items:['bat','list','phone','bell']}],
 items:{
  bat:{title:'球拍寄存卡',style:'ticket',kind:`${f.times[1]} · ${player}代全組掛拍`,body:f.cards.map((code,i)=>`${code}會籍　${f.names[i]}`).join('\n'),extra:'職員核對過會員相，每個人得一個私人會籍。'},
  list:{title:'簽到夾板',style:'log',kind:`${f.times[0]} · ${table}`,body:`${f.names.join('、')}全組已簽到，系統確認生效。`},
  phone:{title:'手機退枱紀錄',style:'log',kind:`${f.times[2]} · ${table}`,body:`${f.cancelled}會籍　本人即時人面認證通過\n已手動確認退枱，轉畀候補。`,extra:'會員要親自望住鏡頭做指定動作，唔接受代辦。今次認證片段經職員覆核無誤。'},
  bell:{title:'接待鈴底嘅規則',style:'memo',kind:`球會守則 · ${table}今晚簽到限時 ${f.times[2]}`,body:'夠鐘未簽齊先會自動放枱。全組簽到生效後，只可以由同組其中一人親自確認退枱。'}
 },
 challenges:[
  {id:'signed',near:{bat:'掛拍有時間，但未證實係簽到之前定之後。'},line:'1:0',pair:['list'],verify:['list'],
   guide:'核實全組完成簽到嘅時間。',gap:'截止時間同退枱時間都唔等於簽到時間。仲要查全組幾時簽齊。',
   why:`全組 ${f.times[0]} 已經簽齊。你係咪睇錯時間？`,
   responses:[[1,'原來早咗簽齊。我見冇人打緊，仲以為大家趕唔切。']]},
  {id:'member',line:'0:0',pair:['bat'],verify:['bat'],
   guide:'核實佢自己嘅會員代號。',gap:'知道有邊個會籍退過枱，仲未對到私人會籍同會員姓名。',
   why:`你話自己係${f.cards[2]}，點解核對過會員相嘅名單寫你係${f.cards[0]}？`,
   responses:[[0,'好啦，我講錯代號。你查吓部機點放張枱出嚟先啦。']]}
 ],
 required:['signed','member'],need:'核實兩句口供。一句講簽到時間，一句講會員代號。',
 events:['全組簽到生效','隊員代全組掛拍','波枱轉畀候補'],
 orderHint:'夾板、寄存卡同手機各有一個時間。',
 culprit:owner,wrong:['',`教練睇錯簽到狀態。佢本人嘅會籍係${f.cards[1]}，退枱嗰個呢？`,'掛拍同退枱係兩項獨立紀錄，唔一定同一人做。'],
 proof:['phone','bat'],proofPrompt:'邊兩件證物可以將退枱嗰個會籍對返本人姓名？',
 gaps:{phone:'要有確認退枱嗰個私人會籍嘅認證。',bat:'要證明會籍代號對應邊個本人。'},
 bonds:['球友','教練同隊員','一齊訂枱'],timeline:[`${f.times[0]} 簽到`,'夠鐘見到空枱',`${f.times[1]} 掛拍`],
 suspectHints:['到咗鐘冇人打波，係咪等於冇人簽到？','同組夾份訂枱，但係邊個按掣就要睇私人會籍。'],
 reveal:[
  ['簽到早過開波',`${f.times[0]} 已經簽齊。照接待鈴底嘅規則，系統唔可以自動放枱。${coach}誤會咗。`],
  ['親身認證',`${f.times[2]} 手機記低${f.cancelled}會籍本人退枱。${player}只係幫手掛拍，佢係${f.cards[2]}，教練係${f.cards[1]}。`],
  ['等咗成個月',`得${manager}係${f.cancelled}。「個細路聽日移民，爺爺排咗成個月想同佢打一局。我諗都冇諗清楚就讓咗。」`]
 ],
 epilogue:`${coach}執起塊拍。「下次問聲先。今晚打雙打，叫埋佢哋啦。」`
};
}

{
const f={times:['15:00','15:03','15:04','15:05'],sites:['東','西','北'],names:['曼老師','阿喬','娟婆婆'],wind:'東'};
f.towards=({東:'西',西:'東',北:'南',南:'北'})[f.wind];
const owner=f.sites.indexOf(f.wind);
const [tutor,student,maker]=f.names;
const [start,breeze,flight,land]=f.times;
cases.kite={
 facts:f,
 title:'借咗陣東風',location:'雲上風箏社',room:'紙鳶工房',
 visual:{district:'九龍城',stars:1,duration:'4–5',skill:'推斷方向',
  pair:['風名講緊佢嚟自邊度。','先搵到圓心，再倒轉追條線。'],
  frames:['laptop','map','radio'],win:['沿住條線追返去，放飛嗰個係你！','風向同崗位都對得上，係你放線！'],fail:'白鳥嘅試飛紀錄仍然欠一個名'},
 hook:'放飛表上冇人簽名，白鳥紙鳶偏偏飛過試飛圈正中央。',
 intro:'九龍城紙鳶社試新風道。三個人各守一架，中間有道屏風，睇唔到隔籬。唯一一隻白鳥飛過正中央，冇人肯認放過線。要補返記錄先可以展出。',
 question:'邊個親手放線，令白鳥飛到中央？',
 people:[
  {name:tutor,role:'紙鳶班導師',lines:['我守住自己嗰架，淨係睇風，冇放過線。'],miss:'知道邊一架，仲要知道邊個守住。'},
  {name:student,role:'工房學徒',lines:[`箭咀指${f.wind}，陣風咪吹去${f.wind}邊囉。`],miss:'箭咀指風嚟嗰邊，定係風吹去嗰邊？'},
  {name:maker,role:'縫製義工',lines:['未開風機，我哋三個已經企定晒。'],miss:'部對講機有錄低我哋點報位㗎。'}
 ],
 places:[{name:'試飛控制枱',scene:'線轆底貼有風向標說明，圖紙標出試飛圈。對講機同電腦有今日紀錄。',items:['reel','map','radio','laptop']}],
 items:{
  reel:{title:'線轆說明牌',style:'memo',kind:'風向標用法',body:`箭頭指住風嘅來處。指${f.wind}即係${f.wind}風，實際由${f.wind}吹向${f.towards}。`},
  map:{title:'試飛圈平面圖',style:'blueprint',kind:'上北下南 · 中央試飛圈',body:`${f.sites.join('、')}三架同圓心等距。白鳥只可以順風直線飛，唔可以轉彎。`,extra:'每架要駐守嗰個人親手放線，冇遙控。風道沿途有感應器，確認今次係直線。'},
  radio:{title:'對講機報位',style:'audio',kind:`${start} · 三人逐一報到`,body:f.names.map((name,i)=>`${f.sites[i]}架　${name}`).join('\n'),extra:`由報到到 ${land} 收線，固定鏡頭確認每架只得報到嗰個人，全程冇換位。`},
  laptop:{title:'風道電腦',style:'log',kind:'白鳥試飛 · 唯一一轉',body:`${breeze}　開風機，箭咀一直指${f.wind}。\n${flight}　白鳥通過圓心。\n${land}　白鳥落地。`}
 },
 challenges:[
  {id:'wind',near:{laptop:'記錄確認箭咀指東。阿喬點解認為風都吹向東？'},line:'1:0',pair:['reel'],verify:['reel'],
   guide:'核實風向標個箭咀代表乜。',gap:'知道箭咀指邊面，都要查清楚個箭咀代表來處定去向。',
   why:`指${f.wind}即係${f.wind}風。係由${f.wind}面吹嚟，定係吹去${f.wind}面？`,
   responses:[[1,`咁就係吹向${f.towards}！我一路睇反咗。`],[0,`我記得開機之前，我報嘅位係${f.sites[2]}架。`]]},
  {id:'site',line:'wind:1',pair:['radio'],verify:['radio'],
   guide:'核實開機前親口報過嘅位置。',gap:'架擺喺邊同風向點變，都證明唔到邊個報過邊個位。',
   why:`你話自己報${f.sites[2]}架，點解錄音入面你報嘅係${f.sites[owner]}架？`,
   responses:[[0,'好啦，我認我講錯咗個位。不過你點知白鳥由邊度起飛？']]}
 ],
 required:['wind','site'],need:'校正箭咀嘅意思，再追問插話嗰個人守住邊一架。',
 events:['三個人報位','開風機','白鳥通過圓心','白鳥落地'],
 orderHint:'先睇對講機報到時間，再跟電腦時間排試飛經過。',
 culprit:owner,wrong:['',`由${f.sites[1]}架向${f.towards}飛，會愈飛愈近定愈飛愈遠？`,`由${f.sites[2]}架向${f.towards}直飛，過唔過到圓心？`],
 proof:['map','radio'],proofPrompt:'查實風向之後，邊兩件證物可以由架嘅位置追到守架嗰個人？',
 gaps:{map:'仲要證明邊一架順風直飛先經過圓心。',radio:'仲要對返每架嘅駐守人員。'},
 bonds:['師徒','一齊整翼','社區班拍檔'],timeline:f.sites.map(site=>`${start} 駐守${site}架`),
 suspectHints:['風向標指住邊面？說明牌點解釋？','由圓心向上風追返去，再追問插話嗰個人。'],
 reveal:[
  ['風由邊度嚟',`${breeze} 風標指${f.wind}，風由${f.wind}向${f.towards}吹。${student}將來處同去向撈亂咗。`],
  ['順住風道',`${flight} 白鳥飛過圓心。由${f.sites[1]}架出發會愈飛愈遠，由${f.sites[2]}架又冇得轉彎。唯一出發點係${f.wind}架。`],
  ['第一對翼',`報位同鏡頭確認得${f.names[owner]}守${f.wind}架，只有佢可以親手放線。「${maker}第一次自己縫翼，佢驚飛唔起，話唔肯展出。我想畀佢睇一次。」`]
 ],
 epilogue:`${maker}拎起支筆。「下次等埋我先放吖。隻雀仔個名，等我自己寫。」`
};
}
