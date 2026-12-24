// Story vignettes are local presentation only. All rewards, unlocks and
// gameplay remain authoritative in finish()/CampaignProgress before play().
const StoryPortraits=(()=>{
 const defs={
  keeper:{cloth:"#6a4635",mid:"#b88c57",skin:"#d0a17e",hair:"#544139",mark:"#ffd88a",shape:0},
  scribe:{cloth:"#344c58",mid:"#7296a5",skin:"#c3a78a",hair:"#e1ddc2",mark:"#bce5ec",shape:1},
  warden:{cloth:"#4d4349",mid:"#938687",skin:"#b39277",hair:"#3d2c24",mark:"#dbafa0",shape:2},
  child:{cloth:"#48533c",mid:"#82906d",skin:"#d6b28a",hair:"#765038",mark:"#d3e2aa",shape:3},
  echo:{cloth:"#3a3455",mid:"#8d7fbb",skin:"#c8bad0",hair:"#9b80be",mark:"#e9d5ff",shape:4},
  king:{cloth:"#4c3a35",mid:"#9b8353",skin:"#b9ae9c",hair:"#d1c9b0",mark:"#edd398",shape:5},
  regent:{cloth:"#3e293c",mid:"#8f5b78",skin:"#aa8795",hair:"#38263f",mark:"#ef9ba5",shape:6}
 },atlas=new Map();
 function sprite(key){
  if(key==="keeper"){const real=window.StoryKeeperArt?.portrait();if(real)return real;}
  if(atlas.has(key))return atlas.get(key);
  const d=defs[key];if(!d)return null;const v=document.createElement("canvas");v.width=v.height=48;const g=v.getContext("2d");
  const P=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  function shape(pts,col){g.fillStyle=col;g.beginPath();g.moveTo(...pts[0]);for(const pt of pts.slice(1))g.lineTo(...pt);g.closePath();g.fill();}
  const ink="#12111a";g.imageSmoothingEnabled=false;
  shape([[7,47],[10,32],[17,27],[31,27],[38,32],[41,47]],ink);
  shape([[10,47],[13,33],[20,29],[28,29],[35,33],[38,47]],d.cloth);
  shape([[14,33],[20,30],[22,40],[18,47],[11,47]],d.mid);
  shape([[33,33],[28,30],[26,40],[30,47],[37,47]],d.mid);
  P(16,12,16,19,ink);P(18,14,12,16,d.skin);P(19,15,4,13,"#fff2dc44");P(21,27,6,3,d.skin);
  P(20,19,3,2,ink);P(26,19,3,2,ink);P(21,19,1,1,d.mark);P(27,19,1,1,d.mark);P(23,24,3,1,"#64494c");
  if(d.shape===0||d.shape===1||d.shape===4||d.shape===6){
   shape([[13,27],[13,13],[18,6],[24,3],[30,6],[35,13],[35,27],[31,30],[30,15],[24,10],[18,15],[17,30]],ink);
   shape([[15,26],[15,13],[24,5],[33,13],[33,26],[31,28],[30,14],[24,9],[18,14],[17,28]],d.cloth);
   P(22,7,4,2,d.mid);P(15,13,2,8,d.mid);P(31,13,2,8,d.mid);
  }else if(d.shape===2){P(13,11,22,10,ink);P(15,9,18,8,d.mid);P(13,17,5,11,d.cloth);P(30,17,5,11,d.cloth);P(20,11,8,2,d.mark);P(21,26,6,3,d.hair);}
  else if(d.shape===3){shape([[15,12],[18,6],[31,8],[34,14],[31,20],[28,13],[19,15],[17,23],[14,20]],d.hair);P(14,22,3,11,d.hair);P(31,22,3,11,d.hair);}
  else {P(15,10,18,7,d.hair);P(17,26,14,5,d.hair);shape([[13,11],[13,3],[18,7],[24,1],[29,7],[35,3],[35,11]],d.mid);P(14,10,20,2,d.mark);P(23,4,2,4,"#fff0bd");}
  if(d.shape===0){P(20,38,8,8,ink);P(23,35,3,5,d.mark);P(22,38,5,4,d.mark);}
  if(d.shape===1){P(17,35,14,10,ink);P(18,36,6,8,"#a99673");P(25,36,5,8,"#d4c2a1");P(24,36,1,9,d.hair);}
  if(d.shape===2){P(12,33,8,3,d.mark);P(28,33,8,3,d.mark);P(22,39,4,8,ink);}
  if(d.shape===3){P(21,33,6,6,d.mark);P(23,34,2,4,d.cloth);}
  if(d.shape===4){P(16,22,16,6,"#a68bcb8c");P(22,8,4,2,d.mark);P(22,35,4,10,d.mark);}
  if(d.shape===5){P(11,35,26,3,d.mark);P(21,36,6,8,d.mid);P(23,37,2,3,d.mark);}
  if(d.shape===6){P(17,17,14,8,ink);P(20,20,2,1,d.mark);P(26,20,2,1,d.mark);P(22,36,4,7,d.mark);}
  atlas.set(key,v);return v;
 }
 function markup(key,id=hero){
  const voice=CampaignStory.voices[key];let art="";
  if(key==="hero")art=MenuIcons.hero(id);
  else {const v=sprite(key),url=(key==="keeper"?window.StoryKeeperArt?.portraitURL():"")||v?.toDataURL?.("image/png");art=url?'<img src="'+url+'" alt="" aria-hidden="true" draggable="false">':'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="'+(defs[key]?.cloth||"#34313d")+'" d="M5 48V33L17 25V12L24 5L31 12V25L43 33V48Z"/><path fill="'+(defs[key]?.skin||"#c4a78b")+'" d="M18 14H30V27H18Z"/><path fill="#130f18" d="M19 18H22V20H19ZM26 18H29V20H26Z"/></svg>';}
  return '<span class="gc-portrait" data-speaker-icon="'+key+'" aria-hidden="true">'+art+'<span class="gc-name-sigil">'+(voice?.sign||"†")+'</span></span>';
 }
 return Object.freeze({sprite,markup});
})();
const GuardianCinematic=(()=>{
 const THEMES=[
  {name:"Печать королевской казны",symbol:"❧",color:"#95c990",bg:"#192926",soil:"#333b2d",prop:"#4c6542",read:"«Бессмертие оплачено королевской казной»",gate:"Пещера",form:0},
  {name:"Печать глубин",symbol:"◆",color:"#b9b0e1",bg:"#222330",soil:"#323543",prop:"#586078",read:"«Вернуть живых, взамен удержать мёртвых»",gate:"Кровавая деревня",form:1},
  {name:"Печать колокола",symbol:"♰",color:"#d88785",bg:"#302128",soil:"#442b30",prop:"#6d4340",read:"«Колокол зовёт не к покою, а к трону»",gate:"Мёртвые топи",form:2},
  {name:"Печать забытых имён",symbol:"◈",color:"#a4c286",bg:"#202d2a",soil:"#384638",prop:"#687b4a",read:"«С каждой смертью память уходит в крепость»",gate:"Пепельная крепость",form:3},
  {name:"Печать углей",symbol:"⚑",color:"#ecad71",bg:"#352723",soil:"#45352f",prop:"#895a3f",read:"«Регент изменил слова после подписи»",gate:"Собор Безмолвия",form:4},
  {name:"Печать безмолвия",symbol:"✧",color:"#c8b6e4",bg:"#28243b",soil:"#3d3650",prop:"#74718b",read:"«Возвращённые добровольно несут огонь»",gate:"Некрополь королей",form:5},
  {name:"Печать королей",symbol:"♛",color:"#d6bc8a",bg:"#2d2927",soil:"#3b3730",prop:"#8c8062",read:"«В троне заключён последний узел обета»",gate:"Трон Бездны",form:6},
  {name:"Последняя печать",symbol:"◎",color:"#cf9ae2",bg:"#29233a",soil:"#342c47",prop:"#785a8e",read:"«Ответ остаётся за тем, кого возвращал огонь»",gate:null,form:7}
 ].map(Object.freeze);
 const DURATION=8.6,STORY_DURATION=3.7,WV=220,HV=300;
 let conversation=null;
 let active=null,shown=new WeakSet(),seenScenes=new Set(),lastInlineKey="",inlineT=0;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,u)=>a+(b-a)*u,smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const root=()=>$("guardianCinematic");
 function G(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function shape(g,pts,color){g.fillStyle=color;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill();}
 function stroke(g,pts,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke();}
 function glow(g,x,y,r,col,a=.4){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col+"00");g.save();g.globalAlpha=a;g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}
 function background(g,d,w,h,t){
  g.imageSmoothingEnabled=false;const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#080a12");sky.addColorStop(.52,d.bg);sky.addColorStop(1,"#0d1016");g.fillStyle=sky;g.fillRect(0,0,w,h);
  const base=h*.62;
  // Eight hand-built location silhouettes: roots, crystals, village roofs,
  // reeds, ramparts, cathedral lancets, crypt columns and abyss shards.
  g.save();g.globalAlpha=.5;
  for(let i=0;i<9;i++){
   const x=i*w/8-.02*w,y=base-16-(i*11%21),s=(i%2?.8:1);
   if(d.form===0){stroke(g,[[x,y],[x+5,y-53*s],[x-8,y-76*s]],d.prop,5);stroke(g,[[x+2,y-35],[x-15,y-52],[x-23,y-60]],d.prop,3);stroke(g,[[x+3,y-48],[x+17,y-69],[x+23,y-73]],d.prop,3);}
   else if(d.form===1)shape(g,[[x-11,y],[x-6,y-30*s],[x+3,y-54*s],[x+10,y-19],[x+12,y]],d.prop);
   else if(d.form===2){G(g,x-13,y-25,26,31,d.prop);shape(g,[[x-16,y-25],[x,y-45*s],[x+17,y-25]],d.soil);G(g,x-3,y-15,6,8,d.color);}
   else if(d.form===3){for(let j=0;j<4;j++)stroke(g,[[x+j*4,y],[x+j*5-3,y-15-j*6],[x+j*3+1,y-26-j*3]],d.prop,2);G(g,x-8,y+5,23,2,d.color+"66");}
   else if(d.form===4){G(g,x-15,y-39*s,30,45,d.prop);G(g,x-15,y-45*s,8,12,d.prop);G(g,x+6,y-45*s,8,12,d.prop);G(g,x-2,y-23,4,10,"#21191d");}
   else if(d.form===5){G(g,x-14,y-50*s,28,58,d.prop);shape(g,[[x-12,y-27],[x,y-54*s],[x+12,y-27]],d.prop);shape(g,[[x-6,y-8],[x-6,y-28],[x,y-36],[x+6,y-28],[x+6,y-8]],d.bg);stroke(g,[[x,y-35],[x,y-8]],d.color+"88");}
   else if(d.form===6){G(g,x-8,y-42*s,16,49,d.prop);G(g,x-12,y-44*s,24,6,d.prop);G(g,x-10,y+5,20,4,d.prop);G(g,x-2,y-30,4,22,d.soil);}
   else shape(g,[[x-11,y+2],[x-8,y-29],[x,y-55*s],[x+7,y-31],[x+11,y]],d.prop);
  }
  g.restore();shape(g,[[0,base+6],[w*.3,base-3],[w*.7,base+3],[w,base],[w,h],[0,h]],d.soil);
  for(let i=0;i<46;i++){const xx=(i*67%w),yy=base+((i*37)%(Math.max(1,Math.floor(h-base))));G(g,xx,yy,3+i%6,1,i%4===0?d.color+"45":"#11172177");}
  g.save();g.globalAlpha=.18;g.fillStyle=d.color;g.beginPath();g.ellipse(w*.5,base+8,w*.36,h*.125,0,0,Math.PI*2);g.fill();g.restore();
  g.strokeStyle=d.color+"70";g.lineWidth=1;g.beginPath();g.ellipse(w*.5,base+5,w*.30,h*.10,0,0,Math.PI*2);g.stroke();
  for(let i=0;i<25;i++){const px=(i*41+Math.sin(t*.8+i)*7+w)%w,py=((i*67-t*(3+i%4))%h+h)%h;G(g,px,py,i%5===0?2:1,1,d.color+(i%3===0?"70":"28"));}
 }
 function captureGuardian(e){
  if(!e)return null;
  const late=typeof NightVisuals!=="undefined"&&NightVisuals.guardianTypes[e.guardianId];
  if(late)return NightVisuals.sprite(late,0,0,0,e.phase||3);
  const out=document.createElement("canvas");out.width=out.height=144;const g=out.getContext("2d");
  // Early guardians use vector/pixel model functions locked to the original
  // game context. Capture that exact model once without mutating actor state.
  const backup=document.createElement("canvas");backup.width=canvas.width;backup.height=canvas.height;backup.getContext("2d").drawImage(canvas,0,0);
  const w=Math.min(W,H,144),scale=w/144,ox=Math.floor((W-w)*.5),oy=Math.floor((H-w)*.5);
  const savedLights=lights.splice(0,lights.length).map(x=>({...x}));
  c.save();
  try{c.clearRect(0,0,W,H);c.translate(ox,oy);c.scale(scale,scale);c.globalAlpha=1;
   drawFinalGuardian({...e,dead:false,hit:0,warn:0,specialActive:0,attackAnim:0,phase:e.phase||3},72,125);
   g.drawImage(canvas,ox,oy,w,w,0,0,144,144);
   if(g.getImageData&&g.putImageData)g.putImageData(g.getImageData(0,0,144,144),0,0);
  }finally{c.restore();c.clearRect(0,0,W,H);c.drawImage(backup,0,0);lights.length=0;lights.push(...savedLights);}
  return out;
 }
 function drawHero(g,id,x,y,scale,frame=0,dir=1,stage=-1,lean=0){
  const spr=GraphicsPacks.heroSprite(id,dir,frame,stage);
  g.save();
  // A physical, living hero never inherits the fading opacity of a nearby
  // spectral NPC, ember, guardian collapse or background layer.
  g.globalAlpha=1;g.globalCompositeOperation="source-over";
  g.fillStyle="#0a0c12a0";g.beginPath();g.ellipse(x,y-1,12*scale,3.5*scale,0,0,Math.PI*2);g.fill();
  g.translate(x,y);g.rotate(lean);
  if(spr){g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(spr,-20*scale,-37*scale,40*scale,40*scale);}
  g.restore();
 }
 function seal(g,d,x,y,r,t){
  glow(g,x,y,r*3.1,d.color,.55);
  g.save();g.translate(x,y);g.rotate(Math.sin(t*.9)*.13);g.lineWidth=1;
  g.fillStyle="#4a3831";g.strokeStyle="#14121b";g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.stroke();
  g.strokeStyle="#cbad75";g.lineWidth=Math.max(1,r*.14);g.beginPath();g.arc(0,0,r*.85,0,Math.PI*2);g.stroke();
  for(let i=0;i<8;i++){const a=i*Math.PI/4+d.form*.15;stroke(g,[[Math.cos(a)*r*.60,Math.sin(a)*r*.60],[Math.cos(a)*r*.80,Math.sin(a)*r*.80]],d.color,Math.max(1,r*.10));}
  g.fillStyle="#241c27";g.beginPath();g.arc(0,0,r*.59,0,Math.PI*2);g.fill();
  g.textAlign="center";g.textBaseline="middle";g.font="bold "+Math.round(r*.94)+"px Georgia";g.fillStyle=d.color;g.fillText(d.symbol,0,0);g.restore();
 }
 function paintSeal(g,q,t,w,h){
  const d=q.theme,base=h*.63,bx=w*.55,by=base;
  background(g,d,w,h,t);
  const collapse=smooth(t/1.7),burst=smooth((t-.75)/1.5),walk=smooth((t-1.6)/1.85),take=smooth((t-3.1)/.9),read=smooth((t-4)/.9);
  // Collapse the exact guardian silhouette; coloured fragments split from body.
  if(t<2.1&&q.sprite){g.save();g.translate(bx,by);g.rotate(collapse*.72);g.globalAlpha=1-collapse;g.scale(1+collapse*.22,Math.max(.09,1-collapse*.75));g.drawImage(q.sprite,-65,-118,130,130);g.restore();}
  if(t<3.1)for(let i=0;i<40;i++){const a=i*2.39,rad=(18+(i*9%35))*burst,px=bx+Math.cos(a)*rad,py=by-44+(Math.sin(a)*rad*.7)-burst*(8+i%8);g.save();g.globalAlpha=(1-smooth((t-1.55)/1.45))*.85;G(g,px,py,2+i%4,1+i%3,i%4?d.prop:d.color);g.restore();}
  // Real hero model walks, kneels forward to pick up the seal and lifts it to read.
  const hx=lerp(w*.20,bx-20,walk),kneel=Math.sin(take*Math.PI)*.24;
  drawHero(g,q.hero,hx,by,1.05,walk<1&&walk>0?Math.floor(t*8)%6:0,1,-1,kneel);
  if(t>=.85){const sy=lerp(by-10,by-27,take),sx=lerp(bx,hx+9,take),r=lerp(6,11,read);seal(g,d,sx,sy,r,t);if(take<1)glow(g,bx,by-7,18,d.color,.22);}
  if(read>0){g.save();g.globalAlpha=read;seal(g,d,w*.50,h*.36,17+read*5,t);g.restore();}
  // The actual next land is previewed before the route opens. A short
  // fade connects both scenes; this is presentation, not a second unlock.
  if(t>6.12&&d.gate){
   if(t<6.55)G(g,0,0,w,h,"rgba(4,5,10,"+smooth((t-6.12)/.43)+")");
   else {
    const next=THEMES[q.map+1],u=smooth((t-6.55)/.6),gateX=w*.56,gateY=base;
    background(g,next,w,h,t);glow(g,gateX,gateY-38,56,next.color,.42);
    shape(g,[[gateX-21,gateY],[gateX-21,gateY-57],[gateX-12,gateY-72],[gateX+12,gateY-72],[gateX+21,gateY-57],[gateX+21,gateY]],"#14131c");
    stroke(g,[[gateX-22,gateY],[gateX-22,gateY-57],[gateX-12,gateY-72],[gateX+12,gateY-72],[gateX+22,gateY-57],[gateX+22,gateY]],next.color,3);
    for(let i=0;i<5;i++){const y=gateY-12-i*12;G(g,gateX-17,y,34,2,next.color+"45");}
    drawHero(g,q.hero,lerp(w*.28,gateX-18,smooth((t-6.6)/1.8)),base,1.05,Math.floor(t*8)%6,1);
    G(g,0,0,w,h,"rgba(4,5,10,"+(1-u)+")");
   }
  }
 }
 function paintStory(g,q,t,w,h){
  const d=q.theme,base=h*.65,heroX=w*.26+smooth(t/1.5)*w*.19,speaker=q.speaker;
  background(g,d,w,h,t);
  if(q.kind==="death"){const rise=smooth((t-.4)/1.8);drawHero(g,q.hero,w*.43,base,1.25,0,0,-1,-1.3*(1-rise));glow(g,w*.56,base-9,24,"#eab16d",.6);for(let i=0;i<4;i++){const x=w*.56+(i-1.5)*4,hh=8+Math.sin(t*7+i)*3;shape(g,[[x-4,base],[x,base-hh],[x+4,base]],i%2?"#f4cb86":"#a95d39");}}
  else drawHero(g,q.hero,heroX,base,1.15,t<1.6?Math.floor(t*8)%6:0,1);
  const realKeeper=speaker==="keeper"&&window.StoryKeeperArt?.drawActor(g,w*.71,base,t,true,63);
  const npc=realKeeper?null:StoryPortraits.sprite(speaker);
  if(npc){const x=w*.71,bob=Math.sin(t*2)*1.3;g.save();g.globalAlpha=.9;g.drawImage(npc,x-24,base-54+bob,48,54);g.restore();glow(g,x,base-28,35,d.color,.18);}
  if(q.kind==="ending"){const u=smooth((t-.4)/2.3);seal(g,d,w*.53,h*.36,8+u*12,t);for(let i=0;i<12;i++){const a=i*Math.PI/6;stroke(g,[[w*.53+Math.cos(a)*22,h*.36+Math.sin(a)*22],[w*.53+Math.cos(a)*(26+u*17),h*.36+Math.sin(a)*(26+u*17)]],d.color+"80");}}
 }
 // The same native stage follows every authored line, independent of the
 // live world. Actors stand physically on the scene; camera movement is
 // time-based and never advances the campaign or any battle clock.
 function dialogue(scene,speaker,index,text,id){
  const keep=conversation?.id===scene.id,cast=[...new Set(scene.lines.map(v=>v[0]).filter(v=>v!=="hero"))];
  if(!keep)conversation={id:scene.id,kind:scene.kind,map:scene.map??0,theme:THEMES[scene.map??0]||THEMES[0],hero:id,cast,start:null,clock:null,cam:180,zoom:1,fromCam:180,fromZoom:1};
  const q=conversation;
  q.speaker=speaker;q.index=index;q.text=text;q.lineStart=null;q.fromCam=q.cam;q.fromZoom=q.zoom;q.target=speaker==="hero"?113:247+(cast.indexOf(speaker)-(.5*(cast.length-1)))*57;
  q.targetZoom=1.66;
  if(!active)updateDialogue(performance.now());
 }
 function endDialogue(){
  if(!conversation)return;conversation=null;
  if(typeof canvas!=="undefined"){canvas.classList.remove("story-game-return");void canvas.offsetWidth;canvas.classList.add("story-game-return");}
 }
 function npcActor(g,key,x,y,t,talking,d){
  if(key==="keeper"&&window.StoryKeeperArt?.drawActor(g,x,y,t,talking,67))return;
  const pic=StoryPortraits.sprite(key);if(!pic)return;
  const spectral=["echo","king","regent","child"].includes(key),col=CampaignStory.voices[key]?.color||d.color;
  const bob=spectral?Math.sin(t*2.7+x*.07)*3:Math.sin(t*2+x*.05)*.5;
  g.save();g.globalAlpha=spectral?.83:1;
  g.fillStyle="#03050ba0";g.beginPath();g.ellipse(x,y+3,14,4,0,0,Math.PI*2);g.fill();
  g.translate(x,y+bob);
  if(spectral)glow(g,0,-29,37,col,talking?.38:.19);
  shape(g,[[-11,-22],[-13,-2],[-7,1],[0,-3],[7,1],[13,-2],[11,-22]],"#171a23");
  shape(g,[[-10,-21],[-11,-4],[-5,0],[0,-5],[5,0],[11,-4],[10,-21]],col+"55");
  for(let i=0;i<3;i++)stroke(g,[[-8+i*7,-19],[-9+i*8,-5]],col+"65");
  if(!spectral){G(g,-9,-3,7,5,"#251e20");G(g,2,-3,7,5,"#251e20");}
  g.drawImage(pic,-25,-57,50,45);
  if(talking){const a=Math.sin(t*5)*3;stroke(g,[[-10,-26],[-16,-16-a],[-20,-22-a]],col,2);G(g,-21,-24-a,3,3,col);}
  if(spectral)for(let i=0;i<7;i++){const py=-6-((t*8+i*7)%34);G(g,Math.sin(i*9+t)*17,py,1,2,col+"80");}
  g.restore();
 }
 function paintConversation(g,q,w,h,t,u){
  // The dialog owns its own scene canvas; reset compositing at the start of
  // each frame, retaining local spectral/fade alphas inside their save().
  g.globalAlpha=1;g.globalCompositeOperation="source-over";
  const d=q.theme,base=h*.39,focus=q.cam,zoom=q.zoom*Math.max(1,Math.sqrt(w/h));
  const realCamp=q.map===0&&q.cast.includes("keeper")&&(q.kind==="arrival"||q.kind==="death")&&window.StoryKeeperArt?.campReady();
  if(realCamp){g.fillStyle="#111313";g.fillRect(0,0,w,h);}else background(g,d,w,h,t);
  // Widen the stage beyond the camera viewport to keep edges filled while
  // panning. A separate foreground plane gives the tracking shot parallax.
  g.save();g.translate(w*.5,base);g.scale(zoom,zoom);g.translate(-focus,-base);
  if(realCamp){window.StoryKeeperArt.drawCamp(g,base);glow(g,174,base-12,31,"#eab16d",.12+.025*Math.sin(t*8));}
  else{
  const stageW=540;g.save();g.translate(-90,base-h*.62);background(g,d,stageW,h,t);g.restore();
  // Tall location-specific silhouettes frame the actors, plus a weathered
  // floor plane instead of the flat circular guardian arena.
  g.save();g.globalAlpha=.48;
  for(let i=0;i<7;i++){
   const x=-70+i*81,top=base-155-(i*13%36);
   if(d.form===0){stroke(g,[[x-9,base],[x+5,base-56],[x-4,top]],"#090e16",11);stroke(g,[[x+2,base-87],[x-30,base-122],[x-48,top+10]],d.prop,4);stroke(g,[[x,base-102],[x+27,base-137],[x+40,top]],d.prop,4);}
   else if(d.form===1){shape(g,[[x-24,base-5],[x-32,base-58],[x-5,top],[x+13,base-105],[x+23,base]],d.prop);stroke(g,[[x-22,base-21],[x-4,top+9],[x+3,base-87]],d.color+"55",2);}
   else if(d.form===2){G(g,x-21,base-94,42,90,d.soil);shape(g,[[x-27,base-93],[x+1,top+23],[x+28,base-93]],"#17101b");G(g,x-9,base-68,7,17,d.color+"55");G(g,x+5,base-68,7,17,d.color+"55");}
   else if(d.form===3){for(let j=0;j<5;j++)stroke(g,[[x+j*5,base],[x+j*5+Math.sin(j)*10,base-85-j*8],[x+j*5+9,top+22]],d.prop,3);}
   else if(d.form===4||d.form===6){G(g,x-10,top,20,base-top,d.prop);G(g,x-15,top,30,8,d.soil);G(g,x-15,base-8,30,8,d.soil);for(let j=1;j<5;j++)G(g,x-10,top+j*25,20,1,"#0e1016");}
   else if(d.form===5){G(g,x-14,top+18,28,base-top-18,d.prop);shape(g,[[x-11,base-44],[x-11,top+42],[x,top+17],[x+11,top+42],[x+11,base-44]],"#10111d");stroke(g,[[x,top+25],[x,base-47]],d.color+"75",2);}
   else {shape(g,[[x-22,base-8],[x-29,base-90],[x-3,top],[x+16,base-99],[x+23,base]],d.prop);stroke(g,[[x-12,base-10],[x-3,top+15],[x+4,base-86]],d.color+"66",1);}
  }
  g.restore();
  for(let j=0;j<22;j++){const x=-100+(j*57%560),y=base+5+j%5*7;stroke(g,[[x,y],[x+8,y+1],[x+13,y+4]],"#0c101b80",1);}
  glow(g,180,base-34,87,d.color,.12);
  }
  const hx=113,rise=q.kind==="death"?smooth(t/1.3):1;
  if(!realCamp&&(q.kind==="death"||q.kind==="arrival"&&q.map===0)){
   const fx=174,fy=base;glow(g,fx,fy-13,44,"#eab16d",.65);
   for(let j=0;j<5;j++){const a=j*7+t*4,xx=fx+(j-2)*4,hh=12+Math.sin(a)*5;shape(g,[[xx-5,fy],[xx-2,fy-hh*.5],[xx,fy-hh],[xx+4,fy]],j%2?"#f4cb86":"#a95d39");}
  }else if(q.kind==="clear"||q.kind==="ending"){
   seal(g,d,180,base-10,9,t);
  }
  if(q.cast.includes("keeper")&&window.StoryKeeperArt?.actor(false))g.imageSmoothingEnabled=true;
  // Talking is not locomotion. Both participants have a fixed stage
  // position, so keep the hero's actual standing sprite and planted feet.
  // The death vignette still keeps its original intentional rise.
  drawHero(g,q.hero,hx,base,1.44,0,1,-1,(1-rise)*-1.24);
  q.cast.forEach((key,i)=>npcActor(g,key,247+(i-(q.cast.length-1)*.5)*57,base,t,q.speaker===key,d));
  g.restore();
  // Edge foliage / floating ash is in screen space, slower than the camera.
  for(let i=0;i<19;i++){const x=((i*43-focus*.28+t*3)%w+w)%w,y=(i*67%Math.max(1,Math.floor(h)));G(g,x,y,1+i%2,1,d.color+"32");}
  if(q.index===0&&t<.25)G(g,0,0,w,h,"rgba(4,5,9,"+(.3*(1-u*4))+")");
 }
 function updateDialogue(now){
  const q=conversation;if(!q||active)return false;
  const cv=$("storySceneCanvas");if(!cv)return false;
  if(q.start===null)q.start=now;if(q.lineStart===null)q.lineStart=now;
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const t=Math.max(0,(now-q.start)/1000),age=Math.max(0,(now-q.lineStart)/1000),u=reduced?1:smooth(age/.85);
  q.cam=lerp(q.fromCam,q.target,u);q.zoom=lerp(q.fromZoom,q.targetZoom,u);
  const aspect=Math.max(.35,Math.min(3,W/Math.max(1,H))),w=Math.round(360*Math.max(1,aspect)),h=Math.round(360/Math.min(1,aspect));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  if(cv.style)cv.style.imageRendering=q.cast.includes("keeper")&&window.StoryKeeperArt?.actor(false)?"auto":"pixelated";
  paintConversation(cv.getContext("2d"),q,w,h,reduced?2:t,u);
  const el=$("storyTyped"),n=reduced?q.text.length:Math.min(q.text.length,Math.max(1,Math.floor(age*58)));
  if(el&&el.textContent!==q.text.slice(0,n))el.textContent=q.text.slice(0,n);
  return true;
 }
 function show(q){
  if(active)return false;const el=root();if(!el)return false;
  active=q;el.style.setProperty?.("--scene-color",q.theme.color);el.classList.remove("hidden");el.setAttribute?.("aria-hidden","false");$("menu").setAttribute?.("inert","");
  $("gcTitle").textContent=q.title;$("gcKicker").textContent=q.kind==="seal"?"ПОБЕДА НАД ХРАНИТЕЛЕМ":q.kind==="death"?"ЛЕТОПИСЬ · ВОЗВРАЩЕНИЕ":"ЛЕТОПИСЬ · СЦЕНА";
  $("gcCaptionTitle").textContent=q.kind==="seal"?"Хранитель повержен":CampaignStory.voices[q.speaker]?.name||"Проклятый";$("gcCaptionText").textContent=q.kind==="seal"?"Древняя оболочка больше не удерживает печать.":q.firstLine;$("gcRoute").textContent="";$("gcProgress").style.width="0%";
  $("gcSkip").focus?.({preventScroll:true});return true;
 }
 function play({map:m,hero:id,guardian}={}){
  if(!Number.isInteger(m)||!THEMES[m]||!guardian||!guardianRun.defeated||!guardian.dead||shown.has(guardian)||active)return false;
  shown.add(guardian);const d=THEMES[m];let sprite;try{sprite=captureGuardian(guardian);}catch{sprite=GraphicsPacks.deathSprite(guardian.type,true,guardian.phase||3);}
  const q={kind:"seal",theme:d,hero:id,map:m,title:guardian.bossTitle||"ХРАНИТЕЛЬ ПОВЕРЖЕН",start:null,sprite,stage:0,duration:DURATION};
  return show(q);
 }
 function story(scene,{reason=""}={}){
  if(!scene||reason==="journal"||active||seenScenes.has(scene.id)||CampaignStory.isSeen(scene.id))return false;
  seenScenes.add(scene.id);const speaker=scene.lines.find(v=>v[0]!=="hero")?.[0]||scene.lines[0]?.[0]||"keeper",firstLine=scene.lines.find(v=>v[0]===speaker)?.[1]||scene.lines[0]?.[1]||"";
  return show({kind:scene.kind,theme:THEMES[scene.map??0]||THEMES[0],hero,map:scene.map??0,title:scene.title,speaker,firstLine,start:null,stage:0,duration:STORY_DURATION});
 }
 function skip(){if(!active)return false;active=null;root().classList.add("hidden");root().setAttribute?.("aria-hidden","true");$("menu").removeAttribute?.("inert");return true;}
 function update(now){
  const q=active;if(!q)return false;if(q.start===null)q.start=now;
  let t=Math.max(0,(now-q.start)/1000);
  if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)t=Math.max(t,q.kind==="seal"?4.95:1.55);
  if((now-q.start)/1000>=q.duration){skip();return false;}
  const cv=$("gcCanvas");if(cv.width!==WV||cv.height!==HV){cv.width=WV;cv.height=HV;}const g=cv.getContext("2d");
  if(q.kind==="seal"){
   paintSeal(g,q,t,WV,HV);
   const stage=t<1.6?0:t<3.4?1:t<4.2?2:t<6.55||!q.theme.gate?3:4;
   if(stage!==q.stage){q.stage=stage;
    $("gcCaptionTitle").textContent=stage===1?"Печать освобождена":stage===2?"Проклятый · свидетельство":q.theme.name;
    $("gcCaptionText").textContent=stage===1?"Осколок древнего обета вспыхнул среди праха.":stage===2?"Проклятый поднимает печать и читает её надпись.":q.theme.read;
    if(stage>=3)$("gcRoute").textContent=q.theme.gate?(CampaignProgress.isUnlocked(q.map+1)?"ОТКРЫТА ЗЕМЛЯ · ":"ПУТЬ ДАЛЬШЕ · ")+q.theme.gate:"ПОСЛЕДНЯЯ ПЕЧАТЬ · СУДЬБА ОБЕТА В ЛЕТОПИСИ";
    if(stage===4){$("gcTitle").textContent=q.theme.gate;$("gcCaptionTitle").textContent="Новая глава";$("gcCaptionText").textContent="Печать указывает дорогу. Врата открыты.";}
   }
  }else paintStory(g,q,t,WV,HV);
  $("gcProgress").style.width=Math.min(100,(now-q.start)/10/q.duration)+"%";return true;
 }
 function inline(scene,speaker,index){
  if(!scene)return;const cv=$("storyVignetteCanvas");if(!cv)return;cv.width=220;cv.height=104;
  const d=THEMES[scene.map??0]||THEMES[0],q={theme:d,hero,kind:scene.kind,speaker};
  paintStory(cv.getContext("2d"),q,1.7+index*.17,220,104);lastInlineKey=scene.id+":"+index;inlineT=0;
 }
 GameEvents.on("run:beforeStart",()=>{skip();endDialogue();});
 // Escape/Enter skip the topmost cinematic only; underlying dialogue stays open.
 addEventListener("keydown",ev=>{if(!active)return;if(["Escape","Enter","Space","ArrowRight","ArrowLeft"].includes(ev.code)){ev.preventDefault();ev.stopImmediatePropagation?.();skip();}},true);
 return Object.freeze({play,story,skip,update,inline,dialogue,updateDialogue,endDialogue,get dialogueActive(){return !!conversation;},get dialogueDetails(){return conversation?{id:conversation.id,speaker:conversation.speaker,index:conversation.index,cam:conversation.cam,target:conversation.target,zoom:conversation.zoom,cast:[...conversation.cast]}:null;},theme:m=>THEMES[m]||null,get active(){return active?.kind||null;},get details(){return active?{kind:active.kind,map:active.map,hero:active.hero,stage:active.stage}:null;}});
})();
