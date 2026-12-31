// One read-only chronicle of the existing eight expedition records. No new
// progression ledger, currency, loot multiplication, unlock or gameplay buffs.
const ExpeditionLedger=(()=>{
 const keys=Object.freeze(["expeditionFire","expeditionCave","expeditionVillage","expeditionSwamp","expeditionFortress","expeditionCathedral","expeditionNecropolis","expeditionAbyss"]);
 const notes=Object.freeze([
  ["Список последнего дозора","Под слоем золы у погребального огня сохранился список тех, кто нёс угли до падения леса. Ни чина, ни приговора: только имена. Кто-то верил, что помнить павших важнее королевского приказа.","Последний знак капитана","На рукояти капитанского клинка вырезано: «Пока живые идут домой, дозор не окончен». Ран узнаёт старую солдатскую клятву."],
  ["Запись подземного мастера","Мастер обозначил на полях журнала не жилы руды, а места, где ещё слышно голоса людей. Эдрик сохраняет карту: шахта была убежищем задолго до королевского обета.","Лист из архива","В архивной записи сказано, что последние горняки закрывали проход изнутри, чтобы остальные успели подняться. Их имена теперь записаны у входа."],
  ["Память жатвы","В пепле очагов найдено зерно, запечённое в глиняные обереги. Семьи оставляли их у дверей в надежде, что вернувшиеся найдут дом.","Чаши последнего долга","Две парные чаши подписаны разными руками. Одна принадлежала дому, который помог беженцам. Другая — семье, которую укрыли."],
  ["Огни дозорной насыпи","Маяки на старой переправе ставили не ради крепости: они отмечали сухие тропы для обоза с людьми. Ран вспоминает, как огни позволяли идти даже в тумане.","Затерянный маяк","Последний фонарь смотрит в сторону Пепельной крепости. На основании есть одиночная засечка: кто-то возвращался за отставшими."],
  ["Клейма оружейных складов","На железных замках ещё видны клейма казны. Припасы должны были защищать дороги, но часть складов закрыли уже после начала ритуала.","Сундук маршала","Внутри двух цепей лежали метки обозов. Они показывают не победы, а маршруты эвакуации, которые так и не были пройдены."],
  ["Два лика молчания","Путник, корона и песочные часы были знаками трёх обещаний. До Безмолвия человек мог назвать своё имя, отказаться от приказа и уйти к углям.","Последняя исповедь","Мара распознаёт порядок знаков на второй странице. Один лик означает не царскую власть, а право остановить время обета — право отказаться от возвращения."],
  ["Прах связанных стражей","Два стража охраняли собственные погребения. Их обет разорвался лишь у печати: долг был привязан к месту, а не к человеку.","Двойной обет","Костяной возчик и саркофажный страж были связаны одной печатью. Когда оба нашли дорогу через неё, стало ясно: даже исполнители обета имели право на покой."],
  ["Отпечатки живых","В Бездне остались не только имена, но и шаги тех, кто возвращался. Осколки сохраняют движение: мир повторяет его, даже когда путник уже идёт другой дорогой.","Сердце следа","Два эха двигались с разной задержкой. И всё же не они выбрали дальнейший путь. Последний осколок напоминает: прошлое способно преследовать человека, но не обязано управлять им."]
 ]);
 const integer=n=>{const x=Number(n);return Number.isFinite(x)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(x))):0;};
 function record(id){
  if(!Number.isInteger(id)||id<0||id>=keys.length)return {clears:0,risks:0,best:0,clearMask:0,riskMask:0};
  const v=save[keys[id]]||{},clears=integer(v.clears),risks=Math.min(clears,integer(v.risks));
  return {clears,risks,best:clears?Math.min(3,integer(v.best)):0,clearMask:clears?integer(v.clearMask)&7:0,riskMask:risks?integer(v.riskMask)&7:0};
 }
 function progress(){
  let clears=0,risks=0;for(let i=0;i<8;i++){if(!CampaignProgress.isUnlocked(i))continue;const q=record(i);if(q.clears)clears++;if(q.risks)risks++;}
  return {clears,risks,title:risks===8?"ПЕРЕЖИВШИЙ ВСЕ ОБЕТЫ":clears===8?"ЛЕТОПИСЕЦ ВОСЬМИ ЗЕМЕЛЬ":""};
 }
 function badge(id){if(!CampaignProgress.isUnlocked(id))return "";const q=record(id);return q.risks?"◆ Риск пройден":q.clears?"✓ Возвращение записано":"Не исследовано";}
 function tierText(q){
  if(!q.best)return "";
  return " · до сложности «"+(diff[q.best-1]?.[0]||"") +"»";
 }
 function header(){
  const q=progress();
  return `<aside class="expedition-ledger-head"><b>Записки экспедиций · ${q.clears}/8</b><small>Добровольные риски: ${q.risks}/8${q.title?" · "+q.title:""}</small><div class="expedition-ledger-bar"><i style="width:${q.clears/8*100}%"></i><em style="width:${q.risks/8*100}%"></em></div><p>Запись открывается только после живого возвращения к костру. Это память о пути, не условие открытия земель.</p></aside>`;
 }
 function note(id,onlyRisk=false){
  if(!CampaignProgress.isUnlocked(id)||!notes[id])return "";
  const q=record(id),n=notes[id];if(!q.clears)return "";
  return onlyRisk&&q.risks?`<b>${n[2]}</b><p>${n[3]}</p>`:`<b>${n[0]}</b><p>${n[1]}</p>`;
 }
 function entry(id){
  if(!CampaignProgress.isUnlocked(id))return "";
  const q=record(id),n=notes[id];if(!q.clears)return `<small class="expedition-ledger-locked">◇ Экспедиция: ${Expedition.name(id)} · ещё не исследовано</small>`;
  return `<details class="expedition-ledger-note"><summary>◇ ${Expedition.name(id)} · ${badge(id)}</summary><small>Возвращений: ${q.clears} · риск: ${q.risks}${tierText(q)}</small>${note(id)}${q.risks?`<hr>${note(id,true)}`:""}</details>`;
 }
 function footer(win,risk){
  const q=progress(),lore=win?note(map,!!risk):"";
  return `${lore?`<aside class="expedition-ledger-result">${lore}<small>Записки: ${q.clears}/8 · риск: ${q.risks}/8${q.title?" · "+q.title:""}</small></aside>`:""}
  ${win?'<button class="full" onclick="StoryUI.openJournal()">◇ ЗАПИСКИ ЭКСПЕДИЦИЙ</button>':""}
  ${RunAnalytics.getReport()?'<button class="full" onclick="showRunAnalytics()">РАЗБОР ЗАБЕГА</button>':""}
  ${!win&&p.hp<=0&&window.DeathReview?.getReport()?'<button class="full death-open" onclick="showDeathReview()">☠ РАЗБОР СМЕРТИ · 10 СЕКУНД</button>':""}
  ${runDevelopmentClass()&&save.gold>0?`<button class="full" onclick="openRunDevelopment()">✧ ПРОКАЧАТЬ: ${heroes[hero][0]}<small>Постоянные улучшения за золото ›</small></button>`:""}`;
 }
 return Object.freeze({keys,notes,record,progress,badge,header,entry,note,footer});
})();
