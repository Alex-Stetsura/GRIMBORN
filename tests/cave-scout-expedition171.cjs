// Real native engine with controlled kills and legal player/escort collision.
// Directly sets only the campaign unlock prerequisite, not the expedition ledger.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),before=process.argv[2]||root,paired=path.resolve(before)!==root;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,seedState:()=>seed,run,get,storage,').replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile=null)').replace("storage.set('grimborn_3d_solo_settings_v1'","if(profile)storage.set('grimborn_3d_solo_save_v1',profile);storage.set('grimborn_3d_solo_settings_v1'");
const load=dir=>new Function('require','__dirname',h+';return load;')(require,path.join(dir,'tests'));
const hash=a=>crypto.createHash('sha256').update(a.nativeGame.getContext('2d').getImageData(0,0,a.nativeGame.width,a.nativeGame.height).data).digest('hex');
const output=process.argv[3],rows=[];
for(const hz of [22,60]){
 const view=hz===22?[390,844]:[844,390],a=load(root)(root,view),old=load(before)(before,view),r=a.run;
 const init=`encounterPlan=null;spawnCD=nextBoss=9999;p.need=1e9;p.regen=0;p.crit=0;p.damage=0;p.rate=9999;gameSettings.graphics='high';gameSettings.particles=false;gameSettings.damageNumbers=false;gameSettings.shake=false;resetArtDensity();var dt=1/${hz};var q=Expedition.snapshot();var walking=0;var clearWaves=()=>{for(const e of q.targets)if(!e.dead&&!e.big)hit(e,1e9,'normal')};var step=()=>{time+=dt;updatePlayer(dt);Expedition.update(dt);clearWaves();atlasTravel()};var walk=v=>{let loops=0;while(dist(p,v)>1.5&&loops++<2400){const dd=dist(p,v),old={x:p.x,y:p.y};mx=(v.x-p.x)/dd*Math.min(1,dd/(p.speed*dt));my=(v.y-p.y)/dd*Math.min(1,dd/(p.speed*dt));step();walking+=dist(old,p);if(LocationGeometry.blocked(map,p.x,p.y,12))throw Error('walk intersects terrain');if(state!=="play")throw Error('unexpected state '+state);if(dist(old,p)<1e-8)throw Error('walk stalled at '+JSON.stringify(old));}mx=my=0;if(loops>=2400)throw Error('walk stalled');};var idle=s=>{for(let i=0;i<Math.ceil(s/dt);i++)step()};`;
 const finder=`var findWalk=(start,end)=>{
 const size=40,rad=12,xy=(i,j)=>({x:start.x+i*size,y:start.y+j*size}),key=(i,j)=>i+","+j;
 const open=[{i:0,j:0,g:0,prev:null,score:dist(start,end)}],best=new Map([["0,0",0]]);let count=0;
 while(open.length&&count++<20000){open.sort((a,b)=>a.score-b.score);const s=open.shift(),v=xy(s.i,s.j);if(s.g!==best.get(key(s.i,s.j)))continue;
 if(dist(v,end)<size*1.6&&!LocationGeometry.firstBlock(map,v.x,v.y,end.x-v.x,end.y-v.y,rad)){const pts=[end];for(let q=s;q;q=q.prev)pts.push(xy(q.i,q.j));return {distance:s.g+dist(v,end),path:pts.reverse()};}
 for(const i of [-1,0,1])for(const j of [-1,0,1]){if(!i&&!j)continue;const ii=s.i+i,jj=s.j+j,pt=xy(ii,jj);if(Math.abs(ii)>180||Math.abs(jj)>180||LocationGeometry.firstBlock(map,v.x,v.y,pt.x-v.x,pt.y-v.y,rad)||LocationGeometry.blocked(map,pt.x,pt.y,rad))continue;const g=s.g+dist(v,pt),k=key(ii,jj);if((best.get(k)??Infinity)<=g)continue;best.set(k,g);open.push({i:ii,j:jj,g,prev:s,score:g+dist(pt,end)});}
 }return null;
 };var travel=v=>{const route=findWalk(p,v);if(!route)throw Error('no legal path '+JSON.stringify(v));for(const pt of route.path)walk(pt)};`;
 const trace=z=>z.run('JSON.stringify({p,enemies,gems,gold,save,sideQuest,sideSecret,route:RouteChoices.current,exp:Expedition.snapshot(),time,state,walking})');
 let exact=0;
 function parity(x=a,y=old){for(const z of [x,y])z.run('render()');assert.equal(trace(x),trace(y));assert.equal(hash(x),hash(y));assert.equal(x.seedState(),y.seedState());exact++;}
 function use(z=a){z.events.keydown({code:'KeyE',preventDefault(){}});z.events.keyup({code:'KeyE'});}
 function begin(z,d=0){z.resetSeed();z.run(`main();hero=2;map=1;level=${d};save.campaign.unlocked[1]=true;Expedition.open();if(!Expedition.begin())throw Error('expedition refused');`+init+finder);}
 function enter(z,choice,unlocked=false){z.run('travel(q.mine);step()');use(z);assert.equal(z.run('state'),'expedition-choice');assert.equal(z.get('panel').innerHTML.includes("Expedition.choose('scout')"),z===a&&unlocked);assert(z.run(`Expedition.choose('${choice}')&&!Expedition.choose('scout')`));}
 function escortTo(z,target){const result=z.run(`(()=>{const dest=q[${JSON.stringify(target)}],start=q.escort.travel;let frames=0,worst=0;
 while(frames++<Math.ceil(400/dt)&&state==="play"){
 const e=q.escort,n=dist(p,e),t=n>100?e:dest,nn=dist(p,t);
 if(nn>22){const old={x:p.x,y:p.y};LocationGeometry.steer(1,p,(t.x-p.x)/nn*Math.min(116*dt,nn),(t.y-p.y)/nn*Math.min(116*dt,nn),12,-1);walking+=dist(old,p);}
 clearWaves();time+=dt;anim+=dt;Expedition.update(dt);if(LocationGeometry.blocked(1,e.x,e.y,12)||LocationGeometry.blocked(1,p.x,p.y,12))throw Error('terrain overlap');
 worst=Math.max(worst,n);if(dist(p,dest)<=42&&dist(e,dest)<=64&&!LocationGeometry.firstBlock(1,p.x,p.y,dest.x-p.x,dest.y-p.y,0)&&!LocationGeometry.firstBlock(1,e.x,e.y,dest.x-e.x,dest.y-e.y,0)&&!e.waiting&&e.coverUntil<=time)break;
 }return {frames,worst,travel:q.escort.travel-start};})()`);assert(result.frames<400*hz,result);use(z);return result;}
 // First ordinary route and genuine first easy expedition: candidate/witness unchanged.
 for(const z of [a,old]){z.resetSeed();z.run('main();hero=2;map=1;level=0;save.campaign.unlocked[1]=true;start();var walking=0;for(let i=0;i<'+Math.ceil(hz*3)+';i++)update(1/'+hz+');');}
 parity();const startGold=r("save.gold");begin(a);begin(old);parity();for(const z of [a,old]){z.run('travel(q.mine);step()');use(z);}assert.equal(a.get('panel').innerHTML,old.get('panel').innerHTML);assert(!r("Expedition.choose('scout')"));for(const z of [a,old])assert(z.run("Expedition.choose('safe')"));parity();
 const first=[escortTo(a,'camp'),escortTo(old,'camp')];assert.equal(JSON.stringify(first[0]),JSON.stringify(first[1]));assert.equal(r('state'),'over');parity();assert(r('save.expeditionCave.clears===1&&save.expeditionCave.clearMask===1'));
 const expectedGold=r('save.gold'),firstSave=a.storage.get('grimborn_3d_solo_save_v1');
 // Actual same earned first-clear save loaded in a separate pair. Legacy
 // accompanied-risk route must remain exact at every main world checkpoint.
 const c=load(root)(root,view,firstSave),b=load(before)(before,view,firstSave);
 begin(c);begin(b);parity(c,b);for(const z of [c,b]){z.run('travel(q.mine);step()');use(z);assert(z.run("Expedition.choose('risk')"));}parity(c,b);
 const cp=escortTo(c,'archive'),bp=escortTo(b,'archive');assert.equal(JSON.stringify(cp),JSON.stringify(bp));parity(c,b);
 for(const z of [c,b]){z.run('var guard=q.boss;hit(guard,1e9,"normal");step()');assert(z.run('q.phase==="archive"&&q.guardDefeated'));use(z);}parity(c,b);
 const cr=escortTo(c,'camp'),br=escortTo(b,'camp');assert.equal(JSON.stringify(cr),JSON.stringify(br));parity(c,b);assert.equal(c.run('state'),'over');
 // Earned clear doesn't unlock on a higher difficulty; old malformed counts don't qualify.
 begin(a,1);a.run('travel(q.mine);step()');use();assert(!a.get('panel').innerHTML.includes("Expedition.choose('scout')")&&!r("Expedition.choose('scout')"));r('Expedition.settle(false)');
 begin(a);r('var clear=save.expeditionCave.clears;save.expeditionCave.clears=1.5;travel(q.mine);step()');use();assert(!a.get('panel').innerHTML.includes("Expedition.choose('scout')")&&!r("Expedition.choose('scout')"));r('save.expeditionCave.clears=clear;Expedition.settle(false)');
 // Fresh identical post-clear starting state for full legacy risk vs new scout route. 
 // Both wallets and ledger retained from actual first success, no scripted rank gains.
 begin(a);begin(old);assert.equal(r('save.gold'),expectedGold);assert.equal(r('JSON.stringify(save)'),old.run('JSON.stringify(save)'));
 for(const z of [a,old]){z.run('travel(q.mine);step()');use(z);}assert(a.get('panel').innerHTML.includes("Expedition.choose('scout')"));const plain=z=>z.get('panel').innerHTML.replace(/<button class="full" onclick="Expedition\.choose\('scout'\)">[\s\S]*?<\/button>/,'');assert.equal(plain(a),plain(old));assert.equal(old.get('panel').innerHTML.includes("Expedition.choose('scout')"),!paired);
 // New route snapshot at real initial site and archive guard.
 assert(r("Expedition.choose('scout')"));assert(old.run("Expedition.choose('risk')"));
 assert(r('q.scouting&&q.risk&&q.phase==="archive"&&!q.logRecovered&&!finish(true)'));
 const stationary=r('JSON.stringify({x:q.escort.x,y:q.escort.y})');
 r('travel(q.archive);step()');assert.equal(r('JSON.stringify({x:q.escort.x,y:q.escort.y})'),stationary);assert(r('q.escort.travel===0&&!q.escort.moving&&Expedition.markers()[0].name==="Архив шахты"'));use();assert(r('q.phase==="archiveGuard"&&q.boss.miniBoss&&!q.guardDefeated&&!q.logRecovered'));
 if(output){r('render()');fs.writeFileSync(path.join(output,`${hz}-scout-guard.png`),a.nativeGame.toBuffer('image/png'));}
 const legacyArchive=escortTo(old,'archive');assert(old.run('q.phase==="archiveGuard"'));if(output){old.run('render()');fs.writeFileSync(path.join(output,`${hz}-legacy-guard.png`),old.nativeGame.toBuffer('image/png'));}
 for(const z of [a,old]){z.run('var guard=q.boss;hit(guard,1e9,"normal");step()');assert(z.run('q.guardDefeated&&q.phase==="archive"&&guard.dead&&guard.killOwnerId==="solo"&&!q.logRecovered'));use(z);assert(z.run('q.logRecovered&&!finish(true)'));}
 assert.equal(r('q.phase'),'rejoin');assert.equal(old.run('q.phase'),'return');assert.equal(r('save.gold'),expectedGold);assert(r('q.escort.travel===0&&!q.scoutReturned&&Expedition.markers()[0].name==="Мастер ждёт у фонаря"'));
 const scoutArchive=r('walking');r(`var meet=Array.from({length:8},(_,i)=>({x:q.escort.x+Math.cos(i*Math.PI/4)*34,y:q.escort.y+Math.sin(i*Math.PI/4)*34})).find(t=>!LocationGeometry.blocked(1,t.x,t.y,12)&&!LocationGeometry.firstBlock(1,t.x,t.y,q.escort.x-t.x,q.escort.y-t.y,0));if(!meet)throw Error('no visible meet point');travel(meet);step()`);assert.equal(r('JSON.stringify({x:q.escort.x,y:q.escort.y})'),stationary);assert(r('!q.scoutReturned&&!finish(true)'));
 const scoutRejoin=r('walking');
 // Real health event temporarily stops rejoining; a blocked/wrong target cannot complete.
 r('p.inv=0;takeDamage(2,{sourceType:13,kind:"test"});step()');use();assert(r('q.phase==="rejoin"&&!q.scoutReturned&&q.escort.coverUntil>time'));r('idle(1.3)');
 if(output){r('render()');fs.writeFileSync(path.join(output,`${hz}-scout-rejoin.png`),a.nativeGame.toBuffer('image/png'));}
 use();assert(r('q.phase==="return"&&q.scoutReturned&&q.escort.travel===0&&!finish(true)'));
 const scoutBack=escortTo(a,'camp'),legacyBack=escortTo(old,'camp');assert(r('state==="over"&&q.settled&&!Expedition.settle(true)'));assert(old.run('state==="over"&&q.settled'));assert.equal(r('save.gold'),old.run('save.gold'));assert.equal(r('JSON.stringify(save.expeditionCave)'),old.run('JSON.stringify(save.expeditionCave)'));assert(r('save.expeditionCave.clears===2&&save.expeditionCave.risks===1'));
 const endGold=r('save.gold'),endLedger=r('JSON.stringify(save.expeditionCave)');
 // Foreign guard kills cannot recover the journal; losses never advance ledger.
 begin(a);enter(a,'scout',true);r('travel(q.archive);step()');use();assert(r('q.phase==="archiveGuard"'));r('hit(q.boss,1e9,"normal",{ownerId:"foreign"});step()');assert(r('q.phase==="archiveGuard"&&!q.guardDefeated&&!q.logRecovered&&!finish(true)'));r('Expedition.settle(false)');
 for(const type of ['exit','timeout','death']){begin(a);enter(a,'scout',true);if(type==='exit')r('pause();finish(false)');else if(type==='timeout')r('time=720;Expedition.update(dt)');else r('p.hp=0;update(dt)');assert.equal(r('state'),'over');assert.equal(r('save.gold'),endGold);assert.equal(r('JSON.stringify(save.expeditionCave)'),endLedger);}
 r('main()');assert(r('JSON.stringify(SaveTransfer.decode(SaveTransfer.exportCode()).profile.expeditionCave)===JSON.stringify(save.expeditionCave)'));
 rows.push({view,hz,reference:paired?"explicit predecessor":"self-check",exactBaselineFrames:exact,first:first[0],legacyArchive,legacyBack,scoutArchive,scoutRejoin,scoutBack,firstReward:expectedGold-startGold,riskReward:endGold-expectedGold,ledger:JSON.parse(endLedger),gates:JSON.parse(r('JSON.stringify(save.campaign)')),negativeCases:5});
}
const result=JSON.stringify(rows,null,2);console.log(result);if(output)fs.writeFileSync(path.join(output,'results.json'),result+'\n');
