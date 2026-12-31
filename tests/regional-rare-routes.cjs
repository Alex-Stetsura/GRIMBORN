/* Compare real event combat, no permanent ranks, mobile viewport, no direct
   damage/HP injection. Bot only selects offered upgrades and moves/dashes.
   For repeatable base tests, normal enemies stay enabled. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root);
assert.equal(a.run("EncounterRules.profile({mode:'defend',id:'refugees',baseCount:20,partySize:1}).count"),20);
const rules=JSON.parse(a.run("JSON.stringify([1,2,3,4].map(partySize=>EncounterRules.profile({mode:'defend',id:'refugees',baseCount:20,partySize})))"));
for(let i=1;i<4;i++){assert(rules[i].count>rules[i-1].count);assert(rules[i].maxActive>=rules[i-1].maxActive);assert(rules[i].eliteHp>rules[i-1].eliteHp);assert(rules[i].objectiveHP>rules[i-1].objectiveHP);}
assert(a.run("EncounterRules.hazardTargets([{id:'b',alive:true,x:9,y:0,maxHp:100},{id:'dead',alive:false},{id:'a',alive:true,x:3,y:9,maxHp:110}]).map(q=>q.id).join(',')==='a,b'"));
assert(a.run("EncounterRules.inside({x:33,y:0},{x:0,y:0,radius:34})&&!EncounterRules.inside({x:35,y:0},{x:0,y:0,radius:34})"));
const pulse=load(root);pulse.run("hero=0;level=0;start();encounterPlan=null;forceRandomEncounter(11);p.x=randomEncounter.x;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'accept');time=2.3;updateEncounterHazards(randomEncounter);let red=randomEncounter.hazards[0];let hp0=p.hp;let savedX=red.x;p.x+=60;time=red.strikeAt+.01;updateEncounterHazards(randomEncounter);");
assert.equal(pulse.run("p.hp"),pulse.run("hp0"));assert.equal(pulse.run("red.x"),pulse.run("savedX"));
pulse.run("p.x=savedX;p.y=red.y;time=6.1;updateEncounterHazards(randomEncounter);let red2=randomEncounter.hazards.at(-1);time=red2.strikeAt+.01;updateEncounterHazards(randomEncounter);let hp1=p.hp;updateEncounterHazards(randomEncounter);");
assert(pulse.run("hp1<hp0"));assert.equal(pulse.run("hp1"),pulse.run("p.hp"));
console.log("Shared party scaling 1–4, stable target ordering, fixed warning, dodge and one-hit CONFORMANCE PASS",rules.map(x=>x.count));
function trial(dir,hero,index,policy,mapID){
 const app=load(dir),r=app.run;app.resetSeed();
 r(`save.health=save.damage=save.speed=0;for(const k in save.ranger)save.ranger[k]=0;for(const tree of Object.values(save.classRanks))for(const k in tree)tree[k]=0;save.gold=0;save.morbiusHero=true;save.morbius=false;hero=${hero};level=0;map=${mapID};save.campaign.unlocked.fill(true);start({cinematic:false});encounterPlan=null;forceRandomEncounter(${index});p.x=randomEncounter.x-2;p.y=randomEncounter.y;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,'accept');`);
 const start=r("p.max");let min=start,frames=0;
 const choose=()=>{
  const text=app.get("panel").innerHTML,choices=[...text.matchAll(/onclick="selectSkill\((\d+)\)"[^>]*>(?:\s*([^<]+?)\s*<small>|[\s\S]*?<span class="upgrade-copy"><b>([^<]+)<\/b>)/g)].map(m=>({i:+m[1],name:(m[2]||m[3]).trim()}));
  const order=["Живучесть","Закалка","Броня","Сила","Пламя","Молния","Клинки","Регенерация","Тяжёлые удары","Ярость","Мультивыстрел","Метательное копьё","Лёгкая поступь"];
  choices.sort((a,b)=>(order.indexOf(a.name)<0?99:order.indexOf(a.name))-(order.indexOf(b.name)<0?99:order.indexOf(b.name)));r("selectSkill("+(choices[0]?.i??0)+")");
 };
 for(;frames<2200&&r("encounterActive()&&state!=='over'");frames++){
  if(r("state==='upgrade'")){choose();continue;}
  if(frames%5===0){
   if(policy==="idle")r("mx=0;my=0;keys={};");
   else r(`(()=>{const e=randomEncounter;let best=null,bscore=-1e9;const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));for(const d of dirs){const q={x:p.x+d.x*p.speed*.50,y:p.y+d.y*p.speed*.50};let score=0;for(const m of enemies){if(m.dead||dist(m,p)>190)continue;const n=dist(q,m),danger=n<30?75*(30-n)/30:18/Math.max(1,n/18);score-=danger;if(e.mode==="defend"&&m.encounterId===e.id&&dist(m,e)<60&&n<105)score+=5;}for(const h of e.hazards||[])if(!h.hit&&dist(q,h)<h.radius+8)score-=150;for(const m of e.targets||[])if(!m.dead&&m.eventWarn>0&&m.eventImpact&&dist(q,m.eventImpact)<m.eventImpact.radius+8)score-=90;const n=dist(q,e.mode==="rain"?e.origin:e);if(e.mode==="defend")score-=Math.max(0,n-55)*1.6;else score-=Math.max(0,n-160)*.15;for(const g of gems)if(!g.used&&dist(q,g)<32)score+=2;if(score>bscore){bscore=score;best=d;}}mx=best.x;my=best.y;keys={};if(p.dash<=0&&(e.hazards||[]).some(h=>!h.hit&&h.strikeAt-time<.35&&dist(p,h)<h.radius+2))dash();})()`);
  }
  r("anim+=.04;update(.04);for(const f of fx)f.life-=.04;recycleExpired(fx,effectPool);");
  min=Math.min(min,r("Math.max(0,p.hp)"));
 }
 return JSON.parse(r(`JSON.stringify({name:heroes[hero][0],index:${index},policy:"${policy}",phase:randomEncounter.phase,state,time:Math.round(time*100)/100,spawned:randomEncounter.spawned,defeated:randomEncounter.defeated,hp:Math.round(p.hp),maxHp:p.max,objective:Math.ceil(randomEncounter.hp),kills,level:p.lv,gold:Math.floor(gold)})`));
}
const base=process.argv[2];let result=[];
for(const dir of base?[base,root]:[root])for(const area of [1,2])for(const index of [0,9,13,14])for(const hero of [0,2])for(const policy of ["active"]){const v=trial(dir,hero,index,policy,area);v.area=area;v.version=dir===root?"hard":"old";result.push(v);console.log(v.version,v.area,index,v.name,policy,v.phase,v.state,v.time,v.hp+"/"+v.maxHp,"objective",v.objective,"spawned",v.spawned,"kills",v.defeated);}
if(process.env.RESULT_FILE)fs.writeFileSync(process.env.RESULT_FILE,JSON.stringify(result,null,2));
