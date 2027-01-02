// TEST2 | Mobile layout. Separate from campaign and graphics settings.
const MobileControls=(()=>{
 const KEY="grimborn_3d_solo_controls_v1", ids=["joystick","dash","ultimate","pause"];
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
 const promptIds=["sideQuestInteract","portalEnter"],promptMemory=new Map();
 let lastGeometry=null,lastLayoutWidth=0,lastLayoutHeight=0,observer=null,promptSignature="";
 const geometryKey=b=>[innerWidth,innerHeight,b.left,b.top,b.width,b.height].join(":");
 function shown(el){return !!el&&getComputedStyle(el).display!=="none";}
 function rect(el){const b=el.getBoundingClientRect();return {left:b.left,top:b.top,right:b.right??b.left+b.width,bottom:b.bottom??b.top+b.height,width:b.width,height:b.height};}
 function setPromptPosition(el,pos){
  // Preserve the existing translateX transform. Changing it to none
  // triggers the global button transition and briefly slides the prompt
  // off-screen while its new left coordinate takes effect.
  Object.assign(el.style,{left:(pos.left+pos.width/2)+"px",top:pos.top+"px",right:"auto",bottom:"auto",transform:"translateX(-50%)"});
 }
 function clearCompactPrompt(el,mem){
  if(!mem?.compact)return;
  el.classList.remove("mobile-compact-prompt");el.classList.remove("mobile-compact-icon");
  for(const [name,value] of Object.entries(mem.compact)){
   if(value==null)el.removeAttribute?.(name);else el.setAttribute?.(name,value);
  }
  delete mem.compact;
 }
 function compactPromptName(el){
  const name=el.textContent.trim();el.setAttribute?.("aria-label",name);el.setAttribute?.("title",name);
 }
 function setCompactPrompt(el,mem,width){
  if(!mem.compact)mem.compact={"aria-label":el.getAttribute?.("aria-label")??null,title:el.getAttribute?.("title")??null};
  el.classList.add("mobile-compact-prompt");el.classList.toggle("mobile-compact-icon",width<64);
  el.style.width=width+"px";compactPromptName(el);
 }
 function resetPromptPosition(el){
  clearCompactPrompt(el,promptMemory.get(el.id));
  for(const k of ["left","top","right","bottom","transform","width"])el.style[k]="";
 }
 function overlaps(a,b,pad=8){return a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;}
 function placePrompts(force=false){
  if(typeof getComputedStyle!=="function")return;
  const b=safeRect(),pad=7,bounds={left:b.left+pad,top:b.top+pad,right:b.left+b.width-pad,bottom:b.top+b.height-pad},blockers=[];
  for(const id of ["dash","ultimate","pause"]){const el=document.getElementById(id);if(shown(el)){const r=rect(el);if(r.width&&r.height)blockers.push(r);}}
  const j=document.getElementById("mobileStick");
  if(origin){const r=origin.size/2;blockers.push({left:origin.visualX-r,top:origin.visualY-r,right:origin.visualX+r,bottom:origin.visualY+r});}
  else if(config.mode==="fixed"){
   // Hidden fixed joystick still has a real activation area.
   const r=shown(j)?rect(j):null;if(r?.width&&r?.height)blockers.push(r);else{const q=layout(config,b.width,b.height).joystick,rr=q.size/2,x=q.x+b.left,y=q.y+b.top;blockers.push({left:x-rr,top:y-rr,right:x+rr,bottom:y+rr});}
  }
  const valid=r=>r.left>=bounds.left-.01&&r.top>=bounds.top-.01&&r.right<=bounds.right+.01&&r.bottom<=bounds.bottom+.01&&!blockers.some(q=>overlaps(r,q));
  // Existing shown prompts take precedence over newly arriving ones; do not
  // move a safe current target merely because another prompt disappears.
  const order=[...promptIds].sort((a,b)=>Number(promptMemory.has(b))-Number(promptMemory.has(a)));
  for(const id of order){const el=document.getElementById(id);if(!shown(el)){if(el&&promptMemory.has(id))resetPromptPosition(el);promptMemory.delete(id);continue;}
   if(force||!promptMemory.has(id)){resetPromptPosition(el);const preferred=rect(el);promptMemory.set(id,{preferred});}
   let r=rect(el),mem=promptMemory.get(id);
   if(!r.width||!r.height)continue;
   if(mem.compact)compactPromptName(el); // full engine text may have changed
   if(!valid(r)){
    if(mem.compact){clearCompactPrompt(el,mem);el.style.width="";r=rect(el);}
    const find=()=>{
     const size=rect(el),w=size.width,h=size.height,loX=bounds.left,hiX=bounds.right-w,loY=bounds.top,hiY=bounds.bottom-h;
     if(hiX<loX||hiY<loY)return null;
     const natural=mem.preferred,px=clamp(natural.left+(natural.width-w)/2,loX,hiX),py=clamp(natural.top+(natural.height-h)/2,loY,hiY);
     const xs=[px,loX,hiX],ys=[py,loY,hiY];
     for(const q of blockers){xs.push(clamp(q.left-w-8,loX,hiX),clamp(q.right+8,loX,hiX));ys.push(clamp(q.top-h-8,loY,hiY),clamp(q.bottom+8,loY,hiY));}
     for(let i=1;i<16;i++){xs.push(loX+(hiX-loX)*i/16);ys.push(loY+(hiY-loY)*i/16);}
     let best=null,dist=Infinity;
     for(const x of xs)for(const y of ys){const q={left:x,top:y,right:x+w,bottom:y+h,width:w,height:h},d=(x-px)**2+(y-py)**2;if(d<dist&&valid(q)){best=q;dist=d;}}
     return best;
    };
    let best=find();
    // Compact only the temporary prompt if an unusually cramped custom
    // layout needs it; the four primary controls are never moved.
    if(!best){
     const previousWidth=el.style.width;
     for(const fraction of [.86,.72,.58]){el.style.width=Math.max(120,Math.floor(r.width*fraction))+"px";best=find();if(best)break;}
     if(!best){
      // A tiny visual rectangle can physically fit only a short action chip.
      // Keep the full engine label and existing click action; compact is only
      // a temporary presentation, and never occupies a primary control.
      for(const size of [80,72,64,56,44]){setCompactPrompt(el,mem,size);best=find();if(best)break;}
      if(!best){clearCompactPrompt(el,mem);el.style.width=previousWidth;}
     }
    }
    if(best){setPromptPosition(el,best);r=rect(el);}
   }
   blockers.push(r);
  }
 }
 function watchPrompts(){
  if(observer||typeof MutationObserver==="undefined")return;
  const ids=[...promptIds,"ultimate"];
  const signature=()=>ids.map(id=>{const el=document.getElementById(id);return (el&&!el.classList.contains("hidden")?1:0)+":"+(promptIds.includes(id)?el?.textContent||"": "");}).join("|");
  promptSignature=signature();
  observer=new MutationObserver(()=>{const s=signature();if(s===promptSignature)return;promptSignature=s;placePrompts();});
  for(const id of ids){const el=document.getElementById(id);if(el)observer.observe(el,{attributes:true,attributeFilter:["class"],childList:promptIds.includes(id),characterData:promptIds.includes(id),subtree:promptIds.includes(id)});}
 }

 // Place every target inside a measured safe rectangle. Resolve collisions against
 // a deterministic search grid, with actual CSS-pixel distances on this viewport.
 function layout(settings,w,h,preferred=null){
  const bounds={w:Math.max(180,w),h:Math.max(180,h)},pad=7;
  const order=preferred&&ids.includes(preferred)?[preferred,...ids.filter(i=>i!==preferred)]:ids;
  const requested={};
  for(const id of order)requested[id]=clamp(settings.controls[id].size,sizes[id][1],Math.min(sizes[id][2],Math.min(bounds.w,bounds.h)*.46));
  const clear=(out,x,y,r,id,strict)=>Object.entries(out).every(([other,v])=>{
   const dx=Math.abs(x-v.x),dy=Math.abs(y-v.y),rr=v.size/2;
   // Pause is a rounded rectangle, not a circle. Make the cramped fallback
   // conservative around its full hit box without changing accepted layouts.
   if(strict&&(id==="pause"||other==="pause")){
    const square=id==="pause"?r:rr,circle=id==="pause"?rr:r;
    return Math.hypot(Math.max(0,dx-square),Math.max(0,dy-square))>=circle+8;
   }
   return Math.hypot(dx,dy)>=r+rr+8;
  });
  function targets(id,scale){
   const spec=settings.controls[id],size=Math.max(sizes[id][1],requested[id]*scale),r=size/2;
   const loX=r+pad,hiX=Math.max(loX,bounds.w-r-pad),loY=r+pad,hiY=Math.max(loY,bounds.h-r-pad);
   return {size,r,loX,hiX,loY,hiY,cx:clamp(spec.x*bounds.w,loX,hiX),cy:clamp(spec.y*bounds.h,loY,hiY)};
  }
  function grid(scale,strict=true){
   const out={};
   for(const id of order){
    const {size,r,loX,hiX,loY,hiY,cx,cy}=targets(id,scale);
    let best=clear(out,cx,cy,r,id,strict)?{x:cx,y:cy}:null,dist=Infinity;
    if(!best){
     for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
      const x=loX+(hiX-loX)*i/24,y=loY+(hiY-loY)*j/24;
      const d=(x-cx)**2+(y-cy)**2;
      if(d<dist&&clear(out,x,y,r,id,strict)){best={x,y};dist=d;}
     }
    }
    if(!best)return null; // never place an action over an existing target
    out[id]={...best,size};
   }return out;
  }
  // The original greedy placement stays byte-for-byte identical whenever it
  // succeeds. On a crammed visual viewport only, use the four inset corners
  // to let earlier controls make room; select the legal assignment nearest
  // the saved positions. The minimum sizes fit these corners at 180x180.
  function corners(scale){
   let best=null,score=Infinity;const out={};
   function visit(i,used,cost){
    if(cost>=score)return;
    if(i===order.length){best={...out};score=cost;return;}
    const id=order[i],{size,r,loX,hiX,loY,hiY,cx,cy}=targets(id,scale);
    for(let k=0;k<4;k++){
     if(used&(1<<k))continue;
     const x=k&1?hiX:loX,y=k&2?hiY:loY;
     if(!clear(out,x,y,r,id,true))continue;
     out[id]={x,y,size};visit(i+1,used|(1<<k),cost+((x-cx)**2+(y-cy)**2)*(id===preferred?4:1));delete out[id];
    }
   }
   visit(0,0,0);return best;
  }
  // Scales are temporary presentation only. Never write these sizes back to
  // config; recovering the visible rectangle restores the saved settings.
  const original=grid(1,false);if(original)return original;
  for(const scale of [1,.92,.84,.76,.68,.60,.52,0]){
   const out=grid(scale)||corners(scale);if(out)return out;
  }
  return corners(0); // guaranteed by the inset bounds and minimum targets
 }
 function safeRect(){
  const el=document.getElementById("mobileSafe");
  const b=el?.getBoundingClientRect?.();
  const safe=b&&b.width>180&&b.height>180?{left:b.left,top:b.top,width:b.width,height:b.height}:{left:0,top:0,width:innerWidth,height:innerHeight};
  // Safari's browser bars (and embedded browsers) may reduce the visible
  // viewport without changing the fixed layout rect or firing window.resize.
  // Intersect in layout CSS coordinates, retaining the actual safe insets.
  const v=window.visualViewport;
  if(!v||![v.offsetLeft,v.offsetTop,v.width,v.height].every(Number.isFinite)||v.width<=180||v.height<=180)return safe;
  const left=Math.max(safe.left,v.offsetLeft),top=Math.max(safe.top,v.offsetTop);
  const width=Math.min(safe.left+safe.width,v.offsetLeft+v.width)-left,height=Math.min(safe.top+safe.height,v.offsetTop+v.height)-top;
  return width>180&&height>180?{left,top,width,height}:safe;
 }
 function apply(keepFloating=false){
  const b=safeRect(),l=layout(config,b.width,b.height),now=geometryKey(b),changed=now!==lastGeometry;lastGeometry=now;lastLayoutWidth=innerWidth;lastLayoutHeight=innerHeight;
  for(const id of ids){
   const el=document.getElementById(id==="joystick"?"mobileStick":id);
   if(!el||id==="joystick"&&keepFloating&&origin)continue;const pos=l[id];Object.assign(el.style,{left:(pos.x+b.left)+"px",top:(pos.y+b.top)+"px",right:"auto",bottom:"auto",width:pos.size+"px",height:pos.size+"px",minWidth:"0",minHeight:"0",transform:"translate(-50%,-50%)",padding:"0"});
  }
  const el=document.getElementById("mobileStick");
  if(el)el.classList.toggle("fixed",config.mode==="fixed");
  placePrompts(changed);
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
  }
  // The visible ring is inset at edges, but a floating joystick measures from
  // the actual first touch: there is no surprise motion from the visual clamp.
  origin={x:config.mode==="floating"?x:xx+b.left,y:config.mode==="floating"?y:yy+b.top,size:j.size,visualX:xx+b.left,visualY:yy+b.top};
  const el=document.getElementById("mobileStick");
  if(el){el.style.left=(xx+b.left)+"px";el.style.top=(yy+b.top)+"px";el.classList.add("held");}
  placePrompts();
  return origin;
 }
 function move(x,y){
  const n=document.getElementById("mobileStickKnob");if(n&&origin)n.style.transform="translate("+x*origin.size*.29+"px,"+y*origin.size*.29+"px)";
 }
 function end(){
  origin=null;const el=document.getElementById("mobileStick");
  if(el)el.classList.remove("held");
  const n=document.getElementById("mobileStickKnob");if(n)n.style.transform="";
  if(config.mode==="fixed")apply();else placePrompts();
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
   <footer><p id="mcSaveError" class="gold hidden" role="alert" style="grid-column:1/-1;margin:0;font-size:12px"></p><button id="mcReset">Сбросить</button><button id="mcCancel">Отмена</button><button id="mcSave" class="start">Сохранить</button></footer></article>`;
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
   el.onpointerdown=e=>{e.preventDefault();if(drag)return;selected=el.dataset.control;const b=el.getBoundingClientRect();drag={id:selected,el,pointer:e.pointerId,x:e.clientX-b.left-b.width/2,y:e.clientY-b.top-b.height/2};el.setPointerCapture(e.pointerId);redraw();};
   el.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId||drag.el!==el)return;const r=frame.getBoundingClientRect();draft.controls[drag.id].x=clamp((e.clientX-r.left-drag.x)/r.width,0,1);draft.controls[drag.id].y=clamp((e.clientY-r.top-drag.y)/r.height,0,1);if(drag.id==="joystick")draft.mode="fixed";commitPlacement(drag.id);redraw();};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId&&drag.el===el)clearEditorDrag();};
   el.onclick=()=>{if(drag)return;selected=el.dataset.control;redraw();};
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
 // The preview has its own pointer owner, separate from the gameplay stick.
 // Forget the owner before releasing capture; lostpointercapture may re-enter.
 function clearEditorDrag(){
  const previous=drag;drag=null;
  if(previous?.el.hasPointerCapture?.(previous.pointer)){
   try{previous.el.releasePointerCapture(previous.pointer);}catch(_){}
  }
 }
 function close(save){
  if(!overlay)return;clearEditorDrag();
  const focus=overlay.dataset.returnFocus;
  if(save){
   // A storage failure is not a successful Save: retain the editable draft
   // and the previously applied layout, so a retry or Cancel is honest.
   const next=normalize(draft),raw=JSON.stringify(next);
   const failed=message=>{const err=overlay.querySelector("#mcSaveError");err.classList.remove("hidden");err.textContent=message;return false;};
   try{localStorage.setItem(KEY,raw);}
   catch(_){return failed("Не удалось сохранить управление. Повтори сохранение или отмени изменения.");}
   // A storage adapter can return without retaining the new bytes, or a
   // different tab can supersede them. Confirm the exact record before
   // closing/applying; do not overwrite or roll back an unverified record.
   try{if(localStorage.getItem(KEY)!==raw)throw Error("unconfirmed");}
   catch(_){return failed("Не удалось сохранить управление: запись не подтверждена. Текущее управление не изменено. Повтори сохранение или отмени изменения. После перезагрузки может восстановиться другая сохранённая раскладка.");}
   config=next;apply();
  }
  overlay.remove();overlay=null;frame=null;draft=null;drag=null;
  if(focus)document.getElementById(focus)?.focus();
  return true;
 }
 function init(){apply();visibility();watchPrompts();}
 // A moving browser bar must not silently end an otherwise safe captured
 // floating touch. Its origin is the real first finger position, not the
 // default layout slot. Keep it when browser bars alter the height in
 // the same orientation/width and the ring plus new controls remain clear.
 function canKeepFloating(b){
  if(!origin||config.mode!=="floating"||innerWidth!==lastLayoutWidth||
    (innerWidth>innerHeight)!==(lastLayoutWidth>lastLayoutHeight))return false;
  const l=layout(config,b.width,b.height),r=origin.size/2,pad=7,x=origin.visualX,y=origin.visualY;
  if(l.joystick.size!==origin.size||x-r<b.left+pad||x+r>b.left+b.width-pad||y-r<b.top+pad||y+r>b.top+b.height-pad)return false;
  if(origin.x<b.left||origin.x>b.left+b.width||origin.y<b.top||origin.y>b.top+b.height)return false;
  return ids.slice(1).every(id=>{const t=l[id];return Math.hypot(x-t.x-b.left,y-t.y-b.top)>=r+t.size/2+8;});
 }
 // Width/orientation changes always release; a clipped or displaced
 // ring also releases instead of jumping to an invented touch. Duplicate
 // events remain no-ops, and a safe visual-only change keeps the owner.
 function viewportChanged(){
  const b=safeRect();if(geometryKey(b)===lastGeometry)return;
  // A changed preview rectangle invalidates the old drag offset. Keep the
  // draft, but require a new touch rather than jumping a control on next move.
  clearEditorDrag();
  const keep=canKeepFloating(b);if(origin&&!keep)release();apply(keep);redraw();
 }
 addEventListener("blur",clearEditorDrag);
 addEventListener("pagehide",clearEditorDrag);
 document.addEventListener?.("visibilitychange",()=>{if(document.hidden)clearEditorDrag();});
 addEventListener("resize",viewportChanged);
 window.visualViewport?.addEventListener?.("resize",viewportChanged);
 window.visualViewport?.addEventListener?.("scroll",viewportChanged);
 return {KEY,defaults,normalize,layout,open,close,init,apply,start,move,end,radius,visibility,active:()=>!!overlay,getConfig:()=>copy(config),placePrompts,usesDom:()=>!!document.getElementById("mobileStick")};
})();
window.MobileControls=MobileControls;
