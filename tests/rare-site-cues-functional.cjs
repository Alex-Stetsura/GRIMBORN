const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||root);
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const a=load(root),b=load(before),apps=[b,a],r=a.run;
const snapshot='JSON.stringify({p,time,map,level,gold,kills,state,randomEncounter,marker:encounterEventMarker(),save,encounterPlan,encounterBuffs,encounterFlight})';
function pair(s){for(const z of apps)z.run(s);A.equal(r(snapshot),b.run(snapshot));A.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);A.equal(r('Math.random()'),b.run('Math.random()'),'same RNG stream');}
function prep(i,m=0){for(const z of apps)z.resetSeed();pair(`main();hero=2;map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});spawnCD=nextBoss=999999;p.need=p.cool=1e9;p.hp=p.max=2000;enemies=[];shots=[];fx=[];time=300;anim=.18;encounterPlan=null;randomEncounter=null;gold=30;forceRandomEncounter(${i});p.x=randomEncounter.x;p.y=randomEncounter.y+72`)}
const calls=(z,code='drawRandomEncounter()')=>JSON.parse(z.capture(()=>z.run(code)));
let activeLabels=0;
for(let i=0;i<20;i++){
 prep(i);const label=r('randomEncounter.def.icon+" "+randomEncounter.def.name'),name=(z)=>calls(z).filter(q=>['fillText','strokeText'].includes(q[0])&&q[1]===label),fill=(z)=>name(z).filter(q=>q[0]==='fillText');
 pair('p.y=randomEncounter.y+180;updateRandomEncounter(.01)');A(!r('randomEncounter.near'));A.equal(fill(b).length,1);A.equal(name(a).length,0);
 pair('p.y=randomEncounter.y+179;updateRandomEncounter(.01)');A(r('randomEncounter.near'));A.equal(fill(a).length,1);A.equal(name(a).filter(q=>q[0]==='strokeText').length,1);A.equal(r('randomEncounter.phase'),'waiting');
 pair('p.y=randomEncounter.y+72;updateRandomEncounter(.01)');A.deepEqual(fill(a),fill(b));A.equal(name(a).length,2);
 pair('p.y=randomEncounter.y+180;updateRandomEncounter(.01)');A(r('randomEncounter.near'));A.equal(name(a).length,0,'previously discovered but now far label absent');
 pair('p.y=randomEncounter.y+28;updateRandomEncounter(.01)');A.equal(r('state'),'play');
 pair('p.y=randomEncounter.y+27;updateRandomEncounter(.01)');A.equal(r('state'),'encounter');A.deepEqual(name(a),name(b),'offer world label exact; actual modal identical');
 for(const z of apps)z.resetSeed();pair(`resolveRandomEncounter(randomEncounter.id,"${i===5?'banish':'accept'}");`);
 if(r('randomEncounter.phase')==='active'&&r('["defend","siege","escort"].includes(randomEncounter.mode)')){A.deepEqual(name(a),name(b));activeLabels++;}
}
A.equal(activeLabels,4);
for(let m=0;m<8;m++){
 prep(9,m);pair('p.x=randomEncounter.x;p.y=randomEncounter.y;updateRandomEncounter(.01);resolveRandomEncounter(randomEncounter.id,"accept");updateRandomEncounter(.01);var elite=randomEncounter.targets.find(v=>v.encounterElite);elite.eventImpact={x:p.x,y:p.y,radius:39};elite.eventWarn=.40');
 A.deepEqual(calls(a,'drawEncounterEnemy(elite,X(elite.x),Y(elite.y))'),calls(b,'drawEncounterEnemy(elite,X(elite.x),Y(elite.y))'),'exact actual elite warning renderer');
}
console.log('PASS 20 genuine discovery boundaries (<180), distance fade/no latched far label, <28 offer, same marker/offer/reward state and RNG, four active HP/name labels, eight regional elite warning render traces.');
