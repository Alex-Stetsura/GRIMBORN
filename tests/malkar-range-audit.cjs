const fs=require("fs"),path=require("path"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]||path.join(__dirname,"..")),harness=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,path.join(root,"tests"));
const results=[];
for(const viewport of [[320,844],[390,844],[844,390],[1200,680]]){
 const a=load(root,viewport),r=a.run;
 r('hero=7;map=0;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.crit=0;p.damage=26;p.multi=1;p.speed=79;p.cool=0;var hits=[];GameEvents.on("enemy:damage",ev=>hits.push(ev));var make=(x,y)=>{const e={x,y,hp:10000,max:10000,type:0,dead:false,big:false,speed:0,frozen:100,bladeCD:0};enemies.push(e);return e;};var fire=()=>{p.cool=0;updateWeapons(.04)};');
 const dim=r('JSON.stringify({W,H,range:p.range})');
 for(const direction of ["horizontal","vertical"]){
  const init='enemies=[];p.echo=null;p.threadCount=0;p.dash=0;p.burst=0;p.x=p.y=0;p.dx=1;p.dy=0;mx=1;my=0;time=0;dash();for(let i=0;i<6;i++)updatePlayer(.035);release();var anchor={...Malkar.echo()};var heroX=p.x,heroY=p.y;';
  r(init);
  r(direction==='horizontal'?'var close=make(heroX+20,heroY),far=make(anchor.x-210,anchor.y);':'var close=make(heroX+20,heroY),far=make(anchor.x,anchor.y-210);');
  // Force the primary's nearest target to be close to the player, and make
  // a far target the closest legal target to the actual dash origin.
  // Place visible primary farther from echo than the target when possible.
  r(direction==='horizontal'?'close.x=heroX+50;far.x=anchor.x-105;':'close.x=heroX+80;close.y=heroY;far.y=-130;far.x=anchor.x;');
  const before=r('JSON.stringify({anchor,player:{x:p.x,y:p.y},close:{x:close.x,y:close.y,hp:close.hp},far:{x:far.x,y:far.y,hp:far.hp},range:p.range})');
  r('fire()');
  const after=r('JSON.stringify({close:close.hp,far:far.hp,fx:p.sealFx.map(f=>({x:f.x,y:f.y,tx:f.tx,ty:f.ty,color:f.color,r:f.r})),W,H})');
  results.push({viewport,direction,dim:JSON.parse(dim),before:JSON.parse(before),after:JSON.parse(after)});
 }
 // Single target at exactly far horizontal and vertical, actual primary.
 r('enemies=[];p.echo=null;p.threadCount=0;p.x=p.y=0;p.cool=0;var single=make(200,0);fire();');
 const horiz=r('single.hp');
 r('enemies=[];p.threadCount=0;p.cool=0;var single=make(0,200);fire();');
 results.push({viewport,primaryHorizontal200:horiz,primaryVertical200:r('single.hp')});
}
console.log(JSON.stringify(results,null,2));
