// Actual loaded source and game actions; browser Space/Enter default-action
// dispatch modeled explicitly. No physical keyboard/IPhone/Safari claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const snapshots=[];
const profileKey='grimborn_3d_solo_save_v1',settingsKey='grimborn_3d_solo_settings_v1';
function suite(dir,view,variant){
 const a=load(dir,view),r=a.run,get=a.get;
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 r(`var keyProof={dash:0,ultimate:0,portal:0};GameEvents.on('player:dash',()=>keyProof.dash++);GameEvents.on('player:ultimate',()=>keyProof.ultimate++);GameEvents.on('portal:entered',()=>keyProof.portal++);`);
 r('if(!save.awards.includes(9))save.awards.push(9);store()'); // fixture already earned the Nightmare-time achievement
 const original=a.storage.get(profileKey),settings=a.storage.get(settingsKey);
 function setup(id,action,anchored){
  a.resetSeed();r(`main();hero=${id};map=0;level=0;start();spawnCD=nextBoss=9999;encounterPlan=null;p.need=1e9;p.cool=1e9;enemies=[];release();`);
  A(r('state==="play"'));A.equal(r('hero'),id);
  if(action==='portalEnter')r('level=2;time=1500;update(.01)');
  if(anchored)r('p.dx=1;p.dy=0;dash();for(let i=0;i<8;i++)updatePlayer(.035)');
  if(action==='ultimate')r('p.ultimateReady=true;p.ultimateCharge=100;refreshHeroUltimateUI()');
  if(action==='portalEnter')r('p.x=portal.x;p.y=portal.y;update(.01)');
  if(action==='sideQuestInteract')r('p.x=sideQuest.x;p.y=sideQuest.y;sideQuestUpdate(.01)');
  A.equal(r('!!Malkar.echo()'),anchored);
  r('Object.assign(keyProof,{dash:0,ultimate:0,portal:0})');
  A(!get(action).classList.contains('hidden'),'test fixture must expose real action');
 }
 function snapshot(){return JSON.parse(r('JSON.stringify({state,hero,dash:keyProof.dash,ult:keyProof.ultimate,portal:keyProof.portal,portalMode,quest:sideQuest?.phase,echo:!!Malkar.echo(),profileGold:save.gold,player:{hp:p.hp,max:p.max,lv:p.lv,xp:p.xp,damage:p.damage,range:p.range,gold}})'));}
 function nativeClick(action){
  // These two buttons' real handlers are inline on the entry HTML; the
  // VM fixture deliberately does not implement native HTML event parsing.
  if(action==='portalEnter'||action==='sideQuestInteract'){
   const src=html.match(new RegExp(`<button id="${action}"[^>]*onclick="([^"]+)"`))[1];return r(src);
  }return get(action).onclick({detail:0});
 }
 function action(id,target,code,anchored=false){
  setup(id,target,anchored);const initial=snapshot();
  const event={target:get(target),code,preventDefault(){this.prevented=true;}};
  if(target==='dash'&&get(target).handlers.keydown)get(target).handlers.keydown(event);
  a.events.keydown(event);a.events.keyup(event);
  // Actual native button activation is permitted only with unprevented
  // keyboard default. Space activates on release, Enter on press; neither
  // generates pointerdown. The HTML/registered onclick is the real action.
  const native=!event.prevented&&target!=='body';if(native)nativeClick(target);
  const s=snapshot();A.deepEqual(s.player,initial.player,'input may not modify progression/HP/stats');
  const row={view:view.join('x'),variant,target,code,anchored,prevented:!!event.prevented,native,...s};snapshots.push(row);return row;
 }
 const targetActions=['ultimate','pause','portalEnter','sideQuestInteract'];
 for(const actor of [0,7])for(const target of (actor===7?targetActions.slice(0,2):targetActions))for(const code of ['Space','Enter']){
  const anchored=actor===7;
  const s=action(actor,target,code,anchored),corrected=variant==='after'||code==='Enter';
  if(corrected){
   A(s.native);A(!s.prevented);A.equal(s.dash,0);A.equal(s.echo,anchored);
   if(target==='ultimate'){A.equal(s.ult,1);A.equal(s.state,'play');}
   if(target==='pause')A.equal(s.state,'pause');
   if(target==='portalEnter')A(s.portalMode&&s.portal===1&&s.state==='play');
   if(target==='sideQuestInteract')A(s.state==='sideQuest'&&s.quest==='offer');
  }else{
   A(s.prevented&&!s.native);A.equal(s.state,'play');A.equal(s.dash,anchored?0:1);A.equal(s.echo,false);A.equal(s.ult,0);A.equal(s.portal,0);A.equal(s.portalMode,false);A.equal(s.quest,'waiting');
  }
 }
 for(const actor of [0,7])for(const target of ['dash','body']){
  const s=action(actor,target,'Space',actor===7);A(s.prevented&&!s.native);A.equal(s.state,'play');A.equal(s.echo,false);A.equal(s.dash,actor===7?0:1);
 }
 // Ordinary pointer and click pathways still work with the same focus.
 for(const target of ['dash','ultimate','pause','sideQuestInteract','portalEnter']){
  setup(0,target,false);const e={pointerId:17,preventDefault(){this.prevented=true;}};
  if(get(target).handlers.pointerdown)get(target).handlers.pointerdown(e);else nativeClick(target);
  const s=snapshot();snapshots.push({view:view.join('x'),variant,target,code:'pointer',anchored:false,...s});
  if(target==='dash')A.equal(s.dash,1);
  if(target==='ultimate')A.equal(s.ult,1);
  if(target==='pause')A.equal(s.state,'pause');
  if(target==='sideQuestInteract')A.equal(s.state,'sideQuest');
  if(target==='portalEnter')A.equal(s.portal,1);
 }
 A.equal(a.storage.get(profileKey),original);A.equal(a.storage.get(settingsKey),settings);
}
for(const view of [[390,844],[844,390]]){
 if(before)suite(before,view,'before');suite(root,view,'after');global.gc?.();
}
if(before){const key=x=>[x.view,x.hero,x.target,x.code,x.anchored].join('|');const normal=snapshots.filter(s=>s.variant==='before'&&!(s.code==='Space'&&['ultimate','pause','portalEnter','sideQuestInteract'].includes(s.target)));const candidates=new Map(snapshots.filter(s=>s.variant==='after').map(s=>[key(s),s]));for(const row of normal){const {variant,...v}=row;const {variant:_,...w}=candidates.get(key(row));A.deepEqual(w,v,'Exact unaffected action '+key(row));}A.equal(normal.length,30);}
console.log(JSON.stringify({rows:snapshots.length,paired:!!before,physicalIPhone:false,snapshots},null,2));
