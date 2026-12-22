(() => {
"use strict";
const q=x=>document.querySelector(x), view=q("#view"),nav=q("#nav");
const found=new Set(), heard=new Set(), report=Array(6).fill("");
const motives=[["cover","替人掩飾分紙唔見咗"],["review","拖住頒獎，逼學校覆核分數"],["protect","唔想同學知一心段片剪過"]];
const esc=x=>String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));
const hintsText=["睇返證物係咩版本、咩時間。班群組嗰段，唔一定同手機入面嗰段一樣。","聽到把聲、知道係點播、知道係邊個播，係三件唔同嘅事。唔好靠同一份證物答晒。"];
const dutyId="duty";
const duty={title:"校刊值班簿",kind:"六樓壁報板背面 · 交更記錄",body:"18:43　一心接手整理班群組用嘅排練片。\n18:45　剪片台輸出：排練_群組.mp4｜00:06｜操作人：一心。\n備註：手機原檔冇覆寫。"};
const shortClaim="原片喺我手機，我冇剪過。班群組嗰條都係嗰次排練影㗎。";
const followup="我頭先講嗰句，淨係指手機原片。群組嗰六秒係我由原片擷取嘅，想畀人聽清楚廣播。我以為兩份都睇到同一件事，冇諗過大家淨係會傳嗰六秒。";
const clue=id=>id===dutyId?duty:CASE.items[id];
let area="hall",phase=0,error="",hints=0,samFollowed=false,samFeedback=false;
function samQuestion(){
 if(samFollowed)return '<p class="quiet">補充口供已記入記事簿</p><blockquote class="quote">'+esc(followup)+'</blockquote>';
 if(!heard.has("sam:0"))return "";
 const leads=[...found].map(id=>'<option value="'+esc(id)+'">'+esc(clue(id).title)+'</option>').join("");
 return '<form id="sam-followup"><fieldset><legend>你想用邊份資料追問？</legend><label>群組嗰條片有冇經人處理？<select id="sam-evidence" required><option value="">揀一份你睇過嘅資料</option>'+leads+'</select></label><button class="secondary" type="submit">向一心出示</button><p id="sam-feedback" class="quiet" role="status">'+(samFeedback?'一心：「呢份資料睇唔到係邊個處理過群組嗰段喎。」':(!leads?'先搵一份資料，再返嚟追問。':''))+'</p></fieldset></form>';
}
function setArea(id){area=id;render();q("#view h2")?.focus()}
function drawNav(){nav.innerHTML=[...CASE.places.map(p=>[p.id,p.title]),["notes","記事簿"]].map(([id,t])=>'<button data-go="'+id+'" aria-pressed="'+(id===area)+'">'+t+'</button>').join("");nav.querySelectorAll("button").forEach(b=>b.onclick=()=>setArea(b.dataset.go))}
function drawPlace(p){
 const w=CASE.people[p.who];
 view.innerHTML='<section class="place"><p class="leadline">校慶夜 · '+p.time+'</p><h2 tabindex="-1">'+p.title+'</h2><p class="scene">'+p.scene+'</p><div class="props">'+(p.who==="sam"?[...p.items,dutyId]:p.items).map(id=>{const c=clue(id);return '<details class="prop" data-prop="'+id+'"><summary>'+c.title+'</summary><div class="prop-body"><p class="quiet">'+c.kind+'</p><p class="prop-copy">'+esc(c.body)+'</p></div></details>'}).join("")+'</div><div class="person"><h3>'+w.name+'<small>'+w.role+'</small></h3>'+w.lines.map(([a,b],i)=>'<details class="prop testimony" data-statement="'+p.who+':'+i+'"'+(p.who==="sam"&&i===0&&heard.has("sam:0")?' open':'')+'><summary>「'+a+'」</summary><blockquote class="quote">'+esc(p.who==="sam"&&i===0?shortClaim:b)+'</blockquote>'+(p.who==="sam"&&i===0?'<div class="prop-body" id="sam-cross">'+samQuestion()+'</div>':'')+'</details>').join("")+'</div><p class="quiet">睇過嘅資料同口供會自動記低。</p></section>';
 function bindCross(){
  const form=q("#sam-followup");
  if(!form)return;
  form.onsubmit=e=>{
   e.preventDefault();
   const chosen=q("#sam-evidence").value;
   if(!found.has(chosen))return;
   if(chosen!==dutyId){samFeedback=true;q("#sam-feedback").textContent="一心：「呢份資料睇唔到係邊個處理過群組嗰段喎。」";return}
   samFollowed=true;samFeedback=false;q("#sam-cross").innerHTML=samQuestion();
  };
 }
 bindCross();
 view.querySelectorAll(".prop").forEach(d=>d.ontoggle=()=>{
  if(!d.open)return;
  if(d.dataset.prop)found.add(d.dataset.prop);else heard.add(d.dataset.statement);
  const cross=q("#sam-cross");
  if(cross&&!samFollowed&&heard.has("sam:0")){
   const old=q("#sam-evidence")?.value;
   cross.innerHTML=samQuestion();bindCross();
   if(old&&q("#sam-evidence"))q("#sam-evidence").value=old;
  }
 });
}
function statement(id){const [p,i]=id.split(":");return id==="sam:0"?shortClaim:CASE.people[p].lines[i][1]}
function select(title,opts,i,empty){
 return '<label>'+title+'<select required data-answer="'+i+'"><option value="">'+empty+'</option>'+opts.map(([k,t])=>'<option value="'+k+'" '+(report[i]===k?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>'
}
function drawNotes(){
 if(phase){drawEnding();return}
 const evidence=[...found].map(id=>[id,clue(id).title]);
 const claims=[...heard].map(id=>[id,CASE.people[id.split(":")[0]].name+'：'+statement(id)]);
 view.innerHTML='<section class="notebook"><h2 tabindex="-1">校刊記事簿</h2><p>一個人收埋咗嘢，唔代表佢做咗成件事。揀一句講法，再用資料解釋點解唔成立。</p><details class="note"><summary>資料（'+evidence.length+'）</summary>'+(found.size?'<ul>'+evidence.map(([id,t])=>'<li><b>'+t+'</b><div class="excerpt">'+esc(clue(id).body)+'</div></li>').join("")+'</ul>':'<p>仲未睇過現場嘅資料。</p>')+'</details><details class="note"><summary>口供（'+claims.length+'）</summary>'+(heard.size?'<ul>'+claims.map(([,t])=>'<li>'+esc(t)+'</li>').join("")+(samFollowed?'<li><b>一心（追問）</b>：'+esc(followup)+'</li>':'')+'</ul>':'<p>行去搵當事人傾吓。</p>')+'</details><form id="verdict"><fieldset><legend>廣播室嗰一刻</legend>'+select('邊句口供，令你以為冇人手動播？',claims,0,'揀一句聽過嘅口供')+select('邊份資料推翻呢句？',evidence,1,'揀一份睇過嘅資料')+select('再用邊份資料鎖定撳掣嘅人？',evidence,2,'揀一份睇過嘅資料')+'</fieldset><fieldset><legend>把聲同動機</legend>'+select('邊份資料解釋「認錯」嗰句點拼出嚟？',evidence,3,'揀一份睇過嘅資料')+select('你估佢想做咩？',motives,4,'揀一個解釋')+select('邊份資料最支持呢個動機？',evidence,5,'揀一份睇過嘅資料')+'</fieldset><div class="action-line"><button class="primary" type="submit">交校刊稿</button><button class="secondary" id="hint" type="button">畀個提示</button></div></form><p id="hintline" class="quiet">'+(hints?hintsText[hints-1]:"")+'</p><p id="error" role="status" class="alert">'+esc(error)+'</p></section>';
 q("#hint").onclick=()=>{hints=Math.min(hints+1,hintsText.length);q("#hintline").textContent=hintsText[hints-1]};
 view.querySelectorAll("[data-answer]").forEach(x=>x.onchange=()=>{report[+x.dataset.answer]=x.value;error="";q("#error").textContent=""});
 q("#verdict").onsubmit=e=>{
  e.preventDefault();
  if(report.join("|")!=="ka:0|log|key|script|review|score"){
   error="呢份稿未夠證據。試吓逐句讀返：每份資料係直接證明你寫嗰句，定係只令某個人睇落可疑？";
   q("#error").textContent=error;return;
  }
  error="";phase=1;drawEnding();q("#view h2").focus();
 };
}
function drawEnding(){
 if(phase===1){
  view.innerHTML='<section class="ending"><p class="leadline">頒獎前 · 案情已還原</p><h2 tabindex="-1">把聲係允行嘅。嗰句唔係。</h2><p>兩段試咪被剪成一句「認錯」。試咪稿解釋咗「認錯」嗰句點嚟；操作紀錄證明有人親手撳掣，值日老師嘅記錄就證明當時房內只得嘉敏。你將兩樣嘢攤喺佢面前。佢望咗一眼張覆核單：「我只係想佢哋唔好頒住。冇諗過成班會真係信佢改分。」</p><p>校刊老師等你交稿。你想先做邊樣？</p><div class="action-line"><button id="correct" class="primary">先出更正，幫允行澄清</button><button id="review" class="secondary">先連證據交俾老師，要求暫停頒獎</button></div></section>';
  q("#correct").onclick=()=>{phase=2;drawEnding();q("#view h2").focus()};
  q("#review").onclick=()=>{phase=3;drawEnding();q("#view h2").focus()};
 } else {
  view.innerHTML='<section class="ending"><p class="leadline">後記</p><h2 tabindex="-1">'+(phase===2?"更正出咗，班群組靜咗。":"禮堂冇響起頒獎音樂。")+'</h2><p>'+(phase===2?"你先交一段唔點名嘅更正，講清楚廣播係剪接，原片同成績覆核單另交老師。允行喺校刊枱邊停咗一停：「唔該。張分紙都要對返，唔好掛住講我。」":"老師睇完覆核單同錄影，叫司儀收起得獎信封。之後校刊先發更正。允行望住台上空咗嘅頒獎枱：「下次，佢哋有嘢問可唔可以問我先？」")+'</p><button id="replay" class="secondary">由頭再玩</button></section>';
  q("#replay").onclick=()=>{found.clear(); heard.clear(); report.fill(""); phase=0; error=""; hints=0;samFollowed=false;samFeedback=false;q("#play").hidden=true;q("#opening").hidden=false;q("#start").focus();window.scrollTo(0,0)}
 }
}
function render(){drawNav();if(area==="notes")drawNotes();else drawPlace(CASE.places.find(p=>p.id===area))}
q("#start").onclick=()=>{q("#opening").hidden=true;q("#play").hidden=false;setArea("hall");window.scrollTo(0,0)};
})();
