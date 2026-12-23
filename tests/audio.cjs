const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=require('node:path').resolve(__dirname,'../src');
let clock=0,osc=[],noise=[],buffers=0,masterGains=[],randCalls=0,stops=[];
const param=()=>({value:0,setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));return this;},linearRampToValueAtTime(v,t){assert(Number.isFinite(v+t));return this;},setTargetAtTime(v,t,k){this.value=v;return this;},cancelScheduledValues(){}});
class AC{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={};}
 resume(){return Promise.resolve()}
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
const signatures=new Set();for(const kind of ['melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades']){clock+=1.2;const before=osc.length;run(`GameEvents.emit('weapon:cast',{kind:'${kind}',hero:0})`);assert(osc.length>before);signatures.add(JSON.stringify(osc.slice(before).map(({type,f})=>({type,f}))));}assert.equal(signatures.size,12);
const impacts=new Set();for(const kind of ['normal','melee','magic','arrow','bat','fire','lightning','spear','poison','ice','gust','dragon','blades','morbius']){clock+=1.2;const before=osc.length;run(`soundtrack.playSfx('${kind}')`);assert(osc.length>before);impacts.add(JSON.stringify(osc.slice(before).map(({type,f})=>({type,f}))));}assert.equal(impacts.size,14);
const mobs=new Set();for(let type=0;type<8;type++){clock+=2;let n=osc.length;run(`GameEvents.emit('enemy:attack',{type:${type},x:3,y:3})`);assert(osc.length>n);mobs.add(JSON.stringify(osc.slice(n).map(({type,f})=>({type,f}))));}assert.equal(mobs.size,8);
for(const event of ['spawn','phase','warn','attack']){clock+=1.2;const before=osc.length;run(`GameEvents.emit('boss:${event}',{type:7,phase:2,morbiusBoss:true,mPattern:2,big:true,x:3,y:3})`);assert(osc.length>before);}
for(let type=0;type<4;type++){clock+=1.2;let n=osc.length;run(`hero=${type};soundtrack.updateScene(.6);p.x+=40;soundtrack.updateScene(.6)`);assert(osc.length>n);}
assert.equal(buffers,1);assert.equal(randCalls,0);
clock+=1.2;const n=osc.length+noise.length;for(let i=0;i<1000;i++)run('soundtrack.playSfx("ice");GameEvents.emit("weapon:cast",{kind:"magic"})');assert(osc.length+noise.length-n<=24);
clock+=1.2;run('gameSettings.sfx=false;soundtrack.setEffectsEnabled(false)');let before=osc.length+noise.length;run('soundtrack.playSfx("arrow");GameEvents.emit("weapon:cast",{kind:"magic"})');assert.equal(osc.length+noise.length,before);
clock+=1.2;run('gameSettings.music=true;soundtrack.setEnabled(true)');assert(osc.length+noise.length>before); // music plays independent from effects
clock+=1.2;run('gameSettings.music=false;soundtrack.setEnabled(false);gameSettings.sfx=true;soundtrack.setEffectsEnabled(true)');before=osc.length;run('soundtrack.playSfx("bat")');assert(osc.length>before);
clock+=1.2;run('soundtrack.pause()');before=osc.length;run('soundtrack.playSfx("bat")');assert.equal(osc.length,before);
clock+=1.2;run('soundtrack.resume()');before=osc.length;run('soundtrack.playSfx("bat")');assert(osc.length>before);
console.log('Audio: 12 distinct casts, 14 distinct impacts, 8 species attack signatures, boss cues, footsteps for 4 heroes, reusable noise, bounded voice load, independent mute/volume, pause/resume, no RNG use: PASS');
