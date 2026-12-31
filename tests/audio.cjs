const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=require('node:path').resolve(__dirname,'../src');
let clock=0,osc=[],noise=[],pcm=null,buffers=0,compressors=0,masterGains=[],randCalls=0,stops=[];
const param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));return this;},linearRampToValueAtTime(v,t){assert(Number.isFinite(v+t));return this;},setTargetAtTime(v,t,k){this.value=v;return this;},cancelScheduledValues(){}});
class AC{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={};}
 resume(){return Promise.resolve()}
 createDynamicsCompressor(){compressors++;return {threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){}};}
 createGain(){const g={gain:param(),connect(){}};masterGains.push(g);return g;}
 createOscillator(){let o={type:'sine',frequency:param(),connect(){},start(at){osc.push({time:at,type:o.type,f:o.frequency.value})},stop(t){stops.push(t)}};return o;}
 createBuffer(c,n,rate){buffers++;pcm=new Float32Array(n);return {getChannelData(){return pcm}};}
 createBufferSource(){let o={buffer:null,playbackRate:param(),connect(){},start(at,offset,duration){assert(o.buffer);noise.push({time:at,offset,duration,rate:o.playbackRate.value})},stop(t){stops.push(t)}};return o;}
 createBiquadFilter(){return {frequency:param(),Q:param(),connect(){}};}
}
const m=Object.create(Math);m.random=()=>{randCalls++;return .4;};
const context=vm.createContext({AudioContext:AC,Math:m,gameSettings:{music:false,musicVolume:.5,sfx:true},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},Float64Array,Uint8Array,WeakMap});context.window=context;
const run=s=>vm.runInContext(s,context);run('let p={x:0,y:0,burst:0},hero=0,state="play",enemies=[];');run(fs.readFileSync(base+'/events.js','utf8'));run(fs.readFileSync(base+'/audio.js','utf8'));run('soundtrack.start()');
assert.equal(osc.length,0); // music muted, effects on
function count(){return osc.length+noise.length}
function cueShape(expression){
 clock+=1.2;const o=osc.length,n=noise.length;run(expression);assert(count()>o+n,expression+' must create an audible source');
 return JSON.stringify([...osc.slice(o).map(({time,type,f})=>({offset:Math.round((time-clock)*1000),type,f:Math.round(f*100)/100})),
  ...noise.slice(n).map(({time,offset,duration,rate})=>({offset:Math.round((time-clock)*1000),type:offset>=.64?"foley":"noise",clip:offset>=.64?Math.round(offset*1000):0,duration:Math.round((duration||0)*1000),rate:Math.round(rate*10000)}))].sort((a,b)=>a.offset-b.offset));
}
const signatures=new Set();for(const kind of ['melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','multishot','chakram','runeMine','hammer','vortex','boneShield','voidBeam'])signatures.add(cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:0})`));assert.equal(signatures.size,19);
const impacts=new Set();for(const kind of ['normal','melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','morbius','multishot','chakram','runeMine','hammer','vortex','boneShield','voidBeam','dawnWard'])impacts.add(cueShape(`soundtrack.playSfx('${kind}')`));assert.equal(impacts.size,22);
const mobs=new Set(),death=new Set(),damage=new Set();
for(let type=0;type<8;type++){
 const attack=cueShape(`GameEvents.emit('enemy:attack',{type:${type},x:3,y:3})`);
 const deathCue=cueShape(`GameEvents.emit('enemy:death',{type:${type},big:${type===7},x:3,y:3})`);
 const damageCue=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${type},kind:'contact',big:${type===7}})`);
 assert.notEqual(deathCue,attack,'death sound differs from attack for species '+type);
 assert.notEqual(damageCue,attack,'confirmed damage sound differs from attack for species '+type);
 assert.notEqual(damageCue,deathCue,'confirmed damage sound differs from death for species '+type);
 mobs.add(attack);death.add(deathCue);damage.add(damageCue);
}
assert.equal(mobs.size,8);assert.equal(death.size,8);assert.equal(damage.size,8);
const ghostCues=['contact','pursuit-warning','pursuit'].map(kind=>cueShape(`GameEvents.emit('enemy:attack',{type:1,x:3,y:3,attackKind:'${kind}'})`));assert.equal(new Set(ghostCues).size,3,'ghost pursuit warning and dash sound different from ordinary attack');
// Four evolution paths have extra audible signatures, including multishot and its primary-kind impacts.
for(const kind of ['fire','lightning','blades','multishot','spear','poison','ice','gust','dragon','chakram','runeMine','hammer','vortex','boneShield','voidBeam']){
 const cast=cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:2,evolution:false})`);
 const evolved=cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:2,evolution:true})`);
 assert.notEqual(cast,evolved,kind+' evolution cast');
 const impact=cueShape(`soundtrack.playSfx('${kind}',false,{evolution:false})`);
 const evolvedImpact=cueShape(`soundtrack.playSfx('${kind}',false,{evolution:true})`);
 assert.notEqual(impact,evolvedImpact,kind+' evolution impact');
}
// Enemy-shot damage keeps its species even when the attacking entity no longer exists.
const projectiles=new Set();for(const type of [2,5,6,7])projectiles.add(cueShape(`GameEvents.emit('player:hurt',{hero:1,sourceType:${type},kind:'projectile',enemy:null})`));assert.equal(projectiles.size,4);
for(const event of ['spawn','phase','warn','attack']){clock+=1.2;const before=count();run(`GameEvents.emit('boss:${event}',{type:7,phase:2,morbiusBoss:true,mPattern:2,big:true,x:3,y:3})`);assert(count()>before);}
for(let type=0;type<4;type++){clock+=1.2;let n=count();run(`hero=${type};soundtrack.updateScene(.6);p.x+=40;soundtrack.updateScene(.6)`);assert(count()>n);}
assert.equal(buffers,1);assert.equal(compressors,1);assert.equal(randCalls,0);
clock+=1.2;const n=osc.length+noise.length;for(let i=0;i<1000;i++)run('soundtrack.playSfx("ice");GameEvents.emit("weapon:cast",{kind:"magic"});GameEvents.emit("enemy:death",{type:2,x:p.x,y:p.y});GameEvents.emit("player:hurt",{hero:0,sourceType:3,kind:"contact"})');assert(osc.length+noise.length-n<=24);
clock+=1.2;run('gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)');let before=osc.length+noise.length;run('soundtrack.playSfx("arrow");GameEvents.emit("weapon:cast",{kind:"magic"});GameEvents.emit("enemy:death",{type:2,x:p.x,y:p.y});GameEvents.emit("player:hurt",{hero:0,sourceType:3,kind:"contact"})');assert.equal(osc.length+noise.length,before);
clock+=1.2;run('gameSettings.music=true;soundtrack.setEnabled(true)');assert(osc.length+noise.length>before); // music plays independent from effects
clock+=1.2;run('gameSettings.music=false;soundtrack.setEnabled(false);gameSettings.sfx=true;soundtrack.setEffectsEnabled(true)');before=count();run('soundtrack.playSfx("bat")');assert(count()>before);
clock+=1.2;run('soundtrack.pause()');before=count();run('soundtrack.playSfx("bat")');assert.equal(count(),before);
clock+=1.2;run('soundtrack.resume()');before=count();run('soundtrack.playSfx("bat")');assert(count()>before);
console.log('Audio: 19 distinct casts, 22 distinct impacts, 8 distinct species attack/death/confirmed-damage signatures, 15 cast/impact evolutions, 4 projectile source signatures, boss cues, footsteps for 4 heroes, reusable noise, bounded voice load, independent mute/volume, pause/resume, no RNG use: PASS');

const ultimateStarts=new Set(),ultimateSteps=new Set();for(let i=0;i<4;i++){ultimateStarts.add(cueShape("GameEvents.emit('player:ultimate',{hero:"+i+"})"));ultimateSteps.add(cueShape("GameEvents.emit('player:ultimate-step',{hero:"+i+",stage:'impact'})"));}assert.equal(ultimateStarts.size,4);assert.equal(ultimateSteps.size,4);console.log("Four unique ultimate start and step sound signatures PASS");

const guardians=new Set();for(let i=0;i<3;i++)guardians.add(cueShape("GameEvents.emit('boss:warn',{finalGuardian:true,guardianMap:"+i+",type:0,phase:1,x:0,y:0})"));assert.equal(guardians.size,3);console.log("Three unique guardian warning sounds PASS");
clock+=1.2;run("gameSettings.music=true;gameSettings.sfx=true;soundtrack.pause();");let menuBefore=osc.length;
run("soundtrack.startMenu()");assert(osc.length>menuBefore);let menuMusicLen=osc.length;run("soundtrack.startMenu()");assert.equal(osc.length,menuMusicLen);
const click=cueShape("soundtrack.menuCue(false)"),confirm=cueShape("soundtrack.menuCue(true)");assert.notEqual(click,confirm);
clock+=1.2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");menuBefore=count();run("soundtrack.menuCue(true)");assert.equal(count(),menuBefore);
console.log("Menu score, no replay on render, distinct click/confirm and SFX mute PASS");
clock+=1.3;run("gameSettings.sfx=true;soundtrack.setEffectsEnabled(true);soundtrack.pause()");const funeralSignatures=new Set();for(const stage of ["embers","flare","rise"])funeralSignatures.add(cueShape("soundtrack.funeralCue('"+stage+"',2)"));assert.equal(funeralSignatures.size,3);
console.log("Funeral embers, ignition, breath/rise unique audio while simulation is paused PASS");

// Cave bestiary: actual event payloads, with separate warn/cast cooldowns.
clock+=2;run("gameSettings.music=false;soundtrack.resume();hero=0;p={x:0,y:0,burst:0};enemies=[]");
const caveKinds=['cave-rock','cave-dive','cave-web','cave-hunt','cave-beam','cave-spore'];
const caveShapes=Array.from({length:6},()=>new Set());
const oldShapes=Array.from({length:6},()=>new Set());
for(let type=0;type<=18;type++){
 const kind=caveKinds[type-13]||'contact';
 const shapes=type<13?oldShapes:caveShapes;
 const event=e=>`GameEvents.emit('enemy:${e}',{type:${type},x:0,y:0,attackKind:'${kind}'})`;
 const attack=cueShape(event('attack'));
 const warn=type>=13?cueShape(`GameEvents.emit('enemy:attack',{type:${type},x:0,y:0,attackKind:'${kind}-warn'})`):attack;
 const damage=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${type},kind:'${kind}'})`);
 const die=cueShape(event('death'));
 const voice=cueShape(event('spawn'));
 // A single selected nearby enemy moves. The first update samples its starting position;
 // after resume the voice timer is 1.1s, so at .53+.53 only locomotion can sound.
 run(`soundtrack.resume();enemies=[{type:${type},x:0,y:0}];soundtrack.updateScene(.53);enemies[0].x=5;`);
 const move=cueShape('soundtrack.updateScene(.53)');
 const signals=[attack,warn,damage,die,voice,move];
 if(type>=13){
  assert.equal(new Set(signals).size,6,'each action unique for cave species '+type);
  for(let i=0;i<signals.length;i++)assert(!oldShapes[i].has(signals[i]),'distinct surface/cave audio '+type+':'+i);
 }
 signals.forEach((v,i)=>shapes[i].add(v));
}
for(const shapes of caveShapes)assert.equal(shapes.size,6);
clock+=2;const warningThenAttack=count();
run("GameEvents.emit('enemy:attack',{type:13,x:0,y:0,attackKind:'cave-rock-warn'})");
const afterWarning=count();assert(afterWarning>warningThenAttack);
clock+=.05;run("GameEvents.emit('enemy:attack',{type:13,x:0,y:0,attackKind:'cave-rock'})");assert(count()>afterWarning,'warning cannot swallow a following cast');
clock+=2;const beforeCaveFlood=osc.length+noise.length;
for(let i=0;i<500;i++)run("for(let t=13;t<=18;t++){GameEvents.emit('enemy:attack',{type:t,x:0,y:0,attackKind:'cave-beam-warn'});GameEvents.emit('enemy:death',{type:t,x:0,y:0});GameEvents.emit('player:hurt',{sourceType:t,hero:0})}");
assert(osc.length+noise.length-beforeCaveFlood<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const mutedCave=osc.length+noise.length;
run("GameEvents.emit('enemy:attack',{type:14,x:0,y:0});GameEvents.emit('enemy:death',{type:18,x:0,y:0});GameEvents.emit('player:hurt',{sourceType:17});soundtrack.updateScene(.8)");
assert.equal(osc.length+noise.length,mutedCave);assert.equal(randCalls,0);assert.equal(buffers,1);
console.log("Six cave species distinct warning, attack, damage, death, voice, movement; no surface aliases, independent warning/cast, capped/muted/RNG-free: PASS");

// A support ritual never masquerades as damage. Warning, release, actual heal,
// voice, footsteps and death all have separate identifiable signatures.
clock+=2;run("gameSettings.sfx=true;soundtrack.resume();enemies=[]");
const shamanEvent=(e,kind='cave-heal')=>`GameEvents.emit('enemy:${e}',{type:20,x:0,y:0,attackKind:'${kind}'})`;
const healEvent="GameEvents.emit('enemy:heal',{source:{type:20,x:0,y:0},target:{type:13,x:0,y:0},amount:12,x:0,y:0})";
const shamanCast=cueShape(shamanEvent('attack'));
const shamanWarn=cueShape(shamanEvent('attack','cave-heal-warn'));
const shamanHeal=cueShape(healEvent);
const shamanDeath=cueShape(shamanEvent('death'));
const shamanVoice=cueShape(shamanEvent('spawn'));
run('soundtrack.resume();enemies=[{type:20,x:0,y:0}];soundtrack.updateScene(.53);enemies[0].x=5');
const shamanMove=cueShape('soundtrack.updateScene(.53)');
const shamanSignals=[shamanCast,shamanWarn,shamanHeal,shamanDeath,shamanVoice,shamanMove];
assert.equal(new Set(shamanSignals).size,6);
for(let i=0;i<6;i++)assert(!oldShapes[i].has(shamanSignals[i])&&!caveShapes[i].has(shamanSignals[i]));
clock+=2;const rejectedHeal=osc.length+noise.length;
run(healEvent.replace('amount:12','amount:0'));run(healEvent.replace('type:20','type:18'));run(healEvent.replace('target:{type:13,x:0,y:0}','target:{type:13,x:1200,y:0}'));
assert.equal(osc.length+noise.length,rejectedHeal);
run(shamanEvent('attack'));const released=count();run(healEvent);assert(count()>released,'confirmed heal is not suppressed by simultaneous cast');
clock+=2;const floodHeal=osc.length+noise.length;
for(let i=0;i<500;i++){run(shamanEvent('attack'));run(shamanEvent('death'));run(healEvent);}
assert(osc.length+noise.length-floodHeal<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const mutedHeal=osc.length+noise.length;
run(shamanEvent('attack'));run(healEvent);run(shamanEvent('death'));run('soundtrack.updateScene(.8)');assert.equal(osc.length+noise.length,mutedHeal);
assert.equal(randCalls,0);assert.equal(buffers,1);
console.log("Shaman: six unique audio cues, actual healing validated and independent of release, distant/muted/no-op heals silent, bounded/RNG-free PASS");

// Test1-only friends: separate material cues and fictional formant shout echo.
clock+=2;run("gameSettings.sfx=true;soundtrack.resume();enemies=[];p={x:0,y:0,burst:0}");
const friendKinds=["ashasArc","leinadClaw","chapaEcho"];
const friendActions=Array.from({length:7},()=>new Set());
for(let j=0;j<3;j++){
 const heroId=7+j,kind=friendKinds[j];
 const cast=cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:${heroId}})`);
 const hit=cueShape(`soundtrack.playSfx('${kind}')`);
 const dash=cueShape(`GameEvents.emit('player:dash',{hero:${heroId}})`);
 const hurt=cueShape(`GameEvents.emit('player:hurt',{hero:${heroId},sourceType:0,kind:'contact'})`);
 const ult=cueShape(`GameEvents.emit('player:ultimate',{hero:${heroId}})`);
 const pulse=cueShape(`GameEvents.emit('player:ultimate-step',{hero:${heroId},stage:'pulse'})`);
 run(`soundtrack.resume();hero=${heroId};soundtrack.updateScene(.6);p.x+=40`);
 const walk=cueShape("soundtrack.updateScene(.6)");
 const sounds=[cast,hit,dash,hurt,ult,pulse,walk];assert.equal(new Set(sounds).size,7);
 sounds.forEach((v,i)=>friendActions[i].add(v));
 if(heroId===9){assert(JSON.parse(cast).some(o=>o.offset>=370),"shout must have a delayed echo");assert(JSON.parse(ult).some(o=>o.offset>=610),"ultimate longer echo");}
}
for(const sounds of friendActions)assert.equal(sounds.size,3);
clock+=2;const friendFlood=osc.length+noise.length;
for(let i=0;i<500;i++)run("GameEvents.emit('weapon:cast',{hero:9,kind:'chapaEcho'});GameEvents.emit('player:ultimate',{hero:9});soundtrack.playSfx('chapaEcho')");
assert(osc.length+noise.length-friendFlood<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const muteFriends=osc.length+noise.length;
run("GameEvents.emit('weapon:cast',{hero:9,kind:'chapaEcho'});GameEvents.emit('player:ultimate',{hero:9});soundtrack.playSfx('chapaEcho')");
assert.equal(osc.length+noise.length,muteFriends);assert.equal(randCalls,0);assert.equal(buffers,1);
console.log("Test1 friends: 21 distinct cast/hit/dash/hurt/ultimate/pulse/footstep cues, fictional echo shout, capped/muted/RNG-free PASS");

// Silk volley: separate gritty release and sticky landing; one cast for the
// circular volley, many impacts rate-limited through the existing voice budget.
clock+=2;run("gameSettings.sfx=true;soundtrack.resume();enemies=[]");
const webSignals=[
 cueShape("GameEvents.emit('weapon:cast',{kind:'leinadWeb',hero:8})"),
 cueShape("soundtrack.playSfx('leinadWeb')"),
 cueShape("GameEvents.emit('weapon:cast',{kind:'leinadClaw',hero:8})"),
 cueShape("soundtrack.playSfx('leinadClaw')"),
 cueShape("GameEvents.emit('weapon:cast',{kind:'poison',hero:8})")
];
assert.equal(new Set(webSignals).size,5);
assert.equal(cueShape("GameEvents.emit('weapon:cast',{hero:8})"),webSignals[2],"legacy fallback claw remains available; radial web emits explicit kind");
clock+=2;const webFlood=osc.length+noise.length;
run("GameEvents.emit('weapon:cast',{kind:'leinadWeb',hero:8});for(let i=0;i<1000;i++)soundtrack.playSfx('leinadWeb')");
assert(osc.length+noise.length-webFlood<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const webMute=osc.length+noise.length;
run("GameEvents.emit('weapon:cast',{kind:'leinadWeb',hero:8});soundtrack.playSfx('leinadWeb')");
assert.equal(osc.length+noise.length,webMute);assert.equal(randCalls,0);assert.equal(buffers,1);
console.log("Leinad radial silk: separate cast/impact, explicit routing, no claw/poison alias, flood bounded, mute/RNG-free PASS");

// Combat Foley is actual decaying PCM, not a quieter pitch sweep.
clock+=2;run("gameSettings.sfx=true;soundtrack.resume();enemies=[]");
const foleyKinds=['melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','multishot','chakram','runeMine','hammer','vortex','boneShield','voidBeam','dawnWard','hex','ashasArc','leinadClaw','leinadWeb'];
for(const kind of foleyKinds){
 for(const expression of [`GameEvents.emit('weapon:cast',{kind:'${kind}'})`,`soundtrack.playSfx('${kind}')`]){
  const n=osc.length,shape=JSON.parse(cueShape(expression));
  assert.equal(osc.length,n,kind+' combat must not schedule pitch oscillators');
  assert(shape.some(v=>v.type==='foley'),kind+' must use material PCM');
 }
}
for(const type of [0,1,2,3,4,5,6,7,13,14,15,16,17,18]){
 const n=osc.length;cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${type},kind:'contact'})`);
 assert.equal(osc.length,n,'monster hit must not schedule oscillator glissando');
}
assert(pcm instanceof Float32Array);assert(pcm.length*4<1.2e6,'single compact mono PCM atlas');
const rate=22050,segments=[];
for(let i=0;i<14;i++){
 const start=Math.floor(rate*(.64+.88*i)),length=Math.floor(rate*.88);
 const early=pcm.slice(start,start+Math.floor(rate*.2)),late=pcm.slice(start+Math.floor(rate*.65),start+length);
 const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
 assert(rms(early)>.008,'material has audible transient '+i);
 assert(rms(late)<rms(early)*.45,'material decays organically '+i);
 assert(early.every(v=>Number.isFinite(v)&&Math.abs(v)<1),'no clipping/invalid PCM');
 segments.push(Array.from(early.slice(40,70)).join(','));
}
assert.equal(new Set(segments).size,14,'all materials have different waveforms');
assert.equal(buffers,1);assert.equal(randCalls,0);
console.log("Material Foley: 48 cast/impact paths and 14 enemy damage types use zero pitch oscillators; 14 distinct decaying PCM materials, <1.2MB, no clipping/RNG PASS");
const nightShapes=new Set();
for(const kind of ['raven','graveChain','funeralLantern']){
 const n=osc.length;
 const cast=cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}'})`),hit=cueShape(`soundtrack.playSfx('${kind}')`);
 const evolvedCast=cueShape(`GameEvents.emit('weapon:cast',{kind:'${kind}',evolution:true})`),evolvedHit=cueShape(`soundtrack.playSfx('${kind}',false,{evolution:true})`);
 assert.equal(osc.length,n,'new weapons use natural Foley rather than pitch sweeps');
 [cast,hit,evolvedCast,evolvedHit].forEach(shape=>nightShapes.add(shape));
}
assert.equal(nightShapes.size,12,'three new weapon casts, impacts and evolved forms all distinct');
clock+=2;const nightFlood=count();run("for(let i=0;i<1000;i++){for(const k of ['raven','graveChain','funeralLantern']){GameEvents.emit('weapon:cast',{kind:k,evolution:true});soundtrack.playSfx(k,false,{evolution:true});}}");
assert(count()-nightFlood<=24);
console.log("Raven, grave chain and funeral lantern: 12 distinct base/evolved cast and impact Foley signatures, 24 voice cap PASS");

// Five regional bestiaries/guardians: actual event contract and organic Foley.
const regionalKinds=['mudLunge','bogSnare','toadSpit','bogWard','shieldRush','siegeBolt','emberLine','cinderRally','silentProcession','choirDive','glassFan','incenseHeal','tombSlab','chariotCharge','scarabSwarm','graveShield','voidFissure','voidGaze','shadowLunge','voidWeakness'];
const regionalShapes=Array.from({length:6},()=>new Set());
for(let j=0;j<20;j++){
 const type=21+j,kind='night-'+regionalKinds[j];
 const n=osc.length;
 const event=e=>`GameEvents.emit('enemy:${e}',{type:${type},x:0,y:0,attackKind:'${kind}'})`;
 const attack=cueShape(event('attack')),warn=cueShape(event('attack').replace(kind,kind+'-warn'));
 const damage=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${type},kind:'${kind}',enemy:null})`);
 const die=cueShape(event('death')),voice=cueShape(event('spawn'));
 run(`soundtrack.resume();enemies=[{type:${type},x:0,y:0}];soundtrack.updateScene(.53);enemies[0].x=5`);
 const move=cueShape('soundtrack.updateScene(.53)');
 const shapes=[attack,warn,damage,die,voice,move];
 assert.equal(new Set(shapes).size,6);
 shapes.forEach((v,i)=>{assert(!oldShapes[i].has(v)&&!caveShapes[i].has(v),'no surface/cave audio alias');regionalShapes[i].add(v)});
 assert.equal(osc.length,n,'new region mob sounds are organic PCM not glissando');
}
regionalShapes.forEach(v=>assert.equal(v.size,20));
const supportShapes=new Set();
for(const type of [24,28,32,36,40]){
 const event=type===32?'heal':'support';
 supportShapes.add(cueShape(`GameEvents.emit('enemy:${event}',{source:{type:${type},x:0,y:0},target:{type:21,x:0,y:0},amount:12})`));
}
assert.equal(supportShapes.size,5);
clock+=2;const noHeal=count();run("GameEvents.emit('enemy:heal',{source:{type:32,x:0,y:0},target:{x:0,y:0},amount:0})");assert.equal(count(),noHeal);
const regionGuardianShapes=Array.from({length:6},()=>new Set());
for(let biome=3;biome<=7;biome++){
 const e=`{type:${[21,25,31,33,38][biome-3]},guardianMap:${biome},finalGuardian:true,x:0,y:0,big:true,phase:2,specialType:1}`;
 const signals=['spawn','phase','warn','attack'].map(event=>cueShape(`GameEvents.emit('boss:${event}',${e})`));
 signals.push(cueShape(`GameEvents.emit('enemy:death',${e})`),cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:4,kind:'boss-special',enemy:${e}})`));
 assert.equal(new Set(signals).size,6);signals.forEach((v,i)=>regionGuardianShapes[i].add(v));
}
regionGuardianShapes.forEach(v=>assert.equal(v.size,5));
const rangedGuardianSounds=new Set();
for(const [i,title] of ["УТОНУВШИЙ ПАТРИАРХ","ПЕПЕЛЬНЫЙ МАРШАЛ","АРХИЕПИСКОП БЕЗМОЛВИЯ","ЦАРЬ САРКОФАГОВ","ВЛАДЫКА ТРОНА БЕЗДНЫ"].entries()){
 const sourceType=[21,25,31,33,38][i];
 const sig=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${sourceType},sourceTitle:'${title}',kind:'boss-special',big:true,enemy:null})`);
 const generic=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${sourceType},kind:'night-attack',enemy:null})`);
 assert.notEqual(sig,generic,'guardian projectile retains guardian identity without entity');
 rangedGuardianSounds.add(sig);
}
assert.equal(rangedGuardianSounds.size,5);
clock+=2;const regionalFlood=count();run("for(let i=0;i<1000;i++)for(let type=21;type<=40;type++){GameEvents.emit('enemy:attack',{type,x:0,y:0,attackKind:'night-attack-warn'});GameEvents.emit('enemy:death',{type,x:0,y:0});GameEvents.emit('player:hurt',{hero:0,sourceType:type});}");
assert(count()-regionalFlood<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const regionalMute=count();
run("GameEvents.emit('enemy:attack',{type:38,x:0,y:0});GameEvents.emit('enemy:heal',{source:{type:32},target:{x:0,y:0},amount:10});GameEvents.emit('boss:warn',{finalGuardian:true,guardianMap:7,type:4,x:0,y:0})");
assert.equal(count(),regionalMute);assert.equal(buffers,1);assert.equal(randCalls,0);
console.log("Twenty regional enemies × six mutually unique cues, five support signatures, five guardians × six cues, PCM/no RNG, flood/mute PASS");

// Sixteen new ordinary enemies: no fallback to forest wood or generic pain.
// Physical warning events from brood, pendulum and loot scavenger are separate
// from releases, and never invoke animation or a second attack event.
clock+=2;run("gameSettings.sfx=true;soundtrack.setEffectsEnabled(true);soundtrack.resume();enemies=[];p.x=p.y=0");
const lateShapes=Array.from({length:6},()=>new Set());
for(let j=0;j<16;j++){
 const type=45+j,kind=['reed-emerge','marsh-scavenge','fortress-chain','pavise-guard','glass-mirror','organ-pulse','bone-screen','sand-rewind-impact','abyss-cross-step','dark-field','mire-brood-release','forge-pendulum-release','choir-grille-release','prisoner-lunge','rift-insert','village-miasma-release'][j];
 const warning=['reed-ambush','marsh-scavenge-warn','fortress-chain-warn','pavise-warn','glass-mirror-warn','organ-pulse-warn','bone-screen-warn','sand-rewind-warn','cross-step-warn','dark-field-warn','mire-brood-warn','forge-pendulum-warn','choir-grille-warn','prisoner-lunge-warn','rift-warn','village-miasma-warn'][j];
 const n=osc.length;
 const event=(e,k=kind)=>`GameEvents.emit('enemy:${e}',{type:${type},x:0,y:0,attackKind:'${k}'})`;
 const attack=cueShape(event('attack')),warn=cueShape(event([46,55,56,57,58,59].includes(type)?'telegraph':'attack',warning));
 if(type===59)assert.notEqual(cueShape("GameEvents.emit('enemy:rift-emerge',{source:{type:59},x:0,y:0})"),attack,'portal exit sounds different from insertion');
 if(type===58)assert.notEqual(cueShape(event('attack','prisoner-break')),attack,'cage fracture must sound different from lunge');
 if([49,52,57].includes(type))assert.equal(cueShape(event('release-sound',warning)),attack,'physical release does not replay warning');
 const damage=cueShape(`GameEvents.emit('player:hurt',{hero:0,sourceType:${type},kind:'${kind}',enemy:null})`);
 const die=cueShape(event('death')),voice=cueShape(event('spawn'));
 run(`soundtrack.resume();enemies=[{type:${type},x:0,y:0}];soundtrack.updateScene(.53);enemies[0].x=5`);
 const move=cueShape('soundtrack.updateScene(.53)');
 const shapes=[attack,warn,damage,die,voice,move];
 assert.equal(new Set(shapes).size,6);
 shapes.forEach((v,i)=>{assert(!oldShapes[i].has(v)&&!caveShapes[i].has(v)&&!regionalShapes[i].has(v),'no old audio alias '+type+' '+i);lateShapes[i].add(v)});
 assert.equal(osc.length,n,'late enemies use PCM not glissando');
}
lateShapes.forEach(v=>assert.equal(v.size,16));
clock+=2;const lateFlood=count();
run("for(let i=0;i<1000;i++)for(let type=45;type<=60;type++){GameEvents.emit('enemy:telegraph',{type,x:0,y:0,attackKind:'warn'});GameEvents.emit('enemy:attack',{type,x:0,y:0});GameEvents.emit('enemy:death',{type,x:0,y:0});GameEvents.emit('player:hurt',{hero:0,sourceType:type});}");
assert(count()-lateFlood<=24);
clock+=2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");const lateMute=count();
run("GameEvents.emit('enemy:telegraph',{type:56,x:0,y:0});GameEvents.emit('enemy:attack',{type:55,x:0,y:0});GameEvents.emit('player:hurt',{hero:0,sourceType:46});");
assert.equal(count(),lateMute);assert.equal(buffers,1);assert.equal(randCalls,0);
console.log("16 new ordinary enemies × six mutually unique Foley cues, real warning/release, no first-two-map aliases, PCM/no RNG, flood/mute PASS");
