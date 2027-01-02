/* Native actual index / editor entry, deterministic DOM/layout + storage fault
   injection. No real-device or browser-rendered screenshot claim.
   Usage after merge: node tests/mobile-controls-storage-failure.cjs
   Frozen comparison: --root <exact baseline> --source <candidate mobile-controls.js> --compare */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const args=process.argv.slice(2),readArg=id=>args.includes(id)?args[args.indexOf(id)+1]:null;
const root=path.resolve(readArg('--root')||path.join(__dirname,'..')),source=readArg('--source'),compare=args.includes('--compare');
const controlKey='grimborn_3d_solo_controls_v1',profileKey='grimborn_3d_solo_save_v1';
const base=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const initial={version:1,mode:'floating',hand:'right',controls:{joystick:{x:.24,y:.82,size:110},dash:{x:.8,y:.89,size:72},ultimate:{x:.58,y:.73,size:80},pause:{x:.83,y:.17,size:48}}};
function make(view,file,stored=JSON.stringify(initial)){
 const injected=`
 const controlKey=${JSON.stringify(controlKey)},controlIds=['joystick','dash','ultimate','pause'];
 let editor=null,fault=null,attempts=0,writes=0,focus=null;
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
 .replace('setItem:(k,v)=>storage.set(k,v)', 'setItem:(k,v)=>{if(k===controlKey){attempts++;if(fault){const e=Error(fault);e.name=fault;throw e;}writes++;}storage.set(k,v)}')
 .replace("run(src?fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);",`run(src?fs.readFileSync(src[1].split('?')[0]==='src/mobile-controls.js'&&${JSON.stringify(file||null)}?${JSON.stringify(file||null)}:path.join(dir,src[1].split('?')[0]),'utf8'):match[2]);`)
 .replace('return {run,get,storage,events,frames,resetSeed()', 'return {run,get,storage,events,frames,editor:()=>editor,setFault(v){fault=v},counts:()=>({attempts,writes}),from(id){const e=get(id);e.focus=()=>{focus=id;doc.activeElement=e;};e.focus();},focus:()=>focus,resetSeed()');
 return new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'))(root,view);
}
function act(a,id){const el=a.editor().querySelector('#'+id);A(el&&typeof el.onclick==='function',id);return el.onclick();}
function choice(a,key,val){const el=a.editor().choices.find(e=>e.dataset[key]===val);A(el&&typeof el.onclick==='function',key+'='+val);el.onclick();}
const cfg=a=>JSON.parse(a.run('JSON.stringify(MobileControls.getConfig())'));
const applied=a=>JSON.stringify(['dash','ultimate','pause','mobileStick'].map(id=>a.get(id).style));
const snap=a=>a.run('JSON.stringify({save,state,time,p})');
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
for(const view of [[390,844],[844,390]])for(const entry of ['menu','pause']){
 let expected;
 if(compare){
  const b=make(view,null);enter(b,entry);const id=open(b,entry);edit(b);const old=b.storage.get(controlKey),pre=snap(b),oldCfg=cfg(b),live=applied(b);
  b.setFault('QuotaExceededError');act(b,'mcSave');A(!b.editor()&&!b.run('MobileControls.active()'),'baseline silently closes');A.notDeepEqual(cfg(b),oldCfg);A.notEqual(applied(b),live);A.equal(b.storage.get(controlKey),old);A.equal(snap(b),pre);A.deepEqual(b.counts(),{attempts:1,writes:0});A.equal(b.focus(),id);
  const reboot=make(view,null,old);A.deepEqual(cfg(reboot),oldCfg);
  // Ordinary baseline success from the same existing layout and edit.
  const good=make(view,null);enter(good,entry);open(good,entry);edit(good);act(good,'mcSave');expected=cfg(good);A.deepEqual(expected,cfg(b));A.equal(good.storage.get(controlKey),JSON.stringify(expected));A.deepEqual(good.counts(),{attempts:1,writes:1});
  rows.push({view,entry,kind:'baseline',closed:true,appliedDespiteFailure:true,rawPreserved:true,reloadRestoresOld:true});
 }
 const a=make(view,source);enter(a,entry);const id=open(a,entry);edit(a);let old=a.storage.get(controlKey),pre=snap(a),oldCfg=cfg(a),live=applied(a);
 for(const fault of ['QuotaExceededError','SecurityError']){
  a.setFault(fault);A.equal(act(a,'mcSave'),false);A(a.editor()&&a.run('MobileControls.active()'));A.deepEqual(cfg(a),oldCfg);A.equal(applied(a),live);A.equal(a.storage.get(controlKey),old);A.equal(snap(a),pre);A.equal(a.editor().querySelector('#mcSize').value,98);A(a.editor().innerHTML.includes('role="alert"'));const err=a.editor().querySelector('#mcSaveError');A(!err.classList.contains('hidden'));A.match(err.textContent,/Не удалось сохранить управление/);
  rows.push({view,entry,kind:fault,editorRetained:true,draftRetained:true,appliedUnchanged:true,rawPreserved:true,progressUnchanged:true,visibleAlert:true});
 }
 a.setFault(null);A.equal(act(a,'mcSave'),true);A(!a.editor()&&!a.run('MobileControls.active()'));const desired=cfg(a);if(expected)A.deepEqual(desired,expected);A.equal(a.storage.get(controlKey),JSON.stringify(desired));A.notEqual(applied(a),live);A.equal(snap(a),pre);A.deepEqual(a.counts(),{attempts:3,writes:1});A.equal(a.focus(),id);
 const reboot=make(view,source,a.storage.get(controlKey));A.deepEqual(cfg(reboot),desired);
 rows.push({view,entry,kind:'retry',oneWrite:true,baselineSuccessExact:!!expected,reloadExact:true,closed:true,focusRestored:true});
 open(a,entry);edit(a,false,90);old=a.storage.get(controlKey);pre=snap(a);live=applied(a);a.setFault('QuotaExceededError');A.equal(act(a,'mcSave'),false);A.equal(act(a,'mcCancel'),true);A.deepEqual(cfg(a),desired);A.equal(applied(a),live);A.equal(a.storage.get(controlKey),old);A.equal(snap(a),pre);A.deepEqual(a.counts(),{attempts:4,writes:1});A.equal(a.focus(),id);
 open(a,entry);A(a.editor().querySelector('#mcSaveError').classList.contains('hidden'));A.equal(act(a,'mcCancel'),true);A.deepEqual(a.counts(),{attempts:4,writes:1});
 rows.push({view,entry,kind:'cancel',closed:true,rawPreserved:true,appliedUnchanged:true,progressUnchanged:true,noWrite:true,freshAlertHidden:true});
}
console.log(JSON.stringify({status:'PASS',source:source?'isolated override':'installed',physicalIPhone:false,rows},null,2));
