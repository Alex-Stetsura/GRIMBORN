// GRIMBORN | Run-local visual weather and twilight, independent of combat.
// One bounded schedule per run; no timer, frame loop, particles array or
// Math.random use. Future co-op can generate the same plan from shared seed.
const WeatherState=(()=>{
 const RUN_LENGTH=1800;
 const WeatherRules=Object.freeze({
  clear:Object.freeze({chance:48,min:0,max:0,fade:0}),
  drizzle:Object.freeze({chance:14,min:45,max:100,fade:10}),
  rain:Object.freeze({chance:24,min:120,max:300,fade:16}),
  fog:Object.freeze({chance:9,min:120,max:270,fade:20}),
  storm:Object.freeze({chance:5,min:600,max:900,fade:24})
 });
 const SkyRules=Object.freeze({night:40,day:20,dawn:24,dusk:16});
 const weatherLabels=Object.freeze({clear:"Без осадков",drizzle:"Морось",rain:"Дождь",fog:"Туман",storm:"Долгая буря"});
 const skyLabels=Object.freeze({night:"Ночь",dawn:"Рассвет",day:"Пасмурный день",dusk:"Сумерки",cave:"Подземелье"});
 let plan=null,serial=0;
 function seeded(seed){let n=seed>>>0;return ()=>{n=(n+0x6d2b79f5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function pick(table,r){let acc=0;for(const key of Object.keys(table)){acc+=typeof table[key]==="number"?table[key]:table[key].chance;if(r*100<acc)return key;}return Object.keys(table).at(-1);}
 function newSeed(){
  const data=new Uint32Array(2);let n;
  if(globalThis.crypto?.getRandomValues){try{globalThis.crypto.getRandomValues(data);n=(data[0]^data[1])>>>0;}catch{}}
  // Date seed only for non-crypto hosts; no gameplay RNG calls even in tests.
  return ((n??Math.floor(Date.now()))^Math.imul(++serial,0x9e3779b1))>>>0;
 }
 function makePlan(mapId,seed){
  if(mapId!==0&&mapId!==2)return Object.freeze({map:mapId,seed:seed>>>0,sky:"cave",skyStart:0,skyDuration:0,weather:"clear",weatherStart:0,weatherDuration:0,weatherFade:0});
  const rng=seeded(seed),sky=pick(SkyRules,rng()),weather=pick(WeatherRules,rng()),rule=WeatherRules[weather];
  const skyStart=sky==="dawn"||sky==="dusk"?Math.round(420+rng()*660):0,
   skyDuration=skyStart?Math.round(45+rng()*30):0,
   weatherDuration=rule.min+Math.round(rng()*(rule.max-rule.min)),
   weatherStart=weather==="clear"?0:Math.round(120+rng()*(RUN_LENGTH-weatherDuration-120-120));
  return Object.freeze({map:mapId,seed:seed>>>0,sky,skyStart,skyDuration,weather,weatherStart,weatherDuration,weatherFade:rule.fade});
 }
 function reset(mapId,seed=newSeed()){plan=makePlan(mapId,seed);return plan;}
 const sat=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>{v=sat(v);return v*v*(3-2*v);};
 function sample(p,t){
  if(!p||p.sky==="cave")return {sky:"cave",daylight:0,twilight:0,weather:"clear",intensity:0};
  t=Math.max(0,Number(t)||0);
  let daylight=p.sky==="day"||p.sky==="dusk"?1:0,twilight=0,sky=daylight?"day":"night";
  if(p.sky==="dawn"||p.sky==="dusk"){
   const raw=(t-p.skyStart)/p.skyDuration,f=smooth(raw);daylight=p.sky==="dawn"?f:1-f;
   twilight=raw>=0&&raw<=1?Math.sin(Math.PI*raw):0;
   sky=raw>0&&raw<1?p.sky:daylight>.5?"day":"night";
  }
  let intensity=0;
  if(p.weather!=="clear"&&t>=p.weatherStart&&t<=p.weatherStart+p.weatherDuration){
   const age=t-p.weatherStart,left=p.weatherDuration-age;
   intensity=Math.min(smooth(age/p.weatherFade),smooth(left/p.weatherFade));
  }
  return {sky,daylight,twilight,weather:intensity>0?p.weather:"clear",intensity};
 }
 function current(t){return sample(plan,t);}
 function ambient(t,mapId){
  // Cave retains the exact original darkness even if a stale plan somehow
  // remains while changing map. Night matches baseline; day is still overcast.
  if(mapId===1||!plan||plan.map!==mapId)return {r:5,g:7,b:19,a:.73};
  const s=sample(plan,t),d=s.daylight,h=s.twilight,weather=s.intensity,
   darken=s.weather==="storm"?.045:s.weather==="rain"?.026:s.weather==="fog"?.014:0;
  const r=Math.round(5+d*(mapId===2?18:11)+h*(mapId===2?18:20)),
   g=Math.round(7+d*(mapId===2?5:12)+h*9),
   b=Math.round(19+d*(mapId===2?0:4)-h*6),
   a=Math.min(.76,.73-d*(mapId===2?.17:.21)+weather*darken);
  return {r,g,b,a};
 }
 // Screen-space decorative precipitation calculated analytically from clock
 // and fixed seeds. No allocation per drop, no separate object pool or timers.
 function hash(seed,i,lane){let h=Math.imul((i+1)^seed,0x85ebca6b)^Math.imul(lane+17,0xc2b2ae35);h=Math.imul(h^(h>>>16),0x7feb352d);return ((h^(h>>>15))>>>0)/4294967296;}
 function wrap(v,n){return ((v%n)+n)%n;}
 function draw(t,mapId,layer="both"){
  if(mapId!==0&&mapId!==2||!plan||plan.map!==mapId||W<=0||H<=0)return;
  const s=sample(plan,t),q=window.gameSettings?.graphics||"high",particles=window.gameSettings?.particles!==false,fog=window.gameSettings?.fog!==false,ground=layer!=="air",air=layer!=="ground";
  c.save();
  // Dawn/dusk ground haze stays below every actor and attack. It is
  // deliberately muted; switching lighting off disables this light treatment.
  if(ground&&window.gameSettings?.lighting!==false&&s.twilight>.01){
   c.fillStyle=mapId===2?"#a85749":"#a88a53";c.globalAlpha=.07*s.twilight;c.fillRect(0,0,W,H);
  }
  const i=s.intensity,kind=s.weather;
  if(i<=0){c.restore();return;}
  if(kind==="fog"&&fog&&air){
   // Soft drifting banks after lighting; low opacity preserves silhouettes
   // and the subsequent weapon/impact FX remain crisp.
   const n=q==="low"?2:q==="medium"?3:4;
   c.globalAlpha=.20*i;
   for(let j=0;j<n;j++){
    const x=wrap(hash(plan.seed,j,2)*W+t*(2+j*.4),W+220)-110,y=hash(plan.seed,j,3)*H,rx=90+j*13;
    const g=c.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,mapId===2?"#a592a6a0":"#aabbb5a0");g.addColorStop(1,"#aabbb500");
    c.fillStyle=g;c.fillRect(x-rx,y-rx,rx*2,rx*2);
   }
  }else if(kind!=="fog"&&particles){
   // Two density tiers per class. One batched line path no per-drop allocation.
   const density=kind==="storm"?[28,54,94]:kind==="rain"?[18,38,66]:[9,20,36],limit=density[q==="low"?0:q==="medium"?1:2],
    count=Math.ceil(limit*i),speed=kind==="storm"?410:kind==="rain"?300:175,
    length=kind==="storm"?17:kind==="rain"?12:7,slant=kind==="storm"?10:kind==="rain"?5:3;
   if(air){
   c.strokeStyle=mapId===2?"#a8b7c5":"#a9c5cc";c.globalAlpha=(kind==="storm"?.28:kind==="rain"?.22:.16)*i;c.lineWidth=q==="low"?1:1.15;
   c.beginPath();
   for(let j=0;j<count;j++){
    const x=wrap(hash(plan.seed,j,4)*(W+80)+t*slant*7,W+80)-40,
     y=wrap(hash(plan.seed,j,5)*(H+70)+t*speed*(.82+.36*hash(plan.seed,j,6)),H+70)-35;
    c.moveTo(x,y);c.lineTo(x-slant,y+length);
   }
   c.stroke();}
   // Short wet-ground glints and ripple ellipses, also analytic and capped.
   if(ground){const ripples=q==="low"?3:q==="medium"?7:12,n=Math.ceil(ripples*i);
   c.globalAlpha=.15*i;c.strokeStyle="#b9ced1";c.lineWidth=1;
   for(let j=0;j<n;j++){
    const phase=wrap(t*.9+hash(plan.seed,j,7),1),x=hash(plan.seed,j,8)*W,y=hash(plan.seed,j,9)*H,r=1+phase*6;
    c.beginPath();c.ellipse(x,y,r,Math.max(.5,r*.52),0,0,Math.PI*2);c.stroke();
   }
   }
   // Rare distant thunder glow is not a strobe or hazard. Slow, low-alpha
   // swell, at most once around 15–24 visual seconds during a storm.
   if(air&&kind==="storm"&&window.gameSettings?.lighting!==false){
    const cycle=21+hash(plan.seed,0,10)*3,z=wrap(t+hash(plan.seed,1,11)*cycle,cycle);
    const flash=z<1.6?Math.sin(Math.PI*z/1.6)*.035*i:0;
    if(flash>0){c.globalAlpha=flash;c.fillStyle="#a5b6d2";c.fillRect(0,0,W,H);}
   }
  }
  c.restore();
 }
 // Test stand only. Does not advance combat time, modify saves or consume RNG.
 function preview(mapId,kind,now=0){
  if(!(window.__qaStore instanceof Map))return false;
  const base=makePlan(mapId,0xa18fb345);
  if(mapId===1){plan=base;return true;}
  if(Object.hasOwn(WeatherRules,kind)){
   const rule=WeatherRules[kind];
   plan=Object.freeze({...base,sky:"night",skyStart:0,skyDuration:0,weather:kind,weatherStart:now-rule.fade-1,weatherDuration:Math.max(rule.min,60),weatherFade:rule.fade});return true;
  }
  if(Object.hasOwn(SkyRules,kind)){
   plan=Object.freeze({...base,sky:kind,skyStart:now-24,skyDuration:60,weather:"clear",weatherStart:0,weatherDuration:0,weatherFade:0});return true;
  }
  return false;
 }
 return Object.freeze({reset,makePlan,sample,current,ambient,draw,preview,get plan(){return plan;},WeatherRules,SkyRules,weatherLabels,skyLabels});
})();
