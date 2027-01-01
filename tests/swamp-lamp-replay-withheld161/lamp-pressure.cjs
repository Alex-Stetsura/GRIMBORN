/* Controlled native quest pressure comparison (not human or full campaign).
   Legal approach from actual spawn via native movement-only, then full engine
   with actual quest foes/AI/attacks/holds, no ambient schedule for isolation. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/swamp-lamp-pressure";fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(process.env.EARNED_KNIGHT_PROFILE),profile=JSON.parse(src);
A.equal(crypto.createHash("sha256").update(src).digest("hex"),"23264017919a12d3ec901b074e9e074440513d879234c4f5bf016b41b9500ebf");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace(h.split("\n").find(x=>x.startsWith(" storage.set('grimborn_3d_solo_save_v1'"))," storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(profile))+");");
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const rows=[];
for(const [view,hz] of [[[390,844],22],[[844,390],60]])for(const branch of ["direct","bank"]){
 const a=load(root,view),r=a.run;
 r(`main();heroSelect();if(!selectHero(5)||hero!==5)throw Error('earned hero absent');main();openCampaignMaps();if(!selectCampaignMap(3)||!ChapterReplayChoice.select(true))throw Error('native alternate selection refused');startNormalRun(false);
 if(!sideQuest.swampLamps||!ChapterReplayChoice.activeFor(3)||p.x!==0||p.y!==0||p.speed!==70||!heroUnlocked(5))throw Error('unexpected alternate start');
 var q=sideQuest,dt=1/${hz},steps=0,pressureOn=false,pressure={time:0,contact:0,near:0,minGap:Infinity,hurt:0,damage:0,warnings:0},pathLog=[],fieldEvents=[],actualHolds=[],crossFrames=0;
 GameEvents.on('player:hurt',v=>{if(pressureOn){pressure.hurt++;pressure.damage+=v.appliedDamage;}});GameEvents.on('boss:warn',e=>{if(pressureOn&&e.questId===q.id)pressure.warnings++;});
 GameEvents.on('sidequest:complete',e=>{if(e.id==='marshLights'&&!e.secret)fieldEvents.push({kind:'quest',time,gold,xp:p.xp});});
 GameEvents.on('chapter:replay-field-complete',e=>fieldEvents.push({kind:'field',time,code:e.outcome}));
 function offerPick(){const raw=$('panel').innerHTML,m=raw.match(/onclick="selectSkill\((\d+)\)"/);if(!m)throw Error('no real offered upgrade');selectSkill(Number(m[1]));}
 function moveInput(t){const d=dist(p,t),scale=d?Math.min(1,d/(p.speed*dt)):0;mx=d?(t.x-p.x)/d*scale:0;my=d?(t.y-p.y)/d*scale:0;keys={};}
 function approach(t){const start=p.x,first=steps;while(dist(p,t)>1&&steps-first<5000){moveInput(t);time+=dt;anim+=dt;updatePlayer(dt);steps++;if(LocationGeometry.blocked(3,p.x,p.y,12))throw Error('illegal approach');}if(dist(p,t)>1)throw Error('approach stalled '+JSON.stringify([p.x,p.y,t]));}
 approach({x:-1200,y:0});approach(q);release();
 // No teleports from native spawn; local fixture intentionally suppresses
 // ambient spawns/rare encounters to isolate quest-native pursuit.
 spawnCD=9999;nextBoss=9999;encounterPlan=null;
 if(!sideQuestInteraction()||!resolveSideQuest(q.id,true))throw Error('actual quest offer/accept failed');
 const startTime=time,startHp=p.hp,startGold=gold;
 function tickTarget(t){while(state==='upgrade')offerPick();if(state!=='play')throw Error('unexpected '+state);
 moveInput(t);anim+=dt;update(dt);steps++;
 if(LocationGeometry.blocked(3,p.x,p.y,12))throw Error('illegal quest motion');
 if(p.hp<=0||q.phase==='failed')return false;
 if(pressureOn){pressure.time+=dt;let gap=Infinity;for(const e of q.targets)if(!e.dead){const g=dist(p,e)-(e.big?27:13);gap=Math.min(gap,g);}pressure.minGap=Math.min(pressure.minGap,gap);if(gap<0)pressure.contact+=dt;if(gap<15)pressure.near+=dt;const b=LocationGeometry.cell(3,-2,2).objects.find(o=>o.kind==='bogCrossing');if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h)crossFrames++;}
 return true;}
 function walk(t){const first=steps;while(dist(p,t)>1&&steps-first<2000&&q.phase==='active'){if(!tickTarget(t))break;}if(q.phase==='active'&&dist(p,t)>1)throw Error('route stalled '+JSON.stringify([p.x,p.y,t]));pathLog.push({time,x:p.x,y:p.y,goal:t});}
 function lamp(i){const pt=q.points[i];walk(pt);const t=time;while(!pt.done&&q.phase==='active'&&time-t<4){if(!tickTarget(pt))break;}if(!pt.done)throw Error('lamp failed '+i);actualHolds.push({i,time,hold:pt.hold,x:p.x,y:p.y});}
 lamp(0);pressureOn=true;
 if("${branch}"==="direct"){lamp(1);pressureOn=false;lamp(2);}
 else{walk({x:-1450,y:1952});walk({x:-1450,y:1764});lamp(2);pressureOn=false;lamp(1);}
 // Finish combat using native movement and attacks only. Same deterministic
 // visible distance/cover avoidance after whichever traversal.
 function fight(){const foes=q.targets.filter(e=>!e.dead).sort((a,b)=>dist(p,a)-dist(p,b));if(!foes.length)return p;const e=foes[0];let best={...p},score=-Infinity;
 for(let i=0;i<16;i++){const a=i*Math.PI/8,t={x:p.x+Math.cos(a)*p.speed*.32,y:p.y+Math.sin(a)*p.speed*.32};
 if(dist(t,q)>310||LocationGeometry.firstBlock(3,p.x,p.y,t.x-p.x,t.y-p.y,12))continue;
 const lead=dist(t,e),base=Math.abs(lead-70)*-1;let s=base;
 for(const f of foes){const gap=dist(t,f)-(f.big?27:13);if(gap<8)s-=80;if(gap<25)s-=18;if(f.warn>0&&f.specialZones?.some(z=>insideBossZone(z,t.x,t.y)))s-=100;}
 if(s>score){best=t;score=s;}}
 return best;}
 while(q.phase==="active"&&time-startTime<75&&p.hp>0){if(!tickTarget(fight()))break;}
 const result={branch:"${branch}",speed:p.speed,startTime,startHp,startGold,endTime:time,endHp:p.hp,gold,pressure,crossFrames,actualHolds,pathLog,fieldEvents,phase:q.phase,rewarded:q.rewarded,nativeKills:q.targets.map(e=>({type:e.type,dead:e.dead,questKilled:e.questKilled,owner:e.killOwnerId,hp:e.hp})),loreBefore:ChapterJourney.swampReplayRecord(),state};
 `);
 const result=r("JSON.stringify(result)");rows.push({view,hz,...JSON.parse(result)});fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.at(-1)));
}
