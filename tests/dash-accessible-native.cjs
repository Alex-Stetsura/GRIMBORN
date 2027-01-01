// Actual loaded game actions + modeled pointer/click/keyboard clock and attrs.
// No claim of physical iPhone, Safari or VoiceOver verification.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=process.argv[2]&&path.resolve(process.argv[2]);
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0]
 .replace('let capture=false;','let capture=false,clockMs=0;')
 .replace('function el(id){const classes=new Set();const handlers={};','function el(id){const classes=new Set(),attrs=new Map();const handlers={};')
 .replace('setAttribute(){},getAttribute(){return null}','setAttribute(k,v){attrs.set(k,String(v));},getAttribute(k){return attrs.get(k)??null}')
 .replace('performance:{now:()=>0}','performance:{now:()=>clockMs}')
 .replace('return {run,get,storage,','return {run,get,storage,advanceClock:ms=>clockMs+=ms,');
const load=new Function('require','__dirname',raw+';return load;')(require,__dirname);
const profileKey='grimborn_3d_solo_save_v1',settingsKey='grimborn_3d_solo_settings_v1';
const press=pointerId=>({pointerId,preventDefault(){this.prevented=true;}}),click=(detail=0,more={})=>({detail,...more});
const key=(code,target)=>({code,target,preventDefault(){this.prevented=true;}});
function setup(a,id,cinematic=false){
 a.resetSeed();a.run(`main();hero=${id};map=0;level=0;start({cinematic:${cinematic}});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.cool=1e9;p.x=p.y=0;p.dx=1;p.dy=0;mx=1;my=0;enemies=[];`);
 if(!cinematic)a.run('release();update(.035)');
}
function drift(a){a.run('for(let i=0;i<6;i++)updatePlayer(.035);release();update(.035)');a.advanceClock(210);}
function digest(a){return a.run('JSON.stringify({x:p.x,y:p.y,burst:p.burst,dash:p.dash,inv:p.inv,echo:Malkar.echo(),mx,my,range:p.range})');}
function actualPhysical(dir,viewport){
 let a=load(dir,viewport),b=a.get('dash'),r=a.run;
 setup(a,7);r('p.dx=1;p.dy=0;');b.handlers.pointerdown(press(11));const initial=digest(a);
 if(b.handlers.pointerup)b.handlers.pointerup(press(11));
 drift(a);const travelling=digest(a);b.handlers.pointerdown(press(12));const returned=digest(a);A(r('!Malkar.echo()&&p.x===0'));
 const result={initial,travelling,returned,visibleText:b.textContent};a=null;global.gc?.();return result;
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
A.match(html,/<button id="dash" aria-label="Рывок">/);A.match(html,/<button id="pause" aria-label="Пауза">/);
for(const viewport of [[390,844],[844,390]]){
 let a=load(root,viewport),r=a.run,b=a.get('dash'),u=a.get('ultimate'),pause=a.get('pause');
 setup(a,7,true);A(r('state==="intro"'));b.onclick(click());A(r('p.dash===0&&!Malkar.echo()'));
 r('skipRunIntroduction();release();update(.035)');A(r('state==="play"'));A.equal(b.textContent,'РЫВОК');A.equal(b.getAttribute('aria-label'),'Рывок готов');
 const profile=a.storage.get(profileKey),settings=a.storage.get(settingsKey);
 b.onclick(click());A(r('p.dash>0&&Malkar.echo()'));r('update(.035)');A.equal(b.textContent,'НАЗАД');A.equal(b.getAttribute('aria-label'),'Вернуться к копии Малькара');
 drift(a);b.onclick(click());A(r('!Malkar.echo()'));r('update(.035)');A.match(b.textContent,/^[0-9]+\.[0-9]$/);A.equal(b.getAttribute('aria-label'),'Рывок, перезарядка '+b.textContent+' сек.');
 r('p.dash=0;update(.035)');A.equal(b.getAttribute('aria-label'),'Рывок готов');
 // Actual touch emits immediately; even a provenance-free detail=0 followup
 // after burst recovery must not return to the echo. Intentional second touch does.
 const t=press(21);b.handlers.pointerdown(t);A(t.prevented);A(r('Malkar.echo()&&p.dash>0'));
 b.handlers.pointerup(press(21));b.onclick(click(1));b.onclick(click(0,{pointerType:'touch'}));drift(a);b.onclick(click());A(r('Malkar.echo()'));
 b.handlers.pointerdown(press(22));A(r('!Malkar.echo()'));b.handlers.pointerup(press(22));
 r('p.dash=0;update(.035)');b.handlers.pointerdown(press(23));b.handlers.pointerup(press(23));drift(a);b.handlers.keydown(key('Enter',b));b.onclick(click());A(r('!Malkar.echo()'),'explicit Enter can intentionally return');
 // Space is already the actual global dash action; its synthesized click
 // must not double-fire after the jump completes.
 r('p.dash=0;update(.035)');a.events.keydown(key('Space',b));a.events.keyup(key('Space',b));drift(a);b.onclick(click());A(r('Malkar.echo()'));
 a.advanceClock(400);b.onclick(click());A(r('!Malkar.echo()'),'later independent assistive click returns');
 r('p.dash=0;update(.035)');pause.onclick();A(r('state==="pause"'));const paused=digest(a);b.onclick(click());A.equal(digest(a),paused);r('resume();update(.035)');A(r('state==="play"'));
 A.equal(a.storage.get(profileKey),profile);A.equal(a.storage.get(settingsKey),settings);
 // A normal hero also supports synthetic ready/cooldown, ordinary pointer
 // and pause; actual aim/control configuration is unchanged.
 setup(a,2);a.advanceClock(400);A.equal(b.getAttribute('aria-label'),'Рывок готов');b.onclick(click());A(r('p.dash>0&&!Malkar.echo()'));
 r('update(.035)');A.match(b.getAttribute('aria-label'),/^Рывок, перезарядка /);r('p.dash=0;update(.035)');A.equal(b.textContent,'РЫВОК');
 A.equal(typeof u.onclick,'function');a=null;global.gc?.();
 if(before)A.deepEqual(actualPhysical(root,viewport),actualPhysical(before,viewport),'Actual two-touch Malkar movement/cooldown/return exact '+viewport);
 console.log('PASS actual synthetic/touch/Enter/Space Malkar dash+return, duplicate suppression, ready/cooldown/return accessible labels, pause, normal Huntress, progress/settings unchanged; modeled pointer-action parity '+viewport.join('x')+' '+!!before);
}
