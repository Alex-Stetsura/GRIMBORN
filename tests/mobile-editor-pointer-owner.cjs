// Actual MobileControls editor handlers, modeled DOM geometry (not Safari/iPhone).
const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const ids=['joystick','dash','ultimate','pause'];
const els={},handlers={},docHandlers={},writes=[];let overlay=null,frameRect={left:10,top:20,width:200,height:400};
function node(id,dataset={}){
 const x={id,dataset,style:{},handlers:{},captures:new Set(),classList:{add(){},remove(){},toggle(){}},setAttribute(){},focus(){},remove(){},addEventListener(k,f){this.handlers[k]=f;},setPointerCapture(pointer){this.captures.add(pointer)},releasePointerCapture(pointer){this.captures.delete(pointer);this.onlostpointercapture?.({pointerId:pointer})},hasPointerCapture(pointer){return this.captures.has(pointer)}};
 x.getBoundingClientRect=()=>id==='mobileSafe'?{left:0,top:0,width:ctx.innerWidth,height:ctx.innerHeight}:id==='mcPreview'?{...frameRect}:dataset.control?{left:frameRect.left+parseFloat(x.style.left)/100*frameRect.width-parseFloat(x.style.width)/2,top:frameRect.top+parseFloat(x.style.top)/100*frameRect.height-parseFloat(x.style.height)/2,width:parseFloat(x.style.width),height:parseFloat(x.style.height)}:{left:0,top:0,width:100,height:100};return x;
}
const get=id=>els[id]||=(node(id));
const buttons=Object.fromEntries(ids.map(id=>[id,node('target-'+id,{control:id})]));
const frame=get('mcPreview');frame.querySelectorAll=()=>Object.values(buttons);frame.querySelector=s=>buttons[s.match(/data-control="([^"]+)"/)[1]];
const choices=[...['left','right'].map(hand=>node('hand-'+hand,{hand})),...['fixed','floating'].map(mode=>node('mode-'+mode,{mode})),...ids.map(select=>node('select-'+select,{select}))];
const doc={getElementById:get,activeElement:null,hidden:false,addEventListener(k,f){docHandlers[k]=f;},body:{appendChild(el){overlay=el;}},createElement(){const el=node('overlay');el.querySelector=s=>get(s.slice(1));el.querySelectorAll=s=>choices.filter(e=>s.includes(Object.keys(e.dataset)[0]));return el;}};
const ctx=vm.createContext({document:doc,innerWidth:390,innerHeight:844,getComputedStyle:()=>({display:'none'}),localStorage:{getItem:k=>writes.findLast(row=>row[0]===k)?.[1]??null,setItem:(k,v)=>writes.push([k,v])},addEventListener:(k,f)=>handlers[k]=f,window:null,gameSettings:{joystick:true},release(){}});ctx.window=ctx;
vm.runInContext(fs.readFileSync(root+'/src/mobile-controls.js','utf8'),ctx);
vm.runInContext('MobileControls.init();MobileControls.open()',ctx);
const ev=(id,x=0,y=0)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){this.prevented=true}});
const center=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
const pos=e=>[e.style.left,e.style.top];
const d=buttons.dash,u=buttons.ultimate;
function down(el,id){const [x,y]=center(el);el.onpointerdown(ev(id,x,y));return [x,y];}
function closeSave(){get('mcSave').onclick();return vm.runInContext('JSON.stringify(MobileControls.getConfig())',ctx);}
const original=vm.runInContext('JSON.stringify(MobileControls.getConfig())',ctx);
if(process.argv.includes('--single')){
 const [x,y]=down(d,11);d.onpointermove(ev(11,x-25,y-45));d.onpointermove(ev(11,x-50,y-105));d.onpointerup(ev(11));A.equal(writes.length,0);
 console.log(closeSave());
 process.exit(0);
}
let [x,y]=down(d,11);d.onpointermove(ev(11,x-25,y-45));const moved=pos(d);
u.onpointercancel(ev(99));d.onpointermove(ev(11,x-50,y-105));const after=pos(d);
A.notDeepEqual(after,moved,'Unrelated cancelled pointer must not terminate the active drag');
let [ux,uy]=down(u,22);A(!u.captures.has(22),'Second pointer must not capture');
u.onpointermove(ev(22,ux+35,uy+40));A.deepEqual(pos(d),after);
u.onpointerup(ev(22));u.onlostpointercapture(ev(22));u.onclick();A.equal(get('mcSelected').textContent,'Рывок');
d.onpointermove(ev(11,x-65,y-160));A.notDeepEqual(pos(d),after);
const beforeEnd=pos(d);d.onpointerup(ev(11));d.onpointermove(ev(11,x-10,y-10));A.deepEqual(pos(d),beforeEnd);A(!d.captures.has(11));
[ux,uy]=down(u,22);u.onpointermove(ev(22,ux-35,uy-60));
const firstU=pos(u);handlers.resize(); // duplicate geometry must not terminate drag
u.onpointermove(ev(22,ux-60,uy-110));A.notDeepEqual(pos(u),firstU);
ctx.innerWidth=844;ctx.innerHeight=390;frameRect={left:25,top:15,width:400,height:190};handlers.resize();
const rotated=pos(u);u.onpointermove(ev(22,ux+100,uy+120));A.deepEqual(pos(u),rotated);A(!u.captures.has(22));
let [px,py]=down(buttons.pause,33);buttons.pause.onpointermove(ev(33,px-30,py+20));handlers.blur();const blurred=pos(buttons.pause);
buttons.pause.onpointermove(ev(33,px+65,py-40));A.deepEqual(pos(buttons.pause),blurred);A(!buttons.pause.captures.has(33));
[x,y]=down(d,44);doc.hidden=true;docHandlers.visibilitychange();const hidden=pos(d);d.onpointermove(ev(44,x-80,y-100));A.deepEqual(pos(d),hidden);
doc.hidden=false;[x,y]=down(d,45);handlers.pagehide();const pageHidden=pos(d);d.onpointermove(ev(45,x-70,y-80));A.deepEqual(pos(d),pageHidden);
A.equal(writes.length,0);A.equal(vm.runInContext('JSON.stringify(MobileControls.getConfig())',ctx),original);
get('mcCancel').onclick();A.equal(writes.length,0);A.equal(vm.runInContext('JSON.stringify(MobileControls.getConfig())',ctx),original);
vm.runInContext('MobileControls.open()',ctx);[x,y]=down(d,55);d.onpointermove(ev(55,x-35,y-30));const saved=closeSave();A.equal(writes.length,1);A.equal(writes[0][1],saved);A.notEqual(saved,original);A(!d.captures.has(55));A(!vm.runInContext('MobileControls.active()',ctx));
const pairedSingle=require('node:child_process').execFileSync(process.execPath,[__filename,root,'--single'],{encoding:'utf8'}).trim();
// Before/after snapshot of the exact TEST.144 single-pointer move and Save.
A.equal(pairedSingle,'{"version":1,"mode":"floating","hand":"right","controls":{"joystick":{"x":0.18999999999999997,"y":0.86,"size":116},"dash":{"x":0.6000000000000001,"y":0.6375,"size":76},"ultimate":{"x":0.7243589743589743,"y":0.7233412322274881,"size":76},"pause":{"x":0.86,"y":0.17,"size":48}}}');
console.log(JSON.stringify({singleDragExact:true,unrelatedCancelPreservedOwner:true,secondPointerCannotSteal:true,duplicateResizePreservedOwner:true,rotationBlurVisibilityPagehideClearOwner:true,releaseDoesNotMoveDraft:true,cancelNoWrites:true,explicitSaveOneWrite:true}));
