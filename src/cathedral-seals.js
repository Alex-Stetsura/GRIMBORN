// Cathedral's optional relic deduction: actual readable symbols on original
// physical pedestals and real clue stations. No new combat or reward engine.
const CathedralSeals=(()=>{
 const defs=Object.freeze([{id:"wing",name:"Крыло",text:"Крыло путника"},{id:"crown",name:"Корона",text:"Корона отрёкшегося"},{id:"glass",name:"Часы",text:"Песочные часы"}]);
 const clear=(a,b)=>!LocationGeometry.firstBlock(5,a.x,a.y,b.x-a.x,b.y-a.y,12);
 function layout(cx,cy){
  const cell=LocationGeometry.cell(5,cx,cy),aisle=cell.objects.find(o=>o.kind==="cathedralAisle");
  if(!aisle)return null;
  const x=aisle.x+aisle.w/2,y=aisle.y+aisle.h;
  const lectern={x,y:y+147},second={x,y:aisle.y-65};
  const pedestals=[{x:x-77,y:y+76},{x,y:y+53},{x:x+77,y:y+76}];
  const points=[lectern,second,...pedestals];
  if(points.some(q=>LocationGeometry.blocked(5,q.x,q.y,24))||!clear(lectern,second)||pedestals.some(q=>!clear(lectern,q)))return null;
  return {lectern,second,pedestals};
 }
 function pick(rng,avoid=-1){
  const pool=defs.map((_,i)=>i).filter(i=>i!==avoid);
  return pool[Math.min(pool.length-1,Math.floor(rng()*pool.length))];
 }
 function createStages(rng=Math.random){
  const wanted=[[1,-1],[2,0],[2,1]],used=new Set(),stages=[];let previous=-1;
  for(const [i,[cx,cy]] of wanted.entries()){
   let chosen;
   for(const [x,y] of [[cx,cy],[cx+1,cy],[cx,cy+1],[cx-1,cy],[cx,cy-1]]){const key=x+":"+y;if(used.has(key))continue;const q=layout(x,y);if(q){chosen=q;used.add(key);break;}}
   if(!chosen)return null;
   const answer=pick(rng,previous);previous=answer;
   const order=[0,1,2];for(let j=2;j>0;j--){const k=Math.min(j,Math.floor(rng()*(j+1)));[order[j],order[k]]=[order[k],order[j]];}
   const excluded=defs.map((_,n)=>n).filter(n=>n!==answer);
   chosen.answer=answer;chosen.clues=i===0?["Искомый лик: "+defs[answer].text]:i===1?["Не "+defs[excluded[0]].name+" и не "+defs[excluded[1]].name]:["Исключи: "+defs[excluded[0]].name,"Исключи: "+defs[excluded[1]].name];
   chosen.read=0;chosen.done=false;chosen.mistakes=0;chosen.wave=false;chosen.clueWave=false;chosen.label=["Первый неф","Второй неф","Последняя исповедь"][i];
   chosen.pedestals=chosen.pedestals.map((q,j)=>({...q,symbol:order[j],rejected:false,claimed:false}));
   stages.push(chosen);
  }
  return stages;
 }
 function clue(s){return s.clues.slice(0,s.read).join(" · ");}
 function nextLectern(s){return s.read===0?s.lectern:s.second;}
 function nearby(s){return s.pedestals.filter(q=>!q.rejected&&!q.claimed&&dist(p,q)<=33&&!LocationGeometry.firstBlock(5,p.x,p.y,q.x-p.x,q.y-p.y,0)).sort((a,b)=>dist(p,a)-dist(p,b))[0]||null;}
 function read(s){if(s.read>=s.clues.length)return false;s.read++;return true;}
 function decide(s,q){
  if(!q||s.done||s.read!==s.clues.length||!s.pedestals.includes(q)||q.rejected||q.claimed)return null;
  if(q.symbol===s.answer){q.claimed=true;s.done=true;return true;}
  q.rejected=true;s.mistakes++;return false;
 }
 function draw(s,active){
  for(const [i,pt] of [s.lectern,s.second].entries())if(i<s.clues.length){
   const x=X(pt.x),y=Y(pt.y);if(x<-70||x>W+70||y<-70||y>H+70)continue;CathedralChimeArt.draw(c,"lectern",x,y);if(i<s.read){c.save();c.fillStyle="#c6d6a5";c.font="bold 12px sans-serif";c.textAlign="center";c.fillText("✓",x,y-38);c.restore();}
  }
  for(const q of s.pedestals){
   const x=X(q.x),y=Y(q.y);if(x<-90||x>W+90||y<-90||y>H+90)continue;
   CathedralSealArt.draw(c,defs[q.symbol].id,x,y,58);
   if(q.claimed||q.rejected){c.save();c.fillStyle=q.claimed?"#c5d6a2":"#d09a8c";c.font="bold 13px sans-serif";c.textAlign="center";c.fillText(q.claimed?"✓":"×",x,y-55);c.restore();if(q.claimed)glow(x,y-20,25,"#b7c8a4",.10);}
   else if(active&&s.read===s.clues.length&&dist(p,q)<130){c.save();c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#191721e5";c.fillRect(x-25,y-58,50,13);c.fillStyle="#e5d6b8";c.fillText(defs[q.symbol].name,x,y-48);c.restore();}
  }
 }
 return Object.freeze({defs,layout,createStages,clue,nextLectern,nearby,read,decide,draw});
})();
