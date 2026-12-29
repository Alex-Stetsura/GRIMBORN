// The Ancient Tree: all pose state is renderer-only; the creature's collision,
// movement and attack windows remain exactly as defined by GuardianRules.
const AncientTreePoses=new WeakMap();
function drawAncientTree(e,x,y){
 const phase=e.phase||1,active=e.specialActive>0,warning=e.warn>0;
 const wind=warning?Math.max(0,Math.min(1,1-e.warn/(e.warnMax||1))):0;
 const release=active?Math.sin(Math.min(1,(e.specialElapsed||0)/.32)*Math.PI*.5)*Math.max(0,1-(e.specialElapsed||0)/1.4):0;
 const prev=AncientTreePoses.get(e),dx=prev?e.x-prev.x:0,dy=prev?e.y-prev.y:0;
 const delta=prev?Math.min(.1,Math.max(0,anim-prev.at)):0;
 let gait=prev?.gait||0;gait+=Math.min(8,Math.hypot(dx,dy))*.115;
 const moving=Math.hypot(dx,dy)>.02,stepAmp=moving?1:Math.max(0,(prev?.stepAmp||0)-delta*6);
 const j=e.specialKind==="guardianAbyssJudgment"?e.abyssJudgment:null;
 let angle=warning||active?(j&&active&&j.echo&&e.specialElapsed>=j.duration*.56?j.angle+j.side*Math.PI/2:e.specialAngle??Math.atan2(p.y-e.y,p.x-e.x)):moving?Math.atan2(dy,dx):prev?.angle??Math.atan2(p.y-e.y,p.x-e.x);
 if(!Number.isFinite(angle))angle=Math.PI/2;
 AncientTreePoses.set(e,{x:e.x,y:e.y,at:anim,gait,angle,stepAmp});
 const side=Math.abs(Math.cos(angle))>Math.abs(Math.sin(angle)),back=!side&&Math.sin(angle)<0,flip=side&&Math.cos(angle)<0?-1:1;
 const pulse=.5+.5*Math.sin(anim*(phase===3?8:4));
 const lean=side?5:back?-2:0,bob=Math.abs(Math.sin(gait))*2*stepAmp,twist=Math.sin(gait)*2*stepAmp;
 const core=phase===3?"#d4ff9d":phase===2?"#9fdd79":"#77ad79";
 function shape(points,color,outline=null){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fillStyle=color;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=.85;c.stroke();}}
 function line(points,color,width=1){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.stroke();}
 function root(points,width=4){line(points,"#140e11",width+2.4);line(points,phase===3?"#54422e":"#4d3a29",width);line(points.map(([a,b])=>[a-.6,b-.8]),"#89704a",Math.max(.7,width*.22));}
 function bark(x,y,scale,flip=1){
  c.save();c.translate(x,y);c.scale(flip*scale,scale);
  shape([[0,0],[7,-5],[13,1],[9,9],[8,24],[1,30],[-5,24],[-3,12]],"#251b19","#120f11");
  shape([[1,1],[6,-3],[10,2],[5,11],[6,22],[1,27],[-2,22]],"#66503a");
  shape([[1,3],[5,0],[4,14],[1,24],[-1,20]],"#92754e");
  line([[7,2],[5,8],[7,15],[3,24]],"#392b25",1.5);
  line([[-1,8],[2,14],[0,20]],"#b08b58",.7);
  line([[2,2],[4,7],[2,10],[3,15]],"#b69c70",.45);
  line([[7,13],[5,18],[6,21]],"#38261e",.6);c.restore();
 }
 function knot(x,y,r){c.fillStyle="#171213";c.beginPath();c.ellipse(x,y,r,r*.7,-.5,0,Math.PI*2);c.fill();c.strokeStyle="#786044";c.lineWidth=1.2;c.stroke();line([[x-r*.6,y],[x,y-r*.3],[x+r*.5,y]],"#3b2d24",.8);}
 c.save();c.translate(x,y);c.fillStyle="#130f14";c.globalAlpha=.72;c.beginPath();c.ellipse(0,1,33,11,0,0,Math.PI*2);c.fill();
 c.globalAlpha=e.hit>0?.55:1;c.scale(flip,1);c.translate(twist,-bob);
 // Knotted feet: opposite-phase ground contact and root tendrils.
 for(const s of [-1,1]){
  const stride=Math.sin(gait+(s===1?Math.PI:0))*5.4*stepAmp;
  const footX=s*(side?9:13)+(side?stride:stride*.5),footY=side?0:stride*.65;
  root([[s*8,-23],[s*14,-12],[footX,footY-3],[footX+s*9,footY+2]],8);
  root([[footX,footY-2],[footX+s*6,footY+3],[footX+s*15,footY+1]],3.5);
  root([[footX,footY-2],[footX-s*4,footY+5],[footX-s*9,footY+6]],2.5);
 }
 const raise=phase===1?-.22:phase===2?-.75:-1.25;
 // Arms remain asymmetrical, with the far arm occluded in profiles.
 function arm(s,far=false){
  c.save();c.translate(s*(side?(far?11:15):20)+lean,-49);
  const pose=phase===2?(s===1?raise:raise*.32):raise;
  const a=s*(Math.sin(gait+s)*.15*stepAmp+(far?.17:0)+wind*pose+release*(phase===3?.85:phase===2?(s===1?1.18:.25):.56));
  c.rotate(a);
  shape([[s*-5,-4],[s*7,-11],[s*17,-3],[s*21,11],[s*13,18],[s*19,31],[s*14,39],[s*6,32],[s*3,19],[s*-4,9]],far?"#2d211b":"#3e2d25","#120e10");
  shape([[s*2,-5],[s*9,-4],[s*15,3],[s*17,12],[s*9,17],[s*11,28],[s*7,30],[s*5,12]],far?"#544332":"#795b3b");
  root([[s*11,-5],[s*20,-8],[s*26,-19],[s*25,-26]],4);
  root([[s*17,7],[s*25,1],[s*30,-8]],3);
  bark(s*8,3,.65,s);bark(s*11,18,.48,s);
  for(let i=0;i<4;i++){const f=s*(6+i*3);root([[s*13,29],[f,35+i%2*4],[f+s*(i-1)*3,42-i%2*3]],2.6);}
  if(phase>1)line([[s*5,2],[s*12,8],[s*9,15],[s*14,23]],core,phase===3?2:1);
  c.restore();
 }
 arm(-1,side);
 // Twisted blackwood spine and overlapping, jagged rib-like bark plates.
 c.translate(lean,-wind*(phase===3?7:4)+release*3);
 const w=side?.76:1;c.save();c.scale(w,1);
 shape([[-18,-9],[-23,-24],[-19,-37],[-26,-51],[-20,-64],[-10,-69],[2,-73],[18,-64],[25,-46],[20,-28],[16,-10],[3,-5],[-8,-8]],"#211a1b","#0e0b0f");
 shape([[-12,-11],[-18,-27],[-13,-42],[-21,-52],[-14,-63],[-5,-67],[2,-62],[14,-64],[18,-49],[13,-33],[12,-15],[2,-8]],"#4f3d2c");
 for(let i=0;i<4;i++){const h=-57+i*12;bark(-17+i%2*3,h,.86,-1);bark(9-i%2*2,h+2,.84,1);}
 for(let i=0;i<5;i++){const xx=-12+i*6,yy=-62+i%2*3;line([[xx,yy],[xx+2,-52],[xx-2,-44],[xx+2,-39]],"#9f8052",.7);}
 if(back){
  root([[-8,-62],[-2,-49],[-4,-27],[1,-10]],9);
  root([[8,-65],[3,-49],[7,-30],[3,-12]],6);
  for(let i=0;i<4;i++){line([[-12,-54+i*11],[1,-48+i*11],[12,-55+i*11]],"#756043",1.2);}
  knot(-9,-42,4);knot(9,-21,3);
  if(phase>1)line([[1,-59],[-2,-43],[3,-34],[0,-19]],core,phase===3?2:1);
 }else{
  // Bark ribs peel apart around a recessed, pulsing organic heart.
  const gap=phase===1?7:phase===2?11:15,hx=side?8:0,hy=-41;
  shape([[hx-2,-57],[hx+gap,-51],[hx+gap+1,-39],[hx+gap-3,-26],[hx-2,-21],[hx-gap,-31],[hx-gap-2,-45]],"#100f14","#1b1716");
  c.save();c.globalAlpha=.26+pulse*.22;c.fillStyle=core;c.beginPath();c.ellipse(hx,hy,gap+2,18,0,0,Math.PI*2);c.fill();c.restore();
  shape([[hx-1,-53],[hx+5,-52],[hx+8,-45],[hx+5,-36],[hx+1,-31],[hx-5,-36],[hx-7,-44],[hx-4,-50]],phase===3?"#9bc24b":"#437a51");
  shape([[hx,-49],[hx+3,-47],[hx+4,-41],[hx,-35],[hx-3,-42],[hx-3,-47]],core);
  shape([[hx,-47],[hx+2,-44],[hx,-40],[hx-1,-44]],"#efffc6");
  for(let i=0;i<4;i++){const yy=-53+i*8;line([[hx-gap-3,yy],[hx-gap+2,yy+4],[hx-4,yy+2]],"#8b6944",1.7);line([[hx+gap+2,yy],[hx+gap-2,yy+4],[hx+4,yy+2]],"#8b6944",1.7);}
  if(phase>1){line([[hx-5,-33],[-10,-25],[-7,-18],[-13,-11]],core,1.3);line([[hx+5,-47],[16,-53],[13,-60]],core,1.2);}
 }
 // Shattered crown of branch antlers, crowned skull and hanging moss.
 c.save();c.translate(side?5:0,-64);
 root([[-12,0],[-20,-9],[-23,-25],[-31,-36]],6);
 root([[-22,-20],[-35,-23],[-40,-32]],3);
 root([[-20,-10],[-33,-10],[-39,-17]],3.5);
 root([[8,-2],[18,-16],[19,-30],[30,-42]],6);
 root([[19,-26],[29,-28],[34,-35]],3.2);
 root([[17,-17],[29,-18],[38,-25]],3.2);
 root([[0,-8],[-1,-23],[4,-34]],4);
 line([[-30,-33],[-36,-40],[-38,-42]],"#715940",1.3);line([[-34,-23],[-40,-25],[-44,-31]],"#66523b",1.3);
 line([[29,-38],[35,-43],[39,-44]],"#806445",1.3);line([[33,-27],[39,-30],[42,-34]],"#66523b",1.3);
 shape([[-12,3],[-15,-8],[-8,-17],[4,-19],[12,-12],[15,-4],[8,6],[1,12],[-8,8]],"#28241f","#100e10");
 shape([[-10,-7],[-5,-12],[4,-13],[9,-7],[6,1],[1,6],[-4,3]],"#98764b");
 if(!back){if(side){shape([[0,-9],[11,-8],[15,-4],[5,-2]],"#130f14");line([[5,-6],[11,-5]],core,2);}
 else{shape([[-11,-8],[-2,-6],[-3,-2],[-10,-3]],"#100e12");shape([[2,-6],[11,-9],[10,-3],[3,-2]],"#100e12");line([[-9,-5],[-5,-4]],core,1.5);line([[5,-4],[9,-6]],core,1.5);}
 line([[-5,1],[-3,5],[0,3],[2,8],[5,3],[7,2]],"#241818",2);
  line([[-8,-11],[-5,-6],[-8,-1]],"#53402e",.9);line([[4,-13],[1,-10],[3,-7]],"#53402e",1);
 } else knot(0,-5,4);
 for(let i=0;i<6;i++){const xx=-24+i*9,yy=-15-(i%3)*3;line([[xx,yy],[xx-2,yy+7],[xx+1,yy+13]],phase===3?"#5b5940":"#4f6340",2);line([[xx,yy+2],[xx+3,yy+5]],"#85905b",1);}
 if(phase===3){for(let i=0;i<5;i++){const sx=-18+i*9;root([[sx,-7],[sx+(i-2)*3,-25],[sx+(i-2)*5,-37-i%2*6]],3);line([[sx,-7],[sx+(i-2)*3,-25]],core,.9);}}
 c.restore();c.restore();c.translate(-lean,wind*(phase===3?7:4)-release*3);arm(1);
 if(phase>1){for(let i=0;i<7+(phase===3?5:0);i++){const a=i*2.39+anim*.5,r=19+(i%4)*5,yy=-43+Math.sin(a*1.3)*30;c.globalAlpha=(.28+pulse*.55)*(phase===3?1:.6);c.fillStyle=i%3===0?"#efffc6":core;c.fillRect(Math.cos(a)*r,yy,phase===3?2:1,2);}}
 c.restore();
}

// Final guardian art is intentionally separate from recurring boss sprites.
function drawFinalGuardian(e,x,y){
 if(typeof BossArtV2!=="undefined"&&BossArtV2.draw(e,x,y))return;
 if(e.guardianId==="forest"){drawAncientTree(e,x,y);return;}
 if(e.guardianId==="cave"||e.guardianId==="village"){drawMapCreature(e,x,y,true);return;}
 const phase=e.phase||1,t=anim*4,wind=e.warn>0?1-e.warn/(e.warnMax||1):0,hit=e.specialActive>0?Math.sin((e.specialElapsed||0)*13):0;
 const sway=Math.round(Math.sin(t)*2),lift=Math.round(wind*5),col=e.specialColor;
 c.save();c.translate(x,y);
 c.globalAlpha=e.hit>0?.48:1;
 c.fillStyle="#151019";c.beginPath();c.ellipse(0,0,29,10,0,0,Math.PI*2);c.fill();
 function poly(points,color){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fillStyle=color;c.fill();}
 c.translate(sway,-lift);
 if(e.guardianId==="ruins"){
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
function drawForestSiegeHazard(q,col,f){
 if(q.shape!=="sector"){drawGuardianHazard(q,"guardianForest",col,f);return;}
 // Bark roots surge along the actual marked outer band, never outside it.
 c.save();c.strokeStyle="#584333";c.lineWidth=4;c.globalAlpha=.85;
 for(let j=0;j<48;j++){
  const a=q.a-q.arc+(j+.5)*2*q.arc/48,rad=q.r-q.w*(.2+.65*f),x=q.x+Math.cos(a)*rad,y=q.y+Math.sin(a)*rad;
  if(X(x)<-35||X(x)>W+35||Y(y)<-50||Y(y)>H+35)continue;
  const ux=Math.cos(a),uy=Math.sin(a),h=10+16*Math.sin(Math.PI*(.1+.8*f));
  c.strokeStyle="#423227";c.lineWidth=5;c.beginPath();c.moveTo(x+ux*15,y+uy*15);c.quadraticCurveTo(x,y-8,x-ux*12,y-uy*12-h);c.stroke();
  c.strokeStyle="#93b567";c.lineWidth=1.7;c.beginPath();c.moveTo(x+ux*12,y+uy*12);c.lineTo(x,y-3);c.lineTo(x-ux*10,y-uy*10-h);c.stroke();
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
