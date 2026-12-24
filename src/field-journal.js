/* TEST DOT only. A compact, non-rewarding journal of actually settled solo runs.
   The game remains survival: no fictitious expedition progression or map unlock. */
const FieldJournal=(()=>{
 "use strict";
 const KEY="grimveil_dot_journal_v1",VERSION=1,MAX_RECENT=8,MAX_SECONDS=86400,MAX_KILLS=1000000,MAX_LEVEL=10000;
 const activeEdition=()=>GameEdition.channel==="TEST DOT"&&GameEdition.saveKey==="grimveil_dot_save_v1";
 const owner=()=>p?.ownerId||"solo";
 const boundedInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const validHero=id=>Number.isSafeInteger(id)&&HeroRoster.enabled(id)&&!!heroes[id];
 const validMap=id=>boundedInt(id,0,CampaignProgress.maps.length-1);
 const outcomeText=Object.freeze({win:"Победа",dead:"Гибель",exit:"Выход"});
 let current=null,memory=null,storageAvailable=true;
 const empty=()=>({version:VERSION,sequence:0,recent:[],best:{}});
 function entry(v){
  if(!v||typeof v!=="object"||Array.isArray(v)||!boundedInt(v.id,1,1e9)||!validHero(v.hero)||!validMap(v.map)||!boundedInt(v.duration,0,MAX_SECONDS)||!boundedInt(v.kills,0,MAX_KILLS)||!boundedInt(v.level,1,MAX_LEVEL)||typeof v.outcome!=="string"||!Object.hasOwn(outcomeText,v.outcome))return null;
  return {id:v.id,hero:v.hero,map:v.map,duration:v.duration,kills:v.kills,level:v.level,outcome:v.outcome};
 }
 function sanitize(v){
  const out=empty();if(!v||typeof v!=="object"||Array.isArray(v)||v.version!==VERSION)return out;
  const seen=new Set(),recent=Array.isArray(v.recent)?v.recent.slice(0,64):[];
  for(const raw of recent){const e=entry(raw);if(!e||seen.has(e.id))continue;seen.add(e.id);out.recent.push(e);}
  out.recent.sort((a,b)=>b.id-a.id);out.recent=out.recent.slice(0,MAX_RECENT);
  out.sequence=Math.max(boundedInt(v.sequence,0,1e9)?v.sequence:0,...out.recent.map(e=>e.id),0);
  // Best time survives when older entries drop out. Only canonical class IDs
  // and finite durations are copied; stored strings are never rendered.
  const source=v.best&&typeof v.best==="object"&&!Array.isArray(v.best)?v.best:{};
  for(const id of HeroRoster.liveIds())if(Object.hasOwn(source,id)&&boundedInt(source[id],0,MAX_SECONDS))out.best[id]=source[id];
  for(const e of out.recent)out.best[e.hero]=Math.max(out.best[e.hero]??0,e.duration);
  return out;
 }
 function data(refresh=false){
  if(!activeEdition())return empty();
  if(memory&&(!refresh||!storageAvailable))return sanitize(memory);
  try{const raw=localStorage.getItem(KEY);if(raw&&raw.length>32000)return memory=empty();try{return memory=sanitize(raw?JSON.parse(raw):null);}catch(_){return memory=empty();}}
  catch(_){storageAvailable=false;return memory||=empty();}
 }
 function write(v){memory=sanitize(v);try{localStorage.setItem(KEY,JSON.stringify(memory));storageAvailable=true;}catch(_){storageAvailable=false;}}
 function begin(ev){
  if(!activeEdition()||state!=="play"||window.CampaignCoop?.active||ev?.ownerId!=="solo"||owner()!=="solo"||ev.hero!==hero||ev.map!==map||!validHero(hero)||!validMap(map)||p.lv!==1||time!==0)return;
  if(current?.player===p)return;current={player:p,hero,map,settled:false};
 }
 // Invoked at the existing guarded finish() settlement, never from a UI
 // button or a second reward/analytics loop. Bind to the actual started p.
 function settle(outcome){
  const run=current;
  if(!activeEdition()||!run||run.settled||run.player!==p||run.hero!==hero||run.map!==map||owner()!=="solo"||window.CampaignCoop?.active||!["play","pause"].includes(state)||typeof outcome!=="string"||!Object.hasOwn(outcomeText,outcome))return false;
  if(outcome==="dead"&&p.hp>0||outcome==="exit"&&p.hp<=0||outcome==="win"&&(!guardianRun.defeated||!challengeCanFinish()))return false;
  if(!Number.isFinite(time)||time<0||time>MAX_SECONDS||!boundedInt(kills,0,MAX_KILLS)||!boundedInt(p.lv,1,MAX_LEVEL))return false;
  run.settled=true;
  const d=data(true);
  // Avoid a corrupt ancient sequence pinning the new journal forever.
  if(d.sequence>=1e9){d.recent=d.recent.slice().reverse().map((e,i)=>({...e,id:i+1})).reverse();d.sequence=d.recent.length;}
  const rec=entry({id:++d.sequence,hero,map,duration:Math.floor(time),kills,level:p.lv,outcome});
  if(!rec)return false;
  d.recent.unshift(rec);d.recent=d.recent.slice(0,MAX_RECENT);
  d.best[hero]=Math.max(d.best[hero]??0,rec.duration);write(d);
  return true;
 }
 function open(){
  if(!activeEdition()||state!=="menu")return false;const d=data(true);state="fieldJournal";$("toast").classList.add("hidden");
  const recent=d.recent.map(e=>'<article class="field-journal-entry"><div><b>'+heroes[e.hero][0]+'</b><small>'+CampaignProgress.maps[e.map].name+'</small></div><strong class="field-outcome '+e.outcome+'">'+outcomeText[e.outcome]+'</strong><div class="field-stats"><span>Время <b>'+clock(e.duration)+'</b></span><span>Убийства <b>'+e.kills+'</b></span><span>Ур. <b>'+e.level+'</b></span></div></article>').join("");
  const best=HeroRoster.liveIds().map(id=>'<li><span>'+heroes[id][0]+'</span><b>'+ (Object.hasOwn(d.best,id)?clock(d.best[id]):"—")+'</b></li>').join("");
  panel('<section class="gv-screen field-journal">'+gvHead("TEST DOT · СОЛО","ПОЛЕВОЙ ЖУРНАЛ")+
   '<p class="gv-screen-intro">Последние 8 завершённых забегов. Здесь только история: ничего не начисляется.</p>'+
   (!storageAvailable?'<p class="field-journal-note">Хранилище недоступно. Записи останутся только до закрытия страницы.</p>':'')+
   '<div class="field-section"><span>ЛИЧНОЕ ВРЕМЯ</span><small>Любой завершённый забег</small></div><ul class="field-journal-best">'+best+'</ul>'+
   '<div class="field-section"><span>ПОСЛЕДНИЕ ЗАПИСИ</span><small>'+d.recent.length+' / '+MAX_RECENT+'</small></div>'+
   (recent||'<p class="field-journal-empty">Пока ни одного завершённого забега. Выйди из лагеря и сыграй, чтобы появилась первая запись.</p>')+
   '<button class="full" onclick="main()">В МЕНЮ</button></section>');return true;
 }
 GameEvents.on("run:beforeStart",()=>{current=null;});
 GameEvents.on("run:started",begin);
 return Object.freeze({settle,open,snapshot:()=>sanitize(data())});
})();
window.FieldJournal=FieldJournal;
