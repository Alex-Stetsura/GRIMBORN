const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',harness+';return load;')(require,__dirname);
function actual(mode,viewport){const a=load(root,viewport),r=a.run;
 r('enterOpening();save.challengeUnlocked=true;save.gold=0;save.damage=0;save.health=0;save.speed=0;hero=0;map=0;'+(mode==='trial'?'openChallenges();trialBegin("hunterCount",false)':'main();Expedition.open();Expedition.begin()'));
 A(r('state==="play"&&sideQuest===null&&sideSecret===null'));if(mode==='trial')A(r('p.challenge.id==="hunterCount"'));else A(r('Expedition.active()'));
 let step=0;for(;step<2400&&r('kills<6&&state!=="over"');step++)r(`(()=>{const e=enemies.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];keys={};if(e&&dist(p,e)>57){const dx=e.x-p.x,dy=e.y-p.y;keys={KeyD:dx>9,KeyA:dx< -9,KeyS:dy>9,KeyW:dy< -9};}update(.035);if(state==='upgrade')selectSkill(0);if(state==='curse'&&pendingBossSoul)resolveBossGift(pendingBossSoul.id,false);})()`);
 A(r('kills>=6&&sideQuest===null&&state==="play"&&p.hp>0&&enemies.every(e=>!e.questKilled)'));if(mode==='trial')A(r('p.challenge.ordinaryKills===kills'));console.log('PASS actual',mode,'normal spawns, movement keys and basic attacks',viewport.join('x'),JSON.parse(r('JSON.stringify({time,kills,hp:p.hp,ordinary:p.challenge?.ordinaryKills})')));}
for(const viewport of [[390,844],[1024,768]])for(const mode of ['trial','expedition'])actual(mode,viewport);
const a=load(root),r=a.run;r('main();start();var q=sideQuest;var outside={type:0,questId:q.id+99,killOwnerId:"solo"};var ordinary={type:0,killOwnerId:"solo"};GameEvents.emit("enemy:death",outside);GameEvents.emit("enemy:death",ordinary)');A(r('!outside.questKilled&&!ordinary.questKilled'));
// A real accepted normal side-quest target is still counted via hit(), while
// unrelated deaths and all absent-quest events cannot mark an unrelated target.
r('p.x=q.x;p.y=q.y;sideQuestInteraction();resolveSideQuest(q.id,true);sideQuestUpdate(.04);hit(q.targets[0],1e9)');A(r('q.targets[0].questKilled'));A(r('!q.targets[1].questKilled'));
// Necropolis alone retains its required local solo ownership rule; normal
// quests from the prior handler retain their generic matching condition.
r('main();save.campaign.unlocked.fill(true);map=6;start();q=sideQuest;p.x=q.x;p.y=q.y;sideQuestInteraction();resolveSideQuest(q.id,true);sideQuestUpdate(.04);hit(q.targets[0],1e9,"normal",{ownerId:"another"});hit(q.targets[1],1e9,"normal",{ownerId:"solo"})');A(r('q.necropolis&&!q.targets[0].questKilled&&q.targets[1].questKilled'));
console.log('PASS actual ordinary quest identity, mismatch unmarked, necropolis owner guard unchanged.');
