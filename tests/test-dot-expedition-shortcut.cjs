/* Engine-only fixed-seed movement bot; no injected HP, kills, teleport or
   invulnerability. This is not a human/phone FPS or finalized difficulty test. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("style:{},handlers,innerHTML:","style:{},dataset:{},handlers,innerHTML:").replace("querySelector(){return null}","querySelector(sel){return get(sel)}");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const results=[];
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9])for(const shortcut of [false,true]){
 const a=load(root,view,{actualEdition:true,storage:{grimveil_dot_save_v1:{gold:0,morbiusHero:true},grimveil_dot_settings_v1:{music:false,sfx:false}}}),r=a.run;
 r("enterOpening();hero="+hero+";DotExpedition.startRun()");
 const res=JSON.parse(r(`JSON.stringify((()=>{
  function walk(t){let n=0,stuck=0,lastD=Infinity;for(;n<1300&&dist(p,t)>36;n++){
    if(state==="upgrade"){selectSkill(0);continue;}if(state!=="play")return false;
    const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy);if(l>=lastD-.01)stuck++;else stuck=0;lastD=l;
    const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);mx=Math.cos(angle);my=Math.sin(angle);update(.05);
   }
   mx=my=0;return state==="play"&&dist(p,t)<=42;
  }
  const s=DotExpedition.snapshot();let ok=walk(s.gate)&&DotExpedition.interact();
  for(const t of s.sites)if(ok)ok=walk(t)&&DotExpedition.interact();
  const before=DotExpedition.snapshot().pressure, hpBefore=p.hp, tBefore=time;
  if(ok)ok=walk(${shortcut}?s.breach:s.exit)&&DotExpedition.interact();
  const after=DotExpedition.snapshot(), hpExit=p.hp, tExit=time;
  if(ok)ok=walk(s.camp)&&DotExpedition.interact();
  return {ok,peak:Math.floor(DotExpedition.snapshot().peak),hp:Math.round(100*p.hp/p.max),kills,time:Math.round(time),samples:DotExpedition.snapshot().samples.length,carried:after.carried,sacrificed:after.sacrificed,retreat: +(tExit-tBefore).toFixed(2),hpExit:Math.round(100*hpExit/p.max),before,
   journal:FieldJournal.snapshot().recent[0]||null,gold,saveKills:save.kills};
 })())`));
 assert(res.ok&&res.samples===3&&res.gold===0&&res.saveKills===0&&res.journal?.outcome==="return"&&res.journal?.samples===(shortcut?2:3)&&res.carried===(shortcut?2:3)&&res.sacrificed===(shortcut?"deep":null)&&res.journal.found===3&&(!shortcut||res.journal.sacrificed===1));
 results.push({view:view.join("x"),hero,shortcut,retreat:res.retreat,hpExit:res.hpExit,peak:res.peak,hpPct:res.hp,kills:res.kills,seconds:res.time});
}
for(const v of results.filter(x=>!x.shortcut)){
 const deeper=results.find(x=>x.hero===v.hero&&x.view===v.view&&x.shortcut);
 assert(deeper.peak<v.peak&&deeper.retreat<v.retreat&&deeper.hpExit>=v.hpExit,"shortcut actually reduces return travel and pressure, preserves HP");
}
console.table(results);console.log("PASS 24 actual fixed-seed basic-kit routes, all six live classes x two views x two return routes. No artificial player changes.");
// Controlled transaction-only fixtures (position writes, not balance runs).
const key="grimveil_dot_journal_v1",saveKey="grimveil_dot_save_v1",seed={gold:0,morbiusHero:true};
function fixture(entry,view,storage={}){return load(root,view,{entry,actualEdition:true,storage:{[saveKey]:seed,...storage}});}
function json(r,x){return JSON.parse(r("JSON.stringify("+x+")"));}
for(const entry of ["index.html","play.html"])for(const view of [[390,844],[844,390]]){
 const a=fixture(entry,view),r=a.run;
 r("enterOpening();hero=0;DotExpedition.startRun();var q0=DotExpedition.snapshot();p.x=q0.gate.x;p.y=q0.gate.y;DotExpedition.interact();var t=q0.breach;p.x=t.x;p.y=t.y;DotExpedition.hud()");
 assert(!r("DotExpedition.interact()"));assert.equal(json(r,"DotExpedition.snapshot()").phase,"veil");
 assert(a.get("dotExpAction").classList.contains("hidden"));assert(!r("LocationGeometry.blocked(0,t.x,t.y,13)"),"actual physical approach");
 r("var t=q0.sites[0];p.x=t.x;p.y=t.y;DotExpedition.interact();var t=q0.breach;p.x=t.x;p.y=t.y;");
 assert(!r("DotExpedition.interact()"),"cannot sacrifice last specimen");
 r("var t=q0.sites[1];p.x=t.x;p.y=t.y;DotExpedition.interact();var t=q0.breach;p.x=t.x;p.y=t.y;DotExpedition.hud()");
 assert.match(a.get("dotExpAction").textContent,/ОСАДОК/);
 r("pause()");assert(!r("DotExpedition.interact()"),"pause cannot operate");r("resume()");
 assert(r("DotExpedition.interact()"));
 let snap=json(r,"DotExpedition.snapshot()");
 assert(snap.sacrificed==="middle"&&snap.carried===1&&snap.samples.length===2&&snap.phase==="return");
 assert(!r("DotExpedition.interact()"));assert(!r("FieldJournal.settle('return')"));assert(!r("DotExpedition.finish('return')"),"outer gate is not camp");
 assert.equal(json(r,"FieldJournal.snapshot()").recent.length,0);
 r("pause();DotExpedition.abandon()");
 let rec=json(r,"FieldJournal.snapshot()").recent[0];assert(rec.outcome==="exit"&&rec.found===2&&rec.samples===0&&rec.sacrificed===1);
 assert.equal(json(r,"FieldJournal.snapshot()").expeditionBest,undefined);
 assert.equal(a.storage.get(saveKey),JSON.stringify(seed));
 r("main();hero=0;DotExpedition.startRun();var q0=DotExpedition.snapshot();p.x=q0.gate.x;p.y=q0.gate.y;DotExpedition.interact();for(const t of q0.sites.slice(0,2)){p.x=t.x;p.y=t.y;DotExpedition.interact();}p.x=q0.breach.x;p.y=q0.breach.y;DotExpedition.interact();p.hp=.1;p.regen=0;p.inv=0;takeDamage(10000);update(.03)");
 rec=json(r,"FieldJournal.snapshot()").recent[0];assert(rec.outcome==="dead"&&rec.found===2&&rec.samples===0&&rec.sacrificed===1);
 assert.equal(r("state"),"over");assert.equal(a.storage.get(saveKey),JSON.stringify(seed));
 console.log("PASS blocked at 0/1 specimen, two specimens lose strongest, paused/duplicate bypass blocked, abandon/death after shortcut lose all",entry,view.join("x"));
}
{
 const base={hero:0,map:0,duration:50,kills:2,level:1,mode:"expedition",outcome:"return",peak:70},recent=[
 {...base,id:8,found:3,samples:3}, // genuine v.2 compatibility
 {...base,id:7,found:3,samples:2,sacrificed:1},
 {...base,id:6,found:3,samples:3,sacrificed:1}, // forged kept all
 {...base,id:5,found:1,samples:1,sacrificed:1}, // impossible sacrifice
 {...base,id:4,found:3,samples:1,sacrificed:2},
 {...base,id:3,found:2,samples:2,sacrificed:"1"}
 ];
 const a=fixture("index.html",[390,844],{[key]:{version:1,sequence:8,recent,best:{}}});
 const d=json(a.run,"FieldJournal.snapshot()");
 assert.deepEqual(d.recent.map(r=>r.id),[8,7]);assert.deepEqual(d.expeditionBest[0],{samples:3,peak:70});
 console.log("PASS old journal compatibility and strict sacrificed-evidence validation");
}
