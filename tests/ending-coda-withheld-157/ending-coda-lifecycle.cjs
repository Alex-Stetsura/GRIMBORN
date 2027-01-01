const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,".."),before=path.resolve(process.argv[2]),out=process.argv[3]||"/tmp/grimborn-ending-coda-lifecycle";
const key="grimborn_3d_solo_save_v1",harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
fs.mkdirSync(out,{recursive:true});
function make(dir,raw,v){
 let h=harness.replace("let capture=false;","let capture=false,writes=0,failWrite=false;").replace("setItem:(k,v)=>storage.set(k,v)","setItem:(k,v)=>{if(k==="+JSON.stringify(key)+"){writes++;if(failWrite)throw Error('QuotaExceededError');}storage.set(k,v)},removeItem:k=>storage.delete(k)").replace("return {run,get,storage,events,frames,resetSeed()","return {run,get,storage,events,frames,writes:()=>writes,failWrite(v){failWrite=v},resetSeed()");
 if(raw!==null)h=h.replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/, " storage.set("+JSON.stringify(key)+","+JSON.stringify(raw)+");\n");
 return new Function("require","__dirname",h+";return load;")(require,__dirname)(dir,v);
}
const saved=z=>JSON.parse(z.run("JSON.stringify(save)"));
const clean=z=>{const s=saved(z);delete s.story.endingCoda;return s;};
const keypress=(z,code)=>z.events.keydown({code,preventDefault(){},stopImmediatePropagation(){}});
const choose=(z,id)=>{
 const r=z.run;
 r("main();for(let i=0;i<8;i++){if(!CampaignProgress.recordClear(i))throw Error('gate')}openStoryJournal();if(!StoryUI.read('m1-arrival'))throw Error('Edric');for(let i=1;i<CampaignStory.scene('m1-arrival').lines.length;i++)StoryUI.next();if(!StoryUI.resolveConsequence('rescue'))throw Error('Edric decision');openStoryJournal();if(!StoryUI.read('m2-arrival'))throw Error('Leya');for(let i=1;i<CampaignStory.scene('m2-arrival').lines.length;i++)StoryUI.next();if(!StoryUI.resolveConsequence('leave'))throw Error('Leya decision');openStoryJournal();if(!StoryUI.read('m7-clear'))throw Error('final');StoryUI.next();StoryUI.next()");
 A(r("StoryUI.choose('"+id+"')"));r("StoryUI.skip();StoryUI.backJournal();main()");
 A.equal(r("CampaignStory.ending()"),id);A(r("CampaignStory.isSeen('ending-"+id+"')"));
};
const start=z=>{if(!["menu","over"].includes(z.run("state")))z.run("main()");A(z.run("EndingCoda.open()"));z.run("GuardianCinematic.updateDialogue(1200)");};
const complete=z=>{keypress(z,"KeyE");A.equal(z.run("EndingCoda.stateName()"),"selected");keypress(z,"KeyE");A.equal(z.run("EndingCoda.stateName()"),"moving");z.run("GuardianCinematic.updateDialogue(2300)");A.equal(z.run("EndingCoda.stateName()"),"done");};
const trace=z=>{return {state:z.run("JSON.stringify({p,enemies,gems,sideQuest,sideSecret,route:RouteChoices.current,exp:Expedition.snapshot(),time,state,funeralCamp,guardian:guardianRun,altar,gold,kills,helper:StoryConsequences.helper,enemy:StoryConsequences.enemy,rand:Math.random()})"),save:clean(z),canvas:z.capture(()=>z.run("render()"))};};
const rows=[];
for(const [v,hz] of [[[390,844],22],[[844,390],60]]){
 for(const id of ["release","keep","take"]){
  const legacy=make(before,null,v);choose(legacy,id);const legacyRaw=legacy.storage.get(key),z=make(root,legacyRaw,v),r=z.run;
  A.equal(r("EndingCoda.record()"),null);A.equal(r("JSON.stringify(save)"),legacy.run("JSON.stringify(save)"));
  const writes=z.writes(),raw=z.storage.get(key),profile=saved(z);
  A(!r("EndingCoda.action()||EndingCoda.close()"));start(z);A.equal(z.writes(),writes);
  keypress(z,"KeyE");A.equal(r("EndingCoda.stateName()"),"selected");keypress(z,"Escape");A.equal(r("state"),"menu");A.deepEqual(saved(z),profile);A.equal(z.storage.get(key),raw);
  start(z);keypress(z,"KeyE");keypress(z,"KeyE");r("GuardianCinematic.updateDialogue(1500)");A.equal(r("EndingCoda.stateName()"),"moving");keypress(z,"Escape");A.equal(z.writes(),writes);A.deepEqual(saved(z),profile);
  start(z);keypress(z,"KeyE");keypress(z,"KeyE");z.failWrite(true);r("GuardianCinematic.updateDialogue(2300)");A.equal(r("EndingCoda.stateName()"),"ready");A.equal(r("EndingCoda.record()"),null);A(r("saveWriteFailed"));A.deepEqual(saved(z),profile);A.equal(z.storage.get(key),raw);z.failWrite(false);
  // A new explicitly accepted act can persist after the failed storage write.
  keypress(z,"KeyE");keypress(z,"KeyE");r("GuardianCinematic.updateDialogue(3500)");A.equal(r("EndingCoda.stateName()"),"done");A(!r("saveWriteFailed"));A.deepEqual(clean(z),profile);A.equal(saved(z).story.endingCoda,id);A.equal(JSON.parse(z.storage.get(key)).story.endingCoda,id);
  const completedWrites=z.writes();A(!r("EndingCoda.action()"));A(r("EndingCoda.close()&&EndingCoda.open()"));A.equal(r("EndingCoda.stateName()"),"done");A(!r("EndingCoda.action()"));A(r("EndingCoda.close()"));A.equal(z.writes(),completedWrites);
  const code=r("SaveTransfer.exportCode()");A.equal(r("SaveTransfer.decode("+JSON.stringify(code)+").profile.story.endingCoda"),id);
  const dest=make(root,null,v);dest.run("main();SaveTransfer.open();$('transferImport').value="+JSON.stringify(code));A(dest.run("SaveTransfer.previewInput()&&SaveTransfer.confirm()"));
  const importedRaw=dest.storage.get(key);A.equal(JSON.parse(importedRaw).story.endingCoda,id);const reloaded=make(root,importedRaw,v);A.equal(reloaded.run("EndingCoda.record()"),id);start(reloaded);A.equal(reloaded.run("EndingCoda.stateName()"),"done");A(!reloaded.run("EndingCoda.action()"));A(reloaded.run("EndingCoda.close()"));
  // Wrong ending tag in an old/forward-compatible import never grants a coda.
  const forged=JSON.parse(importedRaw);forged.story.endingCoda=id==="take"?"release":"take";
  const bad=make(root,JSON.stringify(forged),v);A.equal(bad.run("EndingCoda.record()"),null);start(bad);A.equal(bad.run("EndingCoda.stateName()"),"ready");A(bad.run("EndingCoda.close()"));A.equal(bad.writes(),0);
  // External concurrent winner remains untouched, no false result on stale session.
  const stale=make(root,legacyRaw,v);start(stale);keypress(stale,"KeyE");keypress(stale,"KeyE");const won=JSON.parse(legacyRaw);won.gold+=1;stale.storage.set(key,JSON.stringify(won));stale.run("GuardianCinematic.updateDialogue(2300)");A.equal(stale.run("EndingCoda.stateName()"),"ready");A.equal(stale.run("EndingCoda.record()"),null);A(stale.run("saveReadState==='stale'&&saveWriteFailed"));A.deepEqual(JSON.parse(stale.storage.get(key)),won);A(stale.run("EndingCoda.close()"));
  // Unchosen or mismatched ending cannot complete even if caller corrupts
  // local temporary choice during transfer; allows safe exit without save.
  const invalid=make(root,legacyRaw,v);start(invalid);keypress(invalid,"KeyE");keypress(invalid,"KeyE");invalid.run("save.story.ending=null;GuardianCinematic.updateDialogue(2300)");A.equal(invalid.run("EndingCoda.record()"),null);A.equal(invalid.writes(),0);A(invalid.run("EndingCoda.close()"));A(!invalid.run("EndingCoda.open()"));
  // Ordinary old/new actual replay state, RNG and Canvas command traces,
  // after real coda completion. Actual ancient story decisions retained.
  const base=make(before,legacyRaw,v),candidate=make(root,importedRaw,v);
  for(const mapId of [0,1,2,3,4,5,6,7]){
   for(const a of [base,candidate]){a.resetSeed();a.run("main();selectCampaignMap("+mapId+");startStoryRun();skipRunIntroduction();if(StoryUI.active)StoryUI.skip();for(let i=0;i<"+hz+";i++){mx=1;update(1/"+hz+");}mx=0;render()");}
   A.deepEqual(trace(candidate),trace(base));
   for(const a of [base,candidate]){a.resetSeed();a.run("main();selectCampaignMap("+mapId+");if(!Expedition.open()||!Expedition.begin())throw Error('expedition gate');for(let i=0;i<5;i++)update(.04);render()");}
   A.deepEqual(trace(candidate),trace(base));
  }
  for(const a of [base,candidate]){a.resetSeed();a.run("main();selectCampaignMap(6);level=1;openChallenges();if(!trialBegin('echo',false,'equal'))throw Error('echo gate');for(let i=0;i<5;i++)update(.04);render()");}
  A.deepEqual(trace(candidate),trace(base));
  rows.push({view:v,id,legacyExact:true,skipAbortUnwritten:true,failedStoreRollback:true,acceptedRetryDurable:true,persistentRevisit:true,importReload:true,wrongBranchIgnored:true,invalidChoiceAbort:true,staleWinnerKept:true,ordinary8Parity:true,expedition8Parity:true,equalEchoParity:true,existingConsequencesUnchanged:true});
 }
}
fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
