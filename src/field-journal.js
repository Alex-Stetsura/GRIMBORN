/* TEST DOT only. Settled survival runs and actual camp-return expedition proofs. */
const FieldJournal=(()=>{
 "use strict";
 const KEY="grimveil_dot_journal_v1",VERSION=1,MAX_RECENT=8,MAX_SECONDS=86400,MAX_KILLS=1000000,MAX_LEVEL=10000;
 const activeEdition=()=>GameEdition.channel==="TEST DOT"&&GameEdition.saveKey==="grimveil_dot_save_v1";
 const owner=()=>p?.ownerId||"solo";
 const boundedInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const validHero=id=>Number.isSafeInteger(id)&&HeroRoster.enabled(id)&&!!heroes[id];
 const validMap=id=>boundedInt(id,0,CampaignProgress.maps.length-1);
 const outcomeText=Object.freeze({win:"Победа",dead:"Гибель",exit:"Выход",return:"Возвращение"});
 let current=null,memory=null,storageAvailable=true;
 const empty=()=>({version:VERSION,sequence:0,recent:[],best:{}});
 function entry(v){
  if(!v||typeof v!=="object"||Array.isArray(v)||!boundedInt(v.id,1,1e9)||!validHero(v.hero)||!validMap(v.map)||!boundedInt(v.duration,0,MAX_SECONDS)||!boundedInt(v.kills,0,MAX_KILLS)||!boundedInt(v.level,1,MAX_LEVEL)||typeof v.outcome!=="string"||!Object.hasOwn(outcomeText,v.outcome))return null;
  const result={id:v.id,hero:v.hero,map:v.map,duration:v.duration,kills:v.kills,level:v.level,outcome:v.outcome};
  if(v.mode==="expedition"){
   const sacrificed=v.sacrificed===undefined?0:v.sacrificed;
   if(!boundedInt(sacrificed,0,1)||sacrificed&&v.found<2||v.map!==0||!["return","dead","exit"].includes(v.outcome)||!boundedInt(v.found,0,3)||!boundedInt(v.samples,0,3)||!boundedInt(v.peak,0,100)||v.outcome==="return"&&(v.samples<1||v.samples!==v.found-sacrificed)||v.outcome!=="return"&&v.samples!==0)return null;
   if(v.kit!==undefined&&v.kit!=="sealed")return null;
   if(v.echo!==undefined&&(v.echo!==true||v.outcome!=="return"||v.found<2))return null;
   if(v.escort!==undefined&&(v.escort!==true||v.outcome!=="return"||v.samples<1||sacrificed))return null;
   if(v.hunt!==undefined&&(v.hunt!==true||v.outcome!=="return"||v.samples<1))return null;
   return {...result,mode:"expedition",found:v.found,samples:v.samples,peak:v.peak,...(v.kit==="sealed"?{kit:"sealed"}:{}),...(sacrificed?{sacrificed}: {}),...(v.echo===true?{echo:true}:{}),...(v.escort===true?{escort:true}:{}),...(v.hunt===true?{hunt:true}:{})};
  }
  if(v.outcome==="return"||v.mode!=null||v.kit!==undefined||v.echo!==undefined||v.escort!==undefined||v.hunt!==undefined)return null;
  return result;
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
  for(const e of out.recent)if(e.mode!=="expedition")out.best[e.hero]=Math.max(out.best[e.hero]??0,e.duration);
  // Best successful evidence per class, independent of survival elapsed time.
  const exp=v.expeditionBest&&typeof v.expeditionBest==="object"&&!Array.isArray(v.expeditionBest)?v.expeditionBest:{},best={};
  for(const id of HeroRoster.liveIds()){const row=exp[id];if(row&&boundedInt(row.samples,1,3)&&boundedInt(row.peak,0,100))best[id]={samples:row.samples,peak:row.peak};}
  const good=(a,b)=>!a||b.samples>a.samples||b.samples===a.samples&&b.peak>a.peak;
  for(const e of out.recent)if(e.mode==="expedition"&&e.outcome==="return"&&good(best[e.hero],e))best[e.hero]={samples:e.samples,peak:e.peak};
  if(Object.keys(best).length)out.expeditionBest=best;
  const first=v.echoFirst;
  if(first&&validHero(first.hero)&&boundedInt(first.peak,0,100))out.echoFirst={hero:first.hero,peak:first.peak};
  if(!out.echoFirst){const e=out.recent.slice().reverse().find(e=>e.echo===true);if(e)out.echoFirst={hero:e.hero,peak:e.peak};}
  const escort=v.escortFirst;if(escort&&validHero(escort.hero)&&boundedInt(escort.peak,0,100))out.escortFirst={hero:escort.hero,peak:escort.peak};
  if(!out.escortFirst){const e=out.recent.slice().reverse().find(e=>e.escort===true);if(e)out.escortFirst={hero:e.hero,peak:e.peak};}
  const hunt=v.huntFirst;if(hunt&&validHero(hunt.hero)&&boundedInt(hunt.peak,0,100))out.huntFirst={hero:hunt.hero,peak:hunt.peak};
  if(!out.huntFirst){const e=out.recent.slice().reverse().find(e=>e.hunt===true);if(e)out.huntFirst={hero:e.hero,peak:e.peak};}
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
  if(current?.player===p)return;current={player:p,hero,map,mode:window.DotExpedition?.active()?"expedition":"survival",settled:false};
 }
 // Invoked at the existing guarded finish() settlement, never from a UI
 // button or a second reward/analytics loop. Bind to the actual started p.
 function settle(outcome){
  const run=current;
  if(!activeEdition()||!run||run.settled||run.player!==p||run.hero!==hero||run.map!==map||owner()!=="solo"||window.CampaignCoop?.active||!["play","pause"].includes(state)||typeof outcome!=="string"||!Object.hasOwn(outcomeText,outcome))return false;
  const exp=run.mode==="expedition"?window.DotExpedition?.proof(outcome):null;
  if(run.mode==="expedition"&&!exp||run.mode!=="expedition"&&(outcome==="return"||window.DotExpedition?.active()))return false;
  if(outcome==="dead"&&p.hp>0||outcome==="exit"&&p.hp<=0||outcome==="win"&&(!guardianRun.defeated||!challengeCanFinish()))return false;
  if(!Number.isFinite(time)||time<0||time>MAX_SECONDS||!boundedInt(kills,0,MAX_KILLS)||!boundedInt(p.lv,1,MAX_LEVEL))return false;
  run.settled=true;
  const d=data(true);
  // Avoid a corrupt ancient sequence pinning the new journal forever.
  if(d.sequence>=1e9){d.recent=d.recent.slice().reverse().map((e,i)=>({...e,id:i+1})).reverse();d.sequence=d.recent.length;}
  const rec=entry({id:++d.sequence,hero,map,duration:Math.floor(time),kills,level:p.lv,outcome,...(exp?{...exp,mode:"expedition"}:{})});
  if(!rec)return false;
  d.recent.unshift(rec);d.recent=d.recent.slice(0,MAX_RECENT);
  if(!exp)d.best[hero]=Math.max(d.best[hero]??0,rec.duration);
  if(exp&&outcome==="return"){const table=d.expeditionBest||=( {} );const prior=table[hero];if(!prior||rec.samples>prior.samples||rec.samples===prior.samples&&rec.peak>prior.peak)table[hero]={samples:rec.samples,peak:rec.peak};}
  if(rec.echo===true&&!d.echoFirst)d.echoFirst={hero:rec.hero,peak:rec.peak};
  if(rec.escort===true&&!d.escortFirst)d.escortFirst={hero:rec.hero,peak:rec.peak};
  if(rec.hunt===true&&!d.huntFirst)d.huntFirst={hero:rec.hero,peak:rec.peak};
  write(d);
  return true;
 }
 function open(){
  if(!activeEdition()||state!=="menu")return false;const d=data(true);state="fieldJournal";$("toast").classList.add("hidden");
  const recent=d.recent.map(e=>'<article class="field-journal-entry"><div><b>'+heroes[e.hero][0]+'</b><small>'+(e.mode==="expedition"?"Забытый тракт · Вылазка":CampaignProgress.maps[e.map].name)+'</small></div><strong class="field-outcome '+e.outcome+'">'+outcomeText[e.outcome]+'</strong><div class="field-stats"><span>Время <b>'+clock(e.duration)+'</b></span><span>Убийства <b>'+e.kills+'</b></span><span>Ур. <b>'+e.level+'</b></span></div>'+(e.mode==="expedition"?'<div class="field-expedition-record">Доставлено '+e.samples+'/3 · найдено '+e.found+' · пик '+e.peak+'%'+(e.kit==='sealed'?' · серебряный футляр':'')+(e.sacrificed?' · пролом: −1':'')+(e.echo?' · эхо':'')+(e.escort?' · тень возвращена':'')+(e.hunt?' · Каратель повержен':'')+'</div>':"")+'</article>').join("");
  const best=HeroRoster.liveIds().map(id=>'<li><span>'+heroes[id][0]+'</span><b>'+ (Object.hasOwn(d.best,id)?clock(d.best[id]):"—")+'</b></li>').join("");
  panel('<section class="gv-screen field-journal">'+gvHead("TEST DOT · СОЛО","ПОЛЕВОЙ ЖУРНАЛ")+
   '<p class="gv-screen-intro">Последние 8 завершённых забегов и вылазок. Доставленные образцы остаются доказательствами, не валютой.</p>'+
   (!storageAvailable?'<p class="field-journal-note">Хранилище недоступно. Записи останутся только до закрытия страницы.</p>':'')+
   '<div class="field-section"><span>ЛИЧНОЕ ВРЕМЯ</span><small>Обычный забег</small></div><ul class="field-journal-best">'+best+'</ul>'+
   (d.expeditionBest?'<div class="field-section"><span>ДОКАЗАТЕЛЬСТВА ВОЗВРАЩЕНИЯ</span><small>Лучшее за героя</small></div><ul class="field-journal-best">'+HeroRoster.liveIds().filter(id=>d.expeditionBest[id]).map(id=>'<li><span>'+heroes[id][0]+'</span><b>'+d.expeditionBest[id].samples+'/3 · '+d.expeditionBest[id].peak+'%</b></li>').join("")+'</ul>':"")+
   (d.echoFirst?'<div class="field-section"><span>ЭХО ВАЛЬДЕНА</span><small>1 открытие</small></div><article class="field-echo"><b>Камень-свидетель</b><p>«Смотритель вырезал на камне три зарубки. Одну для ушедшего, вторую для вернувшегося. Третья осталась пустой, пока дорога не забыла его имя».</p><small>Первым прочитал: '+heroes[d.echoFirst.hero][0]+' · пик '+d.echoFirst.peak+'%</small></article>':'')+
   (d.escortFirst?'<div class="field-section"><span>ИМЕНА НА ДОРОГЕ</span><small>1 открытие</small></div><article class="field-echo"><b>Потерянная тень</b><p>«Смотритель записал имя: Яромир, картограф с последнего тракта. Он не дошёл до дома, но дорогу удалось вернуть ему».</p><small>Первым проводил: '+heroes[d.escortFirst.hero][0]+' · пик '+d.escortFirst.peak+'%</small></article>':'')+
   (d.huntFirst?'<div class="field-section"><span>ПЕЧАТЬ ОХОТЫ</span><small>1 открытие</small></div><article class="field-echo"><b>Каратель</b><p>«Завеса запомнила след охотника, но он вернулся».</p><small>Первым победил: '+heroes[d.huntFirst.hero][0]+' · пик '+d.huntFirst.peak+'%</small></article>':'')+
   '<div class="field-section"><span>ПОСЛЕДНИЕ ЗАПИСИ</span><small>'+d.recent.length+' / '+MAX_RECENT+'</small></div>'+
   (recent||'<p class="field-journal-empty">Пока ни одного завершённого забега. Выйди из лагеря и сыграй, чтобы появилась первая запись.</p>')+
   '<button class="full" onclick="main()">В МЕНЮ</button></section>');return true;
 }
 GameEvents.on("run:beforeStart",()=>{current=null;});
 GameEvents.on("run:started",begin);
 return Object.freeze({settle,open,snapshot:()=>sanitize(data())});
})();
window.FieldJournal=FieldJournal;
