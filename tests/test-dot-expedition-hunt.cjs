/* Native engine, actual movement/combat. Controlled edge fixtures below. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('style:{},handlers,innerHTML:','style:{},dataset:{},handlers,innerHTML:').replace('querySelector(){return null}','querySelector(sel){return get(sel)}');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const saveKey='grimveil_dot_save_v1',seed={gold:0,morbiusHero:true},fixture=(entry,view)=>load(root,view,{entry,actualEdition:true,storage:{[saveKey]:seed,grimveil_dot_settings_v1:{music:false,sfx:false}}});const json=(r,x)=>JSON.parse(r('JSON.stringify('+x+')'));
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9]){
 const a=fixture('index.html',view),r=a.run;r('enterOpening();hero='+hero+';DotExpedition.startRun(true)');
 const result=json(r,`(()=>{const s=DotExpedition.snapshot();const walk=t=>{let stuck=0,lastD=Infinity;for(let i=0;i<1800&&dist(p,t)>32;i++){if(state==='upgrade'){selectSkill(0);continue;}if(state!=='play')return false;const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);stuck=d>=lastD-.01?stuck+1:0;const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);lastD=d;mx=Math.cos(angle);my=Math.sin(angle);update(.05);}mx=my=0;update(.01);return state==='play'&&dist(p,t)<=42;};
 let ok=walk(s.gate)&&DotExpedition.interact()&&walk(s.sites[0]);const armed=DotExpedition.hunterSnapshot();ok=ok&&DotExpedition.interact();const started=time;let warnings=0,last=null,released=0,spawns=0,peakAlive=0,hits=0;
 GameEvents.on('enemy:death',e=>{if(e.dotHunter)spawns++});
 for(let i=0;i<950&&state!=='over';i++){
  if(state==='upgrade'){selectSkill(0);continue;}const h=DotExpedition.hunterSnapshot();if(!h||h.phase==='defeated'||h.phase==='escaped')break;
  // Stay within natural attack distance. Sidestep the immutable marked area.
  if(h.strike){if(!last)warnings++;const dx=p.x-h.strike.x,dy=p.y-h.strike.y,d=Math.hypot(dx,dy);if(d<43){const angle=d>1?Math.atan2(dy,dx):Math.atan2(p.y-h.y,p.x-h.x)+Math.PI/2;mx=Math.cos(angle);my=Math.sin(angle);}else mx=my=0;}
  else if(h.phase==='hunting'&&h.x!==null&&dist(p,h)>105){const dx=h.x-p.x,dy=h.y-p.y,d=Math.hypot(dx,dy);mx=dx/d;my=dy/d;}else mx=my=0;
  if(last&&!h.strike)released++;last=h.strike;hits=h.hits;peakAlive=Math.max(peakAlive,enemies.filter(e=>!e.dead).length);update(.05);
 }
 mx=my=0;const hunt=DotExpedition.hunterSnapshot(),fight=time-started;const afterHp=p.hp;let exitHP=null,rec=null;if(state==='upgrade')selectSkill(0);
 if(state==='play'){ok=ok&&walk(s.exit);exitHP=Math.round(p.hp/p.max*100);ok=ok&&DotExpedition.interact()&&walk(s.camp)&&DotExpedition.interact();}else ok=false;
 rec=FieldJournal.snapshot().recent[0];return {ok,armed:armed.phase,phase:hunt?.phase,warnings,released,hits:hunt?.hits??hits,spawns,peakAlive,fight,afterHp,exitHP,record:rec,gold,keeper:FieldJournal.snapshot().huntFirst};})()`);
 console.log('NATURAL',view.join('x'),hero,JSON.stringify(result));assert.equal(result.armed,'armed');assert(result.peakAlive<=12);assert.equal(result.gold,0);assert.equal(a.storage.get(saveKey),JSON.stringify(seed));
 assert(result.ok&&result.phase==='defeated'&&result.warnings>=1&&result.released>=1&&result.hits===0&&result.spawns===1);assert(result.record.hunt===true&&result.record.samples===1&&result.keeper.hero===hero);
}

// Controlled edge cases: native actor spawned from real expedition scheduler;
// use position/cooldown fixtures only to isolate exact hit, dodge and lifecycle.
for(const entry of ['index.html','play.html'])for(const view of [[390,844],[844,390]]){
 const a=fixture(entry,view),r=a.run;
 const start=(hunt=true)=>r('main();hero=0;DotExpedition.startRun('+hunt+');var s0=DotExpedition.snapshot();p.x=s0.gate.x;p.y=s0.gate.y;DotExpedition.interact();p.x=s0.sites[0].x;p.y=s0.sites[0].y;DotExpedition.interact();p.inv=1e6;p.cool=1e6;for(let i=0;i<180&&!enemies.some(e=>e.dotHunter);i++){if(state==="upgrade")selectSkill(0);update(.05);}');
 r('enterOpening()');start(false);assert(!r('DotExpedition.hunterSnapshot()')&&!r('enemies.some(e=>e.dotHunter)'));
 start();assert.equal(r('DotExpedition.hunterSnapshot().phase'),'hunting');assert.equal(r('enemies.filter(e=>e.dotHunter).length'),1);
 const prepare=()=>r(`var h0=enemies.find(e=>e.dotHunter);for(const e of enemies)if(e!==h0)retireEnemy(e);enemies=enemies.filter(e=>!e.dead);p.x=s0.sites[0].x;p.y=s0.sites[0].y;var place=null;for(let i=0;i<24;i++){const angle=i*Math.PI/12;const x=p.x+Math.cos(angle)*62,y=p.y+Math.sin(angle)*62;if(!LocationGeometry.blocked(0,x,y,11)&&!LocationGeometry.firstBlock(0,x,y,p.x-x,p.y-y,0)){place={x,y};break}};if(!place)throw Error('no clear fixture');Object.assign(h0,place);p.hp=p.max;p.inv=0;mx=my=0;for(let i=0;i<55&&!DotExpedition.hunterSnapshot().strike;i++)updateEnemies(.05)`);
 prepare();assert(r('DotExpedition.hunterSnapshot().strike&&h0.dotHunterWarn'));const warning=json(r,'DotExpedition.hunterSnapshot()');
 r('pause();DotExpedition.update(9)');assert.deepEqual(json(r,'DotExpedition.hunterSnapshot()'),warning);r('resume()');
 // A real hit, only one accepted damage and +5 pressure, no native contact.
 const before=json(r,'({hp:p.hp,pressure:DotExpedition.snapshot().pressure})');r('for(let i=0;i<21;i++)updateEnemies(.05)');const after=json(r,'({hp:p.hp,pressure:DotExpedition.snapshot().pressure,hunt:DotExpedition.hunterSnapshot()})');
 assert(after.hp<before.hp&&Math.abs(after.pressure-before.pressure-5)<1e-8&&after.hunt.hits===1&&!after.hunt.strike);
 r('p.inv=0;for(let i=0;i<14;i++)updateEnemies(.05)');assert.equal(r('p.hp'),after.hp);assert.equal(r('DotExpedition.hunterSnapshot().hits'),1);
 // Locked point remains unchanged when the player moves; miss is damage-free.
 start();prepare();const lock=json(r,'DotExpedition.hunterSnapshot().strike');r('p.y+=52;updateEnemies(.1)');const moved=json(r,'DotExpedition.hunterSnapshot().strike');assert.equal(moved.x,lock.x);assert.equal(moved.y,lock.y);
 const missBefore=json(r,'({hp:p.hp,pressure:DotExpedition.snapshot().pressure})');r('for(let i=0;i<20;i++)updateEnemies(.05)');assert.deepEqual(json(r,'({hp:p.hp,pressure:DotExpedition.snapshot().pressure})'),missBefore);
 // Freeze cancels a visible wind-up; no delayed strike, no contact.
 start();prepare();r('h0.frozen=2;updateEnemies(.05)');assert(!r('DotExpedition.hunterSnapshot().strike'));assert(!r('h0.dotHunterWarn'));
 // Leaving alive without defeating hunter earns nothing.
 r('p.x=s0.exit.x;p.y=s0.exit.y;DotExpedition.interact()');assert.equal(r('DotExpedition.hunterSnapshot().phase'),'escaped');assert(!r('FieldJournal.settle("return")'));r('p.x=s0.camp.x;p.y=s0.camp.y;DotExpedition.interact()');assert(!r('FieldJournal.snapshot().recent[0].hunt'));
 // Actual ordinary-combat kill, then death/abandon before return loses proof.
 start();prepare();r('hit(h0,10000,"arrow",{ownerId:"solo"})');assert.equal(r('DotExpedition.hunterSnapshot().phase'),'defeated');assert(!r('FieldJournal.snapshot().huntFirst'));r('p.hp=0;DotExpedition.finish("dead")');assert(!r('FieldJournal.snapshot().recent[0].hunt'));
 start();prepare();r('hit(h0,10000,"arrow",{ownerId:"solo"});pause();DotExpedition.abandon()');assert(!r('FieldJournal.snapshot().recent[0].hunt'));
 // Sole successful proof is accepted kill followed by physical gate+camp.
 start();prepare();r('hit(h0,10000,"arrow",{ownerId:"solo"});p.x=s0.exit.x;p.y=s0.exit.y;DotExpedition.interact();p.x=s0.camp.x;p.y=s0.camp.y;DotExpedition.interact()');const proof=json(r,'FieldJournal.snapshot()');assert(proof.recent[0].hunt&&proof.huntFirst.hero===0);r('DotExpedition.finish("return");FieldJournal.settle("return")');assert.deepEqual(json(r,'FieldJournal.snapshot()'),proof);assert.equal(a.storage.get(saveKey),JSON.stringify(seed));
 r('DotExpedition.retry()');assert.equal(r('DotExpedition.hunterSnapshot().phase'),'armed');
 console.log('PASS native single locked hit +5, dodge, pause, freeze cancel, one spawn, genuine journal proof, default/exit/death/abandon/retry',entry,view.join('x'));
}
