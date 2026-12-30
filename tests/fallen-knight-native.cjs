/* Native actual spawned type3 contact and retreat probes. Controlled HP and
 * exposure positions, no game source edits; not a full campaign/device test. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'));
const a=load(root,[390,844]),r=a.run;
r(`var qaHits=[],qaKnights=[],qaEnemies=[],qaOrigin;
GameEvents.on('player:hurt',q=>{if(q.kind==='contact')qaHits.push({t:time,type:q.sourceType,range:Math.hypot(q.x-q.sourceX,q.y-q.sourceY),reach:(q.enemy?.big?24:q.enemy?.type===8?15:q.enemy?.type===6?12:10)+3,terrain:!!LocationGeometry.firstBlock(map,q.sourceX,q.sourceY,q.x-q.sourceX,q.y-q.sourceY,0),damage:q.damage,hp:p.hp});});
function qaStart(h,tier){main();hero=h;level=tier;map=0;start();encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=5000;p.inv=0;p.crit=0;p.wardRank=p.rangerDodge=p.rangerReflect=0;p.leech=0;mx=my=0;keys={};time=120;enemies=[];clearProjectiles();qaHits=[];qaKnights=[];qaEnemies=[];
 for(let k=0;k<350&&(qaKnights.length<8||qaEnemies.length<28);k++){spawn();const e=enemies.pop();if(e.type===3&&!e.elite&&qaKnights.length<8)qaKnights.push(e);else if(e.type===0||e.type===1||e.type===2)qaEnemies.push(e);}
 if(qaKnights.length<8)throw Error('actual ordinary knight spawn failure');
 let found=false;for(let i=0;i<60&&!found;i++){const x=i%10*250,y=Math.floor(i/10)*250;const q=LocationGeometry.free(0,x,y,12);if(!LocationGeometry.blocked(0,q.x,q.y,12)&&!LocationGeometry.firstBlock(0,q.x,q.y,400,0,12)&&!LocationGeometry.firstBlock(0,q.x,q.y,-250,0,12)){qaOrigin={x:q.x,y:q.y};found=true;}}if(!found)throw Error('no legal open lane');Object.assign(p,qaOrigin);
}
function qaPlace(e,x,y){Object.assign(e,LocationGeometry.free(0,qaOrigin.x+x,qaOrigin.y+y,11));e.dead=false;e.frozen=0;return e;}
function qaTick(dt){time+=dt;anim+=dt;updatePlayer(dt);updateEnemies(dt);enemies=enemies.filter(e=>!e.dead);}
function qaStats(){return qaKnights.map(e=>({speed:e.speed,damage:e.damage,hp:e.max,type:e.type,big:e.big}));}
function qaWalkOut(dt,seconds){mx=1;my=0;for(let i=0;i<Math.floor(seconds/dt);i++)qaTick(dt);}
function qaActualHits(){return qaHits.every(q=>q.range<q.reach+1e-8&&!q.terrain);}
`);
const rows=[];
for(const hz of [22,60])for(const hero of [0,1,2])for(const tier of [0,1,2]){
 const dt=1/hz;
 r(`qaStart(${hero},${tier})`);let stats=JSON.parse(r('JSON.stringify(qaStats())'));A(stats.every(q=>q.speed===43&&q.type===3&&!q.big&&q.damage>0));
 // One slow pursuing type3 is unable to catch a legal straight retreat.
 r(`enemies=[qaPlace(qaKnights[0],-17,0)];var startX=p.x;qaWalkOut(${dt},3)`);A(r('qaHits.length===0&&p.x>startX+180'));let singleWalk=r('p.x-startX');
 // A stationary hero is hit only on genuine overlap. Global invulnerability
 // window bounds all contacts; no duplicate same-tick damage from a group.
 r(`qaStart(${hero},${tier});enemies=qaKnights.map((e,i)=>qaPlace(e,9*Math.cos(i*Math.PI/4),9*Math.sin(i*Math.PI/4)));for(let i=0;i<${hz}*2;i++)qaTick(${dt});`);
 A(r('qaHits.length>=1&&qaActualHits()'));A(r('qaHits.slice(1).every((q,i)=>q.t-qaHits[i].t+1e-8>=balanceProfile().inv-1e-6)'));let overlap=r('qaHits.length');
 // Actual dash does not accept contacts during its normal invulnerability.
 r(`qaStart(${hero},${tier});enemies=[qaPlace(qaKnights[0],-11,0)];p.dx=1;p.dy=0;mx=1;my=0;dash();var dashInv=p.inv,dashCD=p.dash;for(let i=0;i<Math.floor(dashInv/${dt});i++)qaTick(${dt});`);A(r('qaHits.length===0&&dashCD===runDashCooldown()&&dist(p,enemies[0])>13'));let dashInv=r('dashInv'),dashCD=r('dashCD');
 // 36 real spawned bodies behind the hero, including eight actual type3s.
 // No invisible body-block, no forced contact on physically open route.
 r(`qaStart(${hero},${tier});var arr=[...qaKnights,...qaEnemies.slice(0,28)];if(arr.length<36)throw Error('insufficient actual crowd');enemies=arr.map((e,i)=>qaPlace(e,-40-Math.floor(i/6)*22,(i%6-2.5)*22));var sx=p.x;qaWalkOut(${dt},3);`);
 A(r('qaActualHits()&&p.x>sx+180'));let crowdHits=r('qaHits.length'),crowdKnights=r('enemies.filter(e=>e.type===3).length');
 rows.push({hz,hero,tier,knightHp:stats[0].hp,knightDamage:stats[0].damage,knightSpeed:stats[0].speed,singleWalk,overlapAccepted:overlap,dashInv,dashCD,crowdHits,crowdKnights});
}
console.log(JSON.stringify({rows,cases:rows.length,checks:'actual spawn stats; open walk; overlap; global inv; dash; 36-body crowd; terrain/range'},null,2));
