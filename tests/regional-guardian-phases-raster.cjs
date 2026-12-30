const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),output=path.resolve(process.argv[2]||'regional-proof');
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;', "let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
fs.mkdirSync(output,{recursive:true});
const report=[];
for(const [w,h] of [[390,844],[844,390]]){
 const a=load(root,[w,h]),r=a.run;
 for(const [m,id] of [[1,'cave'],[3,'swamp'],[6,'necropolis']]){
  r(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start();gameSettings.graphics='high';gameSettings.shake=false;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=20000;p.regen=0;p.crit=0;enemies=[];spawnCD=nextBoss=9999;time=1800;anim=time;var g=spawnFinalGuardian();var ar=GuardianArena.snapshot();var a0=NaN;for(let i=0;i<32;i++){const a=(${w<h?Math.PI/2:0})+i*Math.PI/16,x=ar.x+Math.cos(a)*110,y=ar.y+Math.sin(a)*110;if(!LocationGeometry.blocked(map,ar.x,ar.y,24)&&!LocationGeometry.blocked(map,x,y,12)){a0=a;break;}}Object.assign(p,{x:ar.x+Math.cos(a0)*110,y:ar.y+Math.sin(a0)*110,dx:-Math.sin(a0),dy:Math.cos(a0)});Object.assign(g,{x:ar.x,y:ar.y,hp:g.max*.69,attack:999});for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),a=a0+i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,g.x+Math.cos(a)*(108+(i%3)*26),g.y+Math.sin(a)*(108+(i%3)*26),11));}render()`);
  A.equal(a.nativeGame.width,w);A.equal(a.nativeGame.height,h);
  const cv=createCanvas(w*3,h+32),ctx=cv.getContext('2d');const labels=['01 BEFORE','02 TRANSFORMATION','03 PLAYER RESPONSE'];
  function frame(i){ctx.fillStyle='#10151b';ctx.fillRect(i*w,0,w,h+32);ctx.fillStyle='#ead8b9';ctx.font='bold 14px sans-serif';ctx.fillText(labels[i],i*w+10,20);ctx.drawImage(a.nativeGame,i*w,32,w,h);fs.writeFileSync(path.join(output,id+'-'+w+'-'+i+'.png'),a.nativeGame.toBuffer('image/png'));}
  frame(0);r('hit(g,g.max*.03,"normal",{terrainDamage:true});for(let i=0;i<78;i++){time+=1/60;anim=time;updatePlayer(1/60);updateEnemies(1/60)}render()');frame(1);
  if(m===6)r('var z=g.regionalPhase.crypt;function gate(side){const a=z.blocks[0],b=z.blocks[1],offset=z.axis==="x"?((a.x+a.w+b.x)/2-z.at.x):((a.y+a.h+b.y)/2-z.at.y);return z.axis==="x"?{x:z.at.x+offset,y:z.at.y+side*52}:{x:z.at.x+side*52,y:z.at.y+offset};}var side=dist(p,gate(-1))<dist(p,gate(1))?-1:1;var targetSide=side;for(let i=0;i<300;i++){const pt=gate(targetSide),d=dist(p,pt);if(d<=8){if(targetSide!==side)break;targetSide=-side;}mx=d>8?(pt.x-p.x)/d:0;my=d>8?(pt.y-p.y)/d:0;time+=1/60;anim=time;updatePlayer(1/60);updateEnemies(1/60)}render()');
  else if(m===3)r('var goal=g.regionalPhase.islands[0];for(let i=0;i<120;i++){let d=dist(p,goal);mx=d>12?(goal.x-p.x)/d:0;my=d>12?(goal.y-p.y)/d:0;time+=1/60;anim=time;updatePlayer(1/60);updateEnemies(1/60)}render()');
  else r('var q=g.regionalPhase;for(let i=0;i<150;i++){const a=Math.atan2(p.y-g.y,p.x-g.x),da=Math.atan2(Math.sin(q.a-a),Math.cos(q.a-a)),side=Math.sign(da)||1;mx=-Math.sin(a)*side;my=Math.cos(a)*side;time+=1/60;anim=time;updatePlayer(1/60);updateEnemies(1/60);if(RegionalGuardianPhases.factor(g)>1)break;}render()');
  frame(2);A(r('!!RegionalGuardianPhases.active()'));report.push(JSON.parse(r('JSON.stringify({map,view:[W,H],active:!!RegionalGuardianPhases.active(),status:RegionalGuardianPhases.status(),crowd:enemies.filter(e=>!e.big&&!e.dead).length,phase:g.phase})')));
  fs.writeFileSync(path.join(output,id+'-'+w+'-stages.png'),cv.toBuffer('image/png'));
 }
}
console.log(JSON.stringify(report,null,2));
