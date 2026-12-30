const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),kind='swamp21',beforeCommit=process.argv[2]||'dcadffe',output=path.resolve(process.argv[3]||kind),type=Number(kind.slice(-2)),mapId=type===21?3:type===30?5:type===38?7:type>=33&&type<=36?6:4,full=type===21||kind.startsWith('fort')||kind==='nec33'||kind==='nec36',moduleName={swamp21:'SwampDrownedArt',cat30:'ChoirGargoyleArt',aby38:'AbyssEyeArt',fort25:'CharcoalLegionaryArt',fort26:'SiegeCrossbowArt',fort27:'AshSmithArt',fort28:'CinderBannerArt',nec33:'SarcophagusGuardArt',nec35:'BurialScarabArt',nec36:'TombPriestArt'}[kind];
const before='qa-baseline';const git=require('node:child_process');
const original=f=>fs.existsSync(beforeCommit)&&fs.statSync(beforeCommit).isDirectory()?fs.readFileSync(path.join(beforeCommit,path.basename(f)),'utf8'):git.execFileSync('git',['-C',root,'show',beforeCommit+':'+f],{encoding:'utf8',maxBuffer:128*1024*1024});
const priorIndex=original('index.html'),priorMob=original('src/mob-art-v2.js');
const readQA=(dir,f)=>dir===before&&f==='index.html'?priorIndex:dir===before&&f==='src/mob-art-v2.js'?priorMob:fs.readFileSync(path.join(root,f),'utf8');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,')
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')")
.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const load=new Function('require','__dirname','readQA',h+';return load;')(require,__dirname,readQA);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');

const summary=[];
for(const hz of [22,60]){
 const states=[],timings=[];
 for(const source of [before,root]){
  const a=load(source,[390,844]),r=a.run;
  a.resetSeed();r(`main();hero=2;map=3;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=50000;p.regen=0;p.crit=0;p.x=p.y=350;time=400;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;for(let i=0;i<36;i++){const type=[21,22,23,24,45,46][i%6];const n=enemies.length;spawn(false,type);if(enemies.length===n)spawn(false,21);if(enemies.length===n)throw Error("crowd fixture spawn rejected");const e=enemies.at(-1),a=i*2.399,rad=100+(i%4)*37;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(a)*rad,p.y+Math.sin(a)*rad,11));e.nightCD=.1+(i%8)*.21;e.lateCD=.1+(i%8)*.15;}mx=.72;my=.5;`);
  A.equal(r('enemies.length'),36);r('render()');
  const ticks=[],start=performance.now();
  for(let i=0;i<hz*5;i++){
   r(`mx=Math.cos(time*.7);my=Math.sin(time*.7);update(1/${hz});anim=time`);
   if(i%4===0)r('render()');
   ticks.push(r('JSON.stringify({p:[p.x,p.y,p.hp,p.max,p.xp,p.damage],enemies:enemies.map(e=>[e.type,e.x,e.y,e.hp,e.dead,e.nightWarn,e.nightActive,e.nightDash,e.nightCD,e.nightSupportFX,e.lateWarn,e.lateTravel,e.lateCD,e.attackAnim,e.attackKind,e.nightWardUntil]),hazards:NightHazards.map(q=>[q.kind,q.x,q.y,q.r,q.life,q.damage]),gold,kills,time})'));
  }
  timings.push(performance.now()-start);states.push(ticks);
 }
 A.deepEqual(states[0],states[1]);
 summary.push({hz,nativeCrowd:36,ticks:hz*5,renderEvery4Ticks:true,actualStateParity:true,elapsedMS:timings,physicalIPhone:false});
}
console.log(JSON.stringify(summary,null,2));