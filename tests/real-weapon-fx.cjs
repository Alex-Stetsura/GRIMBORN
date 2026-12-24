const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),root=path.join(__dirname,'..');
const {createCanvas}=require('@napi-rs/canvas');
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const a=new Function('require','__dirname','createCanvas',h+';return load;')(require,__dirname,createCanvas)(root,[390,844]),r=a.run;
const sheet=createCanvas(390*3,500),g=sheet.getContext('2d');
const scenes=[
 ['ICE · true evolution radius',`GameEvents.emit("weapon:cast",{kind:"ice",origin:{x:p.x+46,y:p.y-20},angle:0,radius:55,evolution:true});GameEvents.emit("weapon:impact",{kind:"ice",x:p.x+46,y:p.y-20,evolution:true});shots.push({kind:"ice",x:p.x+32,y:p.y-20,vx:145,vy:0,life:1,evolution:true});`],
 ['LIGHTNING · three actual segments',`for(let i=0;i<3;i++){const e=enemies[i];fx.push({x:p.x,y:p.y,x2:e.x,y2:e.y,bolt:true,life:.17,evolution:true});}`],
 ['VORTEX · true pulse radius',`GameEvents.emit("weapon:cast",{kind:"vortex",origin:{x:p.x+48,y:p.y-20},angle:0,radius:68,evolution:true});`]
];
for(const [i,[name,emit]] of scenes.entries()){
 r('main();hero=0;level=0;map=0;start();p.x=350;p.y=350;enemies.length=0;spawnCD=99999;nextBoss=99999;anim=3;');
 r('for(let j=0;j<3;j++)enemies.push({type:[0,2,4][j],x:p.x+48+(j===1?18:0),y:p.y+(j-1)*65-20,hp:100,max:100,attackAnim:.28,dead:false,flankLane:j})');
 r(emit+';anim=3.10;render();');
 const cv=a.get('game');assert(cv.width>100&&cv.height>100);const x=i*390;g.drawImage(cv,0,Math.floor(cv.height*.20),cv.width,Math.floor(cv.height*.59),x,0,390,500);
 g.fillStyle="#daccb0";g.font="13px Georgia";g.fillText(name,x+9,20);
}
fs.writeFileSync(process.env.REAL_FX_PREVIEW||'/tmp/grimborn-real-fx-game.png',sheet.toBuffer('image/png'));
const ctx=vm.createContext({window:{gameSettings:{graphics:'medium'}},document:{createElement:()=>createCanvas(1,1)},Math:Object.create(Math)});
ctx.Math.random=()=>{throw Error("FX must not consume global simulation RNG");};
vm.runInContext(fs.readFileSync(path.join(root,'src/real-weapon-fx.js'),'utf8'),ctx);const A=ctx.window.RealWeaponFX;
function raster(kind,stage,t,q){ctx.window.gameSettings.graphics=q;const cv=createCanvas(390,260),c=cv.getContext('2d');c.fillStyle="#242525";c.fillRect(0,0,390,260);if(kind==='lightning')A.lightning(c,30,140,270,108,{x:20,y:12,life:.17},true,t);else A.cue(c,{kind,stage,radius:75,evo:true,angle:.2},195,140,t);return cv.toBuffer('image/png').toString('base64');}
for(const [kind,stage] of [['ice','impact'],['vortex','cast'],['lightning','cast']]){
 const s=raster(kind,stage,.2,'medium');assert.equal(s,raster(kind,stage,.2,'medium'));assert.notEqual(s,raster(kind,stage,.43,'medium'));assert.notEqual(s,raster(kind,stage,.2,'low'));
}
const cv=createCanvas(390,844),c=cv.getContext('2d');const start=process.hrtime.bigint();
for(let i=0;i<500;i++){A.lightning(c,20,20,220,200,{x:i,y:6,life:.16},true,i*.1);A.cue(c,{kind:'ice',radius:50,evo:true,stage:'cast'},200,350,.5);A.cue(c,{kind:'vortex',radius:85,evo:true,stage:'cast'},180,350,.5);}
const ms=Number(process.hrtime.bigint()-start)/1e6;
assert(A.cacheSize<=4); A.beginFrame(); let active=0; for(let i=0;i<100;i++)if(A.cue(c,{kind:"vortex",radius:68,evo:true,stage:"cast"},180,350,.5))active++; assert(active<=6&&active>=1);
console.log("PASS actual game Canvas three effects; deterministic raster, animation, quality tiers and no simulation RNG. 1500 native draw calls in",ms.toFixed(1),"ms; cache",A.cacheSize,"entries; not a mobile FPS benchmark.");
