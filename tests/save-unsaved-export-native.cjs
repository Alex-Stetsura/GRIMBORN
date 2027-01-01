// Actual gameplay settlement and save-transfer with modeled localStorage
// quota/read errors; no physical iPhone or clipboard/browser claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),key='grimborn_3d_solo_save_v1',bk=key+'_before_import';
const orig=JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}});
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
function make({raw=orig,unreadable=false}={}){
 const code=h.replace('let capture=false;',`let capture=false,failWrite=false,failRead=${unreadable},reloads=0,writes=[];`)
  .replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/,raw===null?'\n':` storage.set(${JSON.stringify(key)},${JSON.stringify(raw)});\n`)
  .replace('function el(id){const classes=new Set();const handlers={};','function el(id){const classes=new Set(),attrs=new Map();const handlers={};')
  .replace('setAttribute(){},getAttribute(){return null}','setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)??null}')
  .replace('getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)',`getItem:k=>{if(failRead&&k===${JSON.stringify(key)})throw Error('SecurityError');return storage.get(k)??null},setItem:(k,v)=>{writes.push(k);if(failWrite&&k===${JSON.stringify(key)})throw Error('QuotaExceededError');storage.set(k,v)},removeItem:k=>{writes.push('remove:'+k);storage.delete(k)}`)
  .replace('ctx.window=ctx;','ctx.location={reload(){reloads++}};ctx.navigator={};ctx.window=ctx;')
  .replace('return {run,get,storage,','return {run,get,storage,writes,reloads:()=>reloads,failWrite:v=>failWrite=v,failRead:v=>failRead=v,');
 return new Function('require','__dirname',code+';return load;')(require,__dirname)(root,[390,844]);
}
const session=a=>JSON.parse(a.run('JSON.stringify(save)')),decode=(a,c)=>JSON.parse(a.run(`JSON.stringify(SaveTransfer.decode(${JSON.stringify(c)}).profile)`));
const paste=(a,c)=>{a.get('transferImport').value=c;return a.run('SaveTransfer.previewInput()');};
function rescue(a){
 const raw=a.storage.get(key),writes=a.writes.length,expected=session(a);
 A(a.run('SaveTransfer.open()'));const code=a.get('transferExport').value;A(code);A.deepEqual(decode(a,code),expected);
 A.equal(a.get('transferExport').getAttribute('aria-label'),'Код несохранённой сессии');
 A(!a.get('transferExportCaution').classList.contains('hidden'));A.match(a.get('transferExportCaution').textContent,/несохранён|не сохранён|не записан/);
 A(a.run('SaveTransfer.copy()'));A.match(a.get('transferNotice').textContent,/несохранённой сессии/);
 A(!paste(a,code));A(!a.run('SaveTransfer.confirm()'));A.equal(a.storage.get(key),raw);A.equal(a.writes.length,writes);A.deepEqual(session(a),expected);
 return code;
}
let a=make();a.run('main();store();start();gold=100;time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9)');const durable=a.storage.get(key);
a.failWrite(true);a.run('completeGuardianVictory();main()');
A(a.run('saveReadState==="ready"&&saveWriteFailed&&save.gold===937&&CampaignProgress.isCleared(0)&&save.campaign.victories[0]===1'));
A.equal(a.storage.get(key),durable);A(!JSON.parse(durable).campaign.cleared[0]);A.match(a.get('saveWarningText').textContent,/код несохранённой сессии/);
const earned=session(a),code=rescue(a);A.deepEqual(decode(a,code),earned);A.equal(earned.customField,123);
// Explicit confirmed restore on a distinct healthy device/runtime. A preview
// alone never writes; restored progress has exactly one victory and payout.
let dest=make({raw:null});dest.run('main();SaveTransfer.open()');const writes=dest.writes.length,destRaw=dest.storage.get(key);A(dest.run('save.gold===0'));A(paste(dest,code));A.equal(dest.writes.length,writes);A.equal(dest.storage.get(key),destRaw);
A.match(dest.get('transferNotice').textContent,/Замена целиком/);A(dest.run('SaveTransfer.confirm()'));A.equal(dest.reloads(),1);A(dest.storage.has(bk));A.deepEqual(JSON.parse(dest.storage.get(key)),earned);
let restored=make({raw:dest.storage.get(key)});A.deepEqual(session(restored),earned);A(restored.run('CampaignProgress.isCleared(0)&&save.campaign.victories[0]===1&&save.gold===937'));
A.equal(a.storage.get(key),durable);A(a.run('saveWriteFailed'));dest=restored=null;global.gc?.();
// Retry on the original device still writes exactly once and keeps the same
// reward; reopening the code now has the ordinary saved label again.
a.failWrite(false);const retries=a.writes.length;A(a.run('retryProfileSave()'));A.equal(a.writes.length,retries+1);A.deepEqual(JSON.parse(a.storage.get(key)),earned);A(!a.run('saveWriteFailed'));
A(a.run('SaveTransfer.open()'));A.equal(a.get('transferExport').value,code);A(a.get('transferExportCaution').classList.contains('hidden'));A(a.run('SaveTransfer.copy()'));A.match(a.get('transferNotice').textContent,/^Выделен код\. Скопируй/);
a=null;global.gc?.();
// Read failure after a valid load: rescue still available, then a different
// tab becomes the actual winner. The distinct session must never overwrite it.
let late=make();late.run('main();store();start();gold=100;time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9)');const previous=late.storage.get(key);
late.failRead(true);late.run('completeGuardianVictory();main()');A(late.run('saveReadState==="ready"&&saveWriteFailed&&CampaignProgress.isCleared(0)'));A.equal(late.storage.get(key),previous);
const lateCode=rescue(late);late.failRead(false);
const winner=JSON.stringify({...JSON.parse(previous),gold:654,bestiary:true});late.storage.set(key,winner);late.events.storage({key});
A(late.run('saveReadState==="stale"'));A.equal(rescue(late),lateCode);A.match(late.get('transferExportCaution').textContent,/другой вкладке/);A.equal(late.storage.get(key),winner);
late=null;global.gc?.();
// Unreadable/invalid initial records are not a known loaded profile. Even
// if temporary defaults exist, never advertise a rescue of that profile.
for(const opts of [{unreadable:true},{raw:'{broken'}]){
 let invalid=make(opts);invalid.run('main()');const original=invalid.storage.get(key),n=invalid.writes.length;
 A.throws(()=>invalid.run('SaveTransfer.exportCode()'),/готовности/);A(invalid.run('SaveTransfer.open()'));A.equal(invalid.get('transferExport').value,'');A(!invalid.run('SaveTransfer.copy()'));A.equal(invalid.storage.get(key),original);A.equal(invalid.writes.length,n);
 invalid=null;global.gc?.();
}
console.log('PASS actual one Guardian payout/seal under persistent quota and late read denial, explicit unsaved recovery code, zero write/overwrite on export, confirmed healthy-device restore, retry parity, stale winner preserved, unreadable/malformed initial refused');
