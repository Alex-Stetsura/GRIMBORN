const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const rows=[],profileKey='grimborn_3d_solo_save_v1',settingsKey='grimborn_3d_solo_settings_v1';
function suite(dir,view,variant){
 const a=load(dir,view),r=a.run,get=a.get;
 r('store()');
 const original=a.storage.get(profileKey),settings=a.storage.get(settingsKey);
 function setup(cinematic=false){
  a.resetSeed();r(`main();hero=0;map=0;level=0;start({cinematic:${cinematic}});spawnCD=nextBoss=9999;encounterPlan=null;p.cool=1e9;enemies=[];release();`);
  A.equal(r('state'),cinematic?'intro':'play');
 }
 function down(code='KeyD',repeat=false,target='body'){
  const event={target:get(target),code,repeat,preventDefault(){this.prevented=true;}};a.events.keydown(event);return !!event.prevented;
 }
 function up(code='KeyD'){a.events.keyup({target:get('body'),code});}
 function point(){return JSON.parse(r('JSON.stringify({x:p.x,y:p.y})'))}
 function snapshot(label,phase,prevented,from){
  const to=point();const s=JSON.parse(r('JSON.stringify({state,time,kills,gold,player:{hp:p.hp,max:p.max,lv:p.lv,xp:p.xp,damage:p.damage,range:p.range,dash:p.dash,burst:p.burst,inv:p.inv},save,mx,my,rngProbe:Math.random()})'));
  const saveDigest=crypto.createHash('sha256').update(JSON.stringify(s.save)).digest('hex');delete s.save;
  rows.push({view:view.join('x'),variant,label,phase,prevented,from,to,...s,saveDigest});return Math.hypot(to.x-from.x,to.y-from.y);
 }
 for(const label of ['pause-press','pause-repeat','upgrade-press','upgrade-repeat','intro-repeat','blur-repeat','pagehide-repeat','keyup-repeat']){
  setup(label==='intro-repeat');
  if(label==='pause-press'){r('pause()');down();r('resume()');}
  if(label==='pause-repeat'){down();r('pause()');r('resume()');down('KeyD',true);}
  if(label==='upgrade-press'){r('p.xp=p.need;update(.035)');A.equal(r('state'),'upgrade');down();r('selectSkill(0)');}
  if(label==='upgrade-repeat'){down();r('p.xp=p.need;update(.035)');A.equal(r('state'),'upgrade');r('selectSkill(0)');down('KeyD',true);}
  if(label==='intro-repeat'){down();r('skipRunIntroduction()');down('KeyD',true);}
  if(label==='blur-repeat'){down();a.events.blur({});down('KeyD',true);}
  if(label==='pagehide-repeat'){down();a.events.pagehide({persisted:true});a.events.pageshow({persisted:true});r('resume()');down('KeyD',true);}
  if(label==='keyup-repeat'){down();up();down('KeyD',true);}
  const from=point();r('updatePlayer(.035)');const distance=snapshot(label,'stale',undefined,from);
  if(variant==='before')A(distance>0,label+' must move baseline');else A.equal(distance,0,label+' no stale movement');
  up();const fresh=point();down();r('updatePlayer(.035)');A(snapshot(label,'fresh',undefined,fresh)>0,label+' new fresh press');up();
 }
 // Normal live-play repeat, simultaneous directions and touch ownership preserved.
 setup();let from=point();down();r('updatePlayer(.035)');A(snapshot('ordinary','first',false,from)>0);
 from=point();down('KeyD',true);r('updatePlayer(.035)');A(snapshot('ordinary','repeat',false,from)>0);
 from=point();down('ArrowDown');r('updatePlayer(.035)');A(snapshot('ordinary','two-keys',false,from)>0);up();up('ArrowDown');
 from=point();r('updatePlayer(.035)');A.equal(snapshot('ordinary','keyup',false,from),0);
 setup();const canvas=get('game');canvas.handlers.pointerdown({clientX:100,clientY:100,pointerId:17});canvas.handlers.pointermove({clientX:170,clientY:100,pointerId:17});from=point();r('updatePlayer(.035)');A(snapshot('touch','move',undefined,from)>0);canvas.handlers.pointerup({pointerId:17});
 from=point();r('updatePlayer(.035)');A.equal(snapshot('touch','release',undefined,from),0);
 // Menu arrow is not prevented; it remains available for browser scrolling.
 setup();r('pause()');A.equal(down('ArrowDown'),false);up('ArrowDown');r('resume()');
 A.equal(a.storage.get(profileKey),original);A.equal(a.storage.get(settingsKey),settings);
}
for(const v of [[390,844],[844,390]]){if(before)suite(before,v,'before');suite(root,v,'after');global.gc?.();}
if(before){
 const key=s=>[s.view,s.label,s.phase].join('|'),c=new Map(rows.filter(s=>s.variant==='after').map(s=>[key(s),s]));
 for(const old of rows.filter(s=>s.variant==='before')){
  const {variant,...a}=old,{variant:_,...b}=c.get(key(old));
  if(['ordinary','touch'].includes(old.label))A.deepEqual(a,b,key(old));
  else {const {from,to,...fixed}=a,{from:_from,to:_to,...actual}=b;A.deepEqual(fixed,actual,key(old));}
 }
}
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:rows.length,snapshots:rows},null,2));
