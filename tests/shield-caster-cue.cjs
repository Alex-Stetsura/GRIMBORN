const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
for(const viewport of [[320,568],[390,844],[844,390],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 r('main();hero=0;map=0;level=0;start();p.x=p.y=0;spawn();var runner=enemies[0];runner.x=0;runner.y=0;runner.type=0;runner.hp=1000;runner.max=1000;bossSpawnCount=5;spawn(true);var caster=enemies.find(e=>e.big);gameSettings.particles=true;var callsRng=0,origRng=Math.random;Math.random=()=>{callsRng++;return origRng()};');
 assert(r('caster.type===6&&runner.immortalBy===caster&&caster.shieldTarget===runner'));
 const calls=()=>JSON.parse(a.capture(()=>r('drawShieldCasterHint(runner,X(runner.x),Y(runner.y))')));
 const state=()=>r('JSON.stringify({p,runner:{...runner,immortalBy:undefined},caster:{...caster,shieldTarget:undefined},kills,gold,save,callsRng})');
 for(const big of [false,true])for(const [dx,dy] of [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]){
  r(`caster.big=${big};caster.x=${dx*1500};caster.y=${dy*1500}`);
  const before=state(),line=calls(),after=state();assert.equal(after,before);
  const pts=line.filter(q=>q[0]==='moveTo'||q[0]==='lineTo');
  assert.equal(pts.length,5,'single shaft and two simple arrowhead lines');
  const [x0,y0]=pts[0].slice(1),[x1,y1]=pts[1].slice(1);
  const geo=JSON.parse(r('JSON.stringify({ox:X(runner.x),oy:Y(runner.y)-10,cx:X(caster.x),cy:Y(caster.y)-12,W,H})'));
  const dot=(x1-x0)*(geo.cx-geo.ox)+(y1-y0)*(geo.cy-geo.oy),den=Math.hypot(x1-x0,y1-y0)*Math.hypot(geo.cx-geo.ox,geo.cy-geo.oy);
  assert(dot/den>.9999,'pointer directs toward actual projected caster');
  assert(Math.hypot(x1-geo.ox,y1-geo.oy)<=44.001&&pts.every(q=>q[1]>=0&&q[1]<=geo.W&&q[2]>=0&&q[2]<=geo.H));
 }
 r('caster.x=60;caster.y=0;caster.big=true');assert.equal(calls().length,0,'on-screen mage needs no offscreen cue');
 r('caster.x=1500;caster.dead=true');assert.equal(calls().length,0,'dead caster does not point');
 r('caster.dead=false;runner.immortalBy=null');assert.equal(calls().length,0,'unshielded target no cue');
 r('runner.immortalBy=caster;caster.x=1500;runner.x=1500');assert.equal(calls().length,0,'offscreen protected target no cue');
 r('runner.x=0;caster.big=false;caster.x=W/2+25;gameSettings.particles=true');assert.equal(calls().length,0,'ordinary body already draws link within render margin');
 r('gameSettings.particles=false');assert(calls().length>0,'critical hint when existing particle-based link hidden');
 r('caster.big=true;caster.x=1500;caster.y=0;gameSettings.particles=true;');
 const renderCalls=JSON.parse(a.capture(()=>r('render()')));
 const hintStart=renderCalls.findIndex((q,i)=>q[0]==='set'&&q[1]==='lineCap'&&q[2]==='round'&&renderCalls[i-3]?.[2]==='#82dfff');
 assert(hintStart>=0,'real render invokes the local shield pointer');
 console.log('PASS',viewport.join('x'),'16 actual caster directions, no random/game state mutation, all negative cases, whole renderer invokes cue');
}
