// Real game scripts and input handlers, synthetic DOM geometry and viewport events.
// Three sequential runs per runtime; no physical device/FPS claim.
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),dir=path.join(root,'tests');
const raw=fs.readFileSync(path.join(dir,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('morbius:true,customField','morbius:false,customField')
 .replace('const ctx=vm.createContext({crypto:','const viewportHandlers={};const vv={width:viewport[0],height:viewport[1],offsetTop:0,offsetLeft:0,addEventListener(k,f){viewportHandlers[k]=f;}};const ctx=vm.createContext({visualViewport:vv,crypto:')
 .replace('return {run,get,storage,','return {vv,viewportHandlers,run,get,storage,');
const load=new Function('require','__dirname',raw+';return load;')(require,dir);
const a=load(root,[390,844]),r=a.run,g=a.get('game').handlers;
const key='grimborn_3d_solo_controls_v1',initialCfg=r('JSON.stringify(MobileControls.getConfig())'),initialStored=a.storage.get(key);
const ev=(id,x=0,y=0)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
const dash=()=>a.get('dash').handlers.pointerdown(ev(22)),ult=()=>a.get('ultimate').handlers.pointerdown(ev(23));
const layoutFor={};let runs=0,rotations=0,upgrades=0,pauses=0,encounters=0,portals=0;
r('var controlAudit={dash:0,ult:0,intro:0,start:0,pause:0,resume:0};GameEvents.on("player:dash",()=>controlAudit.dash++);GameEvents.on("player:ultimate",()=>controlAudit.ult++);GameEvents.on("run:intro",()=>controlAudit.intro++);GameEvents.on("run:started",()=>controlAudit.start++);const audioPauseAudit=soundtrack.pause,audioResumeAudit=soundtrack.resume;soundtrack.pause=()=>{controlAudit.pause++;return audioPauseAudit();};soundtrack.resume=()=>{controlAudit.resume++;return audioResumeAudit();};');
const dims=()=>[r('innerWidth'),r('innerHeight')],pos=id=>{const s=a.get(id).style;return{x:parseFloat(s.left),y:parseFloat(s.top),r:parseFloat(s.width)/2};};
function structural(available){const [w,h]=dims();A(r('state==="play"&&!document.body.classList.contains("intro-active")&&$("menu").classList.contains("hidden")'));A(!a.get('dash').classList.contains('hidden'));A.equal(a.get('ultimate').classList.contains('hidden'),!available);const d=pos('dash'),u=pos('ultimate');for(const q of[d,u])A(q.x-q.r>=6.99&&q.y-q.r>=6.99&&q.x+q.r<=w-6.99&&q.y+q.r<=h-6.99);A(Math.hypot(d.x-u.x,d.y-u.y)>=d.r+u.r+7.999);const snap=JSON.stringify([d,u,pos('pause')]),id=w+'x'+h;if(layoutFor[id])A.equal(snap,layoutFor[id],'same viewport controls never drift across runs/scenes');else layoutFor[id]=snap;A.equal(r('JSON.stringify(MobileControls.getConfig())'),initialCfg);A.equal(a.storage.get(key),initialStored);}
function rotate(available){const [w,h]=dims();r(`innerWidth=${h};innerHeight=${w}`);Object.assign(a.vv,{width:h,height:w});a.events.resize({});a.viewportHandlers.resize();A(r('stick===null&&mx===0&&my===0'));structural(available);rotations++;}
function hold(id=11){const [w,h]=dims(),x=w*.5,y=h*.42;g.pointerdown(ev(id,x,y));g.pointermove(ev(id,x+20,y+4));A(r(`stick.id===${id}&&mx>.1`));}
function start(hero,map,level,available){r(`main();hero=${hero};map=${map};level=${level};start({cinematic:true})`);A(r('state==="intro"&&p.dash===0&&document.body.classList.contains("intro-active")'));dash();ult();A(r('p.dash===0&&!p.ultimateState'));r('finishRunIntroduction();spawnCD=nextBoss=9999;encounterPlan=null;update(.035)');structural(available);A.equal(a.get('dash').textContent,'РЫВОК');runs++;}
function levelUp(available){const before=r('p.lv');hold();r('p.xp=p.need;update(.035)');A(r('state==="upgrade"&&stick===null&&mx===0'));A.equal(r('p.lv'),before+1);r('selectSkill(0);update(.035)');structural(available);upgrades++;}
function pauseResume(available){hold();r('pause()');A(r('state==="pause"&&stick===null&&mx===0'));r('resume();update(.035)');structural(available);pauses++;}
function encounter(available){hold();r('forceRandomEncounter(1);p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.035)');A(r('state==="encounter"&&stick===null&&mx===0'));r('resolveRandomEncounter(randomEncounter.id,"decline");update(.035)');structural(available);encounters++;}
function readyUltimate(){r('for(let i=0;i<100;i++)creditHeroUltimateKill({killOwnerId:"solo"});refreshHeroUltimateUI()');A(r('p.ultimateReady'));A.match(a.get('ultimate').textContent,/ГОТОВО/);}
// Malkar before scroll purchase: dash available, ultimate deliberately hidden.
start(7,0,0,false);hold();dash();A(r('p.dash>0&&Malkar.echo()&&stick.id===11'));r('update(.035)');A.equal(a.get('dash').textContent,'НАЗАД');r('pause();resume();for(let i=0;i<7;i++)update(.035)');dash();A(!r('Malkar.echo()'));structural(false);rotate(false);levelUp(false);encounter(false);pauseResume(false);r('finish(false);main();shop();purchaseItem("morbius");main()');A(r('save.morbius'));A.equal(r('save.gold'),277);
// Same hero, second run: actual scroll unlock and distinct touch activation.
start(7,0,0,true);readyUltimate();hold();dash();ult();A(r('p.dash>0&&Malkar.echo()&&p.ultimateState&&stick.id===11'));r('update(.035)');rotate(true);levelUp(true);encounter(true);pauseResume(true);r('finish(false)');A(r('state==="over"&&stick===null'));
// Third run on Cave, another hero and Nightmare portal scene: exact geometry
// before and after the visible portal, level selection, pause and rotation.
start(2,1,2,true);readyUltimate();hold();dash();ult();A(r('p.dash>0&&p.ultimateState&&stick.id===11'));r('update(.035)');rotate(true);levelUp(true);pauseResume(true);r('time=1500;nextBoss=9999;spawnCD=9999;p.need=1e9;update(.035)');A(r('!!portal'));r('p.x=portal.x;p.y=portal.y;update(.035)');A(!a.get('portalEnter').classList.contains('hidden'));r('enterPortal();update(.035)');A(r('portalMode'));A(a.get('portalEnter').classList.contains('hidden'));structural(true);portals++;r('finish(false);main()');A(r('state==="menu"&&!document.body.classList.contains("intro-active")'));
const audit=JSON.parse(r('JSON.stringify(controlAudit)'));A.equal(audit.start,3);A.equal(audit.intro,3);A.equal(audit.dash,3);A.equal(audit.ult,2);A(audit.pause>0&&audit.resume>0);
console.log({runs,rotations,upgrades,pauses,encounters,portals,audit,exactLayoutPerOrientation:layoutFor,physicalIPhone:false});
