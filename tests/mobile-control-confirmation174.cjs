/* Native actual index / editor entry; deterministic DOM + storage adapters.
   No physical iPhone or browser screenshot.
   Usage: node tests/mobile-control-confirmation174.cjs [exact baseline root] */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const digest=v=>crypto.createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const controlKey='grimborn_3d_solo_controls_v1',profileKey='grimborn_3d_solo_save_v1';
const base=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const initial={version:1,mode:'floating',hand:'right',controls:{joystick:{x:.24,y:.82,size:110},dash:{x:.8,y:.89,size:72},ultimate:{x:.58,y:.73,size:80},pause:{x:.83,y:.17,size:48}}};
function make(dir,view,stored=JSON.stringify(initial)){
 const injected=`
 const controlKey=${JSON.stringify(controlKey)},controlIds=['joystick','dash','ultimate','pause'];
 let editor=null,fault=null,attempts=0,writes=0,focus=null,reads=0,writeIssued=false;
 const alternate=${JSON.stringify(JSON.stringify({...initial,controls:{...initial.controls,dash:{...initial.controls.dash,size:64}}}))};
 function makeEditor(){
   const ed=el('new-editor');ed.dataset={};const nodes=new Map();
   function node(id,dataset={}){if(!nodes.has(id)){const n=el(id);n.dataset=dataset;n.focus=()=>{focus=n.id;doc.activeElement=n;};nodes.set(id,n);}return nodes.get(id);}
   const frame=node('mcPreview'),targets=controlIds.map(id=>node('target-'+id,{control:id}));
   const choices=[...['left','right'].map(hand=>node('hand-'+hand,{hand})),...['floating','fixed'].map(mode=>node('mode-'+mode,{mode})),...controlIds.map(select=>node('select-'+select,{select}))];
   frame.getBoundingClientRect=()=>({left:10,top:15,width:viewport[0]<viewport[1]?200:400,height:viewport[0]<viewport[1]?400:190});
   frame.querySelectorAll=()=>targets;frame.querySelector=s=>targets.find(n=>s===('[data-control="'+n.dataset.control+'"]'));
   ed.querySelector=s=>{const id=s.slice(1);if(id==='mcSaveError'&&!ed.innerHTML.includes('id="mcSaveError"'))return null;const fresh=!nodes.has(id),n=node(id);if(fresh&&id==='mcSaveError')n.classList.add('hidden');return n;};
   ed.querySelectorAll=s=>choices.filter(e=>s.includes(Object.keys(e.dataset)[0]));
   ed.remove=()=>{editor=null;};ed.choices=choices;return ed;
 }
 `;
 let h=base.replace('let capture=false;','let capture=false;'+injected)
 .replace("createElement:()=>el('new')","createElement:tag=>tag==='section'?makeEditor():el('new')")
 .replace("storage.set('grimborn_3d_solo_settings_v1'",`doc.body.appendChild=e=>{if(e.id==='controlEditor')editor=e;};doc.activeElement=null;storage.set(controlKey,${JSON.stringify(stored)});storage.set('grimborn_3d_solo_settings_v1'`)
 .replace('getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)', `getItem:k=>{if(k===controlKey){reads++;if(fault==='readback-unavailable'&&writeIssued)throw Error('SecurityError');}return storage.get(k)??null;},setItem:(k,v)=>{if(k===controlKey){attempts++;writeIssued=true;if(fault==='drop')return;if(fault==='superseded'){storage.set(k,alternate);writes++;return;}if(fault==='QuotaExceededError'||fault==='SecurityError'){const e=Error(fault);e.name=fault;throw e;}writes++;}storage.set(k,v)}`)
 .replace('return {run,get,storage,events,frames,resetSeed()', 'return {run,get,storage,events,frames,editor:()=>editor,setFault(v){fault=v;writeIssued=false},counts:()=>({attempts,writes,reads}),from(id){const e=get(id);e.focus=()=>{focus=id;doc.activeElement=e;};e.focus();},focus:()=>focus,resetSeed()');
 return new Function('require','__dirname',h+';return load;')(require,path.join(dir,'tests'))(dir,view);
}
function act(a,id){const el=a.editor().querySelector('#'+id);A(el&&typeof el.onclick==='function',id);return el.onclick();}
function choice(a,key,val){const el=a.editor().choices.find(e=>e.dataset[key]===val);A(el&&typeof el.onclick==='function',key+'='+val);el.onclick();}
const cfg=a=>JSON.parse(a.run('JSON.stringify(MobileControls.getConfig())'));
const applied=a=>JSON.stringify(['dash','ultimate','pause','mobileStick'].map(id=>a.get(id).style));
const snap=a=>a.run('JSON.stringify({save,state,time,p,mx,my,stick,keys,settings:gameSettings})');
function menuAction(a,needle){const html=a.get('panel').innerHTML;const match=[...html.matchAll(/<button\b[^>]*onclick="([^"]+)"[^>]*>/g)].find(m=>needle.test(m[0]));A(match,`Missing real menu button ${needle}`);a.run(match[1]);}
function enter(a,entry){
 // Actual opening/menu markup and normal run button handlers. Region loader
 // production readiness is modeled by its already loaded native test assets.
 menuAction(a,/onclick="enterOpening\(\)"/);A.equal(a.run('state'),'menu');
 if(entry==='pause'){
  menuAction(a,/onclick="startStoryRun\(\)"/);if(a.run('state')==='intro')a.run('skipRunIntroduction()');if(a.run('state')==='story')menuAction(a,/onclick="StoryUI.skip\(\)"/);A.equal(a.run('state'),'play');
  a.get('pause').onclick();A.equal(a.run('state'),'pause');menuAction(a,/onclick="pauseTab\('settings'\)"/);
 }else menuAction(a,/onclick="openSettings\(\)"/);
}
function open(a,entry){const id=entry==='pause'?'mobilePauseSettings':'mobileMainSettings';a.from(id);menuAction(a,new RegExp('id="'+id+'"'));A(a.editor()&&a.run('MobileControls.active()'));return id;}
function edit(a,left=true,size=98){choice(a,'hand',left?'left':'right');choice(a,'mode',left?'fixed':'floating');choice(a,'select','dash');a.editor().querySelector('#mcSize').oninput({target:{value:String(size)}});A.equal(String(a.editor().querySelector('#mcSize').value),String(size));}
const rows=[];
const profile=a=>[a.storage.get(profileKey),a.storage.get('grimborn_3d_solo_settings_v1')];
const cases=[['drop',true,98],['superseded',false,68],['readback-unavailable',true,86],['QuotaExceededError',false,92],['SecurityError',true,100],['healthy',false,78]];
function suite(dir,view,entry,old){
 const a=make(dir,view);enter(a,entry);
 for(const [fault,left,size] of cases){
  const id=open(a,entry);edit(a,left,size);
  const prevCfg=cfg(a),prevStyle=applied(a),prevRaw=a.storage.get(controlKey),pre=snap(a),unchanged=profile(a),counts=a.counts();
  if(fault!=='healthy')a.setFault(fault);
  const result=act(a,'mcSave');
  const unconfirmed=['drop','superseded','readback-unavailable'].includes(fault);
  const threw=['QuotaExceededError','SecurityError'].includes(fault);
  const failed=threw||!old&&unconfirmed,stored=a.storage.get(controlKey),counter=a.counts();
  A.equal(result,!failed);A.equal(!!a.editor(),failed);A.equal(a.run('MobileControls.active()'),failed);A.equal(snap(a),pre);A.deepEqual(profile(a),unchanged);A.equal(counter.attempts,counts.attempts+1);
  A.equal(counter.reads-counts.reads,old||threw?0:1);
  if(fault==='drop'||threw)A.equal(stored,prevRaw);
  if(fault==='superseded')A.equal(JSON.parse(stored).controls.dash.size,64);
  if(failed){A.deepEqual(cfg(a),prevCfg);A.equal(applied(a),prevStyle);A.equal(a.editor().querySelector('#mcSize').value,size);const alert=a.editor().querySelector('#mcSaveError');A(!alert.classList.contains('hidden'));A.match(alert.textContent,/Не удалось сохранить управление/);if(unconfirmed)A.match(alert.textContent,/не подтверждена/);}
  else{A.notDeepEqual(cfg(a),prevCfg);A.notEqual(applied(a),prevStyle);A.equal(a.focus(),id);if(!unconfirmed||fault==='readback-unavailable')A.equal(stored,JSON.stringify(cfg(a)));else A.notEqual(stored,JSON.stringify(cfg(a)));}
  const retained=failed?JSON.stringify(cfg(a)):null;
  if(fault!=='healthy'){
   a.setFault(null);
   // Baseline closed on unconfirmed write; reopen it and submit same choice.
   // Before/after compare the exact final result after explicit successful retry.
   if(!failed){open(a,entry);edit(a,left,size);}
   A.equal(act(a,'mcSave'),true);A.equal(a.focus(),id);A(!a.editor());A.equal(a.storage.get(controlKey),JSON.stringify(cfg(a)));A.equal(snap(a),pre);A.deepEqual(profile(a),unchanged);
  }
  if(fault==='drop'||fault==='superseded'||fault==='readback-unavailable'){
   const reloaded=make(dir,view,a.storage.get(controlKey));A.deepEqual(cfg(reloaded),cfg(a));
  }
  rows.push({view,entry,variant:old?'before':'after',fault,closedUnconfirmed:unconfirmed&&!failed,draftRetained:failed,prevRaw,actualRaw:stored,retained,finalRaw:a.storage.get(controlKey),finalCfg:cfg(a),finalState:snap(a),finalStyle:applied(a),profile:unchanged,readbackChecks:counter.reads-counts.reads});
 }
 // Failed dropped write + Cancel: new candidate must retain previous live and
 // saved layout (not claim restored if an unknown storage write actually took).
 const id=open(a,entry);edit(a,true,98);const oldCfg=cfg(a),raw=a.storage.get(controlKey),pre=snap(a),style=applied(a),beforeCount=a.counts();a.setFault('drop');const failed=act(a,'mcSave')===false;
 if(!old){A(failed);A.equal(act(a,'mcCancel'),true);A.deepEqual(cfg(a),oldCfg);A.equal(raw,a.storage.get(controlKey));A.equal(style,applied(a));A.equal(snap(a),pre);A.equal(a.focus(),id);A.equal(a.counts().attempts,beforeCount.attempts+1);}
 else {A(!failed);A.notDeepEqual(cfg(a),oldCfg);A.equal(a.storage.get(controlKey),raw);}
 // Restore exact previous state using an ordinary verified edit (the baseline
 // reopens after its false success). This leaves both routes pair-comparable.
 a.setFault(null);open(a,entry);edit(a,false,78);A.equal(act(a,'mcSave'),true);A.equal(a.storage.get(controlKey),JSON.stringify(cfg(a)));
 // Resume or enter ordinary play and exercise the real configured joystick.
 if(entry==='pause')a.run('resume()');else{a.run('main();startStoryRun();if(state==="intro")skipRunIntroduction();if(state==="story")StoryUI.skip()');}
 A.equal(a.run('state'),'play');const layout=a.run('MobileControls.apply()'),j=layout.l.joystick,x=j.x+layout.b.left,y=j.y+layout.b.top;
 const ev=(X,Y)=>({pointerId:17,clientX:X,clientY:Y,cancelable:true,preventDefault(){}});
 a.get('game').handlers.pointerdown(ev(x,y));a.get('game').handlers.pointermove(ev(x+30,y));A(a.run('stick.id===17&&mx>.1'));const priorX=a.run('p.x');a.run('update(.035)');A(a.run('p.x')>priorX);a.get('game').handlers.pointerup(ev(x+30,y));A(a.run('stick===null&&mx===0'));
 const renderHash=digest(a.capture(()=>a.run('render()')));
 rows.push({view,entry,variant:old?'before':'after',fault:'cancel-and-native-play',closedUnconfirmed:!failed,draftRetained:failed,finalRaw:a.storage.get(controlKey),finalCfg:cfg(a),finalState:snap(a),finalStyle:applied(a),profile:profile(a),renderHash,rng:a.run('Math.random()')});
}
for(const view of [[390,844],[844,390]])for(const entry of ['menu','pause']){
 if(before){suite(before,view,entry,true);global.gc?.();}
 suite(root,view,entry,false);global.gc?.();
}
if(before){const olds=rows.filter(r=>r.variant==='before'),news=rows.filter(r=>r.variant==='after');A.equal(olds.length,news.length);for(let i=0;i<olds.length;i++){
 const o=olds[i],n=news[i];for(const k of ['view','entry','fault','prevRaw','actualRaw','finalRaw','finalCfg','finalState','finalStyle','profile','renderHash','rng'])A.deepEqual(o[k],n[k],`${o.fault} ${k}`);
 if(['drop','superseded','readback-unavailable','cancel-and-native-play'].includes(o.fault)){A(o.closedUnconfirmed);A(!n.closedUnconfirmed);A(n.draftRetained);}else{A.equal(o.closedUnconfirmed,n.closedUnconfirmed);A.equal(o.draftRetained,n.draftRetained);}
}}
const result=rows.map(({prevRaw,actualRaw,retained,finalRaw,finalCfg,finalState,finalStyle,profile,...r})=>({...r,prevRawSHA:prevRaw&&digest(prevRaw),observedRawSHA:actualRaw&&digest(actualRaw),retainedConfigSHA:retained&&digest(retained),finalRawSHA:digest(finalRaw),finalConfigSHA:digest(finalCfg),finalStateSHA:digest(finalState),finalStyleSHA:digest(finalStyle),profileSHA:digest(profile)}));
console.log(JSON.stringify({physicalIPhone:false,paired:!!before,rows:rows.length,result},null,2));
