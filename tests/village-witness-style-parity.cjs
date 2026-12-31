const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2];if(!before)throw Error('Provide baseline');
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const board=createCanvas(1200,1160),g=board.getContext('2d');g.fillStyle='#24252b';g.fillRect(0,0,1200,1160);
function label(t,x,y,size=17){g.fillStyle='#e7d8c6';g.font='bold '+size+'px sans-serif';g.fillText(t,x,y);}
label('GRIMBORN | Марта и Савва — 4 ракурса, 32 кадра',20,32,24);
const sha=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
for(const [v,dims] of [[390,844],[844,390]].entries()){
 const a=load(root,dims),b=load(before,dims),r=a.run;
 for(const app of [a,b]){app.resetSeed();app.run(`main();hero=2;map=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.lighting=false;gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();clearTerrainCache();LocationVisuals.clearCache();spawnCD=nextBoss=9999;p.need=p.cool=1e9;enemies=[];var q=RouteChoices.current;var w=q.village.witnesses[0];p.x=w.x;p.y=w.y+58;render()`);}
 A.notEqual(sha(a.nativeGame),sha(b.nativeGame));
 const state=app=>app.run('JSON.stringify({p,time,map,level,gold,kills,save,witness:q.village,phase:q.phase,next:Math.random()})');
 A.equal(state(a),state(b));
 if(v===0){for(const [i,app] of [b,a].entries()){const x=i*300;label(i?'Марта · после':'Марта · до',x+8,68);g.drawImage(app.nativeGame,80,265,230,240,x+5,80,290,300);}
  for(const [i,app] of [b,a].entries()){app.run('var w=q.village.witnesses[1];p.x=w.x;p.y=w.y+58;render()');const x=600+i*300;label(i?'Савва · после':'Савва · до',x+8,68);g.drawImage(app.nativeGame,80,265,230,240,x+5,80,290,300);}
  for(const [i,id] of ['marta','savva'].entries())for(let d=0;d<4;d++)for(let f=0;f<4;f++){
   const cv=r('VillageWitnessArt.sprite('+JSON.stringify(id)+','+d+','+f+')');g.drawImage(cv,10+i*600+f*145,425+d*170,145,145);
  }
  label('Марта — новые кадры',20,415);label('Савва — новые кадры',620,415);
 }
 for(const hz of [22,60]){const dt=1/hz;
  for(const app of [a,b]){app.resetSeed();app.run(`main();hero=2;map=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});var q=RouteChoices.current;var v=q.village;Object.assign(p,q.fork);RouteChoices.update(.04);Object.assign(p,q.safe[0]);RouteChoices.update(.04);if(q.phase!=='active')throw Error('actual route did not start');var moved=0;var seen=new Set();for(let j=0;j<${hz}*5;j++){let w=v.witnesses[0];p.x=w.x;p.y=w.y;let x=w.x,y=w.y;time+=${dt};VillageWitnesses.tick(q,${dt});if(Math.hypot(w.x-x,w.y-y)>1e-5){moved++;seen.add(VillageWitnessArt.pose(w).frame);}}p.x=v.witnesses[0].x+250;p.y=v.witnesses[0].y;VillageWitnesses.tick(q,${dt});`);A(app.run('moved>0&&seen.size>=3&&!v.witnesses[0].walking&&VillageWitnessArt.pose(v.witnesses[0]).frame===0'));}
  A.equal(a.run('JSON.stringify({v:q.village,time,gold,kills,save})'),b.run('JSON.stringify({v:q.village,time,gold,kills,save})'));
 }
 console.log('PASS actual village frame and 22/60Hz movement/idle, exact mechanics/save',dims);
}
fs.writeFileSync('/tmp/gb131-witness-proof.png',board.toBuffer('image/png'));
