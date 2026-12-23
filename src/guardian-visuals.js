// Final guardian art is intentionally separate from recurring boss sprites.
function drawFinalGuardian(e,x,y){
 if(e.guardianId==="cave"||e.guardianId==="village"){drawMapCreature(e,x,y,true);return;}
 const phase=e.phase||1,t=anim*4,wind=e.warn>0?1-e.warn/(e.warnMax||1):0,hit=e.specialActive>0?Math.sin((e.specialElapsed||0)*13):0;
 const sway=Math.round(Math.sin(t)*2),lift=Math.round(wind*5),col=e.specialColor;
 c.save();c.translate(x,y);
 c.globalAlpha=e.hit>0?.48:1;
 c.fillStyle="#151019";c.beginPath();c.ellipse(0,0,29,10,0,0,Math.PI*2);c.fill();
 function poly(points,color){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fillStyle=color;c.fill();}
 c.translate(sway,-lift);
 if(e.guardianId==="forest"){
  // Animated branches, split ancient bark plates, moss, glowing heartwood.
  for(const sign of [-1,1]){
   const a=sign*(.12+wind*.28+Math.sin(t+sign)*.05);
   c.save();c.translate(sign*16,-32);c.rotate(a);
   poly([[0,-8],[sign*14,-22],[sign*22,-18],[sign*28,-31],[sign*26,-10],[sign*18,0],[sign*17,15],[sign*9,19],[0,2]],"#30251c");
   poly([[sign*3,-8],[sign*13,-18],[sign*18,-14],[sign*11,0],[sign*13,12],[sign*8,15]],"#6c5333");
   rect(sign*10-3,-15,6,6,"#536b35");rect(sign*22-3,-21,6,4,"#83a34a");c.restore();
   poly([[sign*6,-12],[sign*18,-10],[sign*22,4],[sign*12,5],[sign*7,-1]],"#372a21");
  }
  poly([[-17,-14],[-22,-47],[-14,-66],[0,-71],[15,-66],[22,-47],[16,-14],[7,-5],[-8,-5]],"#28251e");
  poly([[-15,-47],[-9,-62],[8,-63],[16,-48],[13,-16],[0,-11],[-12,-17]],"#795b38");
  for(let i=0;i<5;i++){const xx=-12+i*6;rect(xx,-52+(i%2)*4,3,28,"#4a3828");rect(xx+2,-52+(i%2)*4,1,25,"#b08c54");}
  poly([[-15,-63],[-24,-77],[-30,-73],[-26,-90],[-16,-78],[-10,-75],[-5,-89],[1,-72],[10,-76],[17,-88],[20,-75],[28,-79],[32,-67],[17,-65]],"#51422d");
  rect(-19,-76,10,5,"#658944");rect(9,-75,10,6,"#6e9950");rect(-5,-70,10,4,"#abc573");
  rect(-11,-60,7,4,"#c6f4a1");rect(4,-60,7,4,"#c6f4a1");rect(-8,-44,16,19,"#2d3826");
  poly([[0,-43],[8,-35],[0,-25],[-8,-35]],col);poly([[0,-40],[4,-35],[0,-29],[-4,-35]],"#efffd1");
  if(phase>1){rect(-14,-24,5,4,col);rect(9,-31,5,4,col);}
  if(phase===3)for(let i=0;i<6;i++)rect(-17+i*6,-18-i%2*4,3,7,"#d4f7a3");
 }else if(e.guardianId==="ruins"){
  // Ruined royal armor, broken crown, spectral banners and an oversized blade.
  poly([[-25,-45],[-35,-15],[-23,-7],[-13,-18],[13,-17],[28,-7],[35,-24],[25,-46]],"#332543");
  poly([[-23,-42],[-29,-15],[-20,-13],[-15,-28],[15,-28],[24,-13],[29,-19],[22,-42]],"#71578a");
  for(const sign of [-1,1]){rect(sign*9-5,-17,10,15,"#39384c");rect(sign*12-7,-3,14,5,"#706f81");}
  poly([[-20,-48],[-15,-62],[15,-62],[21,-47],[14,-17],[-14,-17]],"#34333e");
  poly([[-16,-48],[-11,-57],[11,-57],[17,-47],[11,-21],[-11,-21]],"#777b8b");
  for(let i=0;i<4;i++){rect(-10,-47+i*6,20,3,i%2?"#bbb6cb":"#5b5e70");}
  rect(-15,-60,30,7,"#a4a9b5");rect(-12,-79,24,20,"#3e3a50");rect(-9,-75,18,14,"#646174");
  rect(-8,-70,16,4,"#171421");rect(-7,-69,5,2,"#f1d2ff");rect(2,-69,5,2,"#f1d2ff");
  poly([[-17,-79],[-20,-91],[-10,-86],[-4,-94],[1,-86],[10,-94],[14,-86],[20,-90],[17,-79]],"#c7a86f");rect(-12,-83,24,3,"#f0d09a");
  c.save();c.translate(21,-34);c.rotate(-.25+wind*.96+hit*.3);rect(-4,-5,9,20,"#484759");rect(-9,-9,18,5,"#d4b8ff");
  poly([[-4,-10],[-5,-51],[0,-60],[5,-51],[4,-10]],"#c5c6e1");rect(-1,-51,2,37,"#f1dcff");c.restore();
  if(phase>1){rect(-16,-32,7,4,col);rect(7,-32,7,4,col);}
  if(phase===3){for(let i=0;i<5;i++)rect(-12+i*5,-47,2,24,"#e1b8ff");}
 }else{
  // Basalt armor cracked by literal magma, horned floating skull, ember crown.
  for(const sign of [-1,1]){
   poly([[sign*11,-27],[sign*27,-42],[sign*34,-32],[sign*29,-13],[sign*15,-8]],"#2c2125");
   poly([[sign*15,-28],[sign*26,-37],[sign*29,-30],[sign*25,-15],[sign*17,-13]],"#64342c");rect(sign*23-3,-28,6,12,"#ff6c38");
   poly([[sign*7,-17],[sign*19,-15],[sign*23,2],[sign*8,3]],"#51302b");
  }
  poly([[-20,-43],[-13,-66],[11,-66],[21,-44],[16,-14],[4,-5],[-14,-14]],"#2c2025");
  poly([[-15,-46],[-9,-59],[8,-59],[15,-43],[12,-18],[1,-10],[-12,-18]],"#6d382a");
  for(const sign of [-1,1]){poly([[sign*3,-53],[sign*10,-46],[sign*6,-35],[sign*13,-21],[sign*7,-15],[sign*2,-32]],"#f56b36");}
  poly([[-15,-57],[-19,-75],[-12,-84],[11,-84],[19,-75],[14,-57],[7,-53],[-7,-53]],"#352529");
  poly([[-14,-76],[-23,-86],[-26,-97],[-13,-89],[-6,-84],[7,-84],[13,-89],[26,-97],[23,-86],[14,-76]],"#9b4430");
  rect(-11,-73,8,4,"#ffb75d");rect(3,-73,8,4,"#ffb75d");rect(-6,-60,12,3,"#ff6a30");
  for(let j=0;j<5;j++){const h=10+Math.sin(t*1.7+j*2)*5+phase*3,b=-17+j*8;poly([[b,-83],[b+4,-83-h],[b+8,-83]],j%2?"#ffbb58":"#f45c30");}
  if(phase>1)for(let j=0;j<4;j++)rect(-10+j*6,-27,3,7,"#ffbd68");
  if(phase===3)poly([[0,-50],[9,-39],[0,-25],[-9,-39]],"#ffd184");
 }
 c.restore();glow(x,y-38,60,col);
}
function drawGuardianHazard(q,kind,col,f){
 c.save();c.fillStyle=col;c.strokeStyle="#fff0d4";c.lineWidth=2;
 if(kind==="guardianForest"){
  const h=12+19*Math.sin(Math.PI*(.1+.8*f));
  for(let j=-1;j<=1;j++){const x=q.x+j*7,y=q.y+Math.abs(j)*3;c.beginPath();c.moveTo(x-5,y+5);c.lineTo(x+2,y-h);c.lineTo(x+5,y+5);c.closePath();c.fill();c.stroke();}
 }else if(kind==="guardianRuins"){
  c.translate(q.x+Math.cos(q.a)*q.len*f,q.y+Math.sin(q.a)*q.len*f);c.rotate(q.a);
  c.beginPath();c.moveTo(-14,-5);c.lineTo(13,-3);c.lineTo(23,0);c.lineTo(13,3);c.lineTo(-14,5);c.closePath();c.fill();c.stroke();
 }else if(q.shape==="disc"){
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5,x=q.x+Math.cos(a)*q.r*.5,y=q.y+Math.sin(a)*q.r*.5;c.fillRect(x-2,y-14*f,4,8+8*f);}
 }else{
  for(let j=0;j<12;j++){const a=q.a-q.arc+(j+.5)*2*q.arc/12,x=q.x+Math.cos(a)*(q.r-q.w*.4),y=q.y+Math.sin(a)*(q.r-q.w*.4);c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x,y-9-9*Math.sin(f*4+j));c.closePath();c.fill();c.stroke();}
 }
 c.restore();
}
function drawRelicVisuals(){
 const r=p.relic;if(!r?.id)return;
 c.save();c.translate(X(0),Y(0));c.scale(1,.72);
 if(r.id==="fallenSeal"&&time<r.shockUntil){const f=1-(r.shockUntil-time)/.5;c.globalAlpha=1-f;c.strokeStyle="#d4b8ff";c.lineWidth=3;c.beginPath();c.arc(r.shockX,r.shockY,112*Math.max(.1,f),0,Math.PI*2);c.stroke();}
 if(r.id==="ashenCrown"&&time<r.auraUntil){c.globalAlpha=.6+.2*Math.sin(anim*8);c.strokeStyle="#e67279";c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,94,0,Math.PI*2);c.stroke();for(let i=0;i<12;i++){const a=anim*1.8+i*Math.PI/6,x=p.x+Math.cos(a)*91,y=p.y+Math.sin(a)*91;c.fillStyle=i%2?"#a82f4c":"#f48b93";c.beginPath();c.moveTo(x-3,y+3);c.lineTo(x+3,y+3);c.lineTo(x,y-7-Math.sin(anim*9+i)*3);c.closePath();c.fill();}}
 c.restore();
}
