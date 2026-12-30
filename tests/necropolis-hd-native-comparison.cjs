// Actual game renderer isolated model proof, no simulation or placeholder:
// remove surrounding crowd solely for clear before/after comparison.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]),output=path.resolve(process.argv[3]),raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const w=390,hc=480,board=createCanvas(w*6,(hc+27)*2),cg=board.getContext('2d');let count=0;
for(let phase=1;phase<=3;phase++)for(let mode=0;mode<2;mode++){
 const app=load(mode?root:before,[390,844]),r=app.run;app.resetSeed();
 r(`main();hero=2;map=6;level=0;save.campaign.unlocked.fill(true);start();if(state==="intro")skipRunIntroduction();gameSettings.graphics='high';gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;enemies=[];spawnCD=nextBoss=9999;time=1800;anim=time;var qaG=spawnFinalGuardian();var qaA=GuardianArena.snapshot();Object.assign(qaG,{x:qaA.x,y:qaA.y,hp:qaG.max*${[.95,.55,.25][phase-1]},phase:${phase},warn:0,specialActive:0,attackAnim:0,specialAngle:Math.PI/2,attack:999});Object.assign(p,{x:qaA.x,y:qaA.y+95,dx:0,dy:-1});render()`);
 for(let action=0;action<2;action++){
  if(action)r('qaG.specialActive=.5;qaG.specialDuration=.8;qaG.specialZones=[];qaG.specialKind="guardianNecropolisMarch";qaG.specialElapsed=.2;qaG.specialHit=true;render()');
  A.equal(r('BossArtV2.deathSnapshot(qaG).phase'),phase);A.equal(r('BossArtV2.deathSnapshot(qaG).action'),action?2:0);A.equal(r('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(qaG)).width'),mode?224:112);
  const x=w*((phase-1)*2+mode),y=action*(hc+27);cg.fillStyle='#14171c';cg.fillRect(x,y,w,27);cg.font='bold 14px sans-serif';cg.fillStyle='#ebd9b4';cg.fillText((mode?'HD 224':'OLD 112')+' / PHASE '+phase+' / '+(action?'STRIKE':'IDLE'),x+10,y+18);cg.drawImage(app.nativeGame,0,66,w,hc,x,y+27,w,hc);count++;
 }
}
fs.writeFileSync(output,board.toBuffer('image/png'));console.log('PASS',count,'same actual renderer views, three phases / idle+strike, before 112 and new 224.');
