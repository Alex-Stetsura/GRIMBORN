/* Engine-only fixed-seed movement bot; no injected HP, kills, teleport or
   invulnerability. This is not a human/phone FPS or finalized difficulty test. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replace("style:{},handlers,innerHTML:","style:{},dataset:{},handlers,innerHTML:").replace("querySelector(){return null}","querySelector(sel){return get(sel)}");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const results=[];
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9])for(const count of [1,3]){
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
  for(const t of s.sites.slice(0,${count}))if(ok)ok=walk(t)&&DotExpedition.interact();
  if(ok)ok=walk(s.exit)&&DotExpedition.interact()&&walk(s.camp)&&DotExpedition.interact();
  return {ok,peak:Math.floor(DotExpedition.snapshot().peak),hp:Math.round(100*p.hp/p.max),kills,time:Math.round(time),samples:DotExpedition.snapshot().samples.length,
   journal:FieldJournal.snapshot().recent[0]||null,gold,saveKills:save.kills};
 })())`));
 assert(res.ok&&res.samples===count&&res.gold===0&&res.saveKills===0&&res.journal?.outcome==="return"&&res.journal?.samples===count);
 results.push({view:view.join("x"),hero,count,peak:res.peak,hpPct:res.hp,kills:res.kills,seconds:res.time});
}
for(const v of results.filter(x=>x.count===1)){
 const deeper=results.find(x=>x.hero===v.hero&&x.view===v.view&&x.count===3);
 assert(deeper.peak>=v.peak+30&&deeper.seconds>v.seconds,"deeper sample actually more risk and time");
}
console.table(results);console.log("PASS 24 actual fixed-seed basic-kit routes, all six live classes x two views x two risk choices. No artificial player changes.");
