const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
if(!baseline){console.log('Pass exact TEST.60 baseline for stress comparison');process.exit(0);}
const roots=[path.resolve(baseline),root],out=[];
for(const dir of roots){
 const raw=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
 const a=new Function("require","__dirname",raw+";return load;")(require,path.join(dir,"tests"))(dir),r=a.run;
 r('hero=2;start();gameSettings.graphics="high";gameSettings.particles=true;p.crit=0;p.damage=30;p.need=1e9;p.cool=999;p.hammer=5;p.giantRank=3;evolveRunWeapon("hammer");var dm=(x,y)=>({type:0,x,y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});enemies=[dm(45,0),...Array.from({length:39},(_,i)=>dm(68+(i%6)*3,-25+(i%10)*5))];time=5;anim=5;updateWeapons(1/60);for(let i=0;i<32&&enemies[0].hp===enemies[0].max;i++){time+=1/60;anim+=1/60;updateWeapons(1/60)}');
 const count=JSON.parse(a.capture(()=>r('drawRunWeaponZones();WeaponVisuals.drawHammer?.();WeaponVisuals.draw()')));
 out.push({dir,active:r("WeaponVisuals.active"),hits:r("enemies.filter(e=>e.hp<e.max).length"),drawImage:count.filter(x=>x[0]==="drawImage").length,allCalls:count.length,pixels:r("JSON.stringify(enemies.map(e=>e.hp))")});
}
assert.equal(out[0].pixels,out[1].pixels);assert(out[1].allCalls<out[0].allCalls);assert(out[1].active===1);console.log(JSON.stringify(out.map(({pixels,...q})=>q)));
