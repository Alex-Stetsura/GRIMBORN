// Actual player input coordinates and native geometry; controlled no-combat
// proof (updatePlayer and Expedition.update, deliberately no enemy AI tick).
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]),out=process.argv[3]||'/tmp/grimborn-swamp-variation';fs.mkdirSync(out,{recursive:true});
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=(dir,view)=>new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests'))(dir,view);
const hash=cv=>crypto.createHash('sha256').update(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data).digest('hex');
function init(z,mapId,hero,clears){z.resetSeed();z.run(`main();map=${mapId};hero=${hero};level=0;save.campaign.unlocked.fill(true);save.challengeHeroes[5]=true;save.gold=0;save.midas=false;save.expeditionSwamp=${clears===null?'undefined':JSON.stringify({clears,risks:0,best:clears?1:0,clearMask:clears?1:0,riskMask:0})};gameSettings.graphics='high';gameSettings.particles=false;gameSettings.shake=false;resetArtDensity();start({expedition:true,cinematic:false});`);}
const sig='JSON.stringify({q:Expedition.snapshot(),p,save,time,anim,markers:Expedition.markers(),state,spawnCD,nextBoss})';
const metrics=[];
for(const [view,hz] of [[[390,844],22],[[844,390],60]]){
 // Compare first route and other seven expeditions after actual initialization;
 // normal map parity is independently tested in existing swamp-expedition.cjs.
 const a=load(root,view),old=load(before,view),r=a.run;
 for(const [m,c] of [[3,null],[3,0],[3,2],[0,1],[1,1],[2,1],[4,1],[5,1],[6,1],[7,1]]){
  for(const z of [a,old])init(z,m,0,c);
  A.equal(a.run(sig),old.run(sig),`state exact ${m}/${c}`);A.equal(a.run('Math.random()'),old.run('Math.random()'),`RNG exact ${m}/${c}`);for(const z of [a,old])z.run('render()');A.equal(hash(a.nativeGame),hash(old.nativeGame),`native first frame exact ${m}/${c}`);
 }
 for(const z of [a,old]){init(z,3,0,null);z.run('render()');} A.equal(hash(a.nativeGame),hash(old.nativeGame),'first expedition native pixels exact');
 for(const id of [0,1,2,5]){
  const z=load(root,view),r=z.run;init(z,3,id,null);
  r(`var q=Expedition.snapshot();var dt=1/${hz};var speed0=p.speed;var steps=0;var walks=[];var captureAt=null,captureDone=false;var routeTrail=[];var trailOn=false;
   function setCapture(){const o=LocationGeometry.cell(3,q.lamps[0].x>0?0:-1,q.lamps[0].x>0?-1:1).objects.find(o=>o.kind==="bogCrossing");captureAt={x:o.x+o.w/2,y:o.y+o.h/2};captureDone=false;}
   function tickTo(t){const before=q.flame,carrying=q.phase==="carrying";const d=dist(p,t);if(d>1e-8){const scale=Math.min(1,d/(p.speed*dt));mx=(t.x-p.x)/d*scale;my=(t.y-p.y)/d*scale;}else mx=my=0;keys={};time+=dt;anim+=dt;updatePlayer(dt);Expedition.update(dt);steps++;if(trailOn&&steps%Math.max(1,Math.round(.25/dt))===0)routeTrail.push([Math.round(p.x*100)/100,Math.round(p.y*100)/100,q.phase,q.index]);if(LocationGeometry.blocked(3,p.x,p.y,12))throw Error('player blocked');if(p.speed!==speed0)throw Error('speed changed');if(carrying&&q.phase==="carrying"&&Math.abs(q.flame-(before-dt*(q.wet?1.6:1)))>1e-8)throw Error('native flame decay mismatch');if(captureAt&&!captureDone&&q.phase==="carrying"&&q.index===1&&dist(p,captureAt)<5){render();captureDone=true;}}
   function walk(t,close=1){const begin=time,len=dist(p,t),prev=steps;while(dist(p,t)>close&&steps-prev<12000){tickTo(t);if(q.phase==='recover'&&q.index!==3&&dist(p,t)>42)throw Error('flame out in expected dry approach '+q.index);}mx=my=0;if(steps-prev>=12000)throw Error('stuck '+JSON.stringify([p.x,p.y,t]));walks.push({from:len,seconds:time-begin,end:[p.x,p.y]});}
   function clickSite(){if(!Expedition.offer())throw Error('interaction not offered '+q.phase+' '+q.index+' '+JSON.stringify([p.x,p.y,Expedition.markers()]));}
   function approach(){walk(q.lamps[2].x>0?q.lamps[1]:q.lamps[2]);if(q.lamps[2].x<0)walk(q.lamps[1]);walk(q.lamps[0]);}
   function carryPair(){clickSite();const first=q.flameMax;if(first!==15||q.targets.length!==4)throw Error("first leg allowance/wave");walk(q.lamps[1]);const remain1=q.flame;clickSite();const second=q.flameMax;if(second!==15||q.targets.length!==8)throw Error("second leg allowance/wave");walk(q.lamps[2]);const remain2=q.flame;clickSite();clickSite();return {first,second,remain1,remain2};}
   function backRisk(){for(const s of q.riskPath.slice().reverse())walk(s);walk(q.lamps[2]);walk(q.camp);clickSite();}
   function returnSafe(){walk(q.camp);clickSite();}
   function riskGuided(){const begin=time;let targets=[],last=null,c=0;while(!Expedition.markers().length||dist(p,q.lamps[3])>1){let t=Expedition.markers()[0];if(!t)throw Error('no target');const k=t.x+':'+t.y;if(k!==last){last=k;targets.push(k);}tickTo(t);if(q.phase==='recover')throw Error('risk flame expired '+JSON.stringify({p:[p.x,p.y],targets,left:q.flame,wet:q.wetTime}));if(++c>2000)throw Error('stuck following marker '+JSON.stringify({p:[p.x,p.y],targets}));}const atLamp=q.flame;for(let i=0;i<Math.ceil(2.4/dt);i++)tickTo(q.lamps[3]);if(q.phase==='recover')throw Error('risk flame expired during hold');return {targets,atLamp,afterHold:q.flame,seconds:time-begin,wet:q.wetTime,held:q.finalHold};}`);
  const speed=r('p.speed');
  A.equal(speed,{0:72,1:78,2:91,5:70}[id]);
  // Old first route: start from natural spawn, walk both sites and back.
  r('approach()');if(id===0)r('setCapture()');const oldPair=r('JSON.stringify(carryPair())');if(id===0){A(r('captureDone'));fs.writeFileSync(path.join(out,view[0]+'-old-crossing.png'),z.nativeGame.toBuffer('image/png'));r('captureAt=null');}A(r('Expedition.choose("safe")'));r('returnSafe()');A(r('state==="over"&&save.expeditionSwamp.clears===1&&save.expeditionSwamp.risks===0'));
  A.equal(r('save.gold'),r('Economy.amount(20,3,false,false)|0'));
  A(r('!Expedition.settle(true)'));
  const oddLedger=r('JSON.stringify(save.expeditionSwamp)'),oddGold=r('save.gold');
  for(const end of ['death','exit','timeout']){A(r('Expedition.begin()'));r('q=Expedition.snapshot()');A(r('q.lamps[0].x===-400&&q.lamps[0].y===1475'));
   if(end==='death')r('p.hp=0;update(.04)');else if(end==='exit')r('pause();finish(false)');else r('time=720;Expedition.update(.04)');
   A.equal(r('state'),'over');A.equal(r('JSON.stringify(save.expeditionSwamp)'),oddLedger);A.equal(r('save.gold'),oddGold);
  }
  A(r('Expedition.begin()'));r('q=Expedition.snapshot()');A(r('q.lamps[0].x===-400&&q.lamps[0].y===1475&&q.lamps[3].x===-760&&q.lamps[3].y===-840'));
  A(r('LocationGeometry.firstBlock(3,q.lamps[2].x,q.lamps[2].y,q.lamps[3].x-q.lamps[2].x,q.lamps[3].y-q.lamps[2].y,12).o.id==="3:-1:-1:0"'));
  A(r('q.lamps.every(o=>!LocationGeometry.blocked(3,o.x,o.y,45))'));
  // Actual alternate route: no teleport. First path after a successful return.
  if(id===0)r('routeTrail=[[p.x,p.y,q.phase,q.index]];trailOn=true');r('approach()');if(id===0)r('setCapture()');
  if(id===0){
   // Read old save in the same schema; legal accepted hit drains flame exactly,
   // then real relight from the last Beacon after expiry, no duplicate pursuit.
   r('clickSite();var spawnCount=q.targets.length;var f=q.flame;p.inv=0;takeDamage(2)');A(r('spawnCount===4&&f===15&&Math.abs(q.flame-(f-2.6))<1e-8&&q.hitLoss===2.6'));r('f=q.flame;takeDamage(2)');A(r('f===q.flame'));
   r('while(q.phase==="carrying")tickTo(p)');A(r('q.phase==="recover"&&q.flame===0'));r('clickSite()');A(r('q.relights===1&&q.targets.length===spawnCount&&q.flame===15'));r('walk(q.lamps[1]);clickSite()');A(r('q.flameMax===15&&q.targets.length===8'));r('walk(q.lamps[2]);clickSite();clickSite()');
  }
  else r('carryPair()');
  if(id===0){A(r('captureDone'));fs.writeFileSync(path.join(out,view[0]+'-new-crossing.png'),z.nativeGame.toBuffer('image/png'));r('captureAt=null');}
  A(r('q.litCount===2&&q.phase==="choice"&&state==="expedition-choice"'));
  A(r('Expedition.choose("risk")&&q.flameMax===18&&q.targets.length===17'));
  const risk=JSON.parse(r('JSON.stringify(riskGuided())'));console.log('risk',view,hz,id,speed,risk);
  A(risk.afterHold>0);A.equal(risk.held,2.4);if(id===0){r('render()');fs.writeFileSync(path.join(out,view[0]+'-new-risk-final.png'),z.nativeGame.toBuffer('image/png'));}
  r('clickSite()');A(r('q.litCount===3&&q.phase==="return"'));
  r('backRisk()');A(r('state==="over"&&save.expeditionSwamp.clears===2&&save.expeditionSwamp.risks===1'));if(id===0){r('routeTrail.push([p.x,p.y,q.phase,q.index]);trailOn=false');fs.writeFileSync(path.join(out,view[0]+'-new-trail.json'),r('JSON.stringify({trail:routeTrail,camp:q.camp,lamps:q.lamps,riskPath:q.riskPath})'));}
  A.equal(r('save.gold'),r('(Economy.amount(20,3,false,false)|0)+(Economy.amount(4+16,3,false,false)|0)'));
  // Same actual original risk path for comparison, then alternate safe return.
  A(r('Expedition.begin()'));r('q=Expedition.snapshot()');A(r('q.lamps[0].x===400&&q.lamps[0].y===-983'));
  if(id===0)r('routeTrail=[[p.x,p.y,q.phase,q.index]];trailOn=true');r('approach();carryPair()');A(r('Expedition.choose("risk")&&q.flameMax===18&&q.targets.length===17'));
  const oldRisk=JSON.parse(r('JSON.stringify(riskGuided())'));console.log('old risk',view,hz,id,speed,oldRisk);
  A(oldRisk.afterHold>0);if(id===0){r('render()');fs.writeFileSync(path.join(out,view[0]+'-old-risk-final.png'),z.nativeGame.toBuffer('image/png'));}r('clickSite();backRisk()');A(r('state==="over"&&save.expeditionSwamp.clears===3&&save.expeditionSwamp.risks===2'));if(id===0){r('routeTrail.push([p.x,p.y,q.phase,q.index]);trailOn=false');fs.writeFileSync(path.join(out,view[0]+'-old-trail.json'),r('JSON.stringify({trail:routeTrail,camp:q.camp,lamps:q.lamps,riskPath:q.riskPath,objects:LocationGeometry.query(3,-1450,-1120,1450,1650,false)})'));}
  A(r('Expedition.begin()'));r('q=Expedition.snapshot()');A(r('q.lamps[0].x===-400&&q.lamps[0].y===1475'));
  r('approach();carryPair()');A(r('Expedition.choose("safe")'));r('returnSafe()');A(r('state==="over"&&save.expeditionSwamp.clears===4&&save.expeditionSwamp.risks===2'));
  A.equal(r('save.gold'),r('(Economy.amount(20,3,false,false)|0)+(Economy.amount(4+16,3,false,false)|0)+(Economy.amount(4+4,3,false,false)|0)+(Economy.amount(4,3,false,false)|0)'));
  // On even clear old route; fail/abort/timeout on that run do not advance.
  const ledger=r('JSON.stringify(save.expeditionSwamp)'),gold=r('save.gold');
  for(const end of ['death','exit','timeout']){A(r('Expedition.begin()'));r('q=Expedition.snapshot()');A(r('q.lamps[0].x===400&&q.lamps[0].y===-983'));
   if(end==='death')r('p.hp=0;update(.04)');else if(end==='exit')r('pause();finish(false)');else r('time=720;Expedition.update(.04)');
   A.equal(r('state'),'over');A.equal(r('JSON.stringify(save.expeditionSwamp)'),ledger);A.equal(r('save.gold'),gold);
  }
  r('main()');A(r('JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionSwamp)===JSON.stringify(save.expeditionSwamp)'));
  metrics.push({view,hz,hero:id,speed,oldPair:JSON.parse(oldPair),risk,oldRisk,steps:r('steps'),normalMapOtherParity:true,settled:true,ledger:JSON.parse(ledger),gold});
 }
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(metrics,null,2)+'\n');
console.log(`PASS ${metrics.length} controlled native routes, actual speeds, real safe/risk settlement and failed/abort persistence`);
