// Actual source and registered input handlers. OS key-repeat events are
// modeled, not hardware keyboard or iPhone Safari evidence.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const rows=[],profileKey='grimborn_3d_solo_save_v1',settingsKey='grimborn_3d_solo_settings_v1';
function suite(dir,view,variant){
 const a=load(dir,view),r=a.run,get=a.get;
 r('store()'); // establish the normal persisted test schema before lifecycle save
 const original=a.storage.get(profileKey),settings=a.storage.get(settingsKey);
 r("var dashProof=0,runProof=0;GameEvents.on('player:dash',()=>dashProof++);GameEvents.on('run:started',()=>runProof++);");
 function setup(id=0,cinematic=false){
  a.resetSeed();r(`main();hero=${id};map=0;level=0;start({cinematic:${cinematic}});spawnCD=nextBoss=9999;encounterPlan=null;p.cool=1e9;enemies=[];release();dashProof=0;`);
  A.equal(r('state'),cinematic?'intro':'play');A.equal(r('p.dash'),0);
 }
 function press(code='Space',repeat=false,target='body'){
  const event={target:get(target),code,repeat,preventDefault(){this.prevented=true;}};a.events.keydown(event);return !!event.prevented;
 }
 function up(code='Space',target='body'){a.events.keyup({target:get(target),code})}
 function snapshot(label,phase,prevented){
  const s=JSON.parse(r('JSON.stringify({state,dash:dashProof,cd:p.dash,burst:p.burst,inv:p.inv,echo:!!Malkar.echo(),time,kills,gold,player:{hp:p.hp,max:p.max,lv:p.lv,xp:p.xp,damage:p.damage,range:p.range,x:p.x,y:p.y},save})'));
  const saveDigest=crypto.createHash('sha256').update(JSON.stringify(s.save)).digest('hex');delete s.save;
  rows.push({view:view.join('x'),variant,label,phase,prevented,...s,saveDigest});return s;
 }
 for(const label of ['intro','pause','rank','blur','pagehide']){
  setup(0,label==='intro');const beforeStart=r('runProof');
  if(label==='intro'){A(press());A.equal(r('state'),'play');A.equal(r('runProof'),beforeStart+1);}
  if(label==='pause'){r('pause()');A.equal(r('state'),'pause');A(!press());r('resume()');}
  if(label==='rank'){r('p.xp=p.need;update(.035)');A.equal(r('state'),'upgrade');A(!press());r('selectSkill(0)');}
  if(label==='blur'){A(press());A.equal(r('dashProof'),1);a.events.blur({});r('p.dash=0;p.burst=0;p.inv=0');}
  if(label==='pagehide'){A(press());A.equal(r('dashProof'),1);a.events.pagehide({persisted:true});a.events.pageshow({persisted:true});r('resume();p.dash=0;p.burst=0;p.inv=0');}
  const initial=snapshot(label,'transition');A.equal(initial.state,'play');
  A(press('Space',true));const repeated=snapshot(label,'repeat',true);
  A.equal(repeated.dash,initial.dash+(variant==='before'?1:0));
  A.equal(repeated.cd>0,variant==='before');
  A.deepEqual(repeated.player,initial.player);
  if(variant==='before')r('p.dash=0;p.burst=0;p.inv=0'); // reset only receipt for next intentional fresh press
  up();A(press());const fresh=snapshot(label,'fresh',true);
  A.equal(fresh.dash,repeated.dash+1);A(fresh.cd>0&&fresh.burst>0);
  up();
 }
 // An uninterrupted live Space hold retains its normal repeat behavior.
 setup();A(press());snapshot('live-hold','first',true);r('p.dash=0;p.burst=0;p.inv=0');A(press('Space',true));A.equal(snapshot('live-hold','repeat',true).dash,2);up();
 // Malkar already rejects repeated Space while an echo exists; fresh press
 // still recalls. Non-keyboard pathway remains independent.
 setup(7);A(press());A(snapshot('malkar','first',true).echo);r('for(let i=0;i<8;i++)updatePlayer(.035)');A(!press('Space',true));A(snapshot('malkar','repeat',false).echo);up();A(press());A(!snapshot('malkar','fresh',true).echo);up();
 setup();get('dash').handlers.pointerdown({pointerId:17,preventDefault(){}});A.equal(snapshot('pointer','first').dash,1);get('dash').handlers.pointerup({pointerId:17});
 // Fresh keyboard after intro clicked via real button action is normal.
 setup(0,true);const introClick=fs.readFileSync(path.join(dir,'index.html'),'utf8').match(/<button[^>]*onclick="(skipRunIntroduction\(\))"/)[1];r(introClick);A(press());A.equal(snapshot('intro-click','fresh',true).dash,1);up();
 A.equal(a.storage.get(profileKey),original);A.equal(a.storage.get(settingsKey),settings);
}
for(const v of [[390,844],[844,390]]){if(before)suite(before,v,'before');suite(root,v,'after');global.gc?.();}
if(before){
 const key=s=>[s.view,s.label,s.phase].join('|'),c=new Map(rows.filter(s=>s.variant==='after').map(s=>[key(s),s]));
 for(const old of rows.filter(s=>s.variant==='before')){
  const {variant,...a}=old,{variant:_,...b}=c.get(key(old));
  if(!['intro','pause','rank','blur','pagehide'].includes(old.label)||old.phase==='transition')A.deepEqual(a,b,key(old));
  else {const {dash,cd,burst,inv,...fixed}=a,{dash:_d,cd:_c,burst:_b,inv:_i,...actual}=b;A.deepEqual(fixed,actual,key(old));}
 }
}
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:rows.length,snapshots:rows},null,2));
