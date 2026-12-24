const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname),app=load(root),r=app.run;
r("map=1;start();anim=1;window.gameSettings.particles=true;window.gameSettings.graphics='high';");
const frames=[];
for(let d=0;d<4;d++){
 const sig=(f,a,type=20)=>app.capture(()=>r(`caveSpriteCache.clear();caveCreatureSprite(${type},${d},${f},${a})`));
 assert(new Set([0,1,2,3,4,5].map(f=>sig(f,0))).size>=4);
 assert.notEqual(sig(0,0),sig(0,1));assert.notEqual(sig(0,1),sig(0,2));assert.notEqual(sig(0,0),sig(0,0,18));
 frames.push(sig(0,0));
}
assert.equal(new Set(frames).size,4);
r("globalThis.ally={type:13,x:p.x+80,y:p.y+20,hp:40,max:100,dead:false};globalThis.healer={type:20,x:p.x+20,y:p.y,hp:80,max:80,dead:false,caveKind:'heal',caveHealWarn:.7,caveHealWarnMax:1.15,caveHealTarget:ally,caveHealFX:0};");
const before=r("JSON.stringify({p,healer,ally})");
const channel=app.capture(()=>r("drawCaveHealerChannel(healer)"));
assert(channel.includes('"quadraticCurveTo"')&&channel.includes('"ellipse"'));
assert.equal(r("JSON.stringify({p,healer,ally})"),before);
for(const code of ["ally.hp=100","ally.hp=40;ally.dead=true","ally.dead=false;healer.frozen=1","healer.frozen=0;healer.caveHealWarn=0","healer.caveHealWarn=.7;healer.caveHealTarget=null"]){
 r(code);assert.equal(JSON.parse(app.capture(()=>r("drawCaveHealerChannel(healer)"))).length,0,"cancel/full target never shows a tether");
}
r("healer.caveHealTarget=ally;healer.caveHealWarn=0;healer.caveHealFX=.45;GameEvents.emit('enemy:heal',{source:healer,target:ally,amount:0});");
assert.equal(JSON.parse(app.capture(()=>r("drawCaveHealEffects()"))).length,0,"no effect on zero heal");
r("ally.hp=100;GameEvents.emit('enemy:heal',{source:healer,target:ally,amount:60});anim+=.15;");
const success=app.capture(()=>r("drawCaveHealEffects()"));
assert(success.includes('"+60"')&&success.includes('"ellipse"'),"success even when fully healed");
r("GameEvents.emit('enemy:attack',{...healer,attackKind:'cave-heal-warn'});GameEvents.emit('enemy:attack',{...healer,attackKind:'cave-heal'});");
assert.equal(JSON.parse(app.capture(()=>r("AnimationState.drawEnemyAttacks()"))).length,0,"heal never draws a hostile attack");
r("enemies=[healer,ally];");assert(app.capture(()=>r("render()")).includes('"drawImage"'));
const death=t=>{r("start();anim=10;GameEvents.emit('enemy:death',{type:20,x:p.x,y:p.y});anim=10+"+t);return app.capture(()=>r("AnimationState.drawDeaths()"));};
assert.equal(new Set([.05,.26,.54,.8].map(death)).size,4);
r("start();anim=2;for(let i=0;i<1000;i++)GameEvents.emit('enemy:heal',{source:{type:20},target:{x:p.x,y:p.y,hp:100,max:100,dead:false},amount:4});");
assert(r("caveHealPulses.length<=18"));r("anim=3;drawCaveHealEffects()");assert.equal(r("caveHealPulses.length"),0);
console.log("PASS: unique shaman cardinal/gait/channel/release models distinct from fungus infecter; tether only live injured target; no invalid heal/hostile effect; confirmed heal amount incl full HP, death choreography, real render, bounded and expired effects.");
