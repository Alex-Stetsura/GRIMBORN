const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const path=require('node:path'),{readBossArtSource}=require('../scripts/boss-raster-source.cjs'); const root=path.resolve(__dirname,'..','src')+'/',old=path.resolve(process.argv[2],'src')+'/';
function hash(cv){return crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex')}
function load(current,W,H,quality){
 const main=createCanvas(W,H),g=main.getContext('2d'),calls=[],events=new Map(),lights=[{x:1,y:2}],clips=[];
 const c=new Proxy(g,{get(o,k){const v=o[k];if(typeof v!=='function')return v;return(...a)=>{if(k==='drawImage')calls.push(a);if(k==='clip')clips.push(k);return v.apply(o,a);};},set(o,k,v){o[k]=v;return true;}});
 const ctx=vm.createContext({window:{gameSettings:{graphics:quality,particles:true}},gameSettings:{graphics:quality,particles:true},document:{createElement:()=>createCanvas(112,112)},canvas:main,c,p:{x:200,y:300},anim:.59,atob,Uint8ClampedArray,Math,Map,WeakMap,Number,Object,Set,console,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),X:x=>x,Y:y=>y,W,H,lights,GameEvents:{on(k,f){const a=events.get(k)||[];a.push(f);events.set(k,a);}},addEventListener(){},SwampPatriarch:{submerged:e=>!!e.submerged}});
 const own=current?root:old;
 vm.runInContext(readBossArtSource(own+'boss-art-v2.js')+fs.readFileSync(own+'animation.js','utf8')+';globalThis.ba=BossArtV2;globalThis.an=AnimationState;',ctx);
 vm.runInContext(fs.readFileSync(root+'guardian-visuals.js','utf8')+';'+fs.readFileSync(own+'seal-cinematics.js','utf8').replace('return Object.freeze({play,story','return Object.freeze({captureGuardian,play,story')+';globalThis.sc=GuardianCinematic;',ctx);
 return {main,g,calls,clips,events,ctx,ba:ctx.ba,an:ctx.an,sc:ctx.sc,emit(k,e){for(const f of events.get(k)||[])f(e);}};
}
const finals=[['forest',0],['cave',8],['village',10],['swamp',21],['fortress',25],['cathedral',31],['necropolis',33],['abyss',38]];
const bosses=[{type:3,trialJudge:true,big:true},{type:7,morbiusBoss:true,big:true},{type:12,miniBoss:true,big:true},{type:0,big:true},{type:38,big:true},{type:13,miniBoss:true,big:true},...finals.map(([guardianId,type])=>({type,big:true,finalGuardian:true,guardianId,armDetached:guardianId==='village'}))];
for(const [W,H,quality] of [[390,844,'high'],[844,390,'low']]){
 const a=load(false,W,H,quality),b=load(true,W,H,quality);let checked=0,cinematics=0;
 for(const props of bosses)for(const phase of props.type===12?[1]:[1,2,3])for(let dir=0;dir<4;dir++){
  const angle=[Math.PI/2,0,-Math.PI/2,Math.PI][dir],e={x:170,y:190,attackAnim:.25,specialAngle:angle,mWarn:0,mAnim:.25,mDashAngle:angle,phase,...props};
  const before=JSON.stringify(e);b.emit('run:beforeStart');b.calls.length=0;b.ba.draw(e,e.x,e.y);let live=b.calls.at(-1),q=b.ba.deathSnapshot(e);assert.equal(JSON.stringify(e),before);assert.equal(q.dir,dir);assert.equal(hash(live[0]),hash(b.ba.spriteForSnapshot(q)));
  a.calls.length=0;a.ba.draw({...e},e.x,e.y);let previous=a.calls.at(-1);if(!(props.guardianId==="fortress"&&live[0].width===224&&previous[0].width===112)&&!props.trialJudge&&!props.morbiusBoss&&!(!props.finalGuardian&&[13,38].includes(props.type)))assert.equal(hash(live[0]),hash(previous[0]));assert.deepEqual(live.slice(1),previous.slice(1),'live pose unchanged');
  // Calling the public pose function after a draw must not change the stored actual frame.
  b.ba.pose(e,b.ba.pickKey(e));assert.equal(JSON.stringify(b.ba.deathSnapshot(e)),JSON.stringify(q));
  e.dead=true;const preDeath=JSON.stringify(e);b.emit('enemy:death',e);b.calls.length=0;b.an.drawDeaths();let death=b.calls.at(-1);
  assert.equal(hash(death[0]),hash(live[0]));assert.equal(death[1]+e.x,live[1]);assert.equal(death[2]+e.y,live[2]);assert.equal(death[3],live[3]);assert.equal(death[4],live[4]);assert.equal(JSON.stringify(e),preDeath);checked++;
  if(e.finalGuardian){
   const oldCanvas=hash(b.main),oldLights=JSON.stringify(b.ctx.lights);b.calls.length=0;const actual=b.sc.captureGuardian(e);
   assert.equal(hash(b.main),oldCanvas);assert.equal(JSON.stringify(b.ctx.lights),oldLights);assert.equal(b.calls.length,0,'no main canvas draw or backup with real snapshot');
   const density=["forest","cave","swamp","fortress"].includes(e.guardianId)?2:1,expected=createCanvas(144*density,144*density),g=expected.getContext('2d');g.scale(density,density);const top=(e.guardianId==='cathedral'||e.guardianId==='abyss'?132:125)-q.size*106/112-q.bob;
   g.imageSmoothingEnabled=density>1;g.drawImage(live[0],Math.round(72-q.size*.5),Math.max(0,Math.min(144-q.size,Math.round(top))),q.size,q.size);
   assert.equal(hash(actual),hash(expected),'seal source rendered from exact original live raster');cinematics++;
  }
 }
 for(const [guardianId,type] of finals){
  const e={type,x:170,y:190,big:true,finalGuardian:true,guardianId,phase:3,armDetached:guardianId==='village'};assert.equal(b.ba.deathSnapshot(e),null);
  const old=a.sc.captureGuardian({...e}),fresh=b.sc.captureGuardian(e);if(guardianId!=="fortress")assert.equal(hash(old),hash(fresh),'unrendered fallback direct crop changed '+guardianId);else {assert.equal(fresh.width,144);assert.notEqual(hash(old),hash(fresh));}
 }
 // Actual submerged body is clipped externally in drawBody and remains at that same offset in first corpse frame.
 const e={type:21,guardianId:'swamp',big:true,finalGuardian:true,phase:3,x:170,y:190,submerged:true,specialAngle:0,attackAnim:.4};b.emit('run:beforeStart');b.calls.length=0;b.ba.draw(e,e.x,e.y+57);const live=b.calls.at(-1);assert(b.ba.deathSnapshot(e).submerged);b.emit('enemy:death',e);b.calls.length=0;b.clips.length=0;b.an.drawDeaths();const dead=b.calls.at(-1);assert.equal(hash(dead[0]),hash(live[0]));assert.equal(dead[1]+e.x,live[1]);assert.equal(dead[2]+e.y,live[2]);assert.equal(b.clips.length,1);
 console.log('PASS',W,H,quality,'living art and actual first death image+size+origin exact',checked,'all 8 final phases pose-only seal source',cinematics,'7 unaffected unrendered fallback crops exact; changed Fortress verified, submerged Patriarch clip exact');
}
