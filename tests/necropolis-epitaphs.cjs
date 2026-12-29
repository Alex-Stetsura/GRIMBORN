const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),baseline=process.argv[2];
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function start(a,hero=0,map=6){
 a.run(`main();hero=${hero};map=${map};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;encounterPlan=null;p.need=1e9;p.hp=p.max=1e5;p.crit=0;var q=sideQuest;Object.assign(p,{x:q.x,y:q.y});if(!sideQuestInteraction()||!resolveSideQuest(q.id,true))throw Error("actual offer");sideQuestUpdate(.04)`);
}
const results=[];
for(const dims of [[320,568],[390,844],[1024,768]]){
 const a=load(root,dims),r=a.run;
 start(a);
 assert(r("q.necropolis&&q.points.length===3&&q.deadline===75&&q.targets.map(e=>e.type).join(',')==='33,34,36'&&q.targets[0].big&&!q.targets[1].big&&!q.targets[2].big"));
 assert(r("q.points.every(a=>LocationGeometry.query(6,a.x-60,a.y-60,a.x+60,a.y+60,false).some(o=>o.id===a.monument&&o.kind===a.kind))"));
 assert(r("q.points.every(a=>!LocationGeometry.blocked(6,a.x,a.y,12)&&dist(a,q)<310)"));
 r("var seen=0,records=0;GameEvents.on('necropolis:epitaph-read',()=>seen++);GameEvents.on('necropolis:epitaphs-recorded',()=>records++);");
 // Read only on physical E prompt, no reward via proximity, pause or repeated input.
 for(let i=0;i<3;i++){
  r(`var a=q.points[${i}];Object.assign(p,{x:a.x,y:a.y});for(let i=0;i<48;i++)sideQuestUpdate(.04)`);
  assert(r("!a.done&&NecropolisEpitaphs.prompt()&&$('sideQuestInteract').textContent.includes('ПРОЧИТАТЬ')"));
  r("pause()");assert(!r("NecropolisEpitaphs.interact()"));r("resume()");
  assert(r("sideQuestInteraction()&&a.done&&!NecropolisEpitaphs.interact()"));
  assert.equal(r("seen"),i+1);
  assert(r("!q.rewarded&&!NecropolisEpitaphs.saved().length"));
  assert.equal(r("gold"),0);
 }
 assert(r("sideQuestMarkers().length===1&&sideQuestStatus().includes('НАДПИСИ 3/3')"));
 // All inscriptions read but enemies still alive: no payout/record.
 assert(r("q.phase==='active'&&!q.rewarded"));
 r("for(const e of q.targets)hit(e,1e9,'normal');sideQuestUpdate(.04)");
 assert(r("q.phase==='done'&&q.rewarded&&gold===Economy.amount(35)&&p.xp>=16&&records===1&&NecropolisEpitaphs.saved().length===3&&!NecropolisEpitaphs.settle(q)&&!sideQuestGrant(q)"));
 const saved=JSON.parse(a.storage.get('grimborn_3d_solo_save_v1'));
 assert.deepEqual(saved.story.royalEpitaphs,{version:1,ids:['roven','elira','alren']});assert.equal(saved.customField,123);
 // Recreate a fresh runtime from the exact stored data, not the live in-memory object.
 const reloadH=h.replace(h.split("\n").find(x=>x.includes("storage.set('grimborn_3d_solo_save_v1'")),"storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(saved))+");");
 const reloaded=new Function("require","__dirname",reloadH+";return load;")(require,__dirname)(root,dims);
 assert.equal(reloaded.run("NecropolisEpitaphs.saved().length"),3);assert.equal(reloaded.run("save.customField"),123);
 reloaded.run("main();StoryUI.openJournal()");assert.match(reloaded.get('panel').innerHTML,/Надписи царского склепа · 3\/3/);

 r("pause();StoryUI.openJournal()");assert.match(a.get('panel').innerHTML,/Надписи царского склепа · 3\/3/);assert.match(a.get('panel').innerHTML,/Ровен · первый летописец/);assert.match(a.get('panel').innerHTML,/Альрен · мёртвый венец/);
 // A repeat may earn the ordinary run payout but cannot duplicate persistent excerpts.
 start(a);
 r("for(const e of q.targets)hit(e,1e9,'normal');for(const a of q.points){Object.assign(p,{x:a.x,y:a.y});if(!sideQuestInteraction())throw Error('read');sideQuestUpdate(.04)}");
 assert(r("q.phase==='done'&&q.rewarded&&records===1&&NecropolisEpitaphs.saved().length===3"));
 assert.deepEqual(JSON.parse(a.storage.get('grimborn_3d_solo_save_v1')).story.royalEpitaphs,saved.story.royalEpitaphs);
 // Fresh, aborted and expired work never archives partial discoveries.
 const b=load(root,dims),f=b.run;start(b);f("Object.assign(p,q.points[0]);sideQuestInteraction();q.deadline=time-.01;sideQuestUpdate(.04)");
 assert(f("q.phase==='failed'&&!q.rewarded&&gold===0&&!NecropolisEpitaphs.saved().length&&q.targets.every(e=>e.dead)"));
 start(b);f("Object.assign(p,q.points[0]);sideQuestInteraction();p.hp=0;sideQuestUpdate(.04)");
 assert(f("q.phase==='failed'&&!q.rewarded&&gold===0&&!NecropolisEpitaphs.saved().length"));
 start(b);f("Object.assign(p,q.points[0]);sideQuestInteraction();Object.assign(p,{x:q.x+350,y:q.y});sideQuestUpdate(.04)");
 assert(f("q.phase==='failed'&&!NecropolisEpitaphs.saved().length&&!q.rewarded"));
 // Old/malformed records don't fabricate completion.
 f("save.story.royalEpitaphs={version:1,ids:['roven','roven','alren']};");assert.equal(f("NecropolisEpitaphs.saved().length"),0);
 f("save.story.royalEpitaphs={version:1,ids:['roven','elira','alren','forged']};");assert.equal(f("NecropolisEpitaphs.saved().length"),0);
 // Actual native shield and charge retain their original definitions and owner semantics.
 start(b);f("var ch=q.targets[1],pr=q.targets[2];var base=NightRules.defs[ch.type],ward=NightRules.defs[pr.type];var attacks=0,support=0;GameEvents.on('enemy:attack',e=>{if(e===ch&&e.attackKind.includes('chariotCharge'))attacks++});GameEvents.on('enemy:support',v=>{if(v.source===pr&&v.target===ch&&v.kind==='shield')support++});Object.assign(pr,{x:q.x-50,y:q.y-50,nightCD:0});Object.assign(ch,{x:q.x-30,y:q.y-50,nightCD:0});Object.assign(p,{x:q.x-30,y:q.y+56});nightTick(pr,.04);moveNight(pr,.04,dist(pr,p),0,1);");
 assert(f("base.kind==='chariotCharge'&&ward.kind==='graveShield'&&pr.nightSupportTarget===ch&&pr.nightWarn>0"));
 f("while(pr.nightWarn>0){time+=.04;nightTick(pr,.04);moveNight(pr,.04,dist(pr,p),0,1);}");
 assert(f("support===1&&ch.nightShield>0&&ch.nightShieldUntil>time"));
 f("nightTick(ch,.04);moveNight(ch,.04,dist(ch,p),0,1);");assert(f("ch.nightWarn>0&&ch.nightKind==='chariotCharge'"));
 f("while(ch.nightWarn>0){time+=.04;nightTick(ch,.04);moveNight(ch,.04,dist(ch,p),0,1);}");assert(f("attacks>=1&&ch.nightActive>0"));
 results.push({viewport:dims,physicalReads:3,persistentOnce:true,abortDeathNoReward:true,nativeShield:true,nativeCharge:true});
}
let unchanged=0;
if(baseline){
 const a=load(root),b=load(path.resolve(baseline)),sig="JSON.stringify({site:[q.x,q.y],points:q.points,targets:q.targets.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,speed:e.speed,damage:e.damage})),deadline:q.deadline,status:sideQuestStatus(),markers:sideQuestMarkers()})";
 for(const m of [0,1,2,3,4,5,7])for(const hero of [0,2]){start(a,hero,m);start(b,hero,m);assert.equal(a.run(sig),b.run(sig));unchanged++;}
}
console.log(JSON.stringify({results,unchangedOtherMapQuestSignatures:unchanged},null,2));
