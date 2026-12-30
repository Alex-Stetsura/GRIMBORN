// Controlled native encounter art parity: same exact source base, native
// input/update/attack/death and real 36-mob crowd, not a 30-minute playthrough.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);A(before);
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const board=createCanvas(390*2*3,(844+28)*2),bg=board.getContext('2d');
const records=[];let checks=0,poses=0;
for(const [view,hz,quality] of [[[390,844],60,'high'],[[844,390],22,'high'],[[390,844],22,'low']]){
 const dt=1/hz,old=load(before,view),fresh=load(root,view),apps=[old,fresh];
 for(const a of apps){a.resetSeed();a.run(`main();hero=2;map=6;level=0;save.campaign.unlocked.fill(true);start();if(state==="intro")skipRunIntroduction();gameSettings.graphics=${JSON.stringify(quality)};gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;p.x=p.y=0;enemies=[];spawnCD=nextBoss=9999;time=1800;anim=time;mx=my=0;var qaG=spawnFinalGuardian();var qaArena=GuardianArena.snapshot();var qaA=NaN;for(let i=0;i<32;i++){const a=(${view[0]<view[1]?Math.PI/2:0})+i*Math.PI/16,x=qaArena.x+Math.cos(a)*110,y=qaArena.y+Math.sin(a)*110;if(!LocationGeometry.blocked(map,qaArena.x,qaArena.y,24)&&!LocationGeometry.blocked(map,x,y,12)){qaA=a;break;}}Object.assign(p,{x:qaArena.x+Math.cos(qaA)*110,y:qaArena.y+Math.sin(qaA)*110,dx:-Math.sin(qaA),dy:Math.cos(qaA)});Object.assign(qaG,{x:qaArena.x,y:qaArena.y,hp:qaG.max*.99,attack:.9});for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=qaA+i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,qaG.x+Math.cos(a)*(108+(i%3)*26),qaG.y+Math.sin(a)*(108+(i%3)*26),11));}var qaInitialGold=gold,qaDeaths=0,qaHurts=0;GameEvents.on("enemy:death",e=>{if(e===qaG)qaDeaths++});GameEvents.on("player:hurt",()=>qaHurts++);function qaState(){return JSON.stringify({p,guardian:{...qaG},time,kills,gold,state,enemyShots,gems,guardianRun:{...guardianRun,enemy:undefined,arm:undefined},save,qaDeaths,qaHurts,enemies:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,dead:e.dead,phase:e.phase,warn:e.warn,specialActive:e.specialActive,hit:e.hit,attack:e.attack,nightCD:e.nightCD,retainer:e.royalRetainer}))})}function qaTick(){anim+=${dt};update(${dt});}function qaGate(side){const z=qaG.regionalPhase?.crypt;if(!z)return null;const a=z.blocks[0],b=z.blocks[1],offset=z.axis==="x"?((a.x+a.w+b.x)/2-z.at.x):((a.y+a.h+b.y)/2-z.at.y);return z.axis==="x"?{x:z.at.x+offset,y:z.at.y+side*52}:{x:z.at.x+side*52,y:z.at.y+offset};}`);}
 const same=()=>{A.equal(old.run('qaState()'),fresh.run('qaState()'));checks++;};
 function tick(input=''){for(const a of apps)a.run(input+';qaTick()');same();}
 function capture(phase,slot){for(const a of apps)a.run('render()');same();const ob=JSON.parse(old.run('JSON.stringify(BossArtV2.deathSnapshot(qaG))')),nb=JSON.parse(fresh.run('JSON.stringify(BossArtV2.deathSnapshot(qaG))'));A.deepEqual(nb,ob);A.equal(nb.phase,phase);A.equal(nb.size,116);A.equal(fresh.run('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(qaG)).width'),224);A.equal(old.run('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(qaG)).width'),112);poses++;
  if(view[0]===390&&hz===60){const x=(phase-1)*780,y=slot*(844+28);for(let mode=0;mode<2;mode++){bg.fillStyle='#191b1d';bg.fillRect(x+mode*390,y,390,28);bg.fillStyle='#f0dbaf';bg.font='bold 14px sans-serif';bg.fillText((mode?'HD 224':'OLD 112')+' / PHASE '+phase+' / '+(slot?'NATIVE ATTACK':'APPROACH'),x+mode*390+10,y+18);bg.drawImage(apps[mode].nativeGame,x+mode*390,y+28);}}
 }
 same();
 for(let phase=1;phase<=3;phase++){
  A.equal(fresh.run('qaG.phase'),phase);capture(phase,0);
  let saw=false;for(let i=0;i<hz*6;i++){
   tick('var qaTarget=qaGate(1);if(qaTarget){var v=dist(p,qaTarget);mx=v>8?(qaTarget.x-p.x)/v:0;my=v>8?(qaTarget.y-p.y)/v:0;}else{var qaAng=Math.atan2(p.y-qaG.y,p.x-qaG.x);mx=-Math.sin(qaAng)*.4;my=Math.cos(qaAng)*.4;}');
   if(fresh.run('qaG.warn>0||qaG.specialActive>0')){capture(phase,1);saw=true;break;}
  }
  A(saw,'native guardian attack phase '+phase);
  // Controlled real native hit to next threshold. Native ordinary mob
  // attacks and player input continue in the same actual world afterward.
  for(const a of apps)a.run('hit(qaG,qaG.max*.34,"normal",{terrainDamage:true})');same();
  if(phase<3){for(let i=0;i<hz*5&&fresh.run('qaG.phase')!==phase+1;i++)tick('mx=my=0');A.equal(fresh.run('qaG.phase'),phase+1);
   if(phase===1){for(let i=0;i<hz*2;i++)tick('var qaTarget=qaGate(-1);if(qaTarget){var v=dist(p,qaTarget);mx=v>8?(qaTarget.x-p.x)/v:0;my=v>8?(qaTarget.y-p.y)/v:0;}');A(fresh.run('!!qaG.regionalPhase?.crypt&&NecropolisShift.obstacles().length===2'));}
  }
 }
 A(fresh.run('qaG.dead&&qaDeaths===1&&guardianRun.defeated&&!GuardianArena.active()&&!NecropolisShift.obstacles().length&&Economy.guardianReward()===0'));
 records.push(JSON.parse(fresh.run('JSON.stringify({health:p.hp,phase:qaG.phase,dead:qaG.dead,qaDeaths,qaHurts,gold,initialGold:qaInitialGold,aliveCrowd:enemies.filter(e=>!e.big&&!e.dead).length,arena:GuardianArena.active()})')));
}
if(process.argv[3])fs.writeFileSync(process.argv[3],board.toBuffer('image/png'));
console.log(JSON.stringify({checks,poses,records},null,2));
