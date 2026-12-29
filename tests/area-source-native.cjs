const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;

const apps=(baseline?[baseline,root]:[root]).map(dir=>{
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[480,320]);
});
for(const a of apps)a.run(`function dummy(dx,dy,hp=10000){return {type:0,x:p.x+dx,y:p.y+dy,hp,max:hp,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}}; function fresh(id,evo,graphics){main();hero=2;map=0;level=0;start();gameSettings.graphics=graphics;gameSettings.particles=true;applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p[id]=5;p[id+"CD"]=0;if(evo){p[weaponSynergies[id].passive]=weaponSynergies[id].rank;evolveRunWeapon(id);}enemies=[dummy(60,0),dummy(125,0,5000),dummy(60,64,8000),dummy(60,100,9000)];time=5;anim=5;updateWeapons(.035);}`);
function frame(a,code){a.run(code+";render()");const cv=a.nativeGame;return crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");}

let n=0,parity=0;
const trace=a=>a.run('JSON.stringify({p,enemies,weaponZones,shots,fx,time,anim})');
for(const id of ['gust','runeMine','boneShield'])for(const evo of [false,true])for(const gfx of ['high','low'])for(const particles of [false,true]){
 for(const a of apps){a.resetSeed();a.run('main();hero=2;map=0;level=0;start();gameSettings.graphics='+JSON.stringify(gfx)+';gameSettings.particles='+particles+';applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1000;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.'+id+'=5;p.'+id+'CD=0;if('+evo+'){p[weaponSynergies["'+id+'"].passive]=weaponSynergies["'+id+'"].rank;evolveRunWeapon("'+id+'")};enemies=[dummy(0,39),dummy(15,35),dummy(60,0),dummy(110,40)];time=5;anim=5;weaponDefinitions.get("'+id+'").fire(enemies[0]);');}
 const current=apps[apps.length-1],r=current.run;
 assert.equal(r("WeaponVisuals.active"),id==="runeMine"?0:1,"placement/cast has only a genuine source");
 const states=[['placement',''],['.1','time+=.1;anim+=.1;updateWeaponZones(.1)'],['.14','time+=.14;anim+=.14;updateWeaponZones(.14)'],['.16','time+=.16;anim+=.16;updateWeaponZones(.16)'],['block',id==='boneShield'?'interceptBoneShot({x:p.x+20,y:p.y+10,life:1,damage:12})':''],['.09','time+=.09;anim+=.09;updateWeaponZones(.09)']];
 for(const [phase,code] of states){for(const a of apps){a.run(code||'void 0');}if(baseline){assert.equal(trace(apps[0]),trace(apps[1]),id+phase);parity++;}if(phase===".14"&&id==="runeMine"&&evo)assert.equal(r("WeaponVisuals.active"),2,"two actual evolved detonations only");if(phase==="block"&&id==="boneShield"){r("WeaponVisuals.draw()");assert.equal(r("WeaponVisuals.active"),1,"one actual blocked arrow and optional retaliation");}
  if(process.env.AREA_PROOF_DIR&&baseline&&gfx==='high'&&particles&&evo&&((id==='gust'&&phase==='placement')||(id==='runeMine'&&(phase==='placement'||phase==='.14'))||(id==='boneShield'&&phase==='.09'))){for(const [i,a] of apps.entries()){a.run('render()');fs.writeFileSync(path.resolve(process.env.AREA_PROOF_DIR,'gb81-area-'+id+'-'+phase+'-'+i+'.png'),a.nativeGame.toBuffer('image/png'));}n++;}
 }
}
// Accepted retaliation and exhausted ward: use the actual hostile arrow path,
 // no synthetic counter event. Source/target telemetry is presentation-only.
for(const a of apps){a.resetSeed();a.run('main();hero=2;map=0;level=0;start();gameSettings.graphics="high";gameSettings.particles=false;p.crit=0;p.damage=30;p.boneShield=5;p.wardRank=2;evolveRunWeapon("boneShield");p.x=p.y=0;enemies=[dummy(47,0)];time=5;anim=5;var observed=[];GameEvents.on("weapon:boneInterceptVisual",v=>observed.push(JSON.parse(JSON.stringify(v))));weaponDefinitions.get("boneShield").fire(enemies[0]);var arrow={x:120,y:0,vx:-200,vy:0,life:1,damage:12,kind:"ranged"};advanceEnemyArrow(arrow,.3)');}
const r=apps[apps.length-1].run;
assert(r('arrow.life===0&&p.boneCharges===4&&observed.length===1&&observed[0].target.x===47&&Math.abs(observed[0].x-p.boneRadius)<.001'));
if(baseline)assert.equal(trace(apps[0]),trace(apps[1]));
for(const a of apps)a.run('enemies=[];var second={x:120,y:0,vx:-200,vy:0,life:1,damage:12,kind:"ranged"};advanceEnemyArrow(second,.3)');
assert(r('second.life===0&&p.boneCharges===3&&observed.length===2&&observed[1].target===null'));
if(baseline)assert.equal(trace(apps[0]),trace(apps[1]));
for(const a of apps)a.run('p.boneCharges=0;var third={x:120,y:0,vx:-200,vy:0,life:1,damage:12,kind:"ranged"};advanceEnemyArrow(third,.3)');
assert(r('third.life>0&&observed.length===2'));
if(baseline)assert.equal(trace(apps[0]),trace(apps[1]));
console.log('PASS actual area source counts and core effects high/low particles on/off;',parity,'exact paired states',n,'before/after native full frames');
