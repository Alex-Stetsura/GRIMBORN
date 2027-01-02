/* Native entrypoint/lifecycle keyboard regression: actual story UI and
   Guardian settlement in deterministic DOM/canvas. Not a real phone/browser. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const key='grimborn_3d_solo_save_v1',settings='grimborn_3d_solo_settings_v1';
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const rows=[];
function suite(dir,view,old){
 const a=load(dir,view),r=a.run,get=a.get;
 let prevented;
 function down(code,repeat=false,target='body'){
  const ev={target:get(target),code,repeat,preventDefault(){this.prevented=true;}};
  a.events.keydown(ev);return !!ev.prevented;
 }
 function up(code){a.events.keyup({target:get('body'),code});}
 function tap(code,target='body'){up(code);const result=down(code,false,target);up(code);return result;}
 function stage(id){return {state:r('state'),scene:r('StoryUI.active'),line:r('GuardianCinematic.dialogueDetails?.index??null'),film:r('GuardianCinematic.active'),seen:r('CampaignStory.isSeen('+JSON.stringify(id)+')'),storedSeen:JSON.parse(a.storage.get(key)).story?.seen?.[id]===true};}
 function paid(){return {p:r('JSON.stringify(p)'),time:r('time'),kills:r('kills'),gold:r('gold'),save:digest(r('JSON.stringify(save)')),storage:digest(a.storage.get(key)),settings:a.storage.get(settings),state:r('state')};}
 function record(label,pre,repeat,after){rows.push({view,variant:old?'before':'after',label,pre,repeat,after});}
 r('store();enterOpening();selectCampaignMap(0);hero=0;map=0;level=0;startStoryRun()');
 A.equal(r('state'),'intro');
 down('Escape'); // genuine intro skip opens first story line on same keydown
 A.equal(r('state'),'story');A.equal(r('StoryUI.active'),'m0-arrival');
 {
  const id='m0-arrival',pre=stage(id),critical=paid();A.equal(pre.line,0);
  for(let i=0;i<6;i++){const consumed=down('Escape',true);if(!old)A(consumed);}
  const repeat=stage(id); // old Escape auto-repeat completed and persisted arrival
  if(old){A.equal(repeat.state,'play');A.equal(repeat.storedSeen,true);}
  else {A.deepEqual(repeat,pre);A.deepEqual(paid(),critical);A(tap('ArrowRight'));A.equal(stage(id).line,1);A(tap('ArrowLeft'));A.equal(stage(id).line,0);A(tap('Escape'));}
  up('Escape');A.equal(r('state'),'play');A.equal(stage(id).storedSeen,true);
  record('intro-escape',pre,repeat,paid());
 }
 // Genuine fatal damage via gameplay API; ordinary movement key held when
 // the first-death scene opens. Use no fake privilege or save manipulation.
 {
  const id='first-death';down('ArrowRight');r('p.inv=0;takeDamage(100000);update(.016)');
  A.equal(r('state'),'story');A.equal(r('StoryUI.active'),id);
  const pre=stage(id),critical=paid();A.equal(pre.line,0);
  for(let i=0;i<7;i++)down('ArrowRight',true);
  const repeat=stage(id);
  if(old){A.equal(repeat.state,'over');A.equal(repeat.storedSeen,true);}
  else {A.deepEqual(repeat,pre);A.deepEqual(paid(),critical);A(tap('ArrowRight'));A.equal(stage(id).line,1);A(tap('ArrowLeft'));A.equal(stage(id).line,0);A(tap('Escape'));}
  up('ArrowRight');A.equal(r('state'),'over');A(stage(id).storedSeen);
  record('death-arrow',pre,repeat,paid());
 }
 // From legitimate retry in the same chapter, settle a controlled final
 // Guardian fight with the project's required objective completion fixture.
 // No real run victory claim: hit the native boss at the exact final gate.
 {
  const id='m0-clear';r('retryStoryRun();skipRunIntroduction()');A.equal(r('state'),'play');down('ArrowLeft');
  r('time=1800;nextBoss=1800;gold=100;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);completeGuardianVictory()');
  A.equal(r('GuardianCinematic.active'),'seal');A.equal(r('StoryUI.active'),id);
  A(JSON.parse(a.storage.get(key)).campaign.cleared[0]);
  const pre=stage(id),critical=paid();A.equal(pre.line,0);
  // All five actual skip shortcuts must consume a repeated key event and
  // retain overlay, underlying line, reward/profile and simulation state.
  for(const code of ['ArrowLeft','ArrowRight','Escape','Space','Enter']){
   const was=stage(id);prevented=down(code,true,'gcSkip');
   if(!old){A(prevented);A.deepEqual(stage(id),was);A.deepEqual(paid(),critical);}
  }
  for(let i=0;i<7;i++)down('ArrowRight',true);
  const repeat=stage(id);
  if(old){A.equal(repeat.film,null);A.equal(repeat.state,'over');A(repeat.storedSeen);}
  else {
   A.deepEqual(repeat,pre);A.deepEqual(paid(),critical);
   // One fresh skip dismisses the top film only. Repeated press must not
   // advance the newly exposed line. Then genuine next/prev/skip still work.
   A(tap('Enter','gcSkip'));A.equal(stage(id).film,null);A.equal(stage(id).line,0);
   down('ArrowRight',true);A.equal(stage(id).line,0);
   A(tap('ArrowRight'));A.equal(stage(id).line,1);
   A(tap('ArrowLeft'));A.equal(stage(id).line,0);
   A(tap('Escape'));
  }
  up('ArrowLeft');A.equal(r('state'),'over');A(stage(id).storedSeen);
  record('guardian-film',pre,repeat,paid());
 }
 // Explicit native UI actions unaffected, including journal navigation and
 // skip through scene APIs bound in the actual panel HTML.
 {
  const id='m0-clear';r('openStoryJournal();StoryUI.read("m0-clear")');
  A.equal(r('state'),'story');A.match(get('panel').innerHTML,/StoryUI.next\(\)/);A.match(get('panel').innerHTML,/StoryUI.skip\(\)/);
  const pre=stage(id);r('StoryUI.next()');A.equal(stage(id).line,1);r('StoryUI.prev()');A.deepEqual(stage(id),pre);r('StoryUI.skip();StoryUI.backJournal()');A.equal(r('state'),'over');
  record('explicit-buttons',pre,pre,paid());
 }
}
for(const v of [[390,844],[844,390]]){if(before)suite(before,v,true);suite(root,v,false);global.gc?.();}
if(before){const m=new Map(rows.filter(x=>x.variant==='after').map(x=>[x.view.join('x')+'|'+x.label,x]));for(const row of rows.filter(x=>x.variant==='before')){const fixed=m.get(row.view.join('x')+'|'+row.label);A.deepEqual(row.pre,fixed.pre,row.label);A.deepEqual(row.after,fixed.after,row.label);if(row.label==='explicit-buttons')A.deepEqual(row.repeat,fixed.repeat);}}
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:rows.length,result:rows},null,2));
