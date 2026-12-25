const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),http=require("http"),{chromium}=require("playwright"),root=path.join(__dirname,"..");
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{const u=new URL(req.url,"http://127.0.0.1"),f=path.resolve(root,"."+u.pathname);if(!f.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.setHeader("content-type",mime[path.extname(f)]||"application/octet-stream");res.end(fs.readFileSync(f));});
const old={gold:987654,health:25},seed={gold:321,kills:5,best:15,morbiusHero:true};
const variants=[[390,844,"index.html",0,false],[844,390,"play.html",1,true],[390,844,"play.html",2,true],[844,390,"index.html",3,false],[320,568,"index.html",8,true],[568,320,"play.html",9,false]];
const layout=page=>page.evaluate(()=>{
 const p=document.querySelector("#panel"), rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 const buttons=Array.from(document.querySelectorAll(".dot-exp-start,.dot-hunt-start,.dot-plan-reference summary")).map(e=>({label:e.textContent.trim(),...rect(e)}));
 return {panel:rect(p),w:innerWidth,h:innerHeight,clientWidth:p.clientWidth,scrollWidth:p.scrollWidth,clientHeight:p.clientHeight,scrollHeight:p.scrollHeight,scroll:p.scrollTop,buttons};
});
function fit(l){assert(l.scrollWidth<=l.clientWidth+1,JSON.stringify(l));for(const b of l.buttons){assert(b.height>=44&&b.width>=44,JSON.stringify(l));assert(b.x>=l.panel.x&&b.right<=l.panel.right+1&&b.y>=l.panel.y&&b.bottom<=l.panel.bottom+1,JSON.stringify(l));assert(b.bottom<=l.h&&b.right<=l.w,JSON.stringify(l));}assert(l.scrollHeight<=l.clientHeight+1,"collapsed plan requires unwanted scroll "+JSON.stringify(l))}
async function walk(page,point){return page.evaluate(point=>{const s=DotExpedition.snapshot(),t=point==="near"?s.sites[0]:s[point];let stuck=0,lastD=Infinity;for(let i=0;i<1800&&dist(p,t)>32;i++){if(state==="upgrade"){selectSkill(0);continue;}if(state!=="play")return false;const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);stuck=d>=lastD-.01?stuck+1:0;const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);lastD=d;mx=Math.cos(angle);my=Math.sin(angle);update(.05);}mx=my=0;update(.01);return state==="play"&&dist(p,t)<=42;},point);}
async function swipe(page,ctx){
 const before=await layout(page);if(before.scrollHeight<=before.clientHeight+1)return false;
 const s=await ctx.newCDPSession(page),x=Math.round((before.panel.x+before.panel.right)/2),y=Math.floor(Math.min(before.panel.bottom-12,before.h-15)),end=Math.ceil(before.panel.y+20),n=10;
 await s.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
 for(let i=1;i<=n;i++){await s.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y:Math.round(y+(end-y)*i/n)}]});await page.waitForTimeout(18);}
 await s.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await page.waitForTimeout(300);const after=await layout(page);assert(after.scroll>before.scroll,"native touch should scroll the open notes "+JSON.stringify({before,after}));return true;
}
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;try{
for(const [w,h,entry,id,hunt] of variants){
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/tmp/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--single-process"]});
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true}),page=await ctx.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url())});await page.addInitScript(({old,seed})=>{localStorage.setItem("grimveil_test_save_v1",JSON.stringify(old));localStorage.setItem("grimveil_dot_save_v1",JSON.stringify(seed));localStorage.setItem("grimveil_dot_settings_v1",JSON.stringify({music:false,sfx:false,particles:false}));},{old,seed});
 await page.goto("http://127.0.0.1:"+server.address().port+"/"+entry,{waitUntil:"load"});await page.waitForFunction(()=>typeof DotExpedition!=="undefined");
 await page.locator("button.opening-screen").tap();await page.locator("button.dashboard-hero").tap();await page.locator('button.hero-card[onclick="selectHero('+id+')"]').tap();await page.locator("button.title-start").tap();
 await page.locator("button.dot-exp-menu").tap();await page.waitForFunction(()=>state==="dotBrief");assert.equal(await page.locator("#dot-plan-heading").textContent(),"ПЛАН ВЫЛАЗКИ");assert.match(await page.locator(".dot-exp-brief").innerText(),/ЗАБЫТЫЙ ТРАКТ/);
 const name=await page.evaluate(()=>heroes[hero][0]),difficulty=await page.evaluate(()=>diff[level][0]);assert.match(await page.locator(".dot-plan-meta").innerText(),new RegExp(name));assert.match(await page.locator(".dot-plan-meta").innerText(),new RegExp(difficulty));
 assert.equal(await page.locator(".dot-plan-samples li").count(),3);assert.match(await page.locator(".dot-plan-samples").innerText(),/\+8%[\s\S]*\+15%[\s\S]*\+25%/);assert.match(await page.locator(".dot-plan-risk").innerText(),/40%[\s\S]*65%/);
 assert.equal(await page.locator(".dot-plan-reference").evaluate(e=>e.open),false);assert.equal(await page.locator(".dot-plan-reference-body").isVisible(),false);fit(await layout(page));
 await page.screenshot({path:path.join(root,"QA",`dot-kit-${w}x${h}-${id}-collapsed.png`)});
 // Native disclosure, no gameplay start. Real touchscreen scroll where needed.
 await page.locator(".dot-plan-reference summary").tap();assert.equal(await page.locator(".dot-plan-reference").evaluate(e=>e.open),true);assert.equal(await page.locator(".dot-plan-reference-body article").count(),4);assert.match(await page.locator(".dot-plan-reference-body").innerText(),/Пролом[\s\S]*Камень-свидетель[\s\S]*Потерянная тень[\s\S]*Пепельная чаша/);
 assert.equal(await page.evaluate(()=>state),"dotBrief");await page.screenshot({path:path.join(root,"QA",`dot-kit-${w}x${h}-${id}-notes.png`)});
 await page.locator("#dot-kit-sealed").tap();
 assert.equal(await page.locator("#dot-kit-sealed").getAttribute("aria-pressed"),"true");
 assert.match(await page.locator(".dot-plan-samples").innerText(),/\+4%[\s\S]*\+8%[\s\S]*\+13%/);
 assert.match(await page.locator("#dot-plan-kit-risk").innerText(),/50%/);
 await page.locator("#dot-kit-plain").tap();assert.match(await page.locator(".dot-plan-samples").innerText(),/\+8%[\s\S]*\+15%[\s\S]*\+25%/);
 const scrolled=await swipe(page,ctx);
 // Resize the opened screen itself; native details state survives, no sideways scrolling.
 await page.setViewportSize({width:h,height:w});await page.waitForTimeout(100);assert.equal(await page.locator(".dot-plan-reference").evaluate(e=>e.open),true);let l=await layout(page);assert(l.scrollWidth<=l.clientWidth+1,JSON.stringify(l));
 await page.locator(".dot-plan-reference summary").tap();await page.locator(".dot-exp-start").scrollIntoViewIfNeeded();fit(await layout(page));await page.setViewportSize({width:w,height:h});await page.waitForTimeout(100);fit(await layout(page));
 // Back to dashboard and reopen: collapsed default remains clean.
 await page.locator(".dot-exp-brief .gv-back").tap();await page.waitForFunction(()=>state==="menu");await page.locator("button.dot-exp-menu").tap();assert.equal(await page.locator(".dot-plan-reference").evaluate(e=>e.open),false);
 await page.locator(".dot-plan-reference summary").tap();
 assert.equal(await page.locator("#dot-kit-plain").getAttribute("aria-pressed"),"true");
 await page.locator("#dot-kit-sealed").tap();await page.locator(".dot-plan-reference summary").tap();
 await page.locator(".dot-exp-start").scrollIntoViewIfNeeded();fit(await layout(page));
 await page.screenshot({path:path.join(root,"QA",`dot-kit-${w}x${h}-${id}-selected.png`)});
 const action=page.locator(hunt?".dot-hunt-start":".dot-exp-start");await action.tap();await page.waitForFunction(()=>DotExpedition.active()&&state==="play");const mode=await page.evaluate(()=>DotExpedition.hunterSnapshot()?.phase??null);assert.equal(mode,hunt?"armed":null);assert.equal(await page.evaluate(()=>DotExpedition.snapshot().kit),"sealed");
 // Touch pause before and after the crossing; summaries reflect real game state.
 const summary=async(veil)=>{await page.locator("#pause").tap();await page.waitForFunction(()=>state==="pause");const expected=await page.evaluate(()=>({hp:Math.ceil(Math.max(0,p.hp))+"/"+Math.ceil(p.max),samples:DotExpedition.snapshot().carried+"/3",pressure:DotExpedition.inVeil()?Math.floor(DotExpedition.snapshot().pressure)+"%":"Вне Завесы",time}));for(const k of ["hp","samples","pressure"])assert.equal(await page.locator('[data-dot-summary="'+k+'"]').textContent(),expected[k]);assert.match(await page.locator('[data-dot-summary="route"]').textContent(),new RegExp(veil?"Осадок|Обратный проход":"Завеса"));assert.match(await page.locator('[data-dot-summary="route"]').textContent(),/Футляр/);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>time),expected.time);};
 await summary(false);await page.locator(".dot-map-open").tap();await page.locator(".dot-exp-map .gv-back").tap();assert.equal(await page.locator(".dot-run-summary").isVisible(),true);await page.getByRole("button",{name:"ПРОДОЛЖИТЬ",exact:true}).tap();
 assert(await walk(page,"gate"));await page.locator("#dotExpAction").tap();await page.waitForFunction(()=>DotExpedition.inVeil());assert(await walk(page,"near"));await page.locator("#dotExpAction").tap();await summary(true);
 await page.screenshot({path:path.join(root,"QA",`dot-kit-${w}x${h}-${id}-pause.png`)});
 await page.locator(".pause-exit").tap();await page.getByRole("button",{name:"ОСТАТЬСЯ",exact:true}).tap();assert.equal(await page.locator(".dot-run-summary").isVisible(),true);await page.getByRole("button",{name:"ПРОДОЛЖИТЬ",exact:true}).tap();assert(await walk(page,"exit"));await page.locator("#dotExpAction").tap();assert(await walk(page,"camp"));await page.locator("#dotExpAction").tap();await page.waitForFunction(()=>state==="over");
 const settled=await page.evaluate(()=>({rec:FieldJournal.snapshot().recent[0],old:JSON.parse(localStorage.getItem("grimveil_test_save_v1")),save:JSON.parse(localStorage.getItem("grimveil_dot_save_v1"))}));assert.equal(settled.rec.samples,1);assert.equal(settled.rec.kit,"sealed");
 assert.match(await page.locator(".dot-exp-result").innerText(),/Серебряный футляр/);
 await page.getByRole("button",{name:"ПОЛЕВОЙ ЖУРНАЛ",exact:true}).tap();
 assert.match(await page.locator(".field-expedition-record").first().innerText(),/серебряный футляр/);assert.deepEqual(settled.old,old);assert.deepEqual(settled.save,seed);assert.equal(errors.length,0,errors.join("\n"));console.log("PASS actual mobile kit choice, toggle/reset, both modes, collapsed plan, pause, real return and journal",entry,w,h,id,hunt?"hunt":"normal","touch scroll",scrolled);
 await browser.close();browser=null;
}
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
