// TEST2 | Mobile layout. Separate from campaign and graphics settings.
const MobileControls=(()=>{
 const KEY="cb_mobile_controls_v1", ids=["joystick","dash","ultimate","pause"];
 const names={joystick:"Джойстик",dash:"Рывок",ultimate:"Ульта",pause:"Пауза"};
 const sizes={joystick:[100,80,150],dash:[76,56,104],ultimate:[76,56,104],pause:[48,44,68]};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const copy=x=>JSON.parse(JSON.stringify(x));
 function defaults(left=false){
  return {version:1,mode:"floating",hand:left?"left":"right",controls:{
   joystick:{x:left?.81:.19,y:.86,size:116},dash:{x:left?.15:.85,y:.90,size:76},
   ultimate:{x:left?.37:.63,y:.73,size:76},pause:{x:left?.14:.86,y:.17,size:48}}};
 }
 function normalize(value){
  const d=defaults(value?.hand==="left");if(value?.version!==1)return d;
  d.mode=value.mode==="fixed"?"fixed":"floating";
  for(const id of ids){const v=value.controls?.[id];if(!v)continue;
   for(const axis of ["x","y"])if(Number.isFinite(v[axis]))d.controls[id][axis]=clamp(v[axis],0,1);
   if(Number.isFinite(v.size))d.controls[id].size=clamp(v.size,sizes[id][1],sizes[id][2]);
  }return d;
 }
 let config;try{config=normalize(JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("grimborn_test3_mobile_layout_v1")||"null"));}catch(_){config=defaults();}
 let draft=null,selected="joystick",drag=null,overlay=null,frame=null,origin=null;
 // Place every target inside a measured safe rectangle. Resolve collisions against
 // a deterministic search grid, with actual CSS-pixel distances on this viewport.
 function layout(settings,w,h,preferred=null){
  const bounds={w:Math.max(180,w),h:Math.max(180,h)},out={};
  const order=preferred&&ids.includes(preferred)?[preferred,...ids.filter(i=>i!==preferred)]:ids;
  for(const id of order){
   const spec=settings.controls[id],size=clamp(spec.size,sizes[id][1],Math.min(sizes[id][2],Math.min(bounds.w,bounds.h)*.46)),r=size/2,pad=7;
   const loX=r+pad,hiX=Math.max(loX,bounds.w-r-pad),loY=r+pad,hiY=Math.max(loY,bounds.h-r-pad);
   const cx=clamp(spec.x*bounds.w,loX,hiX),cy=clamp(spec.y*bounds.h,loY,hiY);
   const clear=(x,y)=>Object.values(out).every(v=>Math.hypot(x-v.x,y-v.y)>=r+v.size/2+8);
   let best=clear(cx,cy)?{x:cx,y:cy}:null,dist=Infinity;
   if(!best){
    for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
     const x=loX+(hiX-loX)*i/24,y=loY+(hiY-loY)*j/24;
     const d=(x-cx)**2+(y-cy)**2;
     if(d<dist&&clear(x,y)){best={x,y};dist=d;}
    }
   }
   out[id]={...(best||{x:cx,y:cy}),size};
  }return out;
 }
 function safeRect(){
  const el=document.getElementById("mobileSafe");
  const b=el?.getBoundingClientRect?.();
  return b&&b.width>180&&b.height>180?{left:b.left,top:b.top,width:b.width,height:b.height}:{left:0,top:0,width:innerWidth,height:innerHeight};
 }
 function apply(){
  const b=safeRect(),l=layout(config,b.width,b.height);
  for(const id of ids){
   const el=document.getElementById(id==="joystick"?"mobileStick":id);
   if(!el)continue;const pos=l[id];Object.assign(el.style,{left:(pos.x+b.left)+"px",top:(pos.y+b.top)+"px",right:"auto",bottom:"auto",width:pos.size+"px",height:pos.size+"px",minWidth:"0",minHeight:"0",transform:"translate(-50%,-50%)",padding:"0"});
  }
  const el=document.getElementById("mobileStick");
  if(el)el.classList.toggle("fixed",config.mode==="fixed");
  return {b,l};
 }
 function start(x,y){
  const b=safeRect(),l=layout(config,b.width,b.height),j=l.joystick;let xx=x-b.left,yy=y-b.top;
  if(config.mode==="fixed"){
   if(Math.hypot(xx-j.x,yy-j.y)>j.size/2+12)return null;
   xx=j.x;yy=j.y;
  }else{
   const r=j.size/2;
   xx=clamp(xx,r+7,b.width-r-7);yy=clamp(yy,r+7,b.height-r-7);
   // Free joystick cannot cover a dash, ultimate, or pause button.
   for(const id of ids.slice(1)){const t=l[id];if(Math.hypot(xx-t.x,yy-t.y)<r+t.size/2+8)return null;}
   if(window.HeraldShouts?.blocksStick(xx+b.left,yy+b.top,r))return null;
  }
  // The visible ring is inset at edges, but a floating joystick measures from
  // the actual first touch: there is no surprise motion from the visual clamp.
  origin={x:config.mode==="floating"?x:xx+b.left,y:config.mode==="floating"?y:yy+b.top,size:j.size};
  const el=document.getElementById("mobileStick");
  if(el){el.style.left=(xx+b.left)+"px";el.style.top=(yy+b.top)+"px";el.classList.add("held");}
  return origin;
 }
 function move(x,y){
  const n=document.getElementById("mobileStickKnob");if(n&&origin)n.style.transform="translate("+x*origin.size*.29+"px,"+y*origin.size*.29+"px)";
 }
 function end(){
  origin=null;const el=document.getElementById("mobileStick");
  if(el)el.classList.remove("held");
  const n=document.getElementById("mobileStickKnob");if(n)n.style.transform="";
  if(config.mode==="fixed")apply();
 }
 function radius(){return origin?Math.max(32,origin.size*.37):40;}
 function visibility(){
  const el=document.getElementById("mobileStick");if(el)el.classList.toggle("invisible",window.gameSettings?.joystick===false);
 }
 function open(){
  if(overlay)return;
  draft=copy(config);selected="joystick";
  const prev=document.activeElement;
  overlay=document.createElement("section");overlay.id="controlEditor";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","Настройка управления");overlay.dataset.returnFocus=prev?.id||"";
  overlay.innerHTML=`<article class="mc-editor"><header><div><small>ПЕРСОНАЛЬНОЕ УПРАВЛЕНИЕ</small><h2>Подстрой под себя</h2></div><button id="mcClose" aria-label="Закрыть без сохранения">✕</button></header>
   <div class="mc-content"><div class="mc-field"><div id="mcPreview" class="mc-preview"><div class="mc-preview-bg"><i></i><i></i><i></i></div><div class="mc-preview-hud">♥ 185/185 <span>08:24</span><em></em><em></em></div><div class="mc-player">♟</div>${ids.map(id=>`<button data-control="${id}" class="mc-target" aria-label="${names[id]}">${id==="joystick"?'<i></i>':id==="pause"?"Ⅱ":names[id].toUpperCase()}</button>`).join("")}</div><p>Перетаскивай кнопки прямо на поле. Выбери кнопку, чтобы поменять её размер.</p></div>
   <div class="mc-options"><div class="mc-section"><b>СТОРОНА УПРАВЛЕНИЯ</b><div class="mc-row"><button data-hand="right">Правша</button><button data-hand="left">Левша</button></div></div>
   <div class="mc-section"><b>ДЖОЙСТИК</b><div class="mc-row"><button data-mode="floating">Плавающий</button><button data-mode="fixed">Фиксированный</button></div><small id="mcModeHint"></small></div>
   <div class="mc-section"><b>РАЗМЕР · <span id="mcSelected"></span></b><div class="mc-row mc-select">${ids.map(id=>`<button data-select="${id}">${names[id]}</button>`).join("")}</div><label class="mc-slider"><span>−</span><input id="mcSize" type="range" aria-label="Размер выбранной кнопки"><span>+</span><output id="mcSizeValue"></output></label></div></div></div>
   <footer><button id="mcReset">Сбросить</button><button id="mcCancel">Отмена</button><button id="mcSave" class="start">Сохранить</button></footer></article>`;
  document.body.appendChild(overlay);frame=overlay.querySelector("#mcPreview");
  const query=s=>overlay.querySelector(s);
  query("#mcClose").onclick=query("#mcCancel").onclick=()=>close(false);
  query("#mcSave").onclick=()=>close(true);
  query("#mcReset").onclick=()=>{draft=defaults();selected="joystick";redraw();};
  overlay.querySelectorAll("[data-hand]").forEach(el=>el.onclick=()=>{
   if(el.dataset.hand!==draft.hand){draft.hand=el.dataset.hand;for(const id of ids)draft.controls[id].x=1-draft.controls[id].x;}redraw();
  });
  overlay.querySelectorAll("[data-mode]").forEach(el=>el.onclick=()=>{draft.mode=el.dataset.mode;redraw();});
  overlay.querySelectorAll("[data-select]").forEach(el=>el.onclick=()=>{selected=el.dataset.select;redraw();});
  query("#mcSize").oninput=e=>{draft.controls[selected].size=Number(e.target.value);commitPlacement(selected);redraw();};
  frame.querySelectorAll("[data-control]").forEach(el=>{
   el.onpointerdown=e=>{e.preventDefault();selected=el.dataset.control;const b=el.getBoundingClientRect();drag={id:selected,pointer:e.pointerId,x:e.clientX-b.left-b.width/2,y:e.clientY-b.top-b.height/2};el.setPointerCapture(e.pointerId);redraw();};
   el.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;const r=frame.getBoundingClientRect();draft.controls[drag.id].x=clamp((e.clientX-r.left-drag.x)/r.width,0,1);draft.controls[drag.id].y=clamp((e.clientY-r.top-drag.y)/r.height,0,1);if(drag.id==="joystick")draft.mode="fixed";commitPlacement(drag.id);redraw();};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{drag=null;};
   el.onclick=()=>{selected=el.dataset.control;redraw();};
  });
  overlay.addEventListener("keydown",e=>{if(e.code==="Escape"){e.preventDefault();e.stopPropagation();close(false);}else if(e.code==="Tab"){const all=Array.from(overlay.querySelectorAll("button,input"));if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0].focus();}}});
  redraw();query("#mcClose").focus();
 }
 function commitPlacement(preferred){
  const b=safeRect(),l=layout(draft,b.width,b.height,preferred);
  for(const id of ids){draft.controls[id].x=l[id].x/b.width;draft.controls[id].y=l[id].y/b.height;}
 }
 function redraw(){
  if(!overlay)return;const b=safeRect();
  frame.style.aspectRatio=b.width+"/"+b.height;
  const maxH=innerHeight*(innerHeight<=550&&innerWidth>innerHeight?.40:innerWidth>=650&&innerHeight>=560?.57:.43);
  frame.style.width="min(100%, "+Math.floor(maxH*b.width/b.height)+"px)";
  const r=frame.getBoundingClientRect(),scale=r.width/b.width,l=layout(draft,b.width,b.height,drag?.id);
  for(const id of ids){
   const el=frame.querySelector('[data-control="'+id+'"]'),v=l[id];Object.assign(el.style,{left:v.x/b.width*100+"%",top:v.y/b.height*100+"%",width:v.size*scale+"px",height:v.size*scale+"px",fontSize:Math.max(9,12*scale)+"px"});el.classList.toggle("selected",id===selected);
   el.classList.toggle("floating",id==="joystick"&&draft.mode==="floating");
  }
  overlay.querySelectorAll("[data-hand],[data-mode],[data-select]").forEach(el=>el.classList.toggle("selected",el.dataset.hand===draft.hand||el.dataset.mode===draft.mode||el.dataset.select===selected));
  overlay.querySelector("#mcModeHint").textContent=draft.mode==="floating"?"Начинай движение в любой свободной части поля. Перетяни джойстик для фиксации.":"Движение начинается в выбранной зоне джойстика.";
  const range=overlay.querySelector("#mcSize");range.min=sizes[selected][1];range.max=sizes[selected][2];range.value=draft.controls[selected].size;
  overlay.querySelector("#mcSelected").textContent=names[selected];overlay.querySelector("#mcSizeValue").textContent=range.value+" px";
 }
 function close(save){
  if(!overlay)return;
  const focus=overlay.dataset.returnFocus;
  if(save){config=normalize(draft);try{localStorage.setItem(KEY,JSON.stringify(config));}catch(_){}apply();}
  overlay.remove();overlay=null;frame=null;draft=null;drag=null;
  if(focus)document.getElementById(focus)?.focus();
 }
 function init(){apply();visibility();}
 addEventListener("resize",()=>{if(origin)release();apply();redraw();});
 return {KEY,defaults,normalize,layout,open,close,init,apply,start,move,end,radius,visibility,active:()=>!!overlay,getConfig:()=>copy(config),usesDom:()=>!!document.getElementById("mobileStick")};
})();
window.MobileControls=MobileControls;
