const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),kind=process.argv[2]||'cat30',beforeCommit=process.argv[3]||'db27e5d0e38d65456a99b0c60e62edbbeabe9ffe',output=path.resolve(process.argv[4]||kind),type=Number(kind.slice(-2)),mapId=type>=29&&type<=32?5:type>=37?7:type>=33&&type<=36?6:4,full=kind.startsWith('fort')||kind==='nec33'||kind==='nec36'||kind==='aby37'||kind==='aby40'||kind==='cat31',moduleName={cat30:'ChoirGargoyleArt',aby38:'AbyssEyeArt',fort25:'CharcoalLegionaryArt',fort26:'SiegeCrossbowArt',fort27:'AshSmithArt',fort28:'CinderBannerArt',nec33:'SarcophagusGuardArt',nec35:'BurialScarabArt',nec36:'TombPriestArt',aby37:'ObsidianKnightArt',aby39:'CrownShadowArt',aby40:'AbyssHeraldArt',cat29:'SilentMonkArt',cat31:'GlassCantorArt'}[kind];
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
const setup=`main();hero=2;map=${mapId};level=0;save.campaign.unlocked.fill(true);start();gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.x=p.y=0;time=360;anim=time;enemies=[];spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,${type});var e=enemies.at(-1);Object.assign(e,LocationGeometry.free(map,-73,0,11));e.nightCD=.01;${type===28||type===36?`spawn(false,${type===28?25:33});var ally=enemies.at(-1);Object.assign(ally,LocationGeometry.free(map,-32,23,11));ally.nightCD=999;`:''}`;
(async()=>{
const a=load(root,[390,844]),r=a.run;A.equal(r(`${moduleName}.cacheSize()`),0);const revised=path.join(root,`art/source-raster/${kind}-unified-native112-atlas.png`),atlas=await loadImage(fs.existsSync(revised)?revised:path.join(root,`art/source-raster/${kind}-native112-v2-atlas.png`));A.equal(atlas.width,896);A.equal(atlas.height,full?448:336);
const old=load(before,[390,844]),all=new Set();let opaque=0,visible=0,minCoreSolid=1;
for(let d=0;d<4;d++){
 const walk=new Set();
 for(let f=0;f<6;f++)for(let action=0;action<3;action++){
  const cv=r(`MobArtV2.sprite(${type},${d},${f},${action})`),slot=r(`${moduleName}.slot(${d},${f},${action})`);A.equal(cv.width,112);A.equal(cv.height,112);
  const ref=createCanvas(112,112);const g=ref.getContext('2d');if(d===3&&!full){g.translate(112,0);g.scale(-1,1);}g.drawImage(atlas,slot%8*112,Math.floor(slot/8)*112,112,112,0,0,112,112);A.equal(hash(cv),hash(ref));all.add(hash(cv));if(action===0)walk.add(hash(cv));
  const pix=cv.getContext('2d').getImageData(0,0,112,112).data;let foot=0,core=0,coreSolid=0;
  for(let y=0;y<112;y++)for(let x=0;x<112;x++){const i=(y*112+x)*4;if(pix[i+3]>16){A(x>0&&x<111&&y>0&&y<111);visible++;if(pix[i+3]>=224)opaque++;foot=Math.max(foot,y+1);}else if(!pix[i+3])A.equal(pix[i]+pix[i+1]+pix[i+2],0);}
  A(foot>=101&&foot<=104);
  for(let y=2;y<110;y++)for(let x=2;x<110;x++){
   let inside=true;for(let yy=-2;yy<=2&&inside;yy++)for(let xx=-2;xx<=2;xx++)if(Math.abs(xx)+Math.abs(yy)<=2&&pix[((y+yy)*112+x+xx)*4+3]<=16){inside=false;break;}
   if(inside){core++;if(pix[(y*112+x)*4+3]>=224)coreSolid++;}
  }A(core>0&&coreSolid/core>.94,'actual opaque body interior');minCoreSolid=Math.min(minCoreSolid,coreSolid/core);
 }
 A.equal(walk.size,5);A.notEqual(hash(r(`MobArtV2.sprite(${type},${d},0,1)`)),hash(r(`MobArtV2.sprite(${type},${d},0,2)`)));A.notEqual(hash(r(`MobArtV2.sprite(${type},${d},0,2)`)),hash(r(`MobArtV2.sprite(${type},${d},4,2)`)));
}
A.equal(all.size,32);A(opaque/visible>(type===28?.79:.82));A.equal(r(`${moduleName}.cacheSize()`),32);A.equal(r(`MobArtV2.displaySize(${type})`),old.run(`MobArtV2.displaySize(${type})`));
for(const id of r('MobArtV2.ids').filter(i=>i!==type))A.equal(hash(r(`MobArtV2.sprite(${id},0,0,0)`)),hash(old.run(`MobArtV2.sprite(${id},0,0,0)`)),'other sprite '+id);
for(const hz of [22,60]){
 const states=[];for(const source of [before,root]){const a=load(source,[390,844]),q=a.run;q(setup);let statesOne=[],warn=0,dash=0,field=0,shield=0,mark=0,catFired=0,travel=0,previousX=q("e.x"),previousY=q("e.y");for(let i=0;i<hz*4;i++){q(`update(1/${hz});anim=time`);if(i%4===0)q('MobArtV2.draw(e,X(e.x),Y(e.y))');warn+=q('e.nightWarn>0')?1:0;dash+=q('e.nightActive>0||e.nightSupportFX>0')?1:0;if(type===29||type===31)catFired+=q('e.nightZones?.length==='+ (type===29?4:3) +'&&e.nightZones.some(z=>z.fired)')?1:0;if(type===40)mark+=q('p.nightWeakUntil>time')?1:0;if(type===39&&q('e.nightDash>0'))travel+=Math.hypot(q('e.x')-previousX,q('e.y')-previousY);previousX=q('e.x');previousY=q('e.y');if(type===35)field+=q('NightHazards.some(v=>v.kind==="scarab")')?1:0;if(type===36)shield+=q('ally.nightShield>0&&ally.nightShieldUntil>time')?1:0;statesOne.push(q('JSON.stringify({e,p:[p.x,p.y,p.hp,p.damage,p.xp,p.nightWeakUntil],allies:enemies.filter(v=>v!==e),hazards:NightHazards,gold,kills,time})'));}A(warn>0&&dash>0,`${hz}Hz actual warning and attack`);if(type===29||type===31)A(catFired>0,`${hz}Hz actual Cathedral committed zones`);if(type===40)A(mark>0,`${hz}Hz actual weakness mark`);if(type===39)A(travel>1,`${hz}Hz actual shadow dash moved`);if(type===35)A(field>0,`${hz}Hz actual scarab swarm field`);if(type===36)A(shield>0,`${hz}Hz actual grave shield`);states.push(statesOne);q('var bodyBefore=JSON.stringify(e);MobArtV2.drawDeath(e,0,X(e.x),Y(e.y));MobArtV2.drawDeath(e,.45,X(e.x),Y(e.y));MobArtV2.drawDeath(e,.85,X(e.x),Y(e.y));');A.equal(q('JSON.stringify(e)'),q('bodyBefore'));}A.deepEqual(states[0],states[1]);
}
for(const [w,h] of [[390,844],[844,390]]){
 const cv=createCanvas(w*2,(h+28)*2),ctx=cv.getContext('2d');
 for(const [col,source] of [[0,before],[1,root]]){const a=load(source,[w,h]),r=a.run;r(setup+'render()');A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
  for(let row=0;row<2;row++){const x=col*w,y=row*(h+28);ctx.fillStyle='#15161b';ctx.fillRect(x,y,w,h+28);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(`${col?'NEW 112px':'OLD 80px'} / ${row?'actual committed attack':'ordinary idle'}`,x+8,y+18);ctx.drawImage(a.nativeGame,x,y+28,w,h);if(!row){r('for(let i=0;i<180&&!e.nightActive&&!e.nightSupportFX;i++)update(1/60);anim=time;render()');A(r('e.nightActive>0||e.nightSupportFX>0'));}}
 }
 fs.writeFileSync(output+`-${w}x${h}.png`,cv.toBuffer('image/png'));
}
console.log(JSON.stringify({nativeStates:72,uniqueAuthored:full?32:24,solidFraction:opaque/visible,minCoreSolid,otherMobsUnchanged:r('MobArtV2.ids.length')-1,actualHz:[22,60],worldDisplay:r(`MobArtV2.displaySize(${type})`),physicalIPhone:false}));
})().catch(e=>{console.error(e);process.exit(1)});
