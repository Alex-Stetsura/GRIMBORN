const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),repo=root,rq=require;
const old=vm.createContext({});vm.runInContext(require('node:child_process').execFileSync('git',['-C',root,'show','f2b0fb6:src/night-rules.js'],{encoding:'utf8'}),old);
const raw=fs.readFileSync(path.join(repo,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el(t)");
const a=new Function('require','__dirname',raw+';return load;')(rq,path.join(repo,'tests'))(root,[390,844]),r=a.run;
let rolls=0;for(let m=3;m<8;m++)for(let t of [0,55,84,85,139,140,149,150,209,210,300,1800])for(let i=0;i<100;i++){if(m===6&&t>=210)continue;const q=`NightRules.typeFor(${m},${i/100},${t})`;A.equal(r(q),vm.runInContext(q,old));rolls++;}
A.equal(r('NightRules.roster(6).length'),7);A.equal(r('Array.from({length:1000},(_,i)=>NightRules.typeFor(6,i/1000,300)).filter(v=>v===58).length'),30);
r('main();map=6;save.campaign.unlocked.fill(true);start({cinematic:false});enemies=[];spawn(false,58);spawn(false,58);spawn(false,58)');A.equal(r('enemies.length'),2);
for(let m=0;m<8;m++)if(m!==6){r(`main();map=${m};start({cinematic:false});enemies=[];spawn(false,58)`);A.equal(r('enemies.length'),0);}
r(`var reset=()=>{main();map=6;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=300;enemies=[];gems=[];p.x=p.y=0;p.hp=p.max=2000;p.regen=0;p.inv=p.burst=p.crit=0;p.need=p.cool=1e9;spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,58);var e=enemies.at(-1);e.x=-90;e.y=0;e.damage=20;e.frozen=0;return e};var step=hz=>{time+=1/hz;p.inv=Math.max(0,p.inv-1/hz);updateEnemies(1/hz)};var toFree=(e,hz)=>{hit(e,e.max*.6);for(let i=0;i<hz*2&&!e.prisonFreed;i++)step(hz);if(!e.prisonFreed)throw Error('Real threshold failed');};var arm=(e,hz)=>{e.x=-90;e.y=0;e.speed=0;p.x=p.y=0;p.inv=p.burst=0;e.prisonCD=e.prisonRecover=0;step(hz);};var hits=[];GameEvents.on('player:hurt',ev=>hits.push(ev));`);
for(const hz of [22,60]){
 r(`var e=reset(),speed=e.speed,max=e.max;hits=[];hit(e,e.max*.6);var hp=e.hp;step(${hz})`);A(r('hp>0&&hp<=max*.45&&e.prisonBreak>0&&!e.prisonFreed'));
 r(`e.frozen=.5;var remaining=e.prisonBreak;for(let i=0;i<Math.floor(.3*${hz});i++)step(${hz})`);A(r('!e.prisonFreed&&e.prisonBreak===remaining'));
 r(`for(let i=0;i<${hz*3}&&!e.prisonFreed;i++)step(${hz})`);A(r('e.prisonFreed&&Math.abs(e.speed-speed*1.35)<1e-8&&e.hp===hp&&e.max===max&&enemies.length===1&&kills===0&&gems.length===0&&BonePrisoner.shellCount()===1'));
 // Killing either form is exactly one enemy, with the original remaining HP.
 r('hit(e,1e9);hit(e,1e9)');A(r('e.dead&&kills===1&&gems.length===1&&!e.prisonDash'));
 r(`e=reset();LateSpeciesArt.pose(e);toFree(e,${hz});var snap=LateSpeciesArt.snapshot(e);`);A(r('snap.form===true&&snap.slot===0'));
 r(`e=reset();hit(e,1e9);step(${hz})`);A(r('e.dead&&!e.prisonFreed&&kills===1&&gems.length===1&&BonePrisoner.shellCount()===0'));
 r(`e=reset();toFree(e,${hz});arm(e,${hz});`);A(r('e.prisonWarn>0'));const orig=r('JSON.stringify(e.prisonPlan)');
 r(`p.x+=8;step(${hz})`);A.notEqual(r('JSON.stringify(e.prisonPlan)'),orig);
 r(`while(e.prisonWarn>.48)step(${hz});var locked=JSON.stringify(e.prisonPlan);p.y+=1;step(${hz})`);A.equal(r('JSON.stringify(e.prisonPlan)'),r('locked'));
 r(`while(e.prisonWarn>0)step(${hz});hits=[];while(e.prisonDash)step(${hz})`);A(r('p.hp<2000&&hits.filter(v=>v.kind==="prisoner-lunge").length===1&&kills===0&&gems.length===0'));
 // A real walking dodge from the committed line, then no hit at stale point.
 r(`e=reset();toFree(e,${hz});arm(e,${hz});while(e.prisonWarn>.48)step(${hz});var lock=JSON.stringify(e.prisonPlan),path=e.prisonPlan;hits=[];while(e.prisonWarn>0||e.prisonDash){LocationGeometry.move(map,p,0,p.speed/${hz},12);step(${hz});}`);A(r('p.hp===2000&&hits.length===0'));
 r(`e=reset();toFree(e,${hz});arm(e,${hz});e.frozen=1;step(${hz})`);A(r('!e.prisonWarn&&!e.prisonDash'));
 r(`e=reset();toFree(e,${hz});arm(e,${hz});while(e.prisonWarn>0)step(${hz});e.frozen=1;step(${hz})`);A(r('!e.prisonDash&&p.hp===2000'));
 r(`e=reset();toFree(e,${hz});arm(e,${hz});while(e.prisonWarn>0)step(${hz});hit(e,1e9);step(${hz})`);A(r('e.dead&&kills===1&&gems.length===1&&p.hp===2000'));
 r(`e=reset();toFree(e,${hz});var wall=LocationGeometry.cell(6,1,1).blocks.find(q=>q.kind==='cryptWall');e.x=wall.x+wall.w/2;e.y=wall.y-38;p.x=e.x;p.y=wall.y+wall.h+38;e.prisonCD=e.prisonRecover=0;e.speed=0;step(${hz})`);A(r('!e.prisonWarn&&!e.prisonDash&&p.hp===2000'));
 console.log('PASS',hz,'one real threshold, unchanged health/reward, physical lunge, actual escape, freeze, cover');
}
for(const hz of [22,60]){
 r(`var e=reset();toFree(e,${hz});arm(e,${hz});spawn(false,58);var f=enemies.at(-1);f.x=-90;f.y=15;f.prisonCD=0;f.prisonFreed=true;f.speed=0;for(let i=0;i<36;i++){spawn(false,33);var z=enemies.at(-1);const angle=i*Math.PI/18;Object.assign(z,LocationGeometry.free(6,Math.cos(angle)*280,Math.sin(angle)*280,12));}p.inv=1000;step(${hz})`);
 A(r('enemies.length===38&&enemies.filter(x=>x.type===58&&x.prisonWarn>0).length===1'));
 r(`var peak=0;for(let i=0;i<${2*hz};i++){step(${hz});peak=Math.max(peak,enemies.filter(x=>x.type===58&&x.prisonDash).length)}`);A(r('peak===1&&gems.length===0&&kills===0'));
 console.log('PASS',hz,'36 active mobs + two freed prisoners, only one physical lunge');
}
console.log(JSON.stringify({nonTargetRollsExact:rolls,roster:7,crowd:36,hz:[22,60],physicalIPhone:false}));

(async()=>{const {createCanvas,loadImage}=require('@napi-rs/canvas'),crypto=require('node:crypto'),dir=path.join(root,'art/source-raster'),manifest=JSON.parse(fs.readFileSync(path.join(dir,'crypt58-native-manifest.json'),'utf8')),sha=v=>crypto.createHash('sha256').update(v).digest('hex');
for(const x of Object.values(manifest.sources))A.equal(sha(fs.readFileSync(path.join(dir,x.path))),x.sha256);
let count=0;for(const [tag,meta] of Object.entries(manifest.atlases)){const N=meta.size,atlas=await loadImage(path.join(dir,'crypt58-'+tag+'-native'+N+'-atlas.png')),used=new Set();
for(const f of meta.frames){const cv=createCanvas(N,N),g=cv.getContext('2d');g.drawImage(atlas,f.slot*N,f.direction*N,N,N,0,0,N,N);const v=g.getImageData(0,0,N,N).data,body=r(tag==='shell'?'BonePrisonerArt.shell()':`BonePrisonerArt.sprite(${tag==='freed'},${f.direction},${f.slot})`);A.equal(body.width,N);const got=body.getContext('2d').getImageData(0,0,N,N).data;
 let delta=0,solid=0,coverage=0;for(let i=0;i<v.length;i+=4){A.equal(v[i+3],got[i+3]);if(v[i+3]>16)coverage++;if(v[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(v[i+k]-got[i+k]));}A(delta<=2&&solid/coverage>.8&&f.scale<=1);used.add(sha(got));count++;}A.equal(used.size,meta.frames.length);}
A.equal(count,65);A.equal(r('BonePrisonerArt.cacheSize()'),65);console.log('PASS 64 independently authored native192 body cells (four corrected action directions), one native128 debris, no upscaling');})().catch(e=>{console.error(e);process.exit(1)});
