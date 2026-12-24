const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict");
const path=require("node:path"),base=path.resolve(__dirname,"../src");
let clock=0,notes=[],intervals=new Map(),sequence=0,ramps=[],ac=null,unlocks={};
function param(){return {value:0,setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v;return this;},exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));this.value=v;return this;},linearRampToValueAtTime(v,t){ramps.push([v,t]);this.value=v;return this;},setTargetAtTime(v){this.value=v;return this;},cancelScheduledValues(){}}}
class AC{
 constructor(){this.sampleRate=44100;this.state='suspended';this.destination={};this.handlers={};ac=this}
 get currentTime(){return clock;}
 addEventListener(event,fn){this.handlers[event]=fn}
 interrupt(){this.state="interrupted";this.unlocked=false;this.handlers.statechange?.()}

 resume(){if(this.unlocked)this.state="running";return this.unlocked?Promise.resolve():new Promise(()=>{})}
 createPeriodicWave(r,i){return {partials:Array.from(i)}}
 createGain(){return {gain:param(),connect(){}}}
 createOscillator(){let o={frequency:param(),type:'sine',setPeriodicWave(w){this.wave=w},connect(){},start(t){notes.push([t,this.frequency.value,this.wave?.partials||this.type]);},stop(){}};return o}
 createDynamicsCompressor(){return {threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){}}}
 createBiquadFilter(){return {frequency:param(),Q:param(),connect(){}}}
 createBuffer(c,n){return {getChannelData(){return new Float32Array(n)}}}
 createBufferSource(){return {connect(){},start(){},stop(){}}}
}
let sandbox=vm.createContext({AudioContext:AC,gameSettings:{music:true,musicVolume:.5,sfx:false},addEventListener:(k,fn)=>unlocks[k]=fn,setInterval:(fn,delay)=>{intervals.set(++sequence,{fn,delay});return sequence},clearInterval:k=>intervals.delete(k),setTimeout:()=>1,clearTimeout(){}});
sandbox.window=sandbox;const run=s=>vm.runInContext(s,sandbox);
run('let p={x:0,y:0,burst:0},hero=0,state="lobby",time=0,enemies=[]');
for(const f of ["events.js","audio.js"])run(fs.readFileSync(path.join(base,f),"utf8"));
(async()=>{
 const current=()=>run('soundtrack.nowPlaying()');
 run("soundtrack.startMenu()");
 assert.equal(current().index,-1);assert.equal(notes.length,0);assert.equal(intervals.size,0,"autoplay denied must not schedule");
 unlocks.pointerdown();assert.equal(notes.length,0); // touch press alone is not activation
 ac.unlocked=true;unlocks.touchend();await Promise.resolve();await Promise.resolve();
 assert(notes.length>0);assert.equal(intervals.size,1);const title=JSON.stringify(notes);
 run("soundtrack.startMenu()");assert.equal(JSON.stringify(notes),title,"re-render menu does not restart title");
 const n=notes.length;run('state="play";soundtrack.start("ambient")');assert.equal(current().index,0);assert(notes.length>n);
 const signatures=new Set(),names=new Set();
 for(let i=0;i<15;i++){
  const before=notes.length;clock+=6;
  run('time='+i*120+';soundtrack.updateScene(0)');
  assert.equal(current().index,i);assert.equal(current().count,15);names.add(current().name);
  assert.equal(intervals.size,1);
  // Capture an entire phrase rather than one oscillator or track metadata alone.
  const beat=Array.from(intervals.values())[0];for(let j=0;j<24;j++){clock+=beat.delay/1000;beat.fn();}
  signatures.add(JSON.stringify([beat.delay,notes.slice(before).map(([t,f,w])=>[f,w])]));
  run('time='+(i*120+119.99)+';soundtrack.updateScene(0)');assert.equal(current().index,i);
  run("soundtrack.setMode('boss')");assert.equal(intervals.size,1);assert.equal(current().index,i);
  run("soundtrack.setMode('ambient')");assert.equal(current().index,i);
 }
 assert.equal(names.size,15);assert.equal(signatures.size,15);assert.equal(current().secondsPerTrack,120);
 assert(ramps.some(([level,t])=>level===1.15)&&ramps.some(([level,t])=>level===0),"crossfades scheduled");
 run("soundtrack.pause()");assert.equal(intervals.size,0);clock+=1000;assert.equal(current().index,14,"wall time cannot advance score while paused");
 run("soundtrack.resume()");assert.equal(intervals.size,1);assert.equal(current().index,14);
 run("soundtrack.start('ambient');soundtrack.setEnabled(false);time=361;soundtrack.updateScene(0)");assert.equal(current().index,3,"clock follows gameplay even with muted music");assert.equal(intervals.size,0);
 run("soundtrack.setEnabled(true)");assert.equal(current().index,3);assert.equal(intervals.size,1);
 run("time=479.999;soundtrack.updateScene(0);soundtrack.setMode('boss');time=480;soundtrack.updateScene(0)");assert.equal(current().index,4,"boss does not delay track boundary");
 assert.equal(current().mode,"boss");
 // iOS may interrupt playback while a call/notification or app switch takes focus.
 ac.interrupt();assert.equal(intervals.size,0,"interrupt clears stale beat timer");
 run("time=600;soundtrack.updateScene(0)");assert.equal(current().index,5);
 ac.unlocked=true;unlocks.click();await Promise.resolve();await Promise.resolve();
 assert.equal(intervals.size,1,"next real tap restores score at current game time");
 ac.interrupt();ac.unlocked=true;unlocks.pointerup();await Promise.resolve();await Promise.resolve();
 assert.equal(intervals.size,1,"touch pointer release can recover audio too");
 run("gameSettings.music=false;soundtrack.setEnabled(false)");ac.interrupt();
 ac.unlocked=true;unlocks.click();await Promise.resolve();await Promise.resolve();
 assert.equal(intervals.size,0,"muted music does not restart on tap");
 run("gameSettings.music=true;soundtrack.setEnabled(true)");
 run("soundtrack.start('ambient');time=0;soundtrack.updateScene(0)");assert.equal(current().index,0);
 // iOS: opening/intro audio already worked, then context is interrupted
 // while a story overlay has paused transport. The close-button real tap
 // must prime AudioContext even though playing is still false in capture.
 run('state="story";soundtrack.pause()');ac.interrupt();
 assert.equal(intervals.size,0);ac.unlocked=true;unlocks.click();
 await Promise.resolve();await Promise.resolve();
 assert.equal(ac.state,"running","actual story-close tap primes context");
 assert.equal(intervals.size,0,"paused story stays silent");
 run('state="play";soundtrack.resume()');assert.equal(intervals.size,1);
 run('state="story";soundtrack.pause();state="play";soundtrack.updateScene(0)');
 assert.equal(intervals.size,1,"play-state reconciliation recovers missed resume");
 run('gameSettings.music=false;soundtrack.setEnabled(false);state="story";soundtrack.pause();state="play";soundtrack.updateScene(0)');
 assert.equal(intervals.size,0,"recovery honors explicit mute");
 console.log("Title autoplay gesture, 15 unique authored phrases, exact 120 gameplay-second boundaries, crossfades, pause/mute/boss continuity, new run reset PASS");
})().catch(err=>{console.error(err);process.exitCode=1;});
