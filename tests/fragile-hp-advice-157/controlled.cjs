/* Native actual choices/contacts, controlled scenario gates. No full combat routes. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(process.argv[2]),candidate=path.resolve(process.argv[3]),out=process.argv[4];
const raw=fs.readFileSync(path.join(base,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',raw+';return load;')(require,path.join(base,'tests'));
const cases=[{id:'necromancer',hero:1,yes:true},{id:'malkar',hero:7,yes:true},{id:'selected-health',hero:1,selected:true},{id:'none-committed',hero:7,none:true},{id:'no-health-offer',hero:1,noOffer:true},{id:'paused-select',hero:7,paused:true},{id:'invalid-select',hero:1,invalid:true},{id:'stale-aborted',hero:1,stale:true},{id:'stale-same-run',hero:7,staleSame:true},{id:'no-evolution',hero:7,noEvo:true},{id:'other-hero',hero:0},{id:'other-archetype',hero:1,build:'default'},{id:'challenge',hero:1,challenge:true},{id:'expedition',hero:7,expedition:true},{id:'portal',hero:1,portal:true},{id:'unknown',hero:1,unknown:true},{id:'exit',hero:7,exit:true},{id:'win',hero:7,win:true}];
function execute(a,v){a.resetSeed();const r=a.run,hero=v.hero,build=v.build||({1:'gravebind',7:'veilward'}[hero]||'default');
 const begin=()=>r(`main();map=0;hero=${hero};level=0;save.challengeUnlocked=true;save.morbiusHero=true;HeroBuilds.choose(hero,'${build}');if(${!!v.challenge})chosenChallenge='dash';start({cinematic:false,expedition:${!!v.expedition}});spawnCD=nextBoss=9999;p.need=p.cool=1e9;encounterPlan=null;sideQuest=sideSecret=null;enemies=[];p.inv=0;`);begin();
 const offers=[];let missed=0,names=0,picked=false;
 function roll(mode){r('upgrade()');const h=a.get('panel').innerHTML,m=[...h.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g)].map(z=>({i:Number(z[1]),name:z[2].match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/)[1].trim()}));A(m.length>0);const bit=o=>o.name==='Живучесть'?1:o.name==='Закалка'?2:0;
 let mask=m.reduce((n,o)=>n|bit(o),0),choice=m.find(o=>!bit(o))||m[0];if(mode==='health'&&mask)choice=m.find(o=>bit(o));
 if(mode==='noOffer'&&mask){r('resume()');offers.push({m,uncommitted:true});return false;}
 if(mode==='noOffer'){r(`selectSkill(${choice.i})`);offers.push({m,chosen:choice});return true;}
 if(mode==='invalid'&&mask){const previous=r('JSON.stringify(p)');r('selectSkill(999)');A.equal(r('JSON.stringify(p)'),previous);A.equal(r('state'),'upgrade');r('resume()');offers.push({m,invalid:true});return true;}
 if(mode==='hold'&&mask){r('var oldChoice=selectSkill;resume()');offers.push({m,hold:true,choice});return true;}
 r(`selectSkill(${choice.i})`);A.equal(r('state'),'play');offers.push({m,chosen:choice});if(bit(choice))picked=true;else if(mask){missed++;names|=mask;}return !!mask;
 }
 if(!v.none){if(v.noOffer){for(let i=0;i<30;i++)if(roll('noOffer'))break;A(offers.at(-1).chosen&&missed===0);}
 else if(v.invalid){for(let i=0;i<30;i++)if(roll('invalid'))break;A(offers.at(-1).invalid&&missed===0);}
 else if(v.stale||v.staleSame||v.paused){for(let i=0;i<30;i++)if(roll('hold'))break;A(offers.at(-1).hold);const ix=offers.at(-1).choice.i;if(v.paused){r('pause()');const previous=r('JSON.stringify(p)');r(`oldChoice(${ix})`);A.equal(r('JSON.stringify(p)'),previous);A.equal(r('state'),'pause');r('resume()');}else{if(v.stale)begin();r(`upgrade();oldChoice(${ix})`);A.equal(r('state'),'play');}}
 else {for(let i=0;i<30;i++)if(roll('miss'))break;A(missed>0,'real shown HP card');if(v.selected){for(let i=0;i<30;i++)if(roll('health'))break;A(picked);}}
 }
 if(!v.noEvo)r('p.blades=7;p.armor=Math.max(p.armor,.14);if(!p.evoBlades&&!evolveRunWeapon("blades"))throw Error("legal fixture evolution failed");');
 if(v.portal)r('portalMode=true');
 if(v.exit)r('finish(false)');else if(v.win){r('time=1800;spawnFinalGuardian();fixtureFinalHit(boss,1e9);completeGuardianVictory()');A.equal(r('state'),'over');}else{
 r('time=900;p.hp=1;p.inv=0;enemies=[];spawn(false);var lethal=enemies.at(-1);Object.assign(lethal,{x:p.x+1,y:p.y,type:0,damage:14,speed:0,shootCD:999,nightCD:999,hit:0});');
 if(v.unknown)r('p.hp=0');else r('updateEnemies(.04)');if(r('state')!=='over')r('finish(false)');A.equal(r('state'),'over');
 }
 const report=JSON.parse(r('JSON.stringify(DeathReview.getReport())'));const state=r('JSON.stringify({p,save,time,gold,kills,state})');if(report){r('showDeathReview()');A.equal(r('JSON.stringify({p,save,time,gold,kills,state})'),state);}
 const html=a.get('panel').innerHTML;if(report){A.match(html,/onclick="backRunSummary\(\)"/);r('backRunSummary()');A.equal(r('JSON.stringify({p,save,time,gold,kills,state})'),state);A(!a.get('panel').innerHTML.includes('class="death-review"'),'existing return from death review');}
 return {id:v.id,offers,missed,names,picked,state,report,html};
}
const rows=[];for(const view of [[390,844],[844,390]]){const b=load(base,view),c=load(candidate,view);for(const v of cases){const old=execute(b,v),now=execute(c,v);A.equal(now.state,old.state,'settlement parity '+v.id);A.deepEqual(now.offers,old.offers,'actual offers parity '+v.id);const copied=now.report&&{...now.report};if(copied)delete copied.fragileHealth;A.deepEqual(copied,old.report,'report parity '+v.id);if(v.yes){A.deepEqual(now.report.fragileHealth,{maxHp:v.hero===1?110:105,missed:now.missed,names:now.names});A.match(now.html,/если выпадет/);A.match(now.html,/не причина гибели/);A.match(now.html,/Макс\. HP/);}else{A(!now.report?.fragileHealth,'suppression '+v.id);A.equal(now.html,old.html,'UI parity '+v.id);}rows.push({view,id:v.id,missed:now.missed,names:now.names,picked:now.picked,advice:now.report?.fragileHealth||null,offers:now.offers});}}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log('PASS '+rows.length+' controlled native UI/settlement gates');
