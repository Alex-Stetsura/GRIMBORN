/* Engine-owned dormant crystal conservation on actual campaign runs. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const a=new Function('require','__dirname',h+';return load;')(require,__dirname)(root,[390,844]),r=a.run;
const reset=(m=0)=>r(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=1;enemies=[];p.need=p.cool=1e9;p.hp=p.max=50000;p.inv=1e9;p.xp=0;spawnCD=nextBoss=999999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;gems=[];var target=LocationGeometry.free(map,1200,0,12);var go=(x,y)=>{p.x=x;p.y=y;mx=my=0;};var ledger=()=>{const q=GemField.snapshot();return q.storedRaw===q.restoredRaw+q.evictedRaw+q.dormantRaw&&q.stored===q.restored+q.evicted+q.dormantCount&&q.dormantCount<=GemField.limits.dormant;};`);
function move(x,y){r(`go(${x},${y})`);}
let cases=0;
for(const hz of [22,60])for(let m=0;m<8;m++){
 reset(m);r(`var g={x:target.x,y:target.y,value:4};gems=[g];go(target.x-1100,target.y);update(1/${hz});`);A(r('gems.length===0&&p.xp===0&&GemField.snapshot().dormantCount===1&&GemField.snapshot().dormantRaw===4&&ledger()'));
 // Returning to the original location only rehydrates the existing gem.
 r(`go(target.x-500,target.y);for(let i=0;i<${Math.ceil(hz*.4)};i++)update(1/${hz});`);
 A(r('gems.length===1&&gems[0]===g&&g.x===target.x&&g.y===target.y&&p.xp===0&&GemField.snapshot().dormantCount===0&&ledger()'));
 // Leave and re-enter a second time before collection; no cloned or free XP.
 r(`go(target.x-1100,target.y);update(1/${hz});go(target.x-360,target.y);for(let i=0;i<${Math.ceil(hz*.4)};i++)update(1/${hz});`);
 A(r('gems.length===1&&gems[0]===g&&GemField.snapshot().stored===2&&GemField.snapshot().restored===2&&ledger()'));
 r(`go(target.x,target.y);var earned=CursedVows.gemXP(g.value*balanceProfile().xpScale*(1+p.xpBonus)*encounterModifier("xp"));update(1/${hz});update(1/${hz});`);
 A(r('g.used&&gems.length===0&&Math.abs(p.xp-earned)<1e-8&&GemField.snapshot().dormantCount===0&&ledger()'));
 // Re-entry after collection never grants another crystal.
 r(`go(target.x-1100,target.y);update(1/${hz});go(target.x,target.y);for(let i=0;i<${Math.ceil(hz*.4)};i++)update(1/${hz});`);A(r('Math.abs(p.xp-earned)<1e-8&&gems.length===0&&ledger()'));cases++;
}
reset(6);r('var held={x:target.x,y:target.y,value:2,lateHolder:true},returnedGem={x:target.x,y:target.y,value:3,lateReturnUntil:time+10},used={x:target.x,y:target.y,value:4,used:true};gems=[held,returnedGem,used];go(target.x-1100,target.y);update(.04)');
A(r('gems.length===2&&gems.includes(held)&&gems.includes(returnedGem)&&!gems.includes(used)&&GemField.snapshot().dormantCount===0'));
r('time+=10;update(.04)');A(r('gems.length===1&&gems[0]===held&&GemField.snapshot().dormantRaw===3&&ledger()'));
reset(7);r('var far=Array.from({length:1250},(_,i)=>({x:2000+i*10,y:2000,value:1}));gems=far.slice();go(0,0);update(.04)');
A(r('gems.length===0&&GemField.snapshot().dormantCount===1200&&GemField.snapshot().evicted===50&&ledger()'));
r('go(far.at(-1).x-360,far.at(-1).y);for(let i=0;i<8;i++)update(.04)');A(r('gems.length>0&&gems.length<=350&&gems.every(g=>far.includes(g))&&new Set(gems).size===gems.length&&ledger()'));
 // Menu/retry clears all dormant crystals; permanently saved progression isn't touched.
r('main();');A(r('GemField.snapshot().dormantCount===0&&GemField.snapshot().stored===0&&gems.length===0'));r('start({cinematic:false});go(far.at(-1).x,far.at(-1).y);update(.04)');A(r('p.xp===0&&GemField.snapshot().dormantCount===0'));
 // Restoration never exceeds the live cap (including real carried protection).
reset(7);r('var dozen=Array.from({length:12},(_,i)=>({x:target.x+i*2,y:target.y,value:1}));gems=dozen.slice();go(target.x-1100,target.y);update(.04);go(target.x-450,target.y);gems=Array.from({length:349},()=>({x:p.x-350,y:p.y+250,value:1}));for(let i=0;i<5;i++)update(.04)');
A(r('gems.length<=350&&gems.filter(g=>dozen.includes(g)).length===1&&GemField.snapshot().dormantCount===11&&ledger()'));
console.log(JSON.stringify({actualMapRateCases:cases,exactObjectReuse:true,physicalCollectOnce:true,neverGrantedAtDistance:true,heldReturnProtection:true,boundedDormant:true,activeCap:true,menuRetryReset:true,physicalIPhone:false},null,2));
