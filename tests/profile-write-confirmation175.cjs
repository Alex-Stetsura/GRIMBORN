/* Actual solo index/menu/purchase and settlement, modeled localStorage
 * adapters. Optional exact TEST.174 old checkout for differential proof.
 * No physical iPhone, simultaneous browser or atomic cross-tab CAS claim. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]),key='grimborn_3d_solo_save_v1';
const base=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('storage=new Map()','storage=sharedStorage')
 .replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/,' if(!storage.has("'+key+'")) $&')
 .replace('let capture=false;','let capture=false,fault=null,issued=false,hook=null,writes=[],reads=0,reloads=0;')
 .replace('function el(id){const classes=new Set();const handlers={};','function el(id){const classes=new Set(),attrs=new Map();const handlers={};')
 .replace('setAttribute(){},getAttribute(){return null}','setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)??null}')
 .replace('getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)',`getItem:k=>{if(k===${JSON.stringify(key)}){reads++;if(fault==='deny-read'||issued&&['readback-denied','drop-unknown'].includes(fault))throw Error('SecurityError');}return storage.get(k)??null},setItem:(k,v)=>{if(k===${JSON.stringify(key)}){writes.push(v);issued=true;if(hook&&hook(k,v,storage))return;if(fault==='quota')throw Error('QuotaExceededError');if(['drop','drop-unknown'].includes(fault))return;if(fault==='clear'){storage.delete(k);return;}if(fault==='corrupt'){storage.set(k,'{broken');return;}}storage.set(k,v)},removeItem:k=>storage.delete(k)`)
 .replace('ctx.window=ctx;','ctx.location={reload(){reloads++}};ctx.navigator={};ctx.window=ctx;')
 .replace('return {run,get,storage,','return {run,get,storage,writes,countReads:()=>reads,reloads:()=>reloads,setFault:v=>{fault=v;issued=false;},hook:f=>hook=f,');
function load(dir,view,shared=new Map()){return new Function('require','__dirname','sharedStorage',base+';return load;')(require,path.join(dir,'tests'),shared)(dir,view);}
const session=a=>JSON.parse(a.run('JSON.stringify(save)')),P=(a)=>JSON.parse(a.storage.get(key)),visible=a=>!a.get('saveWarning').classList.contains('hidden'),state=a=>a.run('saveReadState');
const sha=v=>v==null?null:crypto.createHash('sha256').update(typeof v==='string'?v:JSON.stringify(v)).digest('hex');
function menuAction(a,action){
 const html=a.get('panel').innerHTML;
 const m=[...html.matchAll(/<button\b[^>]*onclick="([^"]+)"[^>]*>/g)].find(v=>v[1]===action&&!v[0].includes('disabled'));
 A(m,'real enabled button: '+action);return a.run(m[1]);
}
function openShop(a){
 // Start from the actual opening and dashboard buttons.
 menuAction(a,'enterOpening()');A.equal(a.run('state'),'menu');menuAction(a,'shop()');
}
function purchase(a,id){menuAction(a,"purchaseItem('"+id+"')");}
function saveButton(a){A(a.run('retryProfileSave()'));} // real static button handler defined in index
const rows=[];
function remember(label,a,extra={}){rows.push({label,readState:state(a),warn:visible(a),gold:session(a).gold,bestiary:session(a).bestiary,purse:session(a).purse,saved:sha(a.storage.get(key)),memory:sha(session(a)),writes:a.writes.length,...extra});}
function rescue(a,expected,raw,count){
 a.run('main()');A(a.run('SaveTransfer.open()'));const code=a.get('transferExport').value;A(code);A.equal(a.get('transferExport').getAttribute('aria-label'),'Код несохранённой сессии');
 A(!a.get('transferExportCaution').classList.contains('hidden'));A.match(a.get('transferExportCaution').textContent,/несохранён|не сохранён|не записан/);
 A.deepEqual(JSON.parse(a.run(`JSON.stringify(SaveTransfer.decode(${JSON.stringify(code)}).profile)`)),expected);
 A.equal(a.storage.get(key),raw);A.equal(a.writes.length,count);
 a.get('transferImport').value=code;A(!a.run('SaveTransfer.previewInput()'));A(!a.run('SaveTransfer.confirm()'));
 A.equal(a.storage.get(key),raw);A.equal(a.writes.length,count);
 return code;
}
function reset(){global.gc?.();}
function purchases(dir,view,old){
 // Known drop: old UI reports acquisition although no bytes changed.
 let a=load(dir,view);openShop(a);A(a.run('store()'));const prior=a.storage.get(key),mem=session(a),n=a.writes.length;
 a.setFault('drop');purchase(a,'bestiary');
 A.equal(a.storage.get(key),prior);A.equal(a.writes.length,n+1);
 if(old){A(session(a).bestiary&&!visible(a));A.match(a.get('toast').textContent,/ПРИОБРЕТЕНО/);A.equal(state(a),'ready');}
 else{A.deepEqual(session(a),mem);A(visible(a));A.match(a.get('toast').textContent,/ПОКУПКА НЕ СОХРАНЕНА/);A.equal(state(a),'ready');}
 remember('drop-purchase',a,{view,old});
 if(!old){a.setFault(null);saveButton(a);A.deepEqual(P(a),mem);A(!visible(a));purchase(a,'bestiary');A(P(a).bestiary&&P(a).gold===677);A.deepEqual(P(a),session(a));A.equal(a.writes.length,n+3);}
 a=null;reset();
 // Actual independently loaded shop buyer wins a write after the other
 // buyer's storage check, before that buyer's readback. No synthetic winner
 // balances: both call real purchaseItem() via their own menu markup.
 const shared=new Map();a=load(dir,view,shared);openShop(a);A(a.run('store()'));let b=load(dir,view,shared);openShop(b);
 const aBefore=session(a),bBefore=session(b),writes=a.writes.length;let winner=null,called=false;
 b.hook((k,v,s)=>{if(called)return false;called=true;
  a.hook((ak,av,as)=>{as.set(ak,av);as.set(k,v);return true;});
  purchase(a,'purse');winner=s.get(k);return true;
 });
 purchase(b,'bestiary');A(called&&session(b).bestiary&&session(b).gold===677);A.equal(shared.get(key),winner);A.equal(P(b).gold,677);A.equal(P(b).purse,0);
 if(old){A(session(a).purse===1);A.match(a.get('toast').textContent,/ПРИОБРЕТЕНО/);A(!visible(a));}
 else{A.deepEqual(session(a),aBefore);A.equal(state(a),'stale');A(visible(a));A.match(a.get('toast').textContent,/НЕ ПОДТВЕРЖДЕНА/);A(!a.run('store()'));A.equal(a.writes.length,writes+1);rescue(a,aBefore,winner,writes+1);saveButton(a);A.equal(a.reloads(),1);}
 remember('superseded-real-second-purchase',a,{view,old,winner:sha(winner),winnerGold:P(b).gold});
 a=b=null;reset();
 // Unknown post-write readback both without and with durable purchase.
 for(const fault of ['readback-denied','drop-unknown']){
  a=load(dir,view);openShop(a);A(a.run('store()'));const prior=a.storage.get(key),mem=session(a),n=a.writes.length;
  a.setFault(fault);purchase(a,'bestiary');const actual=a.storage.get(key),hasPurchase=fault==='readback-denied';
  A.equal(P(a).bestiary,hasPurchase);A.equal(P(a).gold,hasPurchase?677:777);A.equal(a.writes.length,n+1);
  if(old){A(session(a).bestiary);A(!visible(a));A.match(a.get('toast').textContent,/ПРИОБРЕТЕНО/);}
  else{
   A.deepEqual(session(a),mem);A.equal(state(a),'unconfirmed');A(visible(a));A.match(a.get('toast').textContent,/ПОКУПКА НЕ ПОДТВЕРЖДЕНА/);A.match(a.get('saveWarningText').textContent,/могло сохраниться/);
   A(!a.run('retryProfileSave()'));A.equal(a.reloads(),0);A.equal(state(a),'unconfirmed');
   rescue(a,mem,actual,n+1);A.match(a.get('transferExportCaution').textContent,/без этой покупки/);
   a.setFault(null);A(!a.run('store()'));a.run('shop()');purchase(a,'purse');A.deepEqual(session(a),mem);A.equal(a.writes.length,n+1);A.equal(a.storage.get(key),actual);saveButton(a);A.equal(a.reloads(),1);
   const reload=load(dir,view,a.storage);A.equal(session(reload).bestiary,hasPurchase);A.equal(session(reload).gold,hasPurchase?677:777);
  }
  remember(fault+'-purchase',a,{view,old,hasPurchase});a=null;reset();
 }
 // Healthy and pre-write exceptions remain exact (no extra write).
 for(const fault of [null,'quota','deny-read']){
  a=load(dir,view);openShop(a);A(a.run('store()'));const prior=a.storage.get(key),mem=session(a),n=a.writes.length;
  a.setFault(fault);purchase(a,'bestiary');
  if(fault){A.deepEqual(session(a),mem);A.equal(a.storage.get(key),prior);A(visible(a));A.match(a.get('toast').textContent,/ПОКУПКА НЕ СОХРАНЕНА/);A.equal(a.writes.length,n+(fault==='quota'?1:0));}
  else {A.deepEqual(P(a),session(a));A.equal(session(a).gold,677);A(!visible(a));A.equal(a.writes.length,n+1);}
  remember((fault||'healthy')+'-control',a,{view,old});
  a=null;reset();
 }
}
function settlement(dir,view,old){
 for(const fault of ['drop','readback-denied','drop-unknown']){
  let a=load(dir,view);menuAction(a,'enterOpening()');A(a.run('store()'));
  // Existing mandatory Forest guardian objective fixture; accepted hit and
  // real victory settlement, not direct wallet/victory edits. Controlled
  // time and initial run gold are shared by all cases.
  a.run('start();gold=100;time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9)');
  const prior=a.storage.get(key);A(!P(a).campaign.cleared[0]);a.setFault(fault);
  a.run('completeGuardianVictory()');const earned=session(a),raw=a.storage.get(key),after=a.writes.length;
  A.equal(earned.gold,937);A(earned.campaign.cleared[0]);A.equal(earned.campaign.victories[0],1);A.match(a.get('panel').innerHTML,/ПОБЕДА/);
  if(fault!=='readback-denied')A.equal(raw,prior);else A.equal(P(a).gold,937);
  if(old&&fault==='drop'){} // old later preflight may surface stale after first false confirmation
  if(!old){A(visible(a));A.equal(state(a),'ready');A(a.run('saveWriteFailed'));}
  a.run('completeGuardianVictory();finish(true)');A.deepEqual(session(a),earned);A.equal(a.writes.length,after);
  remember(fault+'-victory',a,{view,old,actualGold:P(a).gold,victories:P(a).campaign.victories[0]});
  if(!old){rescue(a,earned,raw,after);a.setFault(null);saveButton(a);A(!visible(a));A.equal(a.writes.length,after+1);A.deepEqual(P(a),earned);A(a.run('retryProfileSave()'));A.equal(a.writes.length,after+1);
   const fresh=load(dir,view,a.storage);A(fresh.run('save.gold===937&&save.campaign.cleared[0]&&save.campaign.victories[0]===1'));}
  a=null;reset();
 }
}
function pendingChain(dir,view,old){
 // First ambiguous ordinary write occurs before the victory payout (e.g.
 // a relic/bestiary write). Later progress in memory differs from the exact
 // attempted raw. A purchase preflight during read denial must not convert
 // this earlier ordinary uncertainty into an ambiguous purchase.
 for(const mode of ['storage-event-then-retry','purchase-without-event']){
  let a=load(dir,view);menuAction(a,'enterOpening()');A(a.run('store()'));
  a.run('start();gold=100;time=1800;nextBoss=1800;spawnFinalGuardian()');
  const prior=a.storage.get(key),n0=a.writes.length;
  a.setFault('readback-denied');a.run('fixtureFinalHit(boss,1e9)');
  const attempted=a.storage.get(key);A.notEqual(attempted,prior);A.equal(a.writes.length,n0+1);A.equal(P(a).gold,777);A(!P(a).campaign.cleared[0]);
  a.run('completeGuardianVictory();main()');const earned=session(a),n=a.writes.length;
  A.equal(earned.gold,937);A(earned.campaign.cleared[0]);A.notDeepEqual(earned,JSON.parse(attempted));A.equal(a.storage.get(key),attempted);A(visible(a));
  a.run('shop()');purchase(a,'purse');A.deepEqual(session(a),earned);A.equal(a.writes.length,n);A.equal(state(a),'ready');A.match(a.get('toast').textContent,/ПОКУПКА НЕ СОХРАНЕНА/);A.equal(a.storage.get(key),attempted);
  a.setFault(null);
  if(mode==='storage-event-then-retry'){
   // An ordinary source-identical storage notification confirms only the
   // source, not the newer in-memory settlement. Warning remains until retry.
   a.events.storage({key:'grimborn_3d_solo_settings_v1'});A.equal(state(a),'ready');A(visible(a));A.equal(a.storage.get(key),attempted);
   a.events.storage({key});A.equal(state(a),'ready');A(visible(a));A.equal(a.writes.length,n);A.equal(a.storage.get(key),attempted);
   saveButton(a);A.deepEqual(P(a),earned);A.equal(a.writes.length,n+1);
  }
  purchase(a,'purse');const final=session(a);A.equal(final.purse,earned.purse+1);A.equal(final.gold,817);A.equal(final.campaign.victories[0],1);A.deepEqual(P(a),final);
  A.equal(a.writes.length,n+(mode==='storage-event-then-retry'?2:1));A(!visible(a));
  a.events.storage({key});A.equal(state(a),'ready');A(!visible(a));A.deepEqual(P(a),final);
  remember('ordinary-unknown-chain-'+mode,a,{view,old,attempted:sha(attempted),earned:sha(earned)});
  a=null;reset();
 }
}
function externalWin(view){
 let a=load(root,view);menuAction(a,'enterOpening()');A(a.run('store()'));a.run('start();gold=100;time=1800;nextBoss=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9)');a.setFault('readback-denied');
 a.run('completeGuardianVictory()');const earned=session(a),n=a.writes.length;A(visible(a));A.equal(state(a),'ready');
 // A legit second loaded session buys an item after the ambiguous write.
 let b=load(root,view,a.storage);openShop(b);purchase(b,'bestiary');const winner=b.storage.get(key);A(P(b).bestiary);A(P(b).gold===837);
 a.setFault(null);A(!a.run('retryProfileSave()'));A.equal(state(a),'stale');A.equal(a.writes.length,n);A.equal(a.storage.get(key),winner);
 rescue(a,earned,winner,n);remember('earned-unknown-external-winner',a,{view,old:false,winnerGold:P(b).gold,winner:sha(winner)});a=b=null;reset();
 // Nonmatching readback may be an external clear or malformed value.
 for(const fault of ['clear','corrupt']){
  a=load(root,view);openShop(a);A(a.run('store()'));const mem=session(a),n=a.writes.length;
  a.setFault(fault);purchase(a,'bestiary');A.deepEqual(session(a),mem);A.equal(state(a),'stale');A(visible(a));A.match(a.get('toast').textContent,/НЕ ПОДТВЕРЖДЕНА/);
  const observed=fault==='clear'?undefined:'{broken';A.equal(a.storage.get(key),observed);a.setFault(null);A(!a.run('store()'));A.equal(a.storage.get(key),observed);A.equal(a.writes.length,n+1);
  rescue(a,mem,observed,n+1);if(fault==='corrupt'){A(!a.run('retryProfileSave()'));A.equal(a.reloads(),0);A.equal(state(a),'stale');}
  else {saveButton(a);A.equal(a.reloads(),1);}
  rows.push({label:fault+'-post-write',view,old:false,readState:state(a),noOverwrite:a.storage.get(key)===observed});
  a=null;reset();
 }
 // Unknown purchase may have been stored, then another session makes a
 // legitimate additional purchase. Loading/copying the rolled-back memory
 // cannot overwrite that winner; even storage notifications do not unlock it.
 a=load(root,view);openShop(a);A(a.run('store()'));const mem=session(a);a.setFault('readback-denied');purchase(a,'bestiary');A.equal(state(a),'unconfirmed');A(P(a).bestiary);
 const n2=a.writes.length;let other=load(root,view,a.storage);openShop(other);purchase(other,'purse');const both=other.storage.get(key);
 A(P(other).bestiary&&P(other).purse===1&&P(other).gold===557);
 a.setFault(null);a.events.storage({key});A.equal(state(a),'unconfirmed');A(!a.run('store()'));A.deepEqual(session(a),mem);A.equal(a.storage.get(key),both);A.equal(a.writes.length,n2);
 rescue(a,mem,both,n2);saveButton(a);A.equal(a.reloads(),1);A.equal(a.storage.get(key),both);
 remember('unknown-purchase-later-winner',a,{view,old:false,winnerGold:P(other).gold,winner:sha(both)});
 a=other=null;reset();
}
for(const view of [[390,844],[844,390]]){
 if(before){purchases(before,view,true);settlement(before,view,true);pendingChain(before,view,true);}
 purchases(root,view,false);settlement(root,view,false);pendingChain(root,view,false);externalWin(view);
}
if(before)for(const labels of ['healthy-control','quota-control','deny-read-control','ordinary-unknown-chain-storage-event-then-retry','ordinary-unknown-chain-purchase-without-event']){
 const a=rows.filter(r=>r.label===labels&&r.old).map(({old,...r})=>r),b=rows.filter(r=>r.label===labels&&!r.old).map(({old,...r})=>r);A.deepEqual(a,b,'exact healthy and exception parity '+labels);
}
console.log(JSON.stringify({physicalIPhone:false,atomicCAS:false,paired:!!before,rows:rows.length,result:rows},null,2));
