// Final Guardian perimeter: theatrical scenery, never a physical enemy wall.
// All geometry is deterministic and produced in screen/world units; no RNG,
// no simulation modifications, no gradient allocation. Only visible segments
// and posts are painted. Large magic gaps remain traversable by ordinary mobs.
const FinalArenaVisuals=(()=>{
 "use strict";
 const TAU=Math.PI*2, SEGMENTS=96;
 const themes=Object.freeze([
  {name:"ЛЕС · КОРНИ ПЕЧАТИ",ink:"#152521",dark:"#30372d",mid:"#665744",light:"#a5c16e",magic:"#9ad69d",aura:"#a8edb7",mark:"#d3e6ab"},
  {name:"ПЕЩЕРА · КРИСТАЛЛЫ",ink:"#181e2e",dark:"#334053",mid:"#536d7e",light:"#89c3d6",magic:"#7bd8e3",aura:"#a5f0e2",mark:"#d0f9fc"},
  {name:"ДЕРЕВНЯ · КРОВАВЫЙ ОБЕТ",ink:"#24151e",dark:"#522f2d",mid:"#85604b",light:"#b58471",magic:"#e36670",aura:"#ff8793",mark:"#ffd0b5"},
  {name:"ТОПИ · КРУГ УТОПШИХ",ink:"#142524",dark:"#2d4840",mid:"#4a6955",light:"#9eb380",magic:"#95c98b",aura:"#b4e383",mark:"#e1edaf"},
  {name:"КРЕПОСТЬ · ПЕПЕЛЬНАЯ ПЕЧАТЬ",ink:"#251e22",dark:"#49393a",mid:"#6b5350",light:"#bf8a60",magic:"#f09b55",aura:"#ffc074",mark:"#fbe1a4"},
  {name:"СОБОР · БЕЗМОЛВНЫЙ ОБЕТ",ink:"#191927",dark:"#383544",mid:"#696177",light:"#9e94b7",magic:"#c5ace9",aura:"#d3b9ff",mark:"#f1dbff"},
  {name:"НЕКРОПОЛЬ · ПЕЧАТИ КОРОЛЕЙ",ink:"#201f22",dark:"#494345",mid:"#70685b",light:"#b8a783",magic:"#d9bc7a",aura:"#f8d995",mark:"#fcf1ce"},
  {name:"БЕЗДНА · КРАЙ РАЗЛОМА",ink:"#161423",dark:"#302440",mid:"#65467b",light:"#9c79bf",magic:"#d175ed",aura:"#ec9cff",mark:"#f8dcff"}
 ].map(Object.freeze));
 const unit=Object.freeze(Array.from({length:SEGMENTS},(_,i)=>Object.freeze({x:Math.cos(i*TAU/SEGMENTS),y:Math.sin(i*TAU/SEGMENTS)})));
 const clock=()=>typeof anim==="number"&&Number.isFinite(anim)?anim:0;
 const valid=a=>!!a?.active&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(a.radius)&&a.radius>0;
 const theme=a=>themes[a.map]||themes[0];
 function onScreen(x,y,pad=40){return x>=-pad&&x<=W+pad&&y>=-pad&&y<=H+pad;}
 function segmentVisible(x1,y1,x2,y2,pad=20){return Math.max(x1,x2)>=-pad&&Math.min(x1,x2)<=W+pad&&Math.max(y1,y2)>=-pad&&Math.min(y1,y2)<=H+pad;}
 // Cheap reject for cameras lying entirely inside/outside the ring: the
 // ellipse is projected using the actual engine iso transform.
 function intersects(cx,cy,r,pad=50){
  const x0=X(cx),y0=Y(cy),ry=r*.72;
  if(x0+r<-pad||x0-r>W+pad||y0+ry<-pad||y0-ry>H+pad)return false;
  const x=Math.max(Math.abs(x0+pad),Math.abs(W+pad-x0)),y=Math.max(Math.abs(y0+pad),Math.abs(H+pad-y0));
  return Math.hypot(x,y/.72)>=r-pad;
 }
 function point(a,i,r=a.radius){
  const u=unit[(i+SEGMENTS)%SEGMENTS];
  return {x:X(a.x+u.x*r),y:Y(a.y+u.y*r)};
 }
 function poly(color,coords){
  if(coords.length<2)return;c.fillStyle=color;c.beginPath();c.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
  c.closePath();c.fill();
 }
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);}
 function stroke(col,weight,...xy){
  if(xy.length<4)return;c.strokeStyle=col;c.lineWidth=weight;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke();
 }
 function ell(col,x,y,rx,ry,lineWidth=0){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(lineWidth){c.lineWidth=lineWidth;c.strokeStyle=col;c.stroke();}else{c.fillStyle=col;c.fill();}
 }
 // Draw just visible segments rather than an entire offscreen circumference.
 function ring(a,r,color,width,alpha=1,skip=0,offset=0){
  if(!intersects(a.x,a.y,r,35))return;
  c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  let prev=point(a,SEGMENTS-1,r);
  for(let i=0;i<SEGMENTS;i++){
   const q=point(a,i,r);
   if((!skip||(i+offset)%skip!==0)&&segmentVisible(prev.x,prev.y,q.x,q.y)){c.moveTo(prev.x,prev.y);c.lineTo(q.x,q.y);}
   prev=q;
  }
  c.stroke();c.restore();
 }
 // Individual pieces leave wide breaks: only the luminous barrier binds the
 // hero. There is deliberately no closed opaque stone fence drawn here.
 function landmark(kind,x,y,t,i,phase,raised){
  c.save();c.translate(Math.round(x),Math.round(y));
  if(!raised){
   c.globalAlpha=.72;ell(t.ink,0,3,14,5);
   c.globalAlpha=.72+.12*phase;ell(t.magic,0,2,9,3.8,1);
   c.globalAlpha=.55;box(-1,5,3,3,t.mark);box(-8,1,2,2,t.light);box(7,1,2,2,t.light);
   c.globalAlpha=.65;
   switch(kind){
    case 0: // forked roots under the earth
     stroke(t.mid,2,-23,10,-16,4,-10,5,-4,0);stroke(t.light,1,-17,4,-22,-2);stroke(t.mid,2,3,2,10,7,17,5,24,10);break;
    case 1: // fractured crystal inlays
     for(const j of [-17,16])poly(t.light,[j-4,5,j,1,j+4,5,j,9]);stroke(t.mid,1,-22,13,-13,10);stroke(t.mid,1,13,10,22,13);break;
    case 2: // interrupted blood trails
     ell("#763341",-19,7,8,2);ell("#763341",17,7,7,2);box(-24,10,3,2,t.magic);box(23,9,2,2,t.magic);break;
    case 3: // miasma and reeds
     for(const j of [-17,15]){ell(t.mid,j,8,10,3);stroke(t.light,1,j-4,7,j-6,1,j-5,-2);stroke(t.light,1,j+3,7,j+1,-1);}break;
    case 4: // loose paving stones with hot cracks
     for(const j of [-19,17]){box(j-6,3,10,6,t.dark);box(j-6,3,10,1,t.mid);box(j,4,2,4,t.magic);}break;
    case 5: // mosaic crosses
     for(const j of [-18,17]){poly(t.mid,[j-7,6,j,0,j+7,6,j,12]);stroke(t.light,1,j,2,j,10);stroke(t.light,1,j-4,6,j+4,6);}break;
    case 6: // royal floor inscriptions
     for(const j of [-18,17]){box(j-6,3,12,8,t.dark);box(j-4,5,8,1,t.light);box(j-4,8,5,1,t.magic);}break;
    default: // crack-like tendrils, separated shards
     stroke(t.mid,3,-24,8,-17,2,-11,11,-4,3);stroke(t.magic,1,3,3,12,8,18,0,24,8);break;
   }
   c.restore();return;
  }
  const odd=i%2, tall=i%4===0, m=t.magic;
  switch(kind){
   case 0:{ // Forest: weathered, half-open root gate.
    stroke(t.ink,5,-12,4,-5,1,-1,-7,3,-22,2,-30);
    poly(t.dark,[-7,1,-4,-11,-1,-20,1,-30,6,-34,5,-14,8,-2,12,4,0,1]);
    stroke(t.mid,2,0,-1,2,-13,4,-26);
    stroke(t.mid,2,1,-10,-6,-18,-9,-18);stroke(t.light,1,-5,1,-1,-5,2,-7,7,-4);
    stroke(t.magic,1,-6,-3,-2,-12,2,-11,5,-22);box(2,-28,2,2,t.light);
    if(tall){stroke(t.dark,3,3,-18,11,-26,13,-30);stroke(t.light,1,7,-22,11,-26);}
    break;
   }
   case 1:{ // Cave: separate icy stalagmite clusters.
    poly(t.ink,[-14,3,-12,-12,-8,-21,-3,-13,0,-32,7,-26,9,-12,13,-17,15,3]);
    poly(t.mid,[-9,2,-9,-10,-7,-18,-3,-7,-3,2]);
    poly(t.dark,[-2,2,-2,-18,1,-29,6,-23,8,-8,6,2]);
    poly(t.light,[-2,-16,1,-29,3,-25,2,-7,-1,0]);
    poly(t.mid,[7,2,8,-11,12,-15,14,-4,13,2]);box(4,-17,2,2,m);box(-8,-9,2,2,t.magic);
    stroke(t.magic,1,-3,3,0,-1,7,3);break;
   }
   case 2:{ // Village: broken blood-soaked pickets with sacrificial cloth.
    box(-7,-23,5,25,t.ink);box(-6,-19,3,19,t.mid);box(7,-17,4,18,t.ink);box(8,-16,2,15,t.mid);
    poly(t.dark,[-8,-19,-5,-26,-1,-19]);poly(t.dark,[6,-16,8,-20,12,-15]);
    stroke(t.dark,3,-13,-5,12,-11);stroke(t.mid,1,-12,-6,9,-11);
    poly("#8e3744",[-5,-20,4,-16,1,-3,-3,-5,-4,1]);box(-4,-10,2,3,m);box(1,-13,1,6,t.light);
    ell("#6c293a",2,4,8,2);break;
   }
   case 3:{ // Swamp: drowned roots, hanging reed bundles and spores.
    stroke(t.ink,5,-10,0,-5,-8,2,-21,1,-31);stroke(t.dark,3,-9,0,-2,-10,3,-21,2,-28);
    stroke(t.mid,2,2,-20,9,-27,11,-30);stroke(t.mid,2,-4,-9,-10,-12,-12,-18);
    for(let k=-2;k<=2;k++){const kx=7+k*3;stroke(t.dark,1,kx,2,kx-2,-7-Math.abs(k)*2,kx,-11-Math.abs(k)*2);box(kx-1,-12-Math.abs(k)*2,2,3,t.light);}
    box(-3,-8,3,2,t.magic);box(3,-17,2,2,t.aura);ell(t.light,-5,2,4,2);break;
   }
   case 4:{ // Fortress: fragmented ash-grey battlement and glowing brazier.
    box(-12,-7,24,10,t.ink);box(-11,-9,20,10,t.dark);
    box(-8,-21,16,13,t.ink);box(-7,-19,13,9,t.mid);
    box(-8,-25,5,5,t.mid);box(4,-25,5,5,t.mid);box(-7,-20,15,3,t.light);
    box(-8,-14,15,1,t.ink);box(1,-14,1,5,t.ink);
    box(-5,-28,10,3,t.ink);
    poly(m,[-4,-28,-1,-32,0,-39+phase*2,3,-35,5,-28]);box(-1,-33,2,4,t.mark);break;
   }
   case 5:{ // Cathedral: open pointed arch and lit broken reliquary.
    box(-12,-11,5,13,t.ink);box(7,-11,5,13,t.ink);box(-11,-13,3,14,t.mid);box(8,-13,3,14,t.mid);
    stroke(t.dark,4,-10,-10,-10,-24,-4,-31,0,-37,4,-31,10,-24,10,-10);
    stroke(t.light,1,-10,-12,-9,-24,-3,-30,0,-34,4,-30,9,-24,10,-12);
    poly(t.mid,[0,-31,5,-25,0,-19,-5,-25]);poly(m,[0,-29,3,-25,0,-22,-3,-25]);
    stroke(t.light,1,-6,-16,6,-16);box(-2,-6,4,8,t.dark);box(-1,-10,2,5,m);
    if(tall){stroke(t.mark,1,0,-39,0,-44,-1,-44);stroke(t.mark,1,-3,-41,3,-41);}break;
   }
   case 6:{ // Necropolis: engraved sarcophagus obelisk and little votive lamps.
    box(-13,0,25,4,t.ink);box(-9,-5,18,6,t.dark);
    poly(t.ink,[-8,-4,-7,-26,0,-35,7,-26,8,-4]);poly(t.mid,[-6,-5,-5,-25,0,-31,5,-25,6,-5]);
    poly(t.light,[-5,-24,0,-31,1,-27,-3,-7,-5,-5]);box(-3,-19,6,1,t.dark);box(-3,-14,6,1,t.dark);
    poly(m,[0,-22,4,-18,0,-13,-4,-18]);box(-1,-18,2,6,t.mark);
    for(const j of [-10,10]){box(j,-5,2,7,t.dark);box(j,-8,2,4,t.magic);box(j,-9,1,2,t.mark);}
    break;
   }
   default:{ // Abyss: scattered suspended obsidian shards and a torn fissure.
    poly(t.ink,[-12,1,-7,-9,-12,-24,-3,-19,0,-37,9,-23,7,-8,13,-13,9,3]);
    poly(t.mid,[-9,0,-5,-10,-9,-20,-2,-17,0,-32,5,-22,4,-7,8,0]);
    poly(t.dark,[0,-28,5,-20,4,-8,0,-3,-2,-12]);stroke(m,1,-4,-19,0,-15,-1,-9,5,-5);
    poly(t.light,[10,-26-phase*3,14,-20-phase*3,10,-14-phase*3,7,-19-phase*3]);box(10,-21-phase*3,1,4,t.mark);
    stroke(t.magic,1,-10,4,-2,1,2,5,9,2);break;
   }
  }
  // An individual mote rises above each piece at its own deterministic phase.
  const spark=Math.floor(phase*7);
  c.save();c.globalAlpha=.5+.3*phase;box(odd?5:-5,-32-spark,2,2,m);c.restore();
  c.restore();
 }
 function posts(a,raised){
  if(!intersects(a.x,a.y,a.radius,60))return;
  const t=theme(a),tm=clock();
  // 32 accents, roughly ninety units apart on a 470-radius perimeter.
  for(let i=0;i<SEGMENTS;i+=3){const q=point(a,i);if(!onScreen(q.x,q.y,60))continue;landmark(a.map|0,q.x,q.y,t,i/3,(1+Math.sin(tm*2.7+i*.61))/2,raised);}
 }
 function forestPosts(a){
  if(typeof ForestArenaArt==="undefined"||!intersects(a.x,a.y,a.radius+16,130))return;
  // Root wall feet lie beyond the real R; native magical rim remains the
  // one-way boundary. Open/low sections admit the ordinary horde visually.
  // Ground pass draws the whole feature behind combatants to preserve body
  // and warning visibility at the front/south edge.
  const count=36;
  for(let i=0;i<count;i++){
   const angle=i*TAU/count,r=a.radius+16,wx=a.x+Math.cos(angle)*r,wy=a.y+Math.sin(angle)*r,x=X(wx),y=Y(wy);
   if(!onScreen(x,y,125))continue;
   const gate=i===9||i===27,low=i%6===3&&!gate,vertical=Math.abs(Math.cos(angle))>Math.abs(Math.sin(angle));
   const kind=gate?2:low?3:vertical?1:0,width=gate?106:low?91:vertical?59:107;
   ForestArenaArt.draw(c,kind,x,y,width,i>18&&i!==27);
   if(gate){
    // The stone/roots suggest an arch, not an available exit. A restrained
    // continuous magical seal closes its aperture on the real arena rim.
    c.save();c.fillStyle="#91c47d";c.globalAlpha=.13;
    c.beginPath();c.moveTo(x-15,y-42);c.quadraticCurveTo(x,y-48,x+15,y-42);c.lineTo(x+17,y-5);c.lineTo(x-17,y-5);c.closePath();c.fill();
    c.globalAlpha=.48;c.strokeStyle="#b9dd99";c.lineWidth=1.2;c.beginPath();c.moveTo(x-16,y-8);c.quadraticCurveTo(x,y-12,x+16,y-8);c.stroke();
    c.globalAlpha=.22;c.beginPath();c.moveTo(x-15,y-19);c.lineTo(x+15,y-19);c.stroke();c.restore();
   }
  }
 }
 // The arena is a place, not a row of HUD strokes. Use the same native
 // environment atlas as the rest of each region for large weathered,
 // separated scenery. All footprints remain outside the actual one-way
 // seal; ordinary mobs render after scenery and may cross these gaps.
 const stageThemes=Object.freeze([
  null,
  {major:["caveWall",78,42],minor:["crystalClump",53,33],accent:["stalagmite",38,30]},
  {major:["villageFence",92,32],minor:["brokenCart",54,29],accent:["villageCandle",20,18]},
  {major:["deadRoot",58,38],minor:["bogReeds",57,34],accent:["deadRoot",36,27]},
  {major:["fortWall",86,43],minor:["fortTower",52,48],accent:["fortBanner",24,22]},
  {major:["cathedralWall",85,34],minor:["cathedralPillar",45,42],accent:["cathedralCandle",20,16]},
  {major:["cryptWall",84,41],minor:["sarcophagus",57,34],accent:["graveSeal",36,26]},
  {major:["abyssColumn",53,44],minor:["voidObelisk",43,37],accent:["voidRune",34,26]}
 ].map(t=>t&&Object.freeze(t)));
 const richStage=()=>typeof LocationVisuals!=="undefined"&&typeof LocationVisuals.drawStatic==="function"&&typeof LocationGeometry!=="undefined";
 const crestCache=new Map(),crestW=216,crestH=132;
 function drawStageCrest(a,wx,wy,size){
  if(LocationGeometry.blocked(a.map,wx,wy,size*.42)||!onScreen(X(wx),Y(wy),size))return;
  const cv=crest(a.map);c.save();c.globalAlpha=.68;c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
  c.drawImage(cv,X(wx)-size*.5,Y(wy)-size*.5*crestH/crestW,size,size*crestH/crestW);c.restore();
 }
 // Eight non-emissive medieval floor crests. All texture is deterministic
 // and rasterized once, then reused at fixed scales; no per-frame particles
 // or procedural gameplay RNG. Worn inlays are never attack/safe-area cues.
 function crest(m){
  if(crestCache.has(m))return crestCache.get(m);
  const t=themes[m]||themes[0],cv=document.createElement("canvas");cv.width=crestW;cv.height=crestH;
  const g=cv.getContext("2d");g.translate(crestW/2,crestH/2);g.scale(1,.66);
  const path=(pts,fill,edge=null,lw=1)=>{g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}};
  const line=(pts,col,w=1)=>{g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);g.strokeStyle=col;g.lineWidth=w;g.lineJoin="round";g.stroke();};
  const diamond=(x,y,r,s,col)=>path([[x,y-r],[x+s,y],[x,y+r],[x-s,y]],col);
  const hex=[
   [[-61,-49],[-26,-76],[41,-68],[72,-42],[67,31],[20,78],[-28,66],[-74,32]],
   [[-69,-35],[-28,-74],[20,-75],[68,-36],[73,30],[24,70],[-22,68],[-73,25]],
   [[-79,-43],[-47,-62],[48,-62],[77,-35],[72,45],[33,58],[-45,61],[-79,34]],
   [[-65,-46],[-28,-69],[40,-65],[75,-26],[58,39],[22,68],[-44,63],[-72,19]],
   [[-72,-60],[-30,-63],[30,-63],[72,-60],[61,32],[17,70],[-17,70],[-61,32]],
   [[-66,-39],[-31,-76],[31,-76],[66,-39],[66,39],[31,76],[-31,76],[-66,39]],
   [[-75,-53],[-46,-70],[46,-70],[75,-53],[75,48],[40,61],[-40,61],[-75,48]],
   [[-76,-36],[-34,-71],[33,-55],[73,-47],[59,29],[33,71],[-32,57],[-76,34]]
  ][m]||[[-69,-45],[-20,-78],[36,-70],[75,-41],[77,21],[31,71],[-31,73],[-76,38]];
  path(hex,t.ink,t.mid,2.4);path(hex.map(([x,y])=>[x*.89,y*.89]),t.dark,t.light,1.3);
  // Split polygon floor tiles, irregular etched seams, and muted grain.
  for(let i=0;i<8;i++){
   const a=hex[i],b=hex[(i+1)%8],n=[a[0]*.85,a[1]*.85],o=[b[0]*.85,b[1]*.85],p=[a[0]*.56,a[1]*.56],q=[b[0]*.56,b[1]*.56];
   path([n,o,q,p],i%2?t.dark:t.mid,t.ink,1.3);
   line([[n[0]*.98,n[1]*.98],[o[0]*.96,o[1]*.96]],t.light,.7);
   diamond((n[0]+o[0])*.42,(n[1]+o[1])*.42,5,4,t.ink);
  }
  g.save();g.globalAlpha=.55;
  // Region-specific emblems are shapes from the actual story landmarks;
  // they are aged carved stone/wood, never circles of warning light.
  const col=t.light,shade=t.mid,edge=t.ink;
  if(m===0){
   line([[0,37],[0,2],[5,-26],[1,-38]],col,9);
   for(const s of [-1,1]){line([[0,5],[s*16,-7],[s*28,-31],[s*42,-37]],shade,7);line([[0,15],[s*17,20],[s*34,38],[s*46,41]],col,4);path([[s*13,-11],[s*17,-28],[s*27,-20],[s*26,-7]],col,edge);}
  }else if(m===1){
   path([[-37,18],[-19,-26],[0,-43],[18,-23],[37,18],[0,39]],shade,edge,2);path([[0,-43],[0,39],[-19,7]],col,edge);path([[0,-43],[18,-23],[37,18],[0,39],[17,0]],t.dark,col);line([[-35,18],[0,8],[35,18]],col,2);
  }else if(m===2){
   path([[-40,15],[-43,-24],[-20,-12],[-7,-31],[4,-9],[23,-28],[43,-24],[38,16],[22,31],[-22,31]],shade,edge,2);line([[-36,15],[-16,22],[16,22],[36,15]],col,5);line([[-4,-28],[-9,-8],[9,0],[-8,28]],col,3);
  }else if(m===3){
   for(const s of [-1,1]){line([[s*35,34],[s*27,12],[s*20,-8],[s*25,-36]],col,4);line([[s*27,14],[s*40,1],[s*43,-12]],shade,6);}
   line([[-24,26],[-12,19],[0,26],[12,19],[24,26]],col,3);diamond(0,-6,32,12,shade);line([[0,-29],[0,23]],col,2);
  }else if(m===4){
   path([[-33,-30],[33,-30],[35,8],[24,26],[0,43],[-24,26],[-35,8]],shade,col,3);line([[-23,-18],[22,21]],col,8);line([[23,-18],[-22,21]],col,8);line([[-29,-15],[-16,-26]],edge,3);line([[29,-15],[16,-26]],edge,3);
  }else if(m===5){
   for(let j=0;j<8;j++){const a=j*Math.PI/4,u=Math.cos(a),v=Math.sin(a),s=Math.sin(a),z=Math.cos(a);path([[u*7,v*7],[u*27-s*12,v*27+z*12],[u*42,v*42],[u*27+s*12,v*27-z*12]],j%2?shade:col,edge,1.4);}
   diamond(0,0,13,13,edge);diamond(0,0,7,7,col);
  }else if(m===6){
   path([[-25,-15],[0,-36],[25,-15],[35,18],[19,36],[-19,36],[-35,18]],shade,col,2);line([[0,-30],[0,34]],col,3);
   for(const s of [-1,1])for(let j=0;j<3;j++)line([[s*17,-13+j*16],[s*38,-23+j*20],[s*46,-19+j*20]],col,3);
   diamond(0,-20,11,11,col);
  }else{
   for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2,u=Math.cos(a),v=Math.sin(a),s=Math.sin(a),z=Math.cos(a);path([[u*15,v*15],[u*48,v*48],[u*30+s*12,v*30-z*12],[u*21,v*21]],i%2?shade:col,edge);}
   path([[-13,-16],[11,-19],[19,12],[-3,23],[-22,5]],t.ink,col,1.7);line([[-13,-16],[3,0],[-4,12],[19,12]],col,2);
  }
  g.restore();
  // Worn chipped grain without random generators; every visible grain is
  // part of the small memoized raster tile.
  g.save();g.globalAlpha=.35;
  for(let i=0;i<240;i++){const x=((Math.imul(i+3,15641)>>>0)%131)-65,y=((Math.imul(i+7,36871)>>>0)%121)-60;if(Math.hypot(x,y)>68)continue;g.fillStyle=i%3?t.ink:t.light;g.fillRect(x,y,1+(i%3)*.65,.8+(i%2));}
  g.restore();crestCache.set(m,cv);return cv;
 }
 function rimFooting(a){
  const t=theme(a);if(!intersects(a.x,a.y,a.radius,85))return;
  // Irregular blocks in one broken footprint rather than a second
  // perfect ring. Exact luminous seal is drawn separately at real R.
  c.save();
  for(let i=0;i<SEGMENTS;i++){
   if(i%12===5||i%12===6)continue;const j=(i+1)%SEGMENTS;
   const lo=a.radius-12-(i%3)*2,hi=a.radius+26+(i%4)*2;
   const a0=point(a,i,lo),a1=point(a,j,lo),b1=point(a,j,hi),b0=point(a,i,hi);
   if(!segmentVisible(a0.x,a0.y,b1.x,b1.y,45))continue;
   c.globalAlpha=.58;poly(t.ink,[a0.x,a0.y,a1.x,a1.y,b1.x,b1.y,b0.x,b0.y]);
   const j0={x:(a0.x+b0.x)*.5,y:(a0.y+b0.y)*.5},j1={x:(a1.x+b1.x)*.5,y:(a1.y+b1.y)*.5};
   c.globalAlpha=.52;poly(i%3===0?t.mid:t.dark,[j0.x,j0.y,j1.x,j1.y,b1.x,b1.y,b0.x,b0.y]);
   c.globalAlpha=.42;stroke(t.light,1,b0.x,b0.y,b1.x,b1.y);
   c.globalAlpha=.6;stroke(t.ink,2,a0.x,a0.y,b0.x,b0.y);
   if(i%2===0){const u=(j0.x+j1.x)*.5,v=(j0.y+j1.y)*.5;c.globalAlpha=.48;
    switch(a.map){case 0:case 3:stroke(t.mid,2,j0.x,j0.y,u,v-4,b1.x,b1.y);stroke(t.light,1,u,v-4,u-4,v-8);break;
     case 1:case 7:poly(t.light,[u-5,v,u,v-5,u+6,v+1,u,v+5]);break;
     case 2:case 4:stroke(t.light,1,j0.x,j0.y,j1.x,j1.y);stroke(t.mid,2,u-5,v+2,u+4,v-2);break;
     case 5:case 6:poly(t.light,[u-5,v,u,v-3,u+5,v,u,v+3]);stroke(t.ink,1,u-2,v,u+2,v);break;
    }
   }
  }
  c.restore();
 }
 function stageModules(a){
  const plan=stageThemes[a.map];if(!plan||!intersects(a.x,a.y,a.radius+66,180))return;
  if(typeof ArenaStageArt!=="undefined"){
   const props=[],n=36;
   // Large ornate fragments at staggered intervals. Their actual feet are
   // outside the existing seal, and gaps remain broad. The prop is always
   // behind combat actors; it neither claims nor inserts solid geometry.
   for(let i=0;i<n;i++){
    if(i%6===2||i%6===5)continue;
    const theta=i*TAU/n,small=i%6===4,width=small?84:120+(i%3)*6;
    const r=a.radius+(small?34:52),wx=a.x+Math.cos(theta)*r,wy=a.y+Math.sin(theta)*r;
    if(!onScreen(X(wx),Y(wy),145)||LocationGeometry.blocked(a.map,wx,wy,small?25:38))continue;
    props.push({x:X(wx),y:Y(wy),width,flip:i%2===1});
   }
   props.sort((a,b)=>a.y-b.y);
   for(const q of props)ArenaStageArt.draw(c,a.map,q.x,q.y,q.width,q.flip);
   if(typeof glow==="function"&&window.gameSettings?.lighting!==false&&window.gameSettings?.graphics!=="low"){
    const t=theme(a);for(const q of props.slice().sort((a,b)=>Math.hypot(a.x-W/2,a.y-H/2)-Math.hypot(b.x-W/2,b.y-H/2)).slice(0,4))glow(q.x,q.y-34,64,t.magic,.13);
   }return;
  }
  const props=[],n=24;
  function add(spec,theta,r,varId){
   const [kind,w,h]=spec,wx=a.x+Math.cos(theta)*r,wy=a.y+Math.sin(theta)*r;
   if(!onScreen(X(wx),Y(wy),145)||LocationGeometry.blocked(a.map,wx,wy,Math.min(w,h)*.40))return;
   props.push({kind,map:a.map,variant:varId%2,x:wx-w/2,y:wy-h/2,w,h,solid:false});
  }
  for(let i=0;i<n;i++){
   const angle=i*TAU/n;
   // Long broken arc sections with generous intervals for incoming mobs.
   if(i%6===2||i%6===5){add(plan.minor,angle,a.radius+46,i);continue;}
   add(plan.major,angle,a.radius+52,i);
   if(i%3===0) add(plan.accent,angle+.066,a.radius+37,i+1);
  }
  // Painter ordering, but the entire scene is behind enemies/hero and
  // attack telegraphs. These props never join LocationGeometry's queries.
  props.sort((a,b)=>(a.y+a.h)-(b.y+b.h));
  for(const o of props)LocationVisuals.drawStatic(o);
  stageLights(a);
 }
 function stageLights(a){
  if(typeof glow!=="function"||window.gameSettings?.lighting===false||window.gameSettings?.graphics==="low")return;
  const t=theme(a),lit=[];
  for(let i=0;i<16;i++){const angle=i*TAU/16,x=X(a.x+Math.cos(angle)*(a.radius+36)),y=Y(a.y+Math.sin(angle)*(a.radius+36));if(onScreen(x,y,48))lit.push({x,y,n:Math.hypot(x-W/2,y-H/2)});}
  lit.sort((a,b)=>a.n-b.n);
  for(const q of lit.slice(0,4)){glow(q.x,q.y-16,52,t.magic,.19);}
 }
 function stageFloor(a){
  rimFooting(a);
  drawStageCrest(a,a.x,a.y,156);
  // Four ritual inlays on real accessible ground, away from the border.
  // They are purely dull decorations; no arrow saying a route is safe.
  for(let i=0;i<4;i++){const t=i*TAU/4,rr=a.radius-92;drawStageCrest(a,a.x+Math.cos(t)*rr,a.y+Math.sin(t)*rr,85);}
 }
 function ground(a){
  if(!valid(a))return false;
  const t=theme(a);
  if(richStage()){stageFloor(a);if(a.map!==0){stageModules(a);ring(a,a.radius,t.magic,.8,.42);return true;}}
  if(a.map===0&&typeof ForestArenaArt!=="undefined"){
   ring(a,a.radius+13,t.ink,28,.76);ring(a,a.radius+16,"#4c4130",12,.75);ring(a,a.radius+4,t.dark,6,.78);
   forestPosts(a);if(richStage())stageLights(a);ring(a,a.radius,t.magic,.85,.42);return true;
  }
  ring(a,a.radius,t.ink,11,.52);ring(a,a.radius-6,t.dark,3,.6);ring(a,a.radius+6,t.dark,2,.48);
  ring(a,a.radius,t.magic,2,.82);ring(a,a.radius-10,t.light,1,.48,4);
  posts(a,false);return true;
 }
 function overlay(a){
  if(!valid(a))return false;
  const t=theme(a),tm=clock(),forest=a.map===0&&typeof ForestArenaArt!=="undefined";
  // Forest's physical-looking boundary and inner seal are already on the
  // ground pass. Never paint a foreground line across the hero's body.
  if(!forest&&!richStage()){
   posts(a,true);ring(a,a.radius+1,t.magic,4,.12+.07*Math.sin(tm*3));ring(a,a.radius,t.mark,1,.9);
   ring(a,a.radius-3,t.magic,2,.60,5,Math.floor(tm*7));
  }
  if(a.auraActive&&Number.isFinite(a.auraX)&&Number.isFinite(a.auraY)){
   const r=Number.isFinite(a.auraRadius)&&a.auraRadius>0?a.auraRadius:340;
   const q={x:a.auraX,y:a.auraY,radius:r};ring(q,r,t.aura,5,.13+.06*Math.sin(tm*4));ring(q,r,t.magic,1,.65,3,Math.floor(tm*4));
   const x=X(q.x),y=Y(q.y);if(onScreen(x,y,85)){
    c.save();c.globalAlpha=.48+.13*Math.sin(tm*4);ell(t.aura,x,y+2,46,16,1.8);ell(t.magic,x,y-4,38,12,1.3);
    for(let i=0;i<6;i++){const f=i*TAU/6,px=x+Math.cos(f)*38,py=y+2+Math.sin(f)*15;poly(t.aura,[px,py-4,px+2,py,px,py+4,px-2,py]);}
    c.restore();
   }
  }
  return true;
 }
 function buffed(e,a,isBuffed){
  if(!valid(a)||!a.auraActive||!e||e.dead)return false;
  if(isBuffed===undefined){
   if(typeof GuardianArena==="undefined"||typeof GuardianArena.buffed!=="function")return false;
   isBuffed=GuardianArena.buffed(e);
  }
  if(!isBuffed)return false;
  const t=theme(a),x=X(e.x),y=Y(e.y);if(!onScreen(x,y,65))return false;
  c.save();c.globalAlpha=.82;ell(t.aura,x,y+5,24,8,1.5);
  // Two upward chevrons distinguish the empowered boss from an ordinary HP ring.
  for(const s of [-1,1]){const xx=x+s*27;stroke(t.aura,1.8,xx-3,y-19,xx,y-24,xx+3,y-19);stroke(t.mark,1,xx-2,y-15,xx,y-19,xx+2,y-15);}
  c.restore();return true;
 }
 return Object.freeze({ground,overlay,buffed,themes,stageCacheSize:()=>crestCache.size});
})();
