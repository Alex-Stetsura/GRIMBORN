/* Engine-only fixed-seed movement bot; no injected HP, kills, teleport or
   invulnerability. This is not a human/phone FPS or finalized difficulty test. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("style:{},handlers,innerHTML:","style:{},dataset:{},handlers,innerHTML:").replace("querySelector(){return null}","querySelector(sel){return get(sel)}");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const results=[];
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9])for(const count of [1,3])for(const kit of ["plain","sealed"]){
 const a=load(root,view,{actualEdition:true,storage:{grimveil_dot_save_v1:{gold:0,morbiusHero:true},grimveil_dot_settings_v1:{music:false,sfx:false}}}),r=a.run;
 r("enterOpening();hero="+hero+";DotExpedition.startRun(false,"+JSON.stringify(kit)+")");
 const res=JSON.parse(r(`JSON.stringify((()=>{
  function walk(t){let n=0,stuck=0,lastD=Infinity;for(;n<1300&&dist(p,t)>36;n++){
    if(state==="upgrade"){selectSkill(0);continue;}if(state!=="play")return false;
    const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy);if(l>=lastD-.01)stuck++;else stuck=0;lastD=l;
    const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);mx=Math.cos(angle);my=Math.sin(angle);update(.05);
   }
   mx=my=0;return state==="play"&&dist(p,t)<=42;
  }
  const s=DotExpedition.snapshot();let ok=walk(s.gate)&&DotExpedition.interact();
  for(const t of s.sites.slice(0,${count}))if(ok)ok=walk(t)&&DotExpedition.interact();
  if(ok)ok=walk(s.exit)&&DotExpedition.interact()&&walk(s.camp)&&DotExpedition.interact();
  return {ok,peak:Math.floor(DotExpedition.snapshot().peak),hp:Math.round(100*p.hp/p.max),kills,time:Math.round(time),samples:DotExpedition.snapshot().samples.length,
   journal:FieldJournal.snapshot().recent[0]||null,gold,saveKills:save.kills};
 })())`));
 assert(res.ok&&res.samples===count&&res.gold===0&&res.saveKills===0&&res.journal?.outcome==="return"&&res.journal?.samples===count);
 assert.equal(res.journal.kit,kit==="sealed"?"sealed":undefined);
 results.push({view:view.join("x"),hero,count,kit,peak:res.peak,hpPct:res.hp,kills:res.kills,seconds:res.time});
}

for(const v of results.filter(x=>x.kit==="plain"&&x.count===3)){
 const sealed=results.find(x=>x.kit==="sealed"&&x.count===3&&x.hero===v.hero&&x.view===v.view);
 assert(sealed.peak<v.peak,"sealed kit should lower the peak on a quick three specimen route");
}
console.table(results);console.log("PASS 48 paired actual movement-only returns, all six live classes x two layouts x one/three specimens x two kits.");
// Controlled positions and invulnerability only for exact dynamics, not balance.
for(const entry of ["index.html","play.html"])for(const view of [[390,844],[844,390]]){
 const seed={gold:33,morbiusHero:true},saveKey="grimveil_dot_save_v1",journalKey="grimveil_dot_journal_v1";
 const app=load(root,view,{entry,actualEdition:true,storage:{[saveKey]:seed,grimveil_dot_settings_v1:{music:false,sfx:false}}}),r=app.run;
 const read=x=>JSON.parse(r("JSON.stringify("+x+")")),pressure=()=>r("DotExpedition.snapshot().pressure"),near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+" != "+y);
 r('enterOpening();hero=0;level=0;DotExpedition.startRun(false,"sealed");var s=DotExpedition.snapshot();p.x=s.gate.x;p.y=s.gate.y;DotExpedition.interact();p.inv=1e9;');
 assert.equal(r("DotExpedition.chooseKit('plain')"),false);
 const rate=r("1.3+level*.16");
 r("for(let i=0;i<40;i++)DotExpedition.update(.05)");near(pressure(),2*rate);
 r("p.x=s.sites[0].x;p.y=s.sites[0].y");let old=pressure();assert(r("DotExpedition.interact()"));near(pressure()-old,4);assert(!r("DotExpedition.interact()"));
 const before=pressure(),t=r("time");r("pause();DotExpedition.update(3)");near(pressure(),before);near(r("time"),t);
 r("resume();for(let i=0;i<240;i++)DotExpedition.update(.05)");near(pressure()-before,12*rate*1.5);
 assert(pressure()>2*rate+8+12*rate,"delayed one-sample return has more pressure than ordinary kit");
 for(let i=1;i<=2;i++){r("p.x=s.sites["+i+"].x;p.y=s.sites["+i+"].y");old=pressure();assert(r("DotExpedition.interact()"));near(pressure()-old,[0,8,13][i]);}
 r("p.x=s.exit.x;p.y=s.exit.y");assert(r("DotExpedition.interact()"));const removed=pressure();r("DotExpedition.update(.5)");near(pressure(),removed);
 r("p.x=s.camp.x;p.y=s.camp.y");assert(r("DotExpedition.interact()"));let rec=read("FieldJournal.snapshot().recent[0]");assert.equal(rec.kit,"sealed");assert.equal(rec.samples,3);assert.equal(rec.outcome,"return");
 assert(!r("DotExpedition.interact()"));assert(!r("FieldJournal.settle('return')"));assert.equal(read("FieldJournal.snapshot().recent").length,1);
 assert(r("DotExpedition.retry()"));assert.equal(r("DotExpedition.snapshot().kit"),"sealed");r("pause();DotExpedition.abandon()");rec=read("FieldJournal.snapshot().recent[0]");assert.equal(rec.kit,"sealed");assert.equal(rec.samples,0);
 r("main();DotExpedition.startRun(false,'sealed');p.hp=0;DotExpedition.finish('dead')");rec=read("FieldJournal.snapshot().recent[0]");assert.equal(rec.outcome,"dead");assert.equal(rec.kit,"sealed");assert.equal(rec.samples,0);
 r("main();DotExpedition.startRun()");assert.equal(r("DotExpedition.snapshot().kit"),undefined);assert.equal(app.storage.get(saveKey),JSON.stringify(seed));
 // Unknown values in externally modified journal storage are rejected.
 const original=JSON.parse(app.storage.get(journalKey));original.recent.unshift({...original.recent[0],id:99,kit:"invented"});app.storage.set(journalKey,JSON.stringify(original));
 r("main();FieldJournal.open()");assert(!read("FieldJournal.snapshot().recent").some(x=>x.id===99));
 console.log("PASS exact pickup 4/8/13, pre-pickup unchanged, +50% active after pickup, delayed tradeoff, pause/exit, retry, loss, save isolation and journal validation",entry,view.join("x"));
}
// A genuine, slower one-sample outing: remain in the Veil for 12 additional
// seconds with normal attack, regeneration, enemy scheduler and no injections.
const delayed=[];
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9])for(const kit of ["plain","sealed"]){
 const a=load(root,view,{actualEdition:true,storage:{grimveil_dot_save_v1:{gold:0,morbiusHero:true},grimveil_dot_settings_v1:{music:false,sfx:false}}}),r=a.run;
 r("enterOpening();hero="+hero+";DotExpedition.startRun(false,"+JSON.stringify(kit)+")");
 const result=JSON.parse(r(`JSON.stringify((()=>{
  function walk(t){let n=0,stuck=0,lastD=Infinity;for(;n<1300&&dist(p,t)>36;n++){
    if(state==="upgrade"){selectSkill(0);continue;}if(state!=="play")return false;
    const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy);if(l>=lastD-.01)stuck++;else stuck=0;lastD=l;
    const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);mx=Math.cos(angle);my=Math.sin(angle);update(.05);
   }
   mx=my=0;return state==="play"&&dist(p,t)<=42;
  }
  const s=DotExpedition.snapshot();let ok=walk(s.gate)&&DotExpedition.interact()&&walk(s.sites[0])&&DotExpedition.interact();
  const begin=time;for(let i=0;i<400&&time-begin<12-1e-8&&state!=="over";i++){if(state==="upgrade")selectSkill(0);else update(.05);}
  if(ok)ok=walk(s.exit)&&DotExpedition.interact()&&walk(s.camp)&&DotExpedition.interact();
  return {ok,peak:Math.floor(DotExpedition.snapshot().peak),hp:Math.round(100*p.hp/p.max),kills,time:Math.round(time),rec:FieldJournal.snapshot().recent[0]};
 })())`));
 assert(result.ok&&result.rec.samples===1&&result.rec.outcome==="return");
 delayed.push({view:view.join("x"),hero,kit,peak:result.peak,hpPct:result.hp,kills:result.kills,seconds:result.time});
}
for(const v of delayed.filter(x=>x.kit==="plain")){
 const sealed=delayed.find(x=>x.kit==="sealed"&&x.hero===v.hero&&x.view===v.view);
 assert(sealed.peak>v.peak,"real delayed route should cost more with sealed kit");
}
console.table(delayed);console.log("PASS 24 genuine slow one-sample returns; sealed kit has higher peak in all 12 matched pairs.");
