const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),http=require("http"),{chromium}=require("playwright"),root=path.join(__dirname,"..");
const mime={".html":"text/html",".js":"application/javascript",".css":"text/css",".webp":"image/webp",".png":"image/png",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{const u=new URL(req.url,"http://127.0.0.1"),f=path.resolve(root,"."+u.pathname);if(!f.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(f)){res.writeHead(404);res.end();return;}res.setHeader("Content-Type",mime[path.extname(f)]||"application/octet-stream");res.end(fs.readFileSync(f));});
const old={gold:987654,health:25},seed={gold:321,kills:5,best:15,morbiusHero:true};
async function walk(page,point){
 return page.evaluate(point=>{
  const q=DotExpedition.snapshot(),t=point.startsWith("sample")?q.sites[Number(point.slice(6))]:q[point];let n=0;
  for(;n<900&&Math.hypot(p.x-t.x,p.y-t.y)>36;n++){
   if(state==="upgrade"){selectSkill(0);continue;}
   if(state!=="play")return false;
   const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy);mx=dx/l;my=dy/l;update(.05);
  }
  mx=my=0;update(.01);return state==="play"&&dist(p,t)<=42;
 },point);
}
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
try{for(const [w,h,entry,id] of [[390,844,"index.html",0],[844,390,"play.html",1],[390,844,"play.html",2],[844,390,"index.html",3],[390,844,"index.html",8],[844,390,"play.html",9]]){
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||"/tmp/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--single-process"]});
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true}),page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));page.on("response",x=>{if(x.status()>=400)errors.push(x.status()+" "+x.url());});
 await page.addInitScript(({old,seed})=>{if(localStorage.getItem("grimveil_dot_save_v1"))return;localStorage.setItem("grimveil_test_save_v1",JSON.stringify(old));localStorage.setItem("grimveil_dot_save_v1",JSON.stringify(seed));localStorage.setItem("grimveil_dot_settings_v1",JSON.stringify({music:false,sfx:false,particles:false}));},{old,seed});
 await page.goto("http://127.0.0.1:"+server.address().port+"/"+entry,{waitUntil:"load"});await page.waitForFunction(()=>typeof DotExpedition!=="undefined"&&typeof enterOpening==="function");
 await page.locator("button.opening-screen").tap();await page.locator("button.dashboard-hero").tap();await page.locator('button.hero-card[onclick="selectHero('+id+')"]').tap();await page.locator("button.title-start").tap();assert.equal(await page.evaluate(()=>hero),id);await page.locator("button.dot-exp-menu").tap();assert.match(await page.locator(".dot-exp-brief").innerText(),/ЗАБЫТЫЙ ТРАКТ/);
 await page.locator("button.dot-exp-start").tap();await page.waitForFunction(()=>DotExpedition.active()&&state==="play");
 assert(await walk(page,"gate"),"actual outbound walk");const action=page.locator("#dotExpAction");await action.waitFor({state:"visible"});assert.match(await action.innerText(),/ВОЙТИ В ЗАВЕСУ/);
 const actionRect=await action.boundingBox();assert(actionRect.width>=44&&actionRect.height>=44&&actionRect.x>=0&&actionRect.y>=0&&actionRect.x+actionRect.width<=w&&actionRect.y+actionRect.height<=h);
 const overlaps=(a,b)=>a&&b&&a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
 assert(!overlaps(actionRect,await page.locator("#dash").boundingBox()),"action and dash have separate tap targets");
 assert(!overlaps(await page.locator("#stats").boundingBox(),await page.locator("#timer").boundingBox()),"HUD text not overlapping");
 await page.screenshot({path:path.join(root,"dot-exp-gate-"+w+"-"+entry+".png")});
 await action.tap();await page.waitForFunction(()=>DotExpedition.inVeil());assert(await page.locator("#dotExpDistortion").isVisible());
 await page.locator("#pause").tap();assert(await page.locator(".dot-exp-pause").isVisible());assert(!(await action.isVisible()));
 const pressure=await page.evaluate(()=>DotExpedition.snapshot().pressure);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>DotExpedition.snapshot().pressure),pressure);
 await page.getByRole("button",{name:"ПРОДОЛЖИТЬ",exact:true}).tap();await page.waitForFunction(()=>state==="play");
 assert(await walk(page,"sample0"),"actual first sample walk");await action.tap();assert.equal(await page.evaluate(()=>DotExpedition.snapshot().samples.length),1);
 assert(await walk(page,"sample1"),"actual second sample walk");await action.tap();assert.equal(await page.evaluate(()=>DotExpedition.snapshot().samples.length),2);
 assert(await walk(page,"echo"),"actual marker walk");assert.match(await action.innerText(),/ПРОЧИТАТЬ ЭХО/);
 const markerRect=await action.boundingBox();assert(markerRect.width>=44&&markerRect.height>=44&&!overlaps(markerRect,await page.locator("#dash").boundingBox()));
 await page.screenshot({path:path.join(root,"dot-echo-marker-"+w+"-"+id+".png")});
 const pressureBefore=await page.evaluate(()=>DotExpedition.snapshot().pressure);await action.tap();await page.waitForFunction(()=>DotExpedition.snapshot().echoListening!==null);assert.match(await action.innerText(),/ОТМЕНА/);
 await page.locator("#pause").tap();assert(!(await action.isVisible()));const channel=await page.evaluate(()=>DotExpedition.snapshot().echoListening);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>DotExpedition.snapshot().echoListening),channel);
 await page.getByRole("button",{name:"ПРОДОЛЖИТЬ",exact:true}).tap();await page.waitForFunction(()=>state==="play");
 await page.screenshot({path:path.join(root,"dot-echo-channel-"+w+"-"+id+".png")});
 const read=await page.evaluate(()=>{for(let i=0;i<100&&!DotExpedition.snapshot().echoRead;i++){if(state==='upgrade'){selectSkill(0);continue;}if(state!=='play')return false;if(DotExpedition.snapshot().echoListening===null){if(!DotExpedition.interact())return false;}update(.05);}return DotExpedition.snapshot().echoRead;});assert(read,"real engine read during normal combat");
 assert(await page.evaluate(p=>DotExpedition.snapshot().pressure>p,pressureBefore));assert.equal(await page.evaluate(()=>FieldJournal.snapshot().echoFirst),undefined);assert(!(await action.isVisible()));
 assert(await walk(page,"exit"),"actual return walk");await action.tap();assert.equal(await page.evaluate(()=>DotExpedition.snapshot().phase),"return");assert.equal(await page.evaluate(()=>FieldJournal.snapshot().echoFirst),undefined);
 assert(await walk(page,"camp"),"actual camp walk");await action.tap();await page.waitForFunction(()=>state==="over");assert.match(await page.locator(".dot-exp-result").innerText(),/Эхо камня-свидетеля внесено/);
 await page.getByRole("button",{name:"ПОЛЕВОЙ ЖУРНАЛ",exact:true}).tap();assert.equal(await page.locator(".field-journal-entry").count(),1);assert.match(await page.locator(".field-journal-entry").innerText(),/Доставлено 2\/3.*эхо/);assert.match(await page.locator(".field-echo").innerText(),/Камень-свидетель.*Смотритель/s);
 await page.locator(".field-echo").scrollIntoViewIfNeeded();await page.screenshot({path:path.join(root,"dot-echo-journal-"+w+"-"+id+".png")});
 const result=await page.evaluate(()=>({journal:FieldJournal.snapshot(),old:JSON.parse(localStorage.getItem("grimveil_test_save_v1")),save:JSON.parse(localStorage.getItem("grimveil_dot_save_v1"))}));
 assert.equal(result.journal.recent[0].outcome,"return");assert.equal(result.journal.recent[0].echo,true);assert.equal(result.journal.echoFirst.hero,id);assert.deepEqual(result.old,old);assert.deepEqual(result.save,seed);
 await page.reload({waitUntil:"load"});await page.locator("button.opening-screen").tap();await page.locator("button.field-journal-link").tap();assert.equal(await page.locator(".field-journal-entry").count(),1);assert.deepEqual(await page.evaluate(()=>FieldJournal.snapshot()),result.journal);
 assert.equal(errors.length,0,errors.join("\n"));console.log("PASS actual Chromium mobile touch, collision walk, echo observation/pause, verified camp return/reload, no errors",entry,w,h,"hero",id);await browser.close();browser=null;
 }}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
