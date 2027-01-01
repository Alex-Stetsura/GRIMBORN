const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),http=require("http"),{chromium}=require("playwright"),root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/grimborn-ending-coda-browser";
fs.mkdirSync(out,{recursive:true});
const types={".html":"text/html",".css":"text/css",".js":"application/javascript",".png":"image/png",".webp":"image/webp",".svg":"image/svg",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{try{
 const p=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname));if(!p.startsWith(root+"/")){res.writeHead(403);res.end();return;}
 res.writeHead(200,{"Content-Type":types[path.extname(p)]||"application/octet-stream"});fs.createReadStream(p).on("error",()=>res.end()).pipe(res);
 }catch(e){res.writeHead(404);res.end();}});
(async()=>{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const port=server.address().port;
 const b=await chromium.launch({executablePath:"/usr/bin/chromium",headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const rows=[];
 try{
 for(const [width,height] of [[390,844],[844,390]])for(const [id,title,sourceLabel,targetLabel] of [["release","Разбить Печать","Поднять осколки Печати","Оставить осколки у могилы"],["keep","Хранить добровольный огонь","Взять полено","Поддержать огонь"],["take","Принять власть Бездны","Поднять целую Печать","Принять Печать под свою ответственность"]]){
  const ctx=await b.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.goto("http://127.0.0.1:"+port+"/index.html",{waitUntil:"load",timeout:120000});
  await page.waitForFunction(()=>typeof CampaignStory!=="undefined"&&typeof EndingCoda!=="undefined"&&typeof GuardianCinematic!=="undefined",{timeout:30000});
  // Controlled prior-clear QA fixture, not user gameplay. Final actual UI
  // choice, stage interaction and persisted result use browser controls.
  await page.evaluate(()=>{main();for(let i=0;i<8;i++)CampaignProgress.recordClear(i);openStoryJournal();StoryUI.read("m7-clear");StoryUI.next();StoryUI.next();});
  await page.getByRole("button",{name:new RegExp(title)}).click();
  await page.getByRole("button",{name:"ПРОПУСТИТЬ",exact:true}).click();
  await page.getByRole("button",{name:/ПОСЛЕДНИЙ ПОСТУПОК/}).click();
  await page.waitForFunction(()=>EndingCoda.stateName()==="ready"&&!!EndingCoda.points());
  await page.waitForTimeout(1000);
  const coda=page.locator("#endingCodaAction"),before=await page.evaluate(()=>({save:JSON.stringify(save),raw:localStorage.getItem("grimborn_3d_solo_save_v1")}));
  A.equal(await coda.textContent(),sourceLabel);A(!await coda.isDisabled());
  await page.screenshot({path:path.join(out,width+"-"+id+"-before.png")});
  async function tap(which){const x=await page.evaluate(which=>{const p=EndingCoda.points(),r=document.getElementById("storySceneCanvas").getBoundingClientRect(),q=p[which];return {x:r.left+q.x/p.w*r.width,y:r.top+q.y/p.h*r.height};},which);await page.touchscreen.tap(x.x,x.y);return x;}
  const sourcePos=await tap("source");await page.waitForFunction(()=>EndingCoda.stateName()==="selected");A.equal(await coda.textContent(),targetLabel);
  const intermediate=await page.evaluate(()=>({save:JSON.stringify(save),raw:localStorage.getItem("grimborn_3d_solo_save_v1")}));A.deepEqual(intermediate,before);
  const targetPos=await tap("target");await page.waitForFunction(()=>EndingCoda.stateName()==="moving");
  await page.waitForTimeout(280);await page.screenshot({path:path.join(out,width+"-"+id+"-moving.png")});
  await page.waitForFunction(()=>EndingCoda.stateName()==="done");
  A(await coda.isDisabled());A.equal(await coda.textContent(),"ПОСТУПОК ЗАВЕРШЁН");
  const receipt=await page.evaluate(()=>({save:JSON.parse(JSON.stringify(save)),raw:JSON.parse(localStorage.getItem("grimborn_3d_solo_save_v1")),record:EndingCoda.record(),ending:CampaignStory.ending()}));
  A.equal(receipt.record,id);A.equal(receipt.raw.story.endingCoda,id);A.equal(receipt.ending,id);
  const plain=JSON.parse(JSON.stringify(receipt.save));delete plain.story.endingCoda;A.deepEqual(plain,JSON.parse(before.save));
  await page.waitForTimeout(250);await page.screenshot({path:path.join(out,width+"-"+id+"-after.png")});
  await page.getByRole("button",{name:"К ЛЕТОПИСИ",exact:true}).click();await page.getByRole("button",{name:/ПОСЛЕДНИЙ ПОСТУПОК/}).click();
  await page.waitForFunction(()=>EndingCoda.stateName()==="done");A(await page.locator("#endingCodaAction").isDisabled());
  A.deepEqual(errors,[]);
  rows.push({viewport:[width,height],id,sourcePos,targetPos,actualTouch:true,actionLabels:[sourceLabel,targetLabel],exactOnlyRecord:true,receipt:id,revisit:true,pageErrors:errors});
  console.log("PASS browser",width,height,id,JSON.stringify({sourcePos,targetPos}));
  await ctx.close();
 }
 }finally{await b.close();server.close();}
 fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(rows,null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
