/* GRIMBORN solo: local export/import for device/browser/Home Screen migration.
 * No cloud storage, network, automatic merging, or mid-run restore. */
const SaveTransfer=(()=>{
 const FORMAT='GRIMBORN-SOLO-3D',VERSION=1,MAX=256*1024,BACKUP=SAVE_KEY+'_before_import';let pending=null,exportedUnsaved=false;
 const rootInts=['gold','damage','health','speed','kills','best'];
 function digest(raw){let h=2166136261;for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0');}
 const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 function check(profile){
  if(!object(profile)||!rootInts.every(k=>Object.hasOwn(profile,k)&&Number.isSafeInteger(profile[k])&&profile[k]>=0)||!Array.isArray(profile.awards)||typeof profile.forest!=='boolean')throw Error('Это не сохранение GRIMBORN.');
  if(['damage','health','speed'].some(k=>profile[k]>10)||profile.gold>1e9||profile.kills>1e9||profile.best>1e9)throw Error('Недопустимые значения прогресса.');
  if(profile.awards.some(v=>!Number.isInteger(v)||v<0||v>=10)||new Set(profile.awards).size!==profile.awards.length)throw Error('Неверные трофеи.');
  // Retain safe historic extension keys rather than silently deleting progress.
  // Known fields use their normal game schema; other safe JSON keys stay intact.
  let count=0;function walk(o,depth=0){if(++count>10000||depth>12)throw Error('Сохранение слишком сложное.');
   if(o===null||typeof o==='boolean')return;
   if(typeof o==='number'){if(!Number.isFinite(o)||Math.abs(o)>1e12)throw Error('Недопустимое число.');return;}
   if(typeof o==='string'){if(o.length>160||/[<>&"'\\\x00-\x1f]/.test(o))throw Error('Недопустимое значение.');return;}
   if(Array.isArray(o)){if(o.length>512)throw Error('Слишком длинный список.');for(const v of o)walk(v,depth+1);return;}
   if(!object(o))throw Error('Недопустимое значение.');
   for(const [k,v] of Object.entries(o)){if(k==='__proto__'||k==='prototype'||k==='constructor'||k.length>80||/[<>&"'\\\x00-\x1f]/.test(k))throw Error('Недопустимый ключ.');walk(v,depth+1);}
  }walk(profile);
  for(const key of ['mapChart','bestiary','forest','ashlands','soulStone','midas','clock','morbius','morbiusHero','challengeUnlocked','grimoireSynergy','grimoireBosses'])if(Object.hasOwn(profile,key)&&typeof profile[key]!=='boolean')throw Error('Неверный переключатель: '+key);
  if(profile.purse!=null&&(!Number.isInteger(profile.purse)||profile.purse<0||profile.purse>3))throw Error('Неверный кошель.');
  if(profile.ranger!=null&&(!object(profile.ranger)||Object.values(profile.ranger).some(v=>typeof v!=='number'||!Number.isInteger(v)||v<0||v>10)))throw Error('Неверные улучшения Охотницы.');
  if(profile.campaign!=null&&(!object(profile.campaign)||!Array.isArray(profile.campaign.unlocked)||profile.campaign.unlocked.length!==8||profile.campaign.unlocked.some(v=>typeof v!=='boolean')||!Array.isArray(profile.campaign.cleared)||profile.campaign.cleared.length!==8||profile.campaign.cleared.some(v=>typeof v!=='boolean')||!Array.isArray(profile.campaign.victories)||profile.campaign.victories.length!==8||profile.campaign.victories.some(v=>!Number.isSafeInteger(v)||v<0)))throw Error('Неверные данные земель.');
  for(const k of ['classRanks','bestiaryKills','shopTools','relics','story','chapterMastery','guardianEcho','guardianEchoEqual','guardianFieldNotes','heroBuilds','recipeArchive','challengeHeroes','trialSeals','storyConsequences','villageWitnesses','expeditionFire','expeditionCave','expeditionVillage','expeditionSwamp','expeditionFortress','expeditionCathedral','expeditionNecropolis','expeditionAbyss','vowVictories'])if(profile[k]!=null&&!object(profile[k]))throw Error('Неверный раздел: '+k);
  // The actual player engine reads these numeric ranks without all legacy normalization.
  if(profile.classRanks)for(const [id,rec] of Object.entries(profile.classRanks)){if(!object(rec))throw Error('Неверная ветка класса: '+id);for(const v of Object.values(rec))if(!Number.isSafeInteger(v)||v<0||v>10)throw Error('Неверный ранг класса.');}
  for(const key of ["expeditionCave","expeditionVillage","expeditionSwamp","expeditionFortress","expeditionCathedral","expeditionNecropolis","expeditionAbyss"])if(profile[key]){const q=profile[key];if(!["clears","risks","best","clearMask","riskMask"].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0)||q.risks>q.clears||q.best>3||q.clearMask>7||q.riskMask>7||(q.riskMask&~q.clearMask))throw Error("Неверный журнал региональной экспедиции.");}
  if(profile.bestiaryKills&&Object.values(profile.bestiaryKills).some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Неверный бестиарий.');
  if(profile.pendingSoul!=null&&(!object(profile.pendingSoul)||!Number.isInteger(profile.pendingSoul.map)||profile.pendingSoul.map<0||profile.pendingSoul.map>=8||!Number.isFinite(profile.pendingSoul.x)||!Number.isFinite(profile.pendingSoul.y)||!Number.isSafeInteger(profile.pendingSoul.gold)||profile.pendingSoul.gold<=0))throw Error('Неверный тайник души.');
  if(profile.story?.malkar!=null&&!object(profile.story.malkar))throw Error('Неверные воспоминания Малькара.');
  if(profile.equippedRelic!=null&&typeof profile.equippedRelic!=='string')throw Error('Неверная реликвия.');
  return profile;
 }
 function pack(profile){check(profile);const payload=JSON.stringify(profile);const code=JSON.stringify({format:FORMAT,version:VERSION,checksum:digest(payload),payload});if(code.length>MAX)throw Error('Сохранение слишком большое.');return code;}
 function decode(code){if(typeof code!=='string'||code.length>MAX)throw Error('Неверный размер кода.');let o;try{o=JSON.parse(code.trim());}catch(_){throw Error('Код сохранения не читается.');}if(!object(o)||o.format!==FORMAT||o.version!==VERSION||typeof o.payload!=='string'||o.payload.length>MAX||digest(o.payload)!==o.checksum)throw Error('Код повреждён или от другой игры.');let raw;try{raw=JSON.parse(o.payload);}catch(_){throw Error('Данные сохранения повреждены.');}const profile=check(raw);return {profile,raw:JSON.stringify(profile)};}
 function summary(profile){return {gold:profile.gold,kills:profile.kills,best:profile.best,lands:profile.campaign?profile.campaign.unlocked.filter(Boolean).length:(profile.ashlands?3:profile.forest?2:1)};}
 const format=s=>'◈ '+s.gold+' · ☠ '+s.kills+' · Рекорд '+Math.floor(s.best/60)+':'+String(s.best%60).padStart(2,'0')+' · Земель '+s.lands+'/8';
 function exportCode(){
  if(state!=="menu")throw Error("Сначала вернись в меню.");
  if(saveReadState==="ready")profileStorageCurrent();
  // A previously loaded valid profile can still have earned progress in
  // memory when its ordinary write fails. Export that distinct session
  // without writing or merging anything. Never export temporary defaults
  // after an initial unreadable/malformed profile or an import pending reload.
  if(!["stale","unconfirmed","ready"].includes(saveReadState))throw Error("Сначала дождись готовности сохранения.");
  return pack(JSON.parse(JSON.stringify(save)));
 }
 function unsavedSession(){return ["stale","unconfirmed"].includes(saveReadState)||saveReadState==="ready"&&saveWriteFailed;}
 function markUnsavedExport(text){
  exportedUnsaved=true;
  const e=$('transferExport'),caution=$('transferExportCaution');
  if(e?.value){e.setAttribute?.("aria-label","Код несохранённой сессии");if(caution){caution.textContent=text;caution.classList.remove("hidden");}}
 }
 function staleExportText(){return "Прогресс в другой вкладке изменился. Это отдельная копия текущей сессии, не сохранённая в игре. Скопируй код перед загрузкой актуального профиля.";}
 function message(text){const e=$('transferNotice');if(e)e.textContent=text;else toast(text);}
 function open(){if(state!=='menu')return false;pending=null;exportedUnsaved=false;
  panel(`<h2>ПЕРЕНОС ПРОГРЕССА</h2><p>Код содержит одиночный прогресс (не активный забег и не настройки). Скопируй его перед сменой устройства или установкой игры на экран «Домой». Ничего не отправляется на сервер.</p>
   <div class="section-label">Сделать копию</div><p id="transferExportCaution" class="gold hidden" role="status"></p><textarea id="transferExport" aria-label="Код текущего сохранения" readonly rows="4" style="width:100%;user-select:text;-webkit-user-select:text;background:#14141e;color:#e8d4af;border:1px solid #62523a;border-radius:8px;padding:8px;font-size:16px;touch-action:auto"></textarea>
   <button class="full" onclick="SaveTransfer.copy()">КОПИРОВАТЬ КОД</button>
   <div class="section-label">Восстановить на другом устройстве</div><textarea id="transferImport" aria-label="Код для восстановления" oninput="SaveTransfer.invalidate()" placeholder="Вставь код сохранения" rows="4" style="width:100%;user-select:text;-webkit-user-select:text;background:#14141e;color:#e8d4af;border:1px solid #62523a;border-radius:8px;padding:8px;font-size:16px;touch-action:auto"></textarea>
   <button class="full" onclick="SaveTransfer.previewInput()">ПРОВЕРИТЬ КОД</button><button class="full" onclick="SaveTransfer.previewBackup()">ПРЕДЫДУЩАЯ ЛОКАЛЬНАЯ КОПИЯ</button>
   <p id="transferNotice" role="status" aria-live="polite" style="color:#e6c997;white-space:pre-line"></p><button id="transferConfirm" class="full" disabled onclick="SaveTransfer.confirm()">ЗАМЕНИТЬ ПРОГРЕСС И ПЕРЕЗАГРУЗИТЬ</button>
   <button class="full start" onclick="openSettings()">НАЗАД</button>`);
  const e=$('transferExport'),caution=$('transferExportCaution');e.value="";caution.textContent="";caution.classList.add("hidden");e.setAttribute?.("aria-label","Код текущего сохранения");
  try{
   e.value=exportCode();exportedUnsaved=unsavedSession();
   if(exportedUnsaved){
    const text=saveReadState==="stale"?staleExportText():saveReadState==="unconfirmed"?"Результат покупки не подтверждён. Это отдельная копия несохранённой сессии без этой покупки. Скопируй код перед загрузкой актуального профиля.":"Прогресс этой сессии ещё не записан на устройстве. Код — отдельная копия несохранённого прогресса. Скопируй его перед закрытием игры; сама запись на устройстве не исправлена.";
    markUnsavedExport(text);message(text);
   }
  }catch(e){message(e.message);}
  return true;
 }
 function copy(){if(state!=='menu')return false;const e=$('transferExport');if(!e?.value)return false;try{e.focus();e.select();e.setSelectionRange?.(0,e.value.length);}catch(_){}
  const unsaved=exportedUnsaved||unsavedSession(),copied=unsaved?"Код отдельной несохранённой сессии скопирован.":"Код скопирован.",manual=unsaved?"Выделен код несохранённой сессии. Скопируй вручную.":"Выделен код. Скопируй его вручную.";
  try{if(typeof navigator!=='undefined'&&navigator?.clipboard?.writeText){Promise.resolve(navigator.clipboard.writeText(e.value)).then(()=>message(copied),()=>message(manual));return true;}}catch(_){}
  message(manual);return true;
 }
 function preview(code){
  pending=null;if(state!=="menu"||saveReadState!=="ready"||saveWriteFailed||!profileStorageCurrent())throw Error("Сначала сохрани текущий прогресс или загрузи актуальный профиль.");
  const next=decode(code),oldRaw=initialSaveRaw,session=JSON.stringify(save);
  // Never replace a live profile that we could not re-import from its backup.
  pack(JSON.parse(session));
  pending={...next,oldRaw,session};return {current:summary(save),incoming:summary(next.profile)};
 }
 function showPreview(o){const yes=$('transferConfirm');if(yes)yes.disabled=false;message('Сейчас: '+format(o.current)+'\nВ коде: '+format(o.incoming)+'\nЗамена целиком, не объединение. Предыдущее сохранение останется отдельной копией.');}
 function invalidate(){pending=null;const yes=$('transferConfirm');if(yes)yes.disabled=true;}
 function previewInput(){invalidate();try{showPreview(preview($('transferImport')?.value||''));return true;}catch(e){message(e.message||'Неверный код.');return false;}}
 function previewBackup(){invalidate();try{const b=JSON.parse(localStorage.getItem(BACKUP)||'null');if(!b||b.format!==FORMAT||typeof b.session!=='string')throw Error('Предыдущей копии нет.');showPreview(preview(pack(JSON.parse(b.session))));return true;}catch(e){message(e.message||'Копия повреждена.');return false;}}
 // localStorage has no atomic compare-and-swap across tabs. Recheck
 // after staging the backup, and never roll back a distinct observed valid
 // profile (or an external clear). Preserve an independently changed backup.
 function importConflict(){
  saveReadState="stale";saveWriteFailed=true;refreshSaveWarning();markUnsavedExport(staleExportText());
  return Error("Прогресс изменён в другой вкладке. Импорт остановлен; актуальный профиль оставлен без изменений. Скопируй код этой сессии перед перезагрузкой.");
 }
 function restoreOwnedBackup(oldBackup,backup){
  try{if(localStorage.getItem(BACKUP)!==backup)return;
   if(oldBackup===null)localStorage.removeItem(BACKUP);else localStorage.setItem(BACKUP,oldBackup);
  }catch(_){}
 }
 function distinctImportWinner(raw,q){
  if(raw===q.oldRaw||raw===q.raw)return false;
  if(raw===null)return true; // do not resurrect another tab's cleared storage
  try{parseSavedProfile(raw);return true;}catch(_){return false;}
 }
 function recoverFailedImport(q,oldBackup,backup,error){
  try{
   const observed=localStorage.getItem(SAVE_KEY);
   if(distinctImportWinner(observed,q))throw importConflict();
   if(observed!==q.oldRaw){
    // Retain corruption rollback only while the same failed-write value is
    // observed. A further change, even invalid, may belong to another tab.
    if(localStorage.getItem(SAVE_KEY)!==observed)throw importConflict();
    if(q.oldRaw===null)localStorage.removeItem(SAVE_KEY);else localStorage.setItem(SAVE_KEY,q.oldRaw);
   }
   const restored=localStorage.getItem(SAVE_KEY);
   if(restored!==q.oldRaw){if(distinctImportWinner(restored,q))throw importConflict();throw Error("rollback");}
  }catch(e){
   if(saveReadState==="stale"){restoreOwnedBackup(oldBackup,backup);throw e;}
   saveReadState="unreadable";refreshSaveWarning();throw Error("Запись не подтверждена. Исходный профиль сохранён в локальной копии; не начинай новый забег.");
  }
  restoreOwnedBackup(oldBackup,backup);throw error;
 }
 function confirm(){
  const q=pending;invalidate();if(!q||state!=='menu'||saveReadState!=='ready'||saveWriteFailed)return false;
  try{
   if(localStorage.getItem(SAVE_KEY)!==q.oldRaw||JSON.stringify(save)!==q.session)throw Error('Текущий прогресс изменился. Проверь код ещё раз.');
   const oldBackup=localStorage.getItem(BACKUP);
   const backup=JSON.stringify({format:FORMAT,raw:q.oldRaw,session:q.session,at:Date.now()});localStorage.setItem(BACKUP,backup);if(localStorage.getItem(BACKUP)!==backup)throw Error('Не удалось создать резервную копию.');
   try{
    if(localStorage.getItem(SAVE_KEY)!==q.oldRaw||saveReadState==="stale")throw importConflict();
    if(saveReadState!=="ready"||saveWriteFailed||JSON.stringify(save)!==q.session)throw Error("Текущий прогресс изменился. Проверь код ещё раз.");
   }catch(e){restoreOwnedBackup(oldBackup,backup);throw e;}
   try{
    localStorage.setItem(SAVE_KEY,q.raw);
    const written=localStorage.getItem(SAVE_KEY);
    if(saveReadState==="stale"||distinctImportWinner(written,q))throw importConflict();
    if(written!==q.raw)throw Error('Записанный прогресс не совпал.');
   }catch(e){if(saveReadState==="stale"){restoreOwnedBackup(oldBackup,backup);throw e;}recoverFailedImport(q,oldBackup,backup,e);}
  }catch(e){message(e.name==='QuotaExceededError'||e.message==='QuotaExceededError'?'Недостаточно места для безопасной записи. Прогресс не заменён.':e.message||'Не удалось сохранить. Проверь локальную копию.');return false;}
  // Do not let old in-memory objects overwrite the imported profile before reload.
  saveReadState='importPending';state='saveTransferReload';panel('<h2>ПРОГРЕСС ПЕРЕНЕСЁН</h2><p>Перезапусти игру, чтобы загрузить его.</p><button class="full start" onclick="location.reload()">ПЕРЕЗАГРУЗИТЬ</button>');
  try{window.location.reload();}catch(_){}return true;
 }
 return Object.freeze({open,copy,exportCode,decode,preview,previewInput,previewBackup,invalidate,confirm});
})();
