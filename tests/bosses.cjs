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
for (const name of ["bosses.js","enemy-config.js","enemies.js"])vm.runInContext(fs.readFileSync(require("node:path").resolve(__dirname,"../src",name),"utf8"),ctx);
vm.runInContext(`
const seen=[];
for(let i=0;i<6;i++){
 spawn(true);seen.push(boss.type);
 for(let phase=1;phase<=3;phase++){
  const e=boss;e.x=0;e.y=0;e.hp=e.max*[1,.6,.25][phase-1];e.attack=0;
  updateMartyrBoss(e,.02,100);
  if(e.warn<=0){e.attack=0;updateMartyrBoss(e,.02,100);}
  if(!(e.warn>0&&e.phase===phase&&e.specialName&&e.warnMax>=1.05))throw Error("phase/telegraph broken");
  const x=e.tx,y=e.ty;
  p.x=10000;p.y=10000;let before=damage;
  updateMartyrBoss(e,e.warn+.02,1000);
  if(damage!==before||e.warn!==0||e.tx!==x||e.ty!==y)throw Error("dodge or locked aim broken");
  p.x=100;p.y=0;
 }
}
if(seen.join(",")!=="0,1,2,3,5,6")throw Error("boss rotation broken "+seen);
const e={x:0,y:0,hp:100,max:100,type:0,dead:false};initRecurringBoss(e,1);
e.specialOX=0;e.specialOY=0;e.specialAngle=0;e.specialRadius=100;e.specialInner=40;e.specialWidth=10;e.specialArc=.5;e.tx=50;e.ty=0;
e.specialType=1;if(!insideBossSpecial(e,100,0)||insideBossSpecial(e,151,0))throw Error("circle");
e.specialType=2;if(!insideBossSpecial(e,50,5)||insideBossSpecial(e,50,12))throw Error("line");
e.specialType=3;if(insideBossSpecial(e,51,0)||!insideBossSpecial(e,110,0)||insideBossSpecial(e,151,0))throw Error("ring");
e.specialType=4;if(!insideBossSpecial(e,50,5)||insideBossSpecial(e,10,50))throw Error("cone");
e.specialType=5;if(!insideBossSpecial(e,120,5)||insideBossSpecial(e,100,50))throw Error("cross");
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
console.log("PASS six bosses, three phases each, locked telegraphs/dodge tests, five hit geometries, Morbius phase/aim, event counts",events.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}));
`,ctx);
