const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const ctx=vm.createContext({console,Math,Set,Map});
const base=`
let hero=0,heroes=[["Варвар",155,25,68,.62]];
let p={x:100,y:0,speed:80,hp:100,max:100,inv:0,dx:1,dy:0,lv:1,fire:1,bolt:0,blades:0,multi:1,spear:0,poison:0,ice:0,gust:0,dragon:0,damage:20},level=0,diff=[[1,1,1]],time=100,portalMode=false,map=0,bossSpawnCount=0,W=600,H=400;
let damage=0, events=[],enemies=[],enemyShots=[], morbiusFight=false,morbiusEncounterDone=false,boss=null,poisonPools=[],spawnCD=0,morbiusPoint={x:0,y:0},morbiusArenaRadius=170;
function takeDamage(n){damage+=n;}
function particle(){}
function toast(){}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function addEnemyShot(b){enemyShots.push(b)}
function clearProjectiles(){enemyShots=[]}
function rnd(a,b){return a+(b-a)*.5}
function updateBladeHits(){}
const GameEvents={emit:(type,e)=>events.push(type)};
const soundtrack={setMode(){}};
`;
vm.runInContext(base,ctx);
for (const name of ["location-geometry.js","bosses.js","enemy-config.js","enemies.js"])vm.runInContext(fs.readFileSync(require("node:path").resolve(__dirname,"../src",name),"utf8"),ctx);
vm.runInContext(`
const seen=[],styles=new Set();
for(let i=0;i<6;i++){
 spawn(true);seen.push(boss.type);
 for(let phase=1;phase<=3;phase++){
  const e=boss;e.x=0;e.y=0;e.hp=e.max*[1,.6,.25][phase-1];e.attack=0;
  updateMartyrBoss(e,.02,100);
  if(e.warn<=0){e.attack=0;updateMartyrBoss(e,.02,100);}
  if(!(e.warn>0&&e.phase===phase&&e.specialName&&e.warnMax>=1.05))throw Error("phase/telegraph broken");
  styles.add(e.specialKind);
  if(!e.specialZones.length||e.specialZones.length>50)throw Error("zone cap");
  const x=e.tx,y=e.ty,locked=JSON.stringify(e.specialZones);
  if(!e.specialZones.some(q=>q.t>0))throw Error("no timed phases");
  p.x=10000;p.y=10000;let before=damage;
  updateMartyrBoss(e,e.warn+.02,1000);
  while(e.specialActive>0)updateMartyrBoss(e,.04,1000);
  if(damage!==before||e.warn!==0||e.tx!==x||e.ty!==y||JSON.stringify(e.specialZones.map(({fired,...q})=>q))!==locked)throw Error("dodge or locked aim broken");
  // Deliberately stand on a live primitive; check one hit max over entire sequence.
  p.x=100;p.y=0;beginRecurringWarning(e);
  const q=e.specialZones[0];p.x=q.x;p.y=q.y;
  if(q.shape==="strip"){p.x+=Math.cos(q.a)*q.len*.5;p.y+=Math.sin(q.a)*q.len*.5;}
  if(q.shape==="sector"){p.x+=Math.cos(q.a)*(q.r-q.w*.5);p.y+=Math.sin(q.a)*(q.r-q.w*.5);}
  before=damage;finishRecurringSpecial(e);
  while(e.specialActive>0)advanceRecurringSpecial(e,.04);
  if(Math.abs(damage-before-e.specialDamage)>1e-8)throw Error("hit missing or repeated: "+e.specialKind);
  p.x=100;p.y=0;
 }
}
if(seen.join(",")!=="0,1,2,3,5,6")throw Error("boss rotation broken "+seen);
if(styles.size!==6)throw Error("shared boss signature");
if(!insideBossZone({shape:"disc",x:0,y:0,r:20},10,0)||insideBossZone({shape:"disc",x:0,y:0,r:20},30,0))throw Error("disc");
if(!insideBossZone({shape:"strip",x:0,y:0,a:0,len:100,w:10},50,5)||insideBossZone({shape:"strip",x:0,y:0,a:0,len:100,w:10},50,12))throw Error("strip");
if(!insideBossZone({shape:"sector",x:0,y:0,a:0,r:100,w:20,arc:.5},90,0)||insideBossZone({shape:"sector",x:0,y:0,a:0,r:100,w:20,arc:.5},50,0))throw Error("wave");
startMorbiusEncounter();
for(let phase=1;phase<=3;phase++){
 boss.hp=boss.max*[1,.6,.25][phase-1];
 boss.mAttackCD=0;updateMorbiusBoss(boss,.05,80);if(boss.mWarn<=0){boss.mAttackCD=0;updateMorbiusBoss(boss,.05,80);}
 if(!(boss.phase===phase&&boss.mWarn>0))throw Error("morbius phase");
 const angle=boss.mDashAngle;
 p.x=-100;p.y=20;updateMorbiusBoss(boss,boss.mWarn+.01,80);
 if(boss.mDashAngle!==angle)throw Error("morbius retarget");
 p.x=100;p.y=0;boss.mMove=0;
}
console.log("PASS six bosses, three phases each, locked telegraphs/dodge tests, six unique timed patterns, hit once, disc/strip/sector, Morbius phase/aim, event counts",events.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}));
`,ctx);
