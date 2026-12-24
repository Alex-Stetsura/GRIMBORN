/* Development smoke test: two genuine Chromium contexts and manual code exchange.
 * Launch via node tests/coop-browser.js (requires local Playwright + Chromium).
 * This only exercises the experimental separate page; no campaign save.
 */
const assert=require("node:assert/strict"),path=require("node:path"),http=require("node:http"),fs=require("node:fs");
let chromium;try{chromium=require("playwright").chromium}catch{console.log("Optional browser test skipped: install Playwright + Chromium");process.exit(0);}
const root=path.resolve(__dirname,"..");
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,"."+new URL(req.url,"http://127.0.0.1").pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404).end();return;}
 res.writeHead(200,{"Content-Type":file.endsWith(".js")?"text/javascript":file.endsWith(".css")?"text/css":"text/html"});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 let browser;
 try{
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve)});
  browser=await chromium.launch({...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{},headless:true,args:["--no-sandbox"]});
  const contexts=await Promise.all([browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true}),browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true})]);
  const [host,guest]=await Promise.all(contexts.map(c=>c.newPage())),errors=[];
  for(const page of [host,guest])page.on("pageerror",error=>errors.push(String(error)));
  const url="http://127.0.0.1:"+server.address().port+"/coop.html";
  await Promise.all([host.goto(url),guest.goto(url)]);
  await host.getByRole("button",{name:"Локальная тренировка · с ИИ"}).click();
  await host.waitForFunction(()=>document.querySelector("#tick").textContent.startsWith("Кадр ")&&Number(document.querySelector("#tick").textContent.split(" ")[1])>25,{},{timeout:5000});
  assert.match(await host.locator("#status").textContent(),/сети нет/);
  await host.getByRole("button",{name:"Сбросить"}).click();
  await host.getByRole("button",{name:"Создать комнату"}).click();
  await host.locator("#outgoing").waitFor({state:"visible",timeout:20000});
  const offer=await host.locator("#outgoing").inputValue();assert(offer.startsWith("GB1."));
  await guest.getByRole("button",{name:"Присоединиться"}).click();await guest.locator("#incoming").fill(offer);
  await guest.getByRole("button",{name:"Создать ответ"}).click();
  await guest.locator("#outgoing").waitFor({state:"visible",timeout:20000});
  const answer=await guest.locator("#outgoing").inputValue();assert(answer.startsWith("GB1."));
  await host.locator("#incoming").fill(answer);await host.getByRole("button",{name:"Подключить гостя"}).click();
  for(const page of [host,guest])await page.waitForFunction(()=>document.querySelector("#status").textContent.startsWith("Связь установлена"),{},{timeout:20000});
  const getCanvas=page=>page.locator("#field").evaluate(e=>e.toDataURL());
  const before=await Promise.all([host,guest].map(getCanvas));
  // Guest moves right. Verify both canvases redraw authoritative movement.
  // Real pointer capture needs a real pointer; use keyboard for portable automation.
  await guest.locator("#right").focus();await guest.keyboard.down("ArrowRight");
  await guest.waitForTimeout(500);await guest.keyboard.up("ArrowRight");
  await guest.waitForTimeout(200);
  const after=await Promise.all([host,guest].map(getCanvas));
  assert.notEqual(after[0],before[0]);assert.notEqual(after[1],before[1]);
  // No save access. Each context's web storage is blank.
  for(const page of [host,guest])assert.equal(await page.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);
  await host.getByRole("button",{name:"Сбросить"}).click();
  await guest.waitForFunction(()=>document.querySelector("#status").textContent.includes("отключился"),{},{timeout:10000});
  console.log("Coop LIVE: two genuine Chromium contexts, offer/answer, RTC channel, both combat snapshots/movement, isolated storage, disconnect PASS");
 }finally{if(browser)await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
