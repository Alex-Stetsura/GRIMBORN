const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]),candidate=path.resolve(process.argv[3]),{createCanvas}=require('@napi-rs/canvas');
const raw=fs.readFileSync(path.join(root,'tests/mobile-layout-stability.cjs'),'utf8').split('const overlap=')[0].replace("root=path.resolve(__dirname,'..');","root=rootOverride;");
const harness=new Function('require','__dirname','rootOverride',raw+';return harness;')(require,path.join(root,'tests'),root);
const settings=fs.readFileSync(path.join(candidate,'settings.js'),'utf8'),code=settings.slice(settings.indexOf('function fpsVisibleViewport()'),settings.indexOf('let fpsFrames='));
A(code.includes('function showFpsSample'));A.match(settings,/font:bold 11px\/1\.2 monospace;\s*white-space:pre;\s*width:max-content;\s*text-align:right;\s*pointer-events:none;\s*z-index:2;/);
const native=createCanvas(1,1).getContext('2d');native.font='bold 11px monospace';
const ids=['hud','dash','ultimate','pause','mobileStick','sideQuestInteract','portalEnter'];
const overlap=(a,b)=>a.left<b.right-.001&&a.right>b.left+.001&&a.top<b.bottom-.001&&a.bottom>b.top+.001;
const near=(x,y)=>Math.abs(x-y)<1e-8;
function install(a){
 const c=a.ctx;c.clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 c.$=a.get;c.canvas.width=c.innerWidth;c.canvas.height=c.innerHeight;
 c.gameSettings.graphics='high';c.gameSettings.renderResolution='auto';c.gameSettings.fps=true;
 const hud=a.get('hud');hud.getBoundingClientRect=()=>({left:13,top:12,right:c.innerWidth-13,bottom:112,width:c.innerWidth-26,height:100});
 let reads=0;
 c.fpsCounter={textContent:'',style:{left:'',top:'',right:'15px',bottom:'125px'},getBoundingClientRect(){
   reads++;const lines=this.textContent.split('\n'),width=Math.ceil(Math.max(...lines.map(l=>Math.max(native.measureText(l).width,l.length*7))))+10,height=Math.ceil(lines.length*13.2)+10;
   const left=this.style.left!==''?parseFloat(this.style.left):c.innerWidth-(parseFloat(this.style.right)||0)-width,top=this.style.top!==''?parseFloat(this.style.top):c.innerHeight-(parseFloat(this.style.bottom)||0)-height;
   return {left,top,right:left+width,bottom:top+height,width,height};
 }};const oldStyle=c.getComputedStyle;c.getComputedStyle=e=>{reads++;return oldStyle(e);};
 vm.runInContext(code,c);return ()=>reads;
}
function verify(a,needDetail=false){
 const r=a.ctx.fpsCounter.getBoundingClientRect(),display=a.ctx.fpsCounter.textContent,detail=display.includes('\n'),v=a.run('fpsVisibleViewport()'),s=a.get('mobileSafe').getBoundingClientRect(),bounds={left:Math.max(0,v.left,s.left)+7,top:Math.max(0,v.top,s.top)+7,right:Math.min(a.ctx.innerWidth,v.left+v.width,s.left+s.width)-7,bottom:Math.min(a.ctx.innerHeight,v.top+v.height,s.top+s.height)-7};
 if(needDetail)A(detail,JSON.stringify({display,r,bounds,config:a.run('MobileControls.getConfig()')}));
 if(detail){
  A(r.left>=bounds.left-.01&&r.top>=bounds.top-.01&&r.right<=bounds.right+.01&&r.bottom<=bounds.bottom+.01,JSON.stringify({display,r,bounds}));
  for(const id of ids){const el=a.get(id);if(a.ctx.getComputedStyle(el).display==='none')continue;A(!overlap(r,el.getBoundingClientRect()),JSON.stringify({display,r,id,block:el.getBoundingClientRect()}));}
  A(display.includes('РЕНДЕР '+a.ctx.canvas.width+'×'+a.ctx.canvas.height)&&display.includes('ЭКРАН '+Math.round(v.width)+'×'+Math.round(v.height)));
 }else A.match(display,/^\d+ FPS$/);
 return detail;
}
const ev=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
const rows=[];let defaultCases=0,held=0,clipped=0,rotated=0,custom=0,fallback=0,details=0,off=0;
for(const [w,h,safe] of [[320,568,[20,0,0,0]],[844,390,[0,47,21,47]]])for(const hand of ['right','left'])for(const mode of ['floating','fixed']){
 const cfg=harness(w,h,safe).run(`MobileControls.defaults(${hand==='left'})`);cfg.mode=mode;
 const vv={offsetLeft:0,offsetTop:0,width:w,height:h},a=harness(w,h,safe,cfg,vv),reads=install(a),stable=()=>JSON.stringify(['dash','ultimate','pause','mobileStick'].map(id=>a.get(id).style)),before=stable(),saved=a.storage.get('grimborn_3d_solo_controls_v1');
 a.ctx.gameSettings.fps=false;const r0=reads();a.run('showFpsSample(60)');A.equal(reads(),r0);A.equal(a.ctx.fpsCounter.textContent,'60 FPS');off++;
 a.ctx.gameSettings.fps=true;a.run('showFpsSample(60)');A(verify(a,true));A.equal(stable(),before);defaultCases++;
 const q=a.run('MobileControls.apply()'),j=q.l.joystick,x=j.x+q.b.left,y=j.y+q.b.top,handlers=a.get('game').handlers;
 handlers.pointerdown(ev(11,x,y));A(a.ctx.stick?.id===11);handlers.pointermove(ev(11,x+12,y+4));A(a.ctx.mx>.1);
 const heldStyle=stable();a.run('showFpsSample(59)');A(verify(a,true));A.equal(stable(),heldStyle);A.equal(a.ctx.stick.id,11);held++;
 a.get('dash').handlers.pointerdown(ev(12,0,0));a.get('ultimate').handlers.pointerdown(ev(13,0,0));A.equal(a.ctx.dashes,1);A.equal(a.ctx.ults,1);handlers.pointerup(ev(11,x,y));
 // Actual MobileControls resize/scroll path, modeled visual viewport.
 Object.assign(vv,{offsetLeft:8,offsetTop:8,width:w-16,height:h-40});a.viewportHandlers.resize();
 a.ctx.canvas.width=w*1.25|0;a.ctx.canvas.height=h*1.25|0;a.ctx.gameSettings.renderResolution='sharp';let b=stable();a.run('showFpsSample(30)');verify(a);A.equal(stable(),b);clipped++;
 // Actual layout orientation switch plus same diagnostic sample.
 Object.assign(vv,{offsetLeft:0,offsetTop:0,width:h,height:w});a.resize(h,w,[0,0,0,0]);a.ctx.canvas.width=h;a.ctx.canvas.height=w;let r=stable();a.run('showFpsSample(45)');verify(a);A.equal(stable(),r);rotated++;
 A.equal(a.storage.get('grimborn_3d_solo_controls_v1'),saved);
 rows.push({w,h,mode,hand,default:true});
}
// Adversarial custom positions/max dimensions, both actual action prompts.
for(const [w,h,safe] of [[320,568,[20,0,0,0]],[844,390,[0,47,21,47]],[300,220,[0,0,0,0]],[181,181,[0,0,0,0]]])for(const mode of ['floating','fixed'])for(let n=0;n<16;n++){
 const cfg=harness(w,h,safe).run('MobileControls.defaults()');cfg.mode=mode;let seed=123+n*97;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const q of Object.values(cfg.controls)){q.x=n<5?.5:R();q.y=n<5?.5:R();q.size=1000;}
 const vv={offsetLeft:0,offsetTop:0,width:w,height:h},a=harness(w,h,safe,cfg,vv);install(a);
 a.toggle('sideQuestInteract',true,'ОСМОТРЕТЬ');a.toggle('portalEnter',true,'ПОРТАЛ');const before=JSON.stringify(['dash','ultimate','pause','mobileStick','portalEnter','sideQuestInteract'].map(id=>a.get(id).style)),saved=a.storage.get('grimborn_3d_solo_controls_v1');
 a.run('showFpsSample(27)');if(verify(a))details++;else fallback++;
 A.equal(JSON.stringify(['dash','ultimate','pause','mobileStick','portalEnter','sideQuestInteract'].map(id=>a.get(id).style)),before);A.equal(a.storage.get('grimborn_3d_solo_controls_v1'),saved);custom++;
}
A(defaultCases===8&&held===8&&custom===128&&fallback>0&&details>0);console.log(JSON.stringify({defaultCases,held,clipped,rotated,custom,details,fallback,off,cssMeasure:'Native monospace metrics + conservative 7px/character; actual CSS layout modeled only',physicalIPhone:false},null,2));
