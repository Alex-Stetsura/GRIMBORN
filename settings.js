// GRIMBORN · Настройки

const gameSettings = {
 graphics: "high",
 renderResolution: "auto",
 damageNumbers: true,
 fog: true,
 lighting: true,
 particles: true,
 shake: true,
 joystick: true,
 fps: false,
 music: true,
 sfx: true,
 musicVolume: 0.28
};

window.gameSettings = gameSettings;

try {
 Object.assign(
  gameSettings,
  JSON.parse(
   localStorage.getItem("grimborn_3d_solo_settings_v1") || "{}"
  )
 );
} catch(e) {}

if(gameSettings.renderResolution!=="sharp")gameSettings.renderResolution="auto";
resetArtDensity();

// General settings are separate from the progress and control-layout keys.
// A failed browser write must not promise persistence: keep the current
// session's settings applied, visibly offer a retry, and never write progress.
let settingsWriteFailed=false;
function settingsWriteNotice(){
 return `<div id="settingsWriteWarning" class="pause-build-card ${settingsWriteFailed?"":"hidden"}"><p class="gold" role="alert">Не удалось подтвердить сохранение настроек. Изменения действуют в этой сессии, но могут пропасть после перезагрузки.</p><button class="full" onclick="saveGameSettings()">ПОВТОРИТЬ СОХРАНЕНИЕ НАСТРОЕК</button></div>`;
}
function saveGameSettings() {
 const previous=settingsWriteFailed,key="grimborn_3d_solo_settings_v1";
 try {
  const raw=JSON.stringify(gameSettings);
  localStorage.setItem(key,raw);
  settingsWriteFailed=localStorage.getItem(key)!==raw;
 } catch(e) {settingsWriteFailed=true;}
 const notice=$("settingsWriteWarning");
 notice?.classList?.toggle?.("hidden",!settingsWriteFailed);
 if(settingsWriteFailed&&!previous&&typeof toast==="function")toast("СОХРАНЕНИЕ НАСТРОЕК НЕ ПОДТВЕРЖДЕНО");
 return !settingsWriteFailed;
}

// An option changes the existing settings screen, not the current route.
// Keep its vertical position while re-rendering; a fresh navigation still
// follows panel()'s normal scroll-to-top behavior.
function refreshSettingsScreen(inPause=false){
 const el=$("panel"),marker=inPause?'id="mobilePauseSettings"':'id="mobileMainSettings"';
 const same=el.innerHTML.includes(marker);
 const old=same?Math.max(0,Number(el.scrollTop)||0):0;
 if(inPause)pauseTab("settings");else openSettings();
 if(same)el.scrollTop=old;
}

function toggleSetting(key) {
 gameSettings[key] = !gameSettings[key];
 if(key==="sfx")window.soundtrack?.setEffectsEnabled?.(gameSettings.sfx);
 saveGameSettings();
 window.MobileControls?.visibility();
 refreshSettingsScreen();
}

function changeGraphics(value) {
 gameSettings.graphics = value;
 resetArtDensity();
 saveGameSettings();
 refreshSettingsScreen();
}

// This is an explicit high-quality raster option, not a change to the
// existing graphics preset, camera zoom, or adaptive medium/low policy.
function changeRenderResolution(value){
 if(gameSettings.graphics!=="high"||!["auto","sharp"].includes(value))return;
 gameSettings.renderResolution=value;resetArtDensity();saveGameSettings();
 refreshSettingsScreen(state==="pause");
}
function renderResolutionOptions(){
 if(gameSettings.graphics!=="high")return "";
 const sharp=gameSettings.renderResolution==="sharp";
 return `<p>Разрешение экрана · ${canvas.width}×${canvas.height}</p><div class="row"><button id="resolutionAuto" class="${!sharp?"selected":""}" onclick="changeRenderResolution('auto')">Авто</button><button id="resolutionSharp" class="${sharp?"selected":""}" onclick="changeRenderResolution('sharp')">Чётко</button></div><small>Чётко: до 145% на экранах высокой плотности. Выше нагрузка; при падении FPS верни Авто.</small>`;
}

function toggleMusic() {
 gameSettings.music = !gameSettings.music;
 saveGameSettings();
 window.soundtrack?.setEnabled(gameSettings.music);
 refreshSettingsScreen();
}

function changeMusicVolume(value) {
 gameSettings.musicVolume = Number(value);
 saveGameSettings();
 window.soundtrack?.setVolume(gameSettings.musicVolume);
}

function appInstallGuide(){
 const portable=!!document.querySelector?.('meta[name="grimborn-distribution"][content="portable"]');
 const standalone=window.matchMedia?.('(display-mode: standalone)')?.matches||window.navigator?.standalone===true;
 const instructions=portable?'Это автономная HTML-копия, а не установленное веб-приложение. Для добавления на экран «Домой» открой в Safari <a class="gold" href="https://alex-stetsura.github.io/GRIMBORN/" target="_blank" rel="noopener noreferrer">официальную веб-версию GRIMBORN</a>.':standalone?'Игра уже открыта отдельно от браузера.':'На iPhone: открой страницу в Safari → Поделиться → На экран «Домой» → Открыть как веб-приложение. На других устройствах используй пункт установки браузера, если он доступен.';
 const note=portable?'Сначала скопируй код прогресса. У веб-версии может быть отдельное локальное сохранение; при необходимости восстанови код.':'Сначала скопируй код прогресса. Отдельное приложение может иметь другое локальное сохранение; при необходимости восстанови код. Для загрузки обновлений нужен интернет.';
 return `<details class="pause-build-card"><summary>GRIMBORN на экране «Домой»</summary><p>${instructions} ${portable?'Официальная версия — веб-приложение, не нативное приложение iOS.':'Это веб-приложение, не нативное приложение iOS.'}</p><small>${note}</small></details>`;
}

function openSettings() {
 panel(`
 <h2>НАСТРОЙКИ</h2>
 ${settingsWriteNotice()}
 <button class="full" onclick="toggleMusic()">Музыка: ${gameSettings.music ? '<span style="color:#8dd77a">ВКЛ</span>' : '<span style="color:#db6262">ВЫКЛ</span>'}</button>
 ${settingButton("sfx","Звуковые эффекты")}
 <p>Общая громкость: ${Math.round((gameSettings.musicVolume ?? 0.28)*100)}%</p>
 <input type="range" min="0" max="1" step="0.05" value="${gameSettings.musicVolume ?? 0.28}" oninput="changeMusicVolume(this.value)" style="width:100%;accent-color:#c5a36a">

 <button id="mobileMainSettings" class="full" onclick="MobileControls.open()">✥ УПРАВЛЕНИЕ · НАСТРОИТЬ КНОПКИ</button>
 <p>Качество графики</p>

 <div class="row">

 <button
 class="${gameSettings.graphics==="low"?"selected":""}"
 onclick="changeGraphics('low')">
 Низкое
 </button>

 <button
 class="${gameSettings.graphics==="medium"?"selected":""}"
 onclick="changeGraphics('medium')">
 Среднее
 </button>

 <button
 class="${gameSettings.graphics==="high"?"selected":""}"
 onclick="changeGraphics('high')">
 Высокое
 </button>

 </div>

 ${renderResolutionOptions()}
 ${settingButton("damageNumbers","Цифры урона")}
 ${settingButton("fog","Туман")}
 ${settingButton("lighting","Освещение")}
 ${settingButton("particles","Частицы")}
 ${settingButton("shake","Тряска экрана")}
 ${settingButton("joystick","Показывать джойстик")}
 ${settingButton("fps","Счётчик FPS")}

 ${state==="menu"?`<div class="section-label">ПРИЛОЖЕНИЕ И ПРОГРЕСС</div>
 <button class="full" onclick="SaveTransfer.open()">⇄ ПЕРЕНЕСТИ / СОХРАНИТЬ ПРОГРЕСС</button>
 ${appInstallGuide()}`:''}
 <button class="full start" onclick="main()">
 НАЗАД
 </button>
 `);
}

function settingButton(key,name) {
 return `
 <button class="full"
 onclick="toggleSetting('${key}')">
 ${name}:
 ${gameSettings[key] ?
 '<span style="color:#8dd77a">ВКЛ</span>' :
 '<span style="color:#db6262">ВЫКЛ</span>'}
 </button>`;
}

const fpsCounter=document.createElement("div");

fpsCounter.style.cssText=`
 position:fixed;
 right:15px;
 bottom:125px;
 color:#a2ff85;
 background:#080b12aa;
 padding:5px;
 font:bold 11px/1.2 monospace;
 white-space:pre;
 width:max-content;
 text-align:right;
 pointer-events:none;
 z-index:2;
`;

document.body.appendChild(fpsCounter);
// The optional diagnostic uses the actual backing canvas and browser-visible
// CSS viewport. Read/position only on the existing once-per-second FPS sample;
// the normal (disabled) overlay makes no extra layout reads.
function fpsVisibleViewport(){
 const v=window.visualViewport;
 return v&&[v.offsetLeft,v.offsetTop,v.width,v.height].every(Number.isFinite)&&v.width>0&&v.height>0
  ?{left:v.offsetLeft,top:v.offsetTop,width:v.width,height:v.height}
  :{left:0,top:0,width:innerWidth,height:innerHeight};
}
function fpsDetailText(view){
 const quality=gameSettings.graphics==="high"?"ВЫС":gameSettings.graphics==="medium"?"СРЕД":"НИЗ";
 const mode=gameSettings.graphics==="high"&&gameSettings.renderResolution==="sharp"?"ЧЁТК":"АВТО";
 return "РЕНДЕР "+canvas.width+"×"+canvas.height+" / ЭКРАН "+Math.round(view.width)+"×"+Math.round(view.height)+" · "+quality+"/"+mode;
}
function fpsPlace(view){
 // Existing controls own their layout. Place this noninteractive readout
 // underneath their z-index; never adjust a control or its activation area.
 if(typeof getComputedStyle!=="function")return true;
 const safe=$("mobileSafe")?.getBoundingClientRect?.(),pad=7;
 const b={left:Math.max(0,view.left,safe?.width>0?safe.left:0)+pad,top:Math.max(0,view.top,safe?.height>0?safe.top:0)+pad,
  right:Math.min(innerWidth,view.left+view.width,safe?.width>0?safe.left+safe.width:innerWidth)-pad,
  bottom:Math.min(innerHeight,view.top+view.height,safe?.height>0?safe.top+safe.height:innerHeight)-pad};
 const size=fpsCounter.getBoundingClientRect(),w=size.width,h=size.height;
 if(!w||!h||b.right-b.left<w||b.bottom-b.top<h)return false;
 const blockers=[];
 for(const id of ["hud","dash","ultimate","pause","mobileStick","portalEnter","sideQuestInteract"]){
  const el=$(id);if(!el)continue;const style=getComputedStyle(el);if(style.display==="none"||style.visibility==="hidden")continue;
  const r=el.getBoundingClientRect();if(r.width&&r.height)blockers.push(r);
 }
 const px=clamp(b.right-w-8,b.left,b.right-w),py=clamp(b.bottom-h-118,b.top,b.bottom-h),xs=[px,b.left,b.right-w],ys=[py,b.top,b.bottom-h],gap=4;
 for(const r of blockers){xs.push(clamp(r.left-w-gap,b.left,b.right-w),clamp(r.right+gap,b.left,b.right-w));ys.push(clamp(r.top-h-gap,b.top,b.bottom-h),clamp(r.bottom+gap,b.top,b.bottom-h));}
 let best=null,dist=Infinity;
 for(const x of xs)for(const y of ys){
  if(blockers.some(r=>x<r.right+gap&&x+w>r.left-gap&&y<r.bottom+gap&&y+h>r.top-gap))continue;
  const d=(x-px)**2+(y-py)**2;if(d<dist){best={x,y};dist=d;}
 }
 if(!best)return false;
 Object.assign(fpsCounter.style,{left:best.x+"px",top:best.y+"px",right:"auto",bottom:"auto"});return true;
}
function showFpsSample(currentFPS){
 const first=currentFPS+" FPS";
 if(!gameSettings.fps){fpsCounter.textContent=first;return;}
 const view=fpsVisibleViewport();fpsCounter.textContent=first+"\n"+fpsDetailText(view);
 if(!fpsPlace(view)){
  // Unusually cramped custom layouts can leave no safe detail box. Retain
  // the original FPS number, but never cover a real control with detail.
  fpsCounter.textContent=first;
  if(!fpsPlace(view))Object.assign(fpsCounter.style,{left:"",top:"",right:"15px",bottom:"125px"});
 }
}


let fpsFrames=0;
let fpsLast=performance.now(),fpsPrevious=fpsLast,fpsWasPlaying=state==="play",fpsWasLongGap=false,fpsResetPending=false;
// Hidden pages stop receiving RAF. A pause, browser restore or isolated idle
// gap is not a measurement of continuous rendering. Start a fresh FPS window
// before feeding the adaptive resolution sampler; do not lower density here.
function resetFpsWindow(){fpsResetPending=true;artLowSamples=artHighSamples=0;}
document.addEventListener("visibilitychange",resetFpsWindow);
addEventListener("pagehide",resetFpsWindow);
addEventListener("pageshow",resetFpsWindow);

function countFPS(now) {
 const playing=state==="play",longGap=now-fpsPrevious>2500;
 // A single large gap can occur even without a delivered visibility event.
 // Consecutive genuinely slow frames still qualify as measured low FPS.
 if(fpsResetPending||document.hidden||playing!==fpsWasPlaying||(longGap&&!fpsWasLongGap)){
  fpsFrames=0;fpsLast=now;artLowSamples=artHighSamples=0;fpsCounter.textContent="— FPS";
 }
 fpsResetPending=false;fpsPrevious=now;fpsWasPlaying=playing;fpsWasLongGap=longGap;
 fpsCounter.style.display=gameSettings.fps?"block":"none";
 if(document.hidden)return;
 fpsFrames++;
 if(now-fpsLast>=1000){
  const currentFPS=Math.round(fpsFrames*1000/(now-fpsLast));
  sampleArtDensity(currentFPS);
  showFpsSample(currentFPS);
  fpsFrames=0;
  fpsLast=now;
 }
}
