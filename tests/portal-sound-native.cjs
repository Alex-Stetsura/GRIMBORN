/* Real engine update + audio graph. No forced reward; player physically
 * walks into shrine. Baseline and candidate run in separate processes. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline');
let clock=0,starts=[];
function param(){return {value:0,peak:0,setValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},exponentialRampToValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},linearRampToValueAtTime(v,t){this.value=v;this.peak=Math.max(this.peak,v);return this;},setTargetAtTime(v,t,k){this.value=v;this.peak=Math.max(this.peak,v);return this;},cancelScheduledValues(){}}}
function node(o={}){return Object.assign(o,{connect(next){this.next=next},disconnect(){}});}
class Audio{
 get currentTime(){return clock;}
 constructor(){this.sampleRate=44100;this.state='running';this.destination={}}
 resume(){return Promise.resolve()}
 createGain(){return node({gain:param()})}
 createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()})}
 createBiquadFilter(){return node({frequency:param(),Q:param()})}
 createBuffer(c,n,rate){const pcm=new Float32Array(n);return {getChannelData(){return pcm}}}
 createOscillator(){return node({type:'sine',frequency:param(),start(at){starts.push({at,type:'osc'})},stop(){}})}
 createBufferSource(){let o=node({playbackRate:param(),start(at,offset,duration){A(this.buffer);this.entry={at,offset,duration,filter:this.next?.frequency?.value,type:this.next?.type,peak:this.next?.next?.gain?.peak};starts.push(this.entry)},stop(t){this.entry.stop=t}});return o}
}
let h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('const ctx=vm.createContext({crypto:','const ctx=vm.createContext({AudioContext:Audio,crypto:');
const a=new Function('require','__dirname','Audio',h+';return load;')(require,__dirname,Audio)(root,[390,844]),r=a.run;
const out=[],near=(x,y)=>Math.abs(x-y)<1e-6;
const cues={nightmare:[[0,.642,620],[.045,10.322,1550],[.12,8.562,780]],fold:[[0,12.082,1720],[.035,9.442,960],[.105,6.802,2580]]};
function has(key,at,after=0){return cues[key].every(([dt,off,f])=>starts.slice(after).some(o=>near(o.at,at+dt)&&near(o.offset,off)&&o.filter===f));}
function scalarCount(key){const [dt,off,f]=cues[key][0];return starts.filter(o=>near(o.offset,off)&&o.filter===f).length;}
function use(){a.events.keydown({code:'KeyE',preventDefault(){}});a.events.keyup({code:'KeyE'});}
function snap(){return r('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,clock:time,state,portal,portalMode})');}
for(const hz of [22,60])for(const muted of [false,true]){
 a.resetSeed();clock+=20;starts=[];
 r('main();map=0;hero=0;level=2;gameSettings.music=false;gameSettings.sfx='+!muted+';start({cinematic:false});spawnCD=nextBoss=9999;p.need=p.cool=1e9;p.hp=p.max=2000;p.regen=0;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;enemies=[];spawn();time=1499.99;var dt=1/'+hz+';update(dt);var targetPortal=portal;var e=enemies[0],orig=[e.hp,e.max,e.damage];');
 A(r('portal&&!portalMode&&dist(p,portal)>=62'),'actual timed spawn');
 let before=starts.length;clock+=2;r('enterPortal();render()');A(!has('nightmare',clock,before));A(r('portal&&!portalMode'));
 r('var loops=0;while(dist(p,portal)>55&&loops++<2400){const d=dist(p,portal);mx=(portal.x-p.x)/d;my=(portal.y-p.y)/d;time+=dt;updatePlayer(dt);}mx=my=0;if(loops>=2400)throw Error("portal walk stalled")');
 A(r('dist(p,portal)<62'));clock+=2;r('pause();enterPortal()');A(!has('nightmare',clock));A(r('portal&&!portalMode'));
 r('resume()');clock+=2;before=starts.length;r('enterPortal()');A(r('portalMode&&!portal&&e.hp===orig[0]*1.65&&e.max===orig[1]*1.65&&e.damage===orig[2]*1.4'));
 A.equal(has('nightmare',clock,before),!baseline&&!muted);
 const reward=scalarCount('nightmare');r('enterPortal();render();render()');A.equal(scalarCount('nightmare'),reward);
 r('p.hp=0;update(dt)');A.equal(scalarCount('nightmare'),reward);A.equal(r('state'),'over');
 out.push({kind:'nightmare',hz,muted,sources:reward,snapshot:snap()});
}
for(const hz of [22,60])for(const muted of [false,true]){
 a.resetSeed();clock+=20;starts=[];
 r('main();map=7;hero=0;level=0;save.campaign.unlocked.fill(true);gameSettings.music=false;gameSettings.sfx='+!muted+';start({cinematic:false});encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.hp=p.max=2000;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;var dt=1/'+hz+';var q=RouteChoices.current,sq=sideQuest;var step=()=>{time+=dt;updatePlayer(dt);sideQuestUpdate(dt);RouteChoices.update(dt)};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v);mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error("walk intersects terrain");}mx=my=0;if(loops>=2400)throw Error("walk stalled");};var killTargets=e=>{for(const t of e.targets)if(!t.dead)hit(t,1e9,"normal")};var crossed=0;var offCross=GameEvents.on("abyss:quest-fold-cross",()=>crossed++);p.x=q.fork.x;p.y=q.fork.y;update(dt);walk(q.risk[0]);walk(q.risk[1]);walk(q.risk[2]);killTargets(q);walk(q.risk[3]);');
 use();A(r('q.abyss.cast'));r('var angle=q.abyss.cast.abyssJudgment.angle;walk({x:p.x-Math.sin(angle)*50,y:p.y+Math.cos(angle)*50});while(q.abyss.cast)step();walk(q.risk[4]);');
 A(r('q.phase==="done"&&sq.voidFold&&crossed===0'));A.equal(scalarCount('fold'),0,'linked only silent');
 r('p.x=sq.x;p.y=sq.y;step()');use();A(r('resolveSideQuest(sq.id,true)'));r('step();var g=sq.voidFold.geometry,at=g.points['+(hz===22?0:1)+'],partner=g.points['+(hz===22?1:0)+'],dest=partner.landing;step=()=>{time+=dt;updatePlayer(dt);updateEnemies(dt);sideQuestUpdate(dt);RouteChoices.update(dt)};for(const v of g.way[g.points.indexOf(partner)])walk(v);for(const v of g.way[g.points.indexOf(partner)].slice(0,-1).reverse())walk(v);walk(sq);for(const v of g.way[g.points.indexOf(at)])walk(v);');
 A(r('sq.phase==="active"&&dist(p,at)<2&&sq.targets.every(e=>!e.dead)'));
 r('var guard=sq.targets[1],prev={x:guard.x,y:guard.y};Object.assign(guard,dest)');clock+=2;use();A(r('!sq.voidFold.spent&&crossed===0'));A.equal(scalarCount('fold'),0);
 r('Object.assign(guard,prev);var b=sq.boss,oldWarn=b.warn,oldZones=b.specialZones,oldActive=b.specialActive;b.warn=1;b.specialZones=[{shape:"disc",x:dest.x,y:dest.y,r:28,t:0,d:1}]');clock+=2;use();A(r('!sq.voidFold.spent&&crossed===0'));
 r('b.warn=0;b.specialActive=0;b.specialZones=[];addEnemyShot({x:dest.x,y:dest.y,life:1,damage:5,vx:0,vy:0})');clock+=2;use();A(r('!sq.voidFold.spent&&crossed===0'));A.equal(scalarCount('fold'),0);
 r('clearEnemyShots();pause()');clock+=2;use();A(r('!sq.voidFold.spent&&crossed===0'));r('resume()');
 r('var crowd=[];for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),v=LocationGeometry.free(7,sq.x+Math.cos(i*.1745)*120,sq.y+Math.sin(i*.1745)*120,11);Object.assign(e,v);crowd.push(e);}var crossingSnapshot=()=>JSON.stringify({health:p.hp,inv:p.inv,burst:p.burst,targets:[...sq.targets,...crowd].map(e=>({hp:e.hp,x:e.x,y:e.y,dead:e.dead})),xp:p.xp,gold,deadline:sq.deadline});render()');
 A(r('AbyssQuestFold.prompt().includes("ПРОЙТИ")'));r('update(dt);var s0=crossingSnapshot();render()');
 clock+=4;let before=starts.length;use();A(r('sq.voidFold.spent&&crossed===1&&dist(p,dest)<.001&&crossingSnapshot()===s0&&crowd.every(e=>!e.dead)'));
 A.equal(has('fold',clock,before),!baseline&&!muted);
 const count=scalarCount('fold');r('render();render();update(dt)');use();A(r('crossed===1'));A.equal(scalarCount('fold'),count);
 r('p.hp=0;sideQuestUpdate(dt);offCross()');A.equal(scalarCount('fold'),count);
 out.push({kind:'fold',hz,muted,sources:count,snapshot:snap()});
}
console.log(JSON.stringify(out));
