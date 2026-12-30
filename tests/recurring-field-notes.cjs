const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
function setup(id,crowd=true){
 const a=load(path.resolve(__dirname,"..")),r=a.run;
 r(`main();map=${({26:4,30:5})[id]};hero=2;level=0;start();if(state==="intro")skipRunIntroduction();time=540;anim=7;p.hp=p.max=50000;p.crit=0;p.need=p.cool=1e9;p.inv=1e9;p.speed=70;p.wardRank=p.rangerDodge=p.rangerReflect=p.armor=0;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];bossSpawnCount=1;spawn(true);var b=boss;
 if(b.type!==${id})throw Error("wrong native boss "+b.type);
 var found=null;
 for(let x=-600;x<=600&&!found;x+=50)for(let y=-600;y<=600&&!found;y+=50){
  let a={x,y},z={x,y:y-100};if(LocationGeometry.blocked(map,z.x,z.y,24)||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,z.x,z.y,0,190,24)||LocationGeometry.firstBlock(map,x,y,80,0,12)||LocationGeometry.firstBlock(map,x,y,-80,0,12))continue;
  if(LocationGeometry.firstBlock(map,x,y,0,70,12)||LocationGeometry.firstBlock(map,x,y,0,-70,12)||LocationGeometry.firstBlock(map,x-85,y,170,0,12)||LocationGeometry.blocked(map,x-75,y,12)||LocationGeometry.blocked(map,x+75,y,12))continue;
  found=a;
 }
 if(!found)throw Error("no clear test lane");Object.assign(p,found);Object.assign(b,{x:p.x,y:p.y-100});
 if(${crowd})for(let i=0;i<36;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/18;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*280,p.y+Math.sin(angle)*280,12));}
 
 var starts=[],ends=[],live=[],hurts=[],intercepts=[],shatters=[];GameEvents.on("boss:siege-shell-start",v=>starts.push(v));GameEvents.on("boss:siege-shell-end",v=>ends.push(v));GameEvents.on("boss:siege-shell-stage",v=>live.push(v));GameEvents.on("boss:armor-intercept",v=>intercepts.push(v));GameEvents.on("boss:pavise-shatter",v=>shatters.push(v));GameEvents.on("player:hurt",v=>{if(v.sourceType===${id}&&v.big)hurts.push(v)});
 function tick(d){time+=d;anim+=d;updateEnemies(d);}
 function walk(at,d){const dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);mx=n>1?dx/n*Math.min(1,n/(p.speed*d)):0;my=n>1?dy/n*Math.min(1,n/(p.speed*d)):0;keys={};updatePlayer(d);}
 function trigger(d){hit(b,b.max*.45);tick(d);}
 function till(d,list){for(let i=0;i<480&&!list.length;i++)tick(d);}
 `);return a;
}
for(const id of [26,30]){
 let a=setup(id,false),r=a.run,k=id===26?'chain':'shell',dt=1/60;
 r(`trigger(${dt});var target=starts[0].safe;for(let i=0;i<420&&!ends.length;i++){walk(target,${dt});tick(${dt});}`);
 assert(r('ends.length===1&&ends[0].result==="completed"&&!ends[0].hit&&!save.guardianFieldNotes'));
 r('finish(false)');assert(r(`save.guardianFieldNotes.recurring.${k}===2`));
 assert(r(`GuardianFieldNotes.recurringMarkup().includes(${JSON.stringify(id===26?'Осадный трос':'Каменная оболочка')})`));
 assert(r('GuardianFieldNotes.settle().recurringNew===0'));
 a=setup(id,false);r=a.run;r(`trigger(${dt});hit(b,1e9);tick(${dt});finish(false)`);assert(r(`!GuardianFieldNotes.recurringRecords().${k}`));
 a=setup(id,false);r=a.run;r(`trigger(${dt});p.inv=0;till(${dt},ends);finish(false)`);assert(r(`GuardianFieldNotes.recurringRecords().${k}===1`));
 console.log('PASS',id,'actual observed vs avoided turn, persist once, cancelled death no note, no false ordinary kill credit');
}
// A normal mob has the same type ID but cannot be mistaken for a recurring
// boss entry. Existing valid guardian rows survive new recurring notes.
let a=setup(26,false),r=a.run;
r('spawn(false,26);var normal=enemies.at(-1);hit(normal,1e9);finish(false)');assert(r('!GuardianFieldNotes.recurringRecords().chain'));
a=setup(26,false);r=a.run;r('save.guardianFieldNotes={version:1,maps:{0:{1:{guardianForest:1}}},recurring:{chain:9,unknown:2,shell:1}};var initial=GuardianFieldNotes.recurringRecords()');assert(r('!initial.unknown&&!initial.chain&&initial.shell===1'));
r('trigger(1/60);var target=starts[0].safe;for(let i=0;i<420&&!ends.length;i++){walk(target,1/60);tick(1/60);}finish(false)');assert(r('save.guardianFieldNotes.maps[0][1].guardianForest===1&&save.guardianFieldNotes.recurring.chain===2&&save.guardianFieldNotes.recurring.shell===1&&!save.guardianFieldNotes.recurring.unknown'));
console.log('PASS ordinary kill, invalid saved key, compatibility with existing guardian records');
