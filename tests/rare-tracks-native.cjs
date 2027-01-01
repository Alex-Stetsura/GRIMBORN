// Physical track cue in each map where the rare hunt is actually eligible.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root),out=process.argv[3]||'/tmp/grimborn-rare-cues-final';fs.mkdirSync(out,{recursive:true});
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('let capture=false;', "let capture=false;const nativeGame=makeCanvas(viewport[0],viewport[1]);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas(80,80):el(t)").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname','makeCanvas',h+';return load;')(require,__dirname,createCanvas);
const snapshot='JSON.stringify({p,time,map,level,gold,kills,state,randomEncounter,marker:encounterEventMarker(),save})',names=['Лес','Пещера','Деревня','Болота','Крепость','','','Бездна'],metrics=[];
for(const dims of [[390,844],[844,390]]){
 const a=load(root,dims),b=load(before,dims),apps=[b,a],r=a.run;
 const board=createCanvas(1280,56+3*250),g=board.getContext('2d');g.fillStyle='#1b1b20';g.fillRect(0,0,board.width,board.height);g.fillStyle='#e7d6bc';g.font='bold 20px sans-serif';g.fillText('GRIMBORN · Охота на чудовище · настоящие следы',10,24);g.font='14px sans-serif';g.fillText(dims.join('×')+' · все 6 доступных локаций · реальные кадры · прежний масштаб',10,44);
 function pair(s){for(const z of apps)z.run(s);A.equal(r(snapshot),b.run(snapshot));A.equal(r('Math.random()'),b.run('Math.random()'));}
 for(const [j,m] of [0,1,2,3,4,7].entries()){
  for(const z of apps)z.resetSeed();
  pair(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.renderResolution='auto';gameSettings.lighting=true;gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=999999;p.need=p.cool=1e9;enemies=[];shots=[];fx=[];time=300;anim=.18;encounterPlan=null;forceRandomEncounter(9);p.x=randomEncounter.x;p.y=randomEncounter.y+72;updateRandomEncounter(.01);render()`);
  A(r('map<3||LateEncounterPools[map].includes(9)'));A.equal(r('randomEncounter.phase'),'waiting');
  function diff(){const cv=a.nativeGame,ov=b.nativeGame,q=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,p=ov.getContext('2d').getImageData(0,0,ov.width,ov.height).data,[x,y,W,H]=r('[X(randomEncounter.x),Y(randomEncounter.y),W,H]'),sx=cv.width/W,sy=cv.height/H;A.equal(p.length,q.length);let n=0;for(let i=0;i<p.length;i+=4){if(p[i]===q[i]&&p[i+1]===q[i+1]&&p[i+2]===q[i+2]&&p[i+3]===q[i+3])continue;n++;let o=i>>2,px=(o%cv.width)/sx,py=Math.floor(o/cv.width)/sy;A((px>=x-27&&px<=x+27&&py>=y-42&&py<=y+12)||(px>=x-28&&px<=x+29&&py>=y-9&&py<=y+14)||(px>=x-74&&px<=x+74&&py>=y-64&&py<=y-45),'outside track/ambient label/glow envelope');}A(n>0);return n;}
  const high=diff();for(const [k,z] of [[0,b],[1,a]]){const xx=(j%2)*640+k*320,yy=56+Math.floor(j/2)*250,cv=z.nativeGame,[x,y,W,H]=z.run('[X(randomEncounter.x),Y(randomEncounter.y),W,H]'),sx=cv.width/W,sy=cv.height/H,left=Math.max(0,Math.min(cv.width-320,Math.round(x*sx)-160)),top=Math.max(0,Math.min(cv.height-230,Math.round(y*sy)-130));g.fillStyle='#e7d6bc';g.font='13px sans-serif';g.fillText(names[m]+' · '+(k?'после':'до'),xx+4,yy+14);g.drawImage(cv,left,top,320,230,xx,yy+20,320,230);}
  pair("gameSettings.graphics='low';resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();render()");const low=diff();
  metrics.push({dims,map:m,high,low,stateAndRngExact:true});console.log(JSON.stringify(metrics.at(-1)));
 }
 fs.writeFileSync(path.join(out,`${dims[0]}-rare-tracks-regions.png`),board.toBuffer('image/png'));
 fs.writeFileSync(path.join(out,'tracks-results.json'),JSON.stringify(metrics,null,2));
}
