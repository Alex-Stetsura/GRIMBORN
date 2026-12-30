const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;

const apps=(baseline?[baseline,root]:[root]).map(dir=>{
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[480,320]);
});
for(const a of apps)a.run(`function dummy(dx,dy,hp=10000){return {type:0,x:p.x+dx,y:p.y+dy,hp,max:hp,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}}; function fresh(id,evo,graphics){main();hero=2;map=0;level=0;start();gameSettings.graphics=graphics;gameSettings.particles=true;applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p[id]=5;p[id+"CD"]=0;if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;evolveRunWeapon(id);}enemies=[dummy(60,0),dummy(125,0,5000),dummy(60,64,8000),dummy(60,100,9000)];time=5;anim=5;updateWeapons(.035);}`);
function frame(a,code){a.run(code+";render()");const cv=a.nativeGame;return crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");}


let paired=0,visuals=0,n=0;
const trace=a=>a.run('JSON.stringify({p,enemies,weaponZones,shots,fx,time,anim})');
for(const kind of ['fire','ice','voidBeam'])for(const evo of [false,true])for(const gfx of ['high','low'])for(const particles of [false,true])for(const area of [0,3]){
 for(const a of apps){a.resetSeed();a.run('main();hero=2;map=0;level=0;start();gameSettings.graphics='+JSON.stringify(gfx)+';gameSettings.particles='+particles+';applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.'+kind+'=5;p.'+kind+'CD=0;p.areaRank='+area+';p.critPower=2.5;if('+evo+'){if(allRunSynergies["'+kind+'"].passive)p[allRunSynergies["'+kind+'"].passive]=allRunSynergies["'+kind+'"].rank;evolveRunWeapon("'+kind+'")};enemies=[dummy(47,0),dummy(82,12),dummy(79,-20),dummy(115,40),dummy(155,20)];time=5;anim=5;var observed=[],castEvents=[];if(typeof splashTraceInstalled==="undefined"){var splashTraceInstalled=true;GameEvents.on("weapon:elementSplashVisual",v=>observed.push(JSON.parse(JSON.stringify(v))));GameEvents.on("weapon:cast",v=>castEvents.push(JSON.parse(JSON.stringify(v))));}if("'+kind+'"==="fire"){shoot(enemies[0],true);var b=shots[2];shots.length=0;shots.push(b)}else weaponDefinitions.get("'+kind+'").fire(enemies[0]);');}
 const current=apps[apps.length-1],r=current.run;
 if(baseline){assert.equal(trace(apps[0]),trace(apps[1]));paired++}
 if(kind!=="voidBeam"){
  for(const a of apps)a.run('var initialPos={x:shots[0].x,y:shots[0].y};time+=.31;anim+=.31;updatePlayerShots(.31)');
  if(baseline){assert.equal(trace(apps[0]),trace(apps[1]));paired++}
  const expected=kind==="fire"||evo?1:0;assert.equal(r("observed.length"),expected);if(!particles){r("WeaponVisuals.draw()");assert.equal(r("WeaponVisuals.active"),expected+(kind==="ice"?1:0),"real splash and original ice launch survive when decoration is off");}
  if(expected){
   const event=JSON.parse(r("JSON.stringify(observed[0])"));assert.equal(event.kind,kind);assert.equal(event.evolution,evo);assert(event.radius>0);
   assert.equal(event.radius,r(kind==="fire"?'weaponRadius(p.evoFire?52:32)':'weaponRadius(34+p.ice*3)'));
   if(kind==="fire"){assert(Math.abs(event.x-r("enemies[0].x-10"))<1e-8);assert.equal(event.y,r("enemies[0].y"));}
   else assert(r("observed[0].x===enemies[0].x&&observed[0].y===enemies[0].y"));
   visuals++;
  }
 }else{
  if(!particles)assert.equal(r("WeaponVisuals.active"),evo?2:1,"actual beams persist even when particles off");const c=JSON.parse(r("JSON.stringify(castEvents.filter(e=>e.kind==='voidBeam'))"));assert.equal(c.length,evo?2:1);for(const v of c){assert.equal(v.radius,r("p.range+35+(p.evoVoidBeam?40:0)"));assert.equal(v.width,r("weaponRadius((11+p.voidBeam*2)*(p.evoVoidBeam?1.2:1))"));assert.equal(v.evolution,evo);visuals++;}
 }
 // Complete real render, all high/low effects and particles settings.
 for(const a of apps)a.run('anim+=.055;render()');
 if(baseline){assert.equal(trace(apps[0]),trace(apps[1]));paired++}
 if(process.env.ELEMENT_PROOF_DIR&&baseline&&gfx==="high"&&particles&&area===3&&evo){for(const [i,a] of apps.entries())fs.writeFileSync(path.resolve(process.env.ELEMENT_PROOF_DIR,'gb81-element-'+kind+'-'+i+'.png'),a.nativeGame.toBuffer('image/png'));n++;}
}
console.log("PASS",paired,"exact gameplay states;",visuals,"actual splash/beam metadata;",n,"before/after native scenes");
