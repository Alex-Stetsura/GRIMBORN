/* Native actual GRIMBORN entry scripts, deterministic DOM and injected storage
   faults. Not physical iPhone/Safari or a browser-rendered screenshot. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const key='grimborn_3d_solo_settings_v1',profileKey='grimborn_3d_solo_save_v1',controlsKey='grimborn_3d_solo_controls_v1',noticeId='settingsWriteWarning';
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const initial=JSON.stringify({music:false,fps:true,graphics:'high',renderResolution:'auto',musicVolume:.28,customPreference:42});
function make(dir,view,settings=initial){
 // The stock DOM fixture stores HTML strings rather than parsing nodes. Only
 // model the new notice's creation/removal/class lifecycle from actual markup.
 const baseGet="function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}";
 A(h.includes(baseGet));
 let raw=h.replace(baseGet,`function get(id){
  if(id===${JSON.stringify(noticeId)})return elements.get(id)||null;
  if(!elements.has(id)){
   const e=el(id);elements.set(id,e);
   if(id==='panel'){
    let html='';Object.defineProperty(e,'innerHTML',{get(){return html},set(v){html=v;const m=String(v).match(/<div id="settingsWriteWarning" class="([^"]+)"/);elements.delete('settingsWriteWarning');if(m){const warning=el('settingsWriteWarning');for(const c of m[1].split(/\\s+/))warning.classList.add(c);elements.set('settingsWriteWarning',warning);}}});
   }
  }return elements.get(id);
 }`);
 const storageLine="storage.set('grimborn_3d_solo_settings_v1',JSON.stringify({music:false,fps:true}));";A(raw.includes(storageLine));
 raw=raw.replace(storageLine,`storage.set(${JSON.stringify(key)},${JSON.stringify(settings)});storage.set(${JSON.stringify(controlsKey)},JSON.stringify({version:1,mode:'fixed',hand:'right',controls:{joystick:{x:.22,y:.82,size:110},dash:{x:.78,y:.86,size:74},ultimate:{x:.60,y:.69,size:76},pause:{x:.83,y:.17,size:48}}}));let settingsFault=null,settingsWrites=0;`);
 const storage="localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}";A(raw.includes(storage));
 raw=raw.replace(storage,`localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(k===${JSON.stringify(key)}){settingsWrites++;if(settingsFault==='drop')return;if(settingsFault){const e=new Error(settingsFault);e.name=settingsFault;throw e;}}storage.set(k,v)}}`)
 .replace('return {run,get,storage,','return {settingsFault:v=>settingsFault=v,settingsWrites:()=>settingsWrites,run,get,storage,');
 return new Function('require','__dirname',raw+';return load;')(require,__dirname)(dir,view);
}
const state=a=>JSON.parse(a.run('JSON.stringify({state,hero,map,level,time,p,mx,my,stick,keys,save,settings:gameSettings,layout:MobileControls.getConfig(),canvas:{w:canvas.width,h:canvas.height}})'));
const profile=a=>[a.storage.get(profileKey),a.storage.get(controlsKey)];
const visible=a=>{const el=a.get(noticeId);return !!el&&!el.classList.contains('hidden')};
const plainMarkup=a=>a.get('panel').innerHTML.replace(/(?:\n )?<div id="settingsWriteWarning"[^>]*>.*?<\/div>/s,'');
const pairs=[];
// A real UI retry uses its exact inline onclick. The baseline has no button;
// invoking its ordinary writer merely provides a comparison of persistence.
function retry(a,isBefore){const button=a.get('panel').innerHTML.match(/<button class="full" onclick="(saveGameSettings\(\))">ПОВТОРИТЬ СОХРАНЕНИЕ НАСТРОЕК<\/button>/);if(isBefore)A(!button);else A(button);return a.run(isBefore?'saveGameSettings()':button[1]);}
function snapshot(a,label,variant,view){pairs.push({label,variant,viewport:view,settings:JSON.parse(a.run('JSON.stringify(gameSettings)')),saved:a.storage.get(key),notice:visible(a),panelWithoutNoticeSha256:crypto.createHash('sha256').update(plainMarkup(a)).digest('hex'),writes:a.settingsWrites(),state:a.run('state'),scroll:a.get('panel').scrollTop});}
for(const view of [[390,844],[844,390]]){
 // Each scenario gets exact identical initial settings/storage and actual menu.
 for(const fault of ['QuotaExceededError','SecurityError','drop']){
  const apps=before?[{a:make(before,view),old:true},{a:make(root,view),old:false}]:[{a:make(root,view),old:false}];
  for(const {a,old} of apps){const r=a.run,panel=a.get('panel'),originalProfile=profile(a),originalSettings=a.storage.get(key),v=old?'before':'after';
   r('main();openSettings()');A.equal(visible(a),false);A.equal(r('state'),'menu');
   // First write: actual graphics settings button; immediate session change
   // remains, old bytes survive, scroll retention still applies.
   a.settingsFault(fault);panel.scrollTop=196;r('changeGraphics("medium")');A.equal(r('gameSettings.graphics'),'medium');A.equal(a.storage.get(key),originalSettings);A.equal(panel.scrollTop,196);A.equal(visible(a),!old);A.deepEqual(profile(a),originalProfile);
   snapshot(a,`${fault}:menu graphics`,v,view);
   if(!old){A.match(panel.innerHTML,/Изменения действуют в этой сессии, но могут пропасть/);A.equal(r('settingsWriteFailed'),true);}
   // Existing range slider applies without re-render: currently attached
   // notice must be visible and future retry must include the latest value.
   r('changeMusicVolume(.55)');A.equal(r('gameSettings.musicVolume'),.55);A.equal(a.storage.get(key),originalSettings);A.equal(visible(a),!old);A.equal(panel.scrollTop,196);snapshot(a,`${fault}:slider`,v,view);
   r('main();openSettings()');A.equal(visible(a),!old);A.equal(panel.scrollTop,0);A.equal(a.storage.get(key),originalSettings);
   // Failed retry remains warning; then successful retry writes exact entire
   // current settings object, no progress/control writes and no state change.
   const prior=state(a);panel.scrollTop=72;const failed=retry(a,old);if(!old)A.equal(failed,false);A.deepEqual(state(a),prior);A.equal(panel.scrollTop,72);A.equal(a.storage.get(key),originalSettings);A.equal(visible(a),!old);snapshot(a,`${fault}:failed retry`,v,view);
   a.settingsFault(null);const ok=retry(a,old);if(!old)A.equal(ok,true);A.equal(visible(a),false);A.deepEqual(state(a),prior);A.equal(panel.scrollTop,72);A.equal(a.storage.get(key),r('JSON.stringify(gameSettings)'));A.deepEqual(profile(a),originalProfile);snapshot(a,`${fault}:saved retry`,v,view);
   // The actual new runtime reads back the recovered values, retaining unknown
   // historical preference exactly as the previous code did.
   const reload=make(old?before:root,view,a.storage.get(key));A.deepEqual(JSON.parse(reload.run('JSON.stringify(gameSettings)')),JSON.parse(r('JSON.stringify(gameSettings)')));
   if(global.gc)global.gc();
  }
  if(before){A.deepEqual(state(apps[0].a),state(apps[1].a));A.deepEqual(profile(apps[0].a),profile(apps[1].a));A.equal(apps[0].a.run('Math.random()'),apps[1].a.run('Math.random()'));}
 }
 // New separate pause scenario: actual ordinary run, pause settings and
 // both slider-only failure (initially hidden) and normal save/retry states.
 const apps=before?[{a:make(before,view),old:true},{a:make(root,view),old:false}]:[{a:make(root,view),old:false}];
 for(const {a,old} of apps){const r=a.run,panel=a.get('panel'),v=old?'before':'after';
  r('main();openSettings()');const controls=profile(a);const oldHtml=plainMarkup(a);A.match(oldHtml,/mobileMainSettings/);
  a.settingsFault('QuotaExceededError');r('changeMusicVolume(.65)');A.equal(visible(a),!old);A.equal(r('gameSettings.musicVolume'),.65);A.equal(a.storage.get(key),initial);snapshot(a,'slider-only failure',v,view);
  a.settingsFault(null);r('toggleSetting("lighting")');A.equal(visible(a),false);A.equal(a.storage.get(key),r('JSON.stringify(gameSettings)'));snapshot(a,'new change retries pending settings',v,view);
  r('main();start();if(state==="intro")skipRunIntroduction();spawnCD=nextBoss=9999;encounterPlan=null;update(.035);pause();pauseTab("settings")');A.equal(r('state'),'pause');A.equal(visible(a),false);
  const beforeRun=state(a),profileInRun=profile(a),persist=a.storage.get(key);panel.scrollTop=120;a.settingsFault('SecurityError');r('pauseGraphics("low")');A.equal(r('gameSettings.graphics'),'low');A.equal(panel.scrollTop,120);A.equal(a.storage.get(key),persist);A.equal(visible(a),!old);snapshot(a,'pause graphics failure',v,view);
  r('pauseSetting("sfx")');A.equal(a.storage.get(key),persist);A.equal(visible(a),!old);A.equal(panel.scrollTop,120);snapshot(a,'pause sfx failure',v,view);
  r('pauseTab("game");pauseTab("settings")');A.equal(visible(a),!old);A.equal(panel.scrollTop,0);const spent=state(a);a.settingsFault(null);retry(a,old);A.equal(visible(a),false);A.deepEqual(state(a),spent);A.deepEqual(profile(a),profileInRun);A.equal(a.storage.get(key),r('JSON.stringify(gameSettings)'));snapshot(a,'pause retry saved',v,view);
  A.deepEqual(state(a).p,beforeRun.p);A.equal(state(a).time,beforeRun.time);A.deepEqual(state(a).layout,beforeRun.layout);A.equal(state(a).state,'pause');
  // Native pause resume and fixed joystick actual pointer path still apply.
  r('resume()');const cfg=r('MobileControls.apply()'),j=cfg.l.joystick,x=j.x+cfg.b.left,y=j.y+cfg.b.top;
  const ev=(X,Y)=>({pointerId:17,clientX:X,clientY:Y,cancelable:true,preventDefault(){}});
  a.get('game').handlers.pointerdown(ev(x,y));a.get('game').handlers.pointermove(ev(x+30,y));A(r('stick.id===17&&mx>.1'));const priorX=r('p.x');r('update(.035)');A(r('p.x')>priorX);a.get('game').handlers.pointerup(ev(x+30,y));A(r('stick===null&&mx===0'));A.deepEqual(profile(a),profileInRun);A.equal(a.storage.get(key),r('JSON.stringify(gameSettings)'));
  snapshot(a,'resumed native movement',v,view);
 }
 if(before){A.deepEqual(state(apps[0].a),state(apps[1].a));A.deepEqual(profile(apps[0].a),profile(apps[1].a));A.equal(apps[0].a.run('Math.random()'),apps[1].a.run('Math.random()'));}
 if(global.gc)global.gc();
}
if(before){const olds=pairs.filter(r=>r.variant==='before'),news=pairs.filter(r=>r.variant==='after');A.equal(olds.length,news.length);for(let i=0;i<olds.length;i++){const {notice:n1,variant:v1,...a}=olds[i],{notice:n2,variant:v2,...b}=news[i];A.deepEqual(a,b);A(!n1);}}
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:pairs.length,records:pairs},null,2));
