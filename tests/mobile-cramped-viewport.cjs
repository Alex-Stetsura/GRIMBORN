// Actual MobileControls/input source with modeled CSS geometry. A reduced
// visualViewport is emulated; this is not physical iPhone/Safari testing.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const raw=fs.readFileSync(path.join(__dirname,'mobile-layout-stability.cjs'),'utf8').split('const overlap=')[0].replace("root=path.resolve(__dirname,'..');","root=rootOverride;");
const harness=new Function('require','__dirname','rootOverride',raw+';return harness;')(require,__dirname,root);
const ids=['joystick','dash','ultimate','pause'];
const limits={joystick:[80,150],dash:[56,104],ultimate:[56,104],pause:[44,68]};
function isClear(l,w,h){return ids.every((id,i)=>{const a=l[id],r=a.size/2;return a.x-r>=6.999&&a.y-r>=6.999&&a.x+r<=w-6.999&&a.y+r<=h-6.999&&ids.slice(i+1).every(j=>{const b=l[j];return Math.hypot(a.x-b.x,a.y-b.y)>=r+b.size/2+7.999;});});}
const defaultCtx=harness(390,844).ctx;
// Exact pre-fix placement is retained for every already-valid layout. The
// oracle expresses the old geometry rules, including the unsafe fallback.
function oldLayout(settings,w,h,preferred=null){
 const out={},order=preferred?[preferred,...ids.filter(i=>i!==preferred)]:ids,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 for(const id of order){const q=settings.controls[id],size=clamp(q.size,limits[id][0],Math.min(limits[id][1],Math.min(w,h)*.46)),r=size/2,pad=7;
  const loX=r+pad,hiX=Math.max(loX,w-r-pad),loY=r+pad,hiY=Math.max(loY,h-r-pad),cx=clamp(q.x*w,loX,hiX),cy=clamp(q.y*h,loY,hiY);
  const clear=(x,y)=>Object.values(out).every(v=>Math.hypot(x-v.x,y-v.y)>=r+v.size/2+8);
  let best=clear(cx,cy)?{x:cx,y:cy}:null,dist=Infinity;
  if(!best)for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){const x=loX+(hiX-loX)*i/24,y=loY+(hiY-loY)*j/24,d=(x-cx)**2+(y-cy)**2;if(d<dist&&clear(x,y)){best={x,y};dist=d;}}
  out[id]={...(best||{x:cx,y:cy}),size};
 }return out;
}
const ev=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
let count=0,repaired=0,parity=0;
for(const [w,h] of [[300,220],[320,240],[290,205],[240,240],[181,181],[186,300],[300,186],[320,568],[390,844],[844,390],[568,210],[230,320]])for(const fixed of [true,false])for(const left of [true,false])for(let n=0;n<40;n++){
 const cfg=defaultCtx.MobileControls.defaults(left);cfg.mode=fixed?'fixed':'floating';let seed=123+n*17;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [id,q] of Object.entries(cfg.controls)){q.x=n<10?.5:R();q.y=n<10?.5:R();q.size=n<20?limits[id][1]:limits[id][0]+R()*(limits[id][1]-limits[id][0]);}
 const preferred=n%3===0?ids[n%4]:null,original=oldLayout(cfg,w,h,preferred),candidate=defaultCtx.MobileControls.layout(cfg,w,h,preferred);
 A(isClear(candidate,w,h),`overlapping/clipped controls at ${w}x${h}: ${JSON.stringify(candidate)}`);
 for(const id of ids){A(candidate[id].size>=limits[id][0]);A(candidate[id].size<=original[id].size+1e-8);}
 if(isClear(original,w,h)){A.equal(JSON.stringify(candidate),JSON.stringify(original),'existing valid layout must stay exact');parity++;}else {const q=candidate.pause;for(const id of ids.slice(0,3)){const p=candidate[id];A(Math.hypot(Math.max(0,Math.abs(p.x-q.x)-q.size/2),Math.max(0,Math.abs(p.y-q.y)-q.size/2))>=p.size/2+7.999,"cramped fallback also clears full pause hit box");}repaired++;}
 count++;
}
A(repaired>0&&parity>0);
// Full actual input geometry path: same saved layout and orientation, temporary
// shrink of browser-visible rectangle to a cramped nonempty area, then restore.
let live=0;
for(const [w,h,safe,initial,shrink] of [
 [390,844,[47,0,34,0],{offsetLeft:0,offsetTop:0,width:390,height:844},{offsetLeft:45,offsetTop:200,width:300,height:220}],
 [844,390,[0,47,21,47],{offsetLeft:0,offsetTop:0,width:844,height:390},{offsetLeft:280,offsetTop:80,width:290,height:205}]
])for(const left of [true,false])for(const fixed of [true,false]){
 const cfg=defaultCtx.MobileControls.defaults(left);cfg.mode=fixed?'fixed':'floating';for(const [id,q] of Object.entries(cfg.controls)){q.x=.5;q.y=.5;q.size=limits[id][1];}
 const vv={...initial},a=harness(w,h,safe,cfg,vv),before=a.run('MobileControls.apply()'),saved=a.storage.get('grimborn_3d_solo_controls_v1'),j=before.l.joystick;
 const px=j.x+before.b.left,py=j.y+before.b.top,handlers=a.get('game').handlers;
 handlers.pointerdown(ev(11,px,py));A(a.ctx.stick?.id===11);handlers.pointermove(ev(11,px+12,py+4));A(a.ctx.mx>.1);
 Object.assign(vv,shrink);a.viewportHandlers.resize();const small=a.run('MobileControls.apply()');A.equal(small.b.width,shrink.width);A.equal(small.b.height,shrink.height);A(isClear(small.l,small.b.width,small.b.height));
 A.equal(a.ctx.stick,null,'overlapped or reduced old held ring is released, not teleported');A.equal(a.ctx.mx,0);
 for(const id of ['dash','ultimate','pause']){const el=a.get(id),r=el.getBoundingClientRect();A(r.left>=small.b.left+6.99&&r.top>=small.b.top+6.99&&r.right<=small.b.left+small.b.width-6.99&&r.bottom<=small.b.top+small.b.height-6.99);}
 a.get('dash').handlers.pointerdown(ev(21,0,0));a.get('ultimate').handlers.pointerdown(ev(22,0,0));A.equal(a.ctx.dashes,1);A.equal(a.ctx.ults,1);
 A.equal(a.storage.get('grimborn_3d_solo_controls_v1'),saved,'temporary size must not change saved layout');
 Object.assign(vv,initial);a.viewportHandlers.resize();const after=a.run('MobileControls.apply()');A.equal(JSON.stringify(after),JSON.stringify(before),'original control positions and sizes restore exactly');A.equal(a.storage.get('grimborn_3d_solo_controls_v1'),saved);live++;
}
console.log({layouts:count,repaired,exactNormalParity:parity,shrinkRestoreCases:live,physicalIPhone:false});
