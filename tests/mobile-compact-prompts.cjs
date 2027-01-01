// Actual MobileControls/placePrompts with modeled CSS geometry. The compact
// action retains the full engine text and accessible name, not a new mechanic.
// This is not a physical iPhone / Safari test.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const raw=fs.readFileSync(path.join(__dirname,'mobile-layout-stability.cjs'),'utf8').split('const overlap=')[0].replace("root=path.resolve(__dirname,'..');","root=rootOverride;");
const make=new Function('require','__dirname','rootOverride',raw+';return harness;')(require,__dirname,root);
const compact='mobile-compact-prompt',icon='mobile-compact-icon',key='grimborn_3d_solo_controls_v1',ids=['sideQuestInteract','portalEnter'];
const overlap=(a,b,pad=7.999)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;
const primary=a=>JSON.stringify(['dash','ultimate','pause','mobileStick'].map(id=>a.get(id).style));
function attrs(el){const v=new Map();el.getAttribute=k=>v.get(k)??null;el.setAttribute=(k,val)=>v.set(k,String(val));el.removeAttribute=k=>v.delete(k);return v;}
let cases=0,compactCases=0,normal=0;
for(const fixed of [true,false])for(const left of [true,false])for(const reverse of [false,true]){
 const cfg=make(390,844).run(`MobileControls.defaults(${left})`);cfg.mode=fixed?'fixed':'floating';for(const q of Object.values(cfg.controls)){q.x=q.y=.5;q.size=1000;}
 const vv={offsetLeft:0,offsetTop:0,width:390,height:844},a=make(390,844,[47,0,34,0],cfg,vv),saved=a.storage.get(key);
 const origLabel={sideQuestInteract:'ЗАЖЕЧЬ ПОГРЕБАЛЬНЫЙ ОГОНЬ · E',portalEnter:'ВОЙТИ В ПОРТАЛ · ×2 ЗОЛОТА'};
 const prior={};for(const id of ids){const el=a.get(id);attrs(el);el.setAttribute('aria-label','baseline '+id);el.setAttribute('title','title '+id);prior[id]=[el.getAttribute('aria-label'),el.getAttribute('title')];}
 const order=reverse?ids.slice().reverse():ids;for(const id of order)a.toggle(id,true,origLabel[id]);
 for(const id of ids)A(!a.get(id).classList.contains(compact),'normal viewport never uses compact');
 const normalStyles=JSON.stringify(ids.map(id=>a.get(id).style)),normalPrimary=primary(a);normal++;
 Object.assign(vv,{offsetLeft:45,offsetTop:200,width:300,height:220});a.viewportHandlers.resize();const current=a.run('MobileControls.apply()'),b=current.b;
 const primaryBeforePrompts=primary(a),compactIds=ids.filter(id=>a.get(id).classList.contains(compact));
 A(compactIds.length>0,`cramped visible area needs a compact prompt; portal/quest must not remain outside the viewport`);
 for(const id of ids){const el=a.get(id),r=el.getBoundingClientRect();A(r.left>=b.left+6.99&&r.top>=b.top+6.99&&r.right<=b.left+b.width-6.99&&r.bottom<=b.top+b.height-6.99,JSON.stringify({id,b,r}));A(r.width>=44&&r.height>=44);A.equal(el.textContent,origLabel[id]);for(const other of ['dash','ultimate','pause',...(fixed?['mobileStick']:[]),...ids.filter(x=>x!==id)])A(!overlap(r,a.get(other).getBoundingClientRect()),JSON.stringify({id,other}));}
 for(const id of compactIds){const el=a.get(id);A.equal(el.getAttribute('aria-label'),origLabel[id]);A.equal(el.getAttribute('title'),origLabel[id]);}
 const changed=compactIds[0],updated=origLabel[changed]+' · ТЕСТ';a.toggle(changed,true,updated);A.equal(a.get(changed).textContent,updated);A.equal(a.get(changed).getAttribute('aria-label'),updated);A.equal(primary(a),primaryBeforePrompts,'prompt state must not move primary controls');A.equal(a.storage.get(key),saved);
 // Restore full viewport and original content: natural text, styles and prior
 // accessibility metadata must be restored, with no persisted layout edits.
 a.toggle(changed,true,origLabel[changed]);Object.assign(vv,{offsetLeft:0,offsetTop:0,width:390,height:844});a.viewportHandlers.resize();
 for(const id of ids){const el=a.get(id);A(!el.classList.contains(compact)&&!el.classList.contains(icon));A.deepEqual([el.getAttribute('aria-label'),el.getAttribute('title')],prior[id]);}
 A.equal(JSON.stringify(ids.map(id=>a.get(id).style)),normalStyles);A.equal(primary(a),normalPrimary);A.equal(a.storage.get(key),saved);compactCases+=compactIds.length;cases++;
}
// If a portal already occupies the only full-width slot, a newly arriving
// ordinary interaction receives the compact label instead. Its original
// text and activation contract are unchanged.
{
 const cfg=make(390,844).run('MobileControls.defaults()');cfg.mode='fixed';for(const q of Object.values(cfg.controls)){q.x=q.y=.5;q.size=1000;}
 const vv={offsetLeft:45,offsetTop:200,width:300,height:220},a=make(390,844,[47,0,34,0],cfg,vv);for(const id of ids)attrs(a.get(id));
 a.toggle('portalEnter',true,'ВОЙТИ В ПОРТАЛ · ×2 ЗОЛОТА');const already=JSON.stringify(a.get('portalEnter').getBoundingClientRect());
 a.toggle('sideQuestInteract',true,'ЗАЖЕЧЬ ПОГРЕБАЛЬНЫЙ ОГОНЬ · E');const quest=a.get('sideQuestInteract');A(quest.classList.contains(compact));A.equal(quest.getAttribute('aria-label'),quest.textContent);A.equal(JSON.stringify(a.get('portalEnter').getBoundingClientRect()),already);
 a.toggle('sideQuestInteract',false);A(!quest.classList.contains(compact));A.equal(quest.getAttribute('aria-label'),null);A.equal(quest.getAttribute('title'),null);compactCases++;
}
// At an extreme 181x181 fixed layout no separate min-44 target fits around
// the existing hitboxes. Do not invent a compact action over a primary control
// or hide either actual action. A separate pause-menu fallback is future UX.
{
 const cfg=make(390,844).run('MobileControls.defaults()');cfg.mode='fixed';for(const q of Object.values(cfg.controls)){q.x=q.y=.5;q.size=1000;}
 const vv={offsetLeft:100,offsetTop:200,width:181,height:181},a=make(390,844,[47,0,34,0],cfg,vv),before=primary(a);for(const id of ids){const el=a.get(id);attrs(el);a.toggle(id,true,'ACTION');A(!el.classList.contains(compact));A(!el.classList.contains('hidden'));A.equal(el.getAttribute('aria-label'),null);}A.equal(primary(a),before);
}
const css=fs.readFileSync(path.join(root,'src/mobile-controls.css'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');A.match(css,/\.mobile-compact-prompt[^}]*height:44px/);A.match(html,/<button id="portalEnter"[^>]*onclick="enterPortal\(\)"/);A.match(html,/<button id="sideQuestInteract"[^>]*onclick="sideQuestInteraction\(\)"/);
console.log({cases,compactCases,normalExactRestored:normal,physicalIPhone:false});
