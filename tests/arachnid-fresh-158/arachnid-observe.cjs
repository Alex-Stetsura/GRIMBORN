/* One full natural normal Forest route. Existing controller; read-only event observations. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict');
const file=path.join(path.resolve(process.argv[2]),'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(anchor));
function addon(){
 assert(process.env.BALANCE_HERO==='8'&&process.env.BALANCE_BUILD==='spiderhunter'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='0');
 assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='blades'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&process.env.BALANCE_SEED_OFFSET==='4');
 patch('let ultimateUses=0;',`const arTelemetry={viewport:[W,H],stages:[{stage:0,name:Archanit.FORMS[0],time,level:p.lv,kills,size:Archanit.size(p)}],byStage:Array.from({length:4},()=>({casts:{},acceptedHits:{},acceptedDamage:{}})),maxDistance:{},maxReach:{},minInterval:{},lastCast:{},visibilityKnown:{},visibilityUnknown:{},visibilityInvalid:0,rangeInvalid:0,webBeforeStage2:0,auxBeforeStage:0,dashes:0,pounceStarts:0,pounceLands:0,pounceMinGap:null,peaks:{poison:0,stacks:0,cocoons:0,minions:0,trail:0},capViolations:0,bossVenomWebRefreshes:0,flashHeal:0,stage3MitigationHits:0,samples:[],violations:[]};
 let lastStage=0,lastPounce=0,lastFlash=null,bossRefresh=new WeakMap();
 const violation=(kind,detail)=>{if(arTelemetry.violations.length<12)arTelemetry.violations.push({kind,time,...detail});};
 GameEvents.on('weapon:cast',q=>{if(q.hero!==8||!['leinadClaw','spiderSpit','leinadWeb'].includes(q.kind))return;
  const t=arTelemetry,stage=Archanit.stage(p),b=t.byStage[stage];b.casts[q.kind]=(b.casts[q.kind]||0)+1;
  const d=q.target&&Math.hypot(q.target.x-q.origin.x,q.target.y-q.origin.y),reach=q.kind==='spiderSpit'?185+Math.min(35,Math.max(0,p.range-98)):q.kind==='leinadWeb'?LEINAD_WEB.radius:basicAttackReach();
  if(Number.isFinite(d)){t.maxDistance[q.kind]=Math.max(t.maxDistance[q.kind]||0,d);t.maxReach[q.kind]=Math.max(t.maxReach[q.kind]||0,reach);if(d>reach+1e-7){t.rangeInvalid++;violation('range',{kind:q.kind,d,reach,stage});}
   const target=enemies.find(e=>e.x===q.target.x&&e.y===q.target.y);if(target){t.visibilityKnown[q.kind]=(t.visibilityKnown[q.kind]||0)+1;if(!visibleCombatBody(target)){t.visibilityInvalid++;violation('visibility',{kind:q.kind,d,stage,target:{x:target.x,y:target.y,type:target.type,big:target.big},p:{x:p.x,y:p.y}});}}else t.visibilityUnknown[q.kind]=(t.visibilityUnknown[q.kind]||0)+1;
  }
  if(q.kind==='leinadWeb'&&stage<2)t.webBeforeStage2++;
  if(q.kind in t.lastCast){const gap=time-t.lastCast[q.kind];t.minInterval[q.kind]=Math.min(t.minInterval[q.kind]??Infinity,gap);}t.lastCast[q.kind]=time;
 });
 GameEvents.on('analytics:damage-dealt',q=>{if(q.hero!==8||q.ownerId!=='solo'||!(q.appliedDamage>0)||!['leinadClaw','spiderSpit','leinadWeb','archanitVenom','archanitBrood','archanitPounce'].includes(q.kind))return;
  const t=arTelemetry,stage=Archanit.stage(p),b=t.byStage[stage];b.acceptedHits[q.kind]=(b.acceptedHits[q.kind]||0)+1;b.acceptedDamage[q.kind]=(b.acceptedDamage[q.kind]||0)+q.appliedDamage;
  if(q.kind==='archanitBrood'&&stage<1||q.kind==='archanitPounce'&&stage<3)t.auxBeforeStage++;
 });
 GameEvents.on('player:dash',()=>{arTelemetry.dashes++;});
 GameEvents.on('player:hurt',q=>{if(Archanit.stage(p)===3&&q.appliedDamage>0)arTelemetry.stage3MitigationHits++;});
 function observeAr(){const s=p.archanit,t=arTelemetry;if(!s)return;const stage=Archanit.stage(p);if(stage!==lastStage){t.stages.push({stage,name:Archanit.FORMS[stage],time,level:p.lv,kills,size:Archanit.size(p)});lastStage=stage;}
  if(s.nextPounce>lastPounce){const at=s.nextPounce-Archanit.RULES.pounceCooldown;if(lastPounce>0)t.pounceMinGap=Math.min(t.pounceMinGap??Infinity,s.nextPounce-lastPounce);lastPounce=s.nextPounce;t.pounceStarts++;}
  if(s.flash&&s.flash!==lastFlash){if(s.flash.kind==='pounce')t.pounceLands++;if(s.flash.kind==='heal')t.flashHeal++;lastFlash=s.flash;}
  for(const [e,v] of s.poison){t.peaks.stacks=Math.max(t.peaks.stacks,v.stacks);if(v.stacks>Archanit.RULES.poisonStacks)t.capViolations++;if(e.big&&v.webbedUntil>time&&v.webbedUntil>(bossRefresh.get(e)||0)){t.bossVenomWebRefreshes++;bossRefresh.set(e,v.webbedUntil);}}
  for(const [key,n,cap] of [['poison',s.poison.size,Archanit.RULES.poisonTargets],['cocoons',s.cocoons.length,Archanit.RULES.cocoons],['minions',s.minions.length,Archanit.RULES.minions],['trail',s.trail.length,Archanit.RULES.trailMax]]){t.peaks[key]=Math.max(t.peaks[key],n);if(n>cap)t.capViolations++;}
 }
 let ultimateUses=0;`);
 patch('anim+=dt;const previous=p.hp;update(dt);','anim+=dt;const previous=p.hp;update(dt);observeAr();');
 patch('return {legalBudget:',`return {arachnidTelemetry:arTelemetry,finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')();\n'+anchor),file);
