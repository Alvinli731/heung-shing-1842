'use strict';
// Each place uses the corresponding half of an illustration sheet.
// Targets are [centre X, centre Y, width, height], as percentages in the visible frame.
const world={
 quick:{district:'石硤尾',mapLabel:'新手委託',region:'九龍',stars:1,unlock:0,geo:[114.168,22.333],label:[42,65],sheet:0,
  tutorial:true,duration:'2–3',sceneKey:'tape',sceneSlot:1,
  rooms:[[[19,51,35,86],[47,66,17,34],[81,18,36,33]]],
  pair:['先搵實物，唔使記低成段口供。','讀出編號，再睇邊個講錯。'],frames:['receipt','albums']},
 tape:{district:'石硤尾',region:'九龍',stars:2,unlock:0,geo:[114.168,22.333],label:[40,48],sheet:0,
  rooms:[[[27,48,23,85],[53,48,23,85],[79,48,23,85]],[[19,51,35,86],[47,66,17,34],[77,66,40,58]]],
  frames:['d17','d36','ticket','keys']},
 school:{district:'何文田',region:'九龍',stars:3,unlock:0,geo:[114.182,22.317],label:[76,62],old:0,
  rooms:[[[18,68,34,44],[56,68,35,55],[88,66,20,58]],[[17,73,33,46],[56,69,40,48],[87,25,26,44]]],
  pair:['把聲咁熟，最易令人唔再聽第二次。','先對校鐘，再對每一個檔案嘅時間。'],
  frames:['voice','video','play','score']},
 tea:{district:'西營盤',region:'港島',stars:2,unlock:1,geo:[114.142,22.286],label:[55,82],sheet:1,
  rooms:[[[21,58,22,62],[86,21,23,39]],[[26,27,48,49],[82,86,21,20]]],
  pair:['一張相總會影漏啲嘢，包括影相嗰個。','你嗰杯凍啡我叫咗。睇完原片先飲。'],
  frames:['jar','mirror','phone','cam']},
 cinema:{district:'沙田',region:'新界',stars:4,unlock:2,geo:[114.19,22.38],label:[75,34],old:1,
  rooms:[[[15,34,29,64],[19,81,17,24],[87,35,24,62],[87,84,20,24]],[[13,57,25,61],[47,72,32,31],[85,33,28,59],[84,82,21,24]]],
  pair:['張相要睇埋四隻角。以前沖菲林，師傅教落。','票房啲飛撕開咗都留底。做呢行嘅好習慣。'],
  frames:['pay','photo','gold','edge','auction']},
 estate:{district:'屯門',region:'新界西',stars:3,unlock:3,geo:[113.974,22.395],label:[14,47],sheet:2,
  rooms:[[[13,55,25,65],[54,50,29,60],[86,37,26,50]],[[20,44,38,72],[55,78,34,38],[90,51,16,70]]],
  pair:['你記得上次我哋喺屋邨兜咗幾耐？今次我認路。','借到保安份更表。你認路，我認時間。'],
  frames:['mail','shutter','plan','cam']},
 light:{district:'天水圍',region:'新界西',stars:5,unlock:4,geo:[114.000,22.46],label:[25,16],sheet:3,
  rooms:[[[12,46,24,70],[57,74,24,36],[91,29,18,38]],[[19,81,37,37],[61,62,26,43],[90,60,16,53]],[[21,38,37,46],[15,86,28,28],[59,73,40,46],[88,68,18,30]]],
  pair:['咁多人望住個台，燈光想你睇到乜呢？','我攞咗工作證名冊。要認人，仲要對相。'],
  frames:['spot','rabbit','cord','panel','phone','badge']},
 ferry:{district:'離島',region:'大嶼山',stars:4,unlock:5,geo:[114.003,22.268],label:[20,80],old:2,
  rooms:[[[10,40,17,60],[54,26,52,42],[93,50,13,49]],[[9,20,14,34],[14,72,23,44],[54,72,49,40],[91,53,16,44]]],
  pair:['你聽，兩個人講緊同一晚，心入面都係等緊屋企人。','今次唔使趕尾班車。我哋慢慢對返幾份口供。'],
  frames:['sail','panel','gate','note']}
};
const ranks=['','入門','初級','進階','高手','燒腦'],minutes=['','3–5','5–8','10–15','20–25','約 30'];
const staff={m:['程朗','私家偵探','搵出說話入面嘅矛盾'],f:['沈澄','私家偵探','細察情緒，拆穿矛盾口供']};
const tapeCast=['uncle','fan','kid'];
const openingAudio=['mIntro','fIntro',...tapeCast.flatMap(p=>[p+'1',p+'2'])];
const assets={
 office:'art/office-v9.webp',music:'audio/theme.mp3',
 line:key=>`audio/${key}.mp3`,accuse:role=>role==='f'?'art/accuse-f-v9.webp':'art/accuse-m.webp',
 scene:(k,i)=>`art/${world[k].sceneKey||k}${(world[k].sceneSlot??i)>1?Math.floor((world[k].sceneSlot??i)/2)+1:''}-rooms.webp`
};
const proofPrompts={
 school:'邊兩件證物對得上播出一刻嘅操作，同埋房內嘅人？',
 cinema:'邊兩件證物可以由頂包嗰張紙，一路追到經手人？',
 ferry:'配合口供，邊兩件證物可以確認響鐘嘅位置，同埋有幾多人掂到手柄？'
};
