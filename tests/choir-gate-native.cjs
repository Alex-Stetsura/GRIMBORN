const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),repo=root,rq=require;
const old=vm.createContext({});vm.runInContext(require('node:child_process').execFileSync('git',['-C',root,'show','98d8ede:src/night-rules.js'],{encoding:'utf8'}),old);
const raw=fs.readFileSync(path.join(repo,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el(t)");
const a=new Function('require','__dirname',raw+';return load;')(rq,path.join(repo,'tests'))(root,[390,844]),r=a.run;
let rolls=0;for(let m=3;m<8;m++)for(let t of [0,55,84,85,139,140,149,150,209,210,300,1800])for(let i=0;i<100;i++){if((m===5||m===6)&&t>=210)continue;const q=`NightRules.typeFor(${m},${i/100},${t})`;A.equal(r(q),vm.runInContext(q,old));rolls++;}
A.equal(r('NightRules.roster(5).length'),7);A.equal(r('Array.from({length:1000},(_,i)=>NightRules.typeFor(5,i/1000,300)).filter(v=>v===57).length'),45);
r('main();map=5;save.campaign.unlocked.fill(true);start({cinematic:false});enemies=[];spawn(false,57);spawn(false,57);spawn(false,57)');A.equal(r('enemies.length'),2);
for(let m=0;m<8;m++)if(m!==5){r(`main();map=${m};start({cinematic:false});enemies=[];spawn(false,57)`);A.equal(r('enemies.length'),0);}
r(`var reset=(vertical=true)=>{main();map=5;hero=2;level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=300;enemies=[];gems=[];p.x=p.y=0;p.hp=p.max=2000;p.regen=0;p.inv=p.burst=0;p.need=p.cool=1e9;spawnCD=nextBoss=999999;encounterPlan=sideQuest=sideSecret=null;morbiusEncounterDone=true;spawn(false,57);var e=enemies.at(-1);e.x=vertical?-90:0;e.y=vertical?0:-90;e.choirCD=0;e.damage=20;e.frozen=0;e.speed=0;return e};var step=hz=>{time+=1/hz;p.inv=Math.max(0,p.inv-1/hz);updateEnemies(1/hz)};var toActive=hz=>{for(let i=0;i<hz*4&&!ChoirGate.obstacles().length;i++)step(hz);return ChoirGate.obstacles()[0]};var before=()=>({x:p.x,y:p.y,hp:p.hp});var hits=[];GameEvents.on('player:hurt',ev=>hits.push(ev));`);
for(const hz of [22,60])for(const axis of [true,false]){
 r(`var e=reset(${axis});hits=[];step(${hz})`);A(r('e.choirWarn>0'));const orig=r('JSON.stringify(e.choirPlan)');r(`if(${axis})p.x+=8;else p.y+=8;step(${hz})`);A.notEqual(r('JSON.stringify(e.choirPlan)'),orig);
 r(`while(e.choirWarn>.48)step(${hz});var locked=JSON.stringify(e.choirPlan);if(${axis})p.y+=5;else p.x+=5;step(${hz})`);A.equal(r('JSON.stringify(e.choirPlan)'),r('locked'));
 r(`var q=toActive(${hz});`);A(r('q&&q.horizontal==='+(!axis)));A(r('p.hp===2000&&hits.length===0&&gems.length===0&&kills===0'));
 r(`var end={x:q.cx+(${axis}?60:0),y:q.cy+(${axis}?0:60)};p.x=${axis}?q.x-38:q.cx;p.y=${axis}?q.cy:q.y-38;var startPose=before()`);
 A(r('LocationGeometry.firstBlock(5,p.x,p.y,end.x-p.x,end.y-p.y,12).o.choirGate'));A(r('LocationGeometry.projectileBlock(5,p.x,p.y,end.x-p.x,end.y-p.y,1).o.choirGate'));
 r(`mx=${axis}?1:0;my=${axis}?0:1;keys={};p.dashCD=0;p.dashcd=0;dash();for(let i=0;i<Math.ceil(.26*${hz});i++)updatePlayer(1/${hz});`);A(r(axis?'p.x<q.x':'p.y<q.y'));A(r('!LocationGeometry.blocked(5,p.x,p.y,12)'));
 r(`if(${axis}){LocationGeometry.move(5,p,0,q.y-20-p.y,12);LocationGeometry.move(5,p,end.x-p.x,0,12)}else{LocationGeometry.move(5,p,q.x-20-p.x,0,12);LocationGeometry.move(5,p,0,end.y-p.y,12)}`);A(r(axis?'p.x>q.x+q.w':'p.y>q.y+q.h'));A(r('!LocationGeometry.blocked(5,p.x,p.y,12)'));
 r(`hit(e,1e9);step(${hz})`);A(r('e.dead&&ChoirGate.obstacles().length===0&&gems.length===1&&kills===1'));
 // If player or monster stands where the screen would open, it retracts
 // without creating collision or moving anyone.
 r(`e=reset(${axis});step(${hz});var pending=e.choirPlan.q;while(e.choirWarn>.48)step(${hz});pending=e.choirPlan.q;p.x=pending.cx;p.y=pending.cy;var same=before();for(let i=0;i<Math.ceil(2*${hz});i++)step(${hz});`);
 A(r('ChoirGate.obstacles().length===0&&p.x===same.x&&p.y===same.y&&p.hp===same.hp'));
 r(`e=reset(${axis});step(${hz});while(e.choirWarn>.48)step(${hz});pending=e.choirPlan.q;spawn(false,29);var blocker=enemies.at(-1);blocker.x=pending.cx;blocker.y=pending.cy;blocker.speed=0;blocker.frozen=10;var at={x:blocker.x,y:blocker.y};for(let i=0;i<Math.ceil(2*${hz});i++)step(${hz});`);A(r('ChoirGate.obstacles().length===0&&blocker.x===at.x&&blocker.y===at.y'));
 r(`e=reset(${axis});step(${hz});q=toActive(${hz});retireEnemy(e);step(${hz})`);A(r('e.dead&&ChoirGate.obstacles().length===0&&gems.length===0&&kills===0'));

 r(`e=reset(${axis});step(${hz});e.frozen=1;step(${hz})`);A(r('!e.choirWarn&&!ChoirGate.obstacles().length'));
 r(`e=reset(${axis});step(${hz});q=toActive(${hz});e.frozen=1;step(${hz})`);A(r('!ChoirGate.obstacles().length'));
 r(`e=reset(${axis});step(${hz});q=toActive(${hz});for(let i=0;i<Math.ceil(ChoirGate.R.life*${hz})+2;i++)step(${hz})`);A(r('!ChoirGate.obstacles().length'));
 r(`e=reset(${axis});step(${hz});q=toActive(${hz});GameEvents.emit('guardian:arena',{});`);A(r('!ChoirGate.obstacles().length'));
 console.log('PASS',hz,axis?'vertical':'horizontal','physical warning, lock, open, blocks dash/projectile, real walk around, expiry/freeze/death/arena reset, overlap cancellation');
}
for(const hz of [22,60]){
 r(`var e=reset();spawn(false,57);var f=enemies.at(-1);f.x=-90;f.y=15;f.choirCD=0;f.speed=0;for(let i=0;i<36;i++){spawn(false,29);var z=enemies.at(-1);const angle=i*Math.PI/18;Object.assign(z,LocationGeometry.free(5,Math.cos(angle)*280,Math.sin(angle)*280,12));}p.inv=1000;step(${hz})`);
 A(r('enemies.filter(x=>x.type===57&&x.choirWarn>0).length===1'));A(r('enemies.length===38'));
 r(`var q=toActive(${hz});`);A(r('q&&ChoirGate.obstacles().length===1&&enemies.length===38'));
 r(`var peak=0;for(let i=0;i<${2*hz};i++){step(${hz});peak=Math.max(peak,ChoirGate.obstacles().length)}`);A(r('peak===1&&enemies.length===38&&gems.length===0&&kills===0'));
 console.log('PASS',hz,'36 active mobs + two gatekeepers, one real barrier, no extra reward');
}
console.log(JSON.stringify({nonTargetRollsExact:rolls,roster:7,physicalAxes:2,activeGateCap:1,crowd:36,rate:[22,60],noDamageOrFreeReward:true,physicalIPhone:false}));

// Exact stored originals, native frame dimensions and raw alpha parity.
(async()=>{const {createCanvas,loadImage}=require('@napi-rs/canvas'),crypto=require('node:crypto'),dir=path.join(root,'art/source-raster'),manifest=JSON.parse(fs.readFileSync(path.join(dir,'cat57-native-manifest.json'),'utf8')),sha=v=>crypto.createHash('sha256').update(v).digest('hex');
let count=0;for(const [tag,meta] of Object.entries(manifest)){A.equal(sha(fs.readFileSync(path.join(dir,meta.source))),meta.sourceSHA256);const atlas=await loadImage(path.join(dir,'cat57-'+tag+'-native192-atlas.png')),used=new Set();
for(const f of meta.frames){const cv=createCanvas(192,192),g=cv.getContext('2d');g.drawImage(atlas,f.slot*192,f.direction*192,192,192,0,0,192,192);const v=g.getImageData(0,0,192,192).data,body=r(tag==='body'?`ChoirGateArt.sprite(${f.direction},${f.slot})`:`ChoirGateArt.gate(${tag==='gateH'},${f.slot})`);A.equal(body.width,192);const got=body.getContext('2d').getImageData(0,0,192,192).data;
 let delta=0,solid=0,coverage=0;for(let i=0;i<v.length;i+=4){A.equal(v[i+3],got[i+3]);if(v[i+3]>16)coverage++;if(v[i+3]>230)solid++;for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(v[i+k]-got[i+k]));}A(delta<=2&&solid/coverage>.8&&f.scale<=1);used.add(sha(got));count++;}A.equal(used.size,meta.frames.length);}
A.equal(count,38);A.equal(r('ChoirGateArt.cacheSize()'),38);const hb=manifest.gateH.frames[2].bbox,vb=manifest.gateV.frames[2].bbox;A(hb[2]-hb[0]>2*(hb[3]-hb[1])-4);A(vb[3]-vb[1]>4*(vb[2]-vb[0]));console.log('PASS 32 authored native192 bodies + six original grate frames, opaque matte, true orthogonal geometry');})().catch(e=>{console.error(e);process.exit(1)});
