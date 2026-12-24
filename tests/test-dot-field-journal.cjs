const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("style:{},handlers,innerHTML:","style:{},dataset:{},handlers,innerHTML:").replace("querySelector(){return null}","querySelector(sel){return get(sel)}");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const J="grimveil_dot_journal_v1",S="grimveil_dot_save_v1",T="grimveil_dot_settings_v1",C="grimveil_dot_controls_v1";
const other={grimveil_test_save_v1:{gold:987654,health:25},grimveil_main_save_v1:{gold:56789},grimveil_test_settings_v1:{music:true,graphics:"low"},grimveil_main_settings_v1:{music:true},grimveil_test_controls_v1:{version:1,mode:"fixed"},grimveil_main_controls_v1:{version:1,mode:"fixed"}};
function open(entry,size,extra={}){return load(root,size,{entry,actualEdition:true,storage:{...other,...extra}});}
function snapshot(r){return JSON.parse(r("JSON.stringify(FieldJournal.snapshot())"));}
function isolation(a){for(const [k,v] of Object.entries(other))assert.equal(a.storage.get(k),JSON.stringify(v),"unrelated edition storage "+k);}
for(const entry of ["index.html","play.html"])for(const size of [[390,844],[844,390]]){
 const a=open(entry,size),r=a.run;
 assert.equal(r("GameEdition.channel"),"TEST DOT");assert(r("GameEdition.qa"));assert.equal(r("GameEdition.saveKey"),S);assert.equal(r("GameEdition.settingsKey"),T);assert.equal(r("MobileControls.KEY"),C);assert.equal(r("save.gold"),100000);
 r("enterOpening();FieldJournal.open()");assert.match(a.get("panel").innerHTML,/ПОЛЕВОЙ ЖУРНАЛ/);assert.match(a.get("panel").innerHTML,/Пока ни одного/);assert.equal(snapshot(r).recent.length,0);
 r("main();gameSettings.music=false;saveGameSettings();MobileControls.open();MobileControls.close(true)");assert(a.storage.has(T)&&a.storage.has(C));
 // Real menu to story+intro, then actual play, one engine kill and early exit.
 r("main();startStoryRun();for(let i=0;i<6&&state!=='play';i++){if(state==='story')StoryUI.skip();if(state==='intro')skipRunIntroduction()}");assert.equal(r("state"),"play");
 assert(!r("finish(true);state==='over'"));assert.equal(snapshot(r).recent.length,0);
 r("p.inv=1e6;p.cool=1e6;update(.05);for(const q of enemies.slice())if(!q.dead)hit(q,1e6,'arrow',{ownerId:'solo'});update(.05);pause();finish(false)");
 assert.equal(r("state"),"over");let d=snapshot(r);assert.equal(d.recent.length,1);assert.equal(d.recent[0].outcome,"exit");assert(d.recent[0].kills>0);const once=JSON.stringify(d);
 r("finish(false);FieldJournal.settle('exit')");assert.equal(JSON.stringify(snapshot(r)),once);
 // Genuine death via engine and actual Guardian completion. Accelerated fixtures
 // set elapsed time, not a balance victory claim.
 r("main();hero=1;map=1;start();time=121;p.hp=1;p.regen=0;p.inv=0;takeDamage(100000);update(.04)");assert.equal(snapshot(r).recent[0].outcome,"dead");assert.equal(snapshot(r).best[1],121);
 r("main();hero=0;map=0;start();p.inv=1e6;time=1800;nextBoss=1800;spawnFinalGuardian();hit(guardianRun.enemy,1e9);completeGuardianVictory()");assert.equal(snapshot(r).recent[0].outcome,"win");assert.equal(snapshot(r).best[0],1800);
 for(let i=0;i<8;i++)r("main();hero=1;map=1;start();time="+(10+i)+";pause();finish(false)");
 d=snapshot(r);assert.equal(d.recent.length,8);assert.equal(new Set(d.recent.map(x=>x.id)).size,8);assert.equal(d.best[0],1800);assert.equal(d.best[1],121);assert.deepEqual(d.recent.map(x=>x.duration),[17,16,15,14,13,12,11,10]);assert(a.storage.has(S)&&a.storage.has(J));
 r("main();FieldJournal.open()");assert.match(a.get("panel").innerHTML,/Пещера/);assert.match(a.get("panel").innerHTML,/30:00/);assert.match(a.get("panel").innerHTML,/8 \/ 8/);
 const stored=JSON.parse(a.storage.get(J));const b=open(entry,size,{[S]:JSON.parse(a.storage.get(S)),[J]:stored}),t=b.run;assert.deepEqual(snapshot(t),stored);t("enterOpening();start();time=18;pause();finish(false)");assert.equal(snapshot(t).recent[0].id,stored.sequence+1);assert.equal(snapshot(t).recent.length,8);
 isolation(a);isolation(b);
 console.log("PASS actual edition journey start/exit/death/guardian, best, last8, reload, duplicate and complete other-edition isolation",entry,size);
}
{
 const a=open("index.html",[390,844],{[J]:{version:1,sequence:7,recent:[{id:7,hero:0,map:0,duration:90,kills:5,level:2,outcome:"win"},{id:7,hero:0,map:0,duration:90,kills:5,level:2,outcome:"win"},{id:6,hero:999,map:0,duration:90,kills:5,level:2,outcome:"win"},{id:5,hero:1,map:0,duration:99,kills:5,level:2,outcome:{toString:null}},{id:4,hero:2,map:9,duration:90,kills:5,level:2,outcome:"win"}],best:{0:99,1:"<script>",2:-9,999:999999}}}),r=a.run;
 assert.equal(snapshot(r).recent.length,1);assert.deepEqual(snapshot(r).best,{0:99});r("enterOpening();FieldJournal.open()");assert.doesNotMatch(a.get("panel").innerHTML,/<script>/);console.log("PASS corrupt/duplicate/invalid record sanitization");
}
for(const v of ["not-json",{version:0,recent:[]},{version:1,recent:"bad",best:null}]){const a=open("index.html",[390,844],{[J]:v});assert.deepEqual(snapshot(a.run),{version:1,sequence:0,recent:[],best:{}});}
{
 const a=open("index.html",[390,844]),r=a.run;
 r("enterOpening();GameEvents.emit('run:started',{hero,map,ownerId:'solo'});FieldJournal.settle('exit')");assert.equal(snapshot(r).recent.length,0);
 r("main();start({cinematic:true});main()");assert.equal(snapshot(r).recent.length,0);
 r("start();window.CampaignCoop={active:true};pause();finish(false)");assert.equal(snapshot(r).recent.length,0);
 r("window.CampaignCoop=null;main();start();p.ownerId='peer';pause();finish(false)");assert.equal(snapshot(r).recent.length,0);console.log("PASS no fabricated menu event, no abandoned intro, no coop/peer settlement");
}
{
 const a=open("index.html",[390,844]),r=a.run;
 r("var originalStore=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==='grimveil_dot_journal_v1')throw Error('quota');return originalStore(k,v)};enterOpening();start();pause();finish(false);main();FieldJournal.open()");
 assert.equal(snapshot(r).recent.length,1);assert(!a.storage.has(J));assert.match(a.get("panel").innerHTML,/Хранилище недоступно/);console.log("PASS storage unavailable uses session-only journal without blocking game settlement");
}
