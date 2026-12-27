'use strict';
// The studio has three identical sets of stamps. The operator's identity is
// recoverable only after inferring the order of all three impressions.
{
const f={start:'14:00',runs:12,roles:['凌姐','阿冬','梁叔'],seats:['門邊','窗邊','柱邊'],pass:[1,2,0],stamp:'贈券'};
const [foreman,artist,helper]=f.roles;
const [first,middle,last]=f.pass.map(i=>f.seats[i]);
cases.press={
 facts:f,
 title:'一疊贈券',location:'木棉印社',room:'摺紙間',
 visual:{zone:'kowloon',region:'九龍',district:'深水埗',geo:[114.161,22.33],stars:2,duration:'8–10',
  pair:['兩隻色撞埋嘅位置，最值得睇。','油墨乾透先再印。呢度仲留低張試色卡。'],
  props:{ink:'試色卡',ticket:'戲飛',route:'監察屏',seats:'合照'},
  castNotes:['五十歲女印務主管，銀框眼鏡、紫色頭巾、墨綠工作服','廿幾歲男插畫師，黑曲髮、黃白間條上衣','六十歲男義工，短灰髮、啡色背心、笑紋深'],
  backdrops:['深水埗唐樓檢色枱，斜陽落在木紋枱板，木印台架只留背景，枱面留位擺一張測試卡同一疊窄長戲飛。無人無字。','摺紙間旁嘅值班角，背牆由左至右見門框、方柱、鐵窗。前景木櫃面留位放監察屏同橫向合照。無人無字。'],
  frames:['ticket','route','seats'],win:['有道黑線壓住，你個紅章走唔甩！','三個位，三下印。第二下係你蓋嘅！'],fail:'戲棚仲未開得票'},
 hook:'街坊戲棚等住賣飛，最後一疊就張張印住「贈券」。隔籬工友已經排緊隊。',
 intro:`深水埗街坊籌款，最後 ${f.runs} 張手印戲飛本來要賣。每人每張只蓋一下，藍浪、黑框都啱，淨係紅色「正價」變咗「${f.stamp}」。三個經手人返晒摺紙間。`,
 question:'邊個親手蓋咗紅色「贈券」章？',
 people:[
  {name:foreman,role:'印務主管',lines:['後印嗰層會遮住底色。紅圈壓住藍浪，紅章梗係最後蓋啦。'],miss:'我講緊呢批飛上面啲印，唔係邊個坐邊。'},
  {name:artist,role:'插畫師',lines:['三個位都有成套印仔，兩款紅章都有。我都驚拎錯。'],miss:'印仔冇刻名，三套都一樣㗎。'},
  {name:helper,role:'戲棚義工',lines:['我問過可唔可以送飛畀班搭棚師傅，戲班話唔得。'],miss:'問過啫。邊個印，要睇返點傳啲飛。'}
 ],
 places:[
  {name:'檢色枱',scene:'師傅留低塊卡教人睇油墨。拎張飛，睇埋兩個交叉位。',items:['ink','ticket']},
  {name:'值班角',scene:'兩個鏡頭都向住印枱後幅牆。認住道門、條柱同隻窗。',items:['route','seats']}
 ],
 items:{
  ink:{title:'試色卡',style:'memo',kind:'同批油墨 · 乾透後再印',body:'先印黃，乾透再印綠。交叉位得綠色。\n各色油墨都一樣，後印嗰層會完全遮住底色。'},
  ticket:{title:'戲飛放大圖',style:'photo',kind:`${f.runs} 張相同 · 兩處交點`,body:`左邊　「${f.stamp}」紅圈遮住藍浪。
右下　黑框遮住同一個紅圈。`},
  route:{title:'印枱俯拍',style:'log',kind:`${f.start} 起 · 向後牆 · 全程無剪接`,body:`白紙由${first}傳到${middle}，再到${last}。
逐張每人只印一下，冇換位，之後直接入盒。`,extra:'由上面只見到三對手，睇唔到人樣同印文。每次都等上一層乾透。'},
  seats:{title:'開工合照',style:'photo',kind:'向後牆 · 第一張白紙落枱前 · 冇換位',body:[0,2,1].map(i=>f.seats[i]+'　'+f.roles[i]).join('\n')}
 },
 challenges:[{id:'layer',near:{ink:'試色證實佢頭半句啱。佢話紅章最後蓋，今批戲飛兩個交點都支持佢咩？',route:'見到先後，睇唔清印色。佢講緊紅章上面仲有冇其他墨。',seats:'合照認到人，未見到紅章係咪最後一層。'},line:'0:0',pair:['ticket'],verify:['ticket'],
  guide:'紅章如果最後先蓋，兩個交叉位應該見到咩？',gap:'知道點樣疊印，仲要睇到呢批飛上面，邊道墨遮住邊道。',
  why:'你話最後印嗰隻色一定喺面。咁紅圈右下角點解會斷開？',
  responses:[[0,'我淨係望住條浪，睇漏咗道黑框添。'],[1,'俯拍認唔到人，不過睇到疊紙點傳。']]}],
 required:['layer'],need:'核對邊個以為睇一個交叉位就知最後印邊隻色。',
 events:['印上藍浪','蓋上紅色「贈券」章','印上黑框'],orderHint:'分開睇紅圈同藍浪、紅圈同黑框嘅交點。被遮住嗰隻色先印。',
 culprit:f.pass[1],wrong:[`${foreman}喺${last}，佢嗰道墨會畀另一道遮住咩？`,`${artist}喺${first}接白紙，佢嗰下可唔可以遮住道藍浪？`,''],
 proof:['route','seats'],proofPrompt:'排好三種印色之後，邊兩份影像可以由傳紙次序對返每個位坐邊個？',
 gaps:{route:'仲欠由白紙到入盒嘅傳紙次序。',seats:'見到手都未夠，要對返邊個坐邊個位。'},
 bonds:['主管同外聘畫師','一齊籌辦街坊戲','一齊畫過戲棚佈景'],timeline:[`${f.start} ${f.seats[0]}開工`,`${f.start} ${f.seats[1]}開工`,`${f.start} ${f.seats[2]}開工`],
 suspectHints:['邊個淨係講咗紅圈其中一邊？','如果紅章係最後蓋，道黑框應該壓得住佢咩？'],
 reveal:[
  ['紅圈斷開嘅一角','同批墨後印遮先印。紅圈遮住藍浪，又畀黑框遮住，所以紅章係第二下。'],
  ['一張飛，三對手',`俯拍見每人只蓋一下。紙由${first}去${middle}，最後先到${last}。蓋紅章嗰個坐${middle}。`],
  ['應承過嘅飛',`合照見${artist}坐${first}，${foreman}坐${last}，${middle}係${helper}。「我一早應承咗班老友請佢哋睇戲。戲班唔批，我就自己印。」`]
 ],
 epilogue:'梁叔攤開銀包。「十二張，照收我錢啦。」凌姐推返張凳畀佢。「坐低，逐張補印先。」'
};
}

// All weights refer to the same tin with its lid, excluding the gift bag.
{
const f={times:['10:00','10:04','10:20'],unit:16,tare:4,received:12,netMark:'◆',grossMark:'◇',names:['萍姨','阿勤','阿晉']};
const [saleTime,grossTime,cutTime]=f.times;
const [owner,packer,courier]=f.names;
const start=f.unit+f.tare,finish=f.received+f.tare,lost=start-finish;
cases.market={
 facts:f,
 title:'連罐一斤',location:'榮滿海味行',room:'閣樓辦公室',
 visual:{zone:'island',region:'港島',district:'上環',geo:[114.147,22.287],stars:2.5,duration:'10–13',
  pair:['剪開條絲帶，唔代表剪嗰個攞過裏面啲嘢。','我對過兩個磅，兩個都準。要睇埋有冇扣罐重。'],
  props:{sale:'磅紙',legend:'磅機牌',take:'直播平板',gross:'覆磅機',cut:'收貨手機'},
  castNotes:['六十歲女店主，栗色短鬈髮、白色袖套、格仔圍裙','三十歲男包裝員，窄面、黑框眼鏡、深藍圍裙','四十歲男送貨員，方下巴、灰綠短外套、紅色斜孭袋帶'],
  backdrops:['上環海味行門口木製磅枱，背後一排裝乾貨嘅玻璃樽，光由左面騎樓射入。枱面預留小票同操作牌。無人無字。','海味行後欄包裝枱，禮袋絲帶掛牆，前景預留平板、覆磅機、手機三個獨立位置。無人無字。'],
  frames:['legend','gross','take','cut'],win:['你交出去嗰一斤，連個罐都計埋！','未剪開條絲帶，罐入面已經少咗嘢！'],fail:'海味行嘅街坊招牌保唔住'},
 hook:'直播賣一斤瑤柱，送到客人手上得十二兩。出門前明明覆過磅，點解都會短斤缺兩？',
 intro:`今日直播得一張單。客人開罐，瑤柱只剩 ${f.received} 兩。原罐連蓋冇換過，罐入面淨係裝瑤柱。兩個磅都準，錄影已對時。個客返到舖頭話要報警，三個經手人喺閣樓等你。`,
 question:`邊個喺出門前攞走咗 ${lost} 兩瑤柱？`,
 people:[
  {name:owner,role:'海味行東主',lines:['磅紙嗰一斤係連罐㗎。去到個客度都係咁重，邊有少？'],miss:'睇吓個磅印咗乜記號出嚟先。'},
  {name:packer,role:'包裝員',lines:['我包禮袋㗎。尋日打瀉咗客人寄存嘅瑤柱，已經畀人鬧過一餐。'],miss:'講返今日呢罐啦，邊個時候開始輕咗？'},
  {name:courier,role:'送貨員',lines:['條絲帶係我剪㗎。個客對手攞住部手機，叫我幫手。'],miss:'由我落車到開罐，個客拍足全程。'}
 ],
 places:[
  {name:'門口磅枱',scene:'小票印咗粒菱形。部磅旁邊有張膠牌，教人點睇。',items:['sale','legend']},
  {name:'包裝枱',scene:'平板重播緊直播。覆磅機隔籬部手機開住客人傳返嚟嘅片。',items:['take','gross','cut']}
 ],
 items:{
  sale:{title:'原磅小票',style:'receipt',kind:`${saleTime} · ${owner}經手`,body:`瑤柱　${f.netMark} 1 斤\n罐同蓋一齊上磅，自動出票。`},
  legend:{title:'原磅操作牌',style:'memo',kind:'本店用磅 · 罐重已包括罐蓋',body:`${f.netMark} 已扣罐重　${f.grossMark} 未扣罐重\n空罐連蓋重 ${f.tare} 兩。1 斤等於 ${f.unit} 兩。`},
  take:{title:'直播原片',style:'log',kind:`${saleTime} 出票至 ${grossTime} 覆磅`,body:`出票起，得${packer}一個掂過罐同貨。佢將開咗嘅罐同蓋移到枱下，再合蓋放上覆磅機。\n覆磅後先綁好禮袋交畀送貨員。`,extra:'枱下三面封板，唯一入口全程得阿勤一個。片中睇唔到手勢，事後即場檢查冇跌漏。'},
  gross:{title:'覆磅紀錄',style:'log',kind:`${grossTime} · 包裝枱自動存檔`,body:`罐連蓋及瑤柱合重　${finish} 兩\n淨係磅罐、蓋同貨，未扣罐重。`},
  cut:{title:'客人收貨片',style:'photo',kind:`${cutTime} · 客人屋企門口`,body:`${courier}應客人要求，剪開禮袋絲帶。\n即場開罐，瑤柱淨重 ${f.received} 兩，連罐共 ${finish} 兩。`}
 },
 challenges:[
  {id:'tare',line:'0:0',pair:['sale','legend'],verify:['sale','legend'],
   guide:'呢單用咗邊個磅重模式？嗰個模式計唔計罐？',gap:'要對到今次交易嘅記號同個磅嘅用法。淨係睇後來嘅重量，唔知當初點計。',
   why:`磅紙印住實心菱形。照操作牌睇，呢一斤包唔包個罐？`,
   responses:[[0,`我睇咗做空心嗰粒。實心扣咗罐，原先應該連罐 ${start} 兩。`],[1,`咁一定係${courier}剪開條帶之後，連罐先跌到 ${finish} 兩！`]]},
  {id:'ribbon',line:'tare:1',pair:['cut','gross'],alternatives:[['gross','take']],verify:['gross'],
   guide:'邊次已經磅到佢講嘅數？嗰次同剪帶點排先後？',gap:'要有連罐實測讀數，亦要有片段核對嗰陣條帶剪咗未。淨重同連罐重唔可以直接比。',
   why:`你話剪帶之後先跌到 ${finish} 兩。對一對覆磅紀錄同片段，嗰陣條帶剪咗未？`,
   responses:[[1,'我……我見到佢剪帶，諗住可以推落佢度。'],[2,'我接手嗰陣已經綁好晒。你哋睇返段直播啦。']]}
 ],
 required:['tare','ribbon'],need:'先核對原磅有冇計埋罐重，再查清楚插話提到嘅剪帶時間。',
 events:['原磅印出小票','裸罐連蓋覆磅','綁好禮袋交畀送貨員','客人門口剪開絲帶'],
 orderHint:'原片交代幾時入禮袋。磅紙、覆磅紀錄同收貨片都有時間。',
 culprit:1,wrong:[`${owner}經手嗰一刻，磅紙上嗰粒菱形代表咩？`,'',`${courier}接貨前已經覆過磅，當時連罐有幾重？`],
 proof:['gross','take'],proofPrompt:'釐清原磅讀數後，邊兩份紀錄證明最早錄得短少嘅重量，同呢段期間唯一經手嘅人？',
 gaps:{gross:'仲欠第一次見到連罐重量不足嘅讀數。',take:'要有原磅至覆磅之間，邊個掂過罐同貨嘅連續紀錄。'},
 bonds:['東主同包裝員','街坊送貨拍檔','包好禮袋再交貨'],timeline:[`${saleTime} 磅貨出票`,`${saleTime} 至 ${grossTime} 包裝枱接貨`,`${cutTime} 客人門口剪帶`],
 suspectHints:['同樣寫一斤，粒菱形實心定空心？','條絲帶剪開之前，有冇另一個連罐讀數？'],
 reveal:[
  ['實心嗰粒',`原磅小票有 ${f.netMark}，一斤係瑤柱淨重 ${f.unit} 兩。加返罐連蓋 ${f.tare} 兩，${owner}出票時共 ${start} 兩。`],
  ['未出門已經輕咗',`${grossTime} 覆磅連罐只得 ${finish} 兩，少咗 ${lost} 兩。禮袋都未套，${courier}根本未接貨。`],
  ['枱下嗰幾秒',`直播證實兩次磅重之間，得${packer}接觸過罐同貨，亦冇跌漏。「我想補返尋日打瀉嗰四兩，諗住個客唔會再磅。」`],
  ['一剪落去',`${cutTime} 客人開罐仲係連罐 ${finish} 兩。重量同出門前一樣。${courier}幫手剪帶之前已經短咗數。`]
 ],
 epilogue:'萍姨當住個客面，先攞空罐上磅。「今次我慢慢嚟，等大家睇清楚粒菱形先。」'
};
}
