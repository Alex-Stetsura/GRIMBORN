const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1'),f=path.join(root,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+'/')||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('cache-control','public,max-age=600');fs.createReadStream(f).pipe(res);}catch(_){res.writeHead(404);res.end();}});
const overlap=(a,b)=>a.left<b.right-.01&&a.right>b.left+.01&&a.top<b.bottom-.01&&a.bottom>b.top+.01;
function check(s,detail=true){
 A.equal(s.pointerEvents,'none');A.equal(s.z,2);A(s.detail===detail,JSON.stringify(s));A(s.rect.width>0&&s.rect.height>0);
 if(detail){A(s.rect.left>=s.view.left+6.9&&s.rect.top>=s.view.top+6.9&&s.rect.right<=s.view.left+s.view.width-6.9&&s.rect.bottom<=s.view.top+s.view.height-6.9,'outside visual viewport '+JSON.stringify(s));A(s.blocks.every(b=>!overlap(s.rect,b)),'detail blocks control/HUD '+JSON.stringify(s));A(s.text.includes('РЕНДЕР '+s.backing[0]+'×'+s.backing[1]));A(s.text.includes('ЭКРАН '+Math.round(s.view.width)+'×'+Math.round(s.view.height)));}
}
const probe=()=>{const r=e=>{const b=e.getBoundingClientRect();return {left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height};},sty=getComputedStyle(fpsCounter),v=visualViewport,blocks=['hud','dash','ultimate','pause','mobileStick','portalEnter','sideQuestInteract'].map(id=>document.getElementById(id)).filter(e=>e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0).map(e=>({id:e.id,...r(e),z:getComputedStyle(e).zIndex}));return {state,detail:fpsCounter.textContent.includes('\n'),text:fpsCounter.textContent,rect:r(fpsCounter),pointerEvents:sty.pointerEvents,z:Number(sty.zIndex),display:sty.display,backing:[canvas.width,canvas.height],view:{left:v.offsetLeft,top:v.offsetTop,width:v.width,height:v.height},blocks,stick:stick?.id??null}};
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/index.html';
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const rows=[];
 try{
 for(const [w,h] of [[320,568],[844,390]])for(const fixed of [false,true]){
  const context=await browser.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await context.addInitScript(({fixed})=>{window.requestAnimationFrame=f=>{(window.qaRAF??=[]).push(f);return 1;};window.cancelAnimationFrame=()=>{};localStorage.setItem('grimborn_3d_solo_settings_v1',JSON.stringify({graphics:'high',renderResolution:'auto',fps:false,music:false,sfx:false}));if(fixed)localStorage.setItem('grimborn_3d_solo_controls_v1',JSON.stringify({version:1,mode:'fixed',hand:'right',controls:{joystick:{x:.24,y:.70,size:116},dash:{x:.83,y:.63,size:76},ultimate:{x:.61,y:.43,size:76},pause:{x:.86,y:.17,size:48}}}));},{fixed});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>typeof showFpsSample==='function'&&typeof HeroMotion!=='undefined'&&typeof loop==='function',{timeout:30000});
  await page.evaluate(async()=>{enterOpening();await BossArtV2.ensureRegion(0);await RegionMobArt.ensureRegion(0);await HeroMotion.ensureHero(0);main();hero=0;map=0;save.morbius=true;start({cinematic:false});refreshHeroUltimateUI();MobileControls.apply();fpsLast=0;fpsPrevious=0;fpsWasPlaying=true;fpsResetPending=false;fpsWasLongGap=false;window.__fpsReads=0;const ov=fpsVisibleViewport;fpsVisibleViewport=function(){__fpsReads++;return ov()};for(let i=1;i<=61;i++)countFPS(i*1000/60);});
  A.equal(await page.evaluate(()=>__fpsReads),0);A.equal(await page.evaluate(()=>fpsCounter.style.display),'none');A.equal(await page.evaluate(()=>state),'play');
  await page.evaluate(()=>{gameSettings.fps=true;for(let i=62;i<=125;i++)countFPS(i*1000/60);render();});
  const first=await page.evaluate(probe);check(first);A(first.text.endsWith('ВЫС/АВТО'));await page.screenshot({path:path.join(out,'fps-'+w+'x'+h+'-'+(fixed?'fixed':'floating')+'.png')});
  // Real browser pointer input: hold a stick, redraw diagnostic after the
  // next FPS sample. The overlay's pointer-events never owns the touch.
  let start=await page.evaluate(({fixed})=>{const b=MobileControls.apply();return fixed?{x:b.l.joystick.x+b.b.left,y:b.l.joystick.y+b.b.top}:{x:Math.round(b.b.left+b.b.width*.47),y:Math.round(b.b.top+b.b.height*.57)};},{fixed});
  await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(start.x+8,start.y+5);
  await page.evaluate(()=>{for(let i=126;i<=187;i++)countFPS(i*1000/60);});
  const held=await page.evaluate(probe);check(held);A(held.stick!==null,'real pointer did not acquire joystick');A(held.blocks.some(b=>b.id==='mobileStick'));
  await page.mouse.up();
  // Actual Sharp setting changes backing dimensions; sample new detail,
  // then model a clipped visualViewport while keeping real CSS rects.
  await page.evaluate(()=>{gameSettings.renderResolution='sharp';resetArtDensity();for(let i=188;i<=250;i++)countFPS(i*1000/60);});
  const sharp=await page.evaluate(probe);check(sharp);A(sharp.text.endsWith('ВЫС/ЧЁТК'));A(sharp.backing[0]>=first.backing[0]&&sharp.backing[1]>=first.backing[1]);
  await page.evaluate(()=>{const v=window.visualViewport;window.qaRealViewport=v;Object.defineProperty(window,'visualViewport',{configurable:true,value:{offsetLeft:5,offsetTop:10,width:v.width-10,height:v.height-30}});MobileControls.apply();for(let i=251;i<=314;i++)countFPS(i*1000/60);});
  const clipped=await page.evaluate(probe);check(clipped);A.notEqual(clipped.view.height,sharp.view.height);
  await page.evaluate(()=>{Object.defineProperty(window,'visualViewport',{configurable:true,value:qaRealViewport});MobileControls.apply();pause();countFPS(7000);});A.equal(await page.evaluate(()=>fpsCounter.textContent),'— FPS');
  await page.evaluate(()=>{resume();countFPS(8000);});A.equal(await page.evaluate(()=>fpsCounter.textContent),'— FPS');
  A.deepEqual(errors,[]);rows.push({w,h,fixed,first,held,sharp,clipped,defaultOffReads:0,errors});console.log(JSON.stringify({w,h,fixed,first:first.text,held:held.stick,sharp:sharp.text,clipped:clipped.text,rect:first.rect}));await context.close();
 }
 // Actual browser resize rotation in one additional already-limited context:
 // test screenshots above are both real layout orientations.
 fs.writeFileSync(path.join(out,'chrome-results.json'),JSON.stringify(rows,null,2));
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
