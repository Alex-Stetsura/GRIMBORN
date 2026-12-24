/* Weather scheduling + real game index/QA renderer. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const ctx=vm.createContext({window:{},Math:Object.assign(Object.create(Math),{random(){throw Error("Weather consumed combat RNG");}}),Date,crypto:{getRandomValues(a){a[0]=42;a[1]=7;return a;}}});
vm.runInContext(fs.readFileSync(path.join(root,"src/weather.js"),"utf8")+";globalThis.A=WeatherState",ctx);
const A=ctx.A;
const n=40000;
for(const map of [0,2]){
 const weather={},sky={};
 for(let i=0;i<n;i++){
  const p=A.makePlan(map,i);weather[p.weather]=(weather[p.weather]||0)+1;sky[p.sky]=(sky[p.sky]||0)+1;
  if(i<10)assert.equal(JSON.stringify(p),JSON.stringify(A.makePlan(map,i)),"same shared seed plan");
  const rule=A.WeatherRules[p.weather];
  assert(p.weatherDuration>=rule.min&&p.weatherDuration<=rule.max);
  if(p.weather!=="clear"){
   assert(p.weatherStart>=120&&p.weatherStart+p.weatherDuration<=1680);
   const from=p.weatherStart,to=from+p.weatherDuration;
   assert.equal(A.sample(p,from-1).intensity,0);
   assert.equal(A.sample(p,from).intensity,0);
   assert(A.sample(p,from+rule.fade/2).intensity>0&&A.sample(p,from+rule.fade/2).intensity<1);
   assert.equal(A.sample(p,from+rule.fade).intensity,1);
   assert.equal(A.sample(p,to+1).intensity,0);
  }
  if(p.sky==="dawn"||p.sky==="dusk"){
   assert(p.skyStart>=420&&p.skyStart<=1080&&p.skyDuration>=45&&p.skyDuration<=75);
   const before=A.sample(p,p.skyStart-1).daylight,mid=A.sample(p,p.skyStart+p.skyDuration/2),after=A.sample(p,p.skyStart+p.skyDuration+1).daylight;
   assert.equal(mid.daylight,.5);assert(mid.twilight>.99);assert.notEqual(before,after);
  }else assert.equal(A.sample(p,1).daylight,A.sample(p,1799).daylight);
 }
 for(const [key,rule] of Object.entries(A.WeatherRules))assert(Math.abs(weather[key]/n*100-rule.chance)<.65,key+" frequency");
 for(const [key,chance] of Object.entries(A.SkyRules))assert(Math.abs(sky[key]/n*100-chance)<.65,key+" frequency");
 console.log("Map",map, "weather %:",Object.fromEntries(Object.entries(weather).map(([k,v])=>[k,(v/n*100).toFixed(2)])), "sky %:",Object.fromEntries(Object.entries(sky).map(([k,v])=>[k,(v/n*100).toFixed(2)])));
}
for(let i=0;i<1000;i++){const p=A.makePlan(1,i);assert.equal(p.sky,"cave");assert.equal(p.weather,"clear");assert.equal(A.sample(p,900).intensity,0);}
assert.equal(A.ambient(0,1).a,.73);A.reset(0,120);assert.equal(A.ambient(0,1).a,.73);
assert.equal(A.preview(0,"storm",0),false,"preview is unavailable outside QA");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),app=load(root),r=app.run;
// A pending soul no longer overrides the chosen map; schedule follows selection.
r("map=0;save.pendingSoul={map:2,x:0,y:0,gold:1};start();");
assert.equal(r("map"),0);assert.equal(r("WeatherState.plan.map"),0);assert.equal(r("soulCache"),null);
r("save.pendingSoul=null;window.__qaStore=new Map();map=0;start();");
const renderKind=(kind,map=0)=>{r(`map=${map};start();WeatherState.preview(map,"${kind}",time);`);return app.capture(()=>r("WeatherState.draw(time,map)"));};
assert(new Set(["rain","drizzle","fog","storm","dawn","dusk"].map(k=>renderKind(k))).size>=5);
assert.equal(JSON.parse(renderKind("storm",1)).length,0,"cave no weather");
r("map=0;start();WeatherState.preview(map,'storm',time);window.gameSettings.graphics='low';");
const low=JSON.parse(app.capture(()=>r("WeatherState.draw(time,map)")));
r("window.gameSettings.graphics='high';");
const high=JSON.parse(app.capture(()=>r("WeatherState.draw(time,map)")));
assert(low.length<high.length&&high.length<300,"batched bounded visual work");
r("window.gameSettings.particles=false;window.gameSettings.lighting=false;");
assert(JSON.parse(app.capture(()=>r("WeatherState.draw(time,map)"))).length<=3);
r("window.gameSettings.fog=false;WeatherState.preview(map,'fog',time);");
assert(JSON.parse(app.capture(()=>r("WeatherState.draw(time,map)"))).length<=3);
r("window.gameSettings.particles=true;window.gameSettings.lighting=true;window.gameSettings.fog=true;WeatherState.preview(map,'rain',time);");
const before=r("JSON.stringify({time,p,enemies,shots,fx,gold,plan:WeatherState.plan})");
app.capture(()=>r("render()"));
assert.equal(r("JSON.stringify({time,p,enemies,shots,fx,gold,plan:WeatherState.plan})"),before,"weather drawing is read-only");
r("pause();");const paused=r("JSON.stringify(WeatherState.current(time))");r("update(.5);render()");assert.equal(r("JSON.stringify(WeatherState.current(time))"),paused);
r("resume();start()");assert.equal(r("WeatherState.plan.map"),0);assert.equal(r("time"),0);
const fixture=fs.readFileSync(path.join(__dirname,"playtest-fixture.js"),"utf8");r(fixture);r("GrimbornQA.scene(0,2,1);GrimbornQA.weatherDemo(0,'dawn');render();");
assert.equal(r("WeatherState.current(time).sky"),"dawn");
assert.equal(r("map"),2);
console.log("PASS deterministic actual 30-minute schedule, distribution and bounds, no combat RNG, lighting/graphics/fog/particle settings, cave exclusion, pending soul map, pause/reset, real entry point + QA.");
