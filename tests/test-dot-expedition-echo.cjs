/* Native engine movement and settlement fixtures; not human playtest or mobile FPS. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('style:{},handlers,innerHTML:','style:{},dataset:{},handlers,innerHTML:').replace('querySelector(){return null}','querySelector(sel){return get(sel)}');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const key='grimveil_dot_journal_v1',saveKey='grimveil_dot_save_v1',seed={gold:0,morbiusHero:true};
const fixture=(entry,view,storage={})=>load(root,view,{entry,actualEdition:true,storage:{[saveKey]:seed,grimveil_dot_settings_v1:{music:false,sfx:false},...storage}});
const json=(r,x)=>JSON.parse(r('JSON.stringify('+x+')'));
const routes=[];
for(const view of [[390,844],[844,390]])for(const hero of [0,1,2,3,8,9]){
 const a=fixture('index.html',view),r=a.run;
 r('enterOpening();hero='+hero+';DotExpedition.startRun()');
 const result=json(r,`(()=>{
  const s=DotExpedition.snapshot();const walk=t=>{let stuck=0,lastD=Infinity;for(let i=0;i<1400&&dist(p,t)>36;i++){if(state==='upgrade'){selectSkill(0);continue;}if(state!=='play')return false;const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);stuck=d>=lastD-.01?stuck+1:0;lastD=d;const angle=Math.atan2(dy,dx)+(stuck>25?.9:0);mx=Math.cos(angle);my=Math.sin(angle);update(.05);}mx=my=0;return state==='play'&&dist(p,t)<=42;};
  let ok=walk(s.gate)&&DotExpedition.interact()&&walk(s.sites[0])&&DotExpedition.interact()&&walk(s.sites[1])&&DotExpedition.interact()&&walk(s.echo);
  let attempts=0,pressureBefore=DotExpedition.snapshot().pressure,tBefore=time,read=false;
  if(ok)for(let i=0;i<500&&state!=='over';i++){if(state==='upgrade'){selectSkill(0);continue;}if(state!=='play')break;let snap=DotExpedition.snapshot();if(snap.echoRead){read=true;break;}if(snap.echoListening===null){if(!withinEcho())break;if(DotExpedition.interact())attempts++;}update(.05);}
  function withinEcho(){return dist(p,s.echo)<=42;}
  const pressureAfter=DotExpedition.snapshot().pressure,tAfter=time;
  if(read)ok=walk(s.exit)&&DotExpedition.interact()&&walk(s.camp)&&DotExpedition.interact();
  return {ok,read,attempts,seconds:+(tAfter-tBefore).toFixed(2),pressureBefore:+pressureBefore.toFixed(2),pressureAfter:+pressureAfter.toFixed(2),hp:Math.round(100*p.hp/p.max),record:FieldJournal.snapshot().recent[0]||null,first:FieldJournal.snapshot().echoFirst||null,gold,saveKills:save.kills};
 })()`);
 console.log('ROUTE',view.join('x'),hero,result);assert(result.ok&&result.read&&result.first?.hero===hero&&result.record?.echo===true&&result.record.samples===2&&result.gold===0&&result.saveKills===0);assert(result.seconds>=3.2-.001&&result.pressureAfter>result.pressureBefore);routes.push({view:view.join('x'),hero,attempts:result.attempts,seconds:result.seconds,pressure:result.pressureAfter-result.pressureBefore,hp:result.hp});
}
console.table(routes);console.log('PASS 12 actual movement routes six live classes x two views; optional observation time and pressure active, no stats or position injections.');
// Controlled transaction cases: position and survivability may be set explicitly, never used for balance claims.
for(const entry of ['index.html','play.html'])for(const view of [[390,844],[844,390]]){
 const a=fixture(entry,view),r=a.run;
 const begin=()=>r("main();hero=0;DotExpedition.startRun();var q0=DotExpedition.snapshot();p.x=q0.gate.x;p.y=q0.gate.y;DotExpedition.interact();p.x=q0.echo.x;p.y=q0.echo.y;DotExpedition.hud()");
 const read=()=>r("for(const t of q0.sites.slice(0,2)){p.x=t.x;p.y=t.y;DotExpedition.interact();}p.x=q0.echo.x;p.y=q0.echo.y;p.inv=1e9;DotExpedition.interact();for(let i=0;i<65;i++)DotExpedition.update(.05)");
 begin();assert(!r('DotExpedition.interact()'),'cannot read without sample');r('p.x=q0.sites[0].x;p.y=q0.sites[0].y;DotExpedition.interact();p.x=q0.echo.x;p.y=q0.echo.y');assert(!r('DotExpedition.interact()'),'cannot read with one sample');assert(!r('LocationGeometry.blocked(0,p.x,p.y,13)'),'physical marker approach');
 r('for(const t of q0.sites.slice(0,2)){p.x=t.x;p.y=t.y;DotExpedition.interact();}p.x=q0.echo.x;p.y=q0.echo.y;DotExpedition.hud()');assert.match(a.get('dotExpAction').textContent,/3,2/);
 assert(r('DotExpedition.interact()'));r('DotExpedition.update(.2)');let before=json(r,'DotExpedition.snapshot()');assert(before.echoListening>.19&&!before.echoRead);r('pause();DotExpedition.update(3);');assert.equal(json(r,'DotExpedition.snapshot()').echoListening,before.echoListening);assert(!r('DotExpedition.interact()'));r('resume();p.x+=10;DotExpedition.update(.05)');assert.equal(json(r,'DotExpedition.snapshot()').echoListening,null);
 r('p.x=q0.echo.x;p.y=q0.echo.y;DotExpedition.interact();GameEvents.emit("player:hurt",{ownerId:"solo",appliedDamage:1});');assert.equal(json(r,'DotExpedition.snapshot()').echoListening,null);
 r('DotExpedition.interact();GameEvents.emit("player:dash",{hero:0})');assert.equal(json(r,'DotExpedition.snapshot()').echoListening,null);
 r('DotExpedition.interact();DotExpedition.interact()');assert.equal(json(r,'DotExpedition.snapshot()').echoListening,null);
 r('DotExpedition.interact();p.inv=1e9;for(let i=0;i<65;i++)DotExpedition.update(.05)');assert(json(r,'DotExpedition.snapshot()').echoRead);assert(!r('DotExpedition.interact()'));assert(!json(r,'FieldJournal.snapshot()').echoFirst);assert(!r("FieldJournal.settle('return')"));assert(!r("DotExpedition.finish('return')"));
 r('p.x=q0.exit.x;p.y=q0.exit.y;DotExpedition.interact()');assert(!json(r,'FieldJournal.snapshot()').echoFirst);r('p.x=q0.camp.x;p.y=q0.camp.y;DotExpedition.interact()');let d=json(r,'FieldJournal.snapshot()');assert(d.recent[0].echo&&d.echoFirst.hero===0);const first=d.echoFirst;
 // A previously unlocked echo cannot be collected a second time and survives recent list eviction.
 begin();r('for(const t of q0.sites.slice(0,2)){p.x=t.x;p.y=t.y;DotExpedition.interact();}p.x=q0.echo.x;p.y=q0.echo.y');assert(!r('DotExpedition.interact()'));assert(json(r,'DotExpedition.snapshot()').echoKnown);
 for(let j=0;j<9;j++){r('pause();DotExpedition.abandon()');if(j<8)begin();}
 d=json(r,'FieldJournal.snapshot()');assert.equal(d.recent.length,8);assert.deepEqual(d.echoFirst,first);assert(d.recent.every(x=>!x.echo));assert.equal(a.storage.get(saveKey),JSON.stringify(seed));
 for(const outcome of ['exit','dead']){const b=fixture(entry,view),t=b.run;t("enterOpening();hero=0;DotExpedition.startRun();var q0=DotExpedition.snapshot();p.x=q0.gate.x;p.y=q0.gate.y;DotExpedition.interact();for(const t of q0.sites.slice(0,2)){p.x=t.x;p.y=t.y;DotExpedition.interact();}p.x=q0.echo.x;p.y=q0.echo.y;p.inv=1e9;DotExpedition.interact();for(let i=0;i<65;i++)DotExpedition.update(.05)");assert(json(t,'DotExpedition.snapshot()').echoRead);if(outcome==='exit')t('pause();DotExpedition.abandon()');else t('p.hp=0;DotExpedition.finish("dead")');const rec=json(t,'FieldJournal.snapshot()');assert(!rec.echoFirst&&rec.recent[0].outcome===outcome&&!rec.recent[0].echo);}
 console.log('PASS sample gate, movement/hurt/dash/cancel, pause freeze, no false camp, no double claim, persistent first, no death/abandon reward',entry,view.join('x'));
}
{
 const base={hero:0,map:0,duration:50,kills:2,level:1,mode:'expedition',outcome:'return',peak:70,found:2,samples:2};
 const a=fixture('index.html',[390,844],{[key]:{version:1,sequence:5,recent:[{...base,id:5},{...base,id:4,echo:true},{...base,id:3,echo:'true'},{...base,id:2,samples:0,outcome:'dead',echo:true},{...base,id:1,echo:false}],best:{},echoFirst:{hero:999,peak:-1}}});
 const d=json(a.run,'FieldJournal.snapshot()');assert.deepEqual(d.recent.map(x=>x.id),[5,4]);assert.deepEqual(d.echoFirst,{hero:0,peak:70});console.log('PASS prior schema and strict echo-only-return sanitation');
}
