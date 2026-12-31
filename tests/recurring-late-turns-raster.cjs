const fs=require("node:fs"),path=require("node:path"),A=require("node:assert/strict"),{createCanvas}=require("@napi-rs/canvas");
const root=path.resolve(__dirname,".."),source=path.resolve(process.argv[2]||root),output=path.resolve(process.argv[3]||"arena-stage");
const raw=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const h=raw.replace("let capture=false;","let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(844,390);")
.replace("id,width:0,height:0,style:{}", "id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}")
.replace("getContext:()=>canvasContext(),","getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")
.replace("return {run,get,storage,","return {nativeGame,ctx,run,get,storage,");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(source,[390,844]),r=a.run;
 r(`main();map=${({25:4,29:5,37:7})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=0;spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
  let a={x,y},z={x,y:y-100};if(LocationGeometry.blocked(map,z.x,z.y,24)||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,z.x,z.y,0,190,24)||LocationGeometry.firstBlock(map,x,y,60,0,12)||LocationGeometry.firstBlock(map,x,y,-60,0,12))continue;
  if(LocationGeometry.firstBlock(map,z.x,z.y,0,-85,12)||LocationGeometry.blocked(map,z.x,z.y-85,12))continue;
  if(LocationGeometry.firstBlock(map,x,y,0,70,12)||LocationGeometry.firstBlock(map,x,y,0,-70,12)||LocationGeometry.firstBlock(map,x-85,y,170,0,12)||LocationGeometry.blocked(map,x-65,y,12)||LocationGeometry.blocked(map,x+65,y,12))continue;
  found=a;
 }
 if(!found)throw Error("no clear test lane");Object.assign(p,found);Object.assign(b,{x:p.x,y:p.y-100});
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 if(${id}===29){spawn(false,29);var bearer=enemies.at(-1);bearer.elite=null;Object.assign(bearer,{x:p.x-65,y:p.y});if(bearer.big||NightRules.defs[bearer.type]?.support)throw Error("bad bearer "+bearer.type);}
 var starts=[],ends=[],live=[],hurts=[],intercepts=[],shatters=[];GameEvents.on("boss:late-start",v=>starts.push(v));GameEvents.on("boss:late-end",v=>ends.push(v));GameEvents.on("boss:late-live",v=>live.push(v));GameEvents.on("boss:armor-intercept",v=>intercepts.push(v));GameEvents.on("boss:pavise-shatter",v=>shatters.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<480&&!list.length;i++)tick(d);}
 gameSettings.graphics="high";gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();render();`);return a;
}

for(const id of [25,29,37]){
 const a=setup(id),r=a.run;
 const cv=createCanvas(390*3,844+30),ctx=cv.getContext("2d");
 function capture(i,t){ctx.fillStyle="#15161b";ctx.fillRect(i*390,0,390,30);ctx.fillStyle="#e9ddc9";ctx.font="bold 14px sans-serif";ctx.fillText(t,i*390+10,20);ctx.drawImage(a.nativeGame,i*390,30,390,844);}
 capture(0,"1 · Исходный бой");
 r('trigger(1/60);for(let i=0;i<27;i++)tick(1/60);render()');capture(1,id===25?"2 · Щит-заслон":id===29?"2 · Посланник и звон":"2 · Осколки доспеха");
 if(id===25)r('var target=starts[0].safe;for(let i=0;i<240&&!shatters.length;i++){walk(target,1/60);tick(1/60);}render()');
 if(id===29)r('till(1/60,live);for(let i=0;i<22;i++)tick(1/60);render()');
 if(id===37)r('till(1/60,live);for(let i=0;i<34;i++)tick(1/60);render()');
 capture(2,id===25?"3 · Щит разбит":id===29?"3 · Звуковые фронты":"3 · Движущиеся осколки");
 fs.writeFileSync(output+"-"+id+".png",cv.toBuffer("image/png"));
}

for(const hz of [22,60]){
 const a=setup(37,false),r=a.run,dt=1/hz;
 r(`trigger(${dt});till(${dt},live);var hp=b.hp,k=kills,g=gold;render();
 function shootFrom(x,y){const n=Math.hypot(b.x-x,b.y-y);shots.push({x,y,vx:(b.x-x)/n*900,vy:(b.y-y)/n*900,life:.5,damage:5,kind:"arrow",pierce:1,hitTargets:[]});for(let i=0;i<20;i++)updatePlayerShots(${dt});}
 shootFrom(p.x,p.y);shootFrom(p.x,p.y);shootFrom(b.x,b.y-80);shootFrom(b.x,b.y-80);`);
 A(r('intercepts.length===4&&intercepts[1].left===0&&intercepts[3].left===0&&b.hp===hp'));
 r(`tick(${dt});render()`);A(r('b.lateArmorStripped&&BossArtV2.deathSnapshot(b).armorForm'));
 A(r('BossArtV2.spriteForSnapshot(BossArtV2.deathSnapshot(b)).width===192'));
 r(`till(${dt},ends);render()`);A(r('ends[0].result==="stripped"&&BossArtV2.deathSnapshot(b).armorForm&&kills===k&&gold===g'));
 r(`hit(b,b.max*.35);tick(${dt});render()`);A(r('b.phase===3&&b.lateArmorStripped&&BossArtV2.deathSnapshot(b).armorForm'));
 console.log("PASS",hz,"Hz physical two-plate destruction and persistent phase-3 stripped art; rewards unchanged");
}
console.log("PASS full native 390×844 renderer three late-turn bosses");
