// Controlled lifecycle cases supplement actual earned Forest->Cave->Village
// replay evidence. No synthetic results are described as campaign clear.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const key='grimborn_3d_solo_save_v1';
function make(raw,viewport){
 const code=harness.replace('let capture=false;','let capture=false,failWrite=false,writes=0;').replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/,` storage.set(${JSON.stringify(key)},${JSON.stringify(raw)});\n`).replace('setItem:(k,v)=>storage.set(k,v)','setItem:(k,v)=>{if(k==="grimborn_3d_solo_save_v1"){writes++;if(failWrite)throw new Error("QuotaExceededError")}storage.set(k,v)}').replace('return {run,get,storage,events,frames,resetSeed()','return {run,get,storage,events,frames,writeFail(v){failWrite=v},writes(){return writes},resetSeed()');
 return new Function('require','__dirname',code+';return load;')(require,__dirname)(root,viewport);
}
const raw=(id,resolved=false)=>JSON.stringify({gold:777,kills:2,awards:[0],forest:true,ashlands:true,campaign:{schema:2,unlocked:[true,true,true,true,false,false,false,false],cleared:[true,true,true,false,false,false,false,false]},customField:123,storyConsequences:{version:1,choices:{[id]:{decision:'leave',resolved}}}});
const saved=a=>JSON.parse(a.storage.get(key));
function play(a,map,id){const r=a.run;r(`main();hero=0;map=${map};level=0;start();time=45;globalThis.qaSpawns=0;GameEvents.on('boss:spawn',e=>{if(e.storyConsequence===${JSON.stringify(id)})qaSpawns++});StoryConsequences.tick()`);}
for(const [id,map] of [['edric',2],['leya',3]])for(const viewport of [[390,844],[1024,768]]){
 let a=make(raw(id),viewport),r=a.run;play(a,map,id);
 A.equal(r('qaSpawns'),1);A(r('!!StoryConsequences.enemy&&!StoryConsequences.enemy.dead'));A.equal(saved(a).storyConsequences.choices[id].resolved,false);A.equal(r(`save.storyConsequences.choices.${id}.resolved`),false);
 const original=r('JSON.stringify({gold,coins:save.gold,gems:gems.length,kills,saveKills:save.kills})');
 r('globalThis.qaCurse=StoryConsequences.enemy;for(let i=0;i<5;i++)StoryConsequences.tick();');A.equal(r('qaSpawns'),1);
 // Non-kill retirement must neither resolve nor respawn repeatedly this run.
 r('retireEnemy(qaCurse);StoryConsequences.tick();StoryConsequences.tick()');A.equal(r('qaSpawns'),1);A.equal(saved(a).storyConsequences.choices[id].resolved,false);
 A.equal(r('JSON.stringify({gold,coins:save.gold,gems:gems.length,kills,saveKills:save.kills})'),original);
 r('pause();finish(false)');a=make(a.storage.get(key),viewport);r=a.run;play(a,map,id);A.equal(r('qaSpawns'),1);
 // A real wrong-owner hit cannot settle the solo decision.
 r('hit(StoryConsequences.enemy,1e9,"normal",{ownerId:"peer"});StoryConsequences.tick()');A.equal(saved(a).storyConsequences.choices[id].resolved,false);A.equal(r('qaSpawns'),1);
 r('pause();finish(false)');a=make(a.storage.get(key),viewport);r=a.run;play(a,map,id);A.equal(r('qaSpawns'),1);
 const before=r('JSON.stringify({gold,coins:save.gold,gems:gems.length,kills,saveKills:save.kills})');
 const beforeWrites=a.writes();a.writeFail(true);r('globalThis.qaCurse=StoryConsequences.enemy;hit(qaCurse,1e9,"normal",{ownerId:"solo"});StoryConsequences.tick()');
 A.equal(r(`save.storyConsequences.choices.${id}.resolved`),true);A.equal(saved(a).storyConsequences.choices[id].resolved,false);A.equal(r('qaSpawns'),1);A.equal(r('qaCurse.killOwnerId'),'solo');A.equal(a.writes(),beforeWrites+1);A(!a.get('saveWarning').classList.contains('hidden'));
 A.equal(r('JSON.stringify({gold,coins:save.gold,gems:gems.length,kills,saveKills:save.kills})'),before);
 const retryWrites=a.writes();a.writeFail(false);A(r('retryProfileSave()'));A.equal(a.writes(),retryWrites+1);A.equal(saved(a).storyConsequences.choices[id].resolved,true);A(a.get('saveWarning').classList.contains('hidden'));A.equal(saved(a).customField,123);
 r('GameEvents.emit("enemy:death",qaCurse);StoryConsequences.tick()');A.equal(a.writes(),retryWrites+1);A.equal(r('qaSpawns'),1);
 a=make(a.storage.get(key),viewport);r=a.run;play(a,map,id);A.equal(r('qaSpawns'),0);A.equal(saved(a).storyConsequences.choices[id].resolved,true);
 a=make(raw(id,true),viewport);r=a.run;play(a,map,id);A.equal(r('qaSpawns'),0);A.equal(saved(a).storyConsequences.choices[id].resolved,true);
 console.log('PASS',id,viewport.join('x'),'retire/retry, wrong owner, actual solo defeat, persistent quota recovery, no repeated spawn/reward, legacy resolved unchanged');
}
