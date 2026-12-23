const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=require('node:path').resolve(__dirname,'../src');
let clock=0,osc=[],noise=[],buffers=0,compressors=0,masterGains=[],randCalls=0,stops=[];
const param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));return this;},linearRampToValueAtTime(v,t){assert(Number.isFinite(v+t));return this;},setTargetAtTime(v,t,k){this.value=v;return this;},cancelScheduledValues(){}});
class AC{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={};}
 resume(){return Promise.resolve()}
 createDynamicsCompressor(){compressors++;return {threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){}};}
 createGain(){const g={gain:param(),connect(){}};masterGains.push(g);return g;}
 createOscillator(){let o={type:'sine',frequency:param(),connect(){},start(at){osc.push({time:at,type:o.type,f:o.frequency.value})},stop(t){stops.push(t)}};return o;}
 createBuffer(c,n,rate){buffers++;return {getChannelData(){return new Float32Array(n)}};}
 createBufferSource(){let o={buffer:null,connect(){},start(at,offset){assert(o.buffer);noise.push([at,offset])},stop(t){stops.push(t)}};return o;}
 createBiquadFilter(){return {frequency:param(),Q:param(),connect(){}};}
}
const m=Object.create(Math);m.random=()=>{randCalls++;return .4;};
const context=vm.createContext({AudioContext:AC,Math:m,gameSettings:{music:false,musicVolume:.5,sfx:true},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},Float64Array,Uint8Array,WeakMap});context.window=context;
const run=s=>vm.runInContext(s,context);run('let p={x:0,y:0,burst:0},hero=0,state="play",enemies=[];');run(fs.readFileSync(base+'/events.js','utf8'));run(fs.readFileSync(base+'/audio.js','utf8'));run('soundtrack.start()');
assert.equal(osc.length,0); // music muted, effects on
const signatures=new Set();for(const kind of ['melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','multishot','chakram','runeMine','hammer','vortex','boneShield','voidBeam']){clock+=1.2;const before=osc.length;run(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:0})`);assert(osc.length>before);signatures.add(JSON.stringify(osc.slice(before).map(({type,f})=>({type,f}))));}assert.equal(signatures.size,19);
const impacts=new Set();for(const kind of ['normal','melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','morbius','multishot','chakram','runeMine','hammer','vortex','boneShield','voidBeam','dawnWard']){clock+=1.2;const before=osc.length;run(`soundtrack.playSfx('${kind}')`);assert(osc.length>before);impacts.add(JSON.stringify(osc.slice(before).map(({type,f})=>({type,f}))));}assert.equal(impacts.size,22);
function cueShape(expression){
 clock+=1.2;const n=osc.length;run(expression);assert(osc.length>n,expression+' must create an audible oscillator');
 return JSON.stringify(osc.slice(n).map(({time,type,f})=>({offset:Math.round((time-clock)*1000),type,f:Math.round(f*100)/100})));
}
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
for(const event of ['spawn','phase','warn','attack']){clock+=1.2;const before=osc.length;run(`GameEvents.emit('boss:${event}',{type:7,phase:2,morbiusBoss:true,mPattern:2,big:true,x:3,y:3})`);assert(osc.length>before);}
for(let type=0;type<4;type++){clock+=1.2;let n=osc.length;run(`hero=${type};soundtrack.updateScene(.6);p.x+=40;soundtrack.updateScene(.6)`);assert(osc.length>n);}
assert.equal(buffers,1);assert.equal(compressors,1);assert.equal(randCalls,0);
clock+=1.2;const n=osc.length+noise.length;for(let i=0;i<1000;i++)run('soundtrack.playSfx("ice");GameEvents.emit("weapon:cast",{kind:"magic"});GameEvents.emit("enemy:death",{type:2,x:p.x,y:p.y});GameEvents.emit("player:hurt",{hero:0,sourceType:3,kind:"contact"})');assert(osc.length+noise.length-n<=24);
clock+=1.2;run('gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)');let before=osc.length+noise.length;run('soundtrack.playSfx("arrow");GameEvents.emit("weapon:cast",{kind:"magic"});GameEvents.emit("enemy:death",{type:2,x:p.x,y:p.y});GameEvents.emit("player:hurt",{hero:0,sourceType:3,kind:"contact"})');assert.equal(osc.length+noise.length,before);
clock+=1.2;run('gameSettings.music=true;soundtrack.setEnabled(true)');assert(osc.length+noise.length>before); // music plays independent from effects
clock+=1.2;run('gameSettings.music=false;soundtrack.setEnabled(false);gameSettings.sfx=true;soundtrack.setEffectsEnabled(true)');before=osc.length;run('soundtrack.playSfx("bat")');assert(osc.length>before);
clock+=1.2;run('soundtrack.pause()');before=osc.length;run('soundtrack.playSfx("bat")');assert.equal(osc.length,before);
clock+=1.2;run('soundtrack.resume()');before=osc.length;run('soundtrack.playSfx("bat")');assert(osc.length>before);
console.log('Audio: 19 distinct casts, 22 distinct impacts, 8 distinct species attack/death/confirmed-damage signatures, 15 cast/impact evolutions, 4 projectile source signatures, boss cues, footsteps for 4 heroes, reusable noise, bounded voice load, independent mute/volume, pause/resume, no RNG use: PASS');

const ultimateStarts=new Set(),ultimateSteps=new Set();for(let i=0;i<4;i++){ultimateStarts.add(cueShape("GameEvents.emit('player:ultimate',{hero:"+i+"})"));ultimateSteps.add(cueShape("GameEvents.emit('player:ultimate-step',{hero:"+i+",stage:'impact'})"));}assert.equal(ultimateStarts.size,4);assert.equal(ultimateSteps.size,4);console.log("Four unique ultimate start and step sound signatures PASS");

const guardians=new Set();for(let i=0;i<3;i++)guardians.add(cueShape("GameEvents.emit('boss:warn',{finalGuardian:true,guardianMap:"+i+",type:0,phase:1,x:0,y:0})"));assert.equal(guardians.size,3);console.log("Three unique guardian warning sounds PASS");
clock+=1.2;run("gameSettings.music=true;gameSettings.sfx=true;soundtrack.pause();");let menuBefore=osc.length;
run("soundtrack.startMenu()");assert(osc.length>menuBefore);let menuMusicLen=osc.length;run("soundtrack.startMenu()");assert.equal(osc.length,menuMusicLen);
const click=cueShape("soundtrack.menuCue(false)"),confirm=cueShape("soundtrack.menuCue(true)");assert.notEqual(click,confirm);
clock+=1.2;run("gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)");menuBefore=osc.length;run("soundtrack.menuCue(true)");assert.equal(osc.length,menuBefore);
console.log("Menu score, no replay on render, distinct click/confirm and SFX mute PASS");
clock+=1.3;run("gameSettings.sfx=true;soundtrack.setEffectsEnabled(true);soundtrack.pause()");const funeralSignatures=new Set();for(const stage of ["embers","flare","rise"])funeralSignatures.add(cueShape("soundtrack.funeralCue('"+stage+"',2)"));assert.equal(funeralSignatures.size,3);
console.log("Funeral embers, ignition, breath/rise unique audio while simulation is paused PASS");
