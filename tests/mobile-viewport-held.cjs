/* Controlled CSS geometry and actual input handlers; device/browser event
   ordering is modeled, not claimed as a physical Safari/iPhone test. */
const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2];A(baseline,"exact baseline checkout required");
const raw=fs.readFileSync(path.join(__dirname,"mobile-layout-stability.cjs"),"utf8").split("const overlap=")[0].replace("root=path.resolve(__dirname,'..');","root=rootOverride;");
const load=new Function("require","__dirname","rootOverride",raw+";return harness;"),oldHarness=load(require,__dirname,baseline),newHarness=load(require,__dirname,root);
const ev=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){this.prevented=true;}});
let cases=0,staleBaseline=0,clip=0,fixed=0,rotations=0,owner=0,heightOnly=0,overlaps=0;
for(const [w,h,safe,initial,shrink] of [
 [390,844,[47,0,34,0],{offsetLeft:0,offsetTop:0,width:390,height:844},{offsetLeft:0,offsetTop:8,width:390,height:790}],
 [844,390,[0,47,21,47],{offsetLeft:0,offsetTop:0,width:844,height:390},{offsetLeft:7,offsetTop:4,width:830,height:375}]
])for(const hand of ["left","right"]){
 const cfg=newHarness(w,h,safe).run(`MobileControls.defaults(${hand==="left"})`);
 function prepare(harness,mode="floating"){
  const cfg2=JSON.parse(JSON.stringify(cfg));cfg2.mode=mode;const vv={...initial},a=harness(w,h,safe,cfg2,vv),g=a.run("MobileControls.apply()");
  const x=mode==="fixed"?g.l.joystick.x+g.b.left:Math.round(w*.5),y=mode==="fixed"?g.l.joystick.y+g.b.top:Math.round(h*.42),handlers=a.get("game").handlers;
  handlers.pointerdown(ev(11,x,y));A(a.ctx.stick?.id===11);handlers.pointermove(ev(11,x+20,y+4));A(a.ctx.mx>.1);
  return{a,vv,x,y,handlers};
 }
 const before=prepare(oldHarness);Object.assign(before.vv,shrink);before.a.viewportHandlers.resize();
 A.equal(before.a.ctx.stick,null);before.handlers.pointermove(ev(11,before.x+30,before.y+4));A.equal(before.a.ctx.mx,0);staleBaseline++;
 const next=prepare(newHarness),{a,vv,x,y,handlers}=next,saved=a.storage.get("grimborn_3d_solo_controls_v1");
 const original=JSON.stringify(a.get("mobileStick").style),knob=JSON.stringify(a.get("mobileStickKnob").style),mx=a.ctx.mx;
 Object.assign(vv,shrink);a.viewportHandlers.resize();A.equal(a.ctx.stick.id,11);A.equal(a.ctx.mx,mx);A.equal(JSON.stringify(a.get("mobileStick").style),original);A.equal(JSON.stringify(a.get("mobileStickKnob").style),knob);
 // Duplicate then scroll with a second safe viewport change. Still the
 // same finger owner, stable actual visible ring, no invented movement.
 a.viewportHandlers.resize();vv.offsetTop+=3;vv.height-=3;a.viewportHandlers.scroll();
 A.equal(a.ctx.stick.id,11);A.equal(a.ctx.mx,mx);A.equal(JSON.stringify(a.get("mobileStick").style),original);
 const actionRects=["dash","ultimate","pause"].map(id=>a.get(id).getBoundingClientRect()),j=a.get("mobileStick").getBoundingClientRect();
 const bounds={left:Math.max(safe[3],vv.offsetLeft),top:Math.max(safe[0],vv.offsetTop),right:Math.min(w-safe[1],vv.offsetLeft+vv.width),bottom:Math.min(h-safe[2],vv.offsetTop+vv.height)};
 for(const r of actionRects){A(r.left>=bounds.left+6.99&&r.top>=bounds.top+6.99&&r.right<=bounds.right-6.99&&r.bottom<=bounds.bottom-6.99);A(Math.hypot((r.left+r.right-j.left-j.right)/2,(r.top+r.bottom-j.top-j.bottom)/2)>=(r.width+j.width)/2+7.999);}
 handlers.pointermove(ev(11,x+30,y+4));A(a.ctx.mx>mx);A.equal(a.ctx.stick.id,11);
 // Independent action pointer during the maintained joystick, including
 // wrong-pointer loss/cancel which must never stop the owner.
 a.get("dash").handlers.pointerdown(ev(12,0,0));a.get("ultimate").handlers.pointerdown(ev(13,0,0));A.equal(a.ctx.dashes,1);A.equal(a.ctx.ults,1);
 handlers.pointercancel(ev(12,0,0));handlers.lostpointercapture(ev(13,0,0));A.equal(a.ctx.stick.id,11);A(a.ctx.mx>mx);
 A.equal(a.storage.get("grimborn_3d_solo_controls_v1"),saved);owner++;
 // A genuinely clipped ring or a real layout rotation must end input.
 vv.offsetTop=0;vv.height=Math.max(181,Math.round(y-10));a.viewportHandlers.resize();A.equal(a.ctx.stick,null);A.equal(a.ctx.mx,0);clip++;
 const f=prepare(newHarness,"fixed");Object.assign(f.vv,shrink);f.a.viewportHandlers.resize();A.equal(f.a.ctx.stick,null);A.equal(f.a.ctx.mx,0);fixed++;
 const rot=prepare(newHarness);rot.a.resize(h,w,[0,0,0,0]);A.equal(rot.a.ctx.stick,null);A.equal(rot.a.ctx.mx,0);rotations++;
 // Safari can emit a window.resize for the same address-bar height change.
 // No width or orientation change and central ring is still safe.
 const bar=prepare(newHarness);bar.a.resize(w,h-12,safe);A.equal(bar.a.ctx.stick.id,11);A(bar.a.ctx.mx>.1);heightOnly++;
 // Find a genuine ring which is legal initially and still visible after
 // resize but the newly shifted action button would overlap it. Do not
 // preserve that pointer, because a visible control must remain reachable.
 const overlapCase=newHarness(w,h,safe,cfg,{...initial}),old=overlapCase.run("MobileControls.apply()");
 const target=newHarness(w,h,safe,cfg,{...shrink}).run("MobileControls.apply()");
 const radius=old.l.joystick.size/2,free=(cx,cy,g)=>["dash","ultimate","pause"].every(id=>Math.hypot(cx-g.l[id].x-g.b.left,cy-g.l[id].y-g.b.top)>=radius+g.l[id].size/2+8);
 let picked=null;
 for(let cx=target.b.left+radius+7;cx<target.b.left+target.b.width-radius-7&&!picked;cx+=2)for(let cy=target.b.top+radius+7;cy<target.b.top+target.b.height-radius-7&&!picked;cy+=2){
  if(cx<old.b.left+radius+7||cy<old.b.top+radius+7||cx>old.b.left+old.b.width-radius-7||cy>old.b.top+old.b.height-radius-7||!free(cx,cy,old)||free(cx,cy,target))continue;picked={cx,cy};
 }
 if(picked){const v={...initial},o=newHarness(w,h,safe,cfg,v),e=o.get("game").handlers;e.pointerdown(ev(61,picked.cx,picked.cy));A(o.ctx.stick?.id===61);Object.assign(v,shrink);o.viewportHandlers.resize();A.equal(o.ctx.stick,null);overlaps++;}
 cases++;
}
// Full actual game state paths using native input/UI handlers, with only
// the visualViewport dimensions modeled. The Malkar dash and ultimate are
// actual mechanics, not the stub counters used in geometry tests above.
const full=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0]
 .replace("const ctx=vm.createContext({crypto:","const viewportHandlers={};const vv={width:viewport[0],height:viewport[1],offsetTop:0,offsetLeft:0,addEventListener(k,f){viewportHandlers[k]=f;}};const ctx=vm.createContext({visualViewport:vv,crypto:")
 .replace("return {run,get,storage,","return {vv,viewportHandlers,run,get,storage,");
const loadFull=new Function("require","__dirname",full+";return load;")(require,__dirname);
let life=0;
for(const viewport of [[390,844],[844,390]]){
 const a=loadFull(root,viewport),r=a.run,get=a.get,g=get("game").handlers,[w,h]=viewport,x=w*.5,y=h*.42;
 r("main();hero=7;map=0;level=0;save.morbius=true;start({cinematic:true})");
 A(r('state==="intro"&&p.dash===0'));g.pointerdown(ev(31,x,y));A(r("stick===null"));get("dash").handlers.pointerdown(ev(32,0,0));A(r("p.dash===0"));
 r("finishRunIntroduction();spawnCD=nextBoss=9999;p.need=1e9;p.ultimateReady=true;refreshHeroUltimateUI();update(.035)");
 A(r('state==="play"&&hero===7&&!$("dash").classList.contains("hidden")'));
 g.pointerdown(ev(31,x,y));g.pointermove(ev(31,x+20,y));A(r("stick.id===31&&mx>.1"));
 a.vv.height-=12;a.viewportHandlers.resize();A(r("stick.id===31&&mx>.1"));
 get("dash").handlers.pointerdown(ev(32,0,0));A(r("p.dash>0&&Malkar.echo()&&stick.id===31"));
 r("update(.035)");A.equal(get("dash").textContent,"НАЗАД");
 get("ultimate").handlers.pointerdown(ev(33,0,0));A(r("p.ultimateState&&stick.id===31"));
 g.pointercancel(ev(33,0,0));A(r("stick.id===31"));
 r("upgrade()");A(r('state==="upgrade"&&stick===null&&mx===0&&my===0'));g.pointermove(ev(31,x+30,y));A(r("mx===0"));
 r("selectSkill(0)");A(r('state==="play"&&stick===null'));
 g.pointerdown(ev(34,x,y));g.pointermove(ev(34,x+22,y));A(r("stick.id===34&&mx>.1"));
 r("pause()");A(r('state==="pause"&&stick===null&&mx===0'));r("resume()");
 g.pointerdown(ev(35,x,y));g.pointermove(ev(35,x+22,y));A(r("stick.id===35&&mx>.1"));
 r("main();hero=7;start({cinematic:true})");A(r('state==="intro"&&stick===null&&mx===0'));
 r("skipRunIntroduction();spawnCD=nextBoss=9999;p.need=1e9;update(.035)");A(r('state==="play"&&!$("dash").classList.contains("hidden")&&$("dash").textContent==="РЫВОК"'));
 life++;
}
console.log({cases,staleBaseline,owner,clip,fixed,rotations,heightOnly,overlaps,life,physicalIPhone:false});
