/* Cinematic material pass: deterministic, world event geometry, no simulation
   state or RNG. Cached premultiplied material cards, bounded drawing per cue.
   Optional replacement hooks return false for unsupported weapons. */
(()=>{
 const PI=Math.PI,TAU=PI*2,cache=new Map();
 const sat=v=>Math.max(0,Math.min(1,v));
 const rnd=(i,s=0)=>{const a=Math.sin(i*12.9898+s*78.233)*43758.5453;return a-Math.floor(a);};
 const quality=()=>window.gameSettings?.graphics==="low"?0:window.gameSettings?.graphics==="medium"?1:2;
 // Per-frame expensive passes are capped independent of gameplay density.
 let budget=Infinity;
 function beginFrame(){budget=[4,8,12][quality()];}
 function spend(cost=1){if(budget<cost)return false;budget-=cost;return true;}
 function mistCurve(c,pts,color,w){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length-2;i+=2)c.quadraticCurveTo(pts[i],pts[i+1],(pts[i]+pts[i+2])/2,(pts[i+1]+pts[i+3])/2);c.lineTo(pts[pts.length-2],pts[pts.length-1]);c.lineWidth=w;c.lineCap="round";c.strokeStyle=color;c.stroke();}

 function asset(key,size,paint){if(cache.has(key))return cache.get(key);const cv=document.createElement("canvas");cv.width=cv.height=size;const g=cv.getContext("2d");g.translate(size/2,size/2);paint(g);cache.set(key,cv);return cv;}
 function path(c,pts,color,w=1){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.lineJoin="round";c.lineCap="round";c.strokeStyle=color;c.lineWidth=w;c.stroke();}
 function poly(c,pts,color){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=color;c.fill();}
 function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();}
 function smokeAsset(){return asset("mist",128,c=>{
  for(let i=0;i<42;i++){const a=rnd(i,3)*TAU,d=40*Math.sqrt(rnd(i,7)),x=Math.cos(a)*d,y=Math.sin(a)*d,r=8+rnd(i,2)*19;
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"#b9a2c240");g.addColorStop(.4,"#9f82b020");g.addColorStop(1,"#73577d00");disk(c,x,y,r,g);
  }
 });}
 function frostAsset(){return asset("frost",128,c=>{
  const g=c.createRadialGradient(0,0,3,0,0,62);g.addColorStop(0,"#ccf6ff44");g.addColorStop(.32,"#b6dce829");g.addColorStop(.8,"#729aaa16");g.addColorStop(1,"#86cce900");disk(c,0,0,62,g);
  for(let i=0;i<20;i++){const a=TAU*(i/20+rnd(i,4)*.03),len=18+rnd(i,5)*42,px=Math.cos(a),py=Math.sin(a),pts=[0,0];
   for(let j=1;j<=6;j++){const v=j/6,off=(rnd(i*7+j,8)-.5)*len*.14;pts.push(px*len*v-py*off,py*len*v+px*off);}
   path(c,pts,"#b9eeff55",1.3);path(c,pts,"#dffaffb0",.45);
   for(let j=2;j<=4;j++){const x=pts[j*2],y=pts[j*2+1],b=a+(j%2?1:-1)*.7,l=4+rnd(j+i,5)*10;path(c,[x,y,x+Math.cos(b)*l*.65,y+Math.sin(b)*l*.65,x+Math.cos(b+.25)*l,y+Math.sin(b+.25)*l],"#b8e3f97a",.7);}
  }
 });}
 function crystal(c,x,y,a,len,w){c.save();c.translate(x,y);c.rotate(a);const tip=[0,-len],left=[-w*.56,-len*.24],right=[w*.50,-len*.37],base=[w*.12,0];
  const grad=c.createLinearGradient(-w,0,w,-len);grad.addColorStop(0,"#3e5b74");grad.addColorStop(.37,"#9fbcc9");grad.addColorStop(.66,"#d7f0f7");grad.addColorStop(1,"#f8feff");
  poly(c,[...base,...left,...tip,...right],grad);
  poly(c,[...base,...tip,...right],"#7eaed042");
  poly(c,[...left,...tip,-w*.12,-len*.47,...base],"#ecfaffc4");
  path(c,[...left,...tip,...right],"#f0fcff",.7);
  path(c,[...base,...tip],"#e4faff9f",.52);
  c.restore();
 }
 function shardAsset(){return asset("crystal",96,c=>{
  c.translate(0,33);crystal(c,0,0,-.8,53,15);crystal(c,0,0,.72,59,17);crystal(c,0,0,-.18,77,18);crystal(c,4,-3,.34,50,12);crystal(c,-7,4,-1.14,31,9);crystal(c,9,3,1.22,27,9);
 });}
 function frost(c,e,x,y,t){
  const area=!!e.radius, radius=area?e.radius:16, grow=Math.min(1,.27+t*2.7),gnd=radius*grow,alpha=sat(1-t),qualityCount=quality();
  if(e.stage==="cast"&&!area){
   c.translate(x,y-12);c.rotate(Math.atan2(Math.sin(e.angle)*.72,Math.cos(e.angle)));
   c.globalAlpha=alpha*.7;const sz=17+15*t;c.drawImage(frostAsset(),3,-sz/2,sz,sz*.7);return true;
  }
  c.globalAlpha=alpha*.9;c.drawImage(frostAsset(),x-gnd,y-gnd*.72,2*gnd,1.44*gnd);
  c.globalAlpha=alpha*.4;c.drawImage(smokeAsset(),x-gnd,y-gnd*.75,2*gnd,gnd*1.35);
  const count=area?(qualityCount===0?5:qualityCount===1?9:13):qualityCount===0?3:6;
  for(let i=0;i<count;i++){
   const a=i*TAU/count+(rnd(i,6)-.5)*.4,rr=gnd*(area?.4+.43*rnd(i,8):.15+.38*rnd(i,8)),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.72,sz=(area?radius*.53:24)*(.64+.55*rnd(i,3))*(.4+.6*grow);
   c.globalAlpha=alpha*.87;c.drawImage(shardAsset(),xx-sz/2,yy-sz*.87,sz,sz);
  }
  const flakes=qualityCount===0?5:area?15:9;
  for(let i=0;i<flakes;i++){
   const a=rnd(i,20)*TAU,d=radius*(.12+.80*rnd(i,17))*grow,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.72-4-12*Math.sin(PI*t)*(rnd(i,9)+.25),w=1.3+rnd(i,8)*2.5;
   c.globalAlpha=alpha*.85;poly(c,[xx,yy-w*2,xx+w,yy+w,xx-w*.6,yy+w*.3],"#e1f7ff");poly(c,[xx,yy-w*2,xx+w,yy+w,xx,yy],"#91aec6");
  }return true;
 }
 function iceTrail(c,b,x,y,e,t){
  c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy*.72,b.vx));
  const n=quality()===0?2:4;for(let i=0;i<n;i++){const d=9+i*8,yy=Math.sin(t*7+i*2.1)*2.3;c.globalAlpha=(.28-i*.05);c.drawImage(frostAsset(),-d-13,yy-5,25-i*3,11-i*1.1);}
  c.globalAlpha=.74;path(c,[-30,1,-17,-2,-8,0],"#cef4ff",.75);
  c.restore();
 }
 function coreAsset(){return asset("vortexCore",160,c=>{
  const g=c.createRadialGradient(0,0,8,0,0,78);g.addColorStop(0,"#04040c");g.addColorStop(.19,"#12091c");g.addColorStop(.24,"#b18dd378");g.addColorStop(.32,"#6e448f42");g.addColorStop(.66,"#34213f40");g.addColorStop(1,"#170e2600");disk(c,0,0,78,g);
  for(let i=0;i<32;i++){const a=i*TAU/32;const pts=[];for(let j=0;j<=12;j++){const u=j/12,r=11+u*61,th=a+u*(1.9+rnd(i,4)*.4);pts.push(Math.cos(th)*r,Math.sin(th)*r);}
   mistCurve(c,pts,i%3?"#311a4b90":"#bd8be24b",i%3?4.8:1.8);
  }
  for(let i=0;i<18;i++){const a=rnd(i,1)*TAU,r=15+rnd(i,7)*55,x=Math.cos(a)*r,y=Math.sin(a)*r;
   const sg=c.createRadialGradient(x,y,0,x,y,15);sg.addColorStop(0,"#b887dc24");sg.addColorStop(1,"#7e42a500");disk(c,x,y,15,sg);
  }
 });}
 function vortex(c,e,x,y,t,warning=false){
  const r=e.radius||24,alpha=warning?.55:sat(1-t),phase=warning?.42:t,sp=quality()===0?6:quality()===1?11:15;
  c.save();c.translate(x,y);c.scale(1,.72);
  c.globalAlpha=alpha*.85;c.rotate(phase*1.7);c.drawImage(coreAsset(),-r,-r,r*2,r*2);
  c.rotate(-phase*1.7);c.globalAlpha=alpha*.5;c.drawImage(smokeAsset(),-r,-r,2*r,2*r);
  c.globalAlpha=alpha*.48;
  for(let i=0;i<sp;i++){
   const a=i*TAU/sp+phase*1.1,d=r*(.63+.35*rnd(i,21)),pts=[Math.cos(a)*d,Math.sin(a)*d],n=4;
   for(let j=1;j<=n;j++){const u=j/n,rr=d*(1-u*.67),b=a-u*(.65+rnd(i,19)*.92)+(rnd(i*7+j,26)-.5)*.12;pts.push(Math.cos(b)*rr,Math.sin(b)*rr);}
   mistCurve(c,pts,"#7f629a",e.evo?6:3.2);mistCurve(c,pts,"#c79ce8",1.3);mistCurve(c,pts,"#eed4ff",.45);
  }
  c.globalAlpha=alpha*.85;for(let i=0;i<sp;i++){
   const a=rnd(i,10)*TAU+phase*2.8,d=r*(.30+.58*rnd(i,22))*(1-phase*.3),xx=Math.cos(a)*d,yy=Math.sin(a)*d,sz=2+3*rnd(i,1);
   c.save();c.translate(xx,yy);c.rotate(a+phase*3);poly(c,[-sz,-sz*.5,0,-sz,sz,.5*sz,0,sz],"#302838");poly(c,[-sz,-sz*.5,0,-sz,0,sz],"#76667c");path(c,[-sz,-sz*.5,0,-sz,sz,.5*sz],"#ac8ec5",.65);c.restore();
  }c.restore();return true;
 }
 function bolt(c,x,y,x2,y2,f,e,t){
  const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy);if(!len)return true;if(!spend())return false;
  const q=quality(),n=q===0?6:q===1?12:18,nx=-dy/len,ny=dx/len,seed=(f.x||0)*.05+(f.y||0)*.03+Math.floor(t*27),pts=[x,y],alpha=sat((f.life??.18)/.12);
  for(let i=1;i<=n;i++){const u=i/n,off=i===n?0:(rnd(i,seed)-.5)*Math.min(20,len*.19)+Math.sin(u*PI)*Math.sin(i*1.6+seed)*4;pts.push(x+dx*u+nx*off,y+dy*u+ny*off);}
  c.save();c.globalAlpha=alpha*.24;path(c,pts,e?"#7d74ef":"#7598f4",e?6.6:5);
  c.globalAlpha=alpha*.55;path(c,pts,"#809dcf",e?2.6:2.1);
  c.globalAlpha=alpha;path(c,pts,e?"#e1dbff":"#c7e8ff",e?1.35:1.15);path(c,pts,"#fff",.55);
  const branches=q===0?2:q===1?4:6;
  for(let i=0;i<branches;i++){
   const id=Math.min(n-1,Math.max(1,Math.round((i+.6)*n/(branches+1)))),ix=pts[id*2],iy=pts[id*2+1],side=i%2?-1:1,bl=Math.min(24,len*.19)*(0.6+rnd(i,seed+7)*.7),branch=[ix,iy];
   for(let j=1;j<=4;j++){const u=j/4,d=bl*u,back=bl*(rnd(i*5+j,seed+11)-.5)*.5;branch.push(ix+nx*side*d-dx/len*back,iy+ny*side*d-dy/len*back);}
   c.globalAlpha=alpha*.45;path(c,branch,"#9bafff",2);c.globalAlpha=alpha*.85;path(c,branch,"#d5e7ff",.75);
  }
  c.globalAlpha=alpha*.7;for(let i=0;i<5;i++){const a=rnd(i,seed+17)*TAU,d=5+rnd(i,seed+2)*12;path(c,[x2,y2,x2+Math.cos(a)*d*.4,y2+Math.sin(a)*d*.4,x2+Math.cos(a+.12)*d,y2+Math.sin(a+.12)*d],"#d8eaff",.75);}
  c.restore();return true;
 }
 // Native painted alpha atlases. Read-only visuals; no simulation RNG or state.
 const painted=new Map(),paintedSpecs={dragon:[4,3,160],flame:[3,2,160],chain:[3,2,128],raven:[4,2,128],spear:[3,2,128],poison:[3,3,128],gust:[3,2,160]};
 const assetBase=typeof document!=="undefined"&&document.currentScript?.src?new URL("weapon-raster/",document.currentScript.src).href:"src/weapon-raster/";
 if(typeof Image!=="undefined")for(const [name,[cols,rows,n]] of Object.entries(paintedSpecs)){
  const im=new Image();im.decoding="async";im.onload=()=>{if(im.naturalWidth===cols*n&&im.naturalHeight===rows*n)painted.set(name,im);};im.src=assetBase+name+".webp";
 }
 function card(c,name,frame,x,y,w,h=w){const im=painted.get(name);if(!im)return false;const [cols,,n]=paintedSpecs[name];c.drawImage(im,(frame%cols)*n,Math.floor(frame/cols)*n,n,n,x,y,w,h);return true;}
 function dir(a){return Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>=0?1:3):(Math.sin(a)>=0?0:2);}
 function dragon(c,v,x,y,gy,size,t,tx,ty){
  if(!v.evolved||!painted.has("dragon")||!painted.has("flame"))return false;
  const r=Math.max(0,v.radius||0),p=sat(v.progress||0),d=dir(v.angle),frame=Math.floor(t*(v.phase==="breath"?9:12))%4,bodySize=size*1.52;
  const a=Math.atan2(Math.sin(v.angle)*.72,Math.cos(v.angle));
  // True locked world-space ellipse. Decorative flame atlas remains inside it.
  if(r>0&&(v.phase==="outbound"||v.phase==="breath")){
   c.save();c.globalAlpha=.6;c.strokeStyle="#c78e5d";c.lineWidth=1.1;c.beginPath();c.ellipse(tx,ty,r,r*.72,0,0,TAU);c.stroke();
   if(v.phase==="breath"){
    const f=p<.27?3:p<.72?4:5;c.globalAlpha=.92*(1-p*.40);card(c,"flame",f,tx-r,ty-r*.72,r*2,r*1.44);
    // Real fire stream connects airborne familiar to exact locked ground center.
    const mx=x+Math.cos(a)*bodySize*.21,my=y+Math.sin(a)*bodySize*.12,len=Math.max(9,Math.hypot(tx-mx,ty-my)),heading=Math.atan2(ty-my,tx-mx);
    c.save();c.translate(mx,my);c.rotate(heading-PI/2);c.globalAlpha=.95;const w=Math.min(r*.84,len+20);
    card(c,"flame",p<.22?0:p<.82?1:2,-w/2,-5,w,len+9);c.restore();
    // Optional bounded, deterministic embers over the exact damage disk.
    if(spend(2)&&window.gameSettings?.particles!==false)for(let i=0;i<[4,7,10][quality()];i++){const ang=i*2.399963,rr=r*.82*Math.sqrt((i+.5)/10),x0=tx+Math.cos(ang)*rr,y0=ty+Math.sin(ang)*rr*.72,ph=(p*2.5+i*.163)%1;c.globalAlpha=(1-ph)*.72;c.fillStyle=i%3?"#d88d4b":"#ffe1a3";c.fillRect(x0+Math.sin(ang)*ph*5,y0-ph*(7+i%4*4),1.2,1.8);}
   }
   c.restore();
  }
  c.save();c.globalAlpha=.46;c.fillStyle="#100b0e";c.beginPath();c.ellipse(x,gy,bodySize*.29,bodySize*.085,0,0,TAU);c.fill();c.restore();
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality=quality()===0?"low":"medium";c.translate(x,y+Math.sin(t*11)*.65);
  if(d===3)c.scale(-1,1);
  // Flapping poses are real painted frames; orientation follows view angle.
  card(c,"dragon",(d===3?1:d)*4+frame,-bodySize/2,-bodySize/2,bodySize);c.restore();return true;
 }
 function graveChain(c,e,x,y,t){
  if(!painted.has("chain"))return false;
  if(e.stage!=="cast"){
   if(!spend())return false;
   c.save();c.globalAlpha=(1-t)*.9;const s=25+18*t;card(c,"chain",t<.23?3:t<.60?4:5,x-s/2,y-s*.72,s);c.restore();return true;
  }
  // Existing cast angle and reach are the true hit ray. Render linked iron
  // with tiny downward sag (not a wider damage shape) and a physical hook.
  if(!spend())return false;
  const reach=e.radius||100,a=e.angle||0,dx=Math.cos(a)*reach,dy=Math.sin(a)*reach*.72,span=Math.hypot(dx,dy),theta=Math.atan2(dy,dx);
  const links=Math.max(2,Math.min([9,13,16][quality()],Math.ceil(span/8))),spacing=span/links;
  c.save();c.translate(x,y-8);c.rotate(theta);c.globalAlpha=.93*(1-t*.54);
  for(let i=0;i<links;i++){const u=(i+.5)/links,k=Math.sin(u*PI)*Math.sin(t*PI)*4,sz=Math.max(9,spacing*1.75);card(c,"chain",i%2,(i+.5)*spacing-sz/2,k-sz/2,sz);}
  const endSize=14+4*Math.sin(t*PI);card(c,"chain",2,span-endSize*.75,-endSize/2,endSize);
  if(e.evo&&window.gameSettings?.particles!==false){c.globalAlpha=(1-t)*.48;c.strokeStyle="#9175a7";c.lineWidth=1;c.beginPath();for(let i=0;i<=links;i++){const u=i/links,k=Math.sin(u*PI)*Math.sin(t*PI)*4+(i%2?2:-2);if(!i)c.moveTo(0,k);else c.lineTo(u*span,k);}c.stroke();}
  c.restore();return true;
 }
 function ravenProjectile(c,b,x,y,t,evo){
  if(!painted.has("raven"))return false;
  const speedAngle=Math.atan2(b.vy*.72,b.vx),dist=b.ravenTarget?Math.hypot(b.ravenTarget.x-b.x,b.ravenTarget.y-b.y):Infinity;
  const f=dist<35?4:b.hitTargets?.length&&Math.sin(t*15)>.45?5:((Math.floor(t*15+(b.x+b.y)*.002)%4)+4)%4;
  const size=evo?36:31,alt=dist<35?3:6+Math.sin(t*12+(b.x+b.y)*.02)*1.5;
  c.save();c.translate(x,y-alt);const left=Math.cos(speedAngle)<0;c.rotate(left?speedAngle-PI:speedAngle);if(left)c.scale(-1,1);c.imageSmoothingEnabled=true;card(c,"raven",f,-size/2,-size/2,size);
  if(spend()&&window.gameSettings?.particles!==false){c.globalAlpha=.30;card(c,"raven",7,-size*.95,-size*.35,size*.66);}
  c.restore();return true;
 }
 function ravenCue(c,e,x,y,t){
  if(!painted.has("raven")||!spend())return false;
  // No cosmetic flock with phantom hitboxes: actual homing bullets carry birds.
  if(e.stage==="cast"){if(window.gameSettings?.particles===false)return true;c.save();c.globalAlpha=(1-t)*.50;card(c,"raven",7,x-16,y-22,32);c.restore();return true;}
  c.save();c.globalAlpha=(1-t)*.82;const s=25+24*t;card(c,"raven",t<.55?6:7,x-s/2,y-s*.70,s);c.restore();return true;
 }
 // Forest material overhaul II: all cards follow real projectile vectors,
 // real collision impacts, existing pool lifetime and actual gust radius.
 function spearProjectile(c,b,x,y,t,evo){
  if(!painted.has("spear"))return false;
  const a=Math.atan2(b.vy*.72,b.vx),s=evo?45:39;
  c.save();c.translate(x,y);c.rotate(a);c.imageSmoothingEnabled=true;
  if(spend()&&window.gameSettings?.particles!==false){c.globalAlpha=.42;card(c,"spear",2,-s*.95,-s*.22,s*.95,s*.44);}
  c.globalAlpha=1;card(c,"spear",evo?1:0,-s/2,-s/2,s);c.restore();return true;
 }
 function spearCue(c,e,x,y,t){
  if(!painted.has("spear")||!spend())return false;
  const a=Math.atan2(Math.sin(e.angle||0)*.72,Math.cos(e.angle||0)),s=(e.evo?29:23)*(1+t*.48);
  c.save();c.translate(x,y-5);c.rotate(a);c.globalAlpha=(1-t)*.92;
  // Cast wake is narrow and unobtrusive; impact sparks lie at accepted hit.
  if(e.stage==="cast")card(c,"spear",2,-5,-s*.32,s,s*.64);
  else card(c,"spear",t<.22?3:t<.60?4:5,-s/2,-s/2,s);
  c.restore();return true;
 }
 function poisonProjectile(c,b,x,y,t,evo){
  if(!painted.has("poison"))return false;
  const a=Math.atan2(b.vy*.72,b.vx),s=evo?28:24;
  c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=1;c.imageSmoothingEnabled=true;
  card(c,"poison",evo?1:0,-s/2,-s/2,s);
  if(spend()&&window.gameSettings?.particles!==false){c.globalAlpha=.48;card(c,"poison",2,-s*.95,-s*.27,s*.6);}
  c.restore();return true;
 }
 function poisonCue(c,e,x,y,t){
  if(!painted.has("poison")||!spend())return false;
  c.save();c.globalAlpha=(1-t)*.86;const s=(e.evo?31:26)*(1+t*.5);
  if(e.stage==="cast"){const a=Math.atan2(Math.sin(e.angle||0)*.72,Math.cos(e.angle||0));c.translate(x,y-8);c.rotate(a);card(c,"poison",2,4,-s*.28,s*.8,s*.56);}
  else card(c,"poison",t>.65?5:e.evo?4:3,x-s/2,y-s*.72,s);
  c.restore();return true;
 }
 function poisonPool(c,x,y,r,evo,t,life){
  if(!painted.has("poison"))return false;
  const faded=sat(life/.85),f=life<.7?8:evo?7:6;
  c.save();c.globalAlpha=faded*.86;c.imageSmoothingEnabled=true;
  // Painted puddle remains within the exact gameplay ellipse.
  card(c,"poison",f,x-r,y-r*.72,2*r,1.44*r);
  c.globalAlpha=faded*.31;c.strokeStyle=evo?"#9ea47f":"#879d57";c.lineWidth=.9;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,TAU);c.stroke();
  if(spend()&&window.gameSettings?.particles!==false){const n=[2,4,6][quality()];for(let i=0;i<n;i++){const a=i*2.399963,rr=r*.72*Math.sqrt((i+.5)/n),ph=(t*.85+i*.21)%1,x0=x+Math.cos(a)*rr,y0=y+Math.sin(a)*rr*.72,sz=8+ph*8;
   c.globalAlpha=faded*.42*Math.sin(ph*PI);card(c,"poison",5,x0-sz/2,y0-sz/2-ph*5,sz,sz);}}
  c.restore();return true;
 }
 function gustCue(c,e,x,y,t){
  if(!painted.has("gust")||!spend(e.stage==="cast"?2:1))return false;
  c.save();c.imageSmoothingEnabled=true;
  if(e.stage==="cast"){
   const r=e.radius||72,rr=r*(.45+.55*Math.min(1,t*1.35)),f=(e.evo?3:0)+(t<.22?0:t<.64?1:2);
   // Exact radius stays legible while the wind cloud blooms within it.
   c.globalAlpha=(1-t)*.29;c.strokeStyle="#b4bbc1";c.lineWidth=.9;c.beginPath();c.ellipse(x,y,r,r*.72,0,0,TAU);c.stroke();
   c.globalAlpha=(1-t)*.93;c.translate(x,y);c.scale(1,.72);c.rotate(t*.22);
   card(c,"gust",f,-rr,-rr,rr*2);c.restore();return true;
  }
  const s=20+t*17;c.globalAlpha=(1-t)*.62;card(c,"gust",e.evo?5:2,x-s/2,y-s*.78,s,s*.78);
  c.restore();return true;
 }
 function cue(c,e,x,y,t){
  if(e.kind==="spear")return spearCue(c,e,x,y,t);
  if(e.kind==="poison")return poisonCue(c,e,x,y,t);
  if(e.kind==="gust")return gustCue(c,e,x,y,t);
  if(e.kind==="graveChain")return graveChain(c,e,x,y,t);
  if(e.kind==="raven")return ravenCue(c,e,x,y,t);
  if(e.kind==="ice")return spend(e.radius?2:1)?frost(c,e,x,y,t):false;
  if(e.kind==="vortex"){if(e.stage==="cast")return spend(2)?vortex(c,e,x,y,t):false;return false;}
  return false;
 }
 function zone(c,x,y,z,t){if(z.kind==="vortexEcho")return spend(2)?vortex(c,{radius:z.radius,evo:true},x,y,t,true):false;return false;}
 window.RealWeaponFX=Object.freeze({beginFrame,cue,zone,dragon,projectile(c,b,x,y,kind,e,t){return kind==="raven"?ravenProjectile(c,b,x,y,t,e):kind==="spear"?spearProjectile(c,b,x,y,t,e):kind==="poison"?poisonProjectile(c,b,x,y,t,e):false;},poisonPool,paintedLoaded:()=>Array.from(painted.keys()),lightning:bolt,trail(c,b,x,y,kind,e,t){if(kind==="ice"&&spend())iceTrail(c,b,x,y,e,t);},get cacheSize(){return cache.size;}});
})();
