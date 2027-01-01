// A real profile shared by independent loaded game runtimes, with browser
// storage events dispatched separately so delayed notification is covered.
// This models localStorage/event ordering; it makes no physical iPhone claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),key='grimborn_3d_solo_save_v1';
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('storage=new Map()','storage=sharedStorage')
 .replace(/ storage\.set\('grimborn_3d_solo_save_v1'[^\n]*\n/,' if(!storage.has("'+key+'")) $&')
 .replace('ctx.window=ctx;','let reloads=0;ctx.location={reload(){reloads++}};ctx.window=ctx;')
 .replace('return {run,get,storage,','return {run,get,storage,reloads:()=>reloads,');
const load=(store,dir=root)=>new Function('require','__dirname','sharedStorage',h+';return load;')(require,__dirname,store)(dir,[390,844]);
const visible=t=>!t.get('saveWarning').classList.contains('hidden');
const nativePurchase=t=>t.run('main();shop();purchaseItem("bestiary");main()');
const signal=(t,k=key)=>t.events.storage?.({key:k});
// Delayed storage-event case: foreground tab buys the item; old tab receives
// visibilitychange first (e.g. backgrounding). This is an ordinary store()
// from input.js, not a fixture calling localStorage for the second tab.
{
 const store=new Map(),a=load(store),b=load(store);nativePurchase(a);const current=store.get(key);
 A(JSON.parse(current).bestiary&&JSON.parse(current).gold<777);
 b.run('main()');b.run('document.hidden=true');b.events.visibilitychange({});
 const actual=JSON.parse(store.get(key));
 A(actual.bestiary,`stale background tab erased foreground purchase (expected gold ${JSON.parse(current).gold}, actual ${actual.gold}, bestiary=${actual.bestiary})`);A.equal(store.get(key),current);
 A.equal(b.run('saveReadState'),'stale');A(visible(b));A.match(b.get('saveWarningText').textContent,/другой вкладке/i);A.match(b.get('saveWarningText').textContent,/Перезагрузка отбросит несохранённый прогресс/);A.match(b.get('saveRetry').textContent,/сбросить сессию/);
 A(!b.run('store()'));A.equal(store.get(key),current);
 A(b.run('retryProfileSave()'));A.equal(b.reloads(),1);A.equal(store.get(key),current);
 const fresh=load(store);A(fresh.run('save.bestiary'));A(!visible(fresh));
 console.log('PASS delayed event: real purchase survives stale tab visibilitychange/store, conflict and explicit reload');
}
// Immediate notification protects in-memory earned progress from competing
// persistence, while letting the player copy the distinct session forever.
{
 const store=new Map(),a=load(store),b=load(store);b.run('main();start();gold=100;time=1800;nextBoss=1800');
 nativePurchase(a);const current=store.get(key);signal(b,'grimborn_3d_solo_settings_v1');A.equal(b.run('saveReadState'),'ready');
 signal(b);A.equal(b.run('saveReadState'),'stale');A(visible(b));
 b.run('spawnFinalGuardian();fixtureFinalHit(boss,1e9);completeGuardianVictory();main()');A(b.run('CampaignProgress.isCleared(0)'));A.equal(store.get(key),current);
 const code=b.run('SaveTransfer.exportCode()');const decoded=b.run(`SaveTransfer.decode(${JSON.stringify(code)}).profile`);A(decoded.campaign.cleared[0]);A(decoded.gold>777);
 b.run('SaveTransfer.open()');A.match(b.get('transferNotice').textContent,/другая вкладка|другой вкладке/i);A.equal(b.get('transferExport').value,code);A(b.run('SaveTransfer.copy()'));A.match(b.get('transferNotice').textContent,/несохранённой сессии/);
 b.get('transferImport').value=code;A(!b.run('SaveTransfer.previewInput()'));A(!b.run('SaveTransfer.confirm()'));A.equal(store.get(key),current);
 A(b.run('retryProfileSave()'));A.equal(b.reloads(),1);A.equal(store.get(key),current);
 console.log('PASS notification before real guardian victory: earned conflict copy exportable, no automatic merge/overwrite/import');
}
// A stale purchase is denied even before a storage event. A normal sequential
// save and equivalent/irrelevant storage signals do not falsely conflict.
{
 const store=new Map(),a=load(store),idle=load(store);a.run('main();store()');signal(idle);A.equal(idle.run('saveReadState'),'ready');A(!visible(idle));A(idle.run('store()'));a.run('save.gold+=23;store()');signal(a);A.equal(a.run('saveReadState'),'ready');A(!visible(a));
 const b=load(store);nativePurchase(a);const current=store.get(key),before=b.run('JSON.stringify(save)');
 b.run('main();shop();purchaseItem("purse")');A.equal(b.run('JSON.stringify(save)'),before);A.equal(store.get(key),current);A.equal(b.run('saveReadState'),'stale');
 const newer=load(store);newer.run('main();store()');A(!visible(newer));A(JSON.parse(store.get(key)).bestiary);
 console.log('PASS competing purchase rollback; normal sequential write and equivalent storage event unaffected');
}
// A stale tab must not silently resurrect storage that another tab cleared.
{
 const store=new Map(),a=load(store);store.delete(key);signal(a,null);A.equal(a.run('saveReadState'),'stale');A(!a.run('store()'));A(!store.has(key));
 console.log('PASS external storage clear protected from stale resurrection');
}
// Failed reload of a corrupted external profile must not lock away the
// player's recoverable session snapshot or overwrite the corrupt raw value.
{
 const store=new Map(),a=load(store);a.run('main();save.gold+=23');store.set(key,'{broken');signal(a);A.equal(a.run('saveReadState'),'stale');A(!a.run('retryProfileSave()'));A.equal(a.reloads(),0);A.equal(a.run('saveReadState'),'stale');A.equal(store.get(key),'{broken');
 const code=a.run('SaveTransfer.exportCode()');A.equal(a.run(`SaveTransfer.decode(${JSON.stringify(code)}).profile.gold`),800);
 console.log('PASS failed reload of corrupt external profile preserves distinct in-memory export');
}
