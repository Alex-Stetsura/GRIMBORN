// Actual complete GRIMBORN runtime in deterministic DOM/canvas/storage fixture.
// Scroll geometry is modeled; not physical iPhone/Safari.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const a=new Function('require','__dirname',h+';return load;')(require,__dirname)(root,[320,568]);
const r=a.run,panel=a.get('panel'),key='grimborn_3d_solo_settings_v1',profileKey='grimborn_3d_solo_save_v1';
const check=(expr,offset,expected=offset)=>{panel.scrollTop=offset;r(expr);A.equal(panel.scrollTop,expected,expr);};
r('main();openSettings()');const profile=a.storage.get(profileKey);
const originalSettings=JSON.parse(r('JSON.stringify(gameSettings)'));
check('toggleSetting("joystick")',275);check('toggleMusic()',225);check('changeGraphics("medium")',242);check('changeGraphics("high")',244);check('changeRenderResolution("sharp")',260);
A.equal(a.storage.get(profileKey),profile);A.notEqual(r('gameSettings.joystick'),originalSettings.joystick);
A.equal(r('gameSettings.renderResolution'),'sharp');A.equal(JSON.parse(a.storage.get(key)).renderResolution,'sharp');
check('SaveTransfer.open()',250,0);A.match(panel.innerHTML,/ПЕРЕНОС ПРОГРЕССА/);check('openSettings()',220,0);A.match(panel.innerHTML,/mobileMainSettings/);
check('main()',180,0);A.equal(r('state'),'menu');r('start();if(state==="intro")skipRunIntroduction()');A.equal(r('state'),'play');
r('pause()');A.equal(panel.scrollTop,0);check('pauseTab("settings")',220,0);A.match(panel.innerHTML,/mobilePauseSettings/);
const position=r('JSON.stringify({x:p.x,y:p.y,dash:p.dash,time})'),runProfile=a.storage.get(profileKey);
check('pauseSetting("fps")',192);check('pauseSetting("sfx")',200);check('pauseGraphics("low")',206);check('pauseGraphics("high")',214);check('changeRenderResolution("auto")',218);
A.equal(r('JSON.stringify({x:p.x,y:p.y,dash:p.dash,time})'),position);A.equal(a.storage.get(profileKey),runProfile);A.equal(JSON.parse(a.storage.get(key)).renderResolution,'auto');
check('pauseTab("build")',225,0);check('pauseTab("settings")',231,0);check('pauseTab("game")',240,0);
r('pauseTab("settings")');panel.scrollTop=250;r('resume()');A.equal(r('state'),'play');A(a.get('menu').classList.contains('hidden'));
r('pause()');A.equal(panel.scrollTop,0);r('pauseTab("settings")');A.equal(panel.scrollTop,0);r('resume()');
const cfg=r('MobileControls.apply()'),j=cfg.l.joystick,x=j.x+cfg.b.left,y=j.y+cfg.b.top;
const e=(i,X,Y)=>({pointerId:i,clientX:X,clientY:Y,cancelable:true,preventDefault(){}});
a.get('game').handlers.pointerdown(e(11,x,y));a.get('game').handlers.pointermove(e(11,x+30,y));
A(r('stick.id===11&&mx>.1'));const prior=r('p.x');r('update(.035)');A(r('p.x')>prior);a.get('game').handlers.pointerup(e(11,x+30,y));A(r('stick===null&&mx===0'));
A.equal(r('gameSettings.renderResolution'),'auto');A.deepEqual(JSON.parse(a.storage.get(key)),JSON.parse(r('JSON.stringify(gameSettings)')));
console.log('PASS actual runtime menu/pause settings scroll retention, transfer/Back/tab/fresh pause navigation reset, profile/paused state unchanged, real resumed movement and persisted settings');
