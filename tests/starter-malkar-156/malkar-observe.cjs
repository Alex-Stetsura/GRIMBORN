/* One existing legal .156 route with observational telemetry only. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict');
const checkpoint=path.resolve(process.argv[2]),file=path.join(checkpoint,'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8');
const marker='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(marker));
function addon(){
 assert(process.env.BALANCE_HERO==='7'&&process.env.BALANCE_BUILD==='veilward'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='0');
 assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='blades'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&process.env.BALANCE_SEED_OFFSET==='4'&&process.env.AUDIT_MALKAR_RECALL==='1');
 patch('let ultimateUses=0;',`const malkarTelemetry={viewport:[W,H],mainCasts:0,mainAcceptedCasts:0,mainMaxDistance:0,echoBinds:0,echoWithAcceptedTarget:0,echoSeparateAcceptedTarget:0,echoMaxDistance:0,weaveAcceptedHits:0,nonVisibleWeaveAccepted:0,anchorsCreated:0,recallAttempts:0,recallSuccess:0,recallAcceptedHits:0,mainRangeMax:p.range,echoRangeMax:0,invalidMain:0,invalidEcho:0,violations:[],samples:[]};
 let malkarScope=null,accepted=[];
 const observation=(k,v)=>{if(malkarTelemetry.violations.length<12)malkarTelemetry.violations.push({k,time,...v});};
 const nativeWeave=Malkar.weave,nativeRecall=Malkar.recall;
 GameEvents.on('player:dash',()=>{if(Malkar.echo())malkarTelemetry.anchorsCreated++;});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.baseKind!=='ashasArc'||!malkarScope||!(q.appliedDamage>0))return;
  if(malkarScope==='recall'){malkarTelemetry.recallAcceptedHits++;return;}
  malkarTelemetry.weaveAcceptedHits++;
  if(!visibleCombatBody(q.enemy)){malkarTelemetry.nonVisibleWeaveAccepted++;observation('offscreen-accepted-weave',{x:q.enemy.x,y:q.enemy.y,px:p.x,py:p.y});}
  accepted.push({enemy:q.enemy,x:q.enemy.x,y:q.enemy.y});
 });
 Malkar.weave=function(e,base){
  const t=malkarTelemetry,o=Malkar.echo(),before=new Set(p.sealFx||[]),pos={x:p.x,y:p.y},oldRange=p.range,d=dist(p,e),vis=visibleCombatBody(e),anchor=o?{x:o.x,y:o.y,vis:inVisibleCombatViewport(o.x-p.x,(o.y-p.y)*.72,12,24)}:null,expectedEcho=anchor?.vis?Malkar.target(o,[],oldRange*.90):null;
  t.mainCasts++;t.mainMaxDistance=Math.max(t.mainMaxDistance,d);t.mainRangeMax=Math.max(t.mainRangeMax,oldRange);
  if(!vis||d>=oldRange+1e-8){t.invalidMain++;observation('primary',{vis,d,range:oldRange});}
  malkarScope='weave';accepted=[];let result;try{result=nativeWeave(e,base);}finally{malkarScope=null;}
  if(accepted.some(q=>q.enemy===e))t.mainAcceptedCasts++;
  for(const z of p.sealFx||[])if(!before.has(z)&&z.color==='#7cffed'&&z.r===0){
   t.echoBinds++;const distance=Math.hypot(z.tx-z.x,z.ty-z.y),range=oldRange*.90;t.echoMaxDistance=Math.max(t.echoMaxDistance,distance);t.echoRangeMax=Math.max(t.echoRangeMax,range);
   const exact=expectedEcho&&Math.hypot(z.tx-expectedEcho.x,z.ty-expectedEcho.y)<1e-7,visible=exact&&visibleCombatBody(expectedEcho);
   if(!anchor?.vis||!visible||Math.hypot(z.x-anchor.x,z.y-anchor.y)>1e-7||distance>=range+1e-8){t.invalidEcho++;observation('echo',{distance,range,visible,anchor,exact,z});}
   const actual=accepted.some(q=>q.enemy===expectedEcho);if(actual)t.echoWithAcceptedTarget++;if(actual&&expectedEcho!==e)t.echoSeparateAcceptedTarget++;
   if(t.samples.length<8&&actual&&expectedEcho!==e)t.samples.push({time,primary:{distance:d,visible:vis},echo:{distance,range,visible,anchor},accepted:true});
  }return result;
 };
 Malkar.recall=function(){const t=malkarTelemetry,start=Malkar.echo();if(start)t.recallAttempts++;malkarScope='recall';let result;try{result=nativeRecall();}finally{malkarScope=null;}if(start&&!Malkar.echo())t.recallSuccess++;return result;};
 let ultimateUses=0;`);
 patch('return {recalls,legalBudget:',`return {malkarTelemetry,recalls,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,'('+addon.toString()+')();\n'+marker),file);
