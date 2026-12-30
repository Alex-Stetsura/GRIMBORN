const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),kind='swamp46',beforeCommit=process.argv[2]||'dc6e66e',output=path.resolve(process.argv[3]||kind),type=Number(kind.slice(-2)),mapId=type===21?3:type===30?5:type===38?7:type>=33&&type<=36?6:4,full=type===21||kind.startsWith('fort')||kind==='nec33'||kind==='nec36',moduleName={swamp21:'SwampDrownedArt',cat30:'ChoirGargoyleArt',aby38:'AbyssEyeArt',fort25:'CharcoalLegionaryArt',fort26:'SiegeCrossbowArt',fort27:'AshSmithArt',fort28:'CinderBannerArt',nec33:'SarcophagusGuardArt',nec35:'BurialScarabArt',nec36:'TombPriestArt'}[kind];
const before='qa-baseline';const git=require('node:child_process');
const original=f=>fs.existsSync(beforeCommit)&&fs.statSync(beforeCommit).isDirectory()?fs.readFileSync(path.join(beforeCommit,path.basename(f)),'utf8'):git.execFileSync('git',['-C',root,'show',beforeCommit+':'+f],{encoding:'utf8',maxBuffer:128*1024*1024});
const priorIndex=original('index.html'),priorMob=original('src/late-species-art.js');
const readQA=(dir,f)=>dir===before&&f==='index.html'?priorIndex:dir===before&&f==='src/late-species-art.js'?priorMob:fs.readFileSync(path.join(root,f),'utf8');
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

(async()=>{
 const A=require('node:assert/strict'),atlas=await loadImage(path.join(root,'art/source-raster/swamp46-native128-v2-atlas.png')),a=load(root,[390,844]),r=a.run;
 A.equal(atlas.width,512);A.equal(atlas.height,512);A.equal(r('SwampScavengerArt.cacheSize()'),0);const seen=new Set(),opaque=[];
 for(let d=0;d<4;d++)for(let f=0;f<4;f++){
  const cv=r(`LateSpeciesArt.sprite(46,${d},${f})`),ref=createCanvas(128,128),g=ref.getContext('2d');A.equal(cv.width,128);g.drawImage(atlas,d*128,f*128,128,128,0,0,128,128);A.equal(hash(cv),hash(ref));seen.add(hash(cv));
  const arr=cv.getContext('2d').getImageData(0,0,128,128).data;let core=0,solid=0,foot=0;
  for(let y=2;y<126;y++)for(let x=2;x<126;x++){if(arr[(y*128+x)*4+3]<16)continue;foot=Math.max(foot,y+1);let ok=true;for(let yy=-2;yy<=2&&ok;yy++)for(let xx=-2;xx<=2;xx++)if(Math.abs(xx)+Math.abs(yy)<=2&&arr[((y+yy)*128+x+xx)*4+3]<16){ok=false;break;}if(ok){core++;if(arr[(y*128+x)*4+3]>=224)solid++;}}
  A(foot>=120&&foot<=124&&core>0&&solid/core>.95);opaque.push(solid/core);
 }
 A.equal(seen.size,16);A.equal(r('SwampScavengerArt.cacheSize()'),16);const old=load(before,[390,844]),q=old.run;A.equal(r('LateSpeciesArt.size(46)'),43);A.equal(q('LateSpeciesArt.size(46)'),43);
 for(const id of [45,47,48,49,50,51,52,53,54,510])for(let dir=0;dir<(id===510?1:4);dir++)for(let f=0;f<(id===510?1:4);f++)A.equal(hash(r(`LateSpeciesArt.sprite(${id},${dir},${f})`)),hash(q(`LateSpeciesArt.sprite(${id},${dir},${f})`)));
 const setup=`main();hero=2;map=3;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics='high';gameSettings.particles=false;gameSettings.lighting=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;p.x=p.y=0;time=400;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,46);var e=enemies.at(-1);Object.assign(e,LocationGeometry.free(3,70,0,11));e.lateCD=.01;var list=Array.from({length:6},(_,i)=>({x:e.x+Math.cos(i*1.1)*i*3,y:e.y+Math.sin(i*1.1)*i*3,value:1+i%3,used:false}));gems=list.slice();`;
 const stats=[];
 for(const hz of [22,60]){
  const states=[];
  for(const src of [before,root]){
   const app=load(src,[390,844]),r=app.run;app.resetSeed();r(setup);let sawGather=0,held=0,ticks=[];
   for(let i=0;i<Math.ceil(hz*2);i++){r(`update(1/${hz});anim=time`);if(i%4===0)r('LateSpeciesArt.draw(e,X(e.x),Y(e.y))');sawGather+=r('e.lateGather>0')?1:0;held=Math.max(held,r('e.lateGems?.length||0'));ticks.push(r('JSON.stringify({p:[p.x,p.y,p.hp,p.xp],e:[e.type,e.x,e.y,e.hp,e.lateCD,e.lateGather,e.lateCarry,e.lateGems?.length,e.lateFX,e.attackAnim],gems:gems.map(g=>[g.x,g.y,g.value,g.used,!!g.lateHolder]),gold,kills,time})'));}
   A(sawGather>0&&held===5);A(r('gems.length===6'));r('hit(e,e.max*3,"normal",{terrainDamage:true});');A(r('e.dead&&gems.filter(g=>g.lateHolder).length===0'));ticks.push(r('JSON.stringify({gems:gems.map(g=>[g.x,g.y,g.value,g.used,!!g.lateHolder]),gold,kills,time})'));states.push(ticks);
  }
  A.deepEqual(states[0],states[1]);stats.push({hz,actualGather:true,held:5,releasedOnDeath:true,perTickStateExact:true});
 }
 for(const [w,h] of [[390,844],[844,390]]){
  const panel=createCanvas(w*2,(h+28)*2),g=panel.getContext('2d');
  for(const [col,src] of [[0,before],[1,root]]){const app=load(src,[w,h]),r=app.run;r(setup+'render()');A.equal(app.nativeGame.width,w);
   for(let row=0;row<2;row++){const x=col*w,y=row*(h+28);g.fillStyle='#192025';g.fillRect(x,y,w,h+28);g.fillStyle='#ead8b9';g.font='bold 14px sans-serif';g.fillText((col?'NEW native128':'OLD native128')+' / '+(row?'actual gathering':'idle'),x+8,y+18);g.drawImage(app.nativeGame,x,y+28,w,h);if(!row){r('for(let i=0;i<180&&!e.lateGather;i++)update(1/60);anim=time;render()');A(r('e.lateGather>0'));}}
  }fs.writeFileSync(output+`-${w}x${h}.png`,panel.toBuffer('image/png'));
 }
 console.log(JSON.stringify({nativeOriginal:16,minCoreOpacity:Math.min(...opaque),otherLateAndBonePropExact:true,display:43,stats,physicalIPhone:false},null,2));
})().catch(err=>{console.error(err);process.exit(1)});
