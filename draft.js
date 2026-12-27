'use strict';
// Temporary blocking only. Keep scene geometry even when replacing it with the commissioned art.
for(const c of Object.values(cases)){
 const w=c.visual;
 if(!w?.draft)continue;
 w.rooms??=c.places.map(({items})=>items.length===3
  ?[[18,55,28,52],[50,53,28,52],[82,55,28,52]]
  :[[27,55,38,56],[73,53,38,56]]);
}
function studyScene(key,i,style){
 const w=world[key],p=cases[key].places[i];
 const objects=join(p.items,(k,j)=>{
  const [x,y,width,height]=w.rooms[i][j];
  return `<span class="sample-prop" style="left:${x}%;top:${y}%;width:${width}%;height:${height}%"><b>${w.props[k]}</b><i>${marker(j+1)}</i></span>`;
 });
 return `<span class="picture layout-study" style="${style};background-image:linear-gradient(158deg,#183443,#11202a)" aria-hidden="true"><span class="study-legend">場景草圖　/　${p.name}</span>${objects}</span>`;
}
