// Actual targeting predicate and autoTarget, modeled visualViewport geometry.
// No physical iPhone/Safari claim.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'src/weapons.js'),'utf8');
const ctx=vm.createContext({W:195,H:422,innerWidth:390,innerHeight:844,p:{x:0,y:0,range:240},visualViewport:null,enemies:[],ghostPhased:()=>false});
ctx.window=ctx;vm.runInContext(source.slice(source.indexOf('function targetLineBlocked('),source.indexOf('// Optional, run-local preference')),ctx);
const r=s=>vm.runInContext(s,ctx),enemy=(x,y,type=0,big=false)=>({x,y,type,big,dead:false});
const old=e=>{const side=e.big?26:e.type>=8?13:9,below=e.big?48:e.type>=8?28:20,dx=e.x-ctx.p.x,dy=(e.y-ctx.p.y)*.72;return Math.abs(dx)<ctx.W/2+side&&dy>-ctx.H/2-4&&dy<ctx.H/2+below;};
const check=e=>{ctx.e=e;return r('visibleCombatBody(e)');};
let parity=0;
for(const [w,h] of [[390,844],[844,390],[393,852],[852,393]]){
 Object.assign(ctx,{innerWidth:w,innerHeight:h,W:Math.ceil(w/2),H:Math.ceil(h/2)});
 for(const visualViewport of [null,{offsetLeft:0,offsetTop:0,width:w,height:h},{offsetLeft:-2,offsetTop:-3,width:w+4,height:h+6},{offsetLeft:.2,offsetTop:.2,width:w-.4,height:h-.4},{offsetLeft:0,offsetTop:NaN,width:w,height:h},{offsetLeft:0,offsetTop:0,width:0,height:h}]){
  ctx.visualViewport=visualViewport;
  for(const [type,big] of [[0,false],[14,false],[9,true]])for(const x of [-ctx.W/2-26,-ctx.W/2-13,-ctx.W/2-9,0,ctx.W/2+8.99,ctx.W/2+9,ctx.W/2+13,ctx.W/2+26])for(const y of [-(ctx.H/2+5)/.72,-(ctx.H/2+3)/.72,0,(ctx.H/2+19)/.72,(ctx.H/2+20)/.72,(ctx.H/2+27)/.72,(ctx.H/2+47)/.72]){
   const e=enemy(x,y,type,big);A.equal(check(e),old(e));parity++;
  }
 }
}
Object.assign(ctx,{innerWidth:390,innerHeight:844,W:195,H:422,visualViewport:{offsetLeft:0,offsetTop:0,width:390,height:690}});
const hidden=enemy(0,239),partial=enemy(0,(134+19)/.72),visible=enemy(0,120);
A(old(hidden));A(!check(hidden));A(check(partial));A(check(visible));
ctx.enemies=[hidden];A.equal(r('autoTarget()'),null);
ctx.enemies=[hidden,partial,visible];A.equal(r('autoTarget()===enemies[2]'),true);
ctx.visualViewport.height=844;A(check(hidden));ctx.enemies=[hidden];A(r('autoTarget()===enemies[0]'));
ctx.visualViewport.height=690;
// Secondary chaining/off-origin queries that were already world-space keep it.
ctx.origin={x:0,y:210};A(r('autoTarget(origin)===enemies[0]'));
ctx.CampaignCoop={active:true};A(check(hidden));A(r('autoTarget()===enemies[0]'));ctx.CampaignCoop=null;
// Landscape crop with left offset. Fully clipped nearer enemy cannot steal
// selection, while a body intersecting the same old edge allowance can.
Object.assign(ctx,{innerWidth:844,innerHeight:390,W:422,H:195,visualViewport:{offsetLeft:60,offsetTop:15,width:712,height:325}});
const sideHidden=enemy(-200,0),sidePartial=enemy(-188,0),sideVisible=enemy(150,0);
A(old(sideHidden));A(!check(sideHidden));A(check(sidePartial));A(check(sideVisible));ctx.enemies=[sideHidden,sideVisible];A(r('autoTarget()===enemies[1]'));
A(r('!inVisibleCombatViewport(-200,0,12,24)&&inVisibleCombatViewport(-188,0,12,24)'));
const bottom=340/2-ctx.H/2,top=15/2-ctx.H/2;
A(check(enemy(0,(bottom+19)/.72)));A(!check(enemy(0,(bottom+21)/.72)));A(check(enemy(0,(top-3)/.72)));A(!check(enemy(0,(top-5)/.72)));
Object.assign(ctx,{innerWidth:390,innerHeight:844,W:195,H:422,visualViewport:{offsetLeft:97.5,offsetTop:211,width:195,height:422,scale:2}});
A(check(enemy(50,0)));A(!check(enemy(60,0)));A(check(enemy(0,120)));A(!check(enemy(0,200)));
console.log(JSON.stringify({fullViewportExactParity:parity,portraitClippedTargetRejected:true,partialBodyAccepted:true,restoreImmediately:true,landscapeOffsetAndZoom:true,secondaryOriginUnchanged:true,coopUnchanged:true,anchorBounds:true,physicalIPhone:false}));
