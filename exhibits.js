/* Non-interactive facsimiles for the evidence viewer. The text transcript
   next to each image remains the canonical, accessible case record. */
function exhibit(id,k) {
  const block=(kind,html)=>`<div class="fac fac-${kind}" aria-hidden="true">${html}</div>`;
  const plate=(content,kind='blueprint')=>block(kind,
    `<svg viewBox="0 0 280 138" xmlns="http://www.w3.org/2000/svg" focusable="false">${content}</svg>`);
  const line=(x,y,txt,color='#e3eeef',size=14,anchor='middle')=>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}">${txt}</text>`;
  if(id==='tape' && Object.prototype.hasOwnProperty.call(slips,k)) {
    return block('slip',`<div><span>№ ${k.slice(1)}</span><strong>${slips[k]}</strong></div>`);
  }
  switch(id+'/'+k){
    case 'quick/receipt':
      return block('stub',`<div><span>夜曲唱片　／　取貨聯</span><strong>028</strong><time>阿欣　已簽收</time></div>`);
    case 'quick/albums':
      return block('register fac-quick-albums',`<div>唱片<span>《夜航》</span><span>《回家》</span></div><div>編號<span>017</span><span>028</span></div>`);
    case 'tape/notes':
      return block('slips',Object.entries(slips).map(([key,text])=>
        `<div><span>${key.slice(1)}</span>${text}</div>`).join(''));
    case 'tape/keys':
      return block('register',`<div>領匙人<span>森叔</span><span>阿欣</span><span>樂仔</span></div>
        <div>匙印<span>■</span><span>★</span><span><i></i></span></div>`);
    case 'tape/ticket':
      return block('stub',`<div><span>夜曲唱片　／　寄存聯</span>
        <strong>M1</strong><time>22:10</time><i></i></div>`);
    case 'school/splice': {
      const track=(range,phase)=>{
        const bars=Array.from({length:54},(_,n)=>{
          const amplitude=Math.abs(Math.sin(n*2.73+phase)*Math.cos(n*.18+phase)*.88);
          return `<i style="height:${Math.round(11+amplitude*85)}%"></i>`;
        });
        return `<div><span>${range}</span><div>${bars.join('')}</div></div>`;
      };
      return block('splice',`<div><span>校慶試咪_B</span>18:40</div>
        <div>${track('00:10–00:12',.64)}${track('01:06–01:08',2.3)}</div>
        <div><span>0 s</span><span>2 s</span>4 s</div>`);
    }
    case 'tea/cam':
      return plate(`
        <path fill="#334449" d="M0 0H280V138H0z"/>
        <path fill="#53605e" d="M0 95 280 85V138H0z"/>
        <path fill="#1c2b30" d="M8 67H88V81L97 99V119H8z"/>
        <rect x="13" y="72" width="68" height="19" rx="1" fill="#10181a"/>
        ${line(47,86,'15:12','#a8ecd1',15)}
        <path stroke="#919991" stroke-width="3" stroke-dasharray="6 4" d="M16 98H82M16 105H86"/>
        <g stroke="#c5dcd3">
          <path fill="#78948f" fill-opacity=".58" d="M196 49H254V57Q265 63 265 73V118Q265 126 257 126H193Q185 126 185 118V73Q185 63 196 57z"/>
          <path fill="#33494c" d="M191 43H259V51H191Z"/>
          <path fill="#ac4141" d="M204 65H245V120H204Z" transform="rotate(-13 225 95)"/>
          <rect x="189" y="79" width="72" height="26" fill="#dae3d6"/>
          <path fill="none" d="M193 68V77M193 108V117"/>
        </g>
        <g transform="translate(450 0) scale(-1 1)">${line(225,99,'TIPS','#263533',21)}</g>
        <path fill="#d2b599" stroke="#6a5950" stroke-width="1.4" stroke-linejoin="round" d="M118 141L123 104Q119 95 107 85L92 66Q89 58 97 59Q102 59 113 70L107 31Q107 23 114 24Q118 24 119 30L125 57L124 18Q125 10 132 12Q136 12 136 18L137 55L141 23Q141 17 147 18Q152 18 152 25L149 58L155 38Q158 33 162 34Q167 36 165 43L160 81Q158 94 153 102L157 141Z"/>
        <path fill="none" stroke="#937865" d="M115 73Q132 75 133 94M121 65Q135 71 154 67M139 88Q143 78 155 79"/>
        <path fill="#1f87ef" stroke="#9dbfee" stroke-width="1.5" d="M120 102Q138 106 155 101L156 113Q138 118 119 114Z"/>
        <circle cx="15" cy="15" r="4" fill="#ff8276"/>
        ${line(26,20,'REC','#fff',13,'start')}${line(267,20,'15:12','#fff',13,'end')}
        `,'cctv');
    case 'estate/plan':
      return plate(`
        <path fill="none" stroke="#fb997c" stroke-width="4" d="M49 25V116"/>
        <path fill="none" stroke="#80eadb" stroke-width="4" d="M136 116V22H184"/>
        <path fill="none" stroke="#ffd46a" stroke-width="4" d="M231 116V22H184"/>
        <path fill="#132937" stroke="#b8cdd3" d="M18 9H80V35H18zM154 9H213V35H154z"/>
        ${line(49,27,'平台')}${line(184,27,'東廊')}
        <rect x="203" y="39" width="56" height="20" fill="#142631" stroke="#f9ce6c" stroke-dasharray="3 2"/>
        ${line(231,54,'F 閘','#ffd46a',13)}
        ${[[49,'紅梯','兒童畫牆','#fb997c'],[136,'青梯','花磚','#80eadb'],[231,'黃梯','魚缸','#ffd46a']].map(([x,stair,landmark,color])=>
          `<rect x="${x-36}" y="66" width="72" height="22" fill="#132733"/>
          ${line(x,82,landmark)}<rect x="${x-27}" y="102" width="54" height="26" rx="4" fill="${color}"/>
          ${line(x,120,stair,'#192733')}`).join('')}`);
    case 'cinema/edge': {
      const cut='M25 66l13 5 10 -8 15 7 6 -2 21 -1 11 8 9 -7 8 1 13 -6 4 1 9 9 11 -3 12 -7 9 5 12 -1 10 5 9 -8 9 -1 6 7 14 1 9 -7 10 2';
      return plate(`
        <path fill="#ebd6ad" d="${cut}V11H25Z"/>
        <path fill="#ead2a0" transform="translate(0 5)" d="${cut}V123H25Z"/>
        <path d="M37 58V23H243V56M37 86V116H243V86" fill="none" stroke="#ab7848"/>
        ${line(140,47,'紀 念 版','#7d4628',16)}
        ${line(140,107,'№ 37','#793526',23)}
        <path fill="none" stroke="#355e8d" stroke-width="2" d="M56 58l4 10m2 5 4 10M150 60l-6 12m-2 5 -5 10M204 53l8 10m2 5 6 9"/>
      `);
    }
    case 'cinema/sale':
    case 'ferry/note': {
      const chat=cases[id].items[k].body.split('\n');
      return block('chat',chat.map((txt,i)=>{
        const [head,msg]=txt.split('：「');
        return `<div><span>${head}</span>${msg.slice(0,-1)}</div>`;
      }).join(''));
    }
    case 'ferry/panel':
      return plate(`
        ${[[39,'東廊','細'],[100,'西廊','大']].map(([y,side,scale])=>
          `<g transform="translate(0 ${y})">
            <path fill="none" stroke="#92aec1" stroke-width="2" d="M79 0H186M97 -5l6 5 -6 5M159 -5l6 5 -6 5"/>
            <rect x="15" y="-17" width="72" height="34" rx="4" stroke="#f6ba7a" fill="#172d37"/>
            ${line(51,5,side+'手柄','#ffd197')}
            <circle cx="185" cy="0" r="6" fill="#b43e40" stroke="#ffaba5"/>
            ${line(231,5,scale+'海豚眼')}
          </g>`).join('')}
        <path stroke="#9fbed088" stroke-dasharray="4 4" d="M16 69H264"/>`);
    case 'light/laptop': {
      const rows=cases[id].items[k].body.split('\n').slice(1);
      return block('log','<div><span>證號</span><span>入閘</span><span>出閘</span></div>'+
        rows.map(row=>`<div>${row.split(/\s+(?:–\s+)?/).map(v=>`<span>${v}</span>`).join('')}</div>`).join(''));
    }
    default: return '';
  }
}
