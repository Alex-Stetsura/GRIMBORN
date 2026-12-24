// Hero 9 only. Explicit request/impact separation; state belongs to the player,
// statuses belong to affected enemies. No saved data, timers, enemy speed writes
// or extra engine loop. A future host calls the same request/tick using owner context.
const HeraldShouts=(()=>{
 "use strict";
 const specs=Object.freeze({
  terror:Object.freeze({label:"УЖАС",name:"Крик ужаса",color:"#b3bac1",radius:110,wind:.26,cd:11,control:"Digit1",text:"Обычные враги бегут 1,3 с. Боссы не пугаются."}),
  rupture:Object.freeze({label:"СЛОМ",name:"Крик разрушения",color:"#bc9b72",radius:116,wind:.30,cd:12,control:"Digit2",text:"Враги получают +16% урона 4 с; боссы +8% 3 с."}),
  rage:Object.freeze({label:"ЯРОСТЬ",name:"Крик ярости",color:"#ca745e",radius:104,wind:.23,cd:9,control:"Digit3",text:"1,35× урона и отталкивание обычных врагов. Боссы не отбрасываются."}),
  apocalypse:Object.freeze({label:"РЁВ",name:"Апокалиптический рёв",color:"#e5c084",radius:175,wind:.65,cd:0,control:"KeyQ",text:"Ульта за 100 убийств: ударная волна 5,2×, обычные враги отлетают."})
 });
 const bitmap=typeof Image!=="undefined"?new Image():null;
 if(bitmap){bitmap.decoding="async";bitmap.src="assets/herald/shockwaves.webp";}
 const bitmapReady=()=>!!(bitmap?.complete&&bitmap.naturalWidth===1024&&bitmap.naturalHeight===180);
 const playerState=a=>a.heraldShouts||(a.heraldShouts={ready:{},cast:null,fx:null,sharedUntil:0});
 const owner=a=>typeof a.ownerId==="string"?a.ownerId:"solo";
 const enabled=(a,id=hero)=>!!a&&id===9;
 const vulnerable=e=>e&&!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);
 const visible=(a,e)=>!LocationGeometry.firstBlock(map,a.x,a.y,e.x-a.x,e.y-a.y,0);
 const unit=(dx,dy)=>{const n=Math.hypot(dx,dy);return n>.001?[dx/n,dy/n]:[1,0];};
 const protectedControl=e=>e.big||e.morbiusBoss||e.trialJudge||e.miniBoss||e.finalGuardian||e.storyConsequence;
 const canControl=e=>!protectedControl(e)&&time>=(e.heraldControlUntil||0);
 function targets(a,r){return enemies.filter(e=>vulnerable(e)&&Math.hypot(e.x-a.x,e.y-a.y)<=r&&visible(a,e));}
 function shove(e,a,d){if(!canControl(e))return false;const [dx,dy]=unit(e.x-a.x,e.y-a.y);LocationGeometry.move(map,e,dx*d,dy*d,11);e.heraldControlUntil=time+3.0;return true;}
 function resolve(kind,a,origin,damage,ownerId,ultimate=false){
  const q=specs[kind];
  for(const e of targets(origin,q.radius)){
   if(kind==="terror"){
    if(!canControl(e))continue;e.heraldFearUntil=time+1.3;e.heraldControlUntil=time+4;e.heraldFearX=origin.x;e.heraldFearY=origin.y;
    // Do not cancel committed lunges or projectiles, and never stun-lock bosses.
   }else if(kind==="rupture"){
    const until=time+(protectedControl(e)?3:4);
    e.heraldRuptureUntil=Math.max(e.heraldRuptureUntil||0,until);
    e.heraldRuptureFactor=protectedControl(e)?1.08:1.16; // global cap, no stacking
   }else{
    hit(e,damage*(kind==="rage"?1.35:5.2)*(protectedControl(e)?kind==="rage"?.72:.78:1),"chapaEcho",{analyticsKind:"herald:"+kind,ownerId,ultimate,ultimateKind:ultimate?"chapaRoar":undefined});
    if(!e.dead)shove(e,origin,kind==="rage"?39:65);
   }
  }
  const s=playerState(a);s.fx={kind,x:origin.x,y:origin.y,born:time,ends:time+(ultimate?1.1:.65),radius:q.radius};
  GameEvents.emit("herald:release",{ownerId,kind,hero:9,x:origin.x,y:origin.y,radius:q.radius,ultimate});
 }
 function request(kind,a=p,id=hero){
  const q=specs[kind];
  if(a!==p||id!==hero||!enabled(a,id)||state!=="play"||!q||kind==="apocalypse"||a.ultimateState)return false;
  const s=playerState(a);if(s.cast||time<s.sharedUntil||time<(s.ready[kind]||0))return false;
  s.cast={kind,ownerId:owner(a),x:a.x,y:a.y,at:time,end:time+q.wind,damage:a.damage};
  s.ready[kind]=time+q.cd;s.sharedUntil=time+2.25;
  GameEvents.emit("herald:windup",{ownerId:s.cast.ownerId,kind,hero:id,x:a.x,y:a.y,radius:q.radius});
  GameEvents.emit("player:shoot",{x:a.x,y:a.y,angle:Math.atan2(a.dy||0,a.dx||1)});
  return true;
 }
 function tick(a=p,id=hero){
  if(a!==p||id!==hero||!enabled(a,id)||state!=="play")return;
  const s=a.heraldShouts;if(!s)return;
  if(s.fx&&time>=s.fx.ends)s.fx=null;
  if(!s.cast||time<s.cast.end)return;
  const v=s.cast;s.cast=null;
  // The committed sound originates at the current character position; preview
  // follows the same origin. Owner & damage locked at request.
  if(a.hp>0)resolve(v.kind,a,a,v.damage,v.ownerId);
 }
 function updateUltimate(u){
  const q=specs.apocalypse;
  if(!u||u.hero!==9||u.kind!=="chapaRoar"||u.serial>0||time<u.started+q.wind||time>=u.ends)return;
  u.serial=1;resolve("apocalypse",p,p,u.damage,u.owner,true);ultimateCue(u,"roar");
  ultimatePulse(u,p.x,p.y,q.radius,"chapaEcho");
 }
 function fear(e){return !protectedControl(e)&&time<(e.heraldFearUntil||0)&&!(e.nightDash>0||e.pursuitDash>0||e.caveDash>0);}
 function flee(e,dt){
  if(!fear(e))return false;
  const [dx,dy]=unit(e.x-e.heraldFearX,e.y-e.heraldFearY);
  e.x+=dx*e.speed*dt;e.y+=dy*e.speed*dt;return true;
 }
 function incoming(e){return e&&time<(e.heraldRuptureUntil||0)?Math.min(protectedControl(e)?1.08:1.16,Math.max(1,e.heraldRuptureFactor||1)):1;}
 function visualState(a=p,id=hero){
  if(!enabled(a,id))return null;const s=a.heraldShouts,u=a.ultimateState;
  if(u?.kind==="chapaRoar"&&!u.serial&&time<u.started+specs.apocalypse.wind)return {kind:"apocalypse",x:a.x,y:a.y,at:u.started,end:u.started+specs.apocalypse.wind,wind:true};
  if(s?.cast)return {...s.cast,x:a.x,y:a.y,wind:true};
  return s?.fx||null;
 }
 function draw(){
  const v=visualState();if(!v)return;const q=specs[v.kind],x=X(v.x),y=Y(v.y),r=q.radius,wind=!!v.wind,progress=clamp(wind?(time-v.at)/(v.end-v.at):(time-v.born)/(v.ends-v.born),0,1);
  c.save();c.globalAlpha=wind?.58:.9*(1-progress);
  // Exact gameplay reach is a muted floor boundary, visually separate from
  // the expanding body of the shockwave. No gradients or RNG per frame.
  const ellipse=(rx,ry,col,w,yy=y)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,yy,rx,ry,0,0,Math.PI*2);c.stroke();};
  if(wind){ellipse(r,r*.72,q.color,1.2);ellipse(r*(.22+.78*progress),r*.72*(.22+.78*progress),"#d9c8b1",1);c.restore();return;}
  const wave=r*(.72+.28*progress),n=v.kind==="apocalypse"?4:v.kind==="rage"?3:2;
  if(bitmapReady()){
   // One packed true-alpha painted shockwave, expanding to the exact radius.
   const i=["terror","rupture","rage","apocalypse"].indexOf(v.kind);c.globalAlpha=Math.min(.91,(1-progress)*1.32);
   c.imageSmoothingEnabled=true;c.drawImage(bitmap,i*256,0,256,180,x-wave,y-wave*.72,wave*2,wave*1.44);
   c.globalAlpha=(1-progress)*.40;ellipse(r,r*.72,q.color,1.3);c.restore();return;
  }
  for(let i=0;i<n;i++){const rr=Math.max(4,wave-i*9),yy=y-6-i*2;c.globalAlpha=(1-progress)*(.7-i*.10);ellipse(rr,rr*.72,"#211a19",7,yy+3);ellipse(rr,rr*.72,q.color,4-i*.5,yy);ellipse(rr,rr*.72,"#eee0c6",.9,yy-2);}
  c.globalAlpha=(1-progress)*.65;c.strokeStyle=q.color;c.lineWidth=1.6;
  for(let i=0;i<(v.kind==="apocalypse"?18:10);i++){
   const a=i*Math.PI*2/(v.kind==="apocalypse"?18:10)+progress*.28,rr=wave*(.75+(i%3)*.10);
   c.beginPath();c.moveTo(x+Math.cos(a)*rr*.68,y+Math.sin(a)*rr*.49);c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.72-10*(1-progress));c.stroke();
  }
  c.restore();
 }
 function drawMark(e,x,y){
  if(!fear(e)&&incoming(e)===1)return;
  c.save();c.globalAlpha=.72;c.strokeStyle=fear(e)?"#aeb4bc":"#bd976b";c.lineWidth=1.4;
  if(fear(e)){for(let j of [-1,1]){c.beginPath();c.moveTo(x+j*7,y-29);c.lineTo(x+j*3,y-35);c.lineTo(x+j*7,y-39);c.stroke();}}
  else {c.beginPath();c.moveTo(x-7,y-28);c.lineTo(x-2,y-34);c.lineTo(x+2,y-28);c.lineTo(x+7,y-34);c.stroke();}
  c.restore();
 }
 const controls=["terror","rupture","rage"],size=50;
 let lastLayout="",buttons=[],uiShown=false,buttonBounds=[];
 function layout(settings,w,h){
  const l=MobileControls.layout(settings,w,h),side=settings.hand==="left"?.24:.76;
  // Fit three same-size touch targets into the preferred hand's free area.
  // Search with margins and real collision radii, including customized controls.
  const out=[],avoid=Object.values(l).slice();
  for(let j=0;j<3;j++){
   let best=null,score=Infinity,tx=w*side+(j-1)*60,ty=h*.54;
   for(let yy=72;yy<=h-32;yy+=8)for(let xx=32;xx<=w-32;xx+=8){
    if(avoid.some(v=>Math.hypot(v.x-xx,v.y-yy)<v.size/2+size/2+7))continue;
    const d=(xx-tx)**2+(yy-ty)**2+(yy<h*.34?1e5:0);
    if(d<score){score=d;best={x:xx,y:yy,size};}
   }
   if(!best)break;avoid.push(best);out.push(best);
  }
  return out;
 }
 function updateUI(){
  if(!buttons.length)return;const show=state==="play"&&hero===9&&!(window.MobileControls?.active?.());
  const parent=$("heraldControls");if(show!==uiShown){parent.classList.toggle("hidden",!show);uiShown=show;}
  if(!show)return;
  const cfg=MobileControls.getConfig(),safe=$("mobileSafe").getBoundingClientRect?.(),b=safe?.width>180&&safe?.height>180?safe:{left:0,top:0,width:innerWidth,height:innerHeight},tag=JSON.stringify([cfg,b.left,b.top,b.width,b.height]);
  if(tag!==lastLayout){lastLayout=tag;const l=layout(cfg,b.width,b.height);buttonBounds=l.map(k=>({...k,x:b.left+k.x,y:b.top+k.y}));buttons.forEach((v,i)=>{const k=l[i];v.classList.toggle("hidden",!k);if(k)Object.assign(v.style,{left:b.left+k.x+"px",top:b.top+k.y+"px"});});}
  const s=p.heraldShouts;
  buttons.forEach((el,i)=>{const k=controls[i],q=specs[k],cd=Math.max(0,(s?.sharedUntil||0)-time,(s?.ready?.[k]||0)-time),blocked=!!s?.cast||!!p.ultimateState||cd>0;
   const str=q.label+"\n"+(cd>0?Math.ceil(cd)+"с":blocked?"…":"ГОТОВ");if(el.textContent!==str)el.textContent=str;el.classList.toggle("herald-cd",blocked);el.setAttribute("aria-label",q.name+". "+q.text+(cd>0?" Перезарядка "+Math.ceil(cd)+" секунд":""));
  });
 }
 function arsenal(){if(hero!==9)return "";return '<div class="pause-build-section">БОЕВЫЕ КРИКИ · ГЛАШАТАЙ</div>'+controls.map(k=>{const q=specs[k];return '<div class="pause-build-card" style="border-color:'+q.color+'"><b>'+q.name+'</b><strong>'+q.cd+' с · '+q.control.slice(-1)+'</strong><small>'+q.text+'</small></div>';}).join("");}
 function init(){
  buttons=controls.map(k=>$("herald-"+k));
  buttons.forEach((el,i)=>{el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation?.();request(controls[i]);});el.onclick=e=>{if(e.detail===0)request(controls[i]);};});
  updateUI();
 }
 function keyboard(e){const kind=controls.find(k=>specs[k].control===e.code);if(!kind||hero!==9||state!=="play"||e.repeat)return false;e.preventDefault();request(kind);return true;}
 const blocksStick=(x,y,r)=>uiShown&&buttonBounds.some(t=>Math.hypot(x-t.x,y-t.y)<r+t.size/2+8);
 return Object.freeze({specs,request,tick,owner,arsenal,bitmapReady,blocksStick,updateUltimate,fear,flee,incoming,draw,drawMark,layout,updateUI,init,keyboard,visualState});
})();
window.HeraldShouts=HeraldShouts;
