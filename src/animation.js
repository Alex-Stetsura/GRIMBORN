// GRIMBORN | animation
const AnimationState=(()=>{
const attackDurations=[.31,.24,.21,.27,.19,.33,.28,.29,.21,.35];
let dashFX=null,webBorn=-1,webDirection=1;
let corpses=[],stains=[],attackTimer=0,attackStart=-1,attackDuration=.24,
    attackDX=1,attackDY=0,facing=1,direction=1,dx=1,dy=0,lastPlayerX=0,lastPlayerY=0,moving=false;
function normalizeFacing(){
 const nx=Number.isFinite(p?.dx)?p.dx:1,ny=Number.isFinite(p?.dy)?p.dy:0,n=Math.hypot(nx,ny);
 if(n>.01){dx=nx/n;dy=ny/n;}
 facing=dx<0?-1:1;
 direction=Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
}
GameEvents.on("run:beforeStart",()=>{dashFX=null;webBorn=-1;webDirection=1;corpses=[];stains=[];attackFX=[];attackTimer=0;attackStart=-1;attackDX=dx=1;attackDY=dy=0;facing=direction=1;lastPlayerX=0;lastPlayerY=0;moving=false;});
// A dash animation samples real travelled positions, never predicts or moves
// the character. Trails are world-space and bounded even on slow devices.
GameEvents.on("player:dash",event=>{
 normalizeFacing();
 const kind=Number.isInteger(event?.hero)?event.hero:hero;
 dashFX={kind,born:anim,end:-1,active:true,dx,dy,direction,
  points:[{x:p.x,y:p.y,born:anim,direction,frame:0}],lastX:p.x,lastY:p.y,lastSample:anim};
});
function updateDash(){
 const d=dashFX;if(!d)return;
 if(state!=="play")return;
 if(d.active){
  d.dx=dx;d.dy=dy;d.direction=direction;
  const travelled=Math.hypot(p.x-d.lastX,p.y-d.lastY);
  if(travelled>=7||anim-d.lastSample>=.034&&travelled>.1){
   const cap=window.gameSettings?.graphics==="low"?4:8;
   if(d.points.length>=cap)d.points.shift();
   d.points.push({x:p.x,y:p.y,born:anim,direction,frame:Math.floor((anim-d.born)*36)%6});
   d.lastX=p.x;d.lastY=p.y;d.lastSample=anim;
  }
  if(!(p.burst>0)){d.active=false;d.end=anim;}
 }
 if(!d.active&&anim-d.end>.46)dashFX=null;
}
GameEvents.on("player:shoot",target=>{
 normalizeFacing();
 if(Number.isFinite(target?.angle)){attackDX=Math.cos(target.angle);attackDY=Math.sin(target.angle);}
 else if(Number.isFinite(target?.x)&&Number.isFinite(target?.y)&&Math.hypot(target.x-p.x,target.y-p.y)>.001){
  const n=Math.hypot(target.x-p.x,target.y-p.y);attackDX=(target.x-p.x)/n;attackDY=(target.y-p.y)/n;
 }else{attackDX=dx;attackDY=dy;}
 attackDuration=attackDurations[hero]||.24;attackStart=anim;attackTimer=anim+attackDuration;
});
// A separate short spinneret release never replaces basic claw timing.
GameEvents.on("weapon:cast",v=>{
 if(hero!==8||v?.kind!=="leinadWeb")return;
 webBorn=anim;const angle=Number.isFinite(v.angle)?v.angle:Math.atan2(p.dy||0,p.dx||1),wx=Math.cos(angle),wy=Math.sin(angle);
 webDirection=Math.abs(wx)>=Math.abs(wy)?(wx>=0?1:3):(wy>=0?0:2);
});
const deathDurations=[1.05,1.35,1.1,1.25,1.45,1.15,1.4,1.7,1.35,1.0,1.2,1.15,1.3,1.2,1.35,1.1,1.28,1.45,1.32,1.15,1.50];
const deathPalette=["#c5bfaa","#8eced7","#da582f","#9a9eaa","#a5704e","#d5b278","#bc98f1","#d44768"];
const residueDuration=[12,0,10,14,14,15,12,16,13,7,12,10,13,12,11,8,12,11,8,7,10];
const ATTACK_CAP=56, DEATH_CAP=36, STAIN_CAP=80;
let attackFX=[];
function quality(){return window.gameSettings?.graphics||"high";}
function detail(){return window.gameSettings?.particles===false?0:quality()==="low"?1:quality()==="medium"?2:3;}
function valid(v,fallback=0){return Number.isFinite(v)?v:fallback;}
function seedAt(x,y,type){return ((Math.trunc(x*31)^Math.trunc(y*73)^Math.trunc(anim*1203)^(type+1)*313)>>>0);}
function jitter(seed,i){const z=Math.sin((seed%99991+1)*.178+i*78.233)*43758.5453;return z-Math.floor(z);}
function capPush(list,obj,cap){if(list.length>=cap)list.shift();list.push(obj);}
function compact(list,live){let w=0;for(let i=0;i<list.length;i++)if(live(list[i]))list[w++]=list[i];list.length=w;}
function pixel(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);}
function slash(a,b,d,e,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();}
function ring(x,y,r,ry,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y,Math.max(.15,r),Math.max(.15,ry),0,0,Math.PI*2);c.stroke();}
function diamond(x,y,r,col,filled=false){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.75,y);c.lineTo(x,y+r);c.lineTo(x-r*.75,y);c.closePath();if(filled){c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=1;c.stroke();}}
function curve(sx,sy,cx,cy,tx,ty,col,width){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(cx,cy,tx,ty);c.stroke();}
function arcStroke(x,y,r,a,b,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke();}
function fragment(sprite,sx,sy,sw,sh,x,y,angle=0,scaleX=1,scaleY=scaleX){
 if(!sprite)return;
 const q=sprite.width/32; // normalized 32-grid for detailed boss sprites as well
 c.save();c.translate(x,y);c.rotate(angle);
 c.drawImage(sprite,sx*q,sy*q,sw*q,sh*q,-sw*scaleX/2,-sh*scaleY/2,sw*scaleX,sh*scaleY);c.restore();
}
function scatter(seed,index,p,dx,dy,height){
 const speed=.7+.6*jitter(seed,index+72);
 return [dx*p*speed,dy*p*speed-Math.sin(Math.PI*p)*height*(.7+.3*jitter(seed,index+12))];
}
function drawBat(x,y,scale,flap,col){
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.fillStyle=col;c.beginPath();c.moveTo(0,-1);c.lineTo(-2,-3);c.lineTo(-8,-4-flap);c.lineTo(-5,1);c.lineTo(-3,0);c.lineTo(0,3);c.lineTo(3,0);c.lineTo(5,1);c.lineTo(8,-4+flap);c.lineTo(2,-3);c.closePath();c.fill();
 pixel(-1,-1,2,1,"#e56b79");c.restore();
}
function drawUniqueRemains(s){
 const age=anim-s.born,total=s.duration;
 const a=.58*Math.min(1,(total-age)/3),kind=s.type;
 if(a<=0||kind===1)return;
 c.save();c.globalAlpha=a;c.translate(X(s.x),Y(s.y));
 if(kind===0){pixel(-9,-1,15,2,"#a7a08a");pixel(-11,-3,3,5,"#c0b59b");pixel(6,-3,3,5,"#c0b59b");pixel(-2,3,8,2,"#bdb499");pixel(-4,1,3,5,"#bdb499");}
 else if(kind===2){ring(0,-1,9,3,"#2c1e19",4);pixel(-7,-3,2,2,"#a64c32");pixel(7,1,2,1,"#ae6541");pixel(1,3,3,1,"#754332");}
 else if(kind===3){pixel(-8,-4,9,6,"#3d424c");pixel(-7,-4,5,1,"#8a8b8b");pixel(-5,-2,2,3,"#835260");slash(2,-3,10,2,"#757c85",2);pixel(6,0,4,1,"#b5b4aa");}
 else if(kind===4){slash(-7,-5,9,3,"#72513c",3);slash(0,-1,-5,-5,"#8d7655",1);slash(1,0,4,-5,"#8d7655",1);pixel(-8,2,5,2,"#733d3e");}
 else if(kind===5){pixel(-7,-2,13,4,"#5f3434");slash(-8,1,6,-5,"#ac8657",1);slash(-7,1,-9,-1,"#d1b07b",1);pixel(5,-5,2,2,"#aeb2aa");}
 else if(kind===6){diamond(0,0,7,"#77718d");slash(-2,-3,1,1,"#a888bf",1);slash(1,1,5,4,"#594172",1);pixel(-4,0,1,1,"#c7a6dd");}
 else if(kind===7){ring(0,1,9,4,"#6f2948",2);pixel(-4,-2,8,3,"#481e2a");pixel(5,0,3,2,"#2e1824");}
 else if(kind===8){pixel(-10,-2,12,4,"#47574a");pixel(-7,-3,6,2,"#728169");slash(2,-2,12,3,"#78694f",2);pixel(10,1,4,3,"#626d64");}
 else if(kind===9){ring(0,0,10,4,"#394a30",3);pixel(-5,-1,9,3,"#35442c");pixel(7,1,2,1,"#656e46");}
 else if(kind===10){pixel(-9,-2,16,4,"#713b45");pixel(-6,-4,6,2,"#865052");slash(-5,1,6,3,"#58323b",2);}
 else if(kind===11){slash(-9,-3,4,3,"#50323f",3);slash(-6,-5,9,1,"#8d5c64",1);pixel(6,1,4,2,"#61363f");}
 else if(kind===12){pixel(-6,-3,12,7,"#75454b");for(let j=0;j<4;j++)pixel(-9+j*5,-6,3,7,"#91605a");}
 else if(kind===13){pixel(-10,-3,8,5,"#4f5c60");pixel(-8,-4,4,2,"#81908c");pixel(2,0,8,4,"#40474b");pixel(5,-2,3,2,"#a4a28d");}
 else if(kind===14){slash(-12,1,1,-4,"#4d5366",3);slash(12,1,-1,-4,"#4d5366",3);pixel(-3,0,6,3,"#727986");}
 else if(kind===15){for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;slash(0,0,Math.cos(a)*10,Math.sin(a)*5,"#725260",1);}pixel(-4,-2,8,4,"#533b47");}
 else if(kind===16){pixel(-9,-1,16,3,"#6e454f");slash(0,-2,8,0,"#a48078",2);slash(-6,-3,-9,3,"#9d7874",1);}
 else if(kind===17){diamond(-6,-1,3,"#5a939d",true);diamond(4,-3,4,"#83b4b1",true);pixel(-1,2,4,2,"#466b78");}
 else if(kind===18){ring(0,0,9,4,"#756348",2);pixel(-7,-3,5,3,"#9a8057");pixel(3,0,4,2,"#8c7853");}
 else if(kind===20){slash(-10,-2,9,2,"#746b51",2);pixel(6,-2,4,3,"#769986");for(let j=0;j<3;j++){slash(-5+j*4,2,-7+j*5,-3,"#729b87",1);pixel(-7+j*5,-3,2,1,"#a6c3a0");}}
 else{pixel(-6,-2,12,4,"#554334");pixel(2,2,5,2,"#77494c");}
 c.restore();
}
function deathBones(s,sprite,t){
 const g=Math.min(1,t*1.3);
 // Ribcage collapses while skull and shins break free on independent trajectories.
 fragment(sprite,10,12,12,12,0,(-13+12*g),g*.55,1-.27*t,1-.56*t);
 const [hx,hy]=scatter(s.seed,1,g,16,-3,14);
 fragment(sprite,8,3,15,13,hx,-19+hy+16*g,g*2.7,.87);
 for(let i=0;i<2+detail();i++){
  const side=i%2?1:-1,[x,y]=scatter(s.seed,i+2,g,side*(15+4*i),3+2*i,9+i*2);
  c.save();c.translate(x,y);c.rotate(side*g*(1.9+i*.6));pixel(-4,-1,8,2,"#c5beaa");pixel(-5,-2,2,4,"#e1d8ba");pixel(4,-2,2,4,"#8a867b");c.restore();
 }
}
function deathGhost(s,sprite,t){
 // Horizontal robe bands unravel upward into translucent wisps.
 const count=4+detail();
 for(let i=0;i<count;i++){
  const h=Math.ceil(27/count),sy=3+i*h,y=-26+i*h/1.2-t*(17+3*(count-i))+Math.sin(t*9+i)*3;
  c.save();c.globalAlpha*=Math.max(0,1-t*(.75+i*.095));
  fragment(sprite,5,sy,22,Math.min(h,32-sy),Math.sin(t*8+i*1.75)*8*t,y,0,1+t*.9,1-t*.58);c.restore();
 }
 if(detail())for(let i=0;i<detail()+1;i++){const x=Math.sin(t*6+i*2.1)*12*t,y=-11-i*5-t*31;curve(x-4,y+4,x+7,y-1,x,y-9,"#a8e1e2",1);}
}
function deathDemon(s,sprite,t){
 // Core flash, torn collapsing wings, then ash that rises (not another blood stain).
 const wing=Math.min(1,t*1.45);
 fragment(sprite,8,5,16,24,0,-13+11*t,t*.2,1,Math.max(.22,1-t*.78));
 fragment(sprite,0,5,8,20,-13-wing*15,-14+8*wing,-wing*2.4,.95);
 fragment(sprite,24,5,8,20,13+wing*15,-14+8*wing,wing*2.4,.95);
 if(t<.5){c.fillStyle="#fdb15a";c.beginPath();c.arc(0,-12+t*8,3+6*Math.sin(t*2*Math.PI),0,Math.PI*2);c.fill();pixel(-2,-13,4,5,"#fff1c0");}
 const n=2+detail()*2;for(let i=0;i<n;i++){const x=(jitter(s.seed,i+5)-.5)*(12+t*35),y=-5-28*t*(.5+jitter(s.seed,i+30));pixel(x,y,i%3+1,i%3+1,i%2?"#f6a14c":"#a83f27");}
}
function deathKnight(s,sprite,t){
 // A shield hits the ground first, heavy torso and separate helmet follow.
 const q=Math.min(1,t*1.25),drop=Math.min(1,t*2);
 fragment(sprite,1,16,10,13,-10-drop*10,-8+drop*7,-drop*1.75,1,1-drop*.5);
 fragment(sprite,8,12,17,18,4+q*7,-12+q*9,q*1.35,1,1-q*.30);
 fragment(sprite,8,1,16,13,3+q*14,-22+q*22-Math.sin(q*Math.PI)*7,q*3.4,.92);
 if(detail()&&t<.42){for(let i=0;i<detail()+2;i++){const a=i*1.3;slash(-14+Math.cos(a)*t*24,Math.sin(a)*t*12,-14+Math.cos(a)*(t*24+3),Math.sin(a)*(t*12+2),"#f1d8a1",1);}}
}
function deathMartyr(s,sprite,t){
 // Splintering crown of antlers, then pulsing roots withdraw into the earth.
 fragment(sprite,8,10,16,21,0,-11+12*t,0,1,Math.max(.12,1-t*.9));
 for(let i=0;i<4;i++){const side=i<2?-1:1,dx=side*(8+9*t+i*2),dy=-21+21*t-Math.sin(t*Math.PI)*(9+i*2);fragment(sprite,i<2?2:22,1+i%2*4,8,10,dx,dy,side*t*2.4,.92);}
 const spokes=3+detail();for(let i=0;i<spokes;i++){const a=i*Math.PI*2/spokes,j=10+16*Math.sin(t*Math.PI);slash(0,0,Math.cos(a)*j,Math.sin(a)*j*.42,"#905441",2);slash(Math.cos(a)*j*.6,Math.sin(a)*j*.25,Math.cos(a+.4)*j,Math.sin(a+.4)*j*.45,"#ba8460",1);}
}
function deathArcher(s,sprite,t){
 const drop=Math.min(1,t*1.5);
 // Kneeling silhouette, fall in reverse, dropped bow and split quiver.
 fragment(sprite,8,11,16,20,3,-11+10*drop,drop*.95,1,Math.max(.3,1-drop*.5));
 fragment(sprite,8,3,15,12,3+drop*8,-23+drop*22,-drop*1.8,.92);
 c.save();c.translate(-8-13*drop,-11+12*drop);c.rotate(-drop*2.3);curve(1,-8,-8,0,1,8,"#c7a062",2);slash(1,-8,1,8,"#dfd5b7",1);c.restore();
 for(let i=0;i<2+detail();i++){const [x,y]=scatter(s.seed,i,t,8+i*6,2-i,12);c.save();c.translate(x,y-5);c.rotate(t*(i+1));slash(-6,0,5,0,"#a38561",1);diamond(5,0,1.8,"#bfc4bc",true);c.restore();}
}
function deathWard(s,sprite,t){
 // Crystal breaks into polygon shards, expanding ritual circle crumples, cloak evaporates.
 const z=8+19*t;
 c.save();c.globalAlpha*=1-t;ring(0,1,z,z*.48,"#ab84e1",1);ring(0,1,z*.72,z*.34,"#715494",1);for(let i=0;i<4;i++){const a=i*Math.PI/2+t*.9;diamond(Math.cos(a)*z,Math.sin(a)*z*.45+1,2.4,"#d9b8ff");}c.restore();
 fragment(sprite,7,5,18,26,0,-12-6*t,0,1+t*.35,Math.max(.1,1-t*.72));
 for(let i=0;i<3+detail();i++){const a=i*2.399+t,dist=t*(18+i*5),x=11+Math.cos(a)*dist,y=-18+Math.sin(a)*dist-8*t;diamond(x,y,Math.max(.7,3-t*2),i%2?"#d1a5ff":"#7953ad",true);}
}
function deathMorbius(s,sprite,t){
 // The vampire's cloak becomes a swarm of flapping silhouettes, not a generic corpse.
 fragment(sprite,4,9,24,22,0,-13+10*t,t*.25,1+t*.45,Math.max(.1,1-t*.82));
 if(t<.46)fragment(sprite,8,2,16,16,0,-26+12*t,0,1-t*.7);
 const n=3+detail()*2;
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n+jitter(s.seed,i)*.6,dist=9+t*(24+i*3),x=Math.cos(a)*dist,y=-14+Math.sin(a)*dist*.65-t*27;
  drawBat(x,y,.65+(1-t)*.35,Math.sin(t*31+i)*2,i%2?"#4a1f3a":"#7d2c4d");
 }
 if(detail()){ring(0,-2,7+14*t,4+6*t,"#c24c63",1.5);}
}
const deathDrawers=[deathBones,deathGhost,deathDemon,deathKnight,deathMartyr,deathArcher,deathWard,deathMorbius];
// The five new creatures never enter the legacy skeleton/knight sprite
// fallback. Draw their own model through a distinct collapse choreography,
// followed by bounded, deterministic material fragments.
function drawMapDeath(s,t,x,y){
 const fade=Math.min(1,4*(1-t)),kind=s.type,dir=jitter(s.seed,4)<.5?-1:1;
 const scale=s.finalGuardian?2.75:s.miniBoss?1.65:s.big?1.95:1;
 c.save();c.translate(x,y);
 const body=(dx,dy,angle,sx,sy,opacity)=>{
  c.save();c.translate(dx,dy);c.rotate(angle);c.scale(sx,sy);
  drawMapCreature(s,0,0,s.finalGuardian,fade*opacity,true);c.restore();
 };
 if(kind===8&&!s.big&&!s.finalGuardian&&!s.miniBoss){
  // Scraggy goblin crumples, clenched fingers release the stone club.
  // The actual humanoid body collapses rather than exploding into rock.
  const g=Math.min(1,t*1.35);
  body(-dir*g*8,6*g,dir*g*1.44,1-.10*g,1-.24*g,1);
  c.save();c.translate(dir*(10+12*g),-11+16*g-Math.sin(g*Math.PI)*6);c.rotate(dir*g*2.7);
  slash(-8,0,8,0,"#8d7756",3);pixel(6,-4,8,8,"#5b6661");pixel(7,-4,5,2,"#a8a99b");pixel(10,-1,2,4,"#424b48");c.restore();
  for(let i=0;i<2+detail();i++){const a=i*2.399,rr=t*(8+i*3);pixel(Math.cos(a)*rr,Math.sin(a)*rr*.63,2,2,i%2?"#71826a":"#536450");}
 }else if(kind===8){
  // Colossal stone guardian buckles, then its crystal/stone armor breaks apart.
  const g=Math.min(1,t*1.65);
  if(t<.68)body(dir*5*g*scale,3*g*scale,dir*g*.87,1-.08*g,1-.43*g,1-Math.max(0,t-.42)*2.6);
  c.save();c.scale(scale,scale);c.globalAlpha=fade;
  for(let i=0;i<3+detail();i++){
   const [dx,dy]=scatter(s.seed,i,Math.min(1,t*1.7),(i-2)*10,5+i,15+i*2);
   c.save();c.translate(dx,dy-9+10*t);c.rotate(dir*t*(i+1));pixel(-4,-3,7,5,i%2?"#77876b":"#455b48");pixel(-3,-3,4,1,"#b8c2a1");c.restore();
  }c.restore();
 }else if(kind===9){
  // Gel collapses and spreads; harmless dim stain is separate from active acid.
  body(0,2*t*scale,0,1+t*.65,Math.max(.05,1-t*1.05),1);
  c.save();c.scale(scale,scale);c.globalAlpha=fade;
  for(let i=0;i<3+detail();i++){const a=i*2.399,rr=t*(12+i*3),dx=Math.cos(a)*rr,dy=Math.sin(a)*rr*.5-Math.sin(Math.PI*t)*5;ring(dx,dy,2+t,1.4+t*.6,"#a4dd64",1);pixel(dx,dy,2,2,"#dbf9a4");}
  c.restore();
 }else if(kind===10){
  // Slow zombie folds at the knees and rolls fully onto the ground.
  const g=Math.min(1,t*1.25);
  body(dir*g*7*scale,6*g*scale,dir*g*1.5,1,1-.22*g,1);
  c.save();c.scale(scale,scale);c.globalAlpha=fade;
  for(let i=0;i<2+detail();i++){const a=i*2.399,rr=t*(9+i*3);pixel(Math.cos(a)*rr,Math.sin(a)*rr*.6,2,2,i%2?"#a75662":"#6c3644");}
  c.restore();
 }else if(kind===11){
  // The thinner runner recoils and tumbles backwards, with torn shadow trails.
  const g=Math.min(1,t*1.4);
  body(-dir*g*13*scale,Math.sin(Math.PI*g)*-7*scale+6*g,dir*g*2.2,1-.23*g,1-.22*g,1);
  c.save();c.scale(scale,scale);c.globalAlpha=fade*.75;
  for(let i=0;i<3+detail();i++){const x=dir*(t*19+i*3),y=-9-i*2+t*9;slash(x-4,y,x+2,y-2,"#bc7882",1.3);}
  c.restore();
 }else{
  // Severed hand curls and sinks with a distinctly radial finger twitch.
  body(0,8*t*scale,dir*Math.sin(t*7)*.4,1-.28*t,Math.max(.12,1-.85*t),1);
  c.save();c.scale(scale,scale);c.globalAlpha=fade;
  for(let i=0;i<4;i++){const a=(i-1.5)*.8,rr=8+10*t;curve(Math.cos(a)*rr,-4,Math.cos(a+.4)*rr,-10*(1-t),Math.cos(a+.7)*rr,7*t,"#c17e77",1.5);}
  c.restore();
 }
 c.restore();
}
// Each cave species disintegrates according to its physical material.
// The real cached model supplies the central silhouette and detached parts,
// while deterministic fragments stay within the existing corpse caps.
function drawCaveDeath(s,t,x,y){
 const fade=Math.min(1,4*(1-t)),kind=s.type,dir=jitter(s.seed,4)<.5?-1:1,
  sprite=caveCreatureSprite(kind,0,0,0),g=Math.min(1,t*1.35),n=3+detail()*2;
 c.save();c.translate(x,y);c.globalAlpha=fade;
 const body=(dx,dy,a,sx,sy,alpha=1)=>{c.save();c.globalAlpha*=alpha;c.translate(dx,dy);c.rotate(a);c.scale(sx,sy);c.drawImage(sprite,-20,-38,40,40);c.restore();};
 if(kind===13){
  // Crumbling golem: shoulder boulders pop outward, core buckles into rubble.
  if(t<.68)body(0,7*g,dir*g*.32,1-g*.1,1-g*.65,1-Math.max(0,t-.4)*2.8);
  for(let j=0;j<n;j++){const a=j*2.399,rr=t*(12+j*4),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.47-Math.sin(g*Math.PI)*(5+j*3);c.save();c.translate(xx,yy);c.rotate(dir*t*(j+1));pixel(-4,-3,7,6,"#536367");pixel(-3,-3,5,2,"#a3aaa1");pixel(2,0,1,3,"#303a3e");c.restore();}
 }else if(kind===14){
  // Gargoyle drops out of flight, each stone wing hinges and shatters.
  body(0,-10*(1-g)+5*g,dir*g*.8,1-.23*g,1-.38*g,1);
  fragment(sprite,0,4,10,17,-9-16*g,-15+18*g,-g*1.7,.88);
  fragment(sprite,22,4,10,17,9+16*g,-15+18*g,g*1.7,.88);
  for(let j=0;j<Math.max(3,detail()*2);j++){const a=j*2.1,rr=t*19;diamond(Math.cos(a)*rr,Math.sin(a)*rr*.5,2.5,"#abb2bc",true);}
 }else if(kind===15){
  // Spider falls onto its back; eight bent legs curl inward independently.
  body(0,4*g,dir*g*Math.PI,1-.2*g,Math.max(.22,1-g*.54),1);
  for(const sign of [-1,1])for(let j=0;j<4;j++){const a=(j-1.5)*.8,rr=13-6*g,dx=sign*Math.cos(a)*rr,dy=Math.sin(a)*rr*.46;curve(sign*3,0,dx,dy-8*(1-g),dx*.72,dy+5*g,"#a67879",1.5);}
  if(detail())for(let j=0;j<4;j++){const a=j*Math.PI/2+t,rr=t*12;slash(Math.cos(a)*rr,Math.sin(a)*rr*.5,Math.cos(a)*(rr+4),Math.sin(a)*(rr+4)*.5,"#cab3a8",1);}
 }else if(kind===16){
  // Eyeless hunter flinches into a long-limbed backward collapse.
  body(-dir*g*11,Math.sin(g*Math.PI)*-8+8*g,dir*g*1.48,1-.09*g,1-g*.25,1);
  for(let j=0;j<2+detail();j++){const a=j*2.399,rr=t*(11+j*3);slash(Math.cos(a)*rr,Math.sin(a)*rr*.56,Math.cos(a)*rr+4,Math.sin(a)*rr*.56-2,"#b37b7b",1.3);}
 }else if(kind===17){
  // Crystal core flashes and all facets scatter into prismatic fragments.
  if(t<.42){body(0,-4-10*t,dir*t*.2,1+t*.3,1+t*.2,1-t*1.2);diamond(0,-18,4+10*t,"#c9ffff",true);}
  for(let j=0;j<n+2;j++){const a=j*2.399+t,rr=t*(15+j*3),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.67-7; c.save();c.translate(xx,yy);c.rotate(a+t*3);diamond(0,0,Math.max(1,4-t*3),j%2?"#7ebbc5":"#e4f9e3",true);slash(0,-2,0,2,"#f1ffff",1);c.restore();}
 }else if(kind===20){
  // Healer's lantern drops, then goes dark. Mycelial filaments curl back
  // into the dead robe, unlike the contaminator's damaging spore cloud.
  if(t<.82)body(-dir*g*4,6*g,dir*g*.85,1-.10*g,Math.max(.18,1-g*.55),1-Math.max(0,t-.65)*2.5);
  fragment(sprite,22,4,8,24,12+dir*11*g,-12+15*g,dir*g*1.65,.83);
  for(let j=0;j<3+detail();j++){const a=j*Math.PI*2/(3+detail())+t,rr=(14+7*t)*(1-t*.55),xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.47-8*(1-t);curve(xx,yy,xx*.7+t*4,yy-9*(1-t),xx*.2,4*t,"#a6c8a9",1.3);pixel(xx,yy,2,2,"#d1ebbd");}
  if(t<.45){ring(13+dir*8*g,-2,3+6*t,2+3*t,"#b8d5a5",1);diamond(13+dir*8*g,-4,2,"#d8ecc1",true);}
 }else{
  // Fungal cap collapses, releases drifting golden dust, stem sinks.
  if(t<.65)body(0,5*g,dir*g*.15,1+t*.4,Math.max(.11,1-g*.8),1-t);
  for(let j=0;j<n+2;j++){const a=j*2.399+t*.8,rr=5+t*(14+j*3),xx=Math.cos(a)*rr,yy=-9+Math.sin(a)*rr*.58-t*18;ring(xx,yy,2+t,1.5+t*.6,j%2?"#d0b77e":"#ae9361",1);pixel(xx-1,yy-1,2,2,"#ecd49d");}
 }
 c.restore();
}
function drawUniqueDeath(s){
 const t=clamp((anim-s.born)/s.duration,0,1);
 const x=X(s.x),y=Y(s.y);
 if(x<-100||x>W+100||y<-100||y>H+100)return;
 if(typeof BossArtV2!=="undefined"&&BossArtV2.death(s,t,x,y))return;
 if(typeof LateSpeciesArt!=="undefined"&&LateSpeciesArt.death(s,t,x,y))return;
 if(typeof MobArtV2!=="undefined"&&MobArtV2.drawDeath(s,t,x,y))return;
 if(typeof NightVisuals!=="undefined"&&NightVisuals.death(s,t,x,y))return;
 if(((s.type>=13&&s.type<=18)||s.type===20)&&typeof caveCreatureSprite==="function"){drawCaveDeath(s,t,x,y);return;}
 if(s.type>=8&&s.type<=12&&typeof drawMapCreature==="function"){drawMapDeath(s,t,x,y);return;}
 const sprite=GraphicsPacks.deathSprite(s.type,s.big,s.phase);
 if(!sprite)return;
 c.save();
 c.translate(x,y);if(s.big)c.scale(1.7,1.7);
 // Maintain silhouette readability throughout most of the fall, fade away during the final 25%.
 c.globalAlpha=Math.min(1,4*(1-t));
 const draw=deathDrawers[s.type]||deathKnight;
 if(t<.13){ // first impact frame, before the collapse/disintegration
  fragment(sprite,0,0,32,32,0,-15,0,1+t*.22,1-t*.17);
 }else draw(s,sprite,Math.min(1,(t-.13)/.87));
 c.restore();
}
const attackDurationsByType=[.38,.54,.42,.49,.5,.36,.78,.62,.56,.47,.49,.38,.55,.42,.38,.45,.36,.44,.55];
function snapshotAttack(e,kind){
 const s=e?.enemy||e;if(!s)return;
 // The actual Morbius duel owns its six warning/active geometries and
 // authored moving bats. Old decorative chest silhouettes duplicated and
 // obscured the real flock, and falsely suggested extra shots on other casts.
 if(s.morbiusBoss&&kind==="boss")return;
 const type=Math.max(0,Number(s.type)||0),x=valid(s.x),y=valid(s.y),boss=kind==="boss"||!!s.morbiusBoss;
 let style=kind||s.attackKind;
 if(!style)style=type===5?"ranged":type===6&&s.shieldTarget&&!s.shieldTarget.dead?"shield":"contact";
 const ally=style==="shield"?s.shieldTarget:null;
 let tx=valid(s.attackTX,valid(s.tx,valid(ally?.x,valid(p.x,x)))),
       ty=valid(s.attackTY,valid(s.ty,valid(ally?.y,valid(p.y,y))));
 if(boss){
  const angle=valid(s.mDashAngle,valid(s.specialAngle,0));
  tx=x+Math.cos(angle)*35;ty=y+Math.sin(angle)*35;
 }
 const dx=tx-x,dy=ty-y;
 capPush(attackFX,{type,x,y,tx,ty,style,phase:s.phase||1,big:!!s.big,boss,pattern:s.mPattern??s.specialType??0,
  angle:boss?valid(s.mDashAngle,valid(s.specialAngle,Math.atan2(dy,dx))):Math.atan2(dy,dx),
  born:anim,duration:style==="impact"?.45:attackDurationsByType[type]||.4,seed:seedAt(x,y,type)},ATTACK_CAP);
}
GameEvents.on("enemy:attack",e=>{if((e.type===60&&e.attackKind?.startsWith("village-miasma"))||(e.type===59&&e.attackKind?.startsWith("rift-"))||(e.type===58&&e.attackKind?.startsWith("prisoner-"))||(e.type===57&&e.attackKind?.startsWith("choir-grille"))||(e.type===56&&e.attackKind?.startsWith("forge-pendulum"))||(e.type===55&&e.attackKind?.startsWith("mire-brood"))||(e.type===11&&e.attackKind?.startsWith("village-grab"))||(e.type>=13&&e.type<=18&&e.attackKind?.endsWith("-warn"))||(e.type===20&&e.attackKind?.startsWith("cave-heal")))return;snapshotAttack(e,e.attackKind||null);});
GameEvents.on("boss:attack",e=>snapshotAttack(e,"boss"));
GameEvents.on("enemy:impact",e=>{
 // The damage event is emitted only after actual damage; a dodged arrow creates no impact burst.
 snapshotAttack({type:e.type,x:e.x,y:e.y,tx:e.tx,ty:e.ty,attackTX:e.tx,attackTY:e.ty,big:e.big,mPattern:e.pattern},"impact");
});
function attackSparks(s,t,base,accent,r=11){
 const n=2+detail()*2;
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n+jitter(s.seed,i)*.8,rr=t*(r+3*i),x=Math.cos(a)*rr,y=Math.sin(a)*rr*.7;pixel(x,y,Math.max(1,3-Math.floor(t*2)),1,i%2?base:accent);}
}
function drawAttackSource(s,t,x,y,tx,ty){
 const size=s.big?1.5:1,range=Math.min(23,Math.max(9,Math.hypot(tx-x,ty-y)));
 c.save();c.translate(x,y-8);c.rotate(Math.atan2(ty-y,tx-x));c.scale(size,size);
 c.globalAlpha=Math.max(0,Math.sin(Math.PI*(.1+.89*t))*.94);
 const type=s.type;
 if(type===0){
  // Bone sword: pale narrow sweep and amber blade edge.
  const a=-1.05+t*1.65;
  arcStroke(0,0,range*.8+3,a-.26,a+.45,"#dbddc7",2.4);
  arcStroke(0,0,range*.8+8,a-.2,a+.36,"#9f977f",1);
 }else if(type===1){
  // A ghost's icy grasp has ribbons and mist, no blade.
  for(let i=0;i<3;i++){const y=(i-1)*4;curve(0,y,range*.45,y+Math.sin(t*7+i)*7,range,y*.2,"#91e3e5",i===1?2:1);}
  if(detail())for(let i=0;i<3;i++)pixel(range*t+i*3,(i-1)*3,2,2,"#d1fbfa");
 }else if(type===2){
  // Three fiery claw grooves travel outward from the demon.
  for(let i=0;i<3;i++){const d=(i-1)*5;curve(2,d-3,range*.55,d-10*t,range,d+4,"#ce393a",3);curve(4,d-2,range*.6,d-9*t,range+2,d+3,"#ffab63",1);}
 }else if(type===3){
  // Knight's heavy axe/charge: angular plated shock, not a fire swipe.
  const a=-.8+t*1.25;arcStroke(0,0,range,a-.42,a+.37,"#a4b6c7",4);arcStroke(0,0,range+2,a-.4,a+.26,"#f1dab9",1);
  slash(range*.7,-4,range+6,3,"#a07950",1);slash(range*.7,4,range+6,-3,"#e2cb98",1);
 }else if(type===4){
  // Martyr's wooden thorns, three stabbing roots.
  for(let i=0;i<3;i++){const d=(i-1)*5;c.strokeStyle="#95604c";c.lineWidth=2;c.beginPath();c.moveTo(0,d);c.lineTo(range*.45,d-4);c.lineTo(range,d);c.stroke();slash(range*.7,d-2,range*.53,d+4,"#e4b26a",1);}
 }else if(type===5){
  if(s.style==="ranged"||s.style==="boss"){
   // Only a release flash at the bow; actual projectile is rendered by the projectile subsystem.
   const z=8+t*8;slash(4,0,z+8,0,"#ead1a0",1.3);slash(z+8,0,z+4,-3,"#d6c6a9",1);slash(z+8,0,z+4,3,"#d6c6a9",1);
   arcStroke(6,0,5+t*4,-1.05,1.05,"#d69d50",1);
  }else{curve(1,-5,range*.4,8,range,0,"#bca677",2);}
 }else if(type===6){
  if(s.style==="shield"){
   // Cast sigil appears at staff; real link & receiver adornment drawn separately.
   diamond(8,0,4+t*3,"#d7c2ff");diamond(8,0,2,"#a17ce1",true);arcStroke(8,0,6+t*3,-Math.PI,Math.PI,"#8c72bc",1);
  }else{diamond(range*.6,0,4+4*t,"#b69cf4");slash(0,0,range,0,"#d3c4f7",1);}
 }else if(type===7){
  // Vampire: bats erupt from his chest and scarlet ribbons, separate from hit telegraph.
  for(let i=0;i<3;i++){const sx=5+t*(14+i*4),sy=(i-1)*6;drawBat(sx,sy,.55,Math.sin(t*27+i)*2,"#87324b");}
  if(s.pattern===2){ring(0,0,10+t*11,5+t*6,"#d44e72",1.5);}
 }else if(type===8){
  ring(range*.6,0,4+t*19,3+t*10,"#b3c18e",2.5);
  for(let i=0;i<3;i++){const y=(i-1)*6;slash(2,y,range*.65,y+3,"#617455",3);diamond(range*.8,y,2,"#c0d0a6",true);}
 }else if(type===9){
  for(let i=0;i<4;i++){const a=(i-1.5)*.38,rr=range*(.4+t*.6);ring(Math.cos(a)*rr,Math.sin(a)*rr,3+t*2,2+t,"#b1e569",1.5);}
 }else if(type===10){
  curve(0,-8,range*.35,-15,range,5,"#9f4b57",3);curve(1,-5,range*.5,-12,range+2,4,"#d38b87",1.5);
 }else if(type===11){
  for(let i=0;i<3;i++)slash(2+i*3,-7+i*4,range+3,4+i*3,i%2?"#b65e76":"#e4b7aa",1.7);
 }else if(type===12){
  for(let i=0;i<4;i++){const a=(i-1.5)*.38;curve(0,i*3-5,range*.65,Math.sin(a)*range,range,Math.sin(a)*4,"#c79487",2.3);}
  ring(range,0,6+t*3,5+t*2,"#8c454d",2);
 }else if(type===13){
  const z=5+t*range;diamond(z,0,5,"#7d8988",true);diamond(z-1,-1,2,"#d6c6a9",true);for(let j=0;j<3;j++)slash(z-3,-5+j*5,z-12,-6+j*6,"#a8a496",1.4);
 }else if(type===14){
  for(const sign of [-1,1]){curve(1,sign*4,range*.45,sign*(12+4*t),range,sign*2,"#a1a7c7",2.4);curve(1,sign*6,range*.6,sign*16,range+5,sign*5,"#5f6a91",1.4);}
 }else if(type===15){
  const z=5+t*range;for(let j=0;j<3;j++){const a=(j-1)*.52;slash(0,0,z,Math.sin(a)*z,"#e7d7c7",1.2);}
  ring(z,0,5+t*3,4+t*2,"#bfa7b0",1.4);ring(z,0,2+t,2+t,"#e3d8c8",1);
 }else if(type===16){
  for(let j=0;j<3;j++)curve(2,-7+j*5,range*.45,-10+j*5,range+2,1+j*5,"#e2a095",2.1);
  ring(3,0,4+t*8,3+t*4,"#8f5a66",1);
 }else if(type===17){
  // Release prism only; exact reflected damage strip comes from caveRays.
  diamond(7,0,5+t*4,"#c6f4ea");diamond(7,0,3,"#71dbe4",true);slash(6,0,range,0,"#d6ffff",2.1);for(let i=0;i<3;i++)diamond(range*.55,i*5-5,1.5,"#88cdd6",true);
 }else if(type===18){
  for(let j=0;j<5;j++){const a=(j-2)*.42,rr=range*(.4+t*.6);ring(Math.cos(a)*rr,Math.sin(a)*rr,3+t*2,2+t,"#e4c57c",1.3);pixel(Math.cos(a)*rr,Math.sin(a)*rr,2,2,"#f1dd9b");}
 }else{arcStroke(0,0,range,-.9,.9,"#d9b8a2",2);}
 c.restore();
}
function drawShieldLink(s,t,x,y,tx,ty){
 c.save();c.globalAlpha=(1-t)*.67;
 const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
 if(d>2){
  c.strokeStyle="#ad86ef";c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-11);
  const midX=x+dx*.5,midY=y+dy*.5-10;
  c.quadraticCurveTo(midX,midY-12*Math.sin(Math.PI*t),tx,ty-10);c.stroke();
  const travel=Math.min(1,t*1.65);diamond(x+dx*travel,y+dy*travel-10,3,"#e3ccff",true);
 }
 ring(tx,ty-8,10+t*5,12+t*7,"#c4a4fd",1.5);
 diamond(tx,ty-8,5+t*4,"#e5d8ff");
 if(detail()>1)for(let i=0;i<4;i++){const a=i*Math.PI/2+t*2;diamond(tx+Math.cos(a)*15,ty-8+Math.sin(a)*16,2,"#ae89ef");}
 c.restore();
}
function drawImpact(s,t,x,y){
 c.save();c.translate(x,y-7);c.rotate(s.angle);c.globalAlpha=Math.max(0,1-t);
 switch(s.type){
  case 0:
   slash(-7,-6,7,5,"#f3e7d0",2);slash(-6,-5,6,6,"#928d7c",1);if(detail())attackSparks(s,t,"#d9cbad","#fff1d2",9);break;
  case 1:
   ring(0,0,4+12*t,3+6*t,"#acf0f2",1.6);for(let i=0;i<3;i++){const a=i*2.1;curve(Math.cos(a)*3,Math.sin(a)*3,Math.cos(a+t)*9,Math.sin(a+t)*9,Math.cos(a)*15*t,Math.sin(a)*12*t,"#c5f8fa",1);}break;
  case 2:
   for(let i=0;i<3;i++)slash(-6,-5+i*4,5,1+i*3,"#ee6148",2.2);if(detail())attackSparks(s,t,"#b83b2e","#ffb371",12);break;
  case 3:
   diamond(0,0,6+10*t,"#e8c99e");slash(-5,5,6,-5,"#a9b5c3",2.4);if(detail())attackSparks(s,t,"#e1c49b","#a9b5c3",11);break;
  case 4:
   slash(-5,6,1,-7,"#a4664b",2);slash(-5,2,7,-4,"#deb98b",1.5);if(detail())attackSparks(s,t,"#ad6a4b","#d8b381",9);break;
  case 5:
   slash(-9,0,2,0,"#d1a878",2);diamond(4,0,2.4,"#ede5d0",true);slash(-1,-1,6,-6,"#e4b477",1);slash(-1,1,6,6,"#a77b54",1);if(detail())attackSparks(s,t,"#d4aa71","#b9c9b8",7);break;
  case 6:
   diamond(0,0,6+8*t,"#c8a9ff");diamond(0,0,4+5*t,"#8e72cd");if(detail())attackSparks(s,t,"#c7a6eb","#efe0ff",9);break;
  case 7:
   for(let i=0;i<2+detail();i++){const a=(i-.75)*1.5;drawBat(Math.cos(a)*t*18,Math.sin(a)*t*10,.55,Math.sin(t*16+i)*2,"#a53b5c");}
   slash(-5,-5,6,5,"#ef6d81",1.5);break;
  case 8:
   ring(0,0,5+15*t,3+9*t,"#a0b58a",2);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;diamond(Math.cos(a)*t*15,Math.sin(a)*t*9,2.4,"#d4d7b4",true);}break;
  case 9:
   ring(0,0,5+12*t,3+6*t,"#9bd64e",2);for(let i=0;i<4;i++){const a=i*1.6;ring(Math.cos(a)*t*14,Math.sin(a)*t*9,2+t,1.4+t,"#dcffa1",1);}break;
  case 10:
   slash(-9,-5,6,6,"#c76470",3);curve(-5,-8,9,-4,4,7,"#f0a3a1",1.5);if(detail())attackSparks(s,t,"#743e45","#b56d77",9);break;
  case 11:
   for(let i=0;i<3;i++)slash(-7,-8+i*5,8,2+i*4,"#d3a9a5",1.5);if(detail())attackSparks(s,t,"#674153","#b47f91",11);break;
  case 12:
   for(let i=0;i<4;i++){const a=(i-1.5)*.7;curve(Math.cos(a)*10,Math.sin(a)*8,Math.cos(a+.3)*6,Math.sin(a+.3)*5,Math.cos(a+.6)*3,Math.sin(a+.6)*3,"#c17e77",2);}
   ring(0,0,6+8*t,4+5*t,"#8e4d58",2);break;
  case 13:
   diamond(0,0,5+7*t,"#b4b0a1");for(let j=0;j<5;j++){const a=j*2.399,rr=t*(10+j*3);pixel(Math.cos(a)*rr,Math.sin(a)*rr*.6,3,2,j%2?"#92958e":"#d6c5a5");}break;
  case 14:
   for(const sign of [-1,1])curve(-8,sign*5,0,sign*12,9,sign*2,"#b7b9d1",2.4);if(detail())attackSparks(s,t,"#6b7594","#d6d8e6",12);break;
  case 15:
   ring(0,0,5+7*t,5+5*t,"#e3d7c8",1.4);for(let j=0;j<6;j++){const a=j*Math.PI/3,rr=5+t*9;slash(0,0,Math.cos(a)*rr,Math.sin(a)*rr*.8,"#c9bcc3",1);}break;
  case 16:
   for(let j=0;j<4;j++)slash(-8,-6+j*4,6,1+j*4,"#dfa19a",1.8);ring(0,0,4+t*12,3+t*7,"#754854",1);break;
  case 17:
   diamond(0,0,5+9*t,"#caffff");diamond(0,0,3+5*t,"#71d9e3");for(let j=0;j<4;j++){const a=j*Math.PI/2+t,rr=8+8*t;diamond(Math.cos(a)*rr,Math.sin(a)*rr*.65,2,"#b3ffef",true);}break;
  case 18:
   for(let j=0;j<5;j++){const a=j*2.399,rr=t*(10+j*3);ring(Math.cos(a)*rr,Math.sin(a)*rr*.55-3*t,2+t,1.5+t,"#e7c889",1);pixel(Math.cos(a)*rr,Math.sin(a)*rr*.55-3*t,2,2,"#eddbad");}break;
  default: diamond(0,0,7+7*t,"#d8be9f");
 }
 c.restore();
}
function drawEnemyAttacks(){
 compact(attackFX,s=>anim-s.born<s.duration);
 if(!attackFX.length)return;
 for(const s of attackFX){
  const t=clamp((anim-s.born)/s.duration,0,1),x=X(s.x),y=Y(s.y),tx=X(s.tx),ty=Y(s.ty);
  // A guardian linked to a distant ally is retained if either end is on screen.
  if((x<-130||x>W+130||y<-130||y>H+130)&&(tx<-130||tx>W+130||ty<-130||ty>H+130))continue;
  if(s.style==="impact"){drawImpact(s,t,tx,ty);continue;}
  drawAttackSource(s,t,x,y,tx,ty);
  if(s.style==="shield")drawShieldLink(s,t,x,y,tx,ty);
 }
}

function recordEnemyDeath(enemy){
 const type=Math.max(0,Number(enemy.type)||0),big=!!enemy.big,
  duration=(deathDurations[type]||1.1)*(big?1.18:1),seed=seedAt(enemy.x,enemy.y,type);
 const lateSpeciesVisual=typeof LateSpeciesArt!=="undefined"?LateSpeciesArt.snapshot(enemy):null;
 const mobVisual=typeof MobArtV2!=="undefined"&&typeof MobArtV2.deathSnapshot==="function"?MobArtV2.deathSnapshot(enemy):null;
 const bossVisual=typeof BossArtV2!=="undefined"&&typeof BossArtV2.deathSnapshot==="function"?BossArtV2.deathSnapshot(enemy):null;
 capPush(corpses,{x:enemy.x,y:enemy.y,type,big,miniBoss:!!enemy.miniBoss,trialJudge:!!enemy.trialJudge,morbiusBoss:!!enemy.morbiusBoss,finalGuardian:!!enemy.finalGuardian,guardianId:enemy.guardianId,armDetached:!!enemy.armDetached,phase:enemy.phase||1,born:anim,duration,seed,...(lateSpeciesVisual?{lateSpeciesVisual}:{}),...(mobVisual?{mobVisual}:{}),...(bossVisual?{bossVisual}:{})},DEATH_CAP);
 const remain=residueDuration[type]??12;
 if(remain>0)capPush(stains,{x:enemy.x,y:enemy.y,type,born:anim,duration:remain,seed},STAIN_CAP);
 if(big&&window.gameSettings?.shake!==false&&typeof screenShake!=="undefined")screenShake=7;
}
GameEvents.on("enemy:death",recordEnemyDeath);
GameEvents.on("guardian:retainerDeath",recordEnemyDeath);
GameEvents.on("boneGuard:death",recordEnemyDeath);
function updateMovement(){
 const mx=p.x-lastPlayerX,my=p.y-lastPlayerY;
 moving=state==="play"&&Math.abs(mx)+Math.abs(my)>.015;
 normalizeFacing();
 updateDash();
 lastPlayerX=p.x;lastPlayerY=p.y;
}
function drawDeaths(){
 compact(stains,s=>anim-s.born<s.duration);
 compact(corpses,s=>anim-s.born<s.duration);
 for(const s of stains){const x=X(s.x),y=Y(s.y);if(x<-30||x>W+30||y<-30||y>H+30)continue;drawUniqueRemains(s);}
 for(const s of corpses)drawUniqueDeath(s);
}
return Object.freeze({get webVisual(){return webBorn>=0&&anim-webBorn<.20?webDirection:-1;},get webProgress(){return webBorn>=0&&anim>=webBorn&&anim-webBorn<.20?(anim-webBorn)/.20:-1;},get dashVisual(){return dashFX;},get attackTimer(){return attackTimer;},get attackProgress(){return attackStart<0||anim>=attackTimer?-1:(anim-attackStart)/attackDuration;},get attackDX(){return attackDX;},get attackDY(){return attackDY;},get facing(){return facing;},get direction(){return attackStart>=0&&anim<attackTimer?(Math.abs(attackDX)>=Math.abs(attackDY)?(attackDX>=0?1:3):(attackDY>=0?0:2)):direction;},get dx(){return attackStart>=0&&anim<attackTimer?attackDX:dx;},get dy(){return attackStart>=0&&anim<attackTimer?attackDY:dy;},get moving(){return moving;},updateMovement,drawDeaths,drawEnemyAttacks});
})();
