const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),crypto=require("crypto"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),baseline=process.argv[2];assert(baseline,"exact TEST.115 baseline required");
const width=Number(process.argv[3]||390),viewport=width===390?[390,844]:[844,390];
const out=process.env.PHYSICAL_WEAPON_PROOF;
function load(dir){
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace("id,width:0,height:0,style:{}","id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace("return {run,get,storage,","return {nativeGame,run,get,storage,");
 return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,viewport);
}
const apps=[load(baseline),load(root)],r=apps[1].run;
const cardIds=["spear","poison","ice","chakram","runeMine","hammer","boneShield","graveChain","raven","blades"];
const unchanged=["fire","bolt","multi","gust","dragon","vortex","voidBeam","funeralLantern","tollBell","glassBow","bloodQuill","starCompass"];
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
const card=(a,id,e)=>a.run('MenuIcons.icon('+JSON.stringify((e?"E":"")+id)+')');
for(const id of cardIds)for(const e of [false,true]){
 const old=card(apps[0],id,e),cv=card(apps[1],id,e);
 assert(cv&&cv.width===192&&cv.height===192,id);
 assert.notEqual(hash(old),hash(cv),id+" actual menu card changed");
 assert.equal(hash(cv),hash(r('WeaponArtV2.iconAsset('+JSON.stringify(id)+','+e+')')),id+" exact model linked to actual card");
}
for(const id of unchanged)for(const e of [false,true]){
 const a=card(apps[0],id,e),b=card(apps[1],id,e);assert.equal(!!a,!!b);if(a)assert.equal(hash(a),hash(b),id+" approved unrelated menu art exact");
}
const manifest=JSON.parse(fs.readFileSync(path.join(root,"art/source-raster/weapon-physical-native192-manifest.json"),"utf8"));
const seen=new Set();
for(const name of ["spear","arrow","poison","ice","chakram","dagger","boneShield","runeMine","raven"])for(const e of [false,true])for(const f of name==="raven"?[0,1,2,4]:[0]){
 const cv=r('WeaponPhysicalArt.sprite('+JSON.stringify(name)+','+e+','+f+')');
 assert.equal(cv.width,192);seen.add(hash(cv));
 const px=cv.getContext("2d").getImageData(0,0,192,192).data;
 let n=0,minX=192,maxX=-1,minY=192,maxY=-1;for(let i=3;i<px.length;i+=4)if(px[i]>96){const x=((i-3)/4)%192,y=Math.floor((i-3)/4/192);n++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 assert(n>700&&minX>=1&&maxX<191&&minY>=1&&maxY<191,name+" opaque bounded native source");
}
assert.equal(seen.size,24);assert.equal(r("WeaponPhysicalArt.cacheSize()"),24);
for(const a of apps)a.run(`function physDummy(dx,dy){return {type:0,x:p.x+dx,y:p.y+dy,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}};
function physSetup(id,e,mapIndex){main();hero=2;map=mapIndex;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});gameSettings.graphics="high";gameSettings.renderResolution="sharp";gameSettings.particles=true;applyArtDensity(desiredArtDensity());p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.x=0;p.y=0;p.dx=1;p.dy=0;mx=0;my=0;keys={};p[id]=5;p[id+"CD"]=0;if(e){const syn=allRunSynergies[id];p[id]=syn.max||5;p[syn.passive||syn.stat]=syn.rank;if(!evolveRunWeapon(id))throw Error("illegal evolution "+id);}enemies=[physDummy(88,0),physDummy(94,32),physDummy(90,-32),physDummy(40,25),physDummy(40,-25)];time=5;anim=5;if(id==="blades")updateWeapons(.035);else weaponDefinitions.get(id).fire(enemies[0]);}`);
const trace=a=>a.run('JSON.stringify({p,enemies,shots,weaponZones,poisonPools,fx,time,anim})');
let parity=0,changed=0,exact=0;
for(const map of [0,1])for(const id of ["spear","poison","ice","chakram","raven","runeMine","boneShield","blades","hammer","graveChain"])for(const e of [false,true]){
 for(const a of apps){a.resetSeed();a.run(`physSetup("${id}",${e},${map})`);}
 for(const [j,dt] of [0,.16,.12,.12].entries()){
  for(const a of apps)a.run(`time+=${dt};anim+=${dt};updatePlayerShots(${dt});updateWeaponZones(${dt});render()`);
  assert.equal(trace(apps[0]),trace(apps[1]),id+" frame "+j+" exact gameplay");parity++;
  const same=hash(apps[0].nativeGame)===hash(apps[1].nativeGame);
  if(["hammer","graveChain"].includes(id)){assert(same,id+" approved actual animation exact");exact++;}else if(!same)changed++;
  if(out&&map===0&&e&&j===1){for(const [i,a] of apps.entries())fs.writeFileSync(path.join(out,`${id}-${width}-${i}.png`),a.nativeGame.toBuffer("image/png"));}
 }
}
assert(changed>=35,"actual rendered weapons visibly changed");
console.log({viewport,manifest:!!manifest,uniquePoses:seen.size,parity,changed,approvedAnimationExact:exact,actualCards:20,unrelatedCardsExact:24});
