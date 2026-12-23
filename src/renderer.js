// GRIMBORN | renderer
function drawMorbiusArena(){
 const x=X(morbiusPoint.x),y=Y(morbiusPoint.y),rx=morbiusArenaRadius,ry=morbiusArenaRadius*.72;
 c.save();c.beginPath();c.ellipse(x,y,rx+12,ry+12,0,0,Math.PI*2);c.strokeStyle="#100f16";c.lineWidth=42;c.stroke();
 c.beginPath();c.ellipse(x,y-8,rx,ry,0,0,Math.PI*2);c.strokeStyle="#3a3940";c.lineWidth=34;c.stroke();
 c.beginPath();c.ellipse(x,y-10,rx-2,ry-2,0,0,Math.PI*2);c.strokeStyle="#77716b";c.lineWidth=5;c.stroke();
 c.beginPath();c.ellipse(x,y+7,rx-5,ry-5,0,0,Math.PI*2);c.strokeStyle="#17151d";c.lineWidth=7;c.stroke();
 for(let i=0;i<32;i++){const a=i*Math.PI*2/32,px=x+Math.cos(a)*rx,py=y-8+Math.sin(a)*ry;c.save();c.translate(px,py);c.rotate(a);c.strokeStyle="#24232b";c.lineWidth=3;c.beginPath();c.moveTo(-7,-17);c.lineTo(-7,16);c.moveTo(7,-17);c.lineTo(7,16);c.stroke();c.fillStyle="#514e55";c.fillRect(-10,-19,20,5);c.restore();}
 c.restore();
}
function drawMorbiusScene(){
 const x=X(morbiusPoint.x),y=Y(morbiusPoint.y);if(x<-100||x>W+100||y<-100||y>H+100)return;
 c.save();c.globalAlpha=.95;c.fillStyle="#120d15";c.beginPath();c.ellipse(x-9,y+8,17,5,-.15,0,Math.PI*2);c.fill();
 rect(x-22,y+4,25,5,"#33252b");rect(x-17,y+1,17,4,"#604044");rect(x+1,y-31,20,29,"#17121d");rect(x+3,y-28,16,24,"#4a263c");rect(x+5,y-37,13,12,"#211722");rect(x+7,y-35,9,7,"#b17b73");rect(x+8,y-32,3,2,"#f04c63");rect(x+14,y-32,3,2,"#f04c63");rect(x+1,y-17,7,13,"#251823");rect(x+16,y-17,8,12,"#251823");rect(x+3,y-4,9,3,"#17121d");rect(x+15,y-4,9,3,"#17121d");c.restore();glow(x+12,y-27,34,"#a93c6b");
}
// Telegraphs use locked combat coordinates, flattened consistently with the game's camera.
function dangerColor(e){return e.specialColor||"#ff514d";}
function bossSpecialShape(e,alpha,impact=false){
 const kind=e.specialType,col=dangerColor(e),cx=Number.isFinite(e.tx)?e.tx:e.x,cy=Number.isFinite(e.ty)?e.ty:e.y;
 const ox=Number.isFinite(e.specialOX)?e.specialOX:e.x,oy=Number.isFinite(e.specialOY)?e.specialOY:e.y;
 const r=e.specialRadius||(kind===1?58:112),w=e.specialWidth||24;
 c.save();
 c.translate(X(0),Y(0));c.scale(1,.72); // draw in the exact world-space collision geometry
 c.globalAlpha=alpha*.30;c.fillStyle=col;c.strokeStyle=col;c.lineWidth=impact?4:2;
 function shape(){
  c.beginPath();
  if(kind===1)c.arc(cx,cy,r,0,Math.PI*2);
  else if(kind===2){const angle=Math.atan2(cy-oy,cx-ox),nx=-Math.sin(angle)*w,ny=Math.cos(angle)*w;
   c.moveTo(ox+nx,oy+ny);c.lineTo(cx+nx,cy+ny);c.lineTo(cx-nx,cy-ny);c.lineTo(ox-nx,oy-ny);c.closePath();}
  else if(kind===3){const inner=e.specialInner||0;c.arc(cx,cy,r,0,Math.PI*2);if(inner>0){c.moveTo(cx+inner,cy);c.arc(cx,cy,inner,0,Math.PI*2,true);}}
  else if(kind===4){const a=e.specialAngle||0,k=e.specialArc||.5;c.moveTo(ox,oy);c.arc(ox,oy,r,a-k,a+k);c.closePath();}
  else if(kind===5){c.moveTo(cx-w,cy-r);c.lineTo(cx+w,cy-r);c.lineTo(cx+w,cy-w);c.lineTo(cx+r,cy-w);c.lineTo(cx+r,cy+w);c.lineTo(cx+w,cy+w);c.lineTo(cx+w,cy+r);c.lineTo(cx-w,cy+r);c.lineTo(cx-w,cy+w);c.lineTo(cx-r,cy+w);c.lineTo(cx-r,cy-w);c.lineTo(cx-w,cy-w);c.closePath();}
  else c.arc(cx,cy,r,0,Math.PI*2);
 }
 shape();c.fill("evenodd");
 c.globalAlpha=alpha;c.setLineDash(impact?[]:[7,4]);c.stroke();
 // Thin bright inner edge and a shrinking marker create legible warning rhythm.
 if(!impact&&e.warnMax){const progress=clamp(e.warn/e.warnMax,0,1);c.globalAlpha=.72;c.setLineDash([]);c.lineWidth=1;c.beginPath();c.arc(cx,cy,4+10*progress,0,Math.PI*2);c.stroke();}
 c.restore();
}
function vampireSpecialShape(e,alpha,impact=false){
 const ox=Number.isFinite(e.mOriginX)?e.mOriginX:e.x,oy=Number.isFinite(e.mOriginY)?e.mOriginY:e.y,
 dx=Number.isFinite(e.mDashAngle)?e.mDashAngle:Math.atan2(p.y-e.y,p.x-e.x);
 const col=e.phase===3?"#ff3e73":e.phase===2?"#ed7291":"#cd4d73";
 c.save();c.translate(X(0),Y(0));c.scale(1,.72);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=impact?3:1.75;c.setLineDash(impact?[]:[5,4]);
 if(e.mPattern===0){
  const len=e.mDashLength||80,w=e.mDashWidth||28,nx=-Math.sin(dx)*w,ny=Math.cos(dx)*w,tx=ox+Math.cos(dx)*len,ty=oy+Math.sin(dx)*len;
  c.beginPath();c.moveTo(ox+nx,oy+ny);c.lineTo(tx+nx,ty+ny);c.arc(tx,ty,w,dx+Math.PI/2,dx-Math.PI/2,true);c.lineTo(ox-nx,oy-ny);c.arc(ox,oy,w,dx-Math.PI/2,dx+Math.PI/2,true);c.closePath();
  c.globalAlpha=alpha*.25;c.fill();c.globalAlpha=alpha;c.stroke();
 }else if(e.mPattern===1){
  const count=e.mFanCount||3,spacing=e.mFanSpacing||.24;
  c.globalAlpha=alpha;for(let i=0;i<count;i++){const a=dx+(i-(count-1)/2)*spacing;c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+Math.cos(a)*475,oy+Math.sin(a)*475);c.stroke();}
 }else{
  c.beginPath();c.arc(ox,oy,145,0,Math.PI*2);c.globalAlpha=alpha*.25;c.fill();c.globalAlpha=alpha;c.stroke();
 }
 c.restore();
}
function drawMorbiusBoss(e,x,y){
 const phase=e.phase||1,breath=Math.sin(anim*8)*1.5,cloak=phase===1?"#38243b":phase===2?"#4d1f39":"#641b32",edge=phase===3?"#ae3f5b":"#704563";
 if(e.mWarn>0)vampireSpecialShape(e,.58+.28*Math.sin(anim*18));
 else if(e.mAnim>0)vampireSpecialShape(e,Math.min(.6,e.mAnim*1.25),true);
 c.save();c.translate(x,y+breath);
 // Cape, faceted armor and wing silhouette change with phase.
 const spread=(phase-1)*6,flutter=Math.round(Math.sin(anim*(phase===3?10:4))*3);
 c.fillStyle="#1c1323";c.beginPath();c.moveTo(-12,-26);c.lineTo(-30-spread,-35+flutter);c.lineTo(-25-spread,-11);c.lineTo(-18,1);c.lineTo(0,-6);c.lineTo(18,1);c.lineTo(25+spread,-11);c.lineTo(30+spread,-35-flutter);c.lineTo(12,-26);c.closePath();c.fill();
 rect(-22,-29,44,28,"#100e18");rect(-20,-27,40,25,cloak);rect(-26,-20,11,17,cloak);rect(15,-20,11,17,cloak);rect(-15,-27,30,7,edge);rect(-10,-20,20,16,"#241725");
 rect(-13,-43,26,18,"#17111c");rect(-11,-42,22,14,"#c18a83");rect(-14,-45,28,8,"#17111d");rect(-10,-43,20,2,"#5a3448");
 rect(-9,-36,6,3,phase===3?"#ff3159":"#df4b68");rect(4,-36,6,3,phase===3?"#ff3159":"#df4b68");rect(-8,-36,2,1,"#fff0c4");rect(5,-36,2,1,"#fff0c4");rect(-6,-28,12,3,"#4b1b2b");rect(-5,-28,3,2,"#f0d7d1");rect(3,-28,3,2,"#f0d7d1");
 rect(-22,-31,9,16,"#211725");rect(13,-31,9,16,"#211725");rect(-20,-30,6,3,edge);rect(14,-30,6,3,edge);rect(-3,-25,6,8,"#c7a2a5");rect(-2,-24,4,4,"#f0cdd2");
 rect(-14,-10,28,3,"#312430");rect(-3,-10,6,3,"#c5a26c");for(let j=0;j<phase;j++){rect(-7+j*6,-16,3,5,edge);rect(-6+j*6,-15,1,2,"#fbbfc0");}
 const swing=e.mAnim>0?Math.sin((.48-e.mAnim)*Math.PI/.48):Math.sin(anim*2)*.12;c.save();c.translate(16,-18);c.rotate(swing*1.35);rect(-2,-2,7,16,"#c18a83");rect(2,10,3,19,"#321b2a");rect(0,26,8,3,"#a9a0a9");c.restore();
 if(phase>=2){rect(-16,-49,5,5,edge);rect(11,-49,5,5,edge);rect(-2,-50,4,6,"#d4c2b1");}
 c.restore();glow(x,y-27,phase===3?54:34,phase===3?"#d52c59":"#9d3b70");
 for(let i=0;i<3;i++){const part=clamp(e.hp/e.max*3-i,0,1);rect(x-25+i*17,y-62,15,4,"#24131d");rect(x-25+i*17,y-62,15*part,4,phase===3?"#ff3159":phase===2?"#d65a84":"#a95b9a");}
 if(phase===3){c.save();c.globalAlpha=.76;for(let i=0;i<2;i++){const a=anim*2.5+i*Math.PI;c.strokeStyle="#d83b61";c.lineWidth=3;c.beginPath();c.moveTo(x-9,y-22);c.quadraticCurveTo(x-48,y-48+Math.sin(a)*8,x-35,y-4);c.moveTo(x+9,y-22);c.quadraticCurveTo(x+48,y-48+Math.sin(a)*8,x+35,y-4);c.stroke();}c.restore();}
}
function rect(x,y,w,h,color){
c.fillStyle=color;
c.fillRect(Math.round(x),Math.round(y),w,h);
}

function circle(x,y,r,color){
c.fillStyle=color;
c.beginPath();
c.arc(x,y,r,0,Math.PI*2);
c.fill();
}

function line(x,y,x2,y2,col,w=1){
c.strokeStyle=col;
c.lineWidth=w;
c.beginPath();
c.moveTo(x,y);
c.lineTo(x2,y2);
c.stroke();
}

const X=x=>Math.round(W/2+x-p.x);
const Y=y=>Math.round(H/2+(y-p.y)*.72);

function glow(x,y,r,color){

 if(window.gameSettings?.lighting===false)return;

 let quality=window.gameSettings?.graphics||"high";

 let maxLights=55;

 if(quality==="low"){
  maxLights=12;
 }

 if(quality==="medium"){
  maxLights=28;
 }

 if(x+r<0||x-r>W||y+r<0||y-r>H)return;

 if(lights.length<maxLights){
  lights.push({x,y,r,color});
 }

}

function drawBaseActor(x,y,type,color,scale=1){
c.save();
c.translate(Math.round(x),Math.round(y));
c.scale(scale,scale);

function r(a,b,w,h,col){
rect(a-16,b-29,w,h,col);
}

r(6,26,20,4,"#090b1288");
r(10,23,5,6,"#22212a");
r(17,23,5,6,"#22212a");
r(8,12,16,14,"#181722");
r(9,13,14,12,color);
r(11,14,10,6,"#747c85");
r(12,14,7,2,"#aeb6b6");
r(9,21,14,3,"#50382f");
r(14,21,4,3,"#cfaa61");
r(5,13,6,7,"#333746");
r(21,13,6,7,"#333746");
r(6,13,5,4,"#8c9297");
r(21,13,5,4,"#8c9297");
r(9,4,14,11,"#151622");
r(11,2,10,4,"#151622");

if(type===-1){
r(10,5,12,8,"#738494");
r(12,3,8,3,"#a9b4bc");
r(9,8,14,4,"#141827");
r(11,9,4,1,"#ffaf52");
r(17,9,4,1,"#ffaf52");
r(15,4,2,10,"#9caec4");
r(15,0,3,4,color);
r(17,0,5,2,color);

if(hero===0){
r(25,5,3,17,"#aebccd");
r(26,6,1,14,"#f7f1d8");
r(23,19,7,2,"#cfab62");
}else if(hero===1){
r(25,9,2,19,"#75503c");
r(23,5,6,6,"#9d5bdf");
r(24,6,3,3,"#edd0ff");
}else{
r(24,8,2,17,"#aa7947");
r(26,11,2,12,"#e4c98c");
}
}else{
r(10,5,12,9,color);
r(12,3,8,4,color);
r(11,8,4,4,"#241826");
r(17,8,4,4,"#241826");
r(12,9,2,2,"#ff3c51");
r(18,9,2,2,"#ff3c51");
r(14,13,4,2,"#423340");

if(type>=2){
r(6,3,4,7,"#bba47d");
r(22,3,4,7,"#bba47d");
r(5,1,3,4,"#eddbad");
r(24,1,3,4,"#eddbad");
}

if(type===4){
r(13,15,6,6,"#842638");
r(14,16,4,4,"#ff5b3c");
r(3,0,5,2,"#e3bd7c");
r(24,0,5,2,"#e3bd7c");
}
if(type===5){
r(10,4,12,9,"#6b4932");
r(12,2,8,3,"#d1a76d");
r(8,13,4,5,"#d59b57");
r(22,13,4,5,"#d59b57");
r(14,9,3,2,"#ffbf68");
r(19,9,3,2,"#ffbf68");
}
if(type===5){
 // Archer: hooded leather scout with a large, unmistakable curved bow.
 r(7,3,18,13,"#211b25");r(10,1,12,5,"#10121b");
 r(6,12,20,10,"#713b2c");r(9,15,14,9,"#4c2928");
 r(4,11,5,5,"#bd8751");r(23,11,5,5,"#bd8751");
 r(8,17,5,8,"#9c7047");r(20,17,5,8,"#9c7047");
 // Quiver and several visible arrow shafts on the back.
 r(4,5,3,15,"#5b3928");r(3,3,5,3,"#c69b58");
 r(5,1,1,4,"#ead9aa");r(7,2,1,4,"#ead9aa");r(9,3,1,4,"#ead9aa");
 // Curved bow is drawn as a long arc, not a straight sword-like bar.
 c.save();
 c.strokeStyle="#d8b36b";c.lineWidth=2.8;c.lineCap="round";
 c.beginPath();c.moveTo(27,-25);c.quadraticCurveTo(43,-14,27,-1);c.stroke();
 c.strokeStyle="#f1dfb6";c.lineWidth=1;
 c.beginPath();c.moveTo(27,-25);c.lineTo(27,-1);c.stroke();
 // Nocked arrow, with a distinct triangular arrowhead.
 c.strokeStyle="#ead9aa";c.lineWidth=1.8;
 c.beginPath();c.moveTo(15,-14);c.lineTo(40,-14);c.stroke();
 c.fillStyle="#ead9aa";c.beginPath();c.moveTo(40,-14);c.lineTo(35,-17);c.lineTo(35,-11);c.closePath();c.fill();
 c.restore();
 r(11,8,4,2,"#ffcf70");r(18,8,4,2,"#ffcf70");
}
if(type===6){
 // Ward mage: unmistakable long purple robe, hood, glowing runes and staff.
 r(6,12,20,16,"#30203f");r(8,17,16,11,"#6e4290");
 r(10,5,12,10,"#9271bd");r(11,1,10,6,"#2b1d3b");
 r(12,8,3,3,"#d5faff");r(18,8,3,3,"#d5faff");
 r(4,14,4,12,"#a27bd1");r(24,14,4,12,"#a27bd1");
 r(27,2,3,26,"#d4c4e7");r(25,0,7,5,"#8cecff");r(26,1,5,3,"#f4ffff");
 r(11,20,12,3,"#d5a8ff");r(14,24,6,2,"#e7d2ff");
 r(8,27,16,2,"#b88be7");
}
}

c.restore();
}

function actor(...args){ GraphicsPacks.actor(...args); }
function world(){
 let base=map?"#342d38":"#273a30";
 rect(0,0,W,H,base);

 window.drawTerrain?.();

 for(let i=Math.floor((p.x-W/2)/32)-1;
 i<(p.x+W/2)/32+1;i++){

for(let j=Math.floor((p.y-H)/32);
j<(p.y+H)/32+1;j++){

let x=X(i*32),y=Y(j*32);
if(y<-30||y>H+30)continue;

const tile=worldTile(i,j);
let v=tile.v;

rect(x,y,32,24,v>.5?"#ffffff05":"#00000008");

for(let k=0;k<5;k++){
let a=x+tile.points[k][0];
let b=y+tile.points[k][1];

rect(a,b,3,1,map?"#544854":"#43533b");
rect(a+1,b-2,1,2,map?"#493947":"#3c4e39");
}

if(v>.91){
rect(x+9,y,7,19,"#463033");
rect(x+11,y-9,3,18,"#61443a");
rect(x+3,y+1,10,3,"#493136");
rect(x+3,y-5,3,8,"#593b39");
rect(x+14,y-4,8,3,"#4f3335");
rect(x+20,y-10,2,8,"#614436");
rect(x+6,y+17,14,3,"#35272e");
}

if(v>.83&&v<.88){
rect(x+10,y+6,11,15,"#4d4d59");
rect(x+12,y+3,7,5,"#66616b");
rect(x+14,y+8,2,9,"#292d39");
rect(x+12,y+10,6,2,"#292d39");
}

if(v<.035){
rect(x+10,y,3,16,"#79503a");
rect(x+8,y,7,3,"#aaa392");
rect(x+9,y-5,5,6,"#ff6c27");
rect(x+10,y-8,3,8,"#ffac46");
rect(x+11,y-4,1,4,"#fff8bc");

glow(x+11,y-3,
43+Math.sin(anim*8+i)*3,"#ff8c36");
}
}
}
 GraphicsPacks.world();
}

function lighting(){
d.globalCompositeOperation="source-over";
d.clearRect(0,0,W,H);
d.fillStyle="rgba(5,7,19,.73)";
d.fillRect(0,0,W,H);

d.globalCompositeOperation="destination-out";

for(let l of lights){
let g=d.createRadialGradient(
l.x,l.y,0,l.x,l.y,l.r);

g.addColorStop(0,"#000");
g.addColorStop(1,"#0000");

d.fillStyle=g;
d.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2);
}

c.drawImage(dark,0,0);
c.globalCompositeOperation="lighter";

for(let l of lights){
let g=c.createRadialGradient(
l.x,l.y,0,l.x,l.y,l.r);

g.addColorStop(0,l.color+"32");
g.addColorStop(1,l.color+"00");

c.fillStyle=g;
c.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2);
}

c.globalCompositeOperation="source-over";
}

let dragonSpriteCanvas=null,dragonSpriteCtx=null;
function drawDragonSprite(x,y,t){
 if(!dragonSpriteCanvas){
  dragonSpriteCanvas=document.createElement("canvas");
  dragonSpriteCanvas.width=192;dragonSpriteCanvas.height=144;
  dragonSpriteCtx=dragonSpriteCanvas.getContext("2d");
 }
 const q=dragonSpriteCtx;
 q.clearRect(0,0,192,144);
 q.save();q.scale(4,4);
 const flap=Math.sin(t*8)*3.2;
 // Tail: tapered, segmented and tipped with a small blade.
 q.beginPath();q.moveTo(20,19);q.bezierCurveTo(13,17,9,23,4,20);q.bezierCurveTo(10,27,17,24,24,23);q.closePath();
 let tail=q.createLinearGradient(4,19,24,24);tail.addColorStop(0,"#343b47");tail.addColorStop(.55,"#77818d");tail.addColorStop(1,"#c0c3c4");q.fillStyle=tail;q.fill();
 q.strokeStyle="#202630";q.lineWidth=.8;q.stroke();
 q.beginPath();q.moveTo(5,20);q.lineTo(1,16);q.lineTo(3,22);q.lineTo(0,25);q.lineTo(7,23);q.closePath();q.fillStyle="#aeb6bb";q.fill();
 // Rear wing, with leathery membrane and visible bone struts.
 q.save();q.translate(19,15);q.rotate(-.08+flap*.055);
 q.beginPath();q.moveTo(0,1);q.bezierCurveTo(-3,-8,-10,-13,-18,-12);q.lineTo(-14,-5);q.lineTo(-22,-7);q.lineTo(-15,1);q.lineTo(-19,5);q.lineTo(-7,7);q.closePath();
 let wing=q.createLinearGradient(-18,-12,-4,8);wing.addColorStop(0,"#a4a9ad");wing.addColorStop(.45,"#59636e");wing.addColorStop(1,"#252d39");q.fillStyle=wing;q.fill();
 q.strokeStyle="#1d2631";q.lineWidth=1;q.stroke();
 q.strokeStyle="#b5bdc0";q.lineWidth=.55;q.beginPath();q.moveTo(0,1);q.lineTo(-18,-12);q.moveTo(-2,2);q.lineTo(-14,-5);q.moveTo(-3,4);q.lineTo(-19,5);q.stroke();q.restore();
 // Near wing.
 q.save();q.translate(22,16);q.rotate(.1-flap*.06);
 q.beginPath();q.moveTo(0,2);q.bezierCurveTo(2,-8,10,-15,19,-13);q.lineTo(15,-6);q.lineTo(23,-7);q.lineTo(17,1);q.lineTo(20,6);q.lineTo(7,8);q.closePath();
 let wing2=q.createLinearGradient(4,-13,17,8);wing2.addColorStop(0,"#c0c4c4");wing2.addColorStop(.4,"#737e88");wing2.addColorStop(1,"#303946");q.fillStyle=wing2;q.fill();
 q.strokeStyle="#222a35";q.lineWidth=1;q.stroke();
 q.strokeStyle="#d0d2cf";q.lineWidth=.55;q.beginPath();q.moveTo(0,2);q.lineTo(19,-13);q.moveTo(2,3);q.lineTo(15,-6);q.moveTo(3,5);q.lineTo(20,6);q.stroke();q.restore();
 // Body and plated belly.
 q.beginPath();q.ellipse(23,21,10,6,-.12,0,Math.PI*2);
 let body=q.createLinearGradient(14,15,30,27);body.addColorStop(0,"#c1c5c6");body.addColorStop(.32,"#77818b");body.addColorStop(.75,"#46515d");body.addColorStop(1,"#202a36");q.fillStyle=body;q.fill();
 q.strokeStyle="#1e2732";q.lineWidth=1;q.stroke();
 q.beginPath();q.ellipse(24,23,6,3,.08,0,Math.PI);q.fillStyle="#c1b9a5";q.fill();
 q.strokeStyle="#e0d7c1";q.lineWidth=.45;for(let i=0;i<4;i++){q.beginPath();q.moveTo(20+i*2,22);q.lineTo(20+i*2,25);q.stroke();}
 // Neck, head and muzzle.
 q.beginPath();q.moveTo(27,19);q.quadraticCurveTo(28,11,34,11);q.lineTo(35,16);q.lineTo(30,22);q.closePath();q.fillStyle="#89939b";q.fill();q.strokeStyle="#26303b";q.lineWidth=1;q.stroke();
 q.beginPath();q.ellipse(35,11,5.3,4.2,-.18,0,Math.PI*2);let head=q.createLinearGradient(31,7,39,15);head.addColorStop(0,"#d1d1cb");head.addColorStop(.5,"#7f8992");head.addColorStop(1,"#414b57");q.fillStyle=head;q.fill();q.stroke();
 q.beginPath();q.moveTo(38,10);q.lineTo(43,12);q.lineTo(39,15);q.lineTo(34,14);q.closePath();q.fillStyle="#b7b9b5";q.fill();q.stroke();
 // Horns and brow ridges.
 q.beginPath();q.moveTo(32,8);q.lineTo(30,3);q.lineTo(35,7);q.moveTo(36,8);q.lineTo(39,3);q.lineTo(39,9);q.strokeStyle="#d1c5a9";q.lineWidth=1.2;q.lineCap="round";q.stroke();
 q.beginPath();q.moveTo(32,9);q.lineTo(36,8);q.strokeStyle="#303641";q.lineWidth=1.2;q.stroke();
 // Eye, nostril and tiny teeth.
 q.beginPath();q.ellipse(36,10,1.35,1,0,0,Math.PI*2);q.fillStyle="#f1c65e";q.fill();q.beginPath();q.arc(36.4,10,0.55,0,Math.PI*2);q.fillStyle="#171b22";q.fill();
 q.fillStyle="#202630";q.fillRect(41,12,1,1);
 q.strokeStyle="#eee1c8";q.lineWidth=.5;q.beginPath();q.moveTo(39,14);q.lineTo(40,15);q.stroke();
 // Four small clawed feet.
 q.strokeStyle="#313b46";q.lineWidth=1.35;q.lineCap="round";q.beginPath();q.moveTo(17,24);q.lineTo(15,28);q.lineTo(12,28);q.moveTo(20,25);q.lineTo(19,29);q.lineTo(17,29);q.moveTo(27,24);q.lineTo(29,28);q.lineTo(31,28);q.stroke();
 q.strokeStyle="#ddd4c1";q.lineWidth=.55;q.beginPath();q.moveTo(12,28);q.lineTo(11,27);q.moveTo(17,29);q.lineTo(16,28);q.moveTo(31,28);q.lineTo(32,27);q.stroke();
 // Scale highlights along shoulder and spine.
 q.fillStyle="#d4d7d4";for(let i=0;i<4;i++){q.beginPath();q.moveTo(17+i*3,16);q.lineTo(19+i*3,14);q.lineTo(20+i*3,17);q.closePath();q.fill();}
 q.restore();
 c.save();c.globalAlpha=.96;c.drawImage(dragonSpriteCanvas,Math.round(x-16),Math.round(y-12),32,24);c.restore();
}
const enemyColors=["#bbb59b","#75b9c4","#ad3942","#74798d","#9e453c","#b08a55","#7869a9"];
function render(){
lights=[];

glow(W/2,H/2-10,95,"#ffdda5");
world();

if(!morbiusEncounterDone&&!morbiusFight)drawMorbiusScene();
if(morbiusFight)drawMorbiusArena();
if(soulCache){let sx=X(soulCache.x),sy=Y(soulCache.y);glow(sx,sy-10,32,"#b68bff");rect(sx-8,sy-5,16,10,"#5b3b76");rect(sx-5,sy-9,10,5,"#c49aff");rect(sx-2,sy-12,4,4,"#f0d8ff");}
if(portal){const px=X(portal.x),py=Y(portal.y);c.save();c.globalAlpha=.78+.18*Math.sin(anim*5);c.strokeStyle="#d49aff";c.lineWidth=5;c.beginPath();c.ellipse(px,py-12,19+Math.sin(anim*3)*2,31+Math.sin(anim*3)*3,0,0,Math.PI*2);c.stroke();c.strokeStyle="#7846a6";c.lineWidth=2;c.beginPath();c.ellipse(px,py-12,12,24,0,0,Math.PI*2);c.stroke();c.restore();glow(px,py-12,58,"#a34be8");}
if(portalMode){c.save();c.strokeStyle="#a44ad0";c.globalAlpha=.45;c.lineWidth=5;c.strokeRect(3,3,W-6,H-6);c.restore();}
if(altar&&!altar.used){
let x=X(altar.x),y=Y(altar.y);

rect(x-10,y-5,20,6,"#75603a");
rect(x-7,y-12,14,8,"#b58a43");
rect(x-4,y-22,8,9,"#f2c66d");
rect(x-2,y-19,4,4,"#fff0b0");
glow(x,y-15,48,"#e8b94f");
}

for(let g of gems){
let x=X(g.x),y=Y(g.y);

rect(x-2,y-3,5,5,"#2484a4");
rect(x-1,y-5,3,5,"#8afcff");
}

for(let e of enemies){
if(e.dead)continue;

let x=X(e.x),y=Y(e.y);

if(e.morbiusBoss){drawMorbiusBoss(e,x,y);}
else if(e.big&&e.warn>0){bossSpecialShape(e,.54+.27*Math.sin(anim*18));}
else if(e.big&&e.attackAnim>0){bossSpecialShape(e,Math.min(.72,e.attackAnim*1.7),true);}
if(e.type===5&&e.shootWarn>0){
 c.save();c.globalAlpha=.7;c.strokeStyle="#ffb45c";c.lineWidth=2;
 c.beginPath();c.moveTo(x,y-8);c.lineTo(X(e.shotTX),Y(e.shotTY));c.stroke();c.restore();
}
if(e.immortalBy&&!e.immortalBy.dead){
 c.save();c.globalAlpha=.65+.2*Math.sin(anim*7);c.strokeStyle="#82dfff";c.lineWidth=2;
 c.beginPath();c.arc(x,y-10,18+Math.sin(anim*5)*2,0,Math.PI*2);c.stroke();
 c.restore();glow(x,y-10,25,"#54caff");
}
if(x<-90||x>W+90||y<-90||y>H+(e.big?100:65))continue;

c.globalAlpha=e.hit>0?.35:e.type===1?.58:1;

if(!e.morbiusBoss&&EnemyTypes.get(e.type)?.drawBoss&&e.big)EnemyTypes.get(e.type).drawBoss(e,x,y);
else if(!e.morbiusBoss)actor(x+(e.big&&e.lunge>0?Math.cos(e.specialAngle||0)*8:0),y-(e.big&&e.lunge>0?5:0),e.type,enemyColors[e.type]||"#9e453c",e.big?2.2:1,e);
c.globalAlpha=1;

if(e.type===1)glow(x,y-12,17,"#6ce5ff");
if(e.type===5)glow(x,y-14,22,"#ff9b48");
if(e.type===6)glow(x,y-15,28,"#8c79e8");
if(e.big&&!e.morbiusBoss)glow(x,y-30,55,"#ff3535");
if(e.frozen>0){c.save();c.globalAlpha=.6;c.strokeStyle="#9fddf6";c.lineWidth=1;c.beginPath();c.ellipse(x,y-1,e.big?27:13,e.big?11:6,0,0,Math.PI*2);c.stroke();c.restore();}
if(e.big&&!e.morbiusBoss){
 const phase=e.phase||1,col=dangerColor(e);
 if(e.warn>0){c.save();c.font="bold 8px monospace";c.textAlign="center";c.fillStyle="#1b1520";c.fillRect(x-48,y-104,96,12);c.fillStyle=col;c.fillText(e.specialName||"УГРОЗА",x,y-95);c.restore();}
 if(e.attackAnim>0){const progress=1-e.attackAnim/.42;c.save();c.globalAlpha=Math.min(.7,e.attackAnim*2);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(x,y-12,16+progress*27,6+progress*9,0,0,Math.PI*2);c.stroke();c.restore();}
 for(let j=0;j<3;j++){rect(x-24+j*17,y-89,15,3,"#251b26");if(j<phase)rect(x-24+j*17,y-89,15,3,col);}
}
if(e.hp<e.max&&!e.morbiusBoss){
rect(x-10,y-(e.big?84:34),20,2,"#361e29");
rect(x-10,y-(e.big?84:34),
20*e.hp/e.max,2,"#e9534e");
}
}

for(const pool of poisonPools){const x=X(pool.x),y=Y(pool.y);c.globalAlpha=Math.min(.55,pool.life*.22);circle(x,y,pool.radius,"#6a9c42");c.globalAlpha=1;glow(x,y,pool.radius,"#80b64b");}
for(let b of shots){let x=X(b.x),y=Y(b.y)-12;const custom=weaponDefinitions.get(b.kind)?.drawProjectile;if(custom){custom(b,x,y);continue;}const colors={spear:"#d8d1c0",poison:"#8ab94f",ice:"#8ceaff",dragon:"#89898d",arrow:"#e7bd52"};const color=colors[b.kind]||(b.fire?"#fa6724":"#72b8de");if(b.kind==="bat"){c.save();c.translate(x,y);const flap=Math.sin(anim*24)*5;c.fillStyle="#211522";c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-12-flap,-14,-7);c.lineTo(-11,3);c.lineTo(-4,2);c.lineTo(0,5);c.lineTo(4,2);c.lineTo(11,3);c.lineTo(14,-7);c.quadraticCurveTo(8,-12+flap,0,0);c.fill();circle(0,-2,3,"#9f3c5b");circle(-1,-3,1,"#ff6a7c");circle(1,-3,1,"#ff6a7c");c.restore();}else if(b.kind==="arrow"){c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy,b.vx));line(-10,0,9,0,"#e7bd52",2.5);line(-10,0,-15,-4,"#9b4b42",2);line(-10,0,-15,4,"#9b4b42",2);c.fillStyle="#f5e8b3";c.beginPath();c.moveTo(13,0);c.lineTo(7,-3);c.lineTo(7,3);c.closePath();c.fill();c.restore();}else if(b.kind==="spear"){line(x-11,y+4,x+11,y-4,color,3);circle(x+11,y-4,3,"#f1e7d3");}else if(b.kind==="ice"){circle(x,y,9,"#8ceaff");circle(x,y,5,"#e2fbff");}else if(b.kind==="dragon"){circle(x,y,6,"#85858a");circle(x-2,y-2,2,"#c6c6c6");}else{circle(x,y,b.kind==="poison"?6:4,color);circle(x,y,2,"#f2eddb");}glow(x,y,b.kind==="bat"?23:b.kind==="arrow"?19:b.kind==="spear"?22:b.kind==="ice"?28:b.kind==="poison"?24:b.kind==="dragon"?18:(b.fire?30:16),color);}
for(const b of enemyShots){
 const x=X(b.x),y=Y(b.y)-10;
 circle(x,y,6,"#e17b43");circle(x,y,3,"#ffe0a0");glow(x,y,19,"#ed8848");
}
if(p.dragon){
const a=time*1.8,dx=W/2+Math.cos(a)*48,dy=H/2+Math.sin(a)*34-34;
drawDragonSprite(dx,dy,time);
}

for(let i=0;i<(p.blades||0);i++){
let a=time*3+i*Math.PI*2/p.blades;
let x=W/2+Math.cos(a)*43;
let y=H/2+Math.sin(a)*31;

line(x-5,y+5,x+5,y-5,"#d9e8ea",3);
line(x-6,y+1,x-1,y+6,"#e5b04f",2);
}

if(p.inv>0)c.globalAlpha=.6;

actor(W/2,H/2,
-1,heroes[hero][5]);
if(hero===3)glow(W/2,H/2-25,27,"#b64c72");

c.globalAlpha=1;

if(window.gameSettings?.lighting!==false){
 lighting();
}

for(let f of fx){
let x=X(f.x),y=Y(f.y);
c.globalAlpha=Math.min(1,f.life*5);

if(f.bolt){
line(x,y-10,X(f.x2),Y(f.y2)-10,"#85edff",2);
}else if(f.text){
 if(window.gameSettings?.damageNumbers===false)continue;
c.fillStyle=f.color;
c.font="bold 8px monospace";
c.fillText(f.text,x,y);
}else{
rect(x,y,2,2,f.color);
}
}

c.globalAlpha=1;

// Туман.
// Туман.
if(window.gameSettings?.fog!==false)
for(let i=0;i<5;i++){
let x=(i*87+anim*5)%(W+160)-80;
let y=(i*71+Math.cos(anim*.25+i)*14)%H;

let g=c.createRadialGradient(x,y,0,x,y,80);
g.addColorStop(0,"#acbccc13");
g.addColorStop(1,"#acbccc00");

c.fillStyle=g;
c.fillRect(x-80,y-80,160,160);
}

if(stick && window.gameSettings?.joystick!==false){
let x=stick.x*W/innerWidth;
let y=stick.y*H/innerHeight;

circle(x,y,25,"#ffffff20");
circle(x+mx*19,y+my*19,10,"#bed7d982");
}
}
