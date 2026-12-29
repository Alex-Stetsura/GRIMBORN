const path=require('node:path'),root=path.join(__dirname,'..'),baseline=process.argv[2];if(!baseline)throw Error('baseline required');
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,80,80).data).digest('hex')}
function load(file,quality='high',particles=true){
 const out=createCanvas(340,300),real=out.getContext('2d'),calls=[],events=new Map(),bossCalls=[];
 const c=new Proxy(real,{get(o,k){const v=o[k];if(typeof v!=='function')return v;return (...args)=>{if(k==='drawImage')calls.push(args);return v.apply(o,args);};},set(o,k,v){o[k]=v;return true;}});
 const ctx=vm.createContext({window:{gameSettings:{graphics:quality,particles}},document:{createElement:()=>createCanvas(80,80)},c,p:{x:-150,y:0},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),X:x=>x,Y:y=>y,W:340,H:300,GameEvents:{on(k,f){const a=events.get(k)||[];a.push(f);events.set(k,a);}},BossArtV2:{death(s,t,x,y){if(s.big||s.finalGuardian){bossCalls.push(s);return true;}return false;}}});
 vm.runInContext(fs.readFileSync(file==='original-mob.js'?path.join(baseline,'src/mob-art-v2.js'):path.join(root,'src/mob-art-v2.js'),'utf8')+';globalThis.mob=MobArtV2;',ctx);
 if(file==='mob-art-v2.js')vm.runInContext(fs.readFileSync(path.join(root,'src/animation.js'),'utf8')+';globalThis.animation=AnimationState;',ctx);
 return {m:ctx.mob,ctx,real,calls,bossCalls,out,emit(k,e){for(const f of events.get(k)||[])f(e);}};
}
const a=load('original-mob.js'),b=load('mob-art-v2.js');let tested=0;
for(const t of a.m.ids)for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let act=0;act<3;act++){assert.equal(hash(a.m.sprite(t,d,f,act)),hash(b.m.sprite(t,d,f,act)));tested++;}
console.log('All native living outputs unchanged pixel-exact:',tested);
const dirs=[[0,150],[150,0],[0,-150],[-150,0]],families=[1,2,9,13,15,34,35,37,38,39,40];
let events=0;
for(const quality of ['high','low'])for(const type of families)for(let dir=0;dir<4;dir++){
 const l=load('mob-art-v2.js',quality),[dx,dy]=dirs[dir],e={type,x:150,y:150,attackAnim:.27,attackKind:'contact',attackTX:150+dx,attackTY:150+dy};
 const pre=JSON.stringify(e);l.m.draw(e,e.x,e.y);assert.equal(JSON.stringify(e),pre);
 const live=l.calls.at(-1),snap=l.m.deathSnapshot(e),snapAgain=l.m.deathSnapshot(e);assert.equal(snap.dir,dir);assert.equal(snap.action,2);assert.equal(JSON.stringify(snap),JSON.stringify(snapAgain));assert.equal(hash(live[0]),hash(l.m.sprite(type,snap.dir,snap.frame,snap.action)));
 l.calls.length=0; l.emit('enemy:death',e);assert.equal(JSON.stringify(e),pre);
 // Draw real event-backed corpse immediately. Exact source, orientation and world origin.
 l.ctx.animation.drawDeaths();const dead=l.calls.at(-1);assert.equal(hash(live[0]),hash(dead[0]));assert.equal(live[1],dead[1]+e.x);assert.equal(live[2],dead[2]+e.y);assert.equal(live[3],dead[3]);assert.equal(live[4],dead[4]);assert.equal(JSON.stringify(e),pre);
 // Mutating enemy after snapshot must not mutate already retained corpse state.
 e.attackTX=50;e.attackTY=50;e.attackAnim=0;l.ctx.anim+=.2;l.calls.length=0;l.ctx.animation.drawDeaths();assert(l.calls.length>0);
 events++;
}
console.log('Actual event death begins with exact last drawn image and world origin; no entity mutation:',events,'all directions high/low');
const m=load('mob-art-v2.js');const undrawn={type:37,x:100,y:100,attackTX:0,attackTY:100};assert.equal(m.m.deathSnapshot(undrawn).dir,3);assert.equal(m.m.deathSnapshot({type:37,x:0,y:0}).dir,0);assert.equal(m.m.deathSnapshot({type:37,big:true}),null);
for(let i=0;i<42;i++)m.emit('enemy:death',{type:37,x:10+i*3,y:100});m.calls.length=0;m.ctx.animation.drawDeaths();assert.equal(m.calls.length,36);m.ctx.anim+=1.101;m.calls.length=0;m.ctx.animation.drawDeaths();assert.equal(m.calls.length,0);
m.emit('enemy:death',{type:38,big:true,x:100,y:100});m.calls.length=0;m.ctx.animation.drawDeaths();assert.equal(m.bossCalls.length,1);assert.equal(m.calls.length,0);
m.emit('run:beforeStart');m.bossCalls.length=0;m.ctx.animation.drawDeaths();assert.equal(m.bossCalls.length,0);
console.log('Existing cap 36, 1.1s ordinary duration, boss dispatch, run clear, undrawn deterministic fallback intact');
