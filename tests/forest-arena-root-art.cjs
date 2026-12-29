const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),root=path.resolve(__dirname,".."),a=load(root),r=a.run;
A.deepEqual(JSON.parse(r('JSON.stringify([0,1,2,3].map(i=>ForestArenaArt.sourceSize(i)))')),[[224,130],[141,224],[224,216],[224,106]]);
A.equal(r('ForestArenaArt.cacheSize()'),0);
r('main();map=0;hero=0;level=0;start();gameSettings.graphics="high";p.need=p.cool=1e9;spawnCD=nextBoss=9999;render()');
A.equal(r('ForestArenaArt.cacheSize()'),0,'ordinary forest outside final arena no wall');
r('time=1799.99;update(.04);var ar=GuardianArena.snapshot(),g=guardianRun.enemy;enemies=[g];A0=ar.x;B0=ar.y');
A(r('ar.active&&ar.radius===470'));
for(const b of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 r(`var at=LocationGeometry.free(0,ar.x+Math.cos(${b})*420,ar.y+Math.sin(${b})*420,12);Object.assign(p,at);var before=JSON.stringify({p,ar,geometry:LocationGeometry.query(0,ar.x-500,ar.y-500,ar.x+500,ar.y+500)});render();var after=JSON.stringify({p,ar,geometry:LocationGeometry.query(0,ar.x-500,ar.y-500,ar.x+500,ar.y+500)});`);
 A.equal(r('before'),r('after'),'render changes no physical geometry or player');
 // Actual north/south glyph arch and east/west rooted edge keep exact
 // pre-existing radial constrain: movement in direction of gate never exits.
 r(`mx=Math.cos(${b});my=Math.sin(${b});keys={};for(let i=0;i<100;i++)updatePlayer(.04);mx=my=0;`);
 A(r('dist(p,ar)<=ar.radius-12+1e-6&&p.hp>0'),'real native boundary at glyph arch/side wall');
}
A.equal(r('ForestArenaArt.cacheSize()'),4);
r('main();map=1;start();time=1799.99;update(.04);ar=GuardianArena.snapshot();p.x=ar.x+430;p.y=ar.y;render()');
A(r('ar.map===1&&ForestArenaArt.cacheSize()===4'));
console.log("PASS all original 4 alpha HD prop sizes, lazy cache, active-only art, four actual native boundary movement constraints incl two glyph arches, no render/player/terrain mutation, other maps unchanged");
