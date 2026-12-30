const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),app=load(root),r=app.run;
r(`var fills=0,spills=0,pours=0,cartAwards=0;GameEvents.on('village:water-filled',()=>fills++);GameEvents.on('village:water-spilled',()=>spills++);GameEvents.on('village:cart-cleansed',()=>pours++);GameEvents.on('sidequest:complete',q=>{if(q.id==='bloodDebt'&&!q.secret)cartAwards++});`);
function init(hero,hz){r(`main();hero=${hero};map=2;level=0;start();encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;var q=sideQuest;var dt=1/${hz};var go=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<1500){let d=dist(p,v);mx=(v.x-p.x)/d*Math.min(1,d/(p.speed*dt));my=(v.y-p.y)/d*Math.min(1,d/(p.speed*dt));time+=dt;updatePlayer(dt);sideQuestUpdate(dt);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');}mx=my=0;if(loops>=1500)throw Error('walk stalled');};var walk=(name,back)=>{for(const pt of back?q.cart[name].slice().reverse():q.cart[name])go(pt);};fills=spills=pours=cartAwards=0;p.x=q.x;p.y=q.y;sideQuestUpdate(dt);if(!sideQuestInteraction()||!resolveSideQuest(q.id,true))throw Error('offer');sideQuestUpdate(dt);`);assert(r('q.cart&&q.cart.load&&q.targets.length===3&&q.phase==="active"'));}
const rows=[];
for(const hz of [22,60])for(const hero of [0,2])for(const route of ['short','long']){
 init(hero,hz);assert(r('q.cart.short.length===5&&q.cart.long.length===5&&q.cart.water===0&&q.hold===0'));
 assert(!r('VillageCart.interact()'));assert(r('q.cart.cart.kind==="brokenCart"&&q.cart.well.kind==="villageWell"&&LocationGeometry.firstBlock(2,q.cart.pour.x,q.cart.pour.y,q.cart.load.x-q.cart.pour.x,q.cart.load.y-q.cart.pour.y,12)'));
 r(`var baseXP=p.xp;for(const e of q.targets)hit(e,1e9,'normal');var depart=time;walk('${route}',false);sideQuestUpdate(dt);`);
 assert(r('gold===0&&q.phase==="active"&&VillageCart.prompt().includes("НАБРАТЬ")&&sideQuestInteraction()&&q.cart.water===2&&fills===1&&!VillageCart.interact()'));
 const render=app.capture(()=>r('VillageCart.drawCarry(q)'));assert(render.includes('ellipse')&&render.includes('arc'));
 if(route==='short'){
  r(`p.inv=0;takeDamage(8,{kind:'contact',sourceTitle:'fixture'});p.inv=0;takeDamage(8,{kind:'contact',sourceTitle:'fixture'});`);
  assert(r('q.cart.water===0&&spills===2&&!q.rewarded&&VillageCart.prompt().includes("НАБРАТЬ")&&sideQuestInteraction()&&q.cart.water===2'));
 }else{r(`p.inv=1;takeDamage(8,{kind:'contact'})`);assert(r('q.cart.water===2&&spills===0'));r(`p.inv=0;takeDamage(8,{kind:'contact'});`);assert(r('q.cart.water===1&&spills===1'));}
 r(`walk('${route}',true);sideQuestUpdate(dt);`);assert(r('VillageCart.prompt().includes("ОБМЫТЬ")&&sideQuestInteraction()&&q.cart.cleansed&&q.cart.water===0&&pours===1'));
 r('sideQuestUpdate(dt);');assert(r('q.phase==="done"&&q.rewarded&&cartAwards===1&&gold===Economy.amount(35)&&p.xp===baseXP+16&&!VillageCart.interact()&&!sideQuestGrant(q)'));
 rows.push({hz,hero,route,seconds:r('time-depart'),reward:r('gold'),spills:r('spills')});
}
for(const hz of [22,60]){
 init(0,hz);r(`walk('short',false);sideQuestUpdate(dt);sideQuestInteraction();walk('short',true);sideQuestUpdate(dt);sideQuestInteraction();sideQuestUpdate(dt);`);assert(r('q.cart.cleansed&&!q.rewarded&&q.phase==="active"&&q.targets.every(e=>!e.dead)'));
 r('for(const e of q.targets)hit(e,1e9,"normal");sideQuestUpdate(dt)');assert(r('q.rewarded&&cartAwards===1'));
 init(0,hz);r(`walk('short',false);sideQuestUpdate(dt);sideQuestInteraction();p.hp=0;finish(false);`);assert(r('q.phase==="failed"&&!q.rewarded&&q.targets.every(e=>e.dead)&&cartAwards===0&&!VillageCart.interact()'));
 init(0,hz);r('p.x+=650;sideQuestUpdate(dt)');assert(r('q.phase==="failed"&&!q.rewarded&&cartAwards===0&&gold===0'));
 init(0,hz);r('time=q.deadline+.01;sideQuestUpdate(dt)');assert(r('q.phase==="failed"&&!q.rewarded&&cartAwards===0&&gold===0'));
 init(0,hz);assert(r('!q.cart.cleansed&&q.cart.water===0&&!q.rewarded&&gold===0'));
}
console.log(JSON.stringify({nativeRoutes:rows,cleanseBeforeDefeat:true,death:true,rangeFailure:true,deadline:true,replay:true,unchangedReward:true},null,2));
