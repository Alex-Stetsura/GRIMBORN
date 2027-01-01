// Real loaded run, real prompt eligibility and exact entry onclick. Measured CSS
// boxes are modeled like the lightweight mobile layout fixture (not Safari).
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),key='grimborn_3d_solo_controls_v1';
const cfg={version:1,mode:'fixed',hand:'right',controls:Object.fromEntries(['joystick','dash','ultimate','pause'].map(id=>[id,{x:.5,y:.5,size:1000}]))};
let raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
raw=raw.replace("function el(id){const classes=new Set();const handlers={};", "function el(id){const classes=new Set();const handlers={},attributes=new Map();")
 .replace('setAttribute(){},getAttribute(){return null}', 'setAttribute(k,v){attributes.set(k,String(v));},getAttribute(k){return attributes.get(k)??null},removeAttribute(k){attributes.delete(k)}')
 .replace('getBoundingClientRect(){return {width:160,height:130,left:0,top:0}}', `getBoundingClientRect(){
  const W=ctx.innerWidth,H=ctx.innerHeight;if(id==='mobileSafe')return {left:0,top:47,right:W,bottom:H-34,width:W,height:H-81};
  const prompt=id==='portalEnter'||id==='sideQuestInteract',primary=['dash','ultimate','pause','mobileStick'].includes(id);
  if(!prompt&&!primary)return {width:160,height:130,left:0,top:0};
  if(classes.has('hidden'))return {left:0,top:0,width:0,height:0,right:0,bottom:0};
  const width=parseFloat(this.style.width)||(prompt?Math.min(id==='portalEnter'?245:230,W*.75):100),height=parseFloat(this.style.height)||(prompt?44:100);
  let left,top;if(prompt){left=this.style.left?parseFloat(this.style.left)-width/2:(W-width)/2;top=this.style.top?parseFloat(this.style.top):H-Math.max(id==='portalEnter'?116:167,34+(id==='portalEnter'?108:160))-height;}
  else{left=parseFloat(this.style.left)-width/2;top=parseFloat(this.style.top)-height/2;}
  return {left,top,right:left+width,bottom:top+height,width,height};}`)
 .replace("storage.set('grimborn_3d_solo_settings_v1'", `storage.set(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(cfg))});storage.set('grimborn_3d_solo_settings_v1'`)
 .replace('const ctx=vm.createContext({crypto:', 'const vv={offsetLeft:45,offsetTop:200,width:300,height:220,addEventListener(){}};const ctx=vm.createContext({visualViewport:vv,getComputedStyle:e=>({display:e.classList.contains("hidden")||e.id==="mobileStick"&&!e.classList.contains("fixed")&&!e.classList.contains("held")?"none":"block"}),crypto:');
const a=new Function('require','__dirname',raw+';return load;')(require,__dirname)(root,[390,844]),r=a.run;
const click=id=>{const code=html.match(new RegExp(`<button id="${id}"[^>]*onclick="([^"]+)"`))[1];return r(code);};
const portalText=html.match(/<button id="portalEnter"[^>]*>([^<]+)<\/button>/)[1];a.get('portalEnter').textContent=portalText;
const comp=id=>a.get(id).classList.contains('mobile-compact-prompt');
function start(){r('main();hero=7;map=1;level=0;start();spawnCD=nextBoss=9999;encounterPlan=null;p.need=1e9;MobileControls.placePrompts()');A(r('state==="play"'));}
// Quest shown first, compact portal comes into range second. Execute exact
// onclick; actual enterPortal() changes state and hides its own prompt.
start();r('p.x=sideQuest.x;p.y=sideQuest.y;sideQuestUpdate(.01);MobileControls.placePrompts()');A(!a.get('sideQuestInteract').classList.contains('hidden'));
r('portal={x:p.x,y:p.y};update(.01);MobileControls.placePrompts()');A(comp('portalEnter'));A.equal(a.get('portalEnter').getAttribute('aria-label'),portalText);A.equal(a.get('portalEnter').textContent,portalText);
click('portalEnter');r('update(.01);MobileControls.placePrompts()');A(r('portalMode&&portal===null'));A(a.get('portalEnter').classList.contains('hidden'));A(!comp('portalEnter'));A.equal(a.get('portalEnter').getAttribute('aria-label'),null);
// Portal shown first, ordinary quest reaches eligibility second and becomes
// compact. Exact onclick opens the actual offer; refusal resumes play.
start();r('portal={x:p.x,y:p.y};update(.01);MobileControls.placePrompts()');A(!a.get('portalEnter').classList.contains('hidden'));A(a.get('sideQuestInteract').classList.contains('hidden'));
r('p.x=sideQuest.x;p.y=sideQuest.y;portal.x=p.x;portal.y=p.y;update(.01);MobileControls.placePrompts()');A(comp('sideQuestInteract'));A.equal(a.get('sideQuestInteract').getAttribute('aria-label'),a.get('sideQuestInteract').textContent);
click('sideQuestInteract');r('MobileControls.placePrompts()');A(r('state==="sideQuest"&&sideQuest.phase==="offer"'));A(!comp('sideQuestInteract'));A.equal(a.get('sideQuestInteract').getAttribute('aria-label'),null);r('resolveSideQuest(sideQuest.id,false)');A(r('state==="play"&&sideQuest.phase==="declined"'));
A.equal(a.storage.get(key),JSON.stringify(cfg));console.log('PASS actual compact portal exact onclick enters/hides; compact ordinary quest exact onclick offers/declines/resumes; full names, old config unchanged; modeled CSS only');
