const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),code=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",code+";return load;")(require,__dirname),app=load(root),r=app.run;
r('var releases=[],starts=[],dealt=[];GameEvents.on("herald:release",x=>releases.push(x));GameEvents.on("herald:windup",x=>starts.push(x));GameEvents.on("analytics:damage-dealt",x=>dealt.push(x));');
function fresh(id=9){r(`main();hero=${id};start();time=10;enemies=[];p.hp=p.max=20000;p.inv=1e9;p.need=1e9;p.crit=0;p.damage=30;p.cool=1e9;spawnCD=1e9;nextBoss=1e9;p.x=p.y=0;map=0;releases.length=starts.length=dealt.length=0;Object.assign(p,LocationGeometry.free(map,0,0,12));`);}
function scene(){r('var mob={x:p.x+36,y:p.y,type:0,hp:1000,max:1000,speed:45,damage:0,dead:false,hit:0,bladeCD:0};var boss9={...mob,x:p.x+75,big:true,wave:1};var far9={...mob,x:p.x+200};var immune={...mob,y:p.y-20,immortalBy:{dead:false}};enemies=[mob,boss9,far9,immune];');}
fresh();scene();
assert(r('HeraldShouts.request("terror")&&!HeraldShouts.request("terror")&&!HeraldShouts.request("rage")'));
assert(r('!mob.heraldFearUntil&&starts.length===1'));
r('time+=.15;HeraldShouts.tick()');assert(r('!mob.heraldFearUntil'));
r('pause();time+=.2;HeraldShouts.tick()');assert(r('!mob.heraldFearUntil'));r('resume();HeraldShouts.tick();HeraldShouts.tick()');
assert(r('HeraldShouts.fear(mob)&&!HeraldShouts.fear(boss9)&&!far9.heraldFearUntil&&!immune.heraldFearUntil&&releases.length===1&&mob.speed===45'));
r('var oldX=mob.x;updateEnemies(.1)');assert(r('mob.x>oldX&&mob.speed===45'));
r('time+=1.4');assert(r('!HeraldShouts.fear(mob)'));assert(!r('HeraldShouts.request("terror")'));
fresh();scene();
assert(r('HeraldShouts.request("rupture")'));r('time+=.31;HeraldShouts.tick()');
assert(r('HeraldShouts.incoming(mob)===1.16&&HeraldShouts.incoming(boss9)===1.08&&HeraldShouts.incoming(immune)===1&&HeraldShouts.incoming(far9)===1'));
r('var before=mob.hp;hit(mob,100);var after=mob.hp');assert(r('Math.abs(before-after-116)<1e-8'));
r('time+=4.01');assert(r('HeraldShouts.incoming(mob)===1&&HeraldShouts.incoming(boss9)===1'));
fresh();scene();r('p.ownerId="peer:herald";var bossX=boss9.x;var mobX=mob.x;HeraldShouts.request("rage");time+=.24;HeraldShouts.tick();HeraldShouts.tick()');
assert(r('dealt.length===2&&dealt.every(e=>e.ownerId==="peer:herald")&&mob.hp<1000&&mob.x>mobX&&boss9.x===bossX&&boss9.hp<1000&&far9.hp===1000&&immune.hp===1000&&releases.length===1'));
assert(r('mob.heraldControlUntil>time&&boss9.heraldControlUntil===undefined'));
fresh();scene();r('save.morbius=false;p.ultimateReady=true');assert(!r('ultimate()'));
r('save.morbius=true;p.ultimateReady=false;p.ultimateCharge=0;for(let i=0;i<100;i++){const e={type:0,killOwnerId:"solo"};creditHeroUltimateKill(e);creditHeroUltimateKill(e);}');assert(r('p.ultimateReady&&p.ultimateCharge===100'));
assert(r('ultimate()&&!ultimate()&&!HeraldShouts.request("rage")'));r('updateHeroUltimate(.04)');assert(r('mob.hp===1000&&dealt.length===0'));
r('time+=.66;updateHeroUltimate(.04);updateHeroUltimate(.04)');assert(r('mob.hp<1000&&boss9.hp<1000&&far9.hp===1000&&dealt.length===2&&dealt.every(e=>e.ultimate)&&p.ultimateCharge===0&&p.ultimateState.serial===1&&releases.length===1'));
r('time+=2;updateHeroUltimate(.04)');assert(r('p.ultimateState===null'));
fresh(2);scene();assert(!r('HeraldShouts.request("rage")'));r('HeraldShouts.tick()');assert(r('!p.heraldShouts&&HeraldShouts.incoming(mob)===1'));
fresh();scene();r('HeraldShouts.request("terror");main();hero=9;start()');assert(r('!p.heraldShouts'));
for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])for(const left of [false,true]){
 const result=r(`(()=>{const cfg=MobileControls.defaults(${left});const b=HeraldShouts.layout(cfg,${w},${h}),o=Object.values(MobileControls.layout(cfg,${w},${h}));return b.length===3&&b.every((x,i)=>x.x>=25&&x.x<=${w}-25&&x.y>=25&&x.y<=${h}-25&&o.every(y=>Math.hypot(x.x-y.x,x.y-y.y)>=x.size/2+y.size/2+7)&&b.every((y,j)=>i===j||Math.hypot(x.x-y.x,x.y-y.y)>=57));})()`);assert(result,`layout ${w}x${h} hand ${left}`);
}
assert(!JSON.stringify([...app.storage.values()]).includes("heraldShouts"));
console.log("PASS actual windup/pause, independent shared cooldown, fear movement + boss immunity, rupture damage/nonstack expiry, rage owner attribution and knockback, scroll + 100 unique kills, one real ultimate pulse, no ordinary hero/save mutation, layout four viewports both hands.");

fresh();scene();r('HeraldShouts.updateUI()');
const canvas=app.get("game").handlers,shout=app.get("herald-terror").handlers;
const pointer=(x,y,id)=>({clientX:x,clientY:y,pointerId:id,cancelable:true,preventDefault(){},stopPropagation(){}});
canvas.pointerdown(pointer(80,650,1));canvas.pointermove(pointer(115,650,1));
assert(r('mx>.1'));shout.pointerdown(pointer(290,410,2));assert(r('mx>.1&&p.heraldShouts.cast.kind==="terror"'));
canvas.pointerup(pointer(115,650,1));assert(r('mx===0&&my===0'));
r('time+=.3;HeraldShouts.tick();time+=3');app.events.keydown({code:"KeyD",preventDefault(){}});app.events.keydown({code:"Digit2",preventDefault(){}});
assert(r('keys.KeyD&&p.heraldShouts.cast.kind==="rupture"'));app.events.keyup({code:"KeyD"});
r('state="upgrade";time+=.5;HeraldShouts.tick();HeraldShouts.updateUI()');assert(r('p.heraldShouts.cast.kind==="rupture"'));assert(app.get("heraldControls").classList.contains("hidden"));assert(!r('HeraldShouts.request("rage")'));
r('state="play";HeraldShouts.tick();HeraldShouts.updateUI()');assert(r('!p.heraldShouts.cast'));assert(!app.get("heraldControls").classList.contains("hidden"));
fresh();scene();r('p.ownerId="peer:herald";save.morbius=true;p.ultimateReady=false;p.ultimateCharge=0;for(let i=0;i<100;i++){creditHeroUltimateKill({killOwnerId:"solo"});creditHeroUltimateKill({killOwnerId:"peer:herald"});}');assert(r('p.ultimateCharge===100&&p.ultimateReady'));r('ultimate();time+=.7;updateHeroUltimate(.04)');assert(r('dealt.length===2&&dealt.every(e=>e.ownerId==="peer:herald"&&e.ultimate)'));
console.log("PASS actual input handlers simultaneous joystick+shout/WASD+number, upgrade locks/unlocks, matching owner kill charge/ultimate.");
