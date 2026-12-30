/* Optional recurring boss priority, actual native primary casts and cover.
   No statistics, permanent rank, secondary retarget or projectile bypass. */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..'),header=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',header+';return load;')(require,__dirname);
function start(a,hero=2,map=7){a.resetSeed();a.run(`main();hero=${hero};map=${map};level=0;save.campaign.unlocked.fill(true);save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};start({cinematic:false});p.hp=p.max=2000;p.crit=0;p.damage=35;p.need=1e9;p.cool=0;spawnCD=nextBoss=9999;enemies=[];gameSettings.particles=false;time=360;bossSpawnCount=0;spawn(true);var g=boss;Object.assign(p,{x:0,y:0,dx:1,dy:0});Object.assign(g,{x:80,y:0,attack:999});spawn(false);var m=enemies.at(-1);Object.assign(m,{x:1,y:55,frozen:100});var casts=[],received=[],auditSubscribed;if(!auditSubscribed){auditSubscribed=true;GameEvents.on('weapon:cast',v=>casts.push({kind:v.kind,target:v.target,angle:v.angle}));GameEvents.on('analytics:damage-dealt',v=>received.push({kind:v.kind,target:v.enemy===g?'boss':v.enemy===m?'ordinary':'other',damage:v.appliedDamage,ultimate:v.ultimate}));}`);}
function trigger(a){a.run('var ghp=g.hp,mhp=m.hp;updateWeapons(.04);for(let i=0;i<35;i++)updatePlayerShots(.04)');}
const rows=[];
for(const viewport of [[320,568],[390,844],[844,390]]){const a=load(root,viewport),r=a.run;
 for(let hero=0;hero<10;hero++){
  start(a,hero);A(r('!RecurringPrimaryFocus.selected()&&!RecurringPrimaryFocus.toggle(true)&&RecurringPrimaryFocus.choose(m)===m'));
  r('pause();pauseTab("build")');A.match(a.get('panel').innerHTML,/ЦЕЛЬ ОСНОВНОЙ АТАКИ/);const before=r('JSON.stringify({damage:p.damage,range:p.range,rate:p.rate,hp:p.hp,max:p.max,armor:p.armor,xp:p.xp,gold,cool:p.cool,save})');A(r('RecurringPrimaryFocus.toggle(true)&&RecurringPrimaryFocus.selected()'));A.equal(r('JSON.stringify({damage:p.damage,range:p.range,rate:p.rate,hp:p.hp,max:p.max,armor:p.armor,xp:p.xp,gold,cool:p.cool,save})'),before);A.match(a.get('panel').innerHTML,/◎ БОСС · ФОКУС/);r('resume()');A(r('RecurringPrimaryFocus.choose(m)===g'),`hero ${hero} ${viewport}`);
  trigger(a);A(r('g.hp<ghp&&casts.some(v=>v.target&&Math.hypot(v.target.x-g.x,v.target.y-g.y)<1e-8)'),`native focus ${hero}`);rows.push({hero,viewport,actualDamage:r('ghp-g.hp')});
  r('p.cool=999;update(.001)');A.match(a.get('boss').textContent,/◎ #1/);
 }
 start(a);r('pause();RecurringPrimaryFocus.toggle(true);resume();g.x=basicAttackReach()+1');A(r('RecurringPrimaryFocus.choose(m)===m'));
 r('g.x=80;g.immortalBy=m');A(r('RecurringPrimaryFocus.choose(m)===m'));r('g.immortalBy=null;p.range=600;g.x=W/2+55');A(r('RecurringPrimaryFocus.choose(m)===m'));
 r('var column=LocationGeometry.cell(7,0,0).blocks.find(o=>o.kind==="abyssColumn");Object.assign(p,{x:column.x-35,y:column.y+column.h/2});Object.assign(g,{x:column.x+column.w+35,y:p.y});Object.assign(m,{x:p.x-30,y:p.y+25})');A(r('LocationGeometry.projectileBlock(map,p.x,p.y,g.x-p.x,g.y-p.y,1)&&RecurringPrimaryFocus.choose(m)===m'));
 // A closer ordinary body remains a real projectile intercept, even when
 // the intended primary target is the boss behind it.
 r('Object.assign(p,{x:0,y:0});Object.assign(g,{x:100,y:0});Object.assign(m,{x:45,y:0});p.cool=0;casts=[];received=[]');trigger(a);A(r('g.hp===ghp&&m.hp<mhp&&casts[0].target.x===g.x'));
 start(a);r('pause();RecurringPrimaryFocus.toggle(true);resume();spawn(true);var h=boss;Object.assign(h,{x:60,y:0})');A(r('RecurringPrimaryFocus.choose(m)===h'));r('h.immortalBy=m');A(r('RecurringPrimaryFocus.choose(m)===g'));
 // Secondary casts and RNG exact if primary remains on cooldown.
 const sec='p.cool=999;p.fire=1;p.fireCD=0;p.bolt=1;p.boltCD=0;p.ice=1;p.iceCD=0;p.spear=1;p.spearCD=0';const sig='JSON.stringify({casts,received,hp:[g.hp,m.hp],cool:p.cool,fireCD:p.fireCD,boltCD:p.boltCD,gold,xp:p.xp,rng:Math.random()})';start(a);r(sec);trigger(a);const native=r(sig);start(a);r('pause();RecurringPrimaryFocus.toggle(true);resume();'+sec);trigger(a);A.equal(r(sig),native);
 start(a);r('pause();RecurringPrimaryFocus.toggle(true);resume();p.challenge={id:"fixture"}');A(r('!RecurringPrimaryFocus.selected()&&RecurringPrimaryFocus.choose(m)===m'));r('p.challenge=null;window.CampaignCoop={active:true}');A(r('!RecurringPrimaryFocus.selected()&&RecurringPrimaryFocus.choose(m)===m'));r('delete window.CampaignCoop');
 start(a);r('pause();RecurringPrimaryFocus.toggle(true);resume();finish(false)');A(r('!p.recurringPrimaryFocus&&!Object.hasOwn(save,"recurringPrimaryFocus")'));start(a);A(r('!p.recurringPrimaryFocus'));
}
console.log(JSON.stringify({rows,actualNativePrimary:rows.length,rangeAndVisibility:true,physicalProjectileIntercept:true,nearestBoss:true,secondaryAndDefaultUnchanged:true,noPersistentRank:true},null,2));
