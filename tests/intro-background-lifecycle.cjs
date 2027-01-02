// Actual loaded index/runtime/RAF and intro input actions. Canvas, browser and
// audio-device surfaces use the existing deterministic regression harness;
// no physical Safari, iPhone, timing or sound-quality claim.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv[3]?path.resolve(process.argv[3]):null;
const h=fs.readFileSync(path.join(root,'tests','regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('let capture=false;','let capture=false,saveWrites=0;')
 .replace('setItem:(k,v)=>storage.set(k,v)',"setItem:(k,v)=>{if(k==='grimborn_3d_solo_save_v1')saveWrites++;storage.set(k,v);}")
 .replace('return {run,get,storage,','return {run,get,storage,writes:()=>saveWrites,');
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const rows=[],visibleRows=[];
function exercise(dir,viewport,fix){
 const a=load(dir,viewport),r=a.run;
 let now=0;
 function frame(n=1){for(let i=0;i<n;i++){A.equal(a.frames.length,1);a.frames.shift()(now+=45);}}
 function snap(){return {...JSON.parse(r(`JSON.stringify({state,time,hp:p.hp,max:p.max,lv:p.lv,kills,gold,elapsed:runIntroduction?.elapsed??null,stage:runIntroduction?.stage??null,starts:introAudit.starts,intros:introAudit.intros,pauses:introAudit.pauses,resumes:introAudit.resumes,cues:introAudit.cues.slice(),ambient:introAudit.ambient,held:stick!==null||mx!==0||my!==0,active:document.body.classList.contains('intro-active'),introHidden:$("runIntro").classList.contains('hidden'),visible:!document.hidden,store:JSON.stringify(save)})`)),writes:a.writes()};}
 function visible(v){r(`document.hidden=${!v}`);a.events.visibilitychange({});}
 const ph=()=>a.events.pagehide({persisted:true}),ps=()=>a.events.pageshow({persisted:true});
 r(`var introAudit={starts:0,intros:0,cues:[],pauses:0,resumes:0,ambient:0};GameEvents.on('run:started',()=>introAudit.starts++);GameEvents.on('run:intro',()=>introAudit.intros++);const rawFun=soundtrack.funeralCue,rawStart=soundtrack.start,rawPause=soundtrack.pause,rawResume=soundtrack.resume;soundtrack.funeralCue=(...a)=>{introAudit.cues.push(a[0]);return rawFun(...a)};soundtrack.start=(...a)=>{if(a[0]==='ambient')introAudit.ambient++;return rawStart(...a)};soundtrack.pause=()=>{introAudit.pauses++;return rawPause()};soundtrack.resume=()=>{introAudit.resumes++;return rawResume()};`);
 function start(){r('main();hero=0;map=0;level=0;startNormalRun(true)');A.equal(r('state'),'intro');}
 function assertHidden(before,after){A.equal(after.writes,before.writes+1,'exactly one save per suspended interval');A.equal(after.store,before.store,'profile unchanged');A.equal(after.pauses,before.pauses+1,'mute in-flight intro cues');A.equal(after.state,'intro','hidden intro must not auto-start fight');for(const k of ['time','hp','max','lv','kills','gold','elapsed','stage','starts','intros','ambient','resumes'])A.equal(after[k],before[k],k);A.deepEqual(after.cues,before.cues);A.equal(after.active,true);A.equal(after.introHidden,false);A.equal(after.held,false);}
 for(const [kind,at,stage] of [['visibility',8,0],['pagehide',24,1],['visibility-pagehide',46,2],['pagehide-visibility',74,2]]){
  const old=JSON.parse(r('JSON.stringify(introAudit)'));start();frame(at);const before=snap();A(before.elapsed>0&&before.elapsed<3.6);A.equal(before.stage,stage);A.equal(before.starts,old.starts);A.equal(before.intros,old.intros+1);
  if(kind.startsWith('visibility'))visible(false);if(kind.includes('pagehide'))ph();if(kind==='pagehide-visibility')visible(false);
  // Model browser continuing to deliver some RAF callbacks when obscured
  // or before navigation is complete, including enough for full intro.
  frame(115);const hidden=snap();
  if(fix)assertHidden(before,hidden);else{A.equal(hidden.state,'play');A.equal(hidden.starts,before.starts+1);A.equal(hidden.ambient,before.ambient+1);A(hidden.time>0);A.equal(hidden.cues.length,old.cues.length+3);A.equal(hidden.pauses,before.pauses);}
  if(kind.includes('visibility'))visible(true);if(kind.includes('pagehide'))ps();
  const restored=snap();
  if(fix){A.equal(restored.state,'intro');A.equal(restored.elapsed,before.elapsed);A.equal(restored.starts,before.starts);A.equal(restored.writes,before.writes+1);A.equal(restored.ambient,before.ambient);frame(3);A.equal(r('state'),'intro');frame(90);A.equal(r('state'),'play');A.equal(r('introAudit.starts'),before.starts+1);A.equal(r('introAudit.ambient'),before.ambient+1);A.equal(r('introAudit.cues.length'),old.cues.length+3);A.equal(r('document.body.classList.contains("intro-active")'),false);}
  rows.push({viewport,kind,fix,before:{state:before.state,elapsed:before.elapsed,time:before.time,cues:before.cues.length,starts:before.starts},hidden:{state:hidden.state,elapsed:hidden.elapsed,time:hidden.time,cues:hidden.cues.length,starts:hidden.starts,ambient:hidden.ambient,pauses:hidden.pauses},restored:{state:restored.state,elapsed:restored.elapsed,writes:restored.writes}});
 }
 // An uninterrupted visible intro must retain authored thresholds and all
 // ordinary outcomes exactly (including the first simulation frame).
 start();const naturalBefore=snap(),natural=[];for(let i=0;i<83;i++){frame(1);const q=snap();natural.push({state:q.state,time:q.time,elapsed:q.elapsed,stage:q.stage,hp:q.hp,starts:q.starts-naturalBefore.starts,ambient:q.ambient-naturalBefore.ambient,cues:q.cues.slice(naturalBefore.cues.length)});}
 const first=natural.findIndex(q=>q.state==='play');A(first===79||first===80);A.equal(natural[first].time,0);A.equal(natural[first].starts,1);A.equal(natural[first].ambient,1);visibleRows.push({viewport,fix,natural});
 // Ordinary visible cinematic + real skip control remains exactly once.
 const old=JSON.parse(r('JSON.stringify(introAudit)'));start();frame(8);const pre=snap();A.equal(pre.starts,old.starts);A.equal(r('skipRunIntroduction()'),true);A.equal(r('skipRunIntroduction()'),false);A.equal(r('state'),'play');A.equal(r('introAudit.starts'),old.starts+1);A.equal(r('introAudit.ambient'),old.ambient+1);A.equal(r('time'),0);frame(1);A(r('time>0'));if(fix){start();frame(8);const before=snap();ph();A.equal(r('skipRunIntroduction()'),false);A.equal(r('finishRunIntroduction()'),false);ps();A.equal(r('state'),'intro');A.equal(r('runIntroduction.elapsed'),before.elapsed);A.equal(r('skipRunIntroduction()'),true);A.equal(r('introAudit.starts'),before.starts+1);A.equal(r('introAudit.ambient'),before.ambient+1);}
}
for(const v of [[390,844],[844,390]]){if(baseline)exercise(baseline,v,false);exercise(root,v,true);}
if(baseline)for(let i=0;i<visibleRows.length;i+=2)A.deepEqual(visibleRows[i].natural,visibleRows[i+1].natural,'all 83 uninterrupted intro frames match exactly');
console.log(JSON.stringify({status:'PASS',rows:rows.length,uninterruptedFrames:visibleRows.length*83,physicalIPhone:false,baseline:rows.find(x=>!x.fix),candidate:rows.find(x=>x.fix)},null,2));if(process.env.GB_INTRO_PROOF)fs.writeFileSync(process.env.GB_INTRO_PROOF,JSON.stringify(rows,null,2));
