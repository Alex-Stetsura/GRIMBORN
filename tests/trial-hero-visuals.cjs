const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
let seq=0,ops=[];
function canvas(){
 let h=2166136261;
 const add=(k,a)=>{const s=JSON.stringify([k,...a]);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;};
 const g=new Proxy({}, {get(o,k){if(k in o)return o[k];return (...a)=>add(k,a);},set(o,k,v){o[k]=v;add(k,[v]);return true;}});
 return {width:0,height:0,id:++seq,getContext(){return g},get signature(){return h.toString(16)}};
}
const main=new Proxy({}, {get(o,k){if(k in o)return o[k];return (...a)=>ops.push([k,...a.map(v=>v?.id?{id:v.id,width:v.width}:v)]);},set(o,k,v){o[k]=v;ops.push([k,v]);return true;}});
const ctx=vm.createContext({document:{createElement(t){return t==="canvas"?canvas():{style:{},remove(){}}},body:{appendChild(){}}},console:{log(){}},window:{gameSettings:{}},GraphicsPacks:{register(n,p){this.pack=p},select(){}},GameEvents:{on(k,fn){this.events??={};this.events[k]=fn}},EnemyTypes:{get(){}},c:main,W:800,H:600,anim:0,time:0,state:"play",p:{x:50,y:50,dx:1,dy:0,burst:.17,hp:100,max:100},hero:0,setTimeout(){},Math:Object.assign(Object.create(Math),{random(){throw new Error("Graphics must not consume RNG");}}),screenShake:0,glow(){},line(){},rect(){},X:x=>x,Y:y=>y});
function load(name,mut){let code=fs.readFileSync(path.resolve(__dirname,"..",name),"utf8");vm.runInContext(mut?mut(code):code,ctx);}
load("src/animation.js");load("graphics.js",s=>s.replace("window.graphicsLoaded=true;","window.A={directionalHero,cache};window.graphicsLoaded=true;"));
const A=ctx.window.A,ev=ctx.GameEvents.events,evalCode=s=>vm.runInContext(s,ctx),sign=c=>c.signature,base=[];
for(let h=4;h<=6;h++){
 for(let d=0;d<4;d++){
  base.push(sign(A.directionalHero(h,d,0,-1)));
  assert(new Set([0,1,2,3,4,5].map(f=>sign(A.directionalHero(h,d,f,-1)))).size>=4);
  assert.equal(new Set([0,1,2,3].map(f=>sign(A.directionalHero(h,d,0,f)))).size,4);
  assert.notEqual(sign(A.directionalHero(h,d,0,1)),sign(A.directionalHero(h,d,0,-1)));
 }
 ev["run:beforeStart"]();ctx.hero=h;ctx.anim=1;ctx.time=1;ctx.p={x:50,y:50,dx:1,dy:0,burst:.17,dash:3,inv:.32,hp:100,max:100};
 ev["player:dash"]({hero:h});const signatures=[];
 for(let i=0;i<8;i++){
  ctx.anim+=.018;ctx.p.x+=9;ctx.p.burst-=.018;
  const before=JSON.stringify(ctx.p);evalCode("AnimationState.updateMovement()");
  ops=[];ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);
  assert.equal(JSON.stringify(ctx.p),before);signatures.push(JSON.stringify(ops));
  assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===48),"dash retains proper hero");
  assert(!ops.some(a=>a[0]==="drawImage"&&a[1].width===40),"new heroes never draw vampire bat");
 }
 assert(new Set(signatures).size>=6);
 ctx.p.burst=0;ctx.anim+=.02;evalCode("AnimationState.updateMovement()");ctx.anim+=.5;evalCode("AnimationState.updateMovement()");assert.equal(evalCode("AnimationState.dashVisual"),null);
 ctx.window.gameSettings={graphics:"low",particles:false};ctx.p.burst=.17;ev["player:dash"]({hero:h});ops=[];ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);assert(ops.some(a=>a[0]==="drawImage"&&a[1].width===48));
 ctx.window.gameSettings={};
 ev["run:beforeStart"]();ev["player:shoot"]({angle:0});ctx.anim+=.06;ops=[];ctx.GraphicsPacks.pack.actor(ctx.p.x,ctx.p.y,-1,null,1);assert(ops.length>5);
}
assert.equal(new Set(base).size,12);
assert(A.cache.size<=420);
console.log("PASS: 3 trial heroes × 4 cardinal models × 6 walking and 4 attack frames; per-hero non-vampire dash model, particles-off core, bounded cache, no RNG or simulation mutation.");
// Real entry-point renderer, with temporary test stats only because hero
// definitions are owned by the independent gameplay patch.
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const loadGame=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const game=loadGame(path.resolve(__dirname,"..")),run=game.run;
run("if(heroes.length===4)heroes.push(['Берсерк',130,24,80,.4,'#a94e37'],['Проклятый рыцарь',180,25,68,.6,'#81a99b'],['Ведьма',106,24,80,.5,'#9166a7']);");
for(let h=4;h<=6;h++){
 run(`hero=${h};start();spawnCD=9999;nextBoss=9999;render();keys.KeyD=true;dash();updatePlayer(.035);render();release();`);
 assert(run("Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.burst>0"));
}
run("hero=6;start();anim=1;gameSettings.particles=true;gameSettings.graphics='high';");
const projectile={x:22,y:0,vx:150,vy:40,life:1,damage:14,pierce:1,hitTargets:[]};
const drawings=["hex","magic","poison","fire","bat"].map(kind=>game.capture(()=>run("drawWeaponProjectile("+JSON.stringify({...projectile,kind})+")")));
assert.equal(new Set(drawings).size,drawings.length,"hex projectile uniquely rendered");
const before=run("JSON.stringify(p)");
const impacts=["hex","magic","poison"].map(kind=>game.capture(()=>run("GameEvents.emit('weapon:impact',{kind:"+JSON.stringify(kind)+",x:p.x,y:p.y,radius:36,evolution:false});WeaponVisuals.draw();anim+=1;WeaponVisuals.draw()")));
assert.equal(new Set(impacts).size,impacts.length,"hex impact distinct");
assert.equal(run("JSON.stringify(p)"),before);
console.log("PASS: actual index renderer/dash for each new hero, uniquely painted hex projectile and impact with unchanged player state.");
