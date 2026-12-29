/* Native movement integration, in TEST2 independent isolated save.
   Tests do not write actual player saves, modify combat or render styles. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(process.argv[2]||path.resolve(__dirname,".."));
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root,[390,844]),r=a.run;
const steps=[{label:"60fps",series:[1/60]},{label:"30fps",series:[1/30]},{label:"25fps",series:[.04]},{label:"22fps",series:[.045]},{label:"variable",series:[.014,.045,.019,.032,.011,.04]}];
function simulate(hero,series,walking){
 return r(`(()=>{hero=${hero};level=0;map=0;save.morbiusHero=${hero===3};save.challengeHeroes={4:true,5:true,6:true};start();let t=0,i=0;const series=${JSON.stringify(series)},speed=p.speed,x=p.x,y=p.y,expectedCooldown=runDashCooldown();p.dx=1;p.dy=0;mx=${walking?1:0};my=0;keys={};dash();const initial={inv:p.inv,burst:p.burst,cd:p.dash};while(t<.25-1e-10){const dt=Math.min(.25-t,series[i++%series.length]);time+=dt;updatePlayer(dt);t+=dt;}return {hero,walking:${walking},speed,dx:p.x-x,dy:p.y-y,inv:p.inv,burst:p.burst,cd:p.dash,expectedCooldown,start:initial};})()`);
}
const records=[];
for(let hero=0;hero<10;hero++)for(const walking of [false,true])for(const st of steps){
 const v=simulate(hero,st.series,walking),expected=v.speed*(v.start.burst*4+(walking?.25-v.start.burst:0));records.push({...v,step:st.label,expected});
 if(process.env.GB_DASH_BASELINE!=="1"){assert(Math.abs(v.dx-expected)<1e-7,JSON.stringify(v));assert(Math.abs(v.dy)<1e-7);assert(Math.abs(v.inv-.07)<1e-7);assert.equal(v.burst,0);assert(Math.abs(v.cd-(v.expectedCooldown-.25))<1e-7);assert.equal(v.start.inv,.32);assert.equal(v.start.burst,hero===7?.21:.17);}
}
if(process.env.GB_DASH_BASELINE==="1"){console.log(JSON.stringify(records));process.exit(0);}
const collision=r(`(()=>{hero=0;map=0;level=0;start();let o=LocationGeometry.query(0,-900,-900,900,900).find(q=>q.solid&&q.w>=20&&q.h>=20&&q.kind!=="stream"&&!LocationGeometry.blocked(0,q.x-15,q.y+q.h/2,12));if(!o)return null;const x=o.x-15,y=o.y+o.h/2;p.x=x;p.y=y;p.dx=1;p.dy=0;mx=1;my=0;keys={};dash();for(let i=0;i<5;i++){time+=.04;updatePlayer(.04);}return {x:p.x,y:p.y,wall:o.x,blocked:LocationGeometry.blocked(0,p.x,p.y,12)};})()`);
assert(collision&&!collision.blocked&&collision.x<=collision.wall-11.99,JSON.stringify(collision));
console.log("PASS 10 heroes × 5 timestep patterns × stationary/moving, same nominal distance, 0.32 s immunity, cooldown, solid terrain collision",JSON.stringify({samples:records.length,collision,stationary:records.filter(v=>!v.walking&&v.hero===0).map(v=>({step:v.step,distance:v.dx,expected:v.expected}))}));
