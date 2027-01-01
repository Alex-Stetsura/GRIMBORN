// Actual save-transfer module, modeled storage failure and DOM. Explicit
// export copy only; no physical phone or clipboard/browser claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'src/save-transfer.js'),'utf8');
const els={},writes=[],reads=[],clipboard=[];let deniedRead=false,foreign=false;
const get=id=>els[id]||=( {id,value:'',textContent:'',disabled:false,attrs:{},classes:new Set(),classList:{add(k){this.owner.classes.add(k)},remove(k){this.owner.classes.delete(k)},contains(k){return this.owner.classes.has(k)}},setAttribute(k,v){this.attrs[k]=v},focus(){},select(){},setSelectionRange(){}});
const $=id=>{const el=get(id);el.classList.owner=el;return el};
const profile={gold:812,damage:0,health:0,speed:0,kills:12,best:60,awards:[],forest:false,customField:123};
const ctx=vm.createContext({SAVE_KEY:'grimborn_3d_solo_save_v1',state:'menu',save:profile,saveReadState:'ready',saveWriteFailed:true,$,panel(){},toast(){},
 profileStorageCurrent(){reads.push(1);if(foreign){ctx.saveReadState='stale';ctx.saveWriteFailed=true;return false;}if(deniedRead){ctx.saveWriteFailed=true;return false;}return true;},
 localStorage:{getItem(){return null},setItem(...a){writes.push(a)},removeItem(...a){writes.push(a)}},navigator:{}});
vm.runInContext(source,ctx);const r=s=>vm.runInContext(s,ctx);
async function test(){
 const code=r('SaveTransfer.exportCode()');A.deepEqual(JSON.parse(r(`JSON.stringify(SaveTransfer.decode(${JSON.stringify(code)}).profile)`)),profile);
 A(r('SaveTransfer.open()'));A.equal($('transferExport').value,code);A.equal($('transferExport').attrs['aria-label'],'Код несохранённой сессии');
 A(!$('transferExportCaution').classList.contains('hidden'));A.match($('transferExportCaution').textContent,/ещё не записан на устройстве/);A.match($('transferNotice').textContent,/сама запись на устройстве не исправлена/);
 A(r('SaveTransfer.copy()'));A.match($('transferNotice').textContent,/несохранённой сессии/);
 ctx.navigator={clipboard:{writeText(v){clipboard.push(v);return Promise.resolve()}}};
 A(r('SaveTransfer.copy()'));await new Promise(setImmediate);A.equal(clipboard.at(-1),code);A.match($('transferNotice').textContent,/несохранённой сессии скопирован/);
 ctx.navigator.clipboard.writeText=()=>Promise.reject(Error('Denied'));A(r('SaveTransfer.copy()'));await new Promise(setImmediate);A.match($('transferNotice').textContent,/несохранённой сессии.*вручную/);
 ctx.navigator.clipboard.writeText=()=>{throw Error('Denied')};A(r('SaveTransfer.copy()'));A.match($('transferNotice').textContent,/несохранённой сессии.*вручную/);
 ctx.navigator.clipboard.writeText=v=>{clipboard.push(v);return Promise.resolve()};
 $('transferImport').value=code;A(!r('SaveTransfer.previewInput()'));A(!r('SaveTransfer.confirm()'));
 // A previously generated unsaved code remains clearly labelled even if
 // storage recovers before the user copies this exact snapshot.
 ctx.saveWriteFailed=false;A(r('SaveTransfer.copy()'));await new Promise(setImmediate);A.match($('transferNotice').textContent,/несохранённой сессии скопирован/);
 // An ordinary newly opened saved export retains normal copy wording.
 A(r('SaveTransfer.open()'));A($('transferExportCaution').classList.contains('hidden'));A.equal($('transferExport').attrs['aria-label'],'Код текущего сохранения');A(r('SaveTransfer.copy()'));await new Promise(setImmediate);A.equal($('transferNotice').textContent,'Код скопирован.');
 // A read failure after a successfully loaded profile permits only a rescue
 // code; stale winner has the original caution path.
 deniedRead=true;A(r('SaveTransfer.open()'));A(ctx.saveWriteFailed);A.match($('transferExportCaution').textContent,/ещё не записан/);
 deniedRead=false;foreign=true;A(r('SaveTransfer.open()'));A.equal(ctx.saveReadState,'stale');A.match($('transferExportCaution').textContent,/другой вкладке/);
 foreign=false;
 // Initial unreadable/malformed and import pending profiles never expose a
 // temporary default session or a stale textarea left from prior opening.
 for(const state of ['unreadable','malformed','importPending']){
  ctx.saveReadState=state;A.throws(()=>r('SaveTransfer.exportCode()'),/готовности/);A(r('SaveTransfer.open()'));A.equal($('transferExport').value,'');A($('transferExportCaution').classList.contains('hidden'));A(!r('SaveTransfer.copy()'));
 }
 ctx.saveReadState='ready';ctx.saveWriteFailed=true;ctx.state='play';A.throws(()=>r('SaveTransfer.exportCode()'),/меню/);A(!r('SaveTransfer.open()'));
 A.equal(writes.length,0);A.equal(profile.gold,812);
 console.log('PASS valid unsaved rescue code and distinct pinned copy label/manual+clipboard; healthy normal wording; late read failure/stale; initial unreadable/malformed/importPending blocked; no writes/import/active-run export');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
