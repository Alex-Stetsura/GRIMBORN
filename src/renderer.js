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

// Weapon visuals: pure drawing. Event positions are copied and no visual
// effect changes gameplay state or consumes the game RNG.
function weaponPolygon(ctx,color,...points){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.closePath();ctx.fill();
}
function weaponEllipse(x,y,rx,ry,col,width=1,fill=false){
 c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);
 if(fill){c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=width;c.stroke();}
}
function weaponVisible(x,y,margin=32){return x>=-margin&&x<=W+margin&&y>=-margin&&y<=H+margin;}
function screenAngle(a){return Math.atan2(Math.sin(a)*.72,Math.cos(a));}
const WeaponVisuals=(()=>{
 const events=[];
 let dragonBreath=-10,dragonAngle=0;
 const known=new Set(["melee","magic","arrow","bat","multishot","fire","lightning","blades","spear","poison","ice","gust","dragon"]);
 function add(kind,x,y,angle,evo,stage,radius){
  if(!known.has(kind)||!Number.isFinite(x)||!Number.isFinite(y))return;
  const max=window.gameSettings?.graphics==="low"?20:window.gameSettings?.graphics==="medium"?42:68;
  if(window.gameSettings?.particles===false&&kind!=="gust"&&stage!=="cast")return;
  const life=kind==="gust"?.50:kind==="poison"?.65:kind==="ice"?.48:stage==="cast"?.19:.29;
  if(events.length>=max)events.splice(0,events.length-max+1);
  events.push({kind,x,y,angle:Number.isFinite(angle)?angle:0,evo:!!evo,stage,radius:radius||0,life,born:anim});
 }
 GameEvents.on("run:beforeStart",()=>{events.length=0;dragonBreath=-10;dragonAngle=0;});
 GameEvents.on("weapon:cast",v=>{
  if(!v||!known.has(v.kind))return;
  const orbit=time*1.8;
  const x=v.origin?.x??(v.kind==="dragon"?p.x+Math.cos(orbit)*35:p.x);
  const y=v.origin?.y??(v.kind==="dragon"?p.y+Math.sin(orbit)*25:p.y);
  const a=v.angle??Math.atan2(p.dy||0,p.dx||0);
  if(v.kind==="dragon"){dragonBreath=anim;dragonAngle=a;}
  // Orbit blades are continually drawn; their contact uses the impact cue.
  if(v.kind==="blades")return;
  add(v.kind,x,y,a,v.evolution,"cast",v.radius??(v.kind==="gust"?72+(p.gust||0)*9:0));
 });
 GameEvents.on("weapon:impact",v=>{
  if(!v)return;
  const a=v.angle??(v.origin?Math.atan2(v.y-v.origin.y,v.x-v.origin.x):Math.atan2(p.dy||0,p.dx||0));
  add(v.kind,v.x,v.y,a,v.evolution,"impact",v.radius);
 });
 function draw(){
  let w=0;
  for(let i=0;i<events.length;i++){
   const e=events[i],age=anim-e.born;
   if(age>e.life||age<0)continue;
   events[w++]=e;
   const x=X(e.x),y=Y(e.y),t=age/e.life,fade=1-t;
   if(!weaponVisible(x,y,Math.max(45,e.radius||0)))continue;
   c.save();c.globalAlpha=fade;
   if(e.kind==="gust"&&e.stage==="cast"){
    // The true gust is a circular world-space knockback, expanded into two
    // wind fronts at the actual radius (elliptical isometric projection).
    const r=(e.radius||72)*(.32+.68*t);
    c.strokeStyle="#cce9e9";c.lineWidth=2;
    weaponEllipse(x,y,r,r*.72,"#cce9e9",2);weaponEllipse(x,y,r*.79,r*.57,"#7da7b7");
    for(let k=0;k<6;k++){
     const a=e.angle+k*Math.PI/3+t*.5,rx=r*(.78+k%2*.12);
     c.beginPath();c.ellipse(x,y,rx,rx*.72,0,a,a+.26);c.strokeStyle=k%2?"#f1ffff":"#9cc8d8";c.lineWidth=k%2?3:1.5;c.stroke();
    }
   }else if(e.stage==="cast"){
    c.translate(x,y-12);c.rotate(screenAngle(e.angle));
    if(e.kind==="melee"){
     c.strokeStyle="#ecb65c";c.lineWidth=2;c.beginPath();c.arc(0,0,23+10*t,-1.05,1.05);c.stroke();
    }else if(e.kind==="lightning"){
     for(let k=0;k<4;k++){const a=k*Math.PI/2+t*1.7;line(7,0,7+Math.cos(a)*(8+t*4),Math.sin(a)*(8+t*4),"#a7edff",1.3);}
    }else if(e.kind==="multishot"){
     for(let i=-1;i<=1;i++)line(6,0,17+t*8,i*(4+7*t),e.evo?"#fff0c1":"#dfc894",i===0?2:1);
    }else if(e.kind==="dragon"){
     weaponPolygon(c,"#7852a8",5,-3,13,-4,20,0,13,4,5,3);
     weaponPolygon(c,"#f7bdf2",7,-1,15,-1,18,0,15,1,7,1);
    }else{
     const color=e.kind==="ice"?"#b6efff":e.kind==="poison"?"#bdd872":e.kind==="spear"?"#efe4c8":e.kind==="arrow"?"#eac56c":e.kind==="fire"?"#ff9855":e.kind==="bat"?"#cf6683":"#ba9bff";
     line(4,0,12+t*9,0,color,1.6);line(7,-3,13+t*6,-5,color);line(7,3,13+t*6,5,color);
    }
   }else if(e.kind==="poison"){
    // Splash followed by a low acid mist; actual persistent area drawn below.
    for(let i=0;i<5;i++){
     const a=i*Math.PI*2/5+e.born*.7,r=5+t*11;
     circle(x+Math.cos(a)*r,y-8+Math.sin(a)*r*.65,2.4+3*t,i%2?"#577d3b":"#a8cd65");
    }
   }else if(e.kind==="ice"){
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3+e.born*.82,r=4+18*t;
     const sx=x+Math.cos(a)*r,sy=y-10+Math.sin(a)*r*.72;
     weaponPolygon(c,i%2?"#97daee":"#e0faff",sx,sy-4,sx+3,sy+2,sx-2,sy+3);
    }
    weaponEllipse(x,y-5,5+18*t,3+12*t,"#b5efff",1.2);
   }else if(e.kind==="multishot"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle));
    for(let i=-2;i<=2;i++){const rr=6+t*13;line(0,0,rr,i*(2+3*t),e.evo?"#f8eaca":"#d4be95",i===0?1.8:1);}
   }else if(e.kind==="spear"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));
    // Narrow puncture star with steel splinters aligned to its path.
    line(-5,0,15+17*t,0,"#f8eaca",2);
    for(let i=-1;i<=1;i+=2)line(0,0,8+14*t,i*(3+7*t),"#c3d6d3",1.3);
    weaponPolygon(c,"#fff5cf",-2,-3,6,0,-2,3,0,0);
   }else if(e.kind==="arrow"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));
    line(-5,0,9+t*8,0,e.evo?"#fff0c1":"#d4ad70",1.4);
    for(let i=-1;i<=1;i+=2){line(1,0,7+t*9,i*(3+5*t),"#e5c27b");rect(3+t*10,i*(4+5*t),1,1,"#e8dbc1");}
   }else if(e.kind==="blades"){
    c.translate(x,y-9);c.rotate(screenAngle(e.angle||0));c.lineWidth=e.evo?2.5:1.6;
    c.strokeStyle=e.evo?"#f4cbff":"#e1f3ee";c.beginPath();c.arc(-3,0,7+14*t,-1.2,1.3);c.stroke();
    if(e.evo){c.strokeStyle="#ac6eca";c.beginPath();c.arc(2,0,10+14*t,-1.3,.8);c.stroke();}
   }else if(e.kind==="melee"){
    c.translate(x,y-8);c.rotate(screenAngle(e.angle||0));
    c.lineWidth=3.4;c.strokeStyle="#dfbd79";c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(7,-8,15+12*t,5);c.stroke();
    weaponPolygon(c,"#fff2c5",-2,-4,4,0,0,6,-3,1);
   }else if(e.kind==="dragon"){
    // Violet flame collapses into three drifting smoky plumes.
    for(let i=0;i<3;i++){const a=i*Math.PI*2/3+e.born*.7,r=3+15*t;circle(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.65-t*8,3+4*t,i===1?"#b779e8":"#59435c");}
    weaponPolygon(c,"#f6bbec",x-3,y-9,x+1,y-14,x+5,y-9,x+1,y-5);
   }else if(e.kind==="fire"){
    const col=e.evo?"#e6bbff":"#ff8b47",r=5+23*t;
    weaponEllipse(x,y-9,r,r*.72,col,2);
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3+e.born*.6;
     rect(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.72,2,2,i%2?col:"#fff3da");
    }
   }else if(e.kind==="lightning"){
    for(let i=0;i<5;i++){
     const a=i*Math.PI*2/5+t*.9,r=5+12*t;
     line(x,y-10,x+Math.cos(a)*r,y-10+Math.sin(a)*r*.65,e.evo?"#c6b5ff":"#b3f5ff",1.5);
    }
   }else if(e.kind==="gust"){
    weaponEllipse(x,y-6,9+t*12,5+t*8,"#d1e8e9");
   }else if(e.kind==="bat"){
    // Blood droplets arc down as the spectral bat dissolves.
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,r=4+9*t;circle(x+Math.cos(a)*r,y-9+Math.sin(a)*r*.8+t*t*8,2,"#b84c72");}
    weaponPolygon(c,"#f2a6b0",x-1,y-11,x+3,y-8,x-2,y-6);
   }else{
    // Arcane rune opens into a luminous diamond.
    c.strokeStyle=e.evo?"#e3ceff":"#bba0fa";c.lineWidth=1.4;
    const r=4+11*t;c.beginPath();c.moveTo(x,y-9-r);c.lineTo(x+r,y-9);c.lineTo(x,y-9+r);c.lineTo(x-r,y-9);c.closePath();c.stroke();
    rect(x-1,y-10,2,2,"#e9d8ff");
   }
   c.restore();
  }
  events.length=w;
 }
 return Object.freeze({draw,dragonAttacking:()=>anim-dragonBreath<.27,dragonAngle:()=>dragonAngle,get active(){return events.length;}});
})();

// Native-resolution cached pixel dragon. 6 wing/tail states × open/closed
// jaws: no per-frame offscreen gradients, and no oversized blurred sprite.
const dragonFrames=new Map();
function dragonFrame(frame,attack){
 const key=frame+(attack?6:0);
 if(dragonFrames.has(key))return dragonFrames.get(key);
 const cv=document.createElement("canvas");cv.width=24;cv.height=24;
 const q=cv.getContext("2d");q.imageSmoothingEnabled=false;
 const out="#18212b",edge="#32404b",scale="#75848a",shine="#b7c1bc",belly="#b9a784",membrane="#4b5766",vein="#8a999d";
 const spread=[10,8,5,4,6,9][frame],tip=12-spread,lower=12+spread;
 const poly=(color,...pts)=>weaponPolygon(q,color,...pts);
 const px=(color,x,y,w=1,h=1)=>{q.fillStyle=color;q.fillRect(x,y,w,h);};
 // Forked tail curves with wingbeat; tapered dark tip and dorsal plates.
 const tailY=[12,13,14,13,12,11][frame];
 poly(out,10,11,7,12,4,tailY,1,tailY-1,2,tailY+1,0,tailY+3,5,tailY+3,9,15,12,14);
 poly(edge,10,12,7,13,4,tailY+1,2,tailY+2,6,tailY+2,10,14);
 px(shine,6,tailY+1);px(vein,8,13);
 // Twin leathery wings, scalloped edges and segmented bone struts.
 for(const side of [-1,1]){
  const y=12+side*spread,mid=12+side*Math.floor(spread*.58);
  poly(out,10,12,8,y,15,y-side,17,mid,14,mid+side*2,16,12,12,15);
  poly(membrane,10,12,9,y-side*2,14,y,15,mid,13,mid+side,13,13);
  poly(edge,11,12,10,y-side*2,13,mid,14,12);
  q.strokeStyle=vein;q.lineWidth=1;q.beginPath();q.moveTo(11,12);q.lineTo(9,y-side*2);q.moveTo(12,12);q.lineTo(14,y);q.stroke();
  px(shine,10,mid);
 }
 // Claws and body silhouette.
 px(out,9,16,2,3);px(out,14,16,2,3);px(belly,9,18,2,1);px(belly,15,18,1,1);
 poly(out,7,12,9,9,14,8,17,10,19,13,17,17,11,18,8,16);
 poly(scale,9,11,13,9,16,10,17,13,15,16,10,16,8,14);
 poly(belly,10,14,16,13,15,16,10,16);
 px(shine,10,11,2,1);px(shine,12,10,2,1);px(edge,11,13,2,1);px(edge,13,14,2,1);
 // Neck, horned head, brow, eye and individual teeth.
 poly(out,15,10,17,7,18,5,20,7,22,6,22,9,24,10,24,15,20,16,17,14);
 poly(scale,17,9,18,7,20,8,21,8,22,10,23,11,22,13,19,14,17,12);
 px(shine,18,8);px(belly,18,5);px(belly,21,6);
 px("#e9bb60",20,10,2,1);px("#1a2227",21,10);px(edge,23,11);
 if(attack){
  poly(out,18,12,23,12,23,16,20,16,18,14);
  px("#b779e8",21,13,2,1);px("#f7bdf2",22,13);
  px("#e7dcc1",20,13);px("#e7dcc1",22,15);
 }else{px(out,20,13,3,1);px(belly,20,14,2,1);}
 // Little back spines remain readable despite the companion size.
 px(shine,11,8);px(shine,13,7);px(scale,14,8);
 dragonFrames.set(key,cv);return cv;
}
function drawDragonSprite(x,y,t){
 const attack=WeaponVisuals.dragonAttacking();
 const a=attack?WeaponVisuals.dragonAngle():Math.atan2(Math.cos(t*1.8)*25,-Math.sin(t*1.8)*35);
 const frame=Math.floor(t*13)%6,cv=dragonFrame(frame,attack);
 c.save();c.imageSmoothingEnabled=false;
 // A tiny moving shadow below the flying companion is separate from the
 // projectile-aligned mouth position.
 weaponEllipse(x,y+11,8,3,"#090d166b",1,true);
 c.translate(Math.round(x),Math.round(y+Math.sin(t*11)*1.3));
 c.rotate(screenAngle(a));c.drawImage(cv,-12,-12,24,24);
 if(attack){circle(11,0,2,"#f0aef2");}
 c.restore();
 if(attack)glow(x,y,17,"#b779e8");
}

function drawPoisonPool(pool){
 const x=X(pool.x),y=Y(pool.y),r=pool.radius;
 if(!weaponVisible(x,y,r+12))return;
 c.save();c.globalAlpha=Math.min(.56,pool.life*.22);
 weaponEllipse(x,y,r,r*.72,"#273b25",1,true);
 weaponEllipse(x,y,r*.82,r*.58,"#618b43",1,true);
 weaponEllipse(x,y,r,r*.72,"#8cb65e",1.4);
 const bubbles=window.gameSettings?.graphics==="low"?3:6;
 for(let i=0;i<bubbles;i++){
  const a=i*Math.PI*2/bubbles+anim*.58,rr=r*(.35+.1*(i%3)),b=2+Math.sin(anim*4+i)*1.3;
  weaponEllipse(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72,Math.max(1,b),Math.max(1,b*.76),i%2?"#b4d977":"#779b4f",1);
 }
 c.restore();glow(x,y,r,"#80b64b");
}
function drawFrozenArmor(e,x,y){
 const scale=e.big?1.8:1;
 c.save();c.globalAlpha=Math.min(.84,e.frozen*1.2+.22);
 weaponEllipse(x,y-1,13*scale,6*scale,"#a4e7f7",1.2);
 for(let i=0;i<3;i++){
  const sx=x+(i-1)*7*scale,sy=y-3-(i===1?4:0)*scale;
  weaponPolygon(c,"#72b9d1",sx-3*scale,sy,sx,sy-7*scale,sx+3*scale,sy,sx+1*scale,sy+3*scale);
  line(sx,sy-6*scale,sx-1*scale,sy+2*scale,"#d8fbff",1);
 }
 c.restore();
}

function drawWeaponProjectile(b){
 const x=X(b.x),y=Y(b.y)-12;
 if(!weaponVisible(x,y))return;
 const kind=b.kind==="multishot"?(b.baseKind||"magic"):(b.kind||(b.fire?"fire":"magic"));
 const multi=b.castKind==="multishot"||b.kind==="multishot";
 const custom=weaponDefinitions.get(kind)?.drawProjectile;
 if(custom){custom(b,x,y);return;}
 const evo=!!(b.evolution??(kind==="fire"?p.evoFire:(kind==="arrow"||kind==="magic"||kind==="bat")?p.evoMulti:false));
 let col="#a78be2",light=16;
 c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy*.72,b.vx));
 if(multi){line(-19,2,-7,0,evo?"#f8e4ae99":"#b9a17f80",1);line(-19,-2,-7,0,evo?"#f8e4ae99":"#b9a17f80",1);}
 if(kind==="spear"){
  col="#e5d6b1";light=19;
  line(-25,0,-12,0,"#b9b6a45e",1.4);line(-16,0,8,0,"#503f36",3.1);line(-16,0,8,0,"#cfbb8f",1.4);
  weaponPolygon(c,"#4f5c68",5,-3,16,0,5,3,7,0);
  weaponPolygon(c,"#edf3ed",7,-1,16,0,7,1);rect(-10,-2,3,4,"#d9b968");
 }else if(kind==="poison"){
  col="#91c657";light=23;
  for(let i=0;i<3;i++){circle(-10-i*5,Math.sin(anim*8+i)*3,1.4+i*.6,"#678b4488");}
  c.rotate(Math.sin(anim*9)*.35);
  weaponPolygon(c,"#283e2e",-7,-5,2,-6,5,-3,7,-3,7,3,5,3,2,6,-7,5,-9,0);
  weaponPolygon(c,"#91c887",-6,-4,2,-4,4,-2,4,2,2,4,-6,4,-7,0);
  rect(-5,0,8,3,"#567f33");rect(-5,-3,2,1,"#e3f5b5");rect(5,-3,3,6,"#c8ac75");
  circle(0,1.3,1,"#e7ee92");
 }else if(kind==="ice"){
  col="#75d9ef";light=26;
  for(let i=0;i<3;i++)weaponPolygon(c,"#80cee288",-10-i*5,-2+i,-14-i*5,0,-10-i*5,3+i);
  weaponPolygon(c,"#407caa",-8,-4,1,-7,9,-3,11,1,3,7,-8,3);
  weaponPolygon(c,"#8be2f1",-7,-3,1,-6,9,-2,3,1,2,6,-5,3);
  weaponPolygon(c,"#e0fcff",1,-6,9,-2,3,1,-1,-2);line(3,1,2,6,"#d1f6ff");
 }else if(kind==="dragon"){
  col="#b978e5";light=19;
  for(let i=0;i<4;i++)circle(-6-i*5,Math.sin(anim*13+i)*2,2.1+i*.7,"#61476788");
  weaponPolygon(c,"#563454",-12,-3,1,-5,7,0,1,5,-10,3,-4,0);
  weaponPolygon(c,"#b376db",-8,-2,1,-4,6,0,1,4,-8,2,-2,0);
  weaponPolygon(c,"#f7c7ec",-2,-1,5,0,-2,1,0,0);
 }else if(kind==="fire"){
  col=evo?"#d797ff":"#ff8b47";light=evo?36:29;
  for(let i=0;i<3;i++)circle(-7-i*4,Math.sin(anim*15+i)*3,2+i*.55,evo?"#9955c48a":"#d266328f");
  circle(0,0,evo?8:6,evo?"#522a7c":"#933529");
  circle(0,0,evo?6:4.7,col);circle(2,-1,evo?3.5:2.8,evo?"#fff1ff":"#ffe6a3");
  if(evo){c.strokeStyle="#ecd2ff";c.lineWidth=1.2;c.beginPath();c.arc(0,0,11,anim*9,anim*9+2.7);c.stroke();}
  else{rect(-5,-4,2,2,"#ffc273");rect(-6,3,2,2,"#f6b15f");}
 }else if(kind==="arrow"){
  col=evo?"#ffedab":"#e3b759";light=evo?25:16;
  if(evo){line(-23,2,4,2,"#ecc68880",1.5);line(-23,-2,4,-2,"#fff3b280",1.5);}
  line(-12,0,9,0,"#705136",2.5);line(-12,0,9,0,"#e8c779",1.4);
  weaponPolygon(c,"#914c49",-14,-4,-7,-1,-10,0,-7,1,-14,4,-11,0);
  weaponPolygon(c,evo?"#fff4c0":"#f5e8ca",14,0,6,-3,7,0,6,3);
 }else if(kind==="bat"){
  col=evo?"#e58eae":"#b8587d";light=21;
  const flap=Math.sin(anim*25)*4;
  weaponPolygon(c,"#241b2b",-5,0,-10,-6-flap,-14,-8, -11,2,-7,0,-5,5,0,4,5,5,7,0,11,2,14,-8,10,-6-flap,5,0);
  weaponPolygon(c,"#664052",-10,-5-flap,-12,-7,-9,0,-5,2,0,2);
  weaponPolygon(c,"#664052",10,-5-flap,12,-7,9,0,5,2,0,2);
  circle(3,0,3,"#9f3c5b");rect(4,-2,1,1,"#ff9b9d");
  if(evo)weaponEllipse(0,0,13,9,"#c46e9490");
 }else{
  col=evo?"#dbc0ff":"#a488e8";light=evo?24:17;
  line(-16,0,-5,0,"#9274d580",2);
  weaponPolygon(c,"#523679",-7,0,-1,-6,8,0,-1,6);
  weaponPolygon(c,col,-4,0,0,-4,6,0,0,4);circle(1,0,2,"#eee3ff");
  if(evo){line(-8,-5,8,-2,"#ebe1ff");line(-8,5,8,2,"#ebe1ff");}
 }
 c.restore();glow(x,y,light,col);
}

function drawOrbitingBlades(){
 const count=p.blades||0;if(!count)return;
 const evo=!!p.evoBlades,r=evo?56:43,px=W/2,py=H/2;
 for(let i=0;i<count;i++){
  const a=time*3+i*Math.PI*2/count,x=px+Math.cos(a)*r,y=py+Math.sin(a)*r*.72;
  c.save();
  c.strokeStyle=evo?"#ccabc877":"#e0e9e45c";c.lineWidth=evo?2:1;
  c.beginPath();c.ellipse(px,py,r,r*.72,0,a-.36,a);c.stroke();
  c.translate(x,y-7);c.rotate(screenAngle(a+Math.PI/2));
  if(evo){
   weaponPolygon(c,"#3d263f",-8,-4,9,-5,13,0,9,3,1,4,4,0,-8,0);
   weaponPolygon(c,"#cf94d3",-6,-3,9,-4,12,0,8,2,3,2,6,-1,-6,-1);
   weaponPolygon(c,"#ebd1f3",-7,2,6,4,10,7,6,8,-6,5);
   rect(-6,-3,3,7,"#c9a96f");
  }else{
   weaponPolygon(c,"#4f5b61",-7,-3,8,-3,13,0,9,3,-5,3);
   weaponPolygon(c,"#d9e8ea",-7,-2,8,-2,12,0,8,2,-5,1);
   rect(-7,-3,3,6,"#c99e56");rect(-11,-1,5,2,"#5a4130");
  }
  c.restore();
  if(evo)glow(x,y-7,17,"#d19ccf");
 }
}
function drawLightningEffect(f){
 const x=X(f.x),y=Y(f.y)-10,x2=X(f.x2),y2=Y(f.y2)-10;
 const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 const segments=window.gameSettings?.graphics==="low"?4:7;
 const evo=!!(f.evolution??p.evoBolt);
 let px=x,py=y;
 for(let i=1;i<=segments;i++){
  const t=i/segments,off=i===segments?0:Math.sin(i*17.73+f.x*.06+f.y*.04+Math.floor(anim*35))*Math.min(8,len*.12);
  const qx=x+dx*t+nx*off,qy=y+dy*t+ny*off;
  line(px,py,qx,qy,evo?"#9579ed88":"#3f9fcd88",evo?5:3.3);
  line(px,py,qx,qy,evo?"#e4d8ff":"#bff8ff",evo?2.2:1.5);
  if(evo&&i===Math.floor(segments/2)){line(qx,qy,qx+nx*11-dx*.09,qy+ny*11-dy*.09,"#b6a3ff",1.4);}
  px=qx;py=qy;
 }
 circle(x2,y2,evo?3:2,"#e5ffff");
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
if(e.frozen>0)drawFrozenArmor(e,x,y);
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

AnimationState.drawEnemyAttacks?.();
for(const pool of poisonPools)drawPoisonPool(pool);
for(const b of shots)drawWeaponProjectile(b);
for(const b of enemyShots){
 const x=X(b.x),y=Y(b.y)-10;
 if(!weaponVisible(x,y))continue;
 c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy*.72,b.vx));
 if(b.sourceType===7){
  weaponPolygon(c,"#461f39",-11,-3,3,-6,8,0,3,6,-11,3,-4,0);
  weaponPolygon(c,"#cf3e66",-6,-2,2,-4,6,0,2,4,-6,2);circle(3,0,1.5,"#fbd0c4");
  c.restore();glow(x,y,21,"#dc4269");
 }else if(b.sourceType===5){
  const col=b.sourceBig?"#f49b5b":"#d99151";
  line(-16,0,8,0,"#68402c",2.5);line(-15,0,8,0,col,1.4);
  weaponPolygon(c,"#874337",-17,-3,-9,0,-17,3,-13,0);weaponPolygon(c,"#f9dfa6",11,0,5,-3,6,0,5,3);
  c.restore();glow(x,y,12,col);
 }else{
  circle(0,0,6,"#e17b43");circle(0,0,3,"#ffe0a0");c.restore();glow(x,y,19,"#ed8848");
 }
}
if(p.dragon){
 const a=time*1.8,wx=p.x+Math.cos(a)*35,wy=p.y+Math.sin(a)*25;
 drawDragonSprite(X(wx),Y(wy)-12,time);
}
drawOrbitingBlades();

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
drawLightningEffect(f);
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
WeaponVisuals.draw();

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
