const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('node:path'),root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'src/mobile-controls.js'),'utf8'),input=fs.readFileSync(path.join(root,'src/input.js'),'utf8');
function harness(w,h,insets=[0,0,0,0],stored=null,viewport=null){
 const storage=new Map(),els={},handlers={},watchers=[],documentHandlers={},captures=[];let safe=insets.slice(),writes=0;
 const viewportHandlers={};if(viewport)viewport.addEventListener=(k,f)=>viewportHandlers[k]=f;
 const round=(id)=>['dash','ultimate','pause','mobileStick'].includes(id);
 const prompt=(id)=>id==='portalEnter'||id==='sideQuestInteract';
 const el=id=>els[id]||=({id,style:{},handlers:{},listenerOptions:{},classes:new Set(prompt(id)?['hidden']:[]),textContent:'',
 classList:{contains(k){return this.owner.classes.has(k)},add(k){this.owner.classes.add(k)},remove(k){this.owner.classes.delete(k)},toggle(k,on){if(on===undefined)on=!this.contains(k);if(on)this.add(k);else this.remove(k);return on;}},
 addEventListener(k,f,o){this.handlers[k]=f;this.listenerOptions[k]=o;},setPointerCapture(id){captures.push(id);},
 getBoundingClientRect(){const W=ctx.innerWidth,H=ctx.innerHeight;if(id==='mobileSafe')return {left:safe[3],top:safe[0],width:W-safe[1]-safe[3],height:H-safe[0]-safe[2]};if(this.classes.has('hidden'))return {left:0,top:0,width:0,height:0,right:0,bottom:0};
  let width=parseFloat(this.style.width)|| (prompt(id)?Math.min(id==='portalEnter'?245:230,W*(id==='portalEnter'?.78:.75)):100),
  height=parseFloat(this.style.height)||(prompt(id)?44:100),left,top;
  if(prompt(id)){
   const bottom=Math.max(id==='portalEnter'?116:167,safe[2]+(id==='portalEnter'?108:160));
   left=this.style.left?parseFloat(this.style.left)-width/2:(W-width)/2;
   top=this.style.top?parseFloat(this.style.top):H-bottom-height;
  }else if(round(id)){left=parseFloat(this.style.left)-width/2;top=parseFloat(this.style.top)-height/2;}
  else{left=0;top=0;}
  return {left,top,right:left+width,bottom:top+height,width,height};}
 });
 if(stored)storage.set('grimborn_3d_solo_controls_v1',JSON.stringify(stored));
 // classList methods access owner; document getter installs the reference.
 const get=id=>{const e=el(id);e.classList.owner=e;return e};
 const ctx=vm.createContext({innerWidth:w,innerHeight:h,visualViewport:viewport,document:{getElementById:get,hidden:false,addEventListener(k,f){documentHandlers[k]=f;}},getComputedStyle:e=>({display:e.classes.has('hidden')||e.id==='mobileStick'&&!e.classes.has('fixed')&&!e.classes.has('held')?'none':'block'}),MutationObserver:class{constructor(f){watchers.push(f);}observe(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},window:null,addEventListener:(k,f)=>handlers[k]=f,canvas:get('game'),$:get,gameSettings:{joystick:true},stick:null,mx:0,my:0,keys:{},state:'play',p:{},dash(){ctx.dashes++},ultimate(){ctx.ults++},pause(){ctx.state='pause';ctx.release()},store(){ctx.stores++},dashes:0,ults:0,stores:0});
 ctx.window=ctx;for(const f of [code,input])vm.runInContext(f,ctx);const run=s=>vm.runInContext(s,ctx);run('MobileControls.init()');
 function notify(){for(const f of watchers)f([]);}
 function toggle(id,v,text){const e=get(id);e.classList.toggle('hidden',!v);if(text)e.textContent=text;notify();}
 function resize(W,H,newInsets=safe){ctx.innerWidth=W;ctx.innerHeight=H;safe=newInsets;handlers.resize();}
 return {ctx,run,get,toggle,resize,handlers,storage,notify,documentHandlers,captures,viewportHandlers};
}
const overlap=(a,b,pad=7.999)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;
const roundIds=['dash','ultimate','pause','mobileStick'],promptIds=['sideQuestInteract','portalEnter'];
const stable=a=>roundIds.map(id=>JSON.stringify(a.get(id).style));
const rect=(a,id)=>a.get(id).getBoundingClientRect();
function assertClear(a,ids,held=false){const safe=rect(a,'mobileSafe'),others=['dash','ultimate','pause'].concat(held||a.run('MobileControls.getConfig().mode')==='fixed'?['mobileStick']:[]);for(const id of ids){const r=rect(a,id);assert(r.width>0&&r.height>0);assert(r.left>=safe.left+6.99&&r.top>=safe.top+6.99&&r.right<=safe.left+safe.width-6.99&&r.bottom<=safe.top+safe.height-6.99,JSON.stringify({id,r,safe}));for(const q of others.concat(ids.filter(z=>z!==id)))assert(!overlap(r,rect(a,q)),JSON.stringify({id,q,r,other:rect(a,q)}));}}
for(const [w,h,safe] of [[320,568,[20,0,0,0]],[390,844,[0,0,0,0]],[390,844,[47,0,34,0]],[844,390,[0,0,0,0]],[844,390,[0,47,21,47]],[375,667,[20,0,0,0]]])for(const mode of ['floating','fixed'])for(const hand of ['right','left']){
 const a0=harness(w,h,safe),stored=a0.run(`MobileControls.defaults(${hand==='left'})`);stored.mode=mode;const a=harness(w,h,safe,stored),{ctx,run,get,handlers}=a;
 const before=stable(a);
 a.toggle('sideQuestInteract',true,'ОСМОТРЕТЬ');assertClear(a,['sideQuestInteract']);assert.deepEqual(stable(a),before);
 const quest=JSON.stringify(rect(a,'sideQuestInteract'));a.toggle('portalEnter',true,'ПОРТАЛ');assertClear(a,promptIds);assert.equal(JSON.stringify(rect(a,'sideQuestInteract')),quest);assert.deepEqual(stable(a),before);
 a.toggle('portalEnter',false);assert.equal(JSON.stringify(rect(a,'sideQuestInteract')),quest);a.toggle('portalEnter',true);assertClear(a,promptIds);
 // Launch the real joystick pointer path. Held stick (whether fixed or floating) gets priority.
 const g=run('MobileControls.apply()'),j=g.l.joystick,x=j.x+g.b.left,y=j.y+g.b.top,e=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){this.prevented=true;}});
 const ev=get('game').handlers;ev.pointerdown(e(11,x,y));assert(ctx.stick);ev.pointermove(e(11,x+24,y));assert(ctx.mx>.1);assertClear(a,promptIds,true);
 const stickstyle=JSON.stringify(get('mobileStick').style),mx=ctx.mx;
 get('dash').handlers.pointerdown(e(12,0,0));get('ultimate').handlers.pointerdown(e(13,0,0));assert.equal(ctx.dashes,1);assert.equal(ctx.ults,1);
 ev.pointercancel(e(13,0,0));assert.equal(ctx.mx,mx);assert.equal(ctx.stick.id,11);
 // Identical safe geometry does not clear or move primary targets, pointer remains active.
 a.resize(w,h,safe);assert.equal(ctx.mx,mx);assert.equal(ctx.stick.id,11);assert.equal(JSON.stringify(get('mobileStick').style),stickstyle);
 // Real orientation change must release the old touch and keep controls safe.
 a.resize(h,w,[0,0,0,0]);assert.equal(ctx.mx,0);assert.equal(ctx.my,0);assert.equal(ctx.stick,null);assertClear(a,promptIds);
 // Play-only touch suppression / menu scroll retained from original handlers.
 ctx.state='pause';const m=e(99,0,0);ev.touchmove(m);assert(!m.prevented);ctx.state='play';const p=e(99,0,0);ev.touchmove(p);assert(p.prevented);
 console.log('PASS',w,h,safe.join('/'),mode,hand,'prompts collision-free, primary exact, held stick exact, simultaneous pointers, no-op/real resize, play-only gestures');
}
// Native state.resize() backing writes counted against the actual function body.
const s=fs.readFileSync(path.join(root,'src/state.js'),'utf8').split('const rnd=')[0],writes={canvas:0,dark:0};function cv(kind){let w=0,h=0;return {getContext(){return {}},get width(){return w},set width(v){w=v;writes[kind]++},get height(){return h},set height(v){h=v;writes[kind]++}}}
const z=vm.createContext({innerWidth:390,innerHeight:844,document:{getElementById:()=>cv('canvas'),createElement:()=>cv('dark')},addEventListener(){},Math});z.window=z;vm.runInContext(s,z);assert.deepEqual(writes,{canvas:2,dark:2});vm.runInContext('resize()',z);assert.deepEqual(writes,{canvas:2,dark:2});z.innerWidth=844;z.innerHeight=390;vm.runInContext('resize()',z);assert.deepEqual(writes,{canvas:4,dark:4});console.log('PASS native resize no backing canvas write on unchanged dimensions; actual orientation rebuild once');
let adversarial=0;
for(const [w,h,safe] of [[320,568,[20,0,0,0]],[390,844,[47,0,34,0]],[844,390,[0,47,21,47]]])for(let n=0;n<40;n++){
 const a0=harness(w,h,safe),cfg=a0.run('MobileControls.defaults()');cfg.mode='fixed';
 let seed=123+n*17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const id of ['joystick','dash','ultimate','pause']){
  const q=cfg.controls[id];q.x=n<10?.5:rand();q.y=n<10?.5:rand();q.size=1000;
 }
 const a=harness(w,h,safe,cfg),before=stable(a);a.toggle('sideQuestInteract',true);a.toggle('portalEnter',true);assertClear(a,promptIds);assert.deepEqual(stable(a),before);adversarial++;
}
console.log('PASS',adversarial,'adversarial max-size customized controls; both prompts collision-free, primary exact');

// Independent current .39 input/CSS stability audit. Candidate changes only
// state.resize and mobile-controls; original input handlers remain exact.
const css=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(css,/user-scalable=no,\s*viewport-fit=cover/);
assert.match(css,/html,body\{width:100%;height:100%;overflow:hidden;overscroll-behavior:none\}/);
assert.match(css,/body\{position:fixed;inset:0;/);assert.match(css,/canvas\{position:fixed;width:100%;height:100%;inset:0;/);
assert.match(css,/#game\{touch-action:none\}/);assert.match(css,/#dash,#ultimate,#portalEnter\{touch-action:none\}/);
assert.match(css,/#menu,#panel\{touch-action:pan-y\}/);assert.match(css,/#menu\{touch-action:pan-x pan-y\}/);assert.match(css,/#panel\{[^}]*overflow:auto;overscroll-behavior:contain/);
for(const [w,h,safe] of [[320,568,[20,0,0,0]],[390,844,[47,0,34,0]],[844,390,[0,47,21,47]]]){
 const a=harness(w,h,safe),{ctx,get,handlers,documentHandlers,captures}=a,ev=get('game').handlers,e=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){this.prevented=true;}}),x=safe[3]+1,y=safe[0]+1;
 // A floating ring clamps inside the safe area but never invents movement.
 let first=e(51,x,y);ev.pointerdown(first);assert(first.prevented);assert.equal(captures.at(-1),51);ev.pointermove(e(51,x,y));assert.equal(ctx.mx,0);assert.equal(ctx.my,0);ev.pointermove(e(51,x+25,y+8));const move=ctx.mx;assert(move>.1);
 for(const name of ['touchmove','gesturestart','gesturechange']){assert.equal(get('game').listenerOptions[name].passive,false);let q=e(71,x,y);ev[name](q);assert(q.prevented);}
 ev.pointerdown(e(52,x+5,y+5));ev.lostpointercapture(e(52,x,y));assert.equal(ctx.stick.id,51);assert.equal(ctx.mx,move);
 ev.lostpointercapture(e(51,x,y));assert.equal(ctx.stick,null);assert.equal(ctx.mx,0);
 ev.pointerdown(e(53,x,y));ev.pointermove(e(53,x+20,y));handlers.blur();assert.equal(ctx.stick,null);assert.equal(ctx.mx,0);
 ev.pointerdown(e(54,x,y));ev.pointermove(e(54,x+20,y));ctx.document.hidden=true;documentHandlers.visibilitychange();assert.equal(ctx.state,'pause');assert.equal(ctx.stick,null);assert.equal(ctx.mx,0);assert.equal(ctx.stores,1);
 for(const name of ['touchmove','gesturestart','gesturechange','pointerdown']){let q=e(72,x,y);ev[name](q);assert(!q.prevented);}
 console.log('PASS',w,h,'current .39 exact CSS fixed page / canvas-only gesture lock / menu scrolling, edge clamp no phantom movement, pointer capture owner, cancel/loss/blur/hidden releases');
}

// A viewport-only resize is independent of window.resize and safe layout geometry.
// The original .63 placement loses the entire dash below a 690px visual bottom.
for(const [w,h,safe,initial,shrink] of [
 [390,844,[47,0,34,0],{offsetLeft:0,offsetTop:0,width:390,height:844},{offsetLeft:0,offsetTop:0,width:390,height:690}],
 [844,390,[0,47,21,47],{offsetLeft:0,offsetTop:0,width:844,height:390},{offsetLeft:60,offsetTop:15,width:712,height:325}]
])for(const mode of ['floating','fixed'])for(const hand of ['right','left']){
 const a0=harness(w,h,safe),cfg=a0.run(`MobileControls.defaults(${hand==='left'})`);cfg.mode=mode;
 const vv={...initial};const a=harness(w,h,safe,cfg,vv),{ctx,run,get,viewportHandlers}=a;
 const before=stable(a),saved=a.storage.get('grimborn_3d_solo_controls_v1');
 const initialDash=rect(a,'dash');
 if(w===390)assert(initialDash.top>690,'Old layout really wholly clips the button');
 const q=run('MobileControls.apply()'),j=q.l.joystick,x=j.x+q.b.left,y=j.y+q.b.top,e=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
 get('game').handlers.pointerdown(e(301,x,y));get('game').handlers.pointermove(e(301,x+20,y));assert(ctx.mx>.1);
 viewportHandlers.resize();assert(ctx.stick.id===301&&ctx.mx>.1,'duplicate viewport event preserves held joystick');
 Object.assign(vv,shrink);viewportHandlers.resize();assert.equal(ctx.stick,null);assert.equal(ctx.mx,0);assert.equal(ctx.my,0);
 function visible(id){const r=rect(a,id),s=rect(a,'mobileSafe');assert(r.left>=Math.max(s.left,vv.offsetLeft)+6.99&&r.top>=Math.max(s.top,vv.offsetTop)+6.99&&r.right<=Math.min(s.left+s.width,vv.offsetLeft+vv.width)-6.99&&r.bottom<=Math.min(s.top+s.height,vv.offsetTop+vv.height)-6.99,JSON.stringify({id,r,vv}));return r;}
 const das=visible('dash'),ult=visible('ultimate');visible('pause');assert(!overlap(das,ult,0));
 get('dash').handlers.pointerdown(e(303,(das.left+das.right)/2,(das.top+das.bottom)/2));assert.equal(ctx.dashes,1);
 a.toggle('sideQuestInteract',true);a.toggle('portalEnter',true);visible('sideQuestInteract');visible('portalEnter');
 // Pure scroll event with offset changes (without window resize).
 vv.offsetTop+=12;vv.height-=12;viewportHandlers.scroll();visible('dash');visible('ultimate');
 // Restore layout; same configuration (never written or reset), original positions.
 Object.assign(vv,initial);viewportHandlers.resize();assert.deepEqual(stable(a).slice(1),before.slice(1));assert.equal(a.storage.get('grimborn_3d_solo_controls_v1'),saved);
 console.log('PASS viewport-only shrink/scroll/restore',w,h,mode,hand,'held touch guard, safe rectangle, separated reachable dash/ult, prompts, saved layout exact');
}
