const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,').replace('innerWidth:viewport[0],innerHeight:viewport[1],','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2],');
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const rows=[];let frames=0,cases=0;
function profile(a){return JSON.parse(a.run('JSON.stringify({state,map,graphics:gameSettings.graphics,resolution:gameSettings.renderResolution,dpr:devicePixelRatio,cssViewport:[innerWidth,innerHeight],backing:[canvas.width,canvas.height],logical:[W,H],dark:[dark.width,dark.height],density:artDensity,rendering:canvas.style.imageRendering,smoothing:c.imageSmoothingEnabled,transform:[c.getTransform().a,c.getTransform().d,c.getTransform().e,c.getTransform().f],fps:fpsCounter.textContent,lowSamples:artLowSamples,highSamples:artHighSamples,menuVisible:!$("menu").classList.contains("hidden"),bodyReady:HeroMotion.readyHero(hero),regionReady:CampaignMapLoad.ready(map)})'))}
const sameBacking=(a,b)=>{for(const k of ['logical','dark','cssViewport','backing','transform','density','rendering','smoothing','graphics','resolution'])assert.deepEqual(a[k],b[k],k)};
const verify=(r,quality,res,view)=>{const [w,h]=view;assert.deepEqual(r.cssViewport,[w,h]);assert.deepEqual(r.logical,[Math.ceil(w/2),Math.ceil(h/2)]);assert.deepEqual(r.dark,r.logical);assert(r.backing[0]*r.backing[1]<=700000);assert.equal(r.rendering,quality==='low'?'pixelated':'auto');assert.equal(r.smoothing,quality!=='low');assert.equal(r.graphics,quality);assert.equal(r.resolution,res);assert(Math.abs(r.transform[0]-r.backing[0]/r.logical[0])<.00001&&Math.abs(r.transform[1]-r.backing[1]/r.logical[1])<.00001);assert.equal(r.transform[2],0);assert.equal(r.transform[3],0);if(quality==='high')assert.deepEqual(r.backing,res==='sharp'?(w===390?[566,1224]:[1224,566]):[w,h]);};
const sameWorld=a=>a.run('JSON.stringify({p,time,anim,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,dead:e.dead})),map,level,save,W,H})');
function proof(a,w,h,dpr,mapId){
 // Same real game state, two presentation settings. Actual renderer -> backing canvas;
 // simulated CSS and DPR scaling, not physical Safari and not CSS computed style.
 const boards=[createCanvas(w*2,h+30),createCanvas(540*2,540+30)],names=['Авто','Чётко'];
 for(const [i,res] of ['auto','sharp'].entries()){
  const snap=sameWorld(a);a.run('gameSettings.renderResolution="'+res+'";resetArtDensity();render()');assert.equal(sameWorld(a),snap);
  const cv=a.nativeGame,r=profile(a);const c=boards[0].getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(cv,i*w,30,w,h);c.fillStyle='#24252b';c.fillRect(i*w,0,w,30);c.fillStyle='#f8edd6';c.font='bold 14px sans-serif';c.fillText(names[i]+' · '+r.backing.join('×'),i*w+6,21);
  const display=createCanvas(w*dpr,h*dpr),g=display.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(cv,0,0,w*dpr,h*dpr);
  const q=boards[1].getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(display,Math.floor(display.width/2-270),Math.floor(display.height/2-270),540,540,i*540,30,540,540);q.fillStyle='#24252b';q.fillRect(i*540,0,540,30);q.fillStyle='#f8edd6';q.font='bold 14px sans-serif';q.fillText(names[i]+' · DPR '+dpr+' (модель Canvas)',i*540+6,21);
 }
 for(const [i,b] of boards.entries())fs.writeFileSync(path.join(out,'native-'+mapId+'-'+w+'-dpr'+dpr+'-'+(i?'DPR':'CSS')+'.png'),b.toBuffer('image/png'));
 a.run('gameSettings.renderResolution="auto";resetArtDensity()');
}
for(const [w,h] of [[390,844],[844,390]])for(const dpr of [2,3]){
 const a=load(root,[w,h,dpr]);let now=10;
 function step(rate,n){for(let i=0;i<n;i++){assert.equal(a.frames.length,1);now+=1000/rate;a.frames.shift()(now);frames++;}}
 const r=a.run;
 for(const mapId of [0,1]){
  a.resetSeed();r('main();save.campaign.unlocked.fill(true);map='+mapId+';hero=2;main();openSettings();changeGraphics("high");changeRenderResolution("auto")');
  step(60,2);let menu=profile(a);verify(menu,'high','auto',[w,h]);assert.equal(menu.state,'menu');assert(menu.menuVisible);
  r('main();start({cinematic:false});gameSettings.fps=true;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=50000;time=600;enemies=[];for(let i=0;i<24;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/12;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*(65+i%3*14),p.y+Math.sin(angle)*(70+i%3*17),12));}mx=.35;my=.07;');
  step(60,70);const auto=profile(a);verify(auto,'high','auto',[w,h]);assert(auto.bodyReady&&auto.regionReady&&auto.state==='play');assert.match(auto.fps,/^(59|60|61) FPS$/);
  proof(a,w,h,dpr,mapId);step(30,75);const autoSlow=profile(a);sameBacking(auto,autoSlow);assert.match(autoSlow.fps,/^3[01] FPS$/);
  r('pause();pauseTab("settings")');step(30,65);const paused=profile(a);sameBacking(auto,paused);assert(paused.menuVisible&&paused.state==='pause');
  r('changeRenderResolution("sharp")');const sharpPause=profile(a);verify(sharpPause,'high','sharp',[w,h]);assert(sharpPause.menuVisible&&sharpPause.state==='pause');
  r('resume()');step(60,65);const sharp=profile(a);verify(sharp,'high','sharp',[w,h]);assert(sharp.state==='play');
  step(30,75);const sharpSlow=profile(a);sameBacking(sharp,sharpSlow);assert.match(sharpSlow.fps,/^3[01] FPS$/);
  r('innerWidth='+h+';innerHeight='+w);a.events.resize({});step(30,2);const rotated=profile(a);verify(rotated,'high','sharp',[h,w]);
  r('innerWidth='+w+';innerHeight='+h);a.events.resize({});step(60,2);const restored=profile(a);verify(restored,'high','sharp',[w,h]);sameBacking(sharp,restored);
  r('pause();pauseTab("settings");pauseGraphics("medium");resume()');step(60,65);const medium=profile(a);verify(medium,'medium','sharp',[w,h]);assert.equal(medium.density,1.5);
  step(30,96);const medSlow=profile(a);verify(medSlow,'medium','sharp',[w,h]);assert.equal(medSlow.density,1);assert.deepEqual(medSlow.backing,medSlow.logical);
  step(60,600);const medRecover=profile(a);verify(medRecover,'medium','sharp',[w,h]);assert.equal(medRecover.density,1.5);sameBacking(medium,medRecover);
  r('pause();pauseTab("settings");pauseGraphics("low");resume()');step(60,65);const low=profile(a);verify(low,'low','sharp',[w,h]);assert.equal(low.density,1);
  r('pause();pauseTab("settings");pauseGraphics("high");resume()');step(30,75);const highAgain=profile(a);verify(highAgain,'high','sharp',[w,h]);sameBacking(sharp,highAgain);
  r('main();openSettings()');step(30,65);const menuAgain=profile(a);verify(menuAgain,'high','sharp',[w,h]);sameBacking(sharp,menuAgain);assert(menuAgain.menuVisible);
  r('main();start({cinematic:false});spawnCD=nextBoss=9999;p.need=p.cool=1e9');step(30,70);const restarted=profile(a);verify(restarted,'high','sharp',[w,h]);sameBacking(sharp,restarted);assert(restarted.state==='play');
  rows.push({viewport:[w,h],dpr,map:mapId,menu,auto,autoSlow,paused,sharpPause,sharp,sharpSlow,rotated,restored,medium,medSlow,medRecover,low,highAgain,menuAgain,restarted});cases++;
  console.log('PASS',w,h,dpr,mapId,'auto',auto.backing,'sharp',sharp.backing,'med',medium.backing,'slow',medSlow.backing,'recovered',medRecover.backing,'restarted',restarted.backing);
 }
}
fs.writeFileSync(path.join(out,'native-results.json'),JSON.stringify({cases,frames,rows,physicalIPhone:false,cssComputedByBrowser:false},null,2));
console.log(JSON.stringify({cases,frames,physicalIPhone:false,cssComputedByBrowser:false}));
