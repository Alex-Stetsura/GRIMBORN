// Final optional expedition: one's actual steps are replayed at a fixed delay.
// Bounded original poses and history, no target prediction, AI clone or extra
// damage engine. The visible echo never replaces the player's own model.
const AbyssEchoTrail=(()=>{
 const color="#b4a1dd",R=20,delays=[3.20,1.85],maxHistory=6.3,contactCooldown=1.35;
 const spriteCache=new Map();
 function layout(cx,cy){
  const cell=LocationGeometry.cell(7,cx,cy),rune=cell.objects.find(o=>o.kind==="voidRune"),bridge=cell.objects.find(o=>o.kind==="abyssBridge"),obelisk=cell.blocks.find(o=>o.kind==="voidObelisk");
  if(!rune||!bridge||!obelisk)return null;
  const x=rune.x+rune.w/2,y=rune.y+rune.h/2,source={x,y};
  const approaches=[{x:x-75,y},{x:x+68,y},{x,y:y+73},{x,y:y-72}].filter(a=>!LocationGeometry.blocked(7,a.x,a.y,16)&&!LocationGeometry.firstBlock(7,a.x,a.y,x-a.x,y-a.y,12));
  const relay={x:bridge.x+bridge.w/2,y:bridge.y-42};
  const lane=(offset)=>[{x:x+offset,y},{x:relay.x+offset,y:relay.y}];
  const routes=[lane(-44),lane(44)].filter(s=>!LocationGeometry.blocked(7,s[0].x,s[0].y,15)&&!LocationGeometry.blocked(7,s[1].x,s[1].y,15)&&!LocationGeometry.firstBlock(7,s[0].x,s[0].y,s[1].x-s[0].x,s[1].y-s[0].y,12));
  if(LocationGeometry.blocked(7,x,y,18)||approaches.length<2||LocationGeometry.blocked(7,relay.x,relay.y,15)||LocationGeometry.firstBlock(7,x,y,relay.x-x,relay.y-y,12)||!routes.length)return null;
  return {x,y,source,approaches,relay,routes,primed:false,unlocked:false,done:false,label:""};
 }
 function createSites(){
  const wanted=[[1,-1],[2,0],[2,1]],used=new Set(),out=[];
  for(const [i,[cx,cy]] of wanted.entries()){
   let s;
   for(const [a,b] of [[cx,cy],[cx+1,cy],[cx,cy+1],[cx-1,cy],[cx,cy-1]]){const key=a+":"+b;if(used.has(key))continue;s=layout(a,b);if(s){used.add(key);break;}}
   if(!s)return null;s.label=["Первый отпечаток","Осколок без имени","Сердце следа"][i];out.push(s);
  }return out;
 }
 function point(t=time,prev=null){
  const dx=prev?p.x-prev.x:0,dy=prev?p.y-prev.y:0,moving=Math.hypot(dx,dy)>.08;
  const dir=moving?(Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2)):AnimationState.direction;
  const heroId=hero===8?80+Archanit.stage(p):hero,size=hero===8?Archanit.size(p):36;
  return {t,x:p.x,y:p.y,dir,heroId,size,frame:moving?Math.floor(anim*([9,7,11,8,11,6,8,8,13,8][hero]||8)%6):0};
 }
 function create(){return {history:[],echoes:[],hitAt:-1e9,hits:0,contacts:0,distance:0};}
 function activate(q,n){
  if(q.echoes.length>=n||n>2)return false;
  if(!q.history.length)q.history.push(point());
  while(q.echoes.length<n){const delay=delays[q.echoes.length];q.echoes.push({delay,born:time,armedAt:time+delay+.55,pose:null,prior:null});}
  return true;
 }
 function sample(q,t){
  const h=q.history;if(!h.length||t<h[0].t-1e-8||t>h.at(-1).t+1e-8)return null;
  for(let i=h.length-1;i>=0;i--)if(h[i].t<=t+1e-8){
   const a=h[i],b=h[i+1];if(!b||b.t<=a.t+1e-8)return {...a};
   const f=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t)));if(b.gap&&f>1e-6&&f<1-1e-6)return null;
   const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
   // If a recording crosses a blocking corner at a coarse frame, do not
   // invent a path through solid stone. A single invalid interpolant is safe.
   if(LocationGeometry.blocked(7,x,y,8))return null;
   return {...(f<.5?a:b),x,y,t};
  }return null;
 }
 function sweptContact(a,b,from,to){
  if(!a||!b||!from||!to)return false;
  const x=a.x-from.x,y=a.y-from.y,dx=b.x-to.x-x,dy=b.y-to.y-y,den=dx*dx+dy*dy;
  const f=den>1e-8?Math.max(0,Math.min(1,-(x*dx+y*dy)/den)):0;
  if(Math.hypot(x+dx*f,y+dy*f)>R)return false;
  const ex=a.x+(b.x-a.x)*f,ey=a.y+(b.y-a.y)*f,px=from.x+(to.x-from.x)*f,py=from.y+(to.y-from.y)*f;
  return !LocationGeometry.blocked(7,ex,ey,4)&&!LocationGeometry.firstBlock(7,ex,ey,px-ex,py-ey,0);
 }
 function advance(q){
  if(!q.echoes.length||state!=="play"||p.hp<=0)return;
  const h=q.history,last=h.at(-1);
  if(last&&time<=last.t+1e-8)return;
  const now=point(time,last);
  if(last){const dx=now.x-last.x,dy=now.y-last.y;now.gap=Math.hypot(dx,dy)>Math.max(35,(now.t-last.t)*900)||!!LocationGeometry.firstBlock(7,last.x,last.y,dx,dy,0);}
  if(last)q.distance+=Math.hypot(now.x-last.x,now.y-last.y);
  h.push(now);while(h.length>2&&h[1].t<time-maxHistory)h.shift();
  for(const e of q.echoes){
   const old=e.pose;e.prior=old;e.pose=time>=e.born+e.delay?sample(q,time-e.delay):null;
   if(!e.pose||!old||!last||Math.hypot(e.pose.x-old.x,e.pose.y-old.y)>Math.max(35,(now.t-last.t)*900)||now.gap||time<e.armedAt||time-q.hitAt<contactCooldown||p.hp<=0)continue;
   if(!sweptContact(old,e.pose,last,now))continue;
   // Only the visible, actually replayed body can hit. A shared cooldown
   // prevents two echo bodies from stacking damage on the same instant.
   q.contacts++;q.hitAt=time;
   const before=p.hp,bp=balanceProfile(),base=EnemyTypes.get(53).stats(time)[2],damage=base*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(1+(mapThreat()-1)*.35);
   takeDamage(damage,{sourceTitle:"ОТПЕЧАТОК БЕЗДНЫ",attackTitle:"Столкновение с собственным эхом",kind:"abyss-echo-trail",reviewWarned:true,x:e.pose.x,y:e.pose.y});
   if(p.hp<before){q.hits++;particle(e.pose.x,e.pose.y,color,7);GameEvents.emit("expedition:echo-hit",{delay:e.delay,appliedDamage:before-p.hp});}
  }
 }
 function shadow(s){
  const key=s.heroId+":"+s.dir+":"+s.frame;
  if(spriteCache.has(key))return spriteCache.get(key);
  const base=window.HeroMotion?.sprite(s.heroId,s.dir,s.frame,-1)||directionalHero(s.heroId>=80?8:s.heroId,s.dir,s.frame,-1);
  if(!base)return null;
  const cv=document.createElement("canvas");cv.width=base.width;cv.height=base.height;const g=cv.getContext("2d");g.drawImage(base,0,0);
  // Opaque slate-violet material, not a transparent silhouette. Retain the
  // original native texture luminance, edges, pose and alpha.
  const im=g.getImageData(0,0,cv.width,cv.height),a=im.data;
  for(let i=0;i<a.length;i+=4)if(a[i+3]){const L=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];a[i]=Math.min(255,34+.83*L);a[i+1]=Math.min(255,28+.68*L);a[i+2]=Math.min(255,53+1.03*L);}
  g.putImageData(im,0,0);
  if(spriteCache.size>=72)spriteCache.delete(spriteCache.keys().next().value);spriteCache.set(key,cv);return cv;
 }
 function drawSite(s,active,index){
  if(index>0){const rx=X(s.relay.x),ry=Y(s.relay.y);if(rx>-65&&rx<W+65&&ry>-65&&ry<H+65){
    EncounterPropArt.draw("altar",rx,ry+3,30,34);
    if(s.primed&&!s.unlocked)glow(rx,ry-12,32,color,.15+.04*Math.sin(time*5));
    if(s.unlocked){c.save();c.fillStyle="#a5ad9a";c.font="bold 12px sans-serif";c.textAlign="center";c.fillText("✓",rx,ry-40);c.restore();}
  }}
  const x=X(s.x),y=Y(s.y);if(x<-80||x>W+80||y<-80||y>H+80)return;
  c.save();c.globalAlpha=s.done?.40:1;EncounterPropArt.draw("relic",x,y+5,28,40);c.restore();
  if(!s.done&&active)glow(x,y-10,32,color,.12+.04*Math.sin(time*4));
  if(s.done&&time-s.takenAt<.6)glow(x,y-8,43,color,.24*Math.max(0,1-(time-s.takenAt)/.6));
  if(s.done){c.save();c.fillStyle="#a5ad9a";c.font="bold 13px sans-serif";c.textAlign="center";c.fillText("✓",x,y-44);c.restore();}
 }
 function draw(q){
  for(const e of q.echoes){
   const s=e.pose;if(!s)continue;
   // Mark only known future samples of the echo's already-recorded path.
   // These are a warning, not harmful zones.
   for(let i=1;i<=5;i++){const a=sample(q,time-e.delay+i*.13);if(!a)continue;const x=X(a.x),y=Y(a.y);if(x<-18||x>W+18||y<-14||y>H+14)continue;
    c.save();c.translate(x,y);c.rotate([Math.PI/2,0,-Math.PI/2,Math.PI][a.dir]||0);c.globalAlpha=.28+(6-i)*.07;c.fillStyle=color;
    for(const side of [-1,1]){c.beginPath();c.ellipse(side*2.7,side*1.6,3.8,1.8,0,0,Math.PI*2);c.fill();}
    c.restore();
   }
   const x=X(s.x),y=Y(s.y);if(x<-90||x>W+90||y<-90||y>H+90)continue;const sp=shadow(s),size=s.size;
   glow(x,y-12,26,color,.16);c.save();c.fillStyle="#100d18a8";c.beginPath();c.ellipse(x,y+1,size*.25,5,0,0,Math.PI*2);c.fill();
   c.imageSmoothingEnabled=true;if(sp)c.drawImage(sp,x-size/2,y-size+3,size,size);
   c.strokeStyle=time>=e.armedAt?color:"#8c809f";c.lineWidth=1.35;c.beginPath();c.ellipse(x,y,R,R*.72,0,0,Math.PI*2);c.stroke();
   c.fillStyle="#d6c6ed";c.textAlign="center";c.font="bold 9px sans-serif";c.fillText("ЭХО",x,y-size-3);c.restore();
  }
 }
 return Object.freeze({color,R,delays,layout,createSites,create,activate,sample,sweptContact,advance,draw,drawSite,shadow});
})();
