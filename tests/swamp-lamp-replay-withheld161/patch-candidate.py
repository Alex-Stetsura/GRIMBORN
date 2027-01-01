from pathlib import Path
src=Path('gb-replay-audit-161/runtime/src')
dst=Path('gb-swamp-lamps-replay-161/src')
def edit(name,replacements,append=''):
 p=dst/name;s=(src/name).read_text()
 for old,new in replacements:
  assert old in s,(name,old[:150]);s=s.replace(old,new,1)
 if p.is_symlink():p.unlink()
 p.write_text(s+append)
edit('swamp-crossing.js',[],append='''

// The post-clear alternative Swamp commission uses another native boardwalk,
// not the chain fork or either expedition. Existing side quest still owns
// its 75s timer, three independent 1.2s holds, enemy stats and sole reward.
const SwampLampQuest=(()=>{
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function layout(){
  const cell=LocationGeometry.cell(3,-2,2),cross=cell.objects.find(o=>o.kind==="bogCrossing");
  const pool=cell.blocks.find(o=>o.kind==="bogPool"&&o.x+o.w===cross?.x&&o.y===cross?.y);
  if(!cross||!pool||cross.w!==152||cross.h!==70)return null;
  const x=cross.x+cross.w/2,y=cross.y+cross.h/2,west=pool.x-20;
  const a={x,y:y+94,label:"Южный светильник"},b={x,y:y-94,label:"Светильник у настила"},v={x:x-130,y:y-94,label:"Северный светильник"};
  const short=[a,b,v],long=[a,{x:west,y:a.y},{x:west,y:b.y},v,b];
  const defenders=[{x:x+2,y:y-28,type:21},{x:x-34,y:y+15,type:21},{x:x+34,y:y+15,type:21}];
  const clear=path=>path.every((pt,i)=>d(pt,a)<330&&!LocationGeometry.blocked(3,pt.x,pt.y,15)&&(!i||!LocationGeometry.firstBlock(3,path[i-1].x,path[i-1].y,pt.x-path[i-1].x,pt.y-path[i-1].y,15)));
  const block=LocationGeometry.firstBlock(3,a.x,a.y,v.x-a.x,v.y-a.y,12);
  if(!clear(short)||!clear(long)||block?.o?.id!==pool.id||defenders.some((g,i)=>LocationGeometry.blocked(3,g.x,g.y,i===0?24:11)))return null;
  return {x:a.x,y:a.y,points:[a,b,v],defenders};
 }
 function prepare(q){
  if(map!==3||!ChapterReplayChoice.activeFor(3)||q?.def.id!=="marshLights"||q.phase!=="waiting")return false;
  const a=layout();if(!a)return false;q.x=a.x;q.y=a.y;q.swampLamps=a;return true;
 }
 function draw(q){
  if(!q?.swampLamps||q.phase!=="active")return;
  for(const a of q.points){const x=X(a.x),y=Y(a.y);if(x<-50||x>W+50||y<-50||y>H+50)continue;SwampBeaconArt.draw(c,a.done?"lit":"unlit",x,y,29);}
 }
 function markers(q){return q?.phase==="active"?q.points.filter(a=>!a.done).map(a=>({...a,color:"#aace81",symbol:"◇",name:a.label,track:true})):[];}
 function status(q){const a=q.points.find(a=>!a.done&&a.hold>0);return " · СВЕТИЛЬНИКИ "+q.points.filter(v=>v.done).length+"/3"+(a?" · ЗАЖИГАЕШЬ "+Math.min(100,Math.floor(a.hold/1.2*100))+"%":"");}
 return Object.freeze({layout,prepare,draw,markers,status});
})();
''')
edit('cathedral-chimes.js',[
 ('[0,1,2,4,5].includes(id)','[0,1,2,3,4,5].includes(id)'),
 ('||id===4&&!!RouteChoices.layout(4)','||id===3&&!!SwampLampQuest.layout()||id===4&&!!RouteChoices.layout(4)'),
 ('village=id===2,fortress=id===4,head=','village=id===2,swamp=id===3,fortress=id===4,head='),
 ('village?"Свидетели — прежнее поручение. Долг могильщика — принеси воду к повозке и упокой стражу; запись после победы Хранителя, без дополнительного золота.":fortress?', 'village?"Свидетели — прежнее поручение. Долг могильщика — принеси воду к повозке и упокой стражу; запись после победы Хранителя, без дополнительного золота.":swamp?"Цепь — прежнее поручение. Огни — зажги три светильника у переправы и упокой стражей. Запись после победы Хранителя, без дополнительного золота.":fortress?'),
 ('village?"СВИДЕТЕЛИ":fortress?', 'village?"СВИДЕТЕЛИ":swamp?"ЦЕПЬ БОЛОТНИКА":fortress?'),
 ('village?"ДОЛГ МОГИЛЬЩИКА":fortress?', 'village?"ДОЛГ МОГИЛЬЩИКА":swamp?"ОГНИ НА ТРЯСИНЕ":fortress?'),
 ('map===2?" · Долг могильщика":map===4?', 'map===2?" · Долг могильщика":map===3?" · Огни на трясине":map===4?')
])
edit('route-choice.js',[
 ('route=paths&&!chosenChallenge&&!Expedition.active()?','if(map===3&&ChapterReplayChoice.activeFor(3))SwampLampQuest.prepare(sideQuest);\n  route=paths&&!chosenChallenge&&!Expedition.active()?')
])
edit('side-quests.js',[
 ('q.necropolis?"Пройди в царский склеп.', 'q.swampLamps?"Зажги три утонувших светильника на обоих берегах. По настилу быстрее, но там стражи; вдоль западной насыпи дольше. Оставайся рядом с каждым огнём, пока он не разгорится. Прогони Топяного удава и двух утопленников.":q.necropolis?"Пройди в царский склеп.'),
 ('if(q.necropolis)NecropolisEpitaphs.prepare(q);else if(q.def.mode==="collect")','if(q.necropolis)NecropolisEpitaphs.prepare(q);else if(q.swampLamps)q.points=q.swampLamps.points.map(a=>({...a,done:false,hold:0}));else if(q.def.mode==="collect")'),
 ('q.necropolis?{x:q.necropolis.defenders[0].x,y:q.necropolis.defenders[0].y}:LocationGeometry.free','q.necropolis?{x:q.necropolis.defenders[0].x,y:q.necropolis.defenders[0].y}:q.swampLamps?{x:q.swampLamps.defenders[0].x,y:q.swampLamps.defenders[0].y}:LocationGeometry.free'),
 ('const stationed=(q.fortress||q.necropolis)?.defenders[j+1]','const stationed=(q.fortress||q.necropolis||q.swampLamps)?.defenders[j+1]'),
 ('const points=[];if(sideQuest?.voidFold)','const points=[];if(sideQuest?.swampLamps&&sideQuest.phase==="active")points.push(...SwampLampQuest.markers(sideQuest));if(sideQuest?.voidFold)'),
 ('q?.fortress||q?.necropolis||q?.cart||q?.procession','q?.fortress||q?.necropolis||q?.cart||q?.procession||q?.swampLamps'),
 ('q.necropolis?" · "+NecropolisEpitaphs.status(q):q.def.mode','q.necropolis?" · "+NecropolisEpitaphs.status(q):q.swampLamps?SwampLampQuest.status(q):q.def.mode')
])
edit('side-quest-visuals.js',[
 ('draw(q,false);draw(s,true);','if(!(q?.swampLamps&&q.phase==="active"))draw(q,false);draw(s,true);if(q?.swampLamps)SwampLampQuest.draw(q);'),
 ('for(const a of q.necropolis?[]:q.points)','for(const a of q.necropolis||q.swampLamps?[]:q.points)')
])
edit('story.js',[
 (' const fortressCache=Object.freeze',' const swampLights=Object.freeze({id:"marshLights",goal:"Зажечь три болотных светильника",site:"Забытая болотная лампа",title:"ОГНИ НА ТРЯСИНЕ",label:"Огни на трясине · переправа освещена",lore:"Все три огня у переправы вновь зажжены, Топяной удав и утопленники повержены. Запись пережила победу над Хранителем."});\n const fortressCache=Object.freeze'),
 (' function replayProgress(id){',' function swampReplayRecord(){const r=save.story.swampLightsReplay;return r?.version===1&&r.outcome==="lights"&&Number.isInteger(r.hero)&&r.hero>=0&&r.hero<heroes.length&&Number.isInteger(r.tier)&&r.tier>=0&&r.tier<3?{outcome:r.outcome,hero:r.hero,tier:r.tier}:null;}\n function replayProgress(id){'),
 ('if(id===4)return {done:Object.keys(fortressReplayRecords()).length,total:2};','if(id===3)return {done:swampReplayRecord()?1:0,total:1};\n  if(id===4)return {done:Object.keys(fortressReplayRecords()).length,total:2};'),
 ('  const route=RouteChoices.current;','  if(map===3&&ChapterReplayChoice.activeFor(3)&&CampaignProgress.isCleared(3)&&sideQuest?.def.id===swampLights.id&&sideQuest.swampLamps&&sideQuest.phase==="waiting")run.alt={q:sideQuest,done:false,kind:"swamp"};\n  const route=RouteChoices.current;'),
 ('  if(alt.kind==="fortress"&&map===4){','  if(alt.kind==="swamp"&&map===3&&q===sideQuest&&q.def.id===swampLights.id&&q.swampLamps&&q.spawned&&kills(q,"questKilled")&&q.points.length===3&&q.points.every(a=>a.done))return "lights";\n  if(alt.kind==="fortress"&&map===4){'),
 ('alt.kind==="village"&&(source!=="quest"||event.id!==villageDebt.id||event.secret!==false))','alt.kind==="village"&&(source!=="quest"||event.id!==villageDebt.id||event.secret!==false)||alt.kind==="swamp"&&(source!=="quest"||event.id!==swampLights.id||event.secret!==false))'),
 ('village=run.alt.kind==="village",fortress=run.alt.kind==="fortress";','village=run.alt.kind==="village",fortress=run.alt.kind==="fortress",swamp=run.alt.kind==="swamp";'),
 ('village?!!villageReplayRecord():!!replayRecord()','village?!!villageReplayRecord():swamp?!!swampReplayRecord():!!replayRecord()'),
 ('village?villageDebt.label:caveEcho.label','village?villageDebt.label:swamp?swampLights.label:caveEcho.label'),
 ('else if(result.alternate.kind==="village")save.story.villageDebtReplay={version:1,outcome:"cart",hero,tier:level};','else if(result.alternate.kind==="village")save.story.villageDebtReplay={version:1,outcome:"cart",hero,tier:level};\n   else if(result.alternate.kind==="swamp")save.story.swampLightsReplay={version:1,outcome:"lights",hero,tier:level};'),
 ('run.alt.kind==="village"?villageDebt.site:','run.alt.kind==="village"?villageDebt.site:run.alt.kind==="swamp"?swampLights.site:'),
 ('run.alt.kind==="fortress"?fortressCache.goal:caveEcho.goal','run.alt.kind==="fortress"?fortressCache.goal:run.alt.kind==="swamp"?swampLights.goal:caveEcho.goal'),
 ('fortress=run.alt.kind==="fortress";if(fortress','fortress=run.alt.kind==="fortress",swamp=run.alt.kind==="swamp";if(fortress'),
 ('fortress?fortressCache.title:"ЭХО ПОД КАМНЕМ"','fortress?fortressCache.title:swamp?swampLights.title:"ЭХО ПОД КАМНЕМ"'),
 ('fortress?fortressCache.title:"ЭХО"','fortress?fortressCache.title:swamp?swampLights.title:"ЭХО"'),
 ('alt.kind==="village"?villageDebt.title:"ЭХО ПОД КАМНЕМ"','alt.kind==="village"?villageDebt.title:alt.kind==="swamp"?swampLights.title:"ЭХО ПОД КАМНЕМ"'),
 ('villageReplayRecord,villageDebt,fortressReplayRecords','villageReplayRecord,villageDebt,swampReplayRecord,swampLights,fortressReplayRecords')
])
edit('story-ui.js',[
 ('${i===2&&typeof VillageWitnesses!=="undefined"','${i===3&&ChapterJourney.swampReplayRecord()?`<aside><b>✧ ${esc(ChapterJourney.swampLights.label)}</b><p>${esc(ChapterJourney.swampLights.lore)}</p></aside>`:""}${i===2&&typeof VillageWitnesses!=="undefined"')
])
