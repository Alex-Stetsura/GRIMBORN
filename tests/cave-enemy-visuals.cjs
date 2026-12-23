/* Actual index entry-point visual coverage for the six new cave enemies. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
r("map=1;start();anim=1;window.gameSettings.particles=true;window.gameSettings.graphics='high';");
const types=[13,14,15,16,17,18],kinds=["rock","dive","web","hunt","beam","spore"],ranges=[14,15,30,15,8,32],all=[];
for(const type of types){
 for(let d=0;d<4;d++){
  const sig=(f,a)=>app.capture(()=>r(`caveSpriteCache.clear();caveCreatureSprite(${type},${d},${f},${a})`));
  assert(new Set([0,1,2,3,4,5].map(f=>sig(f,0))).size>=3,"variable gait/wing cycle "+[type,d]);
  assert.notEqual(sig(0,0),sig(0,1),"warning pose "+type);
  assert.notEqual(sig(0,1),sig(0,2),"release pose "+type);
  all.push(sig(0,0));
 }
}
assert.equal(new Set(all).size,24,"actual distinct 6×4 view drawings");
r("for(let t=13;t<=18;t++)for(let d=0;d<4;d++)for(let f=0;f<6;f++)for(let a=0;a<3;a++)caveCreatureSprite(t,d,f,a);");
assert(r("caveSpriteCache.size<=144"));
const warnings=[];
for(let i=0;i<types.length;i++){
 const type=types[i],kind=kinds[i],rad=ranges[i],e={type,caveKind:kind,caveWarn:.45,caveWarnMax:.9,caveOX:0,caveOY:0,caveTX:95,caveTY:35,caveAngle:.35,caveRadius:rad,attackAnim:0,caveRays:[{x:0,y:0,tx:60,ty:20,width:rad},{x:60,y:20,tx:45,ty:75,width:rad}],x:0,y:0};
 warnings.push(app.capture(()=>r("drawCaveWarning("+JSON.stringify(e)+")")));
}
assert.equal(new Set(warnings).size,6);
assert(warnings.every(w=>w.includes('"scale",1,0.72')));
assert(warnings[2].includes('"arc",95,35,30'));
assert(warnings[5].includes('"arc",95,35,32'));
assert(warnings[4].includes('"arc",60,20,8'));
assert(warnings[0].includes('"arc",60,20,14'));
function signature(type,event,t,quality="high",particles=true){
 r(`main();map=1;start();window.gameSettings.graphics="${quality}";window.gameSettings.particles=${particles};anim=10;GameEvents.emit("${event}",{type:${type},x:p.x,y:p.y,tx:p.x+15,ty:p.y+10,attackTX:p.x+15,attackTY:p.y+10,attackKind:"cave-${kinds[type-13]}",big:false});anim=10+${t};`);
 const before=r("JSON.stringify(p)");
 const sig=app.capture(()=>r(event==="enemy:death"?"AnimationState.drawDeaths()":"AnimationState.drawEnemyAttacks()"));
 assert.equal(r("JSON.stringify(p)"),before);
 return sig;
}
for(const type of types){
 assert.equal(new Set([.05,.26,.54,.8].map(t=>signature(type,"enemy:death",t))).size,4);
 assert(signature(type,"enemy:death",.42,"low",false).includes('"fillRect"'));
}
for(const event of ["enemy:attack","enemy:impact","enemy:death"]){
 assert.equal(new Set(types.map(type=>signature(type,event,.2))).size,6,event+" six distinct species");
}
r("if(typeof CaveHazards==='undefined')globalThis.CaveHazards=[];CaveHazards.length=0;map=1;start();");
const hazards=[];
for(const [kind,radius] of [["rock",10],["web",30],["spore",32]]){
 r(`CaveHazards.length=0;CaveHazards.push({kind:"${kind}",x:p.x,y:p.y,radius:${radius},life:1,maxLife:2,vx:50,vy:0,bounces:1});`);
 hazards.push(app.capture(()=>r("drawCaveHazards()")));
}
assert.equal(new Set(hazards).size,3);
r("CaveHazards.length=0;enemies=[];for(let t=13;t<=18;t++)enemies.push({type:t,x:p.x+(t-15)*28,y:p.y+40,hp:100,max:100,attackAnim:0,hit:0,dead:false,big:false,speed:45,caveKind:['rock','dive','web','hunt','beam','spore'][t-13]});");
const before=r("JSON.stringify({p,enemies})");
assert(app.capture(()=>r("render()")).includes('"drawImage"'));
assert.equal(r("JSON.stringify({p,enemies})"),before);
r("enemies=[];anim=1;for(let i=0;i<1000;i++)GameEvents.emit('enemy:death',{type:13+i%6,x:p.x,y:p.y});anim=1.4;");
assert(JSON.parse(app.capture(()=>r("AnimationState.drawDeaths()"))).length<25000);
r("anim=50");assert.equal(JSON.parse(app.capture(()=>r("AnimationState.drawDeaths()"))).length,0);
console.log("PASS: six unique cave species × 4 model views, 6 gait frames, warn/release, 6 attacks/confirmed impacts/deaths, exact projected radii and reflected paths, 3 hazards, real entry-point rendering, bounded cache and no simulation mutation.");
