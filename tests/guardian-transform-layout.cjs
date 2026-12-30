const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),report={legal:0,triggered:0,perMap:{}};
for(const mapId of [0,4,5,7]){
 const a=load(root,[390,844]),r=a.run;report.perMap[mapId]=[];
 for(const radius of [100,150,285,400]){
  let legal=0,active=0;
  for(let i=0;i<16;i++){
   const q=JSON.parse(r(`main();map=${mapId};hero=2;level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=20000;enemies=[];time=1800;var g=spawnFinalGuardian(),ar=GuardianArena.snapshot();var a0=${i}*Math.PI/8,loc={x:ar.x+Math.cos(a0)*${radius},y:ar.y+Math.sin(a0)*${radius}};var legal=!LocationGeometry.blocked(map,loc.x,loc.y,12)&&!LocationGeometry.blocked(map,ar.x,ar.y,24)&&dist(loc,ar)<ar.radius-13;Object.assign(p,loc);Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});hit(g,g.max*.03,'normal',{terrainDamage:true});JSON.stringify({legal,active:!!(g.rootHearts||g.choirRelay||g.marshalCommand||g.abyssFold)})`));
   if(q.legal){legal++;assert(q.active,JSON.stringify({mapId,radius,i,q}));active++;}
  }
  report.legal+=legal;report.triggered+=active;report.perMap[mapId].push({radius,legal,active});
 }
}
assert(report.triggered===report.legal&&report.legal>=240);console.log(JSON.stringify(report,null,2));
