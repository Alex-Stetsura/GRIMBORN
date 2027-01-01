// Two actual loaded runtimes sharing modeled localStorage. Hooks reproduce
// two interleavings within explicit import; not a claim of browser CAS,
// real simultaneous tabs or physical iPhone/Safari.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]),key='grimborn_3d_solo_save_v1',bk=key+'_before_import';
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('storage=new Map()','storage=sharedStorage')
 .replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/,' if(!storage.has("'+key+'")) $&')
 .replace('let capture=false;','let capture=false,writeHook=null,writes=[],reloads=0;')
 .replace('function el(id){const classes=new Set();const handlers={};','function el(id){const classes=new Set(),attrs=new Map();const handlers={};')
 .replace('setAttribute(){},getAttribute(){return null}','setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)??null}')
 .replace('setItem:(k,v)=>storage.set(k,v)','setItem:(k,v)=>{writes.push(k);if(writeHook&&writeHook(k,v,storage))return;storage.set(k,v)},removeItem:k=>{writes.push("remove:"+k);storage.delete(k)}')
 .replace('ctx.window=ctx;','ctx.location={reload(){reloads++}};ctx.navigator={};ctx.window=ctx;')
 .replace('return {run,get,storage,','return {run,get,storage,writes,reloads:()=>reloads,hook:f=>writeHook=f,');
function load(dir,shared){return new Function('require','__dirname','sharedStorage',raw+';return load;')(require,__dirname,shared)(dir,[390,844]);}
const profile=a=>JSON.parse(a.run('JSON.stringify(save)'));
const envelope=p=>{const payload=JSON.stringify(p);let n=2166136261;for(let i=0;i<payload.length;i++)n=Math.imul(n^payload.charCodeAt(i),16777619)>>>0;return JSON.stringify({format:'GRIMBORN-SOLO-3D',version:1,checksum:n.toString(16).padStart(8,'0'),payload});};
function prepare(dir){
 const shared=new Map(),a=load(dir,shared);a.run('main();store()');const old=shared.get(key),session=profile(a),code=envelope({...session,gold:900});
 const b=load(dir,shared);b.run('main();shop()');a.run('SaveTransfer.open()');a.get('transferImport').value=code;const count=a.writes.length;
 A(a.run('SaveTransfer.previewInput()'));A.equal(a.writes.length,count);A.equal(shared.get(key),old);
 shared.set(bk,'previous backup');return {a,b,shared,old,session,count,code};
}
function assertRescue(t,winner){
 const {a,shared,session}=t,A0=a.writes.length;
 A.equal(shared.get(key),winner);A.equal(a.reloads(),0);A(a.run('state==="menu"&&saveReadState==="stale"&&saveWriteFailed'));
 A.deepEqual(profile(a),session);A.match(a.get('transferNotice').textContent,/Импорт остановлен/);A.match(a.get('saveWarningText').textContent,/другой вкладке/);
 A(!a.get('transferExportCaution').classList.contains('hidden'));A.match(a.get('transferExportCaution').textContent,/другой вкладке/);A.equal(a.get('transferExport').getAttribute('aria-label'),'Код несохранённой сессии');
 const copy=a.run('SaveTransfer.exportCode()');A.deepEqual(JSON.parse(a.run(`JSON.stringify(SaveTransfer.decode(${JSON.stringify(copy)}).profile)`)),session);
 A(a.run('SaveTransfer.copy()'));A.match(a.get('transferNotice').textContent,/несохранённой сессии/);
 a.get('transferImport').value=copy;A(!a.run('SaveTransfer.previewInput()'));A(!a.run('SaveTransfer.confirm()'));A(!a.run('store()'));A.equal(a.writes.length,A0);A.equal(shared.get(key),winner);
}
function pair(dir,after){
 let t=prepare(dir),{a,b,shared,count,old}=t,triggered=false,winner=null,result;
 // First race: the second runtime legally commits its own purchase after
 // import stages the backup, before the importer's profile write.
 a.hook((k,v,s)=>{if(k!==bk||triggered)return false;triggered=true;s.set(k,v);b.run('purchaseItem("bestiary")');winner=s.get(key);return true;});
 result=a.run('SaveTransfer.confirm()');A(triggered&&b.run('save.bestiary&&save.gold===677'));A.equal(JSON.parse(winner).gold,677);
 if(after){A(!result);A.equal(a.writes.slice(count).filter(k=>k===key).length,0);A.equal(shared.get(bk),'previous backup');assertRescue(t,winner);}
 else{A(result);A.equal(JSON.parse(shared.get(key)).gold,900);A.equal(a.reloads(),1);}
 const first={confirmed:result,finalGold:JSON.parse(shared.get(key)).gold,winnerPreserved:shared.get(key)===winner};
 t=a=b=null;global.gc?.();
 // Second race: a competing legitimate purchase has already passed its
 // source check and is about to setItem. The importer writes inside that
 // interleaving; the pending winner commits before import readback.
 t=prepare(dir);({a,b,shared,count,old}=t);triggered=false;winner=null;result=undefined;
 b.hook((k,v,s)=>{if(k!==key||triggered)return false;
  triggered=true;winner=v;
  let importSet=false;a.hook((ak,av,as)=>{if(ak!==key||importSet)return false;importSet=true;as.set(ak,av);as.set(key,winner);return true;});
  result=a.run('SaveTransfer.confirm()');a.hook(null);return true;
 });
 b.run('purchaseItem("bestiary")');A(triggered&&b.run('save.bestiary&&save.gold===677'));A.equal(JSON.parse(winner).gold,677);
 if(after){A(!result);A.equal(a.writes.slice(count).filter(k=>k===key).length,1);A.equal(shared.get(bk),'previous backup');assertRescue(t,winner);}
 else{A(!result);A.equal(shared.get(key),old);A.equal(a.reloads(),0);}
 const second={confirmed:result,finalGold:JSON.parse(shared.get(key)).gold,winnerPreserved:shared.get(key)===winner};
 t=a=b=null;global.gc?.();return {first,second};
}
const current=pair(root,true);const baseline=before?pair(before,false):null;
for(const kind of ['externalBackup','externalClear','invalidBefore','quotaWithWinner','corruptOwnWrite']){
 let t=prepare(root),{a,b,shared,count,old}=t,triggered=false;
 const win=JSON.stringify({...t.session,gold:654,bestiary:true});
 a.hook((k,v,s)=>{
  if(triggered)return false;
  if(kind==='invalidBefore'&&k===bk){triggered=true;s.set(k,v);s.set(key,'{broken');return true;}
  if(k!==key)return false;triggered=true;
  if(kind==='externalBackup'){s.set(k,win);s.set(bk,'newer external backup');return true;}
  if(kind==='externalClear'){s.delete(k);return true;}
  if(kind==='quotaWithWinner'){s.set(k,win);throw Error('QuotaExceededError');}
  if(kind==='corruptOwnWrite'){s.set(k,'corrupt');return true;}
  return false;
 });
 A(!a.run('SaveTransfer.confirm()'));A(triggered);A.equal(a.reloads(),0);
 if(kind==='corruptOwnWrite'){
  A.equal(shared.get(key),old);A.equal(a.run('saveReadState'),'ready');A.equal(shared.get(bk),'previous backup');
 }else{
  const preserved=kind==='externalClear'?undefined:kind==='invalidBefore'?'{broken':win;
  assertRescue(t,preserved);
  if(kind==='externalBackup')A.equal(shared.get(bk),'newer external backup');else A.equal(shared.get(bk),'previous backup');
 }
 t=a=b=null;global.gc?.();
}
console.log(JSON.stringify({baseline,current,externalBackupClearInvalidAndQuotaWinnerPreserved:true,ordinaryCorruptionRollback:true,physicalIPhone:false,atomicCAS:false}));
